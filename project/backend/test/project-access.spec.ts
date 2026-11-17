import { BadRequestException, ConflictException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Prisma, ProjectRole, ProjectStatus } from '@prisma/client';
import { AccessService } from '../src/common/access.service';
import { RolesGuard } from '../src/common/guards/roles.guard';
import { ProjectsService } from '../src/modules/projects/projects.service';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { LoginThrottleGuard } from '../src/modules/auth/login-throttle.guard';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({ hash: jest.fn(), compare: jest.fn() }));

function database() {
  const db: any = {
    project: { findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn(), create: jest.fn(), update: jest.fn() },
    projectMember: { findUnique: jest.fn(), findFirst: jest.fn(), findMany: jest.fn(), count: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    user: { findUnique: jest.fn(), create: jest.fn() },
  };
  db.$transaction = jest.fn(async (operation: any) => typeof operation === 'function' ? operation(db) : Promise.all(operation));
  return db;
}

function context(request: any): any {
  return { getHandler: () => jest.fn(), getClass: () => class Controller {}, switchToHttp: () => ({ getRequest: () => request }) };
}

describe('Project access boundaries', () => {
  let db: any;
  let access: AccessService;

  beforeEach(() => { db = database(); access = new AccessService(db); });

  it('denies a user who belongs to another project', async () => {
    db.projectMember.findUnique.mockResolvedValue(null);
    await expect(access.requireMember('private-project', 'foreign-user')).rejects.toBeInstanceOf(ForbiddenException);
    expect(db.projectMember.findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { projectId_userId: { projectId: 'private-project', userId: 'foreign-user' } },
    }));
  });

  it('denies a developer on a PM action even with project membership', async () => {
    db.projectMember.findUnique.mockResolvedValue({ role: ProjectRole.DEVELOPER });
    await expect(access.requireMember('p', 'dev', [ProjectRole.PROJECT_MANAGER])).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('permits ordinary reading by any member', async () => {
    const member = { role: ProjectRole.TESTER, project: { id: 'p' } };
    db.projectMember.findUnique.mockResolvedValue(member);
    await expect(access.requireMember('p', 'tester')).resolves.toEqual(member);
  });

  it('prevents edits to archived projects', async () => {
    db.project.findUnique.mockResolvedValue({ status: ProjectStatus.ARCHIVED });
    await expect(access.ensureEditable('p')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('reports a missing project and permits an active one', async () => {
    db.project.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'p', status: ProjectStatus.ACTIVE });
    await expect(access.ensureEditable('absent')).rejects.toBeInstanceOf(NotFoundException);
    await expect(access.ensureEditable('p')).resolves.toEqual({ id: 'p', status: ProjectStatus.ACTIVE });
  });
});

describe('Project administration', () => {
  let db: any;
  let access: any;
  let service: ProjectsService;

  beforeEach(() => {
    db = database();
    access = { requireMember: jest.fn().mockResolvedValue({ role: ProjectRole.PROJECT_MANAGER, project: { startDate: new Date('2026-09-21'), targetDate: new Date('2026-12-26') } }), ensureEditable: jest.fn().mockResolvedValue({}) };
    service = new ProjectsService(db, access);
  });

  it.each([undefined, { role: ProjectRole.DEVELOPER }, { role: ProjectRole.TESTER }])('preserves the last PM when deleting or demoting: %p', async input => {
    db.projectMember.findFirst.mockResolvedValue({ id: 'm', role: ProjectRole.PROJECT_MANAGER });
    db.projectMember.count.mockResolvedValue(1);
    await expect(service.updateMember('p', 'm', 'pm', input)).rejects.toBeInstanceOf(ConflictException);
    expect(db.projectMember.delete).not.toHaveBeenCalled();
    expect(db.projectMember.update).not.toHaveBeenCalled();
  });

  it('allows removal of a PM when another PM remains', async () => {
    db.projectMember.findFirst.mockResolvedValue({ id: 'm', role: ProjectRole.PROJECT_MANAGER });
    db.projectMember.count.mockResolvedValue(2);
    await expect(service.updateMember('p', 'm', 'pm')).resolves.toEqual({ deleted: true });
    expect(db.projectMember.delete).toHaveBeenCalledWith({ where: { id: 'm' } });
    expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function), { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  });

  it('rejects member IDs from another project', async () => {
    db.projectMember.findFirst.mockResolvedValue(null);
    await expect(service.updateMember('p', 'foreign-member', 'pm', { role: ProjectRole.TESTER })).rejects.toBeInstanceOf(NotFoundException);
    expect(db.projectMember.findFirst).toHaveBeenCalledWith({ where: { id: 'foreign-member', projectId: 'p' } });
    expect(db.projectMember.update).not.toHaveBeenCalled();
  });

  it('can promote a developer without changing other member data', async () => {
    db.projectMember.findFirst.mockResolvedValue({ id: 'm', role: ProjectRole.DEVELOPER });
    db.projectMember.update.mockResolvedValue({ id: 'm', role: ProjectRole.PROJECT_MANAGER });
    await expect(service.updateMember('p', 'm', 'pm', { role: ProjectRole.PROJECT_MANAGER })).resolves.toMatchObject({ role: ProjectRole.PROJECT_MANAGER });
    expect(db.projectMember.count).not.toHaveBeenCalled();
  });

  it('refuses an unregistered or inactive invitee', async () => {
    db.user.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'inactive', isActive: false });
    const input = { email: 'person@example.com', role: ProjectRole.DEVELOPER };
    await expect(service.addMember('p', 'pm', input)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.addMember('p', 'pm', input)).rejects.toBeInstanceOf(NotFoundException);
    expect(db.projectMember.create).not.toHaveBeenCalled();
  });

  it('adds an existing active account under the chosen project', async () => {
    db.user.findUnique.mockResolvedValue({ id: 'new-user', isActive: true });
    db.projectMember.create.mockResolvedValue({ id: 'member', projectId: 'p', userId: 'new-user' });
    await expect(service.addMember('p', 'pm', { email: 'person@example.com', role: ProjectRole.TESTER })).resolves.toMatchObject({ projectId: 'p', userId: 'new-user' });
    expect(db.projectMember.create).toHaveBeenCalledWith(expect.objectContaining({ data: { projectId: 'p', userId: 'new-user', role: ProjectRole.TESTER } }));
  });

  it('does not modify members after access is denied', async () => {
    access.requireMember.mockRejectedValue(new ForbiddenException());
    await expect(service.updateMember('p', 'member', 'dev', { role: ProjectRole.PROJECT_MANAGER })).rejects.toBeInstanceOf(ForbiddenException);
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('rejects an inverted date range before creating a project', async () => {
    await expect(service.create('pm', { key: 'SHOP', name: 'Shop', startDate: '2026-12-26', targetDate: '2026-09-21' })).rejects.toBeInstanceOf(BadRequestException);
    expect(db.project.create).not.toHaveBeenCalled();
  });

  it('checks a partial date update against dates already saved', async () => {
    await expect(service.update('p', 'pm', { targetDate: '2026-09-20' })).rejects.toBeInstanceOf(BadRequestException);
    expect(db.project.update).not.toHaveBeenCalled();
  });

  it('creates an initial PM membership together with the project', async () => {
    db.project.create.mockResolvedValue({ id: 'p', key: 'SHOP' });
    await expect(service.create('creator', { key: 'SHOP', name: 'Shop' })).resolves.toMatchObject({ id: 'p', role: ProjectRole.PROJECT_MANAGER });
    expect(db.project.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ ownerId: 'creator', members: { create: { userId: 'creator', role: ProjectRole.PROJECT_MANAGER } } }) }));
  });

  it('returns project role from membership when reading a project', async () => {
    access.requireMember.mockResolvedValue({ role: ProjectRole.TESTER });
    db.project.findUnique.mockResolvedValue({ id: 'p', name: 'Shop' });
    await expect(service.get('p', 'tester')).resolves.toMatchObject({ id: 'p', role: ProjectRole.TESTER });
  });

  it('limits project searches to the current user memberships and applies pagination', async () => {
    db.project.findMany.mockResolvedValue([{ id: 'p', members: [{ role: ProjectRole.TESTER }] }]);
    db.project.count.mockResolvedValue(12);
    await expect(service.list('tester', { page: 2, pageSize: 10, search: 'Shop' })).resolves.toEqual({ items: [{ id: 'p', role: ProjectRole.TESTER }], total: 12, page: 2, pageSize: 10 });
    expect(db.project.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ members: { some: { userId: 'tester' } } }), skip: 10, take: 10,
    }));
  });

  it('uses safe user fields in a project member search', async () => {
    db.projectMember.findMany.mockResolvedValue([{ id: 'm', user: { id: 'tester', fullName: 'Tester', email: 'tester@example.com' } }]);
    db.projectMember.count.mockResolvedValue(1);
    const result = await service.members('p', 'pm', { page: 1, pageSize: 25, search: 'Tester' });
    expect(result.total).toBe(1);
    const query = db.projectMember.findMany.mock.calls[0][0];
    expect(query.where.projectId).toBe('p');
    expect(query.include.user.select).not.toHaveProperty('passwordHash');
    expect(query.where.user.OR).toHaveLength(2);
  });

  it('updates valid dates and preserves the membership role', async () => {
    db.project.update.mockResolvedValue({ id: 'p', name: 'Renamed' });
    await expect(service.update('p', 'pm', { name: 'Renamed', startDate: '2026-09-22', targetDate: '2026-12-20' })).resolves.toMatchObject({ id: 'p', role: ProjectRole.PROJECT_MANAGER });
    expect(db.project.update).toHaveBeenCalledWith({ where: { id: 'p' }, data: { name: 'Renamed', startDate: new Date('2026-09-22'), targetDate: new Date('2026-12-20') } });
  });
});

