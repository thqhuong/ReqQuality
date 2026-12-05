import { randomBytes } from 'crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { ApiExceptionFilter } from '../src/common/api-exception.filter';
import { PrismaService } from '../src/prisma/prisma.service';
import { resolveIntegrationSuite } from './integration-db';

const databaseUrl = process.env.TEST_DATABASE_URL;
const integration = resolveIntegrationSuite();
const password = 'FoundationAcceptance123!';
const secret = 'issue-five-integration-only-secret-at-least-32-characters';

integration('Issue 5 foundation acceptance with PostgreSQL', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const accounts: Record<string, any> = {};
  const stamp = randomBytes(6).toString('hex');
  let sequence = 0;

  function http(method: string, path: string, actor?: string, body?: object) {
    const call = (request(app.getHttpServer()) as any)[method]('/api/v1' + path);
    if (actor) call.set('Authorization', 'Bearer ' + accounts[actor].accessToken);
    if (body !== undefined) call.send(body);
    return call;
  }
  async function call(method: string, path: string, actor?: string, body?: object, status = 200) {
    const response = await http(method, path, actor, body);
    expect(response.status).toBe(status);
    expect(JSON.stringify(response.body)).not.toMatch(/passwordHash|password_hash/);
    return response.body;
  }
  async function workspace() {
    const project = await call('post', '/projects', 'pm', {
      key: 'F' + stamp.slice(0, 5) + String(++sequence).padStart(3, '0'), name: 'Foundation workspace',
    }, 201);
    const base = '/projects/' + project.id;
    const dev = await call('post', base + '/members', 'pm', { email: accounts.dev.user.email, role: 'DEVELOPER' }, 201);
    const tester = await call('post', base + '/members', 'pm', { email: accounts.tester.user.email, role: 'TESTER' }, 201);
    return { project, base, dev, tester };
  }

  beforeAll(async () => {
    if (!/^\/[^/]+_test$/.test(new URL(databaseUrl!).pathname)) {
      throw new Error('Foundation acceptance requires a dedicated database ending in _test.');
    }
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET = secret;
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    prisma = app.get(PrismaService);
    for (const actor of ['pm', 'dev', 'tester', 'outsider']) {
      accounts[actor] = await call('post', '/auth/register', undefined, {
        email: `foundation.${actor}.${stamp}@example.test`, password, fullName: 'Foundation ' + actor,
      }, 201);
    }
  }, 60_000);
  afterAll(async () => { if (app) await app.close(); });

  it('F01 returns an identity-only session and normalizes credentials', async () => {
    const session = await call('post', '/auth/login', undefined, {
      email: ' ' + accounts.pm.user.email.toUpperCase() + ' ', password,
    });
    expect(Object.keys(session).sort()).toEqual(['accessToken', 'user']);
    expect(session.user).toEqual(accounts.pm.user);
    expect(Object.keys(session.user).sort()).toEqual(['email', 'fullName', 'id']);
    expect(await call('get', '/auth/me', 'pm')).toEqual(session.user);
    await call('post', '/auth/login', undefined, { email: session.user.email, password: 'incorrect' }, 401);
    await call('post', '/auth/register', undefined, { email: session.user.email, password, fullName: 'Duplicate' }, 409);
    await call('post', '/auth/register', undefined, { email: 'invalid', password: 'short', fullName: 'A' }, 400);
  });

  it.each(['expired', 'signature', 'issuer', 'audience'])('F02 rejects an invalid JWT: %s', async kind => {
    const jwt = new JwtService({ secret: kind === 'signature' ? 'different-signing-secret' : secret });
    const token = jwt.sign({ sub: accounts.pm.user.id }, {
      expiresIn: kind === 'expired' ? -1 : 300,
      issuer: kind === 'issuer' ? 'other-system' : 'reqquality',
      audience: kind === 'audience' ? 'other-client' : 'reqquality-web',
    });
    const response = await request(app.getHttpServer()).get('/api/v1/projects').set('Authorization', 'Bearer ' + token);
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ statusCode: 401, path: '/api/v1/projects' });
    expect(response.body.message).toEqual(expect.any(String));
  });

  it('F03 requires authentication and ignores role claims in a signed JWT', async () => {
    const { base } = await workspace();
    await call('get', '/projects', undefined, undefined, 401);
    const token = new JwtService({ secret }).sign({ sub: accounts.dev.user.id, role: 'PROJECT_MANAGER' }, {
      expiresIn: 300, issuer: 'reqquality', audience: 'reqquality-web',
    });
    const response = await request(app.getHttpServer()).patch('/api/v1' + base)
      .set('Authorization', 'Bearer ' + token).send({ name: 'Forged PM' });
    expect(response.status).toBe(403);
    expect((await call('get', base, 'dev')).name).toBe('Foundation workspace');
  });

  it.each(['dev', 'tester'])('F04 permits member reads but denies project/member administration to %s', async actor => {
    const { project, base, dev } = await workspace();
    expect((await call('get', base, actor)).role).toBe(actor === 'dev' ? 'DEVELOPER' : 'TESTER');
    expect((await call('get', base + '/members', actor)).total).toBe(3);
    const listed = await call('get', '/projects?pageSize=100&search=' + project.key, actor);
    expect(listed.items.map((p: any) => p.id)).toEqual([project.id]);
    await call('patch', base, actor, { name: 'Forbidden rename' }, 403);
    await call('post', base + '/members', actor, { email: accounts.outsider.user.email, role: 'TESTER' }, 403);
    await call('patch', base + '/members/' + dev.id, actor, { role: 'PROJECT_MANAGER' }, 403);
    await call('delete', base + '/members/' + dev.id, actor, undefined, 403);
    expect((await call('get', base + '/members', 'pm')).total).toBe(3);
    expect((await call('get', base, 'pm')).name).toBe('Foundation workspace');
  });

  it('F05 isolates projects and membership IDs even when the caller manages another project', async () => {
    const { project, base, dev } = await workspace();
    const other = await call('post', '/projects', 'outsider', { key: 'X' + stamp.slice(0, 7), name: 'Other workspace' }, 201);
    expect((await call('get', '/projects', 'outsider')).items.map((p: any) => p.id)).not.toContain(project.id);
    for (const route of [base, base + '/members']) await call('get', route, 'outsider', undefined, 403);
    await call('patch', base, 'outsider', { name: 'Foreign rename' }, 403);
    await call('post', base + '/members', 'outsider', { email: accounts.outsider.user.email, role: 'PROJECT_MANAGER' }, 403);
    await call('patch', `/projects/${other.id}/members/${dev.id}`, 'outsider', { role: 'TESTER' }, 404);
    await call('delete', `/projects/${other.id}/members/${dev.id}`, 'outsider', undefined, 404);
    expect((await call('get', base + '/members', 'pm')).items.find((m: any) => m.id === dev.id).role).toBe('DEVELOPER');
  });

  it('F06 reflects role changes and removal immediately without replacing the access token', async () => {
    const { base, dev } = await workspace();
    await call('patch', base + '/members/' + dev.id, 'pm', { role: 'PROJECT_MANAGER' });
    await call('patch', base, 'dev', { name: 'Promoted PM' });
    await call('patch', base + '/members/' + dev.id, 'pm', { role: 'DEVELOPER' });
    await call('patch', base, 'dev', { name: 'Demoted PM' }, 403);
    await call('delete', base + '/members/' + dev.id, 'pm');
    await call('get', base, 'dev', undefined, 403);
    expect(await call('get', '/auth/me', 'dev')).toEqual(accounts.dev.user);
  });

  it('F07 preserves the last PM and allows PM handoff only while another PM remains', async () => {
    const { base } = await workspace();
    const owner = (await call('get', base + '/members', 'pm')).items.find((m: any) => m.userId === accounts.pm.user.id);
    await call('delete', base + '/members/' + owner.id, 'pm', undefined, 409);
    await call('patch', base + '/members/' + owner.id, 'pm', { role: 'DEVELOPER' }, 409);
    await call('patch', base + '/members/' + owner.id, 'pm', { role: 'TESTER' }, 409);
    const second = await call('post', base + '/members', 'pm', { email: accounts.outsider.user.email, role: 'PROJECT_MANAGER' }, 201);
    await call('delete', base + '/members/' + owner.id, 'outsider');
    await call('get', base, 'pm', undefined, 403);
    await call('delete', base + '/members/' + second.id, 'outsider', undefined, 409);
    expect((await call('get', base + '/members', 'outsider')).items.filter((m: any) => m.role === 'PROJECT_MANAGER')).toHaveLength(1);
  });

  it('F08 rejects duplicate keys and memberships without partial writes', async () => {
    const { project, base } = await workspace();
    await call('post', '/projects', 'outsider', { key: project.key.toLowerCase(), name: 'Duplicate' }, 409);
    await call('post', base + '/members', 'pm', { email: accounts.dev.user.email.toUpperCase(), role: 'TESTER' }, 409);
    await call('post', base + '/members', 'pm', { email: `missing.${stamp}@example.test`, role: 'TESTER' }, 404);
    expect((await call('get', base + '/members', 'pm')).total).toBe(3);
    expect((await prisma.project.findUnique({ where: { id: project.id }, include: { members: true } })).ownerId).toBe(accounts.pm.user.id);
  });

  it('F09 rejects malformed requests and inverted dates without creating data', async () => {
    const { base, project } = await workspace();
    const before = await prisma.project.count();
    await call('get', '/projects/not-a-uuid', 'pm', undefined, 400);
    await call('get', '/projects?page=0', 'pm', undefined, 400);
    await call('post', '/projects', 'pm', { key: 'BADDATE', name: 'Bad dates', startDate: '2026-12-26', targetDate: '2026-09-07' }, 400);
    await call('patch', base, 'pm', { name: 'Invalid', role: 'PROJECT_MANAGER' }, 400);
    await call('patch', base, 'pm', { startDate: '2026-12-26', targetDate: '2026-09-07' }, 400);
    expect(await prisma.project.count()).toBe(before);
    expect((await prisma.project.findUnique({ where: { id: project.id } })).name).toBe('Foundation workspace');
  });

  it('F10 keeps archived reads, rejects member writes, and documents the existing PM metadata/restore exception', async () => {
    const { base, dev } = await workspace();
    await call('patch', base, 'pm', { status: 'ARCHIVED' });
    for (const actor of ['pm', 'dev', 'tester']) {
      expect((await call('get', base, actor)).status).toBe('ARCHIVED');
      expect((await call('get', base + '/members', actor)).total).toBe(3);
    }
    await call('post', base + '/members', 'pm', { email: accounts.outsider.user.email, role: 'TESTER' }, 403);
    await call('patch', base + '/members/' + dev.id, 'pm', { role: 'TESTER' }, 403);
    await call('delete', base + '/members/' + dev.id, 'pm', undefined, 403);
    await call('patch', base, 'dev', { status: 'ACTIVE' }, 403);
    expect((await call('patch', base, 'pm', { name: 'Archived metadata' })).status).toBe('ARCHIVED');
    expect((await call('patch', base, 'pm', { status: 'ACTIVE' })).status).toBe('ACTIVE');
  });

  it('F11 rejects login and existing tokens for inactive identities, and does not add them as members', async () => {
    const { base } = await workspace();
    await prisma.user.update({ where: { id: accounts.outsider.user.id }, data: { isActive: false } });
    try {
      await call('post', '/auth/login', undefined, { email: accounts.outsider.user.email, password }, 401);
      await call('get', '/auth/me', 'outsider', undefined, 401);
      await call('post', base + '/members', 'pm', { email: accounts.outsider.user.email, role: 'TESTER' }, 404);
      expect((await call('get', base + '/members', 'pm')).total).toBe(3);
    } finally {
      await prisma.user.update({ where: { id: accounts.outsider.user.id }, data: { isActive: true } });
    }
  });

  it('F12 preserves at least one PM under concurrent self-demotions', async () => {
    const { project, base } = await workspace();
    const owner = (await call('get', base + '/members', 'pm')).items.find((m: any) => m.userId === accounts.pm.user.id);
    const second = await call('post', base + '/members', 'pm', { email: accounts.outsider.user.email, role: 'PROJECT_MANAGER' }, 201);
    const responses = await Promise.all([
      http('patch', base + '/members/' + owner.id, 'pm', { role: 'DEVELOPER' }),
      http('patch', base + '/members/' + second.id, 'outsider', { role: 'DEVELOPER' }),
    ]);
    expect(responses.filter(response => response.status === 200)).toHaveLength(1);
    expect(responses.filter(response => response.status === 409)).toHaveLength(1);
    expect(await prisma.projectMember.count({ where: { projectId: project.id, role: 'PROJECT_MANAGER' } })).toBe(1);
  });
});
