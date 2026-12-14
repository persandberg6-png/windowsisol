import React from 'react';
import { Check, Plus, Search, Video, FileCode2 } from 'lucide-react';
import { CATEGORIES } from '../data/categoriesAndPlans';
import {
  CategoryId,
  Currency,
  FilterState,
  Language,
  WindowMethod,
} from '../types/windowGuide';
import { formatCostRange } from '../utils/planner';

interface MethodCatalogProps {
  language: Language;
  currency: Currency;
  filters: FilterState;
  sortBy: 'default' | 'roi' | 'cost-asc' | 'difficulty';
  methods: WindowMethod[];
  categoryCounts: Record<string, number>;
  planIds: string[];
  onChangeLanguage: (lang: Language) => void;
  onChangeCurrency: (curr: Currency) => void;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onChangeSort: (sort: 'default' | 'roi' | 'cost-asc' | 'difficulty') => void;
  onResetFilters: () => void;
  onOpenMethod: (method: WindowMethod) => void;
  onTogglePlan: (id: string) => void;
}

export const MethodCatalog: React.FC<MethodCatalogProps> = ({
  language,
  currency,
  filters,
  sortBy,
  methods,
  categoryCounts,
  planIds,
  onChangeLanguage,
  onChangeCurrency,
  onUpdateFilters,
  onChangeSort,
  onResetFilters,
  onOpenMethod,
  onTogglePlan,
}) => {
  const activeCatMeta = CATEGORIES.find((c) => c.id === filters.category);

  const difficultyLabel = (d: WindowMethod['difficulty']) => {
    if (language === 'sv') {
      return d === 'easy' ? 'Lätt' : d === 'medium' ? 'Medel' : 'Pro';
    }
    return d === 'easy' ? 'Easy' : d === 'medium' ? 'Medium' : 'Pro';
  };

  const impactLabel = (imp: WindowMethod['impact']) => {
    if (language === 'sv') {
      return imp === 'high' ? 'Hög effekt' : imp === 'medium' ? 'Medel effekt' : 'Låg effekt';
    }
    return imp === 'high' ? 'High impact' : imp === 'medium' ? 'Medium impact' : 'Low impact';
  };

  return (
    <section id="methods" className="scroll-mt-20 mx-auto max-w-[1200px] px-4 py-10 sm:px-6 border-t border-stone-200">
      {/* Workspace Toolbar: Search, Sort, Language, Currency */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {language === 'sv'
              ? 'Steg 2: Komplett metodkatalog'
              : 'Step 2: Complete DIY Method Catalog'}
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {language === 'sv'
              ? 'Klicka på valfri metod för att se steg-för-steg-instruktioner, tvärsnittsritning och videolänkar.'
              : 'Select any method for full step-by-step instructions, cross-section diagram, tools list, and video links.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
              placeholder={
                language === 'sv' ? 'Sök metod, verktyg...' : 'Search method, tool...'
              }
              aria-label={language === 'sv' ? 'Sök metoder' : 'Search methods'}
              className="w-48 sm:w-56 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-1.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
            />
          </div>

          {/* Sort Select */}
          <select
            aria-label={language === 'sv' ? 'Sortera metoder' : 'Sort methods'}
            value={sortBy}
            onChange={(e) =>
              onChangeSort(e.target.value as 'default' | 'roi' | 'cost-asc' | 'difficulty')
            }
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 focus:border-[#134E4A] focus:outline-none cursor-pointer"
          >
            <option value="default">
              {language === 'sv' ? 'Ordning: Guide (1–55)' : 'Order: Manual (1–55)'}
            </option>
            <option value="roi">
              {language === 'sv' ? 'Bäst effekt per krona' : 'Best ROI First'}
            </option>
            <option value="cost-asc">
              {language === 'sv' ? 'Lägst kostnad först' : 'Lowest Cost First'}
            </option>
            <option value="difficulty">
              {language === 'sv' ? 'Enklast först' : 'Easiest First'}
            </option>
          </select>

          {/* Language Switch */}
          <div
            role="group"
            aria-label="Language toggle"
            className="flex items-center rounded-lg border border-stone-300 bg-stone-100 p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('sv')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                language === 'sv' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              SV
            </button>
          </div>

          {/* Currency Switch */}
          <div
            role="group"
            aria-label="Currency toggle"
            className="flex items-center rounded-lg border border-stone-300 bg-stone-100 p-0.5"
          >
            {(['SEK', 'USD', 'EUR'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChangeCurrency(c)}
                className={`rounded-md px-2 py-1 text-xs font-mono-num font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  currency === c ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Navigation Tabs */}
      <div
        role="tablist"
        aria-label={language === 'sv' ? 'Kategorier' : 'Method Categories'}
        className="flex flex-wrap gap-1.5 pb-6 border-b border-stone-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filters.category === 'all'}
          onClick={() => onUpdateFilters({ category: 'all' })}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filters.category === 'all'
              ? 'bg-[#134E4A] text-white'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
          }`}
        >
          {language === 'sv'
            ? `Alla (${categoryCounts.all ?? 55})`
            : `All (${categoryCounts.all ?? 55})`}
        </button>

        {CATEGORIES.map((cat) => {
          const active = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onUpdateFilters({ category: cat.id as CategoryId })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#134E4A] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {cat.number}. {cat.title[language]} ({categoryCounts[cat.id] ?? 0})
            </button>
          );
        })}
      </div>

      {/* Category Golden Rule Banner when a specific category is selected */}
      {activeCatMeta && (
        <div className="mt-5 rounded-xl border border-stone-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-stone-900">
              {activeCatMeta.number}. {activeCatMeta.title[language]}
            </h3>
            <p className="mt-0.5 text-sm text-stone-600">{activeCatMeta.subtitle[language]}</p>
          </div>
          <p className="text-xs font-medium text-[#134E4A] sm:text-right max-w-md">
            {activeCatMeta.coreRule[language]}
          </p>
        </div>
      )}

      {/* Empty Filter State */}
      {methods.length === 0 ? (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <h3 className="font-display text-lg font-semibold text-stone-900">
            {language === 'sv'
              ? 'Inga metoder matchade dina val'
              : 'No DIY methods matched those exact choices'}
          </h3>
          <p className="mt-2 text-sm text-stone-600 max-w-md mx-auto">
            {language === 'sv'
              ? 'Prova att rensa sökningen eller ta bort ett av budget- eller hyresgästfiltren.'
              : 'Try clearing your search term or relaxing one of the budget, skill, or renter filters.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 rounded-lg bg-[#134E4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F3C] cursor-pointer"
          >
            {language === 'sv' ? 'Visa alla 55 metoder' : 'Reset All Choices'}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methods.map((method) => {
            const inPlan = planIds.includes(method.id);
            const catMeta = CATEGORIES.find((c) => c.id === method.category);
            const videoCount = method.resources.filter((r) => r.kind === 'video').length;
            const diagramCount = method.resources.filter((r) => r.kind === 'diagram').length;

            return (
              <article
                key={method.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition-colors hover:border-stone-300"
              >
                <div>
                  {/* Quiet 1-line unboxed metadata kicker (Zero-Pill Rule) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="truncate">
                      #{method.number.toString().padStart(2, '0')} · {catMeta?.title[language]}
                    </span>
                    <span className="font-mono-num font-semibold text-stone-800 whitespace-nowrap shrink-0">
                      {formatCostRange(method.costMinSek, method.costMaxSek, currency)}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3 className="mt-2 font-display text-lg font-semibold text-stone-900 leading-snug">
                    <button
                      type="button"
                      onClick={() => onOpenMethod(method)}
                      className="text-left hover:text-[#134E4A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134E4A]"
                    >
                      {method.title[language]}
                    </button>
                  </h3>

                  {/* Summary */}
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                    {method.summary[language]}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100">
                  {/* Unboxed attribute line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                    <span className="font-medium text-stone-800">
                      {difficultyLabel(method.difficulty)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        method.impact === 'high'
                          ? 'font-semibold text-[#134E4A]'
                          : 'text-stone-600'
                      }
                    >
                      {impactLabel(method.impact)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {language === 'sv' ? `Fas ${method.phase}` : `Phase ${method.phase}`}
                    </span>
                    {method.renterFriendly && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{language === 'sv' ? 'Avtagbar' : 'Renter-safe'}</span>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenMethod(method)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-900 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {language === 'sv' ? 'Visa instruktioner' : 'Step-by-Step Guide'}
                      </span>
                      {(videoCount > 0 || diagramCount > 0) && (
                        <span className="inline-flex items-center gap-1 text-stone-500 ml-1">
                          {videoCount > 0 && <Video className="h-3.5 w-3.5" aria-hidden="true" />}
                          {diagramCount > 0 && <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePlan(method.id)}
                      aria-label={
                        inPlan
                          ? `Remove ${method.title[language]} from plan`
                          : `Add ${method.title[language]} to plan`
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        inPlan
                          ? 'bg-[#134E4A] text-white hover:bg-[#0F3F3C]'
                          : 'bg-white border border-stone-300 text-stone-700 hover:border-[#134E4A] hover:text-[#134E4A]'
                      }`}
                    >
                      {inPlan ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{language === 'sv' ? 'I plan' : 'In Plan'}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{language === 'sv' ? 'Lägg till' : 'Add'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
