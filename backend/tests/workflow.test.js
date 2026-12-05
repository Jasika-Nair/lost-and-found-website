// End-to-end API test. Uses MONGO_URI_TEST (a throwaway database that gets DROPPED).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
require('dotenv').config();

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'test-secret-test-secret';
process.env.AUTH_RATE_LIMIT = '1000';
const uri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/lost_found_test';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');

let server;
let base;

function client() {
  let cookie = '';
  return async (method, url, body) => {
    const isForm = body instanceof FormData;
    const res = await fetch(base + url, {
      method,
      headers: { 'X-Requested-With': 'lostfound', ...(cookie && { Cookie: cookie }), ...(body && !isForm && { 'Content-Type': 'application/json' }) },
      body: body && (isForm ? body : JSON.stringify(body)),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    const type = res.headers.get('content-type') || '';
    return { status: res.status, body: type.includes('json') ? await res.json() : await res.arrayBuffer() };
  };
}
const form = (fields) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.append(k, v));
  return f;
};
const today = new Date().toISOString().slice(0, 10);
const guest = client();
const alice = client();
const bob = client();
const admin = client();
const ids = {};

before(async () => {
  assert.match(uri, /test/i, 'Refusing to drop a database without "test" in its name');
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await User.create({ name: 'Admin', email: 'admin@x.edu', password: await bcrypt.hash('Admin1234', 10), role: 'admin' });
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
});

test('registration, duplicate email, role cannot be chosen, login errors', async () => {
  const data = { name: 'Alice', email: 'alice@x.edu', studentId: 'MCA001', password: 'Passw0rd1', role: 'admin' };
  const first = await alice('POST', '/auth/register', data);
  assert.equal(first.status, 201);
  assert.equal(first.body.user.role, 'user');
  assert.equal(first.body.user.password, undefined);
  assert.equal((await client()('POST', '/auth/register', data)).status, 409);
  assert.equal((await bob('POST', '/auth/register', { ...data, name: 'Bob', email: 'bob@x.edu' })).status, 201);
  assert.equal((await client()('POST', '/auth/login', { email: 'alice@x.edu', password: 'wrong' })).status, 401);
  assert.equal((await admin('POST', '/auth/login', { email: 'admin@x.edu', password: 'Admin1234' })).status, 200);
});

test('unauthorised access is blocked', async () => {
  assert.equal((await guest('GET', '/admin/dashboard')).status, 401);
  assert.equal((await alice('GET', '/admin/dashboard')).status, 403);
  assert.equal((await guest('POST', '/claims', {})).status, 401);
});

test('admin adds an item; public search hides private fields', async () => {
  const bad = await admin('POST', '/admin/items', form({ name: 'x' }));
  assert.equal(bad.status, 400);
  const res = await admin('POST', '/admin/items', form({
    name: 'Black Wallet', category: 'Accessories', description: 'Leather wallet', colour: 'Black', brand: '',
    foundLocation: 'Canteen', foundDate: today, storageLocation: 'Office', privateDetails: 'SECRET-MARK',
  }));
  assert.equal(res.status, 201);
  ids.item = res.body.item._id;
  const list = await guest('GET', '/items?search=wallet&category=Accessories&location=cant&days=7');
  assert.equal(list.body.total, 1);
  const one = await guest('GET', `/items/${ids.item}`);
  assert.doesNotMatch(JSON.stringify([list.body, one.body]), /SECRET-MARK|storageLocation/);
  assert.equal((await guest('GET', '/items?search=zzzz')).body.total, 0);
  assert.equal((await guest('GET', '/items/not-an-id')).status, 404);
  assert.equal((await guest('GET', '/items/categories')).status, 200);
});

test('fake image upload is rejected', async () => {
  const f = form({ itemName: 'x' });
  f.append('image', new Blob(['<script>alert(1)</script>'], { type: 'image/png' }), 'x.png');
  assert.equal((await alice('POST', '/lost-reports', f)).status, 400);
});

test('lost report is private and gets match suggestions', async () => {
  const res = await alice('POST', '/lost-reports', form({
    itemName: 'Wallet', category: 'Accessories', description: 'My wallet', colour: 'black', lastSeenLocation: 'Canteen', lastSeenDate: today, contactPhone: '9999999999',
  }));
  assert.equal(res.status, 201);
  assert.equal(res.body.report.status, 'PENDING');
  ids.lost = res.body.report._id;
  assert.equal((await bob('GET', `/lost-reports/${ids.lost}`)).status, 403);
  assert.equal((await bob('GET', '/lost-reports/my')).body.results.length, 0);
  assert.equal((await admin('GET', `/admin/lost-reports/${ids.lost}/matches`)).body.matches[0].item._id, ids.item);
});

