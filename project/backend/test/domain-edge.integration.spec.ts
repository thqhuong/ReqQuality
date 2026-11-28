import 'dotenv/config';
import { randomBytes } from 'crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { ApiExceptionFilter } from '../src/common/api-exception.filter';
import { resolveIntegrationSuite } from './integration-db';

const databaseUrl = process.env.TEST_DATABASE_URL;
const integration = resolveIntegrationSuite();
jest.setTimeout(30_000);

integration('Domain edge workflows against isolated PostgreSQL projects', () => {
  let app: INestApplication;
  const accounts: Record<string, any> = {};
  const stamp = Date.now().toString(36) + randomBytes(3).toString('hex');
  const keyPrefix = 'E' + randomBytes(3).toString('hex').toUpperCase();
  let counter = 0;

  async function response(actor: string | null, method: string, path: string, body?: object) {
    const client = (request(app.getHttpServer()) as any)[method]('/api/v1' + path);
    if (actor) client.set('Authorization', 'Bearer ' + accounts[actor].accessToken);
    if (body !== undefined) client.send(body);
    return client;
  }

  async function call(actor: string | null, method: string, path: string, body?: object, status = 200) {
    const result = await response(actor, method, path, body);
    if (result.status !== status) throw new Error(`${method.toUpperCase()} ${path}: expected ${status}, received ${result.status}: ${JSON.stringify(result.body)}`);
    return result.body;
  }

  async function project(owner = 'pm') {
    const created = await call(owner, 'post', '/projects', { key: keyPrefix + String(++counter).padStart(2, '0'), name: 'Domain edge workspace ' + counter }, 201);
    for (const [actor, role] of [['dev', 'DEVELOPER'], ['tester', 'TESTER']]) {
      await call(owner, 'post', `/projects/${created.id}/members`, { email: accounts[actor].user.email, role }, 201);
    }
    return '/projects/' + created.id;
  }

  async function requirement(base: string, fields: Record<string, unknown> = {}, approve = true) {
    let value = await call('pm', 'post', base + '/requirements', { title: 'Edge requirement', description: 'Preserve the expected result', acceptanceCriteria: 'The observed result matches the expected result', type: 'FUNCTIONAL', ...fields }, 201);
    if (approve) {
      value = await call('pm', 'post', `${base}/requirements/${value.id}/submit`, { expectedRevision: value.revision }, 201);
      value = await call('pm', 'post', `${base}/requirements/${value.id}/approve`, { expectedRevision: value.revision }, 201);
    }
    return value;
  }

  async function testCase(base: string, fields: Record<string, unknown> = {}) {
    return call('tester', 'post', base + '/test-cases', { title: 'Edge test', testSteps: [{ action: 'Perform operation', expectedResult: 'Correct response' }], expectedResult: 'Correct response', ...fields }, 201);
  }

  async function linked(base: string) {
    const req = await requirement(base);
    const tc = await testCase(base);
    const link = await call('tester', 'post', base + '/links', { requirementId: req.id, testCaseId: tc.id }, 201);
    return { req, tc, link };
  }

  async function execute(base: string, tc: any, req: any, fields: Record<string, unknown> = {}, status = 201) {
    return call('tester', 'post', base + '/executions', { testCaseId: tc.id, expectedRevision: tc.revision, expectedRequirementVersionIds: [req.approvedVersionId], status: 'PASSED', actualResult: 'Result observed', ...fields }, status);
  }

  beforeAll(async () => {
    if (!new URL(databaseUrl!).pathname.endsWith('_test')) throw new Error('Edge integration tests require a dedicated database ending in _test.');
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||= 'reqquality-edge-tests-only-secret-at-least-32-characters';
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    for (const actor of ['pm', 'dev', 'tester', 'outsider']) {
      accounts[actor] = await call(null, 'post', '/auth/register', { email: `edge.${actor}.${stamp}@example.test`, password: 'EdgeIntegration123!', fullName: 'Edge ' + actor }, 201);
    }
  }, 60_000);

  afterAll(async () => { if (app) await app.close(); });

  it('clears assignment explicitly while preserving the approved baseline and old snapshots', async () => {
    const base = await project();
    let req = await requirement(base, { assignedToId: accounts.dev.user.id });
    const path = `${base}/requirements/${req.id}`;
    const baseline = req.approvedVersionId;
    const snapshots = await call('pm', 'get', path + '/versions');
    req = await call('pm', 'patch', path, { expectedRevision: req.revision, changeReason: 'Clear assignment', assignedToId: null });
    expect(req.assignedToId).toBeNull();
    expect(req.assignedTo).toBeNull();
    expect(req.approvedVersionId).toBe(baseline);
    expect((await call('pm', 'get', path)).assignedToId).toBeNull();
    expect(await call('pm', 'get', path + '/versions')).toEqual(expect.arrayContaining(snapshots));
    expect((await call('pm', 'get', base + '/requirements?assigneeId=' + accounts.dev.user.id)).items).toHaveLength(0);
    req = await call('pm', 'patch', path, { expectedRevision: req.revision, changeReason: 'Assign developer', assignedToId: accounts.dev.user.id });
    req = await call('pm', 'patch', path, { expectedRevision: req.revision, changeReason: 'Omitted assignment keeps the developer', title: 'Still assigned' });
    expect(req.assignedToId).toBe(accounts.dev.user.id);
    req = await call('dev', 'patch', path, { expectedRevision: req.revision, changeReason: 'Developer clears draft assignment', assignedToId: null });
    expect(req.assignedToId).toBeNull();
  });

  it('rejects invalid assignment, stale clears and forbidden edits without partial changes', async () => {
    const base = await project();
    const req = await requirement(base, { assignedToId: accounts.dev.user.id }, false);
    const path = `${base}/requirements/${req.id}`;
    const edit = { expectedRevision: req.revision, changeReason: 'Invalid assignment' };
    for (const assignedToId of ['', 'invalid-uuid', accounts.outsider.user.id, accounts.tester.user.id]) {
      await call('pm', 'patch', path, { ...edit, assignedToId }, 400);
    }
    await call('pm', 'patch', path, { ...edit, assignedToId: null, title: null }, 400);
    await call('tester', 'patch', path, { ...edit, assignedToId: null }, 403);
    await call('outsider', 'patch', path, { ...edit, assignedToId: null }, 403);
    await call('pm', 'patch', path, { ...edit, expectedRevision: req.revision + 1, assignedToId: null }, 409);
    const unchanged = await call('pm', 'get', path);
    expect(unchanged.assignedToId).toBe(accounts.dev.user.id);
    expect(unchanged.revision).toBe(req.revision);
    expect(await call('pm', 'get', path + '/versions')).toHaveLength(1);
    await call('pm', 'patch', base, { status: 'ARCHIVED' });
    await call('pm', 'patch', path, { ...edit, assignedToId: null }, 403);
  });

  it('applies requirement filters server-side and validates filter enums', async () => {
    const base = await project();
    const chosen = await requirement(base, { title: 'Searchable filter target', type: 'NON_FUNCTIONAL', priority: 'HIGH', assignedToId: accounts.dev.user.id }, false);
    await requirement(base, { title: 'Other feature', type: 'FUNCTIONAL', priority: 'LOW' }, false);
    await requirement(base, { title: 'Searchable user story', type: 'USER_STORY', priority: 'MEDIUM' });
    const filtered = await call('tester', 'get', base + `/requirements?search=SEARCHABLE&type=NON_FUNCTIONAL&priority=HIGH&status=DRAFT&assigneeId=${accounts.dev.user.id}&page=1&pageSize=1`);
    expect(filtered.total).toBe(1);
    expect(filtered.items.map((item: any) => item.id)).toEqual([chosen.id]);
    expect((await call('pm', 'get', base + '/requirements?search=missing')).total).toBe(0);
    await call('pm', 'get', base + '/requirements?status=CLOSED', undefined, 400);
    await call('pm', 'get', base + '/requirements?type=UNKNOWN', undefined, 400);
    await call('pm', 'get', base + '/requirements?pageSize=101', undefined, 400);
    await call('pm', 'post', base + '/requirements', { title: 'Invalid assignee', description: 'Not a developer', type: 'FUNCTIONAL', assignedToId: accounts.tester.user.id }, 400);
    const archived = await call('pm', 'post', `${base}/requirements/${chosen.id}/archive`, { expectedRevision: chosen.revision }, 201);
    expect((await call('pm', 'get', base + '/requirements?status=DEPRECATED')).items[0].id).toBe(chosen.id);
    await call('pm', 'patch', `${base}/requirements/${chosen.id}`, { expectedRevision: archived.revision, title: 'Cannot edit', changeReason: 'Archived' }, 409);
    expect((await call('pm', 'get', `${base}/requirements/${chosen.id}/versions`))).toHaveLength(1);
  });

  it('updates plan membership atomically and rejects foreign or stale references', async () => {
    const base = await project();
    const foreignBase = await project('outsider');
    const first = await testCase(base, { title: 'First case' });
    const second = await testCase(base, { title: 'Second case' });
    const foreignCase = await testCase(foreignBase);
    let plan = await call('tester', 'post', base + '/test-plans', { title: 'Plan edit target', startDate: '2026-09-22', endDate: '2026-09-30', testCaseIds: [first.id, first.id] }, 201);
    expect(plan.testCases).toHaveLength(1);
    plan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, description: 'Changed scope', testCaseIds: [second.id] });
    expect(plan.testCases.map((entry: any) => entry.testCaseId)).toEqual([second.id]);
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision - 1, title: 'Stale title' }, 409);
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, endDate: '2026-09-01' }, 400);
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, testCaseIds: [foreignCase.id] }, 400);
    const unchanged = await call('tester', 'get', `${base}/test-plans/${plan.id}`);
    expect(unchanged.testCases.map((entry: any) => entry.testCaseId)).toEqual([second.id]);
    expect(unchanged.revision).toBe(plan.revision);
    plan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, testCaseIds: [] });
    expect(plan.testCases).toHaveLength(0);
    await call('tester', 'post', base + '/test-plans', { title: 'Invalid dates', startDate: '2026-09-30', endDate: '2026-09-22' }, 400);
    const archive = await call('tester', 'post', `${base}/test-plans/${plan.id}/archive`, { expectedRevision: plan.revision }, 201);
    expect(archive.status).toBe('ARCHIVED');
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: archive.revision, title: 'Cannot modify archive' }, 409);
    await call('tester', 'post', base + '/test-cases', { title: 'Invalid archived plan', testSteps: [{ action: 'Run' }], expectedResult: 'Done', testPlanIds: [plan.id] }, 400);
    expect((await call('tester', 'get', base + '/test-plans?status=ARCHIVED&search=target')).total).toBe(1);
    await call('tester', 'get', base + '/test-plans?status=READY', undefined, 400);
  });

  it('changes test plan memberships without rewriting old execution snapshots', async () => {
    const base = await project();
    const { req, tc, link } = await linked(base);
    const plan = await call('tester', 'post', base + '/test-plans', { title: 'Execution plan', testCaseIds: [tc.id] }, 201);
    const evidence = await execute(base, tc, req, { testPlanId: plan.id });
    let changed = await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, testPlanIds: [], testSteps: [{ action: 'Different action' }], expectedResult: 'New expected result', status: 'DRAFT' });
    expect(changed.planMemberships).toHaveLength(0);
    await execute(base, changed, req, {}, 400);
    const history = await call('pm', 'get', `${base}/executions/${evidence.id}`);
    expect(history.testCaseSnapshot.expectedResult).toBe('Correct response');
    expect(history.testCaseRevision).toBe(tc.revision);
    expect((await call('pm', 'get', `${base}/executions?testCaseId=${tc.id}&testPlanId=${plan.id}`)).total).toBe(1);
    await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: changed.revision, status: 'DEPRECATED' }, 400);
    changed = await call('tester', 'post', `${base}/test-cases/${tc.id}/archive`, { expectedRevision: changed.revision }, 201);
    expect(changed.status).toBe('DEPRECATED');
    await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: changed.revision, title: 'Cannot edit archive' }, 409);
    await call('tester', 'post', `${base}/links/${link.id}/review`, { requirementVersionId: req.approvedVersionId }, 409);
    expect((await call('pm', 'get', base + '/metrics')).coveredRequirements).toBe(0);
    expect((await call('pm', 'get', `${base}/executions/${evidence.id}`)).id).toBe(evidence.id);
    await call('tester', 'post', base + '/test-cases', { title: 'Archived on create', testSteps: [{ action: 'Run' }], expectedResult: 'Result', status: 'DEPRECATED' }, 400);
  });

  it('filters review queues and validates the selected plan during execution', async () => {
    const base = await project();
    let { req, tc, link } = await linked(base);
    const unrelated = await testCase(base, { title: 'Unlinked low priority', priority: 'LOW', status: 'DRAFT' });
    const plan = await call('tester', 'post', base + '/test-plans', { title: 'Review queue plan', testCaseIds: [tc.id] }, 201);
    const emptyPlan = await call('tester', 'post', base + '/test-plans', { title: 'Empty plan' }, 201);
    await execute(base, tc, req, { testPlanId: emptyPlan.id }, 400);
    req = await call('pm', 'patch', `${base}/requirements/${req.id}`, { expectedRevision: req.revision, title: 'Changed baseline', changeReason: 'Different behavior' });
    req = await call('pm', 'post', `${base}/requirements/${req.id}/submit`, { expectedRevision: req.revision }, 201);
    req = await call('pm', 'post', `${base}/requirements/${req.id}/approve`, { expectedRevision: req.revision }, 201);
    const queue = await call('tester', 'get', `${base}/test-cases?needsReview=true&testPlanId=${plan.id}&status=READY&priority=MEDIUM&search=Edge`);
    expect(queue.items.map((entry: any) => entry.id)).toEqual([tc.id]);
    expect((await call('tester', 'get', base + '/test-cases?needsReview=false&priority=LOW')).items[0].id).toBe(unrelated.id);
    await call('tester', 'get', base + '/test-cases?status=CLOSED', undefined, 400);
    await call('tester', 'get', base + '/test-cases?needsReview=maybe', undefined, 400);
    await call('tester', 'post', `${base}/links/${link.id}/review`, { requirementVersionId: req.approvedVersionId }, 201);
    expect((await call('tester', 'get', base + '/test-cases?needsReview=true')).total).toBe(0);
    const evidence = await execute(base, tc, req, { testPlanId: plan.id, status: 'SKIPPED' });
    await call('tester', 'delete', `${base}/links/${link.id}`);
    expect((await call('pm', 'get', `${base}/executions/${evidence.id}`)).requirementVersions).toHaveLength(1);
    expect((await call('pm', 'get', base + '/traceability')).rows[0].coverageStatus).toBe('ORPHAN');
    await execute(base, tc, req, {}, 400);
  });

  it('exports all filtered requirement records safely instead of only the current page', async () => {
    const base = await project();
    const formula = '=HYPERLINK("https://example.test","data")';
    const chosen = await requirement(base, { title: formula, type: 'NON_FUNCTIONAL', priority: 'HIGH', assignedToId: accounts.dev.user.id }, false);
    await requirement(base, { title: 'Other resource should be omitted', type: 'FUNCTIONAL', priority: 'LOW' }, false);
    const result = await response('dev', 'get', `${base}/export?resource=requirements&format=csv&type=NON_FUNCTIONAL&priority=HIGH&status=DRAFT&assigneeId=${accounts.dev.user.id}&page=3&pageSize=1`);
    expect(result.status).toBe(200);
    expect(result.text).toContain(chosen.reqCode);
    expect(result.text).toContain("'=HYPERLINK");
    expect(result.text).not.toContain('Other resource should be omitted');
    expect(result.text).toContain('"Exported records","1"');
    expect(result.text).toContain('Project-wide metric');
    const htmlReq = await requirement(base, { title: '<script>alert("unsafe")</script>', priority: 'LOW' }, false);
    const html = await response('pm', 'get', `${base}/export?resource=requirements&format=html&search=${encodeURIComponent(htmlReq.title)}`);
    expect(html.status).toBe(200);
    expect(html.text).toContain('&lt;script&gt;');
    expect(html.text).not.toContain('<script>alert');
    await call('pm', 'get', base + '/export?format=pdf', undefined, 400);
    await call('pm', 'get', base + '/export?resource=requirements&status=CLOSED', undefined, 400);
    await call('outsider', 'get', base + '/export?resource=requirements', undefined, 403);
  });

  it('filters traceability exports by the approved baseline and shows project-wide metrics', async () => {
    const base = await project();
    let { req, tc } = await linked(base);
    await execute(base, tc, req);
    await requirement(base, { title: 'Orphan export target', type: 'NON_FUNCTIONAL', priority: 'HIGH' });
    req = await call('pm', 'patch', `${base}/requirements/${req.id}`, { expectedRevision: req.revision, title: 'Pending draft title', type: 'USER_STORY', priority: 'LOW', changeReason: 'Draft must not alter baseline export' });
    const verified = await response('tester', 'get', base + '/export?resource=traceability&format=csv&status=VERIFIED&type=FUNCTIONAL&priority=MEDIUM&search=Edge');
    expect(verified.status).toBe(200);
    expect(verified.text).toContain(req.reqCode);
    expect(verified.text).not.toContain('Pending draft title');
    expect(verified.text).not.toContain('Orphan export target');
    const orphan = await response('pm', 'get', base + '/export?resource=traceability&format=html&status=ORPHAN');
    expect(orphan.status).toBe(200);
    expect(orphan.text).toContain('Orphan export target');
    expect(orphan.text).not.toContain('Pending draft title');
    expect(orphan.text).toContain('Chỉ số toàn dự án');
  });

  it('validates defect sources, rejects invalid transitions and excludes rejected defects from density', async () => {
    const base = await project();
    const { req, tc } = await linked(base);
    const passed = await execute(base, tc, req);
    const fields = { title: 'Validation defect', description: 'Observed issue', stepsToReproduce: 'Reproduce this result', severity: 'MINOR', priority: 'HIGH' };
    await call('tester', 'post', base + '/defects', { ...fields, source: 'EXECUTION', testExecutionId: passed.id }, 400);
    await call('tester', 'post', base + '/defects', { ...fields, source: 'MANUAL', requirementVersionIds: [req.currentVersionId], testExecutionId: passed.id }, 400);
    let defect = await call('tester', 'post', base + '/defects', { ...fields, source: 'MANUAL', requirementVersionIds: [req.approvedVersionId] }, 201);
    await call('pm', 'post', `${base}/defects/${defect.id}/assign`, { expectedRevision: defect.revision, assigneeId: accounts.tester.user.id }, 400);
    await call('dev', 'post', `${base}/defects/${defect.id}/start`, { expectedRevision: defect.revision }, 403);
    await call('tester', 'post', `${base}/defects/${defect.id}/retest`, { expectedRevision: defect.revision, status: 'PASSED', actualResult: 'No resolution' }, 409);
    const unsupported = await testCase(base);
    await call('tester', 'post', `${base}/defects/${defect.id}/verification`, { expectedRevision: defect.revision, testCaseId: unsupported.id, note: 'Pre-resolve verification blocked' }, 409);
    defect = await call('pm', 'post', `${base}/defects/${defect.id}/reject`, { expectedRevision: defect.revision, reason: 'Duplicate finding' }, 201);
    await call('pm', 'post', `${base}/defects/${defect.id}/reject`, { expectedRevision: defect.revision, reason: 'Again' }, 409);
    expect((await call('pm', 'get', base + '/metrics')).defectDensity).toBe(0);
    expect((await call('tester', 'get', base + '/defects?status=REJECTED&search=VALIDATION')).items[0].id).toBe(defect.id);
    await call('pm', 'get', base + '/defects?status=DRAFT', undefined, 400);
    const csv = await response('pm', 'get', base + '/export?resource=defects&status=REJECTED&priority=HIGH&search=Validation');
    expect(csv.status).toBe(200);
    expect(csv.text).toContain(defect.defectCode);
    expect(csv.text).not.toContain('Duplicate finding');
    const empty = await response('pm', 'get', `${base}/export?resource=defects&assigneeId=${accounts.dev.user.id}`);
    expect(empty.text).toContain('"Exported records","0"');
    await call('pm', 'get', base + '/export?resource=defects&status=DRAFT', undefined, 400);
  });

  it('rejects null mutation fields without advancing revisions or destroying relationships', async () => {
    const base = await project();
    const { req, tc } = await linked(base);
    const plan = await call('tester', 'post', base + '/test-plans', { title: 'Null mutation plan', testCaseIds: [tc.id] }, 201);
    await call('pm', 'patch', `${base}/requirements/${req.id}`, { expectedRevision: req.revision, title: null, changeReason: 'Invalid null title' }, 400);
    await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, testSteps: null }, 400);
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, testCaseIds: null }, 400);
    expect((await call('pm', 'get', `${base}/requirements/${req.id}`)).revision).toBe(req.revision);
    expect((await call('tester', 'get', `${base}/test-cases/${tc.id}`)).revision).toBe(tc.revision);
    expect((await call('tester', 'get', `${base}/test-plans/${plan.id}`)).testCases).toHaveLength(1);
  });

  it('keeps archived projects readable while rejecting domain mutations', async () => {
    const base = await project();
    const { req, tc, link } = await linked(base);
    const evidence = await execute(base, tc, req);
    await call('pm', 'patch', base, { status: 'ARCHIVED' });
    await call('tester', 'post', `${base}/links/${link.id}/review`, { requirementVersionId: req.approvedVersionId }, 403);
    await execute(base, tc, req, {}, 403);
    await call('pm', 'post', `${base}/requirements/${req.id}/archive`, { expectedRevision: req.revision }, 403);
    expect((await call('pm', 'get', `${base}/executions/${evidence.id}`)).id).toBe(evidence.id);
    const exportResult = await response('tester', 'get', base + '/export?format=csv');
    expect(exportResult.status).toBe(200);
  });
});
