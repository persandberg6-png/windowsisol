import React from 'react';
import { FileText, ArrowDown } from 'lucide-react';
import { DIAGNOSTIC_OPTIONS } from '../data/categoriesAndPlans';
import { Difficulty, FilterState, Language, SymptomId } from '../types/windowGuide';

interface HeroAndChoicesProps {
  language: Language;
  filters: FilterState;
  filteredCount: number;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

export const HeroAndChoices: React.FC<HeroAndChoicesProps> = ({
  language,
  filters,
  filteredCount,
  onUpdateFilters,
  onResetFilters,
}) => {
  const activeDiagnostic =
    DIAGNOSTIC_OPTIONS.find((d) => d.id === filters.symptom) ?? DIAGNOSTIC_OPTIONS[0];

  return (
    <section id="top" className="mx-auto max-w-[1200px] px-4 pt-8 pb-10 sm:px-6">
      {/* Editorial Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-stone-200">
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-stone-500 tracking-wide">
              {language === 'sv'
                ? 'Praktisk hemguide · 55 gör-det-själv-metoder · 8 kategorier'
                : 'Complete DIY Field Manual · 55 Methods · 8 Categories'}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-stone-900 leading-[1.1] max-w-3xl [text-wrap:balance]">
              {language === 'sv'
                ? 'Isolera dina fönster själv och stoppa kalldrag utan hantverkare'
                : 'Stop window drafts and insulate every pane yourself — step by step'}
            </h1>
            <p className="mt-4 text-base text-stone-600 leading-relaxed max-w-2xl">
              {language === 'sv'
                ? 'Välj ditt fönsterproblem nedan för att få exakta gör-det-själv-instruktioner, kostnader i SEK, ritningar i tvärsnitt och videoguider — från 10-minuters tejp till komplett mellanglas.'
                : 'Pick your exact window symptoms, budget, and skill comfort below to get tailored step-by-step DIY instructions, architectural cross-section diagrams, SEK/USD/EUR cost estimates, and video tutorials.'}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#diagnostic"
              className="inline-flex items-center gap-2 rounded-lg bg-[#134E4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F3F3C] transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {language === 'sv' ? 'Välj efter fönsterproblem' : 'Start with Your Window Problem'}
              </span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/assets/aistudio/DIY_Fonsterisolering_Guide_4c55d8ce.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
              <span>
                {language === 'sv' ? 'Öppna PDF-guide (SV)' : 'Original Swedish PDF Guide'}
              </span>
            </a>
          </div>
        </div>

        {/* Core Physics Rule Summary Card */}
        <div className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-stone-900">
              {language === 'sv'
                ? 'Två problem, två olika lösningar'
                : 'Two distinct problems behind every cold window'}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="pt-2 border-t border-stone-100">
                <dt className="font-semibold text-stone-900">
                  {language === 'sv' ? '01. Luftläckage (Drag)' : '01. Air Leakage (Drafts)'}
                </dt>
                <dd className="mt-1 text-stone-600 leading-relaxed">
                  {language === 'sv'
                    ? 'Lös med tätningslist, fogmassa och beslagsjustering först — det ger störst effekt per krona.'
                    : 'Fixed with weatherstripping, caulk, and hinge adjustments first — always the highest comfort return per krona.'}
                </dd>
              </div>
              <div className="pt-2 border-t border-stone-100">
                <dt className="font-semibold text-stone-900">
                  {language === 'sv' ? '02. Kallstrålning (Glas & karm)' : '02. Radiant Chill (Cold Glass)'}
                </dt>
                <dd className="mt-1 text-stone-600 leading-relaxed">
                  {language === 'sv'
                    ? 'Lös med isolerande lager: krympfolie, akrylmellanglas, gardinkappa och termogardiner.'
                    : 'Fixed by trapping still air or adding thermal layers: shrink-film, acrylic glazing, pelmets, and thermal curtains.'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500 font-mono-num">
            <span>{language === 'sv' ? 'Metoder i guiden' : 'Complete DIY Methods'}</span>
            <span className="font-semibold text-stone-900">55 / 55</span>
          </div>
        </div>
      </div>

      {/* Interactive Choice Selector */}
      <div id="diagnostic" className="pt-8 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900">
              {language === 'sv'
                ? 'Steg 1: Vad upplever du vid dina fönster?'
                : 'Step 1: Choose What’s Happening at Your Windows'}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {language === 'sv'
                ? 'Klicka på ett symptom eller villkor för att filtrera de mest effektiva gör-det-själv-metoderna.'
                : 'Select a symptom, housing constraint, and skill level to narrow the 55 methods down to your exact plan.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-stone-600 font-mono-num shrink-0">
            <span>
              {language === 'sv'
                ? `Visar ${filteredCount} av 55`
                : `Showing ${filteredCount} of 55`}
            </span>
            {(filters.symptom !== 'all' ||
              filters.difficulty !== 'all' ||
              filters.renterOnly ||
              filters.maxCostSek !== null ||
              filters.category !== 'all' ||
              filters.searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={onResetFilters}
                className="underline text-[#134E4A] font-semibold hover:text-[#0F3F3C] cursor-pointer"
              >
                {language === 'sv' ? 'Återställ val' : 'Reset choices'}
              </button>
            )}
          </div>
        </div>

        {/* Symptom Choice Cards */}
        <div
          role="group"
          aria-label={language === 'sv' ? 'Välj fönsterproblem' : 'Window symptom choices'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {DIAGNOSTIC_OPTIONS.map((opt) => {
            const active = filters.symptom === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onUpdateFilters({
                    symptom: opt.id as SymptomId,
                    category: 'all',
                  })
                }
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134E4A] ${
                  active
                    ? 'border-[#134E4A] bg-[#134E4A] text-white'
                    : 'border-stone-200 bg-white text-stone-900 hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <div className="text-sm font-semibold leading-snug">
                  {opt.label[language]}
                </div>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    active ? 'text-teal-50' : 'text-stone-600'
                  }`}
                >
                  {opt.description[language]}
                </p>
              </button>
            );
          })}
        </div>

        {/* Secondary Constraint Choices */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Difficulty Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-600">
                {language === 'sv' ? 'Svårighetsgrad:' : 'Skill level:'}
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
                {(['all', 'easy', 'medium', 'pro'] as const).map((lvl) => {
                  const isActive = filters.difficulty === lvl;
                  const labelMap: Record<'all' | Difficulty, string> = {
                    all: language === 'sv' ? 'Alla' : 'All',
                    easy: language === 'sv' ? 'Lätt (<1h)' : 'Easy (<1h)',
                    medium: language === 'sv' ? 'Medel (1–3h)' : 'Medium (1–3h)',
                    pro: 'Pro',
                  };
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateFilters({ difficulty: lvl })}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {labelMap[lvl]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-600">
                {language === 'sv' ? 'Maxbudget:' : 'Budget:'}
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
                {[
                  { label: language === 'sv' ? 'Alla' : 'Any', val: null },
                  { label: '0 kr', val: 0 },
                  { label: '≤ 200 kr', val: 200 },
                  { label: '≤ 500 kr', val: 500 },
                ].map((b) => {
                  const isActive = filters.maxCostSek === b.val;
                  return (
                    <button
                      key={String(b.val)}
                      type="button"
                      onClick={() => onUpdateFilters({ maxCostSek: b.val })}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Renter-only toggle */}
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.renterOnly}
                onChange={(e) => onUpdateFilters({ renterOnly: e.target.checked })}
                className="h-4 w-4 rounded border-stone-300 text-[#134E4A] focus:ring-[#134E4A]"
              />
              <span>
                {language === 'sv'
                  ? 'Endast hyresgästvänligt (utan märken)'
                  : 'Renter-friendly only (removable)'}
              </span>
            </label>
          </div>

          <p className="text-xs text-stone-600">
            <span className="font-semibold text-stone-900">
              {language === 'sv' ? 'Rekommenderad start: ' : 'Recommended first move: '}
            </span>
            {activeDiagnostic.recommendedFirst}
          </p>
        </div>
      </div>
    </section>
  );
};