test('found report stays hidden until approved, and cannot be approved twice', async () => {
  const res = await bob('POST', '/found-reports', form({
    itemName: 'Umbrella', category: 'Other', description: 'Folding umbrella', foundLocation: 'Gate', foundDate: today, possessionStatus: 'HANDED_TO_SECURITY', handoverDetails: 'Security desk', contactPhone: '9999999999',
  }));
  assert.equal(res.body.report.status, 'PENDING');
  assert.equal((await guest('GET', '/items?search=umbrella')).body.total, 0);
  const url = `/admin/found-reports/${res.body.report._id}/approve`;
  assert.equal((await admin('PATCH', url, { storageLocation: 'Security' })).status, 200);
  assert.equal((await admin('PATCH', url, { storageLocation: 'Security' })).status, 409);
  assert.equal((await guest('GET', '/items?search=umbrella')).body.total, 1);
});

test('claim: duplicates blocked, proof private, approve then handover', async () => {
  const claim = () => {
    const f = form({ itemId: ids.item, ownershipDescription: 'It is my wallet, lost at lunch', uniqueIdentification: 'Scratch inside', contactPhone: '9999999999' });
    f.append('proofImage', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])]), 'p.png');
    return f;
  };
  const first = await alice('POST', '/claims', claim());
  assert.equal(first.status, 201);
  ids.claim = first.body.claim._id;
  assert.equal((await alice('POST', '/claims', claim())).status, 409);
  const rival = await bob('POST', '/claims', claim());
  assert.equal(rival.status, 201);
  assert.equal((await bob('GET', `/claims/${ids.claim}`)).status, 403);
  assert.equal((await alice('GET', `/admin/claims/${ids.claim}/proof`)).status, 403);
  assert.equal((await admin('GET', `/admin/claims/${ids.claim}/proof`)).status, 200);
  assert.equal((await admin('PATCH', `/admin/claims/${ids.claim}/complete`, {})).status, 409);

  assert.equal((await admin('PATCH', `/admin/claims/${ids.claim}/request-info`, { message: 'What colour inside?' })).status, 200);
  assert.equal((await alice('PATCH', `/claims/${ids.claim}/respond`, form({ response: 'Tan' }))).status, 200);
  assert.equal((await admin('PATCH', `/admin/claims/${ids.claim}/approve`, { message: 'Collect from office' })).status, 200);
  assert.equal((await guest('GET', `/items/${ids.item}`)).body.item.status, 'CLAIM_PENDING');
  assert.equal((await admin('PATCH', `/admin/claims/${rival.body.claim._id}/approve`, { message: 'x' })).status, 409);

  assert.equal((await admin('PATCH', `/admin/claims/${ids.claim}/complete`, { lostReportId: ids.lost, handoverNotes: 'ID checked' })).status, 200);
  assert.equal((await guest('GET', `/items/${ids.item}`)).body.item.status, 'RETURNED');
  assert.equal((await alice('GET', '/lost-reports/my')).body.results[0].status, 'RESOLVED');
  assert.equal((await bob('GET', '/claims/my')).body.results[0].status, 'REJECTED');
  assert.equal((await alice('POST', '/claims', claim())).status, 409);
  assert.equal((await admin('GET', '/admin/returned-items')).body.total, 1);
  assert.equal((await admin('DELETE', `/admin/items/${ids.item}`)).status, 409);
});

test('dashboard, user management and disabled accounts', async () => {
  const dash = await admin('GET', '/admin/dashboard');
  assert.equal(dash.body.stats.returnedItems, 1);
  assert.ok(dash.body.activity.length > 0);
  const users = await admin('GET', '/admin/users?search=bob');
  assert.equal(users.body.total, 1);
  assert.doesNotMatch(JSON.stringify(users.body), /password/);
  assert.equal((await admin('PATCH', `/admin/users/${users.body.results[0]._id}/status`, { isActive: false })).status, 200);
  assert.equal((await bob('GET', '/claims/my')).status, 401);
  assert.equal((await bob('POST', '/auth/login', { email: 'bob@x.edu', password: 'Passw0rd1' })).status, 403);
});
