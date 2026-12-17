import { ALL_METHODS } from '../data/methods.ts';
import {
  constantTimeEqualText,
  extractBearerToken,
  generateRandomHex,
  hashPassword,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './authCrypto.ts';
import {
  CommunitySuggestion,
  parseServerSuggestionPayload,
  SuggestionKind,
  SuggestionStatus,
} from './suggestions.ts';

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export interface CloudflareEnvLike {
  DB?: D1DatabaseLike;
  ADMIN_SECRET?: string;
  SESSION_SECRET?: string;
}

export interface SuggestionRow {
  id: string;
  method_id: string;
  kind: SuggestionKind;
  title: string;
  url: string;
  note: string;
  author: string;
  status: SuggestionStatus;
  created_at: string;
}

const ALLOWED_METHOD_ID_SET = new Set(ALL_METHODS.map((m) => m.id));

export function mapRowToSuggestion(row: SuggestionRow): CommunitySuggestion {
  return {
    id: row.id,
    methodId: row.method_id,
    kind: row.kind,
    title: row.title ?? '',
    url: row.url ?? '',
    note: row.note,
    author: row.author ?? '',
    createdAt: row.created_at,
    status: row.status === 'approved' ? 'approved' : 'pending',
    syncedToServer: true,
  };
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function ensureD1Schema(db: D1DatabaseLike): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS suggestions (
        id TEXT PRIMARY KEY,
        method_id TEXT NOT NULL,
        kind TEXT NOT NULL CHECK (kind IN ('video', 'tip', 'correction')),
        title TEXT NOT NULL DEFAULT '',
        url TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL,
        author TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
        created_at TEXT NOT NULL
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_suggestions_status_created
       ON suggestions (status, created_at DESC)`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS admin_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`
    )
    .run();
}

export async function getOrCreateSigningSecret(
  env: CloudflareEnvLike,
  db: D1DatabaseLike
): Promise<string> {
  if (env.SESSION_SECRET && env.SESSION_SECRET.trim().length > 0) {
    return env.SESSION_SECRET.trim();
  }
  const now = new Date().toISOString();
  const generated = generateRandomHex(32);
  await db
    .prepare(
      `INSERT OR IGNORE INTO admin_settings (key, value, updated_at)
       VALUES (?, ?, ?)`
    )
    .bind('session_secret', generated, now)
    .run();

  const row = await db
    .prepare(`SELECT value FROM admin_settings WHERE key = ?`)
    .bind('session_secret')
    .first<{ value: string }>();
  return row?.value || generated;
}

export async function getAdminConfigStatus(env: CloudflareEnvLike, db: D1DatabaseLike) {
  const envConfigured = Boolean(env.ADMIN_SECRET && env.ADMIN_SECRET.trim().length > 0);
  const hashRow = await db
    .prepare(`SELECT value FROM admin_settings WHERE key = ?`)
    .bind('admin_password_hash')
    .first<{ value: string }>();
  const hasClaimed = Boolean(hashRow?.value);
  return {
    envConfigured,
    hasClaimed,
    claimedHash: hashRow?.value || '',
    bootstrapAvailable: !envConfigured && !hasClaimed,
    mode: envConfigured ? ('env' as const) : hasClaimed ? ('claimed' as const) : ('unclaimed' as const),
  };
}

export async function isRequestAdmin(
  request: Request,
  env: CloudflareEnvLike,
  db: D1DatabaseLike
): Promise<boolean> {
  const token = extractBearerToken(request.headers.get('Authorization'));
  if (!token) return false;
  const signingSecret = await getOrCreateSigningSecret(env, db);
  return verifyAdminToken(token, signingSecret);
}

export async function handleAdminGet(request: Request, env: CloudflareEnvLike): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({
      dbConfigured: false,
      mode: 'unclaimed',
      bootstrapAvailable: false,
      authenticated: false,
    });
  }
  await ensureD1Schema(env.DB);
  const status = await getAdminConfigStatus(env, env.DB);
  const authenticated = await isRequestAdmin(request, env, env.DB);
  return jsonResponse({
    dbConfigured: true,
    mode: status.mode,
    bootstrapAvailable: status.bootstrapAvailable,
    authenticated,
  });
}

