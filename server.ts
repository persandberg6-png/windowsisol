import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { ALL_METHODS } from './src/data/methods.ts';
import {
  constantTimeEqualText,
  extractBearerToken,
  generateRandomHex,
  hashPassword,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from './src/utils/authCrypto.ts';
import {
  parseServerSuggestionPayload,
  type CommunitySuggestion,
  type SuggestionStatus,
} from './src/utils/suggestions.ts';

interface LocalStoreData {
  suggestions: CommunitySuggestion[];
  adminPasswordHash: string;
  sessionSecret: string;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'dev-suggestions.json');
const ALLOWED_METHOD_ID_SET = new Set(ALL_METHODS.map((m) => m.id));

let writeQueue: Promise<unknown> = Promise.resolve();

async function readStore(): Promise<LocalStoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      adminPasswordHash:
        typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : '',
      sessionSecret:
        typeof parsed.sessionSecret === 'string' && parsed.sessionSecret
          ? parsed.sessionSecret
          : generateRandomHex(32),
    };
  } catch {
    const initial: LocalStoreData = {
      suggestions: [],
      adminPasswordHash: '',
      sessionSecret: generateRandomHex(32),
    };
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function mutateStore<T>(fn: (store: LocalStoreData) => Promise<T> | T): Promise<T> {
  const next = writeQueue.then(async () => {
    const store = await readStore();
    const result = await fn(store);
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

function getEnvAdminSecret(): string {
  return typeof process.env.ADMIN_SECRET === 'string' ? process.env.ADMIN_SECRET.trim() : '';
}

function getSigningSecret(store: LocalStoreData): string {
  const envSession =
    typeof process.env.SESSION_SECRET === 'string' ? process.env.SESSION_SECRET.trim() : '';
  return envSession || store.sessionSecret;
}

async function isAdminAuthorized(req: express.Request, store: LocalStoreData): Promise<boolean> {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) return false;
  return verifyAdminToken(token, getSigningSecret(store));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/admin', async (req, res) => {
    const store = await readStore();
    const envSecret = getEnvAdminSecret();
    const envConfigured = envSecret.length > 0;
    const hasClaimed = store.adminPasswordHash.length > 0;
    const authenticated = await isAdminAuthorized(req, store);

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      dbConfigured: true,
      mode: envConfigured ? 'env' : hasClaimed ? 'claimed' : 'unclaimed',
      bootstrapAvailable: !envConfigured && !hasClaimed,
      authenticated,
    });
  });

  app.post('/api/admin', async (req, res) => {
    const action = req.body?.action === 'claim' ? 'claim' : 'login';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!password) {
      res.status(400).json({ error: 'Ange ett lösenord.' });
      return;
    }

    const result = await mutateStore(async (store) => {
      const envSecret = getEnvAdminSecret();
      const envConfigured = envSecret.length > 0;
      const hasClaimed = store.adminPasswordHash.length > 0;
      const signingSecret = getSigningSecret(store);

      if (action === 'claim') {
        if (envConfigured || hasClaimed) {
          return { status: 403, body: { error: 'Administratörslösenord är redan konfigurerat.' } };
        }
        if (password.length < 8) {
          return { status: 400, body: { error: 'Välj ett lösenord med minst 8 tecken.' } };
        }
        store.adminPasswordHash = await hashPassword(password);
        const token = await signAdminToken(signingSecret);
        return { status: 201, body: { token, mode: 'claimed' } };
      }

      if (envConfigured) {
        const ok = await constantTimeEqualText(password, envSecret);
        if (!ok) {
          return { status: 401, body: { error: 'Felaktigt administratörslösenord.' } };
        }
        const token = await signAdminToken(signingSecret);
        return { status: 200, body: { token, mode: 'env' } };
      }

      if (hasClaimed) {
        const ok = await verifyPassword(password, store.adminPasswordHash);
        if (!ok) {
          return { status: 401, body: { error: 'Felaktigt administratörslösenord.' } };
        }
        const token = await signAdminToken(signingSecret);
        return { status: 200, body: { token, mode: 'claimed' } };
      }

      return {
        status: 400,
        body: { error: 'Inget administratörslösenord har ställts in ännu.' },
      };
    });

    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.get('/api/suggestions', async (req, res) => {
    const store = await readStore();
    const scope = typeof req.query.scope === 'string' ? req.query.scope : '';
    res.setHeader('Cache-Control', 'no-store');

    if (scope === 'all') {
      const ok = await isAdminAuthorized(req, store);
      if (!ok) {
        res.status(401).json({ error: 'Inloggning som administratör krävs.' });
        return;
      }
      res.json({ dbConfigured: true, suggestions: store.suggestions });
      return;
    }

    const approved = store.suggestions.filter((s) => s.status === 'approved');
    res.json({ dbConfigured: true, suggestions: approved });
  });

  app.post('/api/suggestions', async (req, res) => {
    const parsed = parseServerSuggestionPayload(req.body, ALLOWED_METHOD_ID_SET);
    if (!parsed.ok || !parsed.draft) {
      res.status(400).json({ error: parsed.error || 'Ogiltiga uppgifter.' });
      return;
    }

    const created: CommunitySuggestion = {
      id: `tip-${generateRandomHex(8)}`,
      methodId: parsed.draft.methodId,
      kind: parsed.draft.kind,
      title: parsed.draft.title,
      url: parsed.draft.url,
      note: parsed.draft.note,
      author: parsed.draft.author,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
      syncedToServer: true,
    };

    await mutateStore((store) => {
      store.suggestions.unshift(created);
    });

    res.setHeader('Cache-Control', 'no-store');
    res.status(201).json({ dbConfigured: true, suggestion: created });
  });

  app.patch('/api/suggestions', async (req, res) => {
    const store = await readStore();
    if (!(await isAdminAuthorized(req, store))) {
      res.status(401).json({ error: 'Inloggning som administratör krävs.' });
      return;
    }

    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const status = req.body?.status as SuggestionStatus;
    if (!id || !/^[a-z0-9-]+$/i.test(id)) {
      res.status(400).json({ error: 'Ogiltigt förslags-ID.' });
      return;
    }
    if (status !== 'approved' && status !== 'pending') {
      res.status(400).json({ error: 'Ogiltig status.' });
      return;
    }

    const updated = await mutateStore((current) => {
      const target = current.suggestions.find((item) => item.id === id);
      if (!target) return false;
      target.status = status;
      return true;
    });

    if (!updated) {
      res.status(404).json({ error: 'Förslaget hittades inte.' });
      return;
    }
    res.json({ ok: true, id, status });
  });

  app.delete('/api/suggestions', async (req, res) => {
    const store = await readStore();
    if (!(await isAdminAuthorized(req, store))) {
      res.status(401).json({ error: 'Inloggning som administratör krävs.' });
      return;
    }

    const queryId = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    const bodyId = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const id = queryId || bodyId;

    if (!id || !/^[a-z0-9-]+$/i.test(id)) {
      res.status(400).json({ error: 'Ogiltigt förslags-ID.' });
      return;
    }

    const removed = await mutateStore((current) => {
      const before = current.suggestions.length;
      current.suggestions = current.suggestions.filter((item) => item.id !== id);
      return current.suggestions.length !== before;
    });

    if (!removed) {
      res.status(404).json({ error: 'Förslaget hittades inte.' });
      return;
    }
    res.json({ ok: true, id });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        port: PORT,
        allowedHosts: true,
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`DraftProof server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
