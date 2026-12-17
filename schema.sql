-- Schema for Cloudflare D1 (SQLite) backing DraftProof community tips
-- Run once via: npx wrangler d1 execute draftproof-db --remote --file=./schema.sql
-- (The /api/suggestions and /api/admin Pages Functions also initialize these tables automatically if missing.)

CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY,
  method_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('video', 'tip', 'correction')),
  title TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_suggestions_status_created
  ON suggestions (status, created_at DESC);

CREATE TABLE IF NOT EXISTS admin_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
