import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { ApiExceptionFilter } from '../src/common/api-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';
import { resolveIntegrationSuite } from './integration-db';

const databaseUrl = process.env.TEST_DATABASE_URL;
const integration = resolveIntegrationSuite();

integration('Project-scoped workflow with PostgreSQL', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const users: Record<string, any> = {};
  const stamp = Date.now().toString(36);
  const password = 'IntegrationTests123!';
  let project: any;
  let otherProject: any;
  let reqA: any;
  let reqB: any;
  let testCase: any;
  let plan: any;
  let linkA: any;
  let linkB: any;
  let origin: any;
  let defect: any;
  let manual: any;
  let originalBaseline: string;

  async function call(actor: string | null, method: string, path: string, body?: object, expected = 200) {
    const client = (request(app.getHttpServer()) as any)[method]('/api/v1' + path);
    if (actor) client.set('Authorization', 'Bearer ' + users[actor].accessToken);
    if (body) client.send(body);
    const response = await client;
    if (response.status !== expected) throw new Error(`${method.toUpperCase()} ${path}: expected ${expected}, received ${response.status}: ${JSON.stringify(response.body)}`);
    return response.body;
  }
  const path = (suffix = '') => '/projects/' + project.id + suffix;
  async function createApproved(title: string) {
    let requirement = await call('pm', 'post', path('/requirements'), {
      title, description: 'Nội dung cần kiểm chứng', acceptanceCriteria: 'Kết quả đúng với các bước đã mô tả', type: 'FUNCTIONAL', priority: 'HIGH',
    }, 201);
    requirement = await call('pm', 'post', path(`/requirements/${requirement.id}/submit`), { expectedRevision: requirement.revision }, 201);
    return call('pm', 'post', path(`/requirements/${requirement.id}/approve`), { expectedRevision: requirement.revision }, 201);
  }
  async function transition(actor: string, current: any, action: string, body = {}) {
    return call(actor, 'post', path(`/defects/${current.id}/${action}`), { expectedRevision: current.revision, ...body }, 201);
  }

  beforeAll(async () => {
    const parsed = new URL(databaseUrl!);
    if (!parsed.pathname.endsWith('_test')) throw new Error('Integration tests require a separate database whose name ends in _test.');
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||= 'reqquality-integration-only-secret-at-least-32-characters';
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    prisma = app.get(PrismaService);
    for (const actor of ['pm', 'dev', 'tester', 'outsider']) {
      users[actor] = await call(null, 'post', '/auth/register', {
        email: `${actor}.${stamp}@example.test`, password, fullName: `Integration ${actor}`,
      }, 201);
    }
  }, 60_000);

  afterAll(async () => { if (app) await app.close(); });

  it('validates credentials and does not expose a password hash', async () => {
    await call(null, 'get', '/health');
    await call(null, 'get', '/projects', undefined, 401);
    await call(null, 'post', '/auth/login', { email: users.pm.user.email, password: 'wrong' }, 401);
    const login = await call(null, 'post', '/auth/login', { email: users.pm.user.email.toUpperCase(), password });
    expect(login.user).not.toHaveProperty('passwordHash');
    expect(await call('pm', 'get', '/auth/me')).toEqual(users.pm.user);
    await call(null, 'post', '/auth/register', { email: users.pm.user.email, password, fullName: 'Duplicate' }, 409);
    await call(null, 'post', '/auth/register', { email: 'invalid', password: 'short', fullName: 'A' }, 400);
    const forged = await request(app.getHttpServer()).get('/api/v1/projects').set('Authorization', 'Bearer forged');
    expect(forged.status).toBe(401);
  });

  it('creates membership atomically and scopes role to each project', async () => {
    project = await call('pm', 'post', '/projects', { key: ('T' + stamp).slice(0, 10).toUpperCase(), name: 'Integration workspace' }, 201);
    otherProject = await call('outsider', 'post', '/projects', { key: ('O' + stamp).slice(0, 10).toUpperCase(), name: 'Other workspace' }, 201);
    expect(project.role).toBe('PROJECT_MANAGER');
    await call('pm', 'post', path('/members'), { email: users.dev.user.email, role: 'DEVELOPER' }, 201);
    await call('pm', 'post', path('/members'), { email: users.tester.user.email, role: 'TESTER' }, 201);
    await call('outsider', 'post', `/projects/${otherProject.id}/members`, { email: users.pm.user.email, role: 'DEVELOPER' }, 201);
    expect((await call('pm', 'get', `/projects/${otherProject.id}`)).role).toBe('DEVELOPER');
    await call('pm', 'patch', `/projects/${otherProject.id}`, { name: 'Forbidden change' }, 403);
    await call('outsider', 'get', path(), undefined, 403);
    const members = await call('pm', 'get', path('/members'));
    const manager = members.items.find((member: any) => member.userId === users.pm.user.id);
    await call('pm', 'delete', path(`/members/${manager.id}`), undefined, 409);
    await call('dev', 'post', path('/members'), { email: users.outsider.user.email, role: 'PROJECT_MANAGER' }, 403);
    await call('pm', 'post', path('/members'), { email: users.dev.user.email, role: 'DEVELOPER' }, 409);
    await call('pm', 'post', path('/members'), { email: `missing.${stamp}@example.test`, role: 'TESTER' }, 404);
    await call('pm', 'get', '/projects?page=0', undefined, 400);
    await call('pm', 'patch', path(), { startDate: '2026-10-10', targetDate: '2026-09-01' }, 400);
  });

  it('creates immutable initial snapshots and requires submission before approval', async () => {
    const draft = await call('dev', 'post', path('/requirements'), { title: 'Developer draft', description: 'Draft description', type: 'USER_STORY' }, 201);
    expect(draft.currentVersionId).toBeTruthy();
    expect(draft.approvedVersionId).toBeNull();
    await call('pm', 'post', path(`/requirements/${draft.id}/approve`), { expectedRevision: draft.revision }, 400);
    await call('tester', 'post', path('/requirements'), { title: 'Not allowed', description: 'Denied', type: 'FUNCTIONAL' }, 403);
    reqA = await createApproved('A — giỏ hàng');
    reqB = await createApproved('B — thanh toán');
    originalBaseline = reqA.approvedVersionId;
    expect(reqA.currentVersionRecord.reviewStatus).toBe('APPROVED');
    await call('dev', 'patch', path(`/requirements/${reqA.id}`), { expectedRevision: reqA.revision, title: 'Unauthorized baseline edit', changeReason: 'Edit' }, 403);
    await call('outsider', 'get', path(`/requirements/${reqA.id}`), undefined, 403);
    await call('pm', 'get', `/projects/${otherProject.id}/requirements/${reqA.id}`, undefined, 404);
  });

  it('links one READY case to two baselines and persists execution evidence', async () => {
    plan = await call('tester', 'post', path('/test-plans'), { title: 'Core regression', entryCriteria: 'Baseline approved', exitCriteria: 'Core tests pass' }, 201);
    testCase = await call('tester', 'post', path('/test-cases'), {
      title: 'Cart to checkout', testSteps: [{ action: 'Add product' }, { action: 'Checkout', expectedResult: 'Correct total' }],
      expectedResult: 'Correct total and persisted order', testPlanIds: [plan.id],
    }, 201);
    linkA = await call('tester', 'post', path('/links'), { requirementId: reqA.id, testCaseId: testCase.id }, 201);
    linkB = await call('tester', 'post', path('/links'), { requirementId: reqB.id, testCaseId: testCase.id }, 201);
    await call('tester', 'post', path('/links'), { requirementId: reqA.id, testCaseId: testCase.id }, 409);
    const evidence = await call('tester', 'post', path('/executions'), {
      testCaseId: testCase.id, testPlanId: plan.id, expectedRevision: testCase.revision, expectedRequirementVersionIds: [reqA.approvedVersionId, reqB.approvedVersionId], status: 'PASSED', actualResult: 'Both requirements satisfied', executionNotes: 'Evidence kept',
    }, 201);
    expect(evidence.requirementVersions).toHaveLength(2);
    expect(evidence.executionNotes).toBe('Evidence kept');
    const matrix = await call('pm', 'get', path('/traceability'));
    expect(matrix.rows.find((row: any) => row.requirement.id === reqA.id).coverageStatus).toBe('VERIFIED');
    await call('dev', 'post', path('/executions'), { testCaseId: testCase.id, expectedRevision: testCase.revision, expectedRequirementVersionIds: [reqA.approvedVersionId, reqB.approvedVersionId], status: 'PASSED', actualResult: 'Not a tester' }, 403);
  });

  it('keeps an approved baseline valid while drafting and invalidates it only on approval', async () => {
    const staleRevision = reqA.revision;
    reqA = await call('pm', 'patch', path(`/requirements/${reqA.id}`), { expectedRevision: reqA.revision, title: 'A — updated cart', changeReason: 'New discount policy' });
    expect(reqA.approvedVersionId).toBe(originalBaseline);
    let matrix = await call('pm', 'get', path('/traceability'));
    expect(matrix.rows.find((row: any) => row.requirement.id === reqA.id).coverageStatus).toBe('VERIFIED');
    await call('pm', 'patch', path(`/requirements/${reqA.id}`), { expectedRevision: staleRevision, title: 'Stale write', changeReason: 'Lost update' }, 409);
    await call('dev', 'post', path(`/requirements/${reqA.id}/approve`), { expectedRevision: reqA.revision }, 403);
    reqA = await call('pm', 'post', path(`/requirements/${reqA.id}/submit`), { expectedRevision: reqA.revision }, 201);
    reqA = await call('pm', 'post', path(`/requirements/${reqA.id}/approve`), { expectedRevision: reqA.revision }, 201);
    expect(reqA.approvedVersionId).not.toBe(originalBaseline);
    matrix = await call('pm', 'get', path('/traceability'));
    expect(matrix.rows.find((row: any) => row.requirement.id === reqA.id).coverageStatus).toBe('NEEDS_REVIEW');
    const versions = await call('pm', 'get', path(`/requirements/${reqA.id}/versions`));
    expect(versions.find((version: any) => version.id === originalBaseline).title).toBe('A — giỏ hàng');
    const before = (await call('tester', 'get', path('/executions'))).total;
    await call('tester', 'post', path('/executions'), { testCaseId: testCase.id, expectedRevision: testCase.revision, expectedRequirementVersionIds: [originalBaseline, reqB.approvedVersionId], status: 'FAILED', actualResult: 'Review required' }, 409);
    expect((await call('tester', 'get', path('/executions'))).total).toBe(before);
  });

  it('reviews each link independently and requires fresh execution after review', async () => {
    reqB = await call('pm', 'patch', path(`/requirements/${reqB.id}`), { expectedRevision: reqB.revision, description: 'Updated checkout rules', changeReason: 'Rules updated' });
    reqB = await call('pm', 'post', path(`/requirements/${reqB.id}/submit`), { expectedRevision: reqB.revision }, 201);
    reqB = await call('pm', 'post', path(`/requirements/${reqB.id}/approve`), { expectedRevision: reqB.revision }, 201);
    await call('tester', 'post', path(`/links/${linkA.id}/review`), { requirementVersionId: originalBaseline }, 409);
    await call('tester', 'post', path(`/links/${linkA.id}/review`), { requirementVersionId: reqA.approvedVersionId }, 201);
    let current = await call('tester', 'get', path(`/test-cases/${testCase.id}`));
    expect(current.requirementLinks.find((link: any) => link.id === linkB.id).status).toBe('NEEDS_REVIEW');
    await call('tester', 'post', path(`/links/${linkB.id}/review`), { requirementVersionId: reqB.approvedVersionId }, 201);
    const matrix = await call('pm', 'get', path('/traceability'));
    expect(matrix.rows.find((row: any) => row.requirement.id === reqA.id).coverageStatus).toBe('IN_PROGRESS');
    await call('tester', 'post', path('/executions'), { testCaseId: testCase.id, expectedRevision: testCase.revision, expectedRequirementVersionIds: [originalBaseline, reqB.approvedVersionId], status: 'PASSED', actualResult: 'Stale execution form' }, 409);
    origin = await call('tester', 'post', path('/executions'), { testCaseId: testCase.id, expectedRevision: testCase.revision, expectedRequirementVersionIds: [reqA.approvedVersionId, reqB.approvedVersionId],
      status: 'FAILED', actualResult: 'Discount total incorrect', executionNotes: 'The fail must not edit link state' }, 201);
    current = await call('tester', 'get', path(`/test-cases/${testCase.id}`));
    expect(current.requirementLinks.every((link: any) => link.status === 'VALID')).toBe(true);
  });

  it('supports several defects from one failure without duplicating coverage', async () => {
    const before = await call('pm', 'get', path('/metrics'));
    const body = { source: 'EXECUTION', testExecutionId: origin.id, title: 'Wrong discount', description: 'Total differs', stepsToReproduce: 'Add and checkout', severity: 'MAJOR', priority: 'HIGH' };
    defect = await call('tester', 'post', path('/defects'), body, 201);
    await call('tester', 'post', path('/defects'), { ...body, title: 'Wrong tax' }, 201);
    manual = await call('tester', 'post', path('/defects'), { source: 'MANUAL', requirementVersionIds: [reqA.approvedVersionId], title: 'Manual finding', description: 'Observed manually', stepsToReproduce: 'Inspect cart total', severity: 'MINOR', priority: 'LOW' }, 201);
    const after = await call('pm', 'get', path('/metrics'));
    expect(after.coveredRequirements).toBe(before.coveredRequirements);
    expect(after.totalDefects).toBe(before.totalDefects + 3);
    expect(defect.testExecutionId).toBe(origin.id);
    expect(manual.testExecutionId).toBeNull();
    expect(manual.source).toBe('MANUAL');
    await call('tester', 'post', path('/defects'), { ...body, source: 'MANUAL', requirementVersionIds: [] }, 400);
  });

  it('enforces assigned developer and tester lifecycle transitions with fresh retests', async () => {
    await transition('tester', defect, 'assign', { assigneeId: users.dev.user.id }).then(() => { throw new Error('Expected denied'); }, error => expect(error.message).toContain('received 403'));
    defect = await transition('pm', defect, 'assign', { assigneeId: users.dev.user.id });
    defect = await transition('dev', defect, 'start');
    defect = await transition('dev', defect, 'resolve', { resolutionNotes: 'Fixed rounding' });
    const resolvedRevision = defect.revision;
    await call('dev', 'post', path(`/defects/${defect.id}/retest`), { expectedRevision: defect.revision, status: 'PASSED', actualResult: 'Self close denied' }, 403);
    defect = await transition('tester', defect, 'verification', { testCaseId: testCase.id, note: 'Reproduces cart and checkout conditions' });
    defect = await transition('tester', defect, 'retest', { status: 'BLOCKED', actualResult: 'Environment unavailable' });
    expect(defect.status).toBe('RETEST');
    defect = await transition('tester', defect, 'retest', { status: 'FAILED', actualResult: 'Still wrong total' });
    expect(defect.status).toBe('REOPENED');
    defect = await transition('dev', defect, 'start');
    defect = await transition('dev', defect, 'resolve', { resolutionNotes: 'Fixed final amount' });
    await call('tester', 'post', path(`/defects/${defect.id}/retest`), { expectedRevision: defect.revision, status: 'PASSED', actualResult: 'Stale target must be reconfirmed' }, 409);
    defect = await transition('tester', defect, 'verification', { testCaseId: testCase.id, note: 'Reconfirmed target after round 2 fix' });
    defect = await transition('tester', defect, 'retest', { status: 'PASSED', actualResult: 'Correct final amount' });
    expect(defect.status).toBe('CLOSED');
    expect(defect.testExecutionId).toBe(origin.id);
    expect(defect.history.length).toBeGreaterThan(5);
    await call('dev', 'post', path(`/defects/${defect.id}/resolve`), { expectedRevision: resolvedRevision, resolutionNotes: 'Stale' }, 409);
  });

  it('closes a manual finding through a selected verification case without changing origin', async () => {
    manual = await transition('pm', manual, 'assign', { assigneeId: users.dev.user.id });
    manual = await transition('dev', manual, 'start');
    manual = await transition('dev', manual, 'resolve', { resolutionNotes: 'Manual finding corrected' });
    manual = await transition('tester', manual, 'verification', { testCaseId: testCase.id, note: 'Checks the manually reported cart total' });
    testCase = await call('tester', 'patch', path(`/test-cases/${testCase.id}`), { expectedRevision: testCase.revision, expectedResult: 'Final total verified with updated assertion' });
    await call('tester', 'post', path(`/defects/${manual.id}/retest`), { expectedRevision: manual.revision, status: 'PASSED', actualResult: 'Stale verification rejected' }, 409);
    manual = await transition('tester', manual, 'verification', { testCaseId: testCase.id, note: 'Confirmed updated assertion still reproduces finding' });
    manual = await transition('tester', manual, 'retest', { status: 'PASSED', actualResult: 'Manual finding verified' });
    expect(manual.status).toBe('CLOSED');
    expect(manual.source).toBe('MANUAL');
    expect(manual.testExecutionId).toBeNull();
    expect((await call('pm', 'get', path('/executions'))).total).toBeGreaterThan(4);
  });

  it('reports empty metrics honestly and BLOCKED in the pass rate denominator', async () => {
    const empty = await call('outsider', 'get', `/projects/${otherProject.id}/metrics`);
    expect(empty.coverageRate).toBeNull();
    expect(empty.passRate).toBeNull();
    const blockedCase = await call('tester', 'post', path('/test-cases'), { title: 'Blocked variant', testSteps: [{ action: 'Load unavailable service' }], expectedResult: 'Service available' }, 201);
    await call('tester', 'post', path('/links'), { requirementId: reqA.id, testCaseId: blockedCase.id }, 201);
    await call('tester', 'post', path('/executions'), { testCaseId: blockedCase.id, expectedRevision: blockedCase.revision, expectedRequirementVersionIds: [reqA.approvedVersionId], status: 'BLOCKED', actualResult: 'Service unavailable' }, 201);
    const metrics = await call('pm', 'get', path('/metrics'));
    expect(metrics.passRate).toBe(50);
    expect(metrics.coverageRate).toBeCloseTo(66.7, 1);
    expect(metrics.orphanRequirements).toBe(1);
    expect(metrics.baselineCoverageRate).toBe(100);
    expect(metrics.meanTimeToResolveHours).toBeGreaterThanOrEqual(0);
  });

  it('keeps notifications private and exports the same project evidence', async () => {
    const notifications = await call('tester', 'get', path('/notifications'));
    expect(notifications.total).toBeGreaterThan(0);
    await call('pm', 'post', path(`/notifications/${notifications.items[0].id}/read`), {}, 404);
    await call('tester', 'post', path(`/notifications/${notifications.items[0].id}/read`), {}, 201);
    await call('tester', 'post', path('/notifications/read-all'), {}, 201);
    expect((await call('tester', 'get', path('/notifications'))).items.every((item: any) => item.readAt)).toBe(true);
    const csv = await request(app.getHttpServer()).get('/api/v1' + path('/export?format=csv')).set('Authorization', 'Bearer ' + users.pm.accessToken);
    expect(csv.status).toBe(200);
    expect(csv.headers['content-type']).toContain('text/csv');
    expect(csv.text).toContain(reqA.reqCode);
    const html = await request(app.getHttpServer()).get('/api/v1' + path('/export?format=html')).set('Authorization', 'Bearer ' + users.pm.accessToken);
    expect(html.status).toBe(200);
    expect(html.text).toContain('ReqQuality');
  });

  it('rejects cross-project references and rolls back failed writes', async () => {
    const count = await prisma.testExecution.count({ where: { projectId: project.id } });
    const foreignCase = await prisma.testCase.create({ data: { projectId: otherProject.id, testCode: 'FOREIGN-TC', title: 'Foreign case', expectedResult: 'Foreign result', authorId: users.outsider.user.id } });
    await call('tester', 'post', path('/links'), { requirementId: reqA.id, testCaseId: foreignCase.id }, 404);
    await call('tester', 'post', path('/executions'), { testCaseId: foreignCase.id, expectedRevision: 1, expectedRequirementVersionIds: [reqA.approvedVersionId], status: 'PASSED', actualResult: 'Cross project denied' }, 404);
    expect(await prisma.testExecution.count({ where: { projectId: project.id } })).toBe(count);
    const beforeVersions = await prisma.requirementVersion.count({ where: { requirementId: reqA.id } });
    await call('pm', 'patch', path(`/requirements/${reqA.id}`), { expectedRevision: reqA.revision, changeReason: 'Invalid assignee', assignedToId: users.outsider.user.id }, 400);
    expect(await prisma.requirementVersion.count({ where: { requirementId: reqA.id } })).toBe(beforeVersions);
  });

  it('preserves history on archive, blocks archived writes and allows PM restoration', async () => {
    const executions = (await call('pm', 'get', path('/executions'))).total;
    reqA = await call('pm', 'post', path(`/requirements/${reqA.id}/archive`), { expectedRevision: reqA.revision }, 201);
    expect(reqA.status).toBe('DEPRECATED');
    expect((await call('pm', 'get', path('/executions'))).total).toBe(executions);
    await call('pm', 'patch', path(), { status: 'ARCHIVED' });
    await call('tester', 'post', path('/test-cases'), { title: 'Archived write', testSteps: [{ action: 'Denied' }], expectedResult: 'Denied' }, 403);
    await call('dev', 'patch', path(), { status: 'ACTIVE' }, 403);
    await call('pm', 'patch', path(), { status: 'ACTIVE' });
    expect((await call('pm', 'get', path())).status).toBe('ACTIVE');
    expect((await call('pm', 'get', path(`/defects/${defect.id}`))).status).toBe('CLOSED');
  });
});
