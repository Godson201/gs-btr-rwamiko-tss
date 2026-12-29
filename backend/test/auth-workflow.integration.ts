import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { AddressInfo } from 'node:net';
import { Module, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../src/database/prisma.service';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtStrategy } from '../src/modules/auth/strategies/jwt.strategy';
import { TeachersController } from '../src/modules/teachers/teachers.controller';
import { TeachersService } from '../src/modules/teachers/teachers.service';
import { UsersController } from '../src/modules/users/users.controller';
import { UsersService } from '../src/modules/users/users.service';
import { MailService } from '../src/modules/mail/mail.service';

// Real controllers, DTOs, bcrypt, JWTs, guards and services. No AppModule,
// Prisma connection, startup recovery, seed, or external email provider.
// This adapter is not a PostgreSQL transaction/constraint test.
type Row = Record<string, any>;
const users: Row[] = [];
const teachers: Row[] = [];
const parents: Row[] = [];
const tokens: Row[] = [];
const schoolRoles: Row[] = [{ id: 'school-role-teacher', code: 'TEACHER', isActive: true }];
const userSchoolRoles: Row[] = [];
const allocations = [
  { id: 'own-allocation', teacherId: 'teacher-fixture', classId: 'class-a', subjectId: 'module-a' },
  { id: 'other-allocation', teacherId: 'someone-else', classId: 'class-b', subjectId: 'module-b' },
];
const welcomeMail: { to: string; link: string }[] = [];
const resetMail: { to: string; link: string }[] = [];
let failMail = false;
let serial = 0;

function project(row: Row | null | undefined, select?: Row): any {
  if (!row || !select) return row;
  return Object.fromEntries(Object.entries(select).filter(([, rule]) => rule).map(([key, rule]) => [
    key, rule === true ? row[key] : project(row[key], rule.select),
  ]));
}
function matches(row: Row, where: Row) {
  return Object.entries(where).every(([key, value]) => row[key] === value);
}
function patch(row: Row, data: Row) {
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) row[key] = value && typeof value === 'object' && 'push' in value
      ? [...row[key], value.push] : value;
  }
  return row;
}
function withProfiles(row?: Row) {
  return row ? { ...row, teacher: teachers.find(t => t.userId === row.id) ?? null,
    parent: parents.find(p => p.userId === row.id) ?? null } : null;
}
function teacherResult(row: Row, include?: Row) {
  return { ...row, ...(include?.user ? { user: project(users.find(u => u.id === row.userId), include.user.select) } : {}) };
}
const prisma = {
  schoolRole: {
    findUnique: async ({ where }: Row) => schoolRoles.find(role => matches(role, where)) ?? null,
  },
  userSchoolRole: {
    create: async ({ data }: Row) => {
      const row = { id: `user-school-role-${++serial}`, isActive: true, ...data };
      userSchoolRoles.push(row); return row;
    },
  },
  user: {
    findUnique: async ({ where, select }: Row) => project(withProfiles(users.find(u => matches(u, where))), select),
    findFirst: async ({ where }: Row) => withProfiles(users.find(u => where.OR.some((condition: Row) => matches(u, condition)))),
    create: async ({ data }: Row) => {
      assert.ok(!users.some(u => u.email === data.email), 'Fixture duplicate email');
      const row = { id: `user-${++serial}`, isActive: true, accountStatus: 'ACTIVE', ...data };
      users.push(row); return row;
    },
    update: async ({ where, data, select }: Row) => {
      const row = users.find(u => matches(u, where)); assert.ok(row);
      return project(withProfiles(patch(row, data)), select);
    },
  },
  teacher: {
    create: async ({ data, include }: Row) => {
      assert.ok(!teachers.some(t => t.userId === data.userId));
      const row = { id: `teacher-${++serial}`, staffTitle: null, ...data };
      teachers.push(row); return teacherResult(row, include);
    },
    findUnique: async ({ where, include }: Row) => {
      const row = teachers.find(t => matches(t, where)); return row ? teacherResult(row, include) : null;
    },
    update: async ({ where, data, include }: Row) => {
      const row = teachers.find(t => matches(t, where)); assert.ok(row);
      return teacherResult(patch(row, data), include);
    },
  },
  parent: {
    create: async ({ data }: Row) => {
      assert.ok(!parents.some(p => p.userId === data.userId));
      const row = { id: `parent-${++serial}`, ...data }; parents.push(row); return row;
    },
  },
  passwordResetToken: {
    create: async ({ data }: Row) => {
      const row = { id: `token-${++serial}`, usedAt: null, ...data }; tokens.push(row); return row;
    },
    findUnique: async ({ where }: Row) => tokens.find(t => matches(t, where)) ?? null,
    updateMany: async ({ where, data }: Row) => {
      const row = tokens.find(t => t.id === where.id && !t.usedAt && t.expiresAt > where.expiresAt.gt);
      if (row) patch(row, data);
      return { count: row ? 1 : 0 };
    },
    update: async ({ where, data }: Row) => {
      const row = tokens.find(t => matches(t, where)); assert.ok(row); return patch(row, data);
    },
  },
  classSubject: { findMany: async ({ where }: Row) => allocations.filter(a => matches(a, where)) },
  $transaction: async (work: any) => typeof work === 'function' ? work(prisma) : Promise.all(work),
};
const config = new ConfigService({ JWT_SECRET: 'isolated-auth-regression-secret', BCRYPT_SALT_ROUNDS: 4,
  FRONTEND_URL: 'https://school.example.invalid' });
