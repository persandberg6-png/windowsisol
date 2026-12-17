import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_METHODS } from '../data/methods';
import {
  buildGitHubIssueUrl,
  formatSuggestionText,
  GITHUB_REPO_URL,
  normalizeSafeHttpUrl,
  validateSuggestionDraft,
} from './suggestions';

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
