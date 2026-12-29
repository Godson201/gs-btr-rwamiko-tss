const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { NextRequest } = require('next/server');

function route(fetch, token = 'fixture-token') {
  const source = readFileSync(join(__dirname, '../src/app/api/auth/logout/route.ts'), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  const routeModule = { exports: {} };
  vm.runInNewContext(compiled, {
    module: routeModule, exports: routeModule.exports,
    require: name => {
      if (name === '@/lib/session') return { SESSION_COOKIE: 'session' };
      if (name === 'next/headers') return { cookies: async () => ({ get: () => token ? { value: token } : undefined }) };
      return require(name);
    },
    fetch, AbortSignal, process: { env: { API_URL: 'https://api.example/api' } },
  });
  return routeModule.exports.POST;
}
const request = () => new NextRequest('https://school.example/api/auth/logout', {
  method: 'POST', headers: { 'User-Agent': 'Logout regression fixture' },
});
async function assertLoggedOut(handler) {
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /session=;/);
  assert.match(cookie, /Expires=Thu, 01 Jan 1970/);
  assert.ok(!cookie.includes('fixture-token'));
}
test('Logout forwards authentication to the backend and expires the browser session', async () => {
  let calls = 0;
  await assertLoggedOut(route(async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.example/api/auth/logout');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.Authorization, 'Bearer fixture-token');
    assert.equal(options.headers['User-Agent'], 'Logout regression fixture');
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({ success: true });
  }));
  assert.equal(calls, 1);
});
test('Logout clears the session despite backend network failure or rejection', async () => {
  for (const fetch of [async () => { throw new Error('Offline'); }, async () => new Response('', { status: 401 })]) {
    await assertLoggedOut(route(fetch));
  }
});
test('Logout without a cookie succeeds without contacting the backend', async () => {
  await assertLoggedOut(route(async () => { assert.fail('Unexpected backend call'); }, null));
});