const jwt = new JwtService({ secret: config.getOrThrow('JWT_SECRET'), signOptions: { expiresIn: '1h' } });
const mail = {
  sendTeacherWelcomeEmail: async (to: string, _name: string, link: string) => {
    if (failMail) throw new Error('Simulated delivery failure'); welcomeMail.push({ to, link });
  },
  sendPasswordResetEmail: async (to: string, _name: string, link: string) => {
    if (failMail) throw new Error('Simulated delivery failure'); resetMail.push({ to, link });
  },
  sendParentRegistrationEmail: async () => {
    if (failMail) throw new Error('Simulated delivery failure');
  },
};

@Module({
  controllers: [AuthController, TeachersController, UsersController],
  providers: [AuthService, TeachersService, UsersService, JwtStrategy,
    { provide: PrismaService, useValue: prisma }, { provide: ConfigService, useValue: config },
    { provide: JwtService, useValue: jwt }, { provide: MailService, useValue: mail }],
})
class TestApp {}

async function main() {
  const password = 'Fixture-password-123';
  const hash = await bcrypt.hash(password, 4);
  for (const role of ['ADMIN', 'SUPER_ADMIN', 'TEACHER', 'PARENT', 'STUDENT']) {
    users.push({ id: role, email: `${role.toLowerCase()}@example.invalid`, password: hash,
      firstName: 'Fixture', lastName: role, role, portalAccess: [role], isActive: true, accountStatus: 'ACTIVE' });
  }
  teachers.push({ id: 'teacher-fixture', userId: 'TEACHER', staffTitle: null });
  const app = await NestFactory.create(TestApp, { logger: false });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
  await app.listen(0, '127.0.0.1');
  const base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api`;
  let assertions = 0;
  async function request(path: string, status: number, method = 'GET', body?: unknown, token?: string) {
    const response = await fetch(base + path, { method, headers: {
      'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }, body: body === undefined ? undefined : JSON.stringify(body) });
    assert.equal(response.status, status, `${method} ${path}: expected ${status}, got ${response.status}`);
    assertions++;
    return response.json() as Promise<Row>;
  }
  async function signIn(email: string, pass = password) {
    return request('/auth/login', 200, 'POST', { email, password: pass });
  }
  try {
    const admin = (await signIn('admin@example.invalid')).accessToken;
    const teacher = (await signIn('teacher@example.invalid')).accessToken;
    const parent = (await signIn('parent@example.invalid')).accessToken;
    await request('/auth/me', 401);
    await request('/auth/me', 401, 'GET', undefined, 'invalid-token');
    await request('/auth/me', 401, 'GET', undefined, jwt.sign({ sub: 'ADMIN' }, { expiresIn: -1 }));
    await request('/auth/login', 401, 'POST', { email: 'admin@example.invalid', password: 'incorrect' });
    assert.ok(users.find(u => u.id === 'ADMIN')!.lastLogin instanceof Date);

    const newTeacher = { firstName: 'Invitation', lastName: 'Fixture', email: 'invite@example.invalid',
      phone: '+250700000001', dateOfBirth: '1990-01-01', gender: 'OTHER' };
    const count = users.length;
    await request('/teachers', 401, 'POST', newTeacher);
    await request('/teachers', 403, 'POST', newTeacher, teacher);
    await request('/teachers', 403, 'POST', newTeacher, parent);
    await request('/teachers', 400, 'POST', { ...newTeacher, role: 'ADMIN' }, admin);
    assert.equal(users.length, count, 'Denied/invalid registration has no effects');
    const created = await request('/teachers', 201, 'POST', newTeacher, admin);
    assert.equal(created.user.password, undefined);
    const invited = users.find(u => u.id === created.user.id)!;
    assert.equal(invited.role, 'TEACHER');
    assert.deepEqual(invited.portalAccess, ['TEACHER']);
    assert.equal(welcomeMail.length, 1);
    assert.equal(welcomeMail[0].to, newTeacher.email);
    assert.ok(!('password' in welcomeMail[0]));
    await request('/teachers', 409, 'POST', newTeacher, admin);
    assert.equal(welcomeMail.length, 1, 'Duplicate registration sends no invitation');

    const link = new URL(welcomeMail[0].link);
    assert.equal(link.origin, 'https://school.example.invalid');
    assert.equal(link.pathname, '/auth/reset-password');
    const raw = link.searchParams.get('token')!;
    const reset = tokens.find(t => t.userId === invited.id)!;
    assert.equal(reset.tokenHash, createHash('sha256').update(raw).digest('hex'));
    assert.ok(!JSON.stringify(tokens).includes(raw), 'Store only token hashes');
    assert.ok(reset.expiresAt.getTime() > Date.now() && reset.expiresAt.getTime() <= Date.now() + 3600000);
    const newPassword = 'Chosen-password-456';
    await request('/auth/reset-password', 400, 'POST', { token: raw, password: 'short' });
    assert.equal(reset.usedAt, null);
    await request('/auth/reset-password', 200, 'POST', { token: raw, password: newPassword });
    assert.ok(tokens.find(t => t.id === reset.id)!.usedAt instanceof Date);
    assert.ok(await bcrypt.compare(newPassword, invited.password));
    await request('/auth/reset-password', 401, 'POST', { token: raw, password: 'Another-password' });
    await request('/auth/login', 401, 'POST', { email: newTeacher.email, password: 'not-the-invitation' });
    const session = await signIn(newTeacher.email, newPassword);
    await signIn(newTeacher.phone, newPassword);
    assert.equal(session.user.password, undefined);
    assert.equal(jwt.verify(session.accessToken).sub, invited.id);
    await request('/auth/logout', 200, 'POST', undefined, session.accessToken);
    await request('/auth/logout', 401, 'POST');

    await request(`/teachers/${created.id}`, 403, 'PATCH', { staffTitle: 'DIRECTOR_OF_STUDIES' }, teacher);
    await request(`/teachers/${created.id}`, 200, 'PATCH', { staffTitle: 'DIRECTOR_OF_STUDIES' }, admin);
    const me = await request('/auth/me', 200, 'GET', undefined, session.accessToken);
    assert.equal(me.staffTitle, 'DIRECTOR_OF_STUDIES', 'Existing token observes updated title');
    await request('/users/me', 400, 'PATCH', { role: 'ADMIN' }, session.accessToken);
    await request('/users/me', 400, 'PATCH', { portalAccess: ['ADMIN'] }, session.accessToken);
    await request(`/users/${invited.id}/grant-role`, 403, 'POST', { role: 'PARENT' }, session.accessToken);
    await request(`/users/${invited.id}/grant-role`, 400, 'POST', { role: 'ADMIN' }, admin);
    await request(`/users/${invited.id}/grant-role`, 201, 'POST', { role: 'PARENT' }, admin);
    assert.equal(invited.role, 'TEACHER');
    assert.deepEqual(invited.portalAccess, ['TEACHER', 'PARENT']);
    assert.equal(parents.find(p => p.userId === invited.id)!.status, 'APPROVED');
    await request(`/users/${invited.id}/grant-role`, 400, 'POST', { role: 'PARENT' }, admin);
    assert.equal(parents.filter(p => p.userId === invited.id).length, 1);
    await request(`/teachers/${created.id}`, 200, 'PATCH', { staffTitle: null }, admin);
    assert.equal((await request('/auth/me', 200, 'GET', undefined, session.accessToken)).staffTitle, null);
    assert.deepEqual(invited.portalAccess, ['TEACHER', 'PARENT']);

    // Existing primary-parent account gaining Teacher access must pass the actual RolesGuard.
    await request('/users/PARENT/grant-role', 201, 'POST', { role: 'TEACHER' }, admin);
    const parentAssignments = await request('/teachers/me/assignments', 200, 'GET', undefined, parent);
    assert.deepEqual(parentAssignments, []);
    assert.equal(users.find(u => u.id === 'PARENT')!.role, 'PARENT');
    const own = await request('/teachers/me/assignments', 200, 'GET', undefined, teacher);
    assert.deepEqual(own, [allocations[0]], 'Assignment lookup excludes another teacher');
    await request('/teachers/me/assignments', 403, 'GET', undefined, admin);

    await request(`/teachers/${created.id}`, 200, 'PATCH', { isActive: false }, admin);
    await request('/auth/me', 401, 'GET', undefined, session.accessToken);
    await request('/auth/login', 401, 'POST', { email: newTeacher.email, password: newPassword });
    await request(`/teachers/${created.id}`, 200, 'PATCH', { isActive: true }, admin);
    const unknown = await request('/auth/forgot-password', 200, 'POST', { email: 'missing@example.invalid' });
    const known = await request('/auth/forgot-password', 200, 'POST', { email: newTeacher.email });
    assert.deepEqual(unknown, known, 'Reset requests do not reveal account existence');
    const expiredRaw = new URL(resetMail[0].link).searchParams.get('token')!;
    tokens.find(t => t.tokenHash === createHash('sha256').update(expiredRaw).digest('hex'))!.expiresAt = new Date(0);
    await request('/auth/reset-password', 401, 'POST', { token: expiredRaw, password: 'Replacement-password' });
    await request('/auth/reset-password', 401, 'POST', { token: 'unknown-token', password: 'Replacement-password' });
    await signIn(newTeacher.email, newPassword);

    failMail = true;
    const failedDelivery = await request('/teachers', 201, 'POST', { ...newTeacher,
      email: 'mail-failure@example.invalid', phone: '+250700000002' }, admin);
    assert.ok(users.some(u => u.id === failedDelivery.user.id), 'Email outage preserves account');
    assert.ok(tokens.some(t => t.userId === failedDelivery.user.id));
    assert.deepEqual(await request('/auth/forgot-password', 200, 'POST', { email: newTeacher.email }), known);
    failMail = false;

    const registration = { email: 'registered@example.invalid', password, firstName: 'Registered', lastName: 'Parent', role: 'PARENT' };
    await request('/auth/register', 401, 'POST', registration);
    await request('/auth/register', 403, 'POST', registration, teacher);
    const registered = await request('/auth/register', 201, 'POST', registration, admin);
    assert.equal(registered.user.role, 'PARENT');
    assert.equal(parents.find(p => p.userId === registered.user.id)!.status, 'APPROVED');
    await request('/auth/register', 409, 'POST', registration, admin);
    await request('/auth/register', 400, 'POST', { ...registration, email: 'invalid@example.invalid', role: 'SUPER_ADMIN' }, admin);

    const selfRegistration = { email: 'self-parent@example.invalid', password,
      firstName: 'Self', lastName: 'Parent', relationship: 'Guardian' };
    await request('/auth/register-parent', 400, 'POST', { ...selfRegistration, role: 'ADMIN' });
    failMail = true;
    const pending = await request('/auth/register-parent', 200, 'POST', selfRegistration);
    failMail = false;
    assert.equal(pending.user.accountStatus, 'PENDING');
    assert.equal(pending.user.role, 'PARENT');
    assert.equal(parents.find(p => p.userId === pending.user.id)!.status, 'PENDING');
    await request('/auth/register-parent', 409, 'POST', selfRegistration);
    const mobileParent = { firstName: 'Mobile', lastName: 'Parent', password, phone: '0781234567' };
    for (const phone of ['078123456', '07212345678', '0701234567', '078123456x', '']) {
      await request('/auth/register-parent', 400, 'POST', { ...mobileParent, phone });
    }
    for (const phone of ['0781234567', '0731234567']) {
      const registered = await request('/auth/register-parent', 200, 'POST', { ...mobileParent, phone });
      assert.equal(registered.user.accountStatus, 'PENDING');
      await signIn(phone, password);
      await request('/auth/register-parent', 409, 'POST', { ...mobileParent, phone });
    }
    // Pending users need their own status to show the existing approval screen.
    assert.equal((await request('/auth/me', 200, 'GET', undefined, pending.accessToken)).accountStatus, 'PENDING');
    const superAdmin = (await signIn('super_admin@example.invalid')).accessToken;
    await request('/teachers', 201, 'POST', { ...newTeacher,
      email: 'super-admin-created@example.invalid', phone: '+250700000003' }, superAdmin);
    console.log(`Authentication workflow passed: ${assertions} HTTP checks plus invitation, hashing, reset, activation, title, portal and assignment assertions.`);
  } finally {
    await app.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
