import type { WindowMethod } from '../types/windowGuide.ts';

export const GITHUB_REPO_URL = 'https://github.com/persandberg6-png/windowsisol';

export type SuggestionKind = 'video' | 'tip' | 'correction';
export type SuggestionStatus = 'pending' | 'approved';

export interface CommunitySuggestion {
  id: string;
  methodId: string; // 'general' or WindowMethod['id']
  kind: SuggestionKind;
  title: string;
  url: string;
  note: string;
  author: string;
  createdAt: string;
  status?: SuggestionStatus;
  syncedToServer?: boolean;
}

export interface SuggestionDraft {
  methodId: string;
  kind: SuggestionKind;
  title: string;
  url: string;
  note: string;
  author: string;
}

export interface SuggestionValidationResult {
  valid: boolean;
  errors: Partial<Record<'url' | 'note' | 'title', string>>;
  normalizedUrl: string;
}

export function normalizeSafeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateSuggestionDraft(draft: SuggestionDraft): SuggestionValidationResult {
  const errors: Partial<Record<'url' | 'note' | 'title', string>> = {};
  const trimmedUrl = draft.url.trim();
  const normalized = normalizeSafeHttpUrl(trimmedUrl);

  if (draft.kind === 'video' && !trimmedUrl) {
    errors.url = 'Ange en webbadress till videon eller ritningen (börjar med https://).';
  } else if (trimmedUrl && normalized === null) {
    errors.url = 'Länken måste vara en giltig webbadress som börjar med https:// eller http://.';
  }

  if (draft.note.trim().length < 8) {
    errors.note = 'Beskriv ditt tips eller varför länken är hjälpsam (minst 8 tecken).';
  }

  if (draft.title.trim().length > 100) {
    errors.title = 'Rubriken får vara högst 100 tecken.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedUrl: normalized ?? '',
  };
}

export function getSuggestionKindLabel(kind: SuggestionKind): string {
  switch (kind) {
    case 'video':
      return 'Videolänk / ritning';
    case 'tip':
      return 'Förbättringstips';
    case 'correction':
      return 'Rättelse / prisuppdatering';
  }
}

export function resolveMethodLabel(methodId: string, methods: WindowMethod[]): string {
  if (methodId === 'general') return 'Hela guiden (allmänt)';
  const found = methods.find((m) => m.id === methodId);
  if (!found) return methodId;
  return `#${found.number.toString().padStart(2, '0')} ${found.title.sv}`;
}

export function formatSuggestionText(
  suggestion: Pick<CommunitySuggestion, 'methodId' | 'kind' | 'title' | 'url' | 'note' | 'author'>,
  methods: WindowMethod[]
): string {
  const methodLabel = resolveMethodLabel(suggestion.methodId, methods);
  const kindLabel = getSuggestionKindLabel(suggestion.kind);
  const lines = [
    `Typ: ${kindLabel}`,
    `Metod: ${methodLabel}`,
  ];
  if (suggestion.title.trim()) {
    lines.push(`Rubrik: ${suggestion.title.trim()}`);
  }
  if (suggestion.url.trim()) {
    lines.push(`Länk: ${suggestion.url.trim()}`);
  }
  lines.push(`Förslag / tips:\n${suggestion.note.trim()}`);
  if (suggestion.author.trim()) {
    lines.push(`Lämnat av: ${suggestion.author.trim()}`);
  }
  return lines.join('\n\n');
}

export function buildGitHubIssueUrl(
  suggestion: Pick<CommunitySuggestion, 'methodId' | 'kind' | 'title' | 'url' | 'note' | 'author'>,
  methods: WindowMethod[],
  repoUrl: string = GITHUB_REPO_URL
): string {
  const methodLabel = resolveMethodLabel(suggestion.methodId, methods);
  const kindLabel = getSuggestionKindLabel(suggestion.kind);
  const headline = suggestion.title.trim() || `${kindLabel}: ${methodLabel}`;
  const issueTitle = `[${kindLabel}] ${headline}`.slice(0, 120);

  const bodyLines = [
    `### ${kindLabel}`,
    `**Gäller metod:** ${methodLabel}`,
    suggestion.url.trim() ? `**Föreslagen länk:** ${suggestion.url.trim()}` : '',
    '',
    '**Tips / beskrivning:**',
    suggestion.note.trim(),
    '',
    suggestion.author.trim() ? `**Föreslaget av:** ${suggestion.author.trim()}` : '',
  ]
    .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
    .join('\n');

  const params = new URLSearchParams({
    title: issueTitle,
    body: bodyLines,
    labels: 'community-tip',
  });

  const cleanBase = repoUrl.replace(/\/+$/, '');
  return `${cleanBase}/issues/new?${params.toString()}`;
}

export interface ServerPayloadParseResult {
  ok: boolean;
  error?: string;
  draft?: SuggestionDraft;
}

export function parseServerSuggestionPayload(
  raw: unknown,
  allowedMethodIds?: ReadonlySet<string>
): ServerPayloadParseResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Ogiltig JSON-begäran.' };
  }

  const record = raw as Record<string, unknown>;
  const kind = record.kind;
  if (kind !== 'video' && kind !== 'tip' && kind !== 'correction') {
    return { ok: false, error: 'Ogiltig förslagstyp.' };
  }

  const methodIdRaw = typeof record.methodId === 'string' ? record.methodId.trim() : '';
  if (!methodIdRaw || methodIdRaw.length > 64 || !/^[a-z0-9-]+$/i.test(methodIdRaw)) {
    return { ok: false, error: 'Ogiltigt metod-ID.' };
  }
  if (allowedMethodIds && methodIdRaw !== 'general' && !allowedMethodIds.has(methodIdRaw)) {
    return { ok: false, error: 'Vald metod finns inte i guiden.' };
  }

  const title = typeof record.title === 'string' ? record.title.trim() : '';
  const url = typeof record.url === 'string' ? record.url.trim() : '';
  const note = typeof record.note === 'string' ? record.note.trim() : '';
  const author = typeof record.author === 'string' ? record.author.trim() : '';

  if (note.length > 1500) {
    return { ok: false, error: 'Beskrivningen får vara högst 1 500 tecken.' };
  }
  if (url.length > 500) {
    return { ok: false, error: 'Webbadressen är för lång (max 500 tecken).' };
  }
  if (author.length > 60) {
    return { ok: false, error: 'Namnet får vara högst 60 tecken.' };
  }

  const draft: SuggestionDraft = {
    methodId: methodIdRaw,
    kind,
    title,
    url,
    note,
    author,
  };

  const validated = validateSuggestionDraft(draft);
  if (!validated.valid) {
    const firstError =
      validated.errors.url || validated.errors.note || validated.errors.title || 'Ogiltiga fält.';
    return { ok: false, error: firstError };
  }

  return {
    ok: true,
    draft: {
      ...draft,
      url: validated.normalizedUrl,
    },
  };
}

export function mergeSuggestions(
  serverApproved: CommunitySuggestion[],
  localPersonal: CommunitySuggestion[]
): CommunitySuggestion[] {
  const byId = new Map<string, CommunitySuggestion>();

  for (const item of serverApproved) {
    byId.set(item.id, { ...item, status: 'approved', syncedToServer: true });
  }

  for (const item of localPersonal) {
    const existing = byId.get(item.id);
    if (!existing) {
      byId.set(item.id, item);
    }
  }

  return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

