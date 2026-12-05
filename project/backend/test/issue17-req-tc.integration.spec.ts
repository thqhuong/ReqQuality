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

integration('Issue #17 Requirement-TestCase baseline, revision and RBAC verification', () => {
  let app: INestApplication;
  const accounts: Record<string, any> = {};
  const stamp = Date.now().toString(36) + randomBytes(3).toString('hex');
  const password = 'Issue17Verify123!';
  let mainBase = '';
  let otherBase = '';
  let reqA: any;
  let reqB: any;
  let reqA_v1 = '';
  let reqA_v2 = '';
  let reqB_v1 = '';
  let reqB_v2 = '';
  let planArchived: any;
  let planActive: any;
  let tcAB: any;
  let linkA: any;
  let linkB: any;
  let execV1: any;

  async function call(
    actor: string | null,
    method: string,
    path: string,
    body?: object,
    expectedStatus = 200,
  ) {
    const client = (request(app.getHttpServer()) as any)[method]('/api/v1' + path);
    if (actor) client.set('Authorization', 'Bearer ' + accounts[actor].accessToken);
    if (body !== undefined) client.send(body);
    const result = await client;
    if (result.status !== expectedStatus) {
      throw new Error(
        `${method.toUpperCase()} ${path}: expected ${expectedStatus}, received ${result.status}: ${JSON.stringify(result.body)}`,
      );
    }
    return result.body;
  }

  async function createApprovedReq(base: string, title: string) {
    let req = await call(
      'pm',
      'post',
      base + '/requirements',
      {
        title,
        description: `Baseline specification for ${title}`,
        acceptanceCriteria: `Verified criteria for ${title}`,
        type: 'FUNCTIONAL',
        priority: 'HIGH',
      },
      201,
    );
    req = await call('pm', 'post', `${base}/requirements/${req.id}/submit`, { expectedRevision: req.revision }, 201);
    return call('pm', 'post', `${base}/requirements/${req.id}/approve`, { expectedRevision: req.revision }, 201);
  }

  beforeAll(async () => {
    if (!/^\/[^/]+_test$/.test(new URL(databaseUrl!).pathname)) {
      throw new Error('Issue #17 integration tests require a dedicated database ending in _test.');
    }
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||= 'reqquality-issue17-test-only-secret-at-least-32-chars';
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();

    for (const role of ['pm', 'dev', 'tester', 'outsider']) {
      accounts[role] = await call(
        null,
        'post',
        '/auth/register',
        { email: `issue17.${role}.${stamp}@example.test`, password, fullName: `Issue17 ${role}` },
        201,
      );
    }

    const mainKey = ('M' + randomBytes(3).toString('hex')).slice(0, 10).toUpperCase();
    const otherKey = ('O' + randomBytes(3).toString('hex')).slice(0, 10).toUpperCase();
    const projectMain = await call('pm', 'post', '/projects', { key: mainKey, name: 'Issue 17 Main Project' }, 201);
    mainBase = '/projects/' + projectMain.id;
    await call('pm', 'post', mainBase + '/members', { email: accounts.dev.user.email, role: 'DEVELOPER' }, 201);
    await call('pm', 'post', mainBase + '/members', { email: accounts.tester.user.email, role: 'TESTER' }, 201);

    const projectOther = await call('outsider', 'post', '/projects', { key: otherKey, name: 'Issue 17 Foreign Project' }, 201);
    otherBase = '/projects/' + projectOther.id;
    await call('outsider', 'post', otherBase + '/members', { email: accounts.tester.user.email, role: 'TESTER' }, 201);
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
  });

  it('Q17-01: keeps approved baseline valid during draft/submit and marks only divergent links NEEDS_REVIEW on approval', async () => {
    reqA = await createApprovedReq(mainBase, 'Requirement A — Checkout rules');
    reqB = await createApprovedReq(mainBase, 'Requirement B — Invoice rounding');
    reqA_v1 = reqA.approvedVersionId;
    reqB_v1 = reqB.approvedVersionId;

    planArchived = await call('tester', 'post', mainBase + '/test-plans', { title: 'Plan to Archive Later' }, 201);
    planActive = await call('tester', 'post', mainBase + '/test-plans', { title: 'Active Regression Plan' }, 201);
    tcAB = await call(
      'tester',
      'post',
      mainBase + '/test-cases',
      {
        title: 'TC-AB Checkout and Invoice',
        testSteps: [{ action: 'Add item and compute invoice', expectedResult: 'Totals match A and B' }],
        expectedResult: 'Totals match both baselines',
        status: 'READY',
        testPlanIds: [planArchived.id, planActive.id],
      },
      201,
    );

    linkA = await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcAB.id }, 201);
    linkB = await call('tester', 'post', mainBase + '/links', { requirementId: reqB.id, testCaseId: tcAB.id }, 201);

    execV1 = await call(
      'tester',
      'post',
      mainBase + '/executions',
      {
        testCaseId: tcAB.id,
        testPlanId: planArchived.id,
        expectedRevision: tcAB.revision,
        expectedRequirementVersionIds: [reqA_v1, reqB_v1],
        status: 'PASSED',
        actualResult: 'v1 baselines passed',
      },
      201,
    );

    let matrix = await call('pm', 'get', mainBase + '/traceability');
    expect(matrix.rows.find((r: any) => r.requirement.id === reqA.id).coverageStatus).toBe('VERIFIED');
    expect(matrix.rows.find((r: any) => r.requirement.id === reqB.id).coverageStatus).toBe('VERIFIED');

    // Draft v2 + Submit UNDER_REVIEW must NOT change approved baseline or mark links NEEDS_REVIEW
    reqA = await call('pm', 'patch', `${mainBase}/requirements/${reqA.id}`, {
      expectedRevision: reqA.revision,
      title: 'Requirement A — Checkout rules v2',
      changeReason: 'Update threshold rule',
    });
    expect(reqA.approvedVersionId).toBe(reqA_v1);
    reqA = await call('pm', 'post', `${mainBase}/requirements/${reqA.id}/submit`, { expectedRevision: reqA.revision }, 201);
    expect(reqA.approvedVersionId).toBe(reqA_v1);
    expect((await call('tester', 'get', `${mainBase}/test-cases?needsReview=true`)).total).toBe(0);

    let tcNow = await call('tester', 'get', `${mainBase}/test-cases/${tcAB.id}`);
    expect(tcNow.requirementLinks.find((l: any) => l.id === linkA.id).status).toBe('VALID');
    expect(tcNow.requirementLinks.find((l: any) => l.id === linkB.id).status).toBe('VALID');
    matrix = await call('pm', 'get', mainBase + '/traceability');
    expect(matrix.rows.find((r: any) => r.requirement.id === reqA.id).coverageStatus).toBe('VERIFIED');

    // Approve v2: only linkA diverges and becomes NEEDS_REVIEW; linkB remains VALID
    reqA = await call('pm', 'post', `${mainBase}/requirements/${reqA.id}/approve`, { expectedRevision: reqA.revision }, 201);
    reqA_v2 = reqA.approvedVersionId;
    expect(reqA_v2).not.toBe(reqA_v1);

    tcNow = await call('tester', 'get', `${mainBase}/test-cases/${tcAB.id}`);
    const latestLinkA = tcNow.requirementLinks.find((l: any) => l.id === linkA.id);
    const latestLinkB = tcNow.requirementLinks.find((l: any) => l.id === linkB.id);
    expect(latestLinkA.status).toBe('NEEDS_REVIEW');
    expect(latestLinkA.reviewedVersionId).toBe(reqA_v1);
    expect(latestLinkB.status).toBe('VALID');
    expect(latestLinkB.reviewedVersionId).toBe(reqB_v1);

    const needsReviewList = await call('tester', 'get', `${mainBase}/test-cases?needsReview=true`);
    expect(needsReviewList.items.map((item: any) => item.id)).toContain(tcAB.id);

    matrix = await call('pm', 'get', mainBase + '/traceability');
    expect(matrix.rows.find((r: any) => r.requirement.id === reqA.id).coverageStatus).toBe('NEEDS_REVIEW');
    expect(matrix.rows.find((r: any) => r.requirement.id === reqB.id).coverageStatus).toBe('IN_PROGRESS');

    await call(
      'tester',
      'post',
      mainBase + '/executions',
      {
        testCaseId: tcAB.id,
        expectedRevision: tcAB.revision,
        expectedRequirementVersionIds: [reqA_v1, reqB_v1],
        status: 'PASSED',
        actualResult: 'Must fail while linkA is NEEDS_REVIEW',
      },
      409,
    );
  });

  it('Q17-02: reviews links independently, keeps needsReview while sibling link is unreviewed, and creates no PASS execution', async () => {
    reqB = await call('pm', 'patch', `${mainBase}/requirements/${reqB.id}`, {
      expectedRevision: reqB.revision,
      description: 'Updated invoice rounding v2',
      changeReason: 'New tax rounding',
    });
    reqB = await call('pm', 'post', `${mainBase}/requirements/${reqB.id}/submit`, { expectedRevision: reqB.revision }, 201);
    reqB = await call('pm', 'post', `${mainBase}/requirements/${reqB.id}/approve`, { expectedRevision: reqB.revision }, 201);
    reqB_v2 = reqB.approvedVersionId;

    const execBefore = (await call('tester', 'get', `${mainBase}/executions?testCaseId=${tcAB.id}`)).total;

    // Reviewing with stale baseline is rejected
    await call('tester', 'post', `${mainBase}/links/${linkA.id}/review`, { requirementVersionId: reqA_v1 }, 409);

    // Review linkA to reqA_v2: linkB remains NEEDS_REVIEW, test still in needsReview=true
    const reviewedA = await call('tester', 'post', `${mainBase}/links/${linkA.id}/review`, { requirementVersionId: reqA_v2 }, 201);
    expect(reviewedA.status).toBe('VALID');
    expect(reviewedA.reviewedVersionId).toBe(reqA_v2);

    let tcNow = await call('tester', 'get', `${mainBase}/test-cases/${tcAB.id}`);
    expect(tcNow.requirementLinks.find((l: any) => l.id === linkB.id).status).toBe('NEEDS_REVIEW');
    expect((await call('tester', 'get', `${mainBase}/test-cases?needsReview=true`)).items.map((i: any) => i.id)).toContain(tcAB.id);
    expect((await call('tester', 'get', `${mainBase}/executions?testCaseId=${tcAB.id}`)).total).toBe(execBefore);

    let matrix = await call('pm', 'get', mainBase + '/traceability');
    const rowA1 = matrix.rows.find((r: any) => r.requirement.id === reqA.id);
    expect(rowA1.testCases[0].latestStatus).toBe('NOT_RUN');
    expect(rowA1.testCases[0].needsReview).toBe(false);

    // Review linkB to reqB_v2: clears needsReview, creates no execution/PASS
    const reviewedB = await call('tester', 'post', `${mainBase}/links/${linkB.id}/review`, { requirementVersionId: reqB_v2 }, 201);
    expect(reviewedB.status).toBe('VALID');
    expect(reviewedB.reviewedVersionId).toBe(reqB_v2);

    expect((await call('tester', 'get', `${mainBase}/test-cases?needsReview=true`)).total).toBe(0);
    expect((await call('tester', 'get', `${mainBase}/executions?testCaseId=${tcAB.id}`)).total).toBe(execBefore);

    matrix = await call('pm', 'get', mainBase + '/traceability');
    const rowA2 = matrix.rows.find((r: any) => r.requirement.id === reqA.id);
    const rowB2 = matrix.rows.find((r: any) => r.requirement.id === reqB.id);
    expect(rowA2.coverageStatus).toBe('IN_PROGRESS');
    expect(rowB2.coverageStatus).toBe('IN_PROGRESS');
    expect(rowA2.testCases[0].latestStatus).toBe('NOT_RUN');
  });

  it('Q17-03: allows unlinked cases in library and rejects unapproved baselines, foreign project IDs, and duplicate links', async () => {
    const tcUnlinkedReady = await call(
      'tester',
      'post',
      mainBase + '/test-cases',
      {
        title: 'TC-Unlinked Ready',
        testSteps: [{ action: 'Check standalone library item' }],
        expectedResult: 'Stored in library',
        status: 'READY',
      },
      201,
    );
    const tcUnlinkedDraft = await call(
      'tester',
      'post',
      mainBase + '/test-cases',
      {
        title: 'TC-Unlinked Draft',
        testSteps: [{ action: 'Draft step' }],
        expectedResult: 'Stored as DRAFT',
        status: 'DRAFT',
      },
      201,
    );
    const library = await call('tester', 'get', mainBase + '/test-cases?pageSize=50');
    expect(library.items.map((i: any) => i.id)).toEqual(expect.arrayContaining([tcUnlinkedReady.id, tcUnlinkedDraft.id]));

    await call(
      'tester',
      'post',
      mainBase + '/executions',
      {
        testCaseId: tcUnlinkedReady.id,
        expectedRevision: tcUnlinkedReady.revision,
        expectedRequirementVersionIds: [],
        status: 'PASSED',
        actualResult: 'Cannot execute unlinked case',
      },
      400,
    );

    const reqDraftOnly = await call(
      'pm',
      'post',
      mainBase + '/requirements',
      { title: 'Unapproved Draft Req', description: 'No baseline yet', type: 'USER_STORY' },
      201,
    );
    await call('tester', 'post', mainBase + '/links', { requirementId: reqDraftOnly.id, testCaseId: tcUnlinkedReady.id }, 400);

    // Cross-project IDs on links/review/delete must be rejected with 404 (even though tester is TESTER in both projects)
    const reqOther = await call(
      'outsider',
      'post',
      otherBase + '/requirements',
      { title: 'Foreign Req', description: 'Other project', type: 'FUNCTIONAL' },
      201,
    );
    const reqOtherSub = await call('outsider', 'post', `${otherBase}/requirements/${reqOther.id}/submit`, { expectedRevision: reqOther.revision }, 201);
    const reqOtherApp = await call('outsider', 'post', `${otherBase}/requirements/${reqOther.id}/approve`, { expectedRevision: reqOtherSub.revision }, 201);
    const tcOther = await call(
      'tester',
      'post',
      otherBase + '/test-cases',
      { title: 'Foreign TC', testSteps: [{ action: 'Step' }], expectedResult: 'Result', status: 'READY' },
      201,
    );
    const linkOther = await call('tester', 'post', otherBase + '/links', { requirementId: reqOtherApp.id, testCaseId: tcOther.id }, 201);

    await call('tester', 'post', mainBase + '/links', { requirementId: reqOtherApp.id, testCaseId: tcUnlinkedReady.id }, 404);
    await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcOther.id }, 404);
    await call('tester', 'post', `${mainBase}/links/${linkOther.id}/review`, { requirementVersionId: reqOtherApp.approvedVersionId }, 404);
    await call('tester', 'delete', `${mainBase}/links/${linkOther.id}`, undefined, 404);

    // Duplicate (reqA, tcAB) link rejected with 409 without duplicating rows
    await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcAB.id }, 409);
    const tcNow = await call('tester', 'get', `${mainBase}/test-cases/${tcAB.id}`);
    expect(tcNow.requirementLinks).toHaveLength(2);

    // Link, unlink, and re-link clean pair
    const tempLink = await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcUnlinkedReady.id }, 201);
    await call('tester', 'delete', `${mainBase}/links/${tempLink.id}`);
    const relink = await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcUnlinkedReady.id }, 201);
    expect(relink.id).not.toBe(tempLink.id);
    await call('tester', 'delete', `${mainBase}/links/${relink.id}`);
  });

  it('Q17-04: enforces PM/Developer/Tester/Outsider RBAC matrix across requirement, test, link, and execution routes', async () => {
    // Developer allowed to create/patch/submit DRAFT requirement, forbidden once UNDER_REVIEW/APPROVED or on approve/archive
    let devReq = await call(
      'dev',
      'post',
      mainBase + '/requirements',
      { title: 'Dev Draft Story', description: 'Editable only while draft', type: 'USER_STORY' },
      201,
    );
    devReq = await call('dev', 'patch', `${mainBase}/requirements/${devReq.id}`, {
      expectedRevision: devReq.revision,
      title: 'Dev Draft Story Edited',
      changeReason: 'Refine acceptance notes',
    });
    devReq = await call('dev', 'post', `${mainBase}/requirements/${devReq.id}/submit`, { expectedRevision: devReq.revision }, 201);
    await call('dev', 'patch', `${mainBase}/requirements/${devReq.id}`, {
      expectedRevision: devReq.revision,
      title: 'Denied after submit',
      changeReason: 'Should fail 403',
    }, 403);
    await call('dev', 'patch', `${mainBase}/requirements/${reqA.id}`, {
      expectedRevision: reqA.revision,
      title: 'Denied on approved head',
      changeReason: 'Should fail 403',
    }, 403);
    await call('dev', 'post', `${mainBase}/requirements/${devReq.id}/approve`, { expectedRevision: devReq.revision }, 403);
    await call('dev', 'post', `${mainBase}/requirements/${devReq.id}/archive`, { expectedRevision: devReq.revision }, 403);

    // Tester forbidden on all Requirement writes
    await call('tester', 'post', mainBase + '/requirements', { title: 'Denied', description: 'No', type: 'FUNCTIONAL' }, 403);
    await call('tester', 'patch', `${mainBase}/requirements/${reqA.id}`, { expectedRevision: reqA.revision, title: 'Denied', changeReason: 'No' }, 403);
    await call('tester', 'post', `${mainBase}/requirements/${devReq.id}/approve`, { expectedRevision: devReq.revision }, 403);
    await call('tester', 'post', `${mainBase}/requirements/${reqA.id}/archive`, { expectedRevision: reqA.revision }, 403);

    // PM and Developer forbidden on TestPlan / TestCase / Link / Execution mutations
    for (const actor of ['pm', 'dev']) {
      await call(actor, 'post', mainBase + '/test-plans', { title: 'Denied plan' }, 403);
      await call(actor, 'patch', `${mainBase}/test-plans/${planActive.id}`, { expectedRevision: planActive.revision, title: 'Denied' }, 403);
      await call(actor, 'post', mainBase + '/test-cases', { title: 'Denied case', testSteps: [{ action: 'x' }], expectedResult: 'y' }, 403);
      await call(actor, 'patch', `${mainBase}/test-cases/${tcAB.id}`, { expectedRevision: tcAB.revision, title: 'Denied' }, 403);
      await call(actor, 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcAB.id }, 403);
      await call(actor, 'post', `${mainBase}/links/${linkA.id}/review`, { requirementVersionId: reqA_v2 }, 403);
      await call(actor, 'delete', `${mainBase}/links/${linkA.id}`, undefined, 403);
      await call(actor, 'post', mainBase + '/executions', {
        testCaseId: tcAB.id,
        expectedRevision: tcAB.revision,
        expectedRequirementVersionIds: [reqA_v2, reqB_v2],
        status: 'PASSED',
        actualResult: 'Denied',
      }, 403);
    }

    // Outsider denied on all reads and writes in main project
    await call('outsider', 'get', mainBase + '/requirements', undefined, 403);
    await call('outsider', 'get', mainBase + '/test-cases', undefined, 403);
    await call('outsider', 'get', mainBase + '/executions', undefined, 403);
    await call('outsider', 'get', mainBase + '/traceability', undefined, 403);
    await call('outsider', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcAB.id }, 403);
  });

  it('Q17-05: rejects stale revisions with 409 rollback and preserves historical execution and archived plan evidence', async () => {
    const reqVersionsBefore = (await call('pm', 'get', `${mainBase}/requirements/${reqA.id}/versions`)).length;
    await call('pm', 'patch', `${mainBase}/requirements/${reqA.id}`, {
      expectedRevision: reqA.revision - 1,
      title: 'Stale title must rollback',
      changeReason: 'Stale',
    }, 409);
    await call('pm', 'post', `${mainBase}/requirements/${reqA.id}/approve`, { expectedRevision: reqA.revision - 1 }, 409);
    const reqAfterStale = await call('pm', 'get', `${mainBase}/requirements/${reqA.id}`);
    expect(reqAfterStale.approvedVersionId).toBe(reqA_v2);
    expect((await call('pm', 'get', `${mainBase}/requirements/${reqA.id}/versions`)).length).toBe(reqVersionsBefore);

    await call('tester', 'patch', `${mainBase}/test-cases/${tcAB.id}`, {
      expectedRevision: tcAB.revision + 1,
      title: 'Stale case must rollback',
    }, 409);
    const tcAfterStale = await call('tester', 'get', `${mainBase}/test-cases/${tcAB.id}`);
    expect(tcAfterStale.revision).toBe(tcAB.revision);
    expect(tcAfterStale.title).toBe(tcAB.title);

    const execTotalBefore = (await call('tester', 'get', `${mainBase}/executions?testCaseId=${tcAB.id}`)).total;
    await call('tester', 'post', mainBase + '/executions', {
      testCaseId: tcAB.id,
      expectedRevision: tcAB.revision + 1,
      expectedRequirementVersionIds: [reqA_v2, reqB_v2],
      status: 'PASSED',
      actualResult: 'Stale test case revision',
    }, 409);
    await call('tester', 'post', mainBase + '/executions', {
      testCaseId: tcAB.id,
      expectedRevision: tcAB.revision,
      expectedRequirementVersionIds: [reqA_v1, reqB_v1],
      status: 'PASSED',
      actualResult: 'Stale baseline versions',
    }, 409);
    expect((await call('tester', 'get', `${mainBase}/executions?testCaseId=${tcAB.id}`)).total).toBe(execTotalBefore);

    // Archive planArchived and update tcAB -> historical execV1 & archived plan membership remain intact
    await call('tester', 'post', `${mainBase}/test-plans/${planArchived.id}/archive`, { expectedRevision: planArchived.revision }, 201);
    tcAB = await call('tester', 'patch', `${mainBase}/test-cases/${tcAB.id}`, {
      expectedRevision: tcAB.revision,
      title: 'TC-AB Revision 2',
      expectedResult: 'Updated expected result r2',
      testPlanIds: [planArchived.id],
    });
    expect(tcAB.revision).toBe(2);

    const oldExec = await call('pm', 'get', `${mainBase}/executions/${execV1.id}`);
    expect(oldExec.testCaseRevision).toBe(1);
    expect(oldExec.testCaseSnapshot.expectedResult).toBe('Totals match both baselines');
    expect(oldExec.requirementVersions.map((v: any) => v.requirementVersionId).sort()).toEqual([reqA_v1, reqB_v1].sort());

    const archivedPlanState = await call('tester', 'get', `${mainBase}/test-plans/${planArchived.id}`);
    expect(archivedPlanState.testCases.map((entry: any) => entry.testCaseId)).toContain(tcAB.id);
    const activePlanState = await call('tester', 'get', `${mainBase}/test-plans/${planActive.id}`);
    expect(activePlanState.testCases.map((entry: any) => entry.testCaseId)).not.toContain(tcAB.id);
  });

  it('Q17-06: blocks all artifact mutations on ARCHIVED project while preserving member reads', async () => {
    const devDraftForArchive = await call(
      'dev',
      'post',
      mainBase + '/requirements',
      { title: 'Draft before archive', description: 'Will become read-only', type: 'FUNCTIONAL' },
      201,
    );
    await call('pm', 'patch', mainBase, { status: 'ARCHIVED' });

    await call('pm', 'post', mainBase + '/requirements', { title: 'Blocked', description: 'Archived', type: 'FUNCTIONAL' }, 403);
    await call('pm', 'patch', `${mainBase}/requirements/${reqA.id}`, { expectedRevision: reqA.revision, title: 'Blocked', changeReason: 'Archived' }, 403);
    await call('pm', 'post', `${mainBase}/requirements/${reqA.id}/archive`, { expectedRevision: reqA.revision }, 403);
    await call('dev', 'patch', `${mainBase}/requirements/${devDraftForArchive.id}`, { expectedRevision: devDraftForArchive.revision, title: 'Blocked Dev Draft', changeReason: 'Archived' }, 403);
    await call('tester', 'post', mainBase + '/test-cases', { title: 'Blocked', testSteps: [{ action: 'x' }], expectedResult: 'y' }, 403);
    await call('tester', 'patch', `${mainBase}/test-cases/${tcAB.id}`, { expectedRevision: tcAB.revision, title: 'Blocked' }, 403);
    await call('tester', 'post', mainBase + '/test-plans', { title: 'Blocked' }, 403);
    await call('tester', 'post', mainBase + '/links', { requirementId: reqA.id, testCaseId: tcAB.id }, 403);
    await call('tester', 'post', `${mainBase}/links/${linkA.id}/review`, { requirementVersionId: reqA_v2 }, 403);
    await call('tester', 'delete', `${mainBase}/links/${linkA.id}`, undefined, 403);
    await call('tester', 'post', mainBase + '/executions', {
      testCaseId: tcAB.id,
      expectedRevision: tcAB.revision,
      expectedRequirementVersionIds: [reqA_v2, reqB_v2],
      status: 'PASSED',
      actualResult: 'Blocked',
    }, 403);

    await call('pm', 'get', mainBase + '/requirements');
    await call('tester', 'get', mainBase + '/test-cases');
    await call('dev', 'get', mainBase + '/executions');
    await call('pm', 'get', mainBase + '/traceability');
  });
});
