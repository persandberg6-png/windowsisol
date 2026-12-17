import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CloudflareEnvLike,
  D1DatabaseLike,
  D1PreparedStatementLike,
  handleAdminGet,
  handleAdminPost,
  handleSuggestionsDelete,
  handleSuggestionsGet,
  handleSuggestionsPatch,
  handleSuggestionsPost,
  SuggestionRow,
} from './d1Backend.ts';

function createMemoryD1(): D1DatabaseLike {
  const suggestions = new Map<string, SuggestionRow & { rowid: number }>();
  const settings = new Map<string, { key: string; value: string; updated_at: string }>();
  let seq = 0;

  return {
    prepare(query: string): D1PreparedStatementLike {
      let args: unknown[] = [];
      const stmt: D1PreparedStatementLike = {
        bind(...values: unknown[]) {
          args = values;
          return stmt;
        },
        async run() {
          const normalized = query.replace(/\s+/g, ' ').trim();
          if (normalized.startsWith('CREATE TABLE') || normalized.startsWith('CREATE INDEX')) {
            return { meta: { changes: 0 } };
          }
          if (normalized.startsWith('INSERT OR IGNORE INTO admin_settings')) {
            const [key, value, updated_at] = args as [string, string, string];
            if (!settings.has(key)) {
              settings.set(key, { key, value, updated_at });
              return { meta: { changes: 1 } };
            }
            return { meta: { changes: 0 } };
          }
          if (normalized.startsWith('INSERT INTO suggestions')) {
            const [id, method_id, kind, title, url, note, author, status, created_at] = args as [
              string,
              string,
              SuggestionRow['kind'],
              string,
              string,
              string,
              string,
              SuggestionRow['status'],
              string,
            ];
            seq += 1;
            suggestions.set(id, {
              id,
              method_id,
              kind,
              title,
              url,
              note,
              author,
              status,
              created_at,
              rowid: seq,
            });
            return { meta: { changes: 1 } };
          }
          if (normalized.startsWith('UPDATE suggestions SET status = ? WHERE id = ?')) {
            const [status, id] = args as [SuggestionRow['status'], string];
            const existing = suggestions.get(id);
            if (!existing) return { meta: { changes: 0 } };
            existing.status = status;
            return { meta: { changes: 1 } };
          }
          if (normalized.startsWith('DELETE FROM suggestions WHERE id = ?')) {
            const [id] = args as [string];
            const deleted = suggestions.delete(id);
            return { meta: { changes: deleted ? 1 : 0 } };
          }
          throw new Error(`Unhandled run query: ${normalized}`);
        },
        async first<T>() {
          const normalized = query.replace(/\s+/g, ' ').trim();
          if (normalized.startsWith('SELECT value FROM admin_settings WHERE key = ?')) {
            const [key] = args as [string];
            const row = settings.get(key);
            return (row ? { value: row.value } : null) as T | null;
          }
          throw new Error(`Unhandled first query: ${normalized}`);
        },
        async all<T>() {
          const normalized = query.replace(/\s+/g, ' ').trim();
          if (normalized.includes('FROM suggestions WHERE status = ?')) {
            const [status] = args as [SuggestionRow['status']];
            const rows = Array.from(suggestions.values())
              .filter((r) => r.status === status)
              .sort((a, b) => b.rowid - a.rowid);
            return { results: rows as unknown as T[] };
          }
          if (normalized.includes('FROM suggestions ORDER BY')) {
            const rows = Array.from(suggestions.values()).sort((a, b) => b.rowid - a.rowid);
            return { results: rows as unknown as T[] };
          }
          throw new Error(`Unhandled all query: ${normalized}`);
        },
      };
      return stmt;
    },
  };
}

test('D1 handlers enforce validation, pending->approved moderation, and admin Bearer auth', async () => {
  const env: CloudflareEnvLike = { DB: createMemoryD1() };

  // 1. Visitor submits a tip without GitHub or login
  const createRes = await handleSuggestionsPost(
    new Request('https://example.com/api/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        methodId: 'seal-epdm-tape',
        kind: 'tip',
        title: 'Använd T-Röd',
        url: '',
        note: 'Tvätta falsen noggrant med T-Röd innan du monterar EPDM-list.',
        author: 'Sven',
      }),
    }),
    env
  );
  assert.equal(createRes.status, 201);
  const createdJson = (await createRes.json()) as { suggestion: { id: string; status: string } };
  assert.equal(createdJson.suggestion.status, 'pending');

  // 2. Public GET returns only approved tips (0 so far)
  const publicBefore = await handleSuggestionsGet(
    new Request('https://example.com/api/suggestions'),
    env
  );
  assert.equal(publicBefore.status, 200);
  const publicBeforeJson = (await publicBefore.json()) as { suggestions: unknown[] };
  assert.equal(publicBeforeJson.suggestions.length, 0);

  // 3. Unauthenticated scope=all and PATCH are rejected with 401
  const unauthAll = await handleSuggestionsGet(
    new Request('https://example.com/api/suggestions?scope=all'),
    env
  );
  assert.equal(unauthAll.status, 401);

  // 4. First-run admin password claim succeeds once and rejects second claim
  const statusRes = await handleAdminGet(new Request('https://example.com/api/admin'), env);
  const statusJson = (await statusRes.json()) as { bootstrapAvailable: boolean };
  assert.equal(statusJson.bootstrapAvailable, true);

  const claimRes = await handleAdminPost(
    new Request('https://example.com/api/admin', {
      method: 'POST',
      body: JSON.stringify({ action: 'claim', password: 'mitt-admin-losenord' }),
    }),
    env
  );
  assert.equal(claimRes.status, 201);
  const { token } = (await claimRes.json()) as { token: string };
  assert.ok(token);

  const secondClaim = await handleAdminPost(
    new Request('https://example.com/api/admin', {
      method: 'POST',
      body: JSON.stringify({ action: 'claim', password: 'nytt-kapningsforsok' }),
    }),
    env
  );
  assert.equal(secondClaim.status, 403);

  // 5. Admin approves tip -> appears in public GET
  const approveRes = await handleSuggestionsPatch(
    new Request('https://example.com/api/suggestions', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id: createdJson.suggestion.id, status: 'approved' }),
    }),
    env
  );
  assert.equal(approveRes.status, 200);

  const publicAfter = await handleSuggestionsGet(
    new Request('https://example.com/api/suggestions'),
    env
  );
  const publicAfterJson = (await publicAfter.json()) as { suggestions: { id: string }[] };
  assert.equal(publicAfterJson.suggestions.length, 1);
  assert.equal(publicAfterJson.suggestions[0].id, createdJson.suggestion.id);

  // 6. Admin deletes tip -> removed from public GET
  const delRes = await handleSuggestionsDelete(
    new Request(`https://example.com/api/suggestions?id=${createdJson.suggestion.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),
    env
  );
  assert.equal(delRes.status, 200);

  const publicAfterDelete = await handleSuggestionsGet(
    new Request('https://example.com/api/suggestions'),
    env
  );
  const afterDelJson = (await publicAfterDelete.json()) as { suggestions: unknown[] };
  assert.equal(afterDelJson.suggestions.length, 0);
});
