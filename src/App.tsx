import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroAndChoices } from './components/HeroAndChoices';
import { MethodCatalog } from './components/MethodCatalog';
import { MethodDetailModal } from './components/MethodDetailModal';
import { PhasePlanView } from './components/PhasePlanView';
import { ResourceLibrary } from './components/ResourceLibrary';
import { PHASE_PLAN } from './data/categoriesAndPlans';
import { ALL_METHODS } from './data/methods';
import {
  CategoryId,
  Currency,
  FilterState,
  Language,
  WindowMethod,
} from './types/windowGuide';
import {
  countByCategory,
  filterMethods,
  sortMethods,
} from './utils/planner';

const STORAGE_KEY = 'draftproof_diy_plan_v1';

const DEFAULT_FILTERS: FilterState = {
  category: 'all',
  symptom: 'all',
  difficulty: 'all',
  renterOnly: false,
  maxCostSek: null,
  searchQuery: '',
};

interface PersistedState {
  planIds: string[];
  completedIds: string[];
  windowCount: number;
  language: Language;
  currency: Currency;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        planIds: Array.isArray(parsed.planIds) ? parsed.planIds : PHASE_PLAN[0].includedIds,
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        windowCount:
          typeof parsed.windowCount === 'number' && parsed.windowCount >= 1
            ? parsed.windowCount
            : 4,
        language: parsed.language === 'sv' ? 'sv' : 'en',
        currency:
          parsed.currency === 'USD' || parsed.currency === 'EUR' ? parsed.currency : 'SEK',
      };
    }
  } catch {
    // Ignore storage read errors and fall back to default state
  }
  return {
    planIds: PHASE_PLAN[0].includedIds,
    completedIds: [],
    windowCount: 4,
    language: 'en',
    currency: 'SEK',
  };
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [language, setLanguage] = useState<Language>(initial.language);
  const [currency, setCurrency] = useState<Currency>(initial.currency);
  const [planIds, setPlanIds] = useState<string[]>(initial.planIds);
  const [completedIds, setCompletedIds] = useState<string[]>(initial.completedIds);
  const [windowCount, setWindowCount] = useState<number>(initial.windowCount);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<'default' | 'roi' | 'cost-asc' | 'difficulty'>('default');
  const [activeMethod, setActiveMethod] = useState<WindowMethod | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        planIds,
        completedIds,
        windowCount,
        language,
        currency,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [planIds, completedIds, windowCount, language, currency]);

  // Compute category counts under current symptom/difficulty/budget/search filters (ignoring category tab)
  const categoryFilteredBase = useMemo(
    () => filterMethods(ALL_METHODS, { ...filters, category: 'all' }),
    [filters]
  );
  const categoryCounts = useMemo(
    () => countByCategory(categoryFilteredBase),
    [categoryFilteredBase]
  );

  const visibleMethods = useMemo(() => {
    const filtered = filterMethods(ALL_METHODS, filters);
    return sortMethods(filtered, sortBy);
  }, [filters, sortBy]);

  const handleUpdateFilters = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSortBy('default');
  };

  const handleTogglePlan = (id: string) => {
    setPlanIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleCompleted = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLoadStarterPhase1 = () => {
    setPlanIds((prev) => Array.from(new Set([...prev, ...PHASE_PLAN[0].includedIds])));
  };

  const handleJumpToCategory = (category: CategoryId) => {
    setFilters({ ...DEFAULT_FILTERS, category });
    const el = document.getElementById('methods');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenPlan = () => {
    const el = document.getElementById('phase-plan');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavigateModal = (direction: 'prev' | 'next') => {
    if (!activeMethod || visibleMethods.length === 0) return;
    const idx = visibleMethods.findIndex((m) => m.id === activeMethod.id);
    if (idx === -1) {
      setActiveMethod(visibleMethods[0]);
      return;
    }
    const nextIdx =
      direction === 'next'
        ? (idx + 1) % visibleMethods.length
        : (idx - 1 + visibleMethods.length) % visibleMethods.length;
    setActiveMethod(visibleMethods[nextIdx]);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-stone-900 flex flex-col">
      <Header
        language={language}
        planCount={planIds.length}
        onOpenPlan={handleOpenPlan}
      />

      <main className="flex-1">
        <HeroAndChoices
          language={language}
          filters={filters}
          filteredCount={visibleMethods.length}
          onUpdateFilters={handleUpdateFilters}
          onResetFilters={handleResetFilters}
        />

        <MethodCatalog
          language={language}
          currency={currency}
          filters={filters}
          sortBy={sortBy}
          methods={visibleMethods}
          categoryCounts={categoryCounts}
          planIds={planIds}
          onChangeLanguage={setLanguage}
          onChangeCurrency={setCurrency}
          onUpdateFilters={handleUpdateFilters}
          onChangeSort={setSortBy}
          onResetFilters={handleResetFilters}
          onOpenMethod={setActiveMethod}
          onTogglePlan={handleTogglePlan}
        />

        <PhasePlanView
          language={language}
          currency={currency}
          allMethods={ALL_METHODS}
          planIds={planIds}
          completedIds={completedIds}
          windowCount={windowCount}
          onChangeWindowCount={setWindowCount}
          onLoadStarterPhase1={handleLoadStarterPhase1}
          onClearPlan={() => {
            setPlanIds([]);
            setCompletedIds([]);
          }}
          onTogglePlan={handleTogglePlan}
          onToggleCompleted={handleToggleCompleted}
          onOpenMethod={setActiveMethod}
        />

        <ResourceLibrary
          language={language}
          onJumpToCategory={handleJumpToCategory}
        />
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            {language === 'sv'
              ? 'DraftProof DIY-handbok · Baserad på Fönsterisolering och dragtätning – DIY-guide (55 metoder, SEK 2025–2026).'
              : 'DraftProof DIY Field Manual · Complete 55-method guide based on Nordic retail material pricing (SEK 2025–2026).'}
          </p>
          <a
            href="/assets/aistudio/DIY_Fonsterisolering_Guide_4c55d8ce.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-stone-700 hover:text-[#134E4A] underline underline-offset-4"
          >
            {language === 'sv' ? 'Visa PDF-original' : 'View Source PDF'}
          </a>
        </div>
      </footer>

      <MethodDetailModal
        method={activeMethod}
        language={language}
        currency={currency}
        inPlan={activeMethod ? planIds.includes(activeMethod.id) : false}
        onClose={() => setActiveMethod(null)}
        onTogglePlan={handleTogglePlan}
        onNavigate={handleNavigateModal}
      />
    </div>
  );
}
