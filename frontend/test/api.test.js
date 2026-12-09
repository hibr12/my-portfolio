import test from 'node:test';
import assert from 'node:assert/strict';
import api from '../src/services/api.js';
import { API_TIMEOUT } from '../src/services/config.js';

test('API defaults to same-origin routing and preserves authentication', async (t) => {
  globalThis.localStorage = { getItem: () => 'test-token' };
  t.after(() => { delete globalThis.localStorage; });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/projects');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    return new Response(JSON.stringify({ success: true, data: [] }), { headers: { 'Content-Type': 'application/json' } });
  });
  assert.deepEqual(await api.getProjects(), { success: true, data: [] });
});

test('API allows Render cold starts and handles an eventual timeout', async (t) => {
  globalThis.localStorage = { getItem: () => null };
  t.after(() => { delete globalThis.localStorage; });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', (url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
  }));
  const result = api.getProjects();
  const assertion = assert.rejects(result, { status: 408 });
  assert.equal(API_TIMEOUT, 60000);
  t.mock.timers.tick(API_TIMEOUT);
  await assertion;
});
