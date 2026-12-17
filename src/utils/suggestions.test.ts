import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_METHODS } from '../data/methods.ts';
import {
  buildGitHubIssueUrl,
  formatSuggestionText,
  GITHUB_REPO_URL,
  mergeSuggestions,
  normalizeSafeHttpUrl,
  parseServerSuggestionPayload,
  validateSuggestionDraft,
} from './suggestions.ts';

test('normalizeSafeHttpUrl accepts http/https and rejects unsafe protocols', () => {
  assert.equal(normalizeSafeHttpUrl(''), '');
  assert.equal(
    normalizeSafeHttpUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  );
  assert.equal(normalizeSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSafeHttpUrl('not a url'), null);
});

test('validateSuggestionDraft enforces required video URL and helpful tip length', () => {
  const missingVideoUrl = validateSuggestionDraft({
    methodId: 'seal-epdm-tape',
    kind: 'video',
    title: 'Bra svensk film',
    url: '',
    note: 'Visar tydligt hur man mäter springan.',
    author: '',
  });
  assert.equal(missingVideoUrl.valid, false);
  assert.ok(missingVideoUrl.errors.url);

  const shortNote = validateSuggestionDraft({
    methodId: 'seal-epdm-tape',
    kind: 'tip',
    title: '',
    url: '',
    note: 'Hej',
    author: '',
  });
  assert.equal(shortNote.valid, false);
  assert.ok(shortNote.errors.note);

  const validTip = validateSuggestionDraft({
    methodId: 'seal-epdm-tape',
    kind: 'video',
    title: 'Tesa tätningslist guide',
    url: 'https://www.youtube.com/watch?v=abc123',
    note: 'Tydlig svensk video om att tvätta med T-Röd först.',
    author: 'Per',
  });
  assert.equal(validTip.valid, true);
  assert.equal(validTip.normalizedUrl, 'https://www.youtube.com/watch?v=abc123');
});

test('buildGitHubIssueUrl targets persandberg6-png/windowsisol with encoded Swedish payload', () => {
  const url = buildGitHubIssueUrl(
    {
      methodId: 'seal-epdm-tape',
      kind: 'video',
      title: 'Bra svensk video om D-list',
      url: 'https://www.youtube.com/watch?v=test123',
      note: 'Visar tydligt hur man undviker att sträcka gummit.',
      author: 'Anna',
    },
    ALL_METHODS
  );

  assert.ok(url.startsWith(`${GITHUB_REPO_URL}/issues/new?`));
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('labels'), 'community-tip');
  assert.ok(parsed.searchParams.get('title')?.includes('Bra svensk video om D-list'));
  assert.ok(parsed.searchParams.get('body')?.includes('#08 Självhäftande EPDM- eller skumtätningstejp'));
  assert.ok(parsed.searchParams.get('body')?.includes('https://www.youtube.com/watch?v=test123'));
  assert.ok(parsed.searchParams.get('body')?.includes('Anna'));
});

test('formatSuggestionText builds readable plain-text summary for clipboard sharing', () => {
  const text = formatSuggestionText(
    {
      methodId: 'general',
      kind: 'tip',
      title: 'Vintertips',
      url: '',
      note: 'Kolla alltid tätningslisterna i oktober innan frosten.',
      author: '',
    },
    ALL_METHODS
  );
  assert.ok(text.includes('Metod: Hela guiden (allmänt)'));
  assert.ok(text.includes('Förbättringstips'));
  assert.ok(text.includes('Kolla alltid tätningslisterna i oktober innan frosten.'));
});

test('parseServerSuggestionPayload sanitizes input and rejects invalid types or methods', () => {
  const allowed = new Set(ALL_METHODS.map((m) => m.id));
  const badMethod = parseServerSuggestionPayload(
    {
      methodId: 'unknown-method',
      kind: 'tip',
      title: 'Hej',
      url: '',
      note: 'Bra tips om tätning för fönster.',
      author: 'Erik',
    },
    allowed
  );
  assert.equal(badMethod.ok, false);

  const valid = parseServerSuggestionPayload(
    {
      methodId: 'seal-epdm-tape',
      kind: 'tip',
      title: '  Rengör med T-Röd  ',
      url: '',
      note: '  Torka karmen noggrant innan tejpen sätts på plats. ',
      author: '  Erik ',
    },
    allowed
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.draft?.title, 'Rengör med T-Röd');
  assert.equal(valid.draft?.author, 'Erik');
});

test('mergeSuggestions deduplicates by id and keeps approved items prioritized', () => {
  const merged = mergeSuggestions(
    [
      {
        id: 'tip-1',
        methodId: 'seal-epdm-tape',
        kind: 'tip',
        title: 'Server approved',
        url: '',
        note: 'Server tip text',
        author: 'A',
        createdAt: '2026-12-17',
        status: 'approved',
      },
    ],
    [
      {
        id: 'tip-1',
        methodId: 'seal-epdm-tape',
        kind: 'tip',
        title: 'Local stale pending copy',
        url: '',
        note: 'Server tip text',
        author: 'A',
        createdAt: '2026-12-17',
        status: 'pending',
      },
      {
        id: 'tip-2',
        methodId: 'general',
        kind: 'tip',
        title: 'Local pending',
        url: '',
        note: 'Waiting for approval',
        author: 'B',
        createdAt: '2026-12-17',
        status: 'pending',
      },
    ]
  );

  assert.equal(merged.length, 2);
  const tip1 = merged.find((item) => item.id === 'tip-1');
  assert.equal(tip1?.status, 'approved');
  assert.equal(tip1?.title, 'Server approved');
});