export async function handleAdminPost(request: Request, env: CloudflareEnvLike): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ error: 'D1-databasen (DB) är inte kopplad ännu.' }, 503);
  }
  await ensureD1Schema(env.DB);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) {
      return jsonResponse({ error: 'Begäran är för stor.' }, 413);
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Ogiltig JSON-begäran.' }, 400);
  }

  const action = body?.action === 'claim' ? 'claim' : 'login';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!password.trim()) {
    return jsonResponse({ error: 'Ange ett lösenord.' }, 400);
  }

  const status = await getAdminConfigStatus(env, env.DB);
  const signingSecret = await getOrCreateSigningSecret(env, env.DB);

  if (action === 'claim') {
    if (!status.bootstrapAvailable) {
      return jsonResponse(
        { error: 'Administratörslösenord är redan konfigurerat.' },
        403
      );
    }
    if (password.trim().length < 8) {
      return jsonResponse(
        { error: 'Välj ett lösenord med minst 8 tecken.' },
        400
      );
    }
    const hashed = await hashPassword(password.trim());
    const now = new Date().toISOString();
    const res = await env.DB.prepare(
      `INSERT OR IGNORE INTO admin_settings (key, value, updated_at)
       VALUES (?, ?, ?)`
    )
      .bind('admin_password_hash', hashed, now)
      .run();

    if ((res.meta?.changes ?? 0) !== 1) {
      return jsonResponse({ error: 'Administratörslösenord är redan sparat.' }, 409);
    }

    const token = await signAdminToken(signingSecret);
    return jsonResponse({ token, mode: 'claimed' }, 201);
  }

  // Login flow: env ADMIN_SECRET takes precedence over any claimed password
  if (status.envConfigured) {
    const ok = await constantTimeEqualText(password.trim(), env.ADMIN_SECRET!.trim());
    if (!ok) {
      return jsonResponse({ error: 'Felaktigt administratörslösenord.' }, 401);
    }
    const token = await signAdminToken(signingSecret);
    return jsonResponse({ token, mode: 'env' });
  }

  if (status.hasClaimed) {
    const ok = await verifyPassword(password.trim(), status.claimedHash);
    if (!ok) {
      return jsonResponse({ error: 'Felaktigt administratörslösenord.' }, 401);
    }
    const token = await signAdminToken(signingSecret);
    return jsonResponse({ token, mode: 'claimed' });
  }

  return jsonResponse(
    { error: 'Inget administratörslösenord har ställts in ännu.' },
    400
  );
}

export async function handleSuggestionsGet(
  request: Request,
  env: CloudflareEnvLike
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse(
      {
        error: 'D1-databasen (DB) är inte kopplad ännu.',
        dbConfigured: false,
        suggestions: [],
      },
      503
    );
  }
  await ensureD1Schema(env.DB);

  const reqUrl = new URL(request.url);
  const scope = reqUrl.searchParams.get('scope');

  if (scope === 'all') {
    const admin = await isRequestAdmin(request, env, env.DB);
    if (!admin) {
      return jsonResponse({ error: 'Inloggning som administratör krävs.' }, 401);
    }
    const rows = await env.DB.prepare(
      `SELECT id, method_id, kind, title, url, note, author, status, created_at
       FROM suggestions
       ORDER BY created_at DESC, rowid DESC
       LIMIT 300`
    ).all<SuggestionRow>();

    return jsonResponse({
      dbConfigured: true,
      suggestions: (rows.results ?? []).map(mapRowToSuggestion),
    });
  }

  const rows = await env.DB.prepare(
    `SELECT id, method_id, kind, title, url, note, author, status, created_at
     FROM suggestions
     WHERE status = ?
     ORDER BY created_at DESC, rowid DESC
     LIMIT 200`
  )
    .bind('approved')
    .all<SuggestionRow>();

  return jsonResponse({
    dbConfigured: true,
    suggestions: (rows.results ?? []).map(mapRowToSuggestion),
  });
}

