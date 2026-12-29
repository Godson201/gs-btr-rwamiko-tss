// Only run with the isolated loopback fixture server described in docs/PUBLIC_SITE_RESULTS.md.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const sharp = require('sharp');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');
const { seedRbac } = require('../dist/prisma/rbac-seed');
const connectionString = 'postgresql://site_review@127.0.0.1:54961/postgres';
assert.equal(process.env.DATABASE_URL, connectionString);
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const base = 'http://127.0.0.1:4961/api/';
const key = randomUUID();
const password = randomUUID();
let checks = 0;
async function call(path, token, payload, status = 200) {
  const form = payload instanceof FormData;
  const res = await fetch(base + path, {
    method: payload ? 'POST' : 'GET',
    headers: {
      ...(token ? { authorization: 'Bearer ' + token } : {}),
      ...(!form ? { 'content-type': 'application/json' } : {}),
    },
    body: form ? payload : payload ? JSON.stringify(payload) : undefined,
  });
  assert.equal(res.status, status, path + ' returned ' + res.status);
  checks++;
  if (status >= 400) return;
  return res.headers.get('content-type')?.startsWith('image') ? Buffer.from(await res.arrayBuffer()) : res.json();
}
async function fixture(role, suffix) {
  const email = suffix + key + '@example.invalid';
  const user = await db.user.create({
    data: {
      firstName: 'Test',
      lastName: suffix,
      email,
      role,
      portalAccess: [role],
      password: await require('bcryptjs').hash(password, 4),
      ...(role === 'PARENT' ? { parent: { create: { status: 'APPROVED' } } } : {}),
    },
  });
  const token = (await call('auth/login', null, { email, password })).accessToken;
  return { user, token };
}
async function run() {
  const admin = await fixture('ADMIN', 'admin');
  const parent = await fixture('PARENT', 'parent');
  const other = await fixture('PARENT', 'other');
  const head = await fixture('TEACHER', 'head');
  await seedRbac(db);
  const role = await db.schoolRole.findUniqueOrThrow({ where: { code: 'HEAD_TEACHER' } });
  await db.userSchoolRole.create({ data: { userId: head.user.id, schoolRoleId: role.id } });
  await call('website/editor', null, null, 401);
  await call('website/editor', parent.token, null, 403);
  await call('website/editor', head.token);
  await call('website/editor', admin.token);
  const form = new FormData();
  for (const [k, v] of Object.entries({
    source: 'School graphic',
    alt: 'Test',
    category: 'Test',
    description: 'local',
    approved: 'yes',
  }))
    form.set(k, v);
  form.set('image', new Blob(['invalid'], { type: 'image/png' }), 'invalid.png');
  await call('website/media', admin.token, form, 400);
  const png = await sharp({ create: { width: 400, height: 200, channels: 3, background: 'teal' } })
    .png()
    .withMetadata()
    .toBuffer();
  form.set('image', new Blob([png], { type: 'image/png' }), 'fixture.png');
  const image = await call('website/media', admin.token, form, 201);
  const draft = {
    section: 'gallery-99',
    title: key,
    body: 'local',
    titleRw: '',
    bodyRw: '',
    position: 1,
    visible: true,
    mediaId: image.id,
    label: '',
    destination: '',
  };
  await call('website/drafts', admin.token, { ...draft, destination: 'javascript:void(0)' }, 400);
  const revision = await call('website/drafts', admin.token, draft, 201);
  assert(!(await call('website/published')).some((r) => r.title === key));
  await call('website/images/' + image.id, null, null, 404);
  await call('website/preview/' + image.id, parent.token, null, 403);
  await call('website/publish/' + revision.id, parent.token, {}, 403);
  await call('website/publish/' + revision.id, head.token, {}, 201);
  const info = await sharp(await call('website/images/' + image.id)).metadata();
  assert.equal(info.format, 'webp');
  assert(!info.exif);
  form.set('alt', 'Replacement');
  const replacement = await call('website/media', admin.token, form, 201);
  const update = await call('website/drafts', head.token, { ...draft, mediaId: replacement.id }, 201);
  await call('website/images/' + image.id);
  await call('website/images/' + replacement.id, null, null, 404);
  await call('website/publish/' + update.id, admin.token, {}, 201);
  await call('website/images/' + image.id, null, null, 404);
  await call('website/images/' + replacement.id);
  await call('avatars/fixture.png', null, null, 401);
  await call('avatars/fixture.png', other.token, null, 404);
  const archive = await call('website/drafts', admin.token, { ...draft, visible: false }, 201);
  assert((await call('website/published')).some((r) => r.title === key));
  await call('website/publish/' + archive.id, admin.token, {}, 201);
  await call('website/images/' + image.id, null, null, 404);
  await call('auth/lookup-student', null, null, 404);
  for (const n of [1, 2]) {
    const admissionNo = key + n;
    const student = await fixture('STUDENT', 'student' + n);
    await db.student.create({
      data: {
        userId: student.user.id,
        admissionNo,
        dateOfBirth: new Date(0),
        academicYear: 'fixture',
        gender: 'OTHER',
      },
    });
    const request = await call(
      'parents/me/requests',
      parent.token,
      { studentName: 'Test student' + n, admissionNo },
      201,
    );
    await call('parents/requests/' + request.id + '/approve', other.token, {}, 403);
    await call('parents/requests/' + request.id + '/approve', admin.token, {}, 201);
  }
  assert.equal((await call('parents/me/children', parent.token)).length, 2);
  assert.deepEqual(await call('parents/me/children', other.token), []);
  const application = new FormData();
  const body = {
    submissionKey: key,
    studentFirstName: 'Fixture',
    studentLastName: 'Test',
    studentDateOfBirth: '2007-12-12',
    studentGender: 'OTHER',
    previousSchool: 'Fixture',
    previousSchoolLocation: 'Fixture',
    transferReason: 'Fixture',
    averageMarks: '75',
    applyingLevel: 'Fixture',
    preferredProgramme: 'Fixture',
    applicantType: 'PARENT',
    guardianFirstName: 'Fixture',
    guardianLastName: 'Test',
    guardianRelationship: 'parent',
    guardianEmail: parent.user.email,
    guardianPhone: '0781234567',
    residence: 'Fixture',
    notes: 'Fixture',
  };
  for (const [k, v] of Object.entries(body)) application.set(k, v);
  application.set('resultDocument', new Blob(['%PDF-1.4 fixture'], { type: 'application/pdf' }), 'test.pdf');
  application.set(
    'profilePicture',
    new Blob([await sharp(png).jpeg().toBuffer()], { type: 'image/jpeg' }),
    'test.jpg',
  );
  const receipt = await call('admissions', parent.token, application, 201);
  assert.equal((await call('admissions', parent.token, application, 201)).applicationNo, receipt.applicationNo);
  assert.equal((await call('admissions/mine', parent.token))[0].applicationNo, receipt.applicationNo);
  assert.deepEqual(await call('admissions/mine', other.token), []);
  assert.deepEqual(
    await call('admissions/track', null, { applicationNo: receipt.applicationNo, email: parent.user.email }, 201),
    { status: 'PENDING' },
  );
  console.log(checks + ' local HTTP checks passed');
}
run().finally(() => db.$disconnect());
