import test from 'node:test';
import assert from 'node:assert/strict';
import { seedDefaults } from '../prisma/seedDefaults.js';
import prisma from '../config/prisma.js';
import { health } from '../controllers/healthController.js';
import { handleUpload, getUpload } from '../controllers/uploadController.js';

function response() {
  return {
    statusCode: 200, headers: {},
    status(code) { this.statusCode = code; return this; },
    set(key, value) { this.headers[key] = value; return this; },
    type(value) { this.contentType = value; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; },
  };
}

function mockPrisma(t, object, key, implementation) {
  const original = object[key];
  const replacement = t.mock.fn(implementation);
  object[key] = replacement;
  t.after(() => { object[key] = original; });
  return replacement;
}

test('health reports database failure without exposing connection details', async (t) => {
  mockPrisma(t, prisma, '$queryRaw', async () => { throw new Error('private database details'); });
  const res = response();
  await health({}, res);
  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { success: false, database: 'unavailable' });
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('health succeeds only after a database query', async (t) => {
  const query = mockPrisma(t, prisma, '$queryRaw', async () => [{ result: 1 }]);
  const res = response();
  await health({}, res);
  assert.equal(query.mock.callCount(), 1);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.database, 'connected');
});

test('uploaded bytes can be read from PostgreSQL without a local file', async (t) => {
  let stored;
  mockPrisma(t, prisma.storedFile, 'create', async ({ data }) => { stored = data; return data; });
  mockPrisma(t, prisma.storedFile, 'findUnique', async ({ where }) => stored?.filename === where.filename ? stored : null);
  const bytes = Buffer.from('test image bytes');
  const uploaded = response();
  await handleUpload({ file: { buffer: bytes, mimetype: 'image/png', size: bytes.length } }, uploaded, assert.ifError);
  assert.equal(uploaded.statusCode, 201);
  assert.match(uploaded.body.data.url, /^\/uploads\/[0-9a-f-]+\.png$/);
  const downloaded = response();
  await getUpload({ params: { filename: stored.filename } }, downloaded, assert.ifError);
  assert.deepEqual(downloaded.body, bytes);
  assert.equal(downloaded.contentType, 'image/png');
  assert.match(downloaded.headers['Cache-Control'], /immutable/);
});

test('seeding twice preserves existing content and accounts', async () => {
  const project = { title: 'Edited project', github: 'https://github.com/owner/project.git', description: 'Admin edit' };
  const rows = { projects: [project], skills: [], certificates: [], settings: [{ key: 'hero', value: { name: 'Edited name' } }] };
  const model = (items) => ({
    findMany: async () => items,
    findFirst: async ({ where }) => items.find((item) => item.title === where.title),
    create: async ({ data }) => { items.push(data); return data; },
  });
  const db = {
    user: { findUnique: async () => ({ id: 1 }), count: async () => 1, create: () => assert.fail('Existing admin must not be recreated') },
    project: model(rows.projects), skillGroup: model(rows.skills), certificate: model(rows.certificates),
    siteSetting: { upsert: async ({ where, create, update }) => {
      assert.deepEqual(update, {});
      if (!rows.settings.some((item) => item.key === where.key)) rows.settings.push(create);
    } },
    // No delete methods: touching messages, analytics, or deleting data fails this test.
  };
  const data = {
    projects: [{ title: 'Default title', github: 'https://github.com/owner/project' }, { title: 'New project', github: 'https://github.com/owner/new' }],
    skillGroups: [{ title: 'Backend', skills: ['Node.js'] }],
    certificates: [{ title: 'Certificate', issuer: 'Issuer', year: '2026' }],
    settings: { hero: { name: 'Default name' } },
  };
  await seedDefaults(db, data, { email: 'admin@example.com', password: 'not-used' });
  await seedDefaults(db, data, { email: 'admin@example.com', password: 'not-used' });
  assert.equal(rows.projects.length, 2);
  assert.equal(rows.projects[0].description, 'Admin edit');
  assert.equal(rows.skills.length, 1);
  assert.equal(rows.certificates.length, 1);
  assert.equal(rows.settings[0].value.name, 'Edited name');
});

test('fresh database setup refuses to create a default admin password', async () => {
  await assert.rejects(seedDefaults({ user: { count: async () => 0 } }, {}), /ADMIN_EMAIL and ADMIN_PASSWORD/);
});
