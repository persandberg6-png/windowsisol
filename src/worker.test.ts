import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { WorkerEnv } from './worker.ts';

test('worker /api/admin GET without DB reports dbConfigured false', async () => {
  const res = await worker.fetch(new Request('https://example.workers.dev/api/admin'), {});
  assert.equal(res.status, 200);
  const body = (await res.json()) as { dbConfigured: boolean; authenticated: boolean };
  assert.equal(body.dbConfigured, false);
  assert.equal(body.authenticated, false);
});

test('worker /api/suggestions GET without DB returns 503 JSON', async () => {
  const res = await worker.fetch(new Request('https://example.workers.dev/api/suggestions'), {});
  assert.equal(res.status, 503);
  const body = (await res.json()) as { dbConfigured: boolean };
  assert.equal(body.dbConfigured, false);
});

test('worker /api/suggestions rejects unsupported HTTP methods with 405 and Allow header', async () => {
  const res = await worker.fetch(
    new Request('https://example.workers.dev/api/suggestions', { method: 'PUT' }),
    {}
  );
  assert.equal(res.status, 405);
  assert.ok(res.headers.get('Allow')?.includes('POST'));
});

test('worker unknown /api/* path returns 404 JSON', async () => {
  const res = await worker.fetch(new Request('https://example.workers.dev/api/unknown'), {});
  assert.equal(res.status, 404);
});

test('worker delegates non-API requests to ASSETS binding', async () => {
  let receivedUrl = '';
  const env: WorkerEnv = {
    ASSETS: {
      async fetch(input) {
        receivedUrl = typeof input === 'string' ? input : input.url;
        return new Response('<html>SPA</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      },
    },
  };

  const res = await worker.fetch(new Request('https://example.workers.dev/guides/foam'), env);
  assert.equal(res.status, 200);
  assert.equal(receivedUrl, 'https://example.workers.dev/guides/foam');
  assert.equal(await res.text(), '<html>SPA</html>');
});