export async function handleSuggestionsPost(
  request: Request,
  env: CloudflareEnvLike
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse(
      { error: 'D1-databasen (DB) är inte kopplad ännu.', dbConfigured: false },
      503
    );
  }
  await ensureD1Schema(env.DB);

  let rawBody: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > 16_384) {
      return jsonResponse({ error: 'Förslaget överskrider maxstorleken (16 KB).' }, 413);
    }
    rawBody = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: 'Ogiltig JSON-begäran.' }, 400);
  }

  const parsed = parseServerSuggestionPayload(rawBody, ALLOWED_METHOD_ID_SET);
  if (!parsed.ok || !parsed.draft) {
    return jsonResponse({ error: parsed.error || 'Ogiltiga uppgifter.' }, 400);
  }

  const id = `tip-${generateRandomHex(8)}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  const status: SuggestionStatus = 'pending';

  await env.DB.prepare(
    `INSERT INTO suggestions (id, method_id, kind, title, url, note, author, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      parsed.draft.methodId,
      parsed.draft.kind,
      parsed.draft.title,
      parsed.draft.url,
      parsed.draft.note,
      parsed.draft.author,
      status,
      createdAt
    )
    .run();

  const created: CommunitySuggestion = {
    id,
    methodId: parsed.draft.methodId,
    kind: parsed.draft.kind,
    title: parsed.draft.title,
    url: parsed.draft.url,
    note: parsed.draft.note,
    author: parsed.draft.author,
    createdAt,
    status,
    syncedToServer: true,
  };

  return jsonResponse({ dbConfigured: true, suggestion: created }, 201);
}

export async function handleSuggestionsPatch(
  request: Request,
  env: CloudflareEnvLike
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ error: 'D1-databasen (DB) är inte kopplad ännu.' }, 503);
  }
  await ensureD1Schema(env.DB);

  const admin = await isRequestAdmin(request, env, env.DB);
  if (!admin) {
    return jsonResponse({ error: 'Inloggning som administratör krävs.' }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Ogiltig JSON-begäran.' }, 400);
  }

  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  const status = body?.status;
  if (!id || !/^[a-z0-9-]+$/i.test(id)) {
    return jsonResponse({ error: 'Ogiltigt förslags-ID.' }, 400);
  }
  if (status !== 'approved' && status !== 'pending') {
    return jsonResponse({ error: 'Ogiltig status.' }, 400);
  }

  const res = await env.DB.prepare(`UPDATE suggestions SET status = ? WHERE id = ?`)
    .bind(status, id)
    .run();

  if ((res.meta?.changes ?? 0) === 0) {
    return jsonResponse({ error: 'Förslaget hittades inte.' }, 404);
  }

  return jsonResponse({ ok: true, id, status });
}

export async function handleSuggestionsDelete(
  request: Request,
  env: CloudflareEnvLike
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ error: 'D1-databasen (DB) är inte kopplad ännu.' }, 503);
  }
  await ensureD1Schema(env.DB);

  const admin = await isRequestAdmin(request, env, env.DB);
  if (!admin) {
    return jsonResponse({ error: 'Inloggning som administratör krävs.' }, 401);
  }

  const url = new URL(request.url);
  let id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body?.id === 'string') {
        id = body.id.trim();
      }
    } catch {
      // Optional body
    }
  }

  if (!id || !/^[a-z0-9-]+$/i.test(id)) {
    return jsonResponse({ error: 'Ogiltigt förslags-ID.' }, 400);
  }

  const res = await env.DB.prepare(`DELETE FROM suggestions WHERE id = ?`).bind(id).run();
  if ((res.meta?.changes ?? 0) === 0) {
    return jsonResponse({ error: 'Förslaget hittades inte.' }, 404);
  }

  return jsonResponse({ ok: true, id });
}
