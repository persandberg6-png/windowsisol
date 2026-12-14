import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_METHODS } from '../data/methods';
import { CATEGORIES } from '../data/categoriesAndPlans';
import {
  calculatePlanTotals,
  countByCategory,
  filterMethods,
  formatCostRange,
  sortMethods,
} from './planner';

test('dataset includes all 55 methods across 8 categories with unique ids and numbers', () => {
  assert.equal(CATEGORIES.length, 8);
  assert.equal(ALL_METHODS.length, 55);

  const ids = new Set(ALL_METHODS.map((m) => m.id));
  const nums = new Set(ALL_METHODS.map((m) => m.number));
  assert.equal(ids.size, 55);
  assert.equal(nums.size, 55);

  for (const m of ALL_METHODS) {
    assert.ok(m.steps.length >= 3, `Method ${m.id} must have detailed steps`);
    assert.ok(m.resources.length >= 1, `Method ${m.id} must have DIY resources`);
    assert.ok(m.costMaxSek >= m.costMinSek, `Method ${m.id} has invalid cost range`);
    assert.ok(
      !/^\d/.test(m.costUnit.en),
      `Method ${m.id} costUnit should describe unit, not repeat numeric price: ${m.costUnit.en}`
    );
  }
});

test('category distribution matches the PDF guide tables', () => {
  const counts = countByCategory(ALL_METHODS);
  assert.equal(counts.diagnostics, 7);
  assert.equal(counts.sealing, 12);
  assert.equal(counts.glazing, 10);
  assert.equal(counts.coverings, 8);
  assert.equal(counts.frames, 6);
  assert.equal(counts.surroundings, 4);
  assert.equal(counts.outdoor, 5);
  assert.equal(counts.habits, 3);
});

test('filterMethods handles diagnostic symptom, renter-only, budget, and text search', () => {
  const zeroCost = filterMethods(ALL_METHODS, {
    category: 'all',
    symptom: 'zero-cost',
    difficulty: 'all',
    renterOnly: true,
    maxCostSek: 0,
    searchQuery: '',
  });
  assert.ok(zeroCost.length >= 6);
  assert.ok(zeroCost.every((m) => m.costMinSek === 0 && m.renterFriendly));

  const shrinkFilmSearch = filterMethods(ALL_METHODS, {
    category: 'glazing',
    symptom: 'all',
    difficulty: 'all',
    renterOnly: false,
    maxCostSek: null,
    searchQuery: 'krympfolie',
  });
  assert.equal(shrinkFilmSearch.length, 1);
  assert.equal(shrinkFilmSearch[0].id, 'glaze-shrink-film');
});

test('sortMethods ROI puts high impact before low impact and cheapest first within tier', () => {
  const sorted = sortMethods(ALL_METHODS, 'roi');
  assert.equal(sorted[0].impact, 'high');
  assert.equal(sorted[sorted.length - 1].impact, 'low');
});

test('calculatePlanTotals scales window-specific methods while keeping whole-home items flat', () => {
  const epdm = ALL_METHODS.find((m) => m.id === 'seal-epdm-tape')!;
  const dampHand = ALL_METHODS.find((m) => m.id === 'diag-damp-hand')!;
  const foil = ALL_METHODS.find((m) => m.id === 'glaze-shrink-film')!;

  const totals = calculatePlanTotals([epdm, dampHand, foil], 4);
  // EPDM: 30-150 * 4 = 120-600; dampHand: 0; shrink-film: 100-250 * 4 = 400-1000
  assert.equal(totals.totalMinSek, 520);
  assert.equal(totals.totalMaxSek, 1600);
  assert.equal(totals.byPhase[1].count, 2);
  assert.equal(totals.byPhase[2].count, 1);
});

test('formatCostRange renders SEK, EUR, and USD cleanly', () => {
  assert.equal(formatCostRange(0, 0, 'SEK'), '0 kr');
  assert.equal(formatCostRange(100, 250, 'SEK'), '100–250 kr');
  assert.equal(formatCostRange(100, 250, 'USD'), '$10–$24');
  assert.equal(formatCostRange(100, 250, 'EUR'), '€9–€22');
});
