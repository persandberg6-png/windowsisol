import { Currency, FilterState, PhaseId, WindowMethod } from '../types/windowGuide';

const CURRENCY_RATE: Record<Currency, number> = {
  SEK: 1,
  EUR: 0.088,
  USD: 0.095,
};

export function formatCostRange(
  minSek: number,
  maxSek: number,
  currency: Currency,
  multiplier = 1
): string {
  const safeMult = Math.max(1, Math.round(multiplier));
  const minVal = Math.round(minSek * safeMult * CURRENCY_RATE[currency]);
  const maxVal = Math.round(maxSek * safeMult * CURRENCY_RATE[currency]);

  if (minSek === 0 && maxSek === 0) {
    if (currency === 'SEK') return '0 kr';
    if (currency === 'EUR') return '€0';
    return '$0';
  }

  const fmt = (val: number) => val.toLocaleString('en-US').replace(/,/g, ' ');

  if (currency === 'SEK') {
    return minVal === maxVal ? `${fmt(minVal)} kr` : `${fmt(minVal)}–${fmt(maxVal)} kr`;
  }
  if (currency === 'EUR') {
    return minVal === maxVal ? `€${fmt(minVal)}` : `€${fmt(minVal)}–€${fmt(maxVal)}`;
  }
  return minVal === maxVal ? `$${fmt(minVal)}` : `$${fmt(minVal)}–$${fmt(maxVal)}`;
}

export function filterMethods(methods: WindowMethod[], filters: FilterState): WindowMethod[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return methods.filter((m) => {
    if (filters.category !== 'all' && m.category !== filters.category) return false;
    if (filters.symptom !== 'all' && !m.symptoms.includes(filters.symptom)) return false;
    if (filters.difficulty !== 'all' && m.difficulty !== filters.difficulty) return false;
    if (filters.renterOnly && !m.renterFriendly) return false;
    if (filters.maxCostSek !== null && m.costMinSek > filters.maxCostSek) return false;

    if (q.length > 0) {
      const haystack = [
        m.title.en,
        m.title.sv,
        m.summary.en,
        m.summary.sv,
        m.proTip,
        ...m.tools,
        ...m.materials,
        ...m.steps,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

const IMPACT_WEIGHT = { high: 3, medium: 2, low: 1 } as const;

export function sortMethods(
  methods: WindowMethod[],
  sortBy: 'default' | 'roi' | 'cost-asc' | 'difficulty'
): WindowMethod[] {
  const copy = [...methods];
  if (sortBy === 'default') {
    return copy.sort((a, b) => a.number - b.number);
  }
  if (sortBy === 'roi') {
    return copy.sort((a, b) => {
      const impactDiff = IMPACT_WEIGHT[b.impact] - IMPACT_WEIGHT[a.impact];
      if (impactDiff !== 0) return impactDiff;
      return a.costMaxSek - b.costMaxSek;
    });
  }
  if (sortBy === 'cost-asc') {
    return copy.sort((a, b) => a.costMinSek - b.costMinSek || a.costMaxSek - b.costMaxSek);
  }
  const diffRank = { easy: 1, medium: 2, pro: 3 } as const;
  return copy.sort((a, b) => diffRank[a.difficulty] - diffRank[b.difficulty] || a.number - b.number);
}

export function calculatePlanTotals(
  selectedMethods: WindowMethod[],
  windowCount: number
): {
  totalMinSek: number;
  totalMaxSek: number;
  byPhase: Record<PhaseId, { count: number; minSek: number; maxSek: number }>;
} {
  const safeCount = Math.max(1, Math.min(30, Math.round(windowCount)));

  const byPhase: Record<PhaseId, { count: number; minSek: number; maxSek: number }> = {
    1: { count: 0, minSek: 0, maxSek: 0 },
    2: { count: 0, minSek: 0, maxSek: 0 },
    3: { count: 0, minSek: 0, maxSek: 0 },
  };

  let totalMinSek = 0;
  let totalMaxSek = 0;

  for (const m of selectedMethods) {
    // Whole-home diagnostics, shared rolls/tools, or daily habits don't multiply linearly per window
    const isWholeHome =
      m.category === 'diagnostics' ||
      m.category === 'habits' ||
      m.id === 'surr-radiator-foil' ||
      m.id === 'surr-move-furniture' ||
      m.id === 'surr-solar-timing';

    const factor = isWholeHome ? 1 : safeCount;
    const minAdd = m.costMinSek * factor;
    const maxAdd = m.costMaxSek * factor;

    totalMinSek += minAdd;
    totalMaxSek += maxAdd;

    byPhase[m.phase].count += 1;
    byPhase[m.phase].minSek += minAdd;
    byPhase[m.phase].maxSek += maxAdd;
  }

  return { totalMinSek, totalMaxSek, byPhase };
}

export function countByCategory(methods: WindowMethod[]): Record<string, number> {
  const counts: Record<string, number> = { all: methods.length };
  for (const m of methods) {
    counts[m.category] = (counts[m.category] ?? 0) + 1;
  }
  return counts;
}
