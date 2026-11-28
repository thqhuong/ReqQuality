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

integration('Sprint 4 archive-safe plan and case membership', () => {
  let app: INestApplication;
  const accounts: Record<string, any> = {};
  const stamp = Date.now().toString(36) + randomBytes(4).toString('hex');
  const keyPrefix = 'S' + randomBytes(3).toString('hex').toUpperCase();
  let counter = 0;

  async function call(actor: string | null, method: string, path: string, body?: object, status = 200) {
    const client = (request(app.getHttpServer()) as any)[method]('/api/v1' + path);
    if (actor) client.set('Authorization', 'Bearer ' + accounts[actor].accessToken);
    if (body !== undefined) client.send(body);
    const result = await client;
    if (result.status !== status) throw new Error(`${method.toUpperCase()} ${path}: expected ${status}, received ${result.status}`);
    return result.body;
  }
  async function project() {
    const created = await call('pm', 'post', '/projects', {
      key: keyPrefix + String(++counter).padStart(2, '0'), name: 'Sprint 4 membership ' + counter,
    }, 201);
    const base = '/projects/' + created.id;
    await call('pm', 'post', base + '/members', { email: accounts.tester.user.email, role: 'TESTER' }, 201);
    return base;
  }
  const createCase = (base: string, fields: object = {}, status = 201) => call('tester', 'post', base + '/test-cases', {
    title: 'Membership case', testSteps: [{ action: 'Observe membership' }], expectedResult: 'Historical membership preserved', ...fields,
  }, status);
  const createPlan = (base: string, fields: object = {}, status = 201) => call('tester', 'post', base + '/test-plans', { title: 'Membership plan', ...fields }, status);
  const caseIds = (plan: any): string[] => plan.testCases.map((entry: any) => entry.testCaseId).sort();
  const planIds = (tc: any): string[] => tc.planMemberships.map((entry: any) => entry.testPlanId).sort();
  const archivePlan = (base: string, plan: any) => call('tester', 'post', `${base}/test-plans/${plan.id}/archive`, { expectedRevision: plan.revision }, 201);
  const archiveCase = (base: string, tc: any) => call('tester', 'post', `${base}/test-cases/${tc.id}/archive`, { expectedRevision: tc.revision }, 201);

  beforeAll(async () => {
    if (!/^\/[^/]+_test$/.test(new URL(databaseUrl!).pathname)) throw new Error('Sprint 4 integration tests require a dedicated database ending in _test.');
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||= 'reqquality-sprint4-test-only-secret-at-least-32-characters';
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    for (const actor of ['pm', 'tester']) accounts[actor] = await call(null, 'post', '/auth/register', {
      email: `sprint4.${actor}.${stamp}@example.test`, password: 'Sprint4Integration123!', fullName: 'Sprint 4 ' + actor,
    }, 201);
  }, 60_000);
  afterAll(async () => { if (app) await app.close(); });

  it('accepts existing archived plan IDs in a full case-editor payload', async () => {
    const base = await project();
    let tc = await createCase(base);
    const plan = await createPlan(base, { testCaseIds: [tc.id] });
    await archivePlan(base, plan);
    tc = await call('tester', 'patch', `${base}/test-cases/${tc.id}`, {
      expectedRevision: tc.revision, title: 'Renamed active case', testPlanIds: [plan.id, plan.id],
    });
    expect(tc.title).toBe('Renamed active case');
    expect(tc.revision).toBe(2);
    expect(planIds(tc)).toEqual([plan.id]);
    expect(caseIds(await call('tester', 'get', `${base}/test-plans/${plan.id}`))).toEqual([tc.id]);
  });

  it('replaces only active plan membership when editing a case, even with an empty selection', async () => {
    const base = await project();
    let tc = await createCase(base);
    const archived = await createPlan(base, { testCaseIds: [tc.id] });
    const oldActive = await createPlan(base, { testCaseIds: [tc.id] });
    const newActive = await createPlan(base);
    const archivedState = await archivePlan(base, archived);
    tc = await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, testPlanIds: [newActive.id] });
    expect(planIds(tc)).toEqual([archived.id, newActive.id].sort());
    expect(caseIds(await call('tester', 'get', `${base}/test-plans/${oldActive.id}`))).toEqual([]);
    tc = await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, testPlanIds: [] });
    expect(planIds(tc)).toEqual([archived.id]);
    expect(caseIds(await call('tester', 'get', `${base}/test-plans/${newActive.id}`))).toEqual([]);
    const history = await call('tester', 'get', `${base}/test-plans/${archived.id}`);
    expect(caseIds(history)).toEqual([tc.id]);
    expect(history.revision).toBe(archivedState.revision);
  });

  it('rejects new archived or foreign plan memberships without partially editing a case', async () => {
    const base = await project();
    const foreignBase = await project();
    const tc = await createCase(base);
    const active = await createPlan(base, { testCaseIds: [tc.id] });
    const archived = await createPlan(base);
    await archivePlan(base, archived);
    const foreign = await createPlan(foreignBase);
    for (const invalidId of [archived.id, foreign.id]) {
      await call('tester', 'patch', `${base}/test-cases/${tc.id}`, {
        expectedRevision: tc.revision, title: 'Must roll back', testPlanIds: [invalidId],
      }, 400);
      await createCase(base, { testPlanIds: [invalidId] }, 400);
      const unchanged = await call('tester', 'get', `${base}/test-cases/${tc.id}`);
      expect(unchanged.title).toBe(tc.title);
      expect(unchanged.revision).toBe(tc.revision);
      expect(planIds(unchanged)).toEqual([active.id]);
    }
  });

  it('accepts existing deprecated case IDs in a full plan-editor payload', async () => {
    const base = await project();
    const tc = await createCase(base);
    let plan = await createPlan(base, { testCaseIds: [tc.id] });
    await archiveCase(base, tc);
    plan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, {
      expectedRevision: plan.revision, title: 'Renamed active plan', testCaseIds: [tc.id, tc.id],
    });
    expect(plan.title).toBe('Renamed active plan');
    expect(plan.revision).toBe(2);
    expect(caseIds(plan)).toEqual([tc.id]);
    expect(planIds(await call('tester', 'get', `${base}/test-cases/${tc.id}`))).toEqual([plan.id]);
  });

  it('replaces only active case membership when editing a plan, even with an empty selection', async () => {
    const base = await project();
    const deprecated = await createCase(base);
    const oldActive = await createCase(base);
    const newActive = await createCase(base);
    let plan = await createPlan(base, { testCaseIds: [deprecated.id, oldActive.id] });
    const deprecatedState = await archiveCase(base, deprecated);
    plan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, testCaseIds: [newActive.id] });
    expect(caseIds(plan)).toEqual([deprecated.id, newActive.id].sort());
    expect(planIds(await call('tester', 'get', `${base}/test-cases/${oldActive.id}`))).toEqual([]);
    plan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, testCaseIds: [] });
    expect(caseIds(plan)).toEqual([deprecated.id]);
    expect(planIds(await call('tester', 'get', `${base}/test-cases/${newActive.id}`))).toEqual([]);
    const history = await call('tester', 'get', `${base}/test-cases/${deprecated.id}`);
    expect(planIds(history)).toEqual([plan.id]);
    expect(history.revision).toBe(deprecatedState.revision);
  });

  it('rejects new deprecated or foreign case memberships without partially editing a plan', async () => {
    const base = await project();
    const foreignBase = await project();
    const active = await createCase(base);
    const deprecated = await createCase(base);
    await archiveCase(base, deprecated);
    const foreign = await createCase(foreignBase);
    const plan = await createPlan(base, { testCaseIds: [active.id] });
    for (const invalidId of [deprecated.id, foreign.id]) {
      await call('tester', 'patch', `${base}/test-plans/${plan.id}`, {
        expectedRevision: plan.revision, title: 'Must roll back', testCaseIds: [invalidId],
      }, 400);
      await createPlan(base, { testCaseIds: [invalidId] }, 400);
      const unchanged = await call('tester', 'get', `${base}/test-plans/${plan.id}`);
      expect(unchanged.title).toBe(plan.title);
      expect(unchanged.revision).toBe(plan.revision);
      expect(caseIds(unchanged)).toEqual([active.id]);
    }
  });

  it('rejects stale case and plan revisions without losing retained or editable memberships', async () => {
    const base = await project();
    const tc = await createCase(base);
    const archived = await createPlan(base, { testCaseIds: [tc.id] });
    await archivePlan(base, archived);
    const deprecated = await createCase(base);
    const plan = await createPlan(base, { testCaseIds: [tc.id, deprecated.id] });
    await archiveCase(base, deprecated);
    const changedCase = await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, title: 'Current case' });
    const changedPlan = await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, title: 'Current plan' });
    await call('tester', 'patch', `${base}/test-cases/${tc.id}`, { expectedRevision: tc.revision, title: 'Stale case', testPlanIds: [] }, 409);
    await call('tester', 'patch', `${base}/test-plans/${plan.id}`, { expectedRevision: plan.revision, title: 'Stale plan', testCaseIds: [] }, 409);
    const unchangedCase = await call('tester', 'get', `${base}/test-cases/${tc.id}`);
    const unchangedPlan = await call('tester', 'get', `${base}/test-plans/${plan.id}`);
    expect(unchangedCase.revision).toBe(changedCase.revision);
    expect(unchangedCase.title).toBe('Current case');
    expect(planIds(unchangedCase)).toEqual([archived.id, plan.id].sort());
    expect(unchangedPlan.revision).toBe(changedPlan.revision);
    expect(unchangedPlan.title).toBe('Current plan');
    expect(caseIds(unchangedPlan)).toEqual([tc.id, deprecated.id].sort());
  });
});
