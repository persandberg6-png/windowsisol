import { WindowMethod } from '../types/windowGuide';

export const GITHUB_REPO_URL = 'https://github.com/persandberg6-png/windowsisol';

export type SuggestionKind = 'video' | 'tip' | 'correction';

export interface CommunitySuggestion {
  id: string;
  methodId: string; // 'general' or WindowMethod['id']
  kind: SuggestionKind;
  title: string;
  url: string;
  note: string;
  author: string;
  createdAt: string;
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
