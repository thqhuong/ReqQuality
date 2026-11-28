import { randomBytes } from 'crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { ApiExceptionFilter } from '../src/common/api-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';
import { resolveIntegrationSuite } from './integration-db';

const databaseUrl = process.env.TEST_DATABASE_URL;
const integration = resolveIntegrationSuite();
jest.setTimeout(30_000);

integration('Issue 9 retest verification target ordering', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const accounts: Record<string, any> = {};
  const stamp = Date.now().toString(36) + randomBytes(4).toString('hex');
  const keyPrefix = 'R' + randomBytes(3).toString('hex').toUpperCase();
  let counter = 0;

  async function call(
    actor: string | null,
    method: string,
    path: string,
    body?: object,
    status = 200,
  ) {
    const client = (request(app.getHttpServer()) as any)[method](
      '/api/v1' + path,
    );
    if (actor)
      client.set('Authorization', 'Bearer ' + accounts[actor].accessToken);
    if (body !== undefined) client.send(body);
    const result = await client;
    if (result.status !== status) {
      throw new Error(
        `${method.toUpperCase()} ${path}: expected ${status}, received ${result.status} (${JSON.stringify(result.body)})`,
      );
    }
    return result.body;
  }

  async function setupProject() {
    const project = await call(
      'pm',
      'post',
      '/projects',
      {
        key: keyPrefix + String(++counter).padStart(2, '0'),
        name: 'Issue 9 Retest Ordering ' + counter,
      },
      201,
    );
    const base = '/projects/' + project.id;
    await call(
      'pm',
      'post',
      base + '/members',
      { email: accounts.dev.user.email, role: 'DEVELOPER' },
      201,
    );
    await call(
      'pm',
      'post',
      base + '/members',
      { email: accounts.tester.user.email, role: 'TESTER' },
      201,
    );
    return { project, base };
  }

  async function createApprovedRequirement(base: string, title: string) {
    let req = await call(
      'pm',
      'post',
      base + '/requirements',
      {
        title,
        description: 'Requirement for Issue 9 verification ordering',
        acceptanceCriteria: 'Verification target must be confirmed after latest RESOLVED',
        type: 'FUNCTIONAL',
        priority: 'HIGH',
      },
      201,
    );
    req = await call(
      'pm',
      'post',
      `${base}/requirements/${req.id}/submit`,
      { expectedRevision: req.revision },
      201,
    );
    req = await call(
      'pm',
      'post',
      `${base}/requirements/${req.id}/approve`,
      { expectedRevision: req.revision },
      201,
    );
    return req;
  }

  async function createReadyCase(
    base: string,
    title: string,
    requirementId?: string,
  ) {
    const tc = await call(
      'tester',
      'post',
      base + '/test-cases',
      {
        title,
        testSteps: [{ action: 'Execute defect verification scenario' }],
        expectedResult: 'Behavior matches current approved baseline',
        status: 'READY',
      },
      201,
    );
    if (requirementId) {
      await call(
        'tester',
        'post',
        base + '/links',
        { requirementId, testCaseId: tc.id },
        201,
      );
    }
    return tc;
  }

  async function recordFailedExecution(base: string, tc: any, req: any) {
    return call(
      'tester',
      'post',
      base + '/executions',
      {
        testCaseId: tc.id,
        expectedRevision: tc.revision,
        expectedRequirementVersionIds: [req.approvedVersionId],
        status: 'FAILED',
        actualResult: 'Initial defect observed during execution',
      },
      201,
    );
  }

  async function snapshotCounts(projectId: string, defectId: string) {
    const [executions, history, notifications, defect] = await Promise.all([
      prisma.testExecution.count({ where: { projectId } }),
      prisma.defectStatusHistory.count({ where: { defectId } }),
      prisma.notification.count({ where: { projectId } }),
      prisma.defect.findUniqueOrThrow({ where: { id: defectId } }),
    ]);
    return {
      executions,
      history,
      notifications,
      status: defect.status,
      revision: defect.revision,
      verificationTestCaseId: defect.verificationTestCaseId,
    };
  }

  beforeAll(async () => {
    if (!/^\/[^/]+_test$/.test(new URL(databaseUrl!).pathname)) {
      throw new Error(
        'Issue 9 integration tests require a dedicated database ending in _test.',
      );
    }
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||=
      'reqquality-issue9-test-only-secret-at-least-32-characters';
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    prisma = app.get(PrismaService);
    for (const actor of ['pm', 'dev', 'tester']) {
      accounts[actor] = await call(
        null,
        'post',
        '/auth/register',
        {
          email: `issue9.${actor}.${stamp}@example.test`,
          password: 'Issue9Retest123!',
          fullName: 'Issue 9 ' + actor,
        },
        201,
      );
    }
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
  });

  it('R01 blocks verification selection before RESOLVED and rejects unconfirmed retest with 409 without side effects', async () => {
    const { project, base } = await setupProject();
    const req = await createApprovedRequirement(base, 'Pre-resolve guard req');
    const tc = await createReadyCase(base, 'Pre-resolve verification case', req.id);
    const origin = await recordFailedExecution(base, tc, req);

    let defect = await call(
      'tester',
      'post',
      base + '/defects',
      {
        source: 'EXECUTION',
        testExecutionId: origin.id,
        title: 'Defect before resolution',
        description: 'Observed on first failed run',
        stepsToReproduce: 'Run checkout with zero quantity',
        severity: 'MAJOR',
        priority: 'HIGH',
      },
      201,
    );

    // Must reject verification target while NEW
    const beforeNew = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Premature selection while NEW',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeNew);

    // Must reject verification target while ASSIGNED
    defect = await call(
      'pm',
      'post',
      `${base}/defects/${defect.id}/assign`,
      { expectedRevision: defect.revision, assigneeId: accounts.dev.user.id },
      201,
    );
    const beforeAssigned = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Premature selection while ASSIGNED',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeAssigned);

    // Must reject verification target while IN_PROGRESS
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    const beforeProgress = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Premature selection while IN_PROGRESS',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeProgress);

    // After RESOLVED, retest without post-resolve verification must fail with 409 and leave DB untouched
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      { expectedRevision: defect.revision, resolutionNotes: 'Initial fix applied' },
      201,
    );
    expect(defect.verificationTestCaseId).toBeNull();
    const beforeRetest = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Attempted retest without confirmation',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeRetest);
  });

  it('R02 invalidates old verification targets across multiple reopen-resolve rounds while preserving origin and all transitions', async () => {
    const { project, base } = await setupProject();
    const req = await createApprovedRequirement(base, 'Multi-round retest req');
    const tc = await createReadyCase(base, 'Multi-round verification case', req.id);
    const origin = await recordFailedExecution(base, tc, req);

    let defect = await call(
      'tester',
      'post',
      base + '/defects',
      {
        source: 'EXECUTION',
        testExecutionId: origin.id,
        title: 'Multi-round defect',
        description: 'Needs multiple fix iterations',
        stepsToReproduce: 'Submit negative discount',
        severity: 'CRITICAL',
        priority: 'HIGH',
      },
      201,
    );

    // Round 1: ASSIGNED -> IN_PROGRESS -> RESOLVED -> verify -> BLOCKED -> SKIPPED -> FAILED (REOPENED)
    defect = await call(
      'pm',
      'post',
      `${base}/defects/${defect.id}/assign`,
      { expectedRevision: defect.revision, assigneeId: accounts.dev.user.id },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      { expectedRevision: defect.revision, resolutionNotes: 'Fix round 1' },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Confirmed for round 1',
      },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'BLOCKED',
        actualResult: 'Staging down during round 1',
      },
      201,
    );
    expect(defect.status).toBe('RETEST');
    expect(defect.verificationTestCaseId).toBe(tc.id);

    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'SKIPPED',
        actualResult: 'Deferred to next verification window',
      },
      201,
    );
    expect(defect.status).toBe('RETEST');
    expect(defect.verificationTestCaseId).toBe(tc.id);

    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'FAILED',
        actualResult: 'Bug still reproduces in round 1',
      },
      201,
    );
    expect(defect.status).toBe('REOPENED');

    // Round 2: start -> resolve -> retest WITHOUT re-confirmation MUST return 409 and rollback cleanly
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      { expectedRevision: defect.revision, resolutionNotes: 'Fix round 2' },
      201,
    );

    const beforeRound2Blocked = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Stale target from round 1 must not close defect',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(
      beforeRound2Blocked,
    );
    expect(defect.verificationTestCaseId).toBeNull();
    expect(defect.verificationTestCaseRevision).toBeNull();
    expect(defect.verificationVersionIds).toEqual([]);
    expect(defect.verificationNote).toBeNull();

    // Confirm for round 2 -> FAILED -> REOPENED -> must clear active target and reject verification while REOPENED
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Confirmed for round 2',
      },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'FAILED',
        actualResult: 'Edge case still fails in round 2',
      },
      201,
    );
    expect(defect.status).toBe('REOPENED');
    expect(defect.verificationTestCaseId).toBeNull();
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Premature selection while REOPENED',
      },
      409,
    );

    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      {
        expectedRevision: defect.revision,
        resolutionNotes: 'Verification target: Fix round 3',
      },
      201,
    );
    const beforeRound3Blocked = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Round 3 without confirmation must fail',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(
      beforeRound3Blocked,
    );

    // Confirm for round 3 -> PASSED -> CLOSED
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Confirmed for round 3',
      },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Verified fixed in round 3',
      },
      201,
    );
    expect(defect.status).toBe('CLOSED');
    expect(defect.closedAt).toBeTruthy();
    expect(defect.testExecutionId).toBe(origin.id);
    expect(defect.verificationTestCaseId).toBe(tc.id);
    expect(
      defect.requirementVersions.map((entry: any) => entry.requirementVersionId),
    ).toEqual([req.approvedVersionId]);

    const retestExecutions = defect.history.filter(
      (entry: any) => entry.testExecutionId,
    );
    expect(retestExecutions).toHaveLength(5);
    expect(
      defect.history.filter(
        (entry: any) =>
          entry.fromStatus === entry.toStatus &&
          !entry.testExecutionId &&
          entry.note?.startsWith('Verification target: '),
      ),
    ).toHaveLength(3);

    // Closed defect cannot change verification target
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Cannot update closed defect',
      },
      409,
    );
  });

  it('R03 rejects legacy pre-RESOLVED verification target rows in DB with 409 and zero partial writes', async () => {
    const { project, base } = await setupProject();
    const req = await createApprovedRequirement(base, 'Legacy target guard req');
    const tc = await createReadyCase(base, 'Legacy target verification case', req.id);

    let defect = await call(
      'tester',
      'post',
      base + '/defects',
      {
        source: 'MANUAL',
        requirementVersionIds: [req.approvedVersionId],
        title: 'Legacy target ordering defect',
        description: 'Manual defect testing pre-resolve DB state',
        stepsToReproduce: 'Observe manual validation issue',
        severity: 'MINOR',
        priority: 'MEDIUM',
      },
      201,
    );
    defect = await call(
      'pm',
      'post',
      `${base}/defects/${defect.id}/assign`,
      { expectedRevision: defect.revision, assigneeId: accounts.dev.user.id },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      { expectedRevision: defect.revision, resolutionNotes: 'Resolved after legacy verification' },
      201,
    );

    // Simulate a legacy DB record whose verification target was confirmed 60s BEFORE resolvedAt
    const earlier = new Date(new Date(defect.resolvedAt).getTime() - 60_000);
    await prisma.defect.update({
      where: { id: defect.id },
      data: {
        verificationTestCaseId: tc.id,
        verificationTestCaseRevision: tc.revision,
        verificationVersionIds: [req.approvedVersionId],
        verificationNote: 'Legacy pre-resolve target',
      },
    });
    await prisma.defectStatusHistory.create({
      data: {
        defectId: defect.id,
        fromStatus: 'IN_PROGRESS',
        toStatus: 'IN_PROGRESS',
        actorId: accounts.tester.user.id,
        note: `Verification target: ${tc.testCode} r${tc.revision}. Legacy pre-resolve target`,
        createdAt: earlier,
      },
    });

    const beforeLegacyRetest = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Must reject legacy pre-RESOLVED verification target',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(
      beforeLegacyRetest,
    );

    // Re-confirming after RESOLVED unlocks retest and preserves manual origin
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tc.id,
        note: 'Freshly confirmed after latest RESOLVED',
      },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Manual defect verified cleanly',
      },
      201,
    );
    expect(defect.status).toBe('CLOSED');
    expect(defect.source).toBe('MANUAL');
    expect(defect.testExecutionId).toBeNull();
  });

  it('R04 validates coverage on RESOLVED defects and rejects stale baseline targets without rewriting defect origin', async () => {
    const { project, base } = await setupProject();
    let reqA = await createApprovedRequirement(base, 'Origin requirement A');
    const reqB = await createApprovedRequirement(base, 'Other requirement B');
    const tcA = await createReadyCase(base, 'Covers requirement A', reqA.id);
    const tcB = await createReadyCase(base, 'Covers only requirement B', reqB.id);
    const unlinked = await createReadyCase(base, 'Unlinked test case');
    const originVersionId = reqA.approvedVersionId;

    let defect = await call(
      'tester',
      'post',
      base + '/defects',
      {
        source: 'MANUAL',
        requirementVersionIds: [originVersionId],
        title: 'Baseline drift defect',
        description: 'Check verification coverage and baseline drift',
        stepsToReproduce: 'Verify requirement A rule',
        severity: 'MAJOR',
        priority: 'MEDIUM',
      },
      201,
    );
    defect = await call(
      'pm',
      'post',
      `${base}/defects/${defect.id}/assign`,
      { expectedRevision: defect.revision, assigneeId: accounts.dev.user.id },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/start`,
      { expectedRevision: defect.revision },
      201,
    );
    defect = await call(
      'dev',
      'post',
      `${base}/defects/${defect.id}/resolve`,
      { expectedRevision: defect.revision, resolutionNotes: 'Fixed against v1' },
      201,
    );

    // Unlinked case and case covering wrong requirement must return 400
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: unlinked.id,
        note: 'Unlinked case',
      },
      400,
    );
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tcB.id,
        note: 'Wrong requirement coverage',
      },
      400,
    );

    // Confirm tcA at v1, then approve new baseline v2 on reqA
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tcA.id,
        note: 'Confirmed at v1',
      },
      201,
    );
    reqA = await call(
      'pm',
      'patch',
      `${base}/requirements/${reqA.id}`,
      {
        expectedRevision: reqA.revision,
        description: 'Updated requirement A v2',
        changeReason: 'Clarify validation rule',
      },
    );
    reqA = await call(
      'pm',
      'post',
      `${base}/requirements/${reqA.id}/submit`,
      { expectedRevision: reqA.revision },
      201,
    );
    reqA = await call(
      'pm',
      'post',
      `${base}/requirements/${reqA.id}/approve`,
      { expectedRevision: reqA.revision },
      201,
    );

    // Retest blocked because link needs review (409)
    const beforeDrift = await snapshotCounts(project.id, defect.id);
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Must fail while link needs review',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeDrift);

    // Review link to v2 -> retest still blocked (409) until verification target re-confirmed for v2
    const tcDetail = await call('tester', 'get', `${base}/test-cases/${tcA.id}`);
    const link = tcDetail.requirementLinks.find(
      (entry: any) => entry.requirementId === reqA.id,
    );
    await call(
      'tester',
      'post',
      `${base}/links/${link.id}/review`,
      { requirementVersionId: reqA.approvedVersionId },
      201,
    );
    await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Must fail until verification target pins v2',
      },
      409,
    );
    expect(await snapshotCounts(project.id, defect.id)).toEqual(beforeDrift);

    // Re-confirm verification target at v2 -> retest PASSED -> CLOSED, preserving origin v1
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/verification`,
      {
        expectedRevision: defect.revision,
        testCaseId: tcA.id,
        note: 'Re-confirmed at v2',
      },
      201,
    );
    defect = await call(
      'tester',
      'post',
      `${base}/defects/${defect.id}/retest`,
      {
        expectedRevision: defect.revision,
        status: 'PASSED',
        actualResult: 'Verified against v2',
      },
      201,
    );
    expect(defect.status).toBe('CLOSED');
    expect(
      defect.requirementVersions.map((entry: any) => entry.requirementVersionId),
    ).toEqual([originVersionId]);
  });
});
