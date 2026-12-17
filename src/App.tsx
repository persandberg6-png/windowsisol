import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminReviewModal } from './components/AdminReviewModal';
import { Header } from './components/Header';
import { HeroAndChoices } from './components/HeroAndChoices';
import { MethodCatalog } from './components/MethodCatalog';
import { MethodDetailModal } from './components/MethodDetailModal';
import { PhasePlanView } from './components/PhasePlanView';
import { ResourceLibrary } from './components/ResourceLibrary';
import { SuggestionModal } from './components/SuggestionModal';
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
import {
  CommunitySuggestion,
  mergeSuggestions,
  SuggestionDraft,
} from './utils/suggestions';

const STORAGE_KEY = 'draftproof_diy_plan_sv_v1';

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
  userSuggestions: CommunitySuggestion[];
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
        language: 'sv',
        currency:
          parsed.currency === 'USD' || parsed.currency === 'EUR' ? parsed.currency : 'SEK',
        userSuggestions: Array.isArray(parsed.userSuggestions) ? parsed.userSuggestions : [],
      };
    }
  } catch {
    // Ignore storage read errors and fall back to default state
  }
  return {
    planIds: PHASE_PLAN[0].includedIds,
    completedIds: [],
    windowCount: 4,
    language: 'sv',
    currency: 'SEK',
    userSuggestions: [],
  };
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const language: Language = 'sv';
  const [currency, setCurrency] = useState<Currency>(initial.currency);
  const [planIds, setPlanIds] = useState<string[]>(initial.planIds);
  const [completedIds, setCompletedIds] = useState<string[]>(initial.completedIds);
  const [windowCount, setWindowCount] = useState<number>(initial.windowCount);
  const [userSuggestions, setUserSuggestions] = useState<CommunitySuggestion[]>(
    initial.userSuggestions
  );
  const [approvedSuggestions, setApprovedSuggestions] = useState<CommunitySuggestion[]>([]);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<'default' | 'roi' | 'cost-asc' | 'difficulty'>('default');
  const [activeMethod, setActiveMethod] = useState<WindowMethod | null>(null);
  const [suggestMethodId, setSuggestMethodId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState('');

  const loadApprovedSuggestions = useCallback(async () => {
    try {
      const res = await fetch('/api/suggestions');
      if (!res.ok) return;
      const json = (await res.json()) as { suggestions?: CommunitySuggestion[] };
      if (Array.isArray(json.suggestions)) {
        setApprovedSuggestions(json.suggestions);
      }
    } catch {
      // Offline / static fallback: keep local suggestions only
    }
  }, []);

  useEffect(() => {
    loadApprovedSuggestions();
  }, [loadApprovedSuggestions]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        planIds,
        completedIds,
        windowCount,
        language,
        currency,
        userSuggestions,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [planIds, completedIds, windowCount, language, currency, userSuggestions]);

  const combinedSuggestions = useMemo(
    () => mergeSuggestions(approvedSuggestions, userSuggestions),
    [approvedSuggestions, userSuggestions]
  );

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

  const handleSubmitSuggestion = async (draft: SuggestionDraft): Promise<CommunitySuggestion> => {
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        const json = (await res.json()) as { suggestion?: CommunitySuggestion };
        if (json.suggestion) {
          setUserSuggestions((prev) => [json.suggestion!, ...prev]);
          return json.suggestion;
        }
      }
    } catch {
      // Network or static fallback handled below
    }

    const localOnly: CommunitySuggestion = {
      id: `sug-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      methodId: draft.methodId,
      kind: draft.kind,
      title: draft.title,
      url: draft.url,
      note: draft.note,
      author: draft.author,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
      syncedToServer: false,
    };
    setUserSuggestions((prev) => [localOnly, ...prev]);
    return localOnly;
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
          allMethods={ALL_METHODS}
          userSuggestions={combinedSuggestions}
          onJumpToCategory={handleJumpToCategory}
          onOpenSuggest={(methodId) => setSuggestMethodId(methodId ?? 'general')}
          onOpenAdmin={() => setAdminOpen(true)}
          onDeleteSuggestion={(id) =>
            setUserSuggestions((prev) => prev.filter((item) => item.id !== id))
          }
        />
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            DraftProof DIY-handbok · Baserad på Fönsterisolering och dragtätning – DIY-guide (55 metoder, SEK 2025–2026).
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setSuggestMethodId('general')}
              className="font-medium text-stone-700 hover:text-[#134E4A] underline underline-offset-4 cursor-pointer"
            >
              Föreslå tips eller video
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="font-medium text-stone-700 hover:text-[#134E4A] underline underline-offset-4 cursor-pointer"
            >
              Granska inskickade tips
            </button>
            <a
              href="/assets/aistudio/DIY_Fonsterisolering_Guide_4c55d8ce.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-stone-700 hover:text-[#134E4A] underline underline-offset-4"
            >
              Visa PDF-original
            </a>
          </div>
        </div>
      </footer>

      <MethodDetailModal
        method={activeMethod}
        allMethods={ALL_METHODS}
        language={language}
        currency={currency}
        inPlan={activeMethod ? planIds.includes(activeMethod.id) : false}
        userSuggestions={combinedSuggestions}
        onClose={() => setActiveMethod(null)}
        onTogglePlan={handleTogglePlan}
        onNavigate={handleNavigateModal}
        onOpenSuggest={(methodId) => setSuggestMethodId(methodId)}
        onDeleteSuggestion={(id) =>
          setUserSuggestions((prev) => prev.filter((item) => item.id !== id))
        }
      />

      <SuggestionModal
        isOpen={suggestMethodId !== null}
        initialMethodId={suggestMethodId ?? 'general'}
        allMethods={ALL_METHODS}
        onClose={() => setSuggestMethodId(null)}
        onSubmitSuggestion={handleSubmitSuggestion}
      />

      <AdminReviewModal
        isOpen={adminOpen}
        allMethods={ALL_METHODS}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onClose={() => setAdminOpen(false)}
        onApprovedChanged={loadApprovedSuggestions}
      />
    </div>
  );
}