describe('Identity and JWT boundaries', () => {
  let db: any;
  let jwt: any;
  let service: AuthService;
  const user = { id: 'user', email: 'person@example.com', fullName: 'Person', isActive: true, passwordHash: 'stored-hash' };

  beforeEach(() => {
    jest.clearAllMocks();
    db = database(); jwt = { signAsync: jest.fn().mockResolvedValue('signed-token'), verifyAsync: jest.fn() };
    service = new AuthService(db, jwt);
    (bcrypt.hash as jest.Mock).mockResolvedValue('new-hash');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
  });

  it.each([null, { ...user, isActive: false }])('rejects login for unknown/inactive users: %p', async record => {
    db.user.findUnique.mockResolvedValue(record);
    await expect(service.login({ email: user.email, password: 'Password123!' })).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('rejects a wrong password', async () => {
    db.user.findUnique.mockResolvedValue(user); (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    await expect(service.login({ email: user.email, password: 'wrong' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('normalizes the login email and never returns a password hash', async () => {
    db.user.findUnique.mockResolvedValue(user);
    const result = await service.login({ email: ' Person@Example.com ', password: 'Password123!' });
    expect(db.user.findUnique).toHaveBeenCalledWith({ where: { email: user.email } });
    expect(result).toEqual({ accessToken: 'signed-token', user: { id: user.id, email: user.email, fullName: user.fullName } });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user.id });
  });

  it('rejects passwords above the bcrypt byte limit rather than truncating them', async () => {
    await expect(service.register({ email: user.email, fullName: user.fullName, password: 'é'.repeat(37) })).rejects.toBeInstanceOf(BadRequestException);
    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(db.user.create).not.toHaveBeenCalled();
  });

  it('hashes a valid registration password and creates an identity-only session', async () => {
    db.user.create.mockResolvedValue(user);
    const result = await service.register({ email: ' Person@Example.com ', fullName: user.fullName, password: 'Password123!' });
    expect(bcrypt.hash).toHaveBeenCalledWith('Password123!', 12);
    expect(db.user.create).toHaveBeenCalledWith(expect.objectContaining({ data: { email: user.email, fullName: user.fullName, passwordHash: 'new-hash' } }));
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(result.user).not.toHaveProperty('role');
  });

  it('translates duplicate registration into a conflict', async () => {
    db.user.create.mockRejectedValue(new Prisma.PrismaClientKnownRequestError('Unique constraint', { code: 'P2002', clientVersion: '6.4.0' }));
    await expect(service.register({ email: user.email, fullName: user.fullName, password: 'Password123!' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('does not silently convert an unavailable database into a duplicate email error', async () => {
    const failure = new Error('Database unavailable');
    db.user.create.mockRejectedValue(failure);
    await expect(service.register({ email: user.email, fullName: user.fullName, password: 'Password123!' })).rejects.toBe(failure);
  });

  it('does not accept a longer password merely sharing the first 72 bytes', async () => {
    db.user.findUnique.mockResolvedValue(user);
    await expect(service.login({ email: user.email, password: 'x'.repeat(73) })).rejects.toBeInstanceOf(UnauthorizedException);
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('does not trust role claims contained in a verified token', async () => {
    jwt.verifyAsync.mockResolvedValue({ sub: user.id, role: ProjectRole.PROJECT_MANAGER });
    db.user.findUnique.mockResolvedValue(user);
    await expect(service.identify('token')).resolves.toEqual({ id: user.id, email: user.email, fullName: user.fullName });
  });

  it.each([null, { ...user, isActive: false }])('rejects a once-valid token after account removal/deactivation: %p', async record => {
    jwt.verifyAsync.mockResolvedValue({ sub: user.id }); db.user.findUnique.mockResolvedValue(record);
    await expect(service.identify('token')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it.each([{}, { sub: 42 }])('rejects tokens with a missing or non-string subject: %p', async payload => {
    jwt.verifyAsync.mockResolvedValue(payload);
    await expect(service.identify('token')).rejects.toBeInstanceOf(UnauthorizedException);
    expect(db.user.findUnique).not.toHaveBeenCalled();
  });

  it('rejects an expired or incorrectly signed token', async () => {
    jwt.verifyAsync.mockRejectedValue(new Error('signature invalid'));
    await expect(service.identify('forged')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

describe('Route guards', () => {
  it('checks persisted membership instead of a forged request role', async () => {
    const reflector: any = { getAllAndOverride: jest.fn().mockReturnValue([ProjectRole.PROJECT_MANAGER]) };
    const access: any = { requireMember: jest.fn().mockRejectedValue(new ForbiddenException()) };
    const guard = new RolesGuard(reflector, access);
    await expect(guard.canActivate(context({ user: { id: 'dev', role: ProjectRole.PROJECT_MANAGER }, params: { projectId: 'p' } }))).rejects.toBeInstanceOf(ForbiddenException);
    expect(access.requireMember).toHaveBeenCalledWith('p', 'dev', [ProjectRole.PROJECT_MANAGER]);
  });

  it.each([{ params: { projectId: 'p' } }, { user: { id: 'user' }, params: {} }])('fails closed when protected route context is incomplete: %p', async request => {
    const guard = new RolesGuard({ getAllAndOverride: () => [ProjectRole.TESTER] } as any, {} as any);
    await expect(guard.canActivate(context(request))).resolves.toBe(false);
  });

  it('allows the request only after required project roles pass', async () => {
    const access: any = { requireMember: jest.fn().mockResolvedValue({ role: ProjectRole.TESTER }) };
    const guard = new RolesGuard({ getAllAndOverride: () => [ProjectRole.TESTER] } as any, access);
    await expect(guard.canActivate(context({ user: { id: 'tester' }, params: { projectId: 'p' } }))).resolves.toBe(true);
  });

  it('allows routes without a role annotation to continue to their service checks', async () => {
    const guard = new RolesGuard({ getAllAndOverride: () => undefined } as any, {} as any);
    await expect(guard.canActivate(context({}))).resolves.toBe(true);
  });

  it('allows an explicitly public endpoint without a token', async () => {
    const auth: any = { identify: jest.fn() };
    const guard = new JwtAuthGuard({ getAllAndOverride: () => true } as any, auth);
    await expect(guard.canActivate(context({ headers: {} }))).resolves.toBe(true);
    expect(auth.identify).not.toHaveBeenCalled();
  });

  it.each([undefined, 'Basic abc', 'Bearer'])('denies malformed or absent authorization: %p', async authorization => {
    const guard = new JwtAuthGuard({ getAllAndOverride: () => false } as any, {} as any);
    await expect(guard.canActivate(context({ headers: { authorization } }))).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('replaces request identity with the verified account', async () => {
    const verified = { id: 'tester', email: 'tester@example.com', fullName: 'Tester' };
    const guard = new JwtAuthGuard({ getAllAndOverride: () => false } as any, { identify: jest.fn().mockResolvedValue(verified) } as any);
    const request = { headers: { authorization: 'Bearer valid-token' }, user: { role: ProjectRole.PROJECT_MANAGER } };
    await expect(guard.canActivate(context(request))).resolves.toBe(true);
    expect(request.user).toEqual(verified);
  });

  it('limits authentication attempts per IP without blocking other users', () => {
    const guard = new LoginThrottleGuard();
    const request = context({ ip: '127.0.0.1' });
    for (let i = 0; i < 30; i += 1) expect(guard.canActivate(request)).toBe(true);
    try {
      guard.canActivate(request);
      throw new Error('Expected throttling');
    } catch (error) {
      expect((error as { getStatus: () => number }).getStatus()).toBe(429);
    }
    expect(guard.canActivate(context({ ip: '127.0.0.2' }))).toBe(true);
  });

  it('allows authentication again after the throttle window expires', () => {
    const guard = new LoginThrottleGuard();
    const clock = jest.spyOn(Date, 'now').mockReturnValue(1_000);
    const request = context({ socket: { remoteAddress: '127.0.0.3' } });
    try {
      for (let i = 0; i < 30; i += 1) guard.canActivate(request);
      expect(() => guard.canActivate(request)).toThrow();
      clock.mockReturnValue(61_001);
      expect(guard.canActivate(request)).toBe(true);
      expect(guard.canActivate(context({}))).toBe(true);
    } finally {
      clock.mockRestore();
    }
  });
});
