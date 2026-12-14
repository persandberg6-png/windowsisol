import React from 'react';
import { CheckCircle2, Circle, Minus, Plus, Trash2 } from 'lucide-react';
import { PHASE_PLAN } from '../data/categoriesAndPlans';
import { Currency, Language, PhaseId, WindowMethod } from '../types/windowGuide';
import { calculatePlanTotals, formatCostRange } from '../utils/planner';

interface PhasePlanViewProps {
  language: Language;
  currency: Currency;
  allMethods: WindowMethod[];
  planIds: string[];
  completedIds: string[];
  windowCount: number;
  onChangeWindowCount: (count: number) => void;
  onLoadStarterPhase1: () => void;
  onClearPlan: () => void;
  onTogglePlan: (id: string) => void;
  onToggleCompleted: (id: string) => void;
  onOpenMethod: (method: WindowMethod) => void;
}

export const PhasePlanView: React.FC<PhasePlanViewProps> = ({
  language,
  currency,
  allMethods,
  planIds,
  completedIds,
  windowCount,
  onChangeWindowCount,
  onLoadStarterPhase1,
  onClearPlan,
  onTogglePlan,
  onToggleCompleted,
  onOpenMethod,
}) => {
  const selectedMethods = allMethods.filter((m) => planIds.includes(m.id));
  const totals = calculatePlanTotals(selectedMethods, windowCount);

  return (
    <section
      id="phase-plan"
      className="scroll-mt-20 mx-auto max-w-[1200px] px-4 py-12 sm:px-6 border-t border-stone-200"
    >
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {language === 'sv'
              ? 'Steg 3: Fasindelad prioritetsplan & Din kostnadskalkyl'
              : 'Step 3: 3-Phase Priority Plan & Custom DIY Cost Estimator'}
          </h2>
          <p className="mt-1 text-sm text-stone-600 max-w-2xl">
            {language === 'sv'
              ? 'Arbeta i faser, billigast först. De flesta hushåll märker att Fas 1 redan förvandlar komforten.'
              : 'Work in phases, cheapest wins first. Most households find Phase 1 transforms comfort over a single weekend.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLoadStarterPhase1}
            className="rounded-lg border border-[#134E4A] bg-white px-3.5 py-2 text-xs font-semibold text-[#134E4A] hover:bg-[#134E4A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            {language === 'sv' ? 'Ladda rekommenderad Fas 1' : 'Load Recommended Phase 1 Pack'}
          </button>
          {planIds.length > 0 && (
            <button
              type="button"
              onClick={onClearPlan}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'sv' ? 'Rensa plan' : 'Clear Plan'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Reference 3-Phase Roadmap Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {PHASE_PLAN.map((p) => (
          <div key={p.phase} className="rounded-xl border border-stone-200 bg-white p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span>{p.timeframe[language]}</span>
                <span className="font-mono-num font-semibold text-stone-900">{p.budgetSek}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-stone-900">
                {p.label[language]}
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                {p.summary[language]}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100">
              <p className="text-xs font-medium text-[#134E4A]">{p.why[language]}</p>
            </div>
          </div>
        ))}
      </div>

      {/* User's Saved Custom Plan & Window Count Calculator */}
      <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <h3 className="font-display text-lg font-bold text-stone-900">
              {language === 'sv' ? 'Din sparade DIY-arbetsplan' : 'Your Saved DIY Action Plan'}
            </h3>
            <p className="mt-0.5 text-xs text-stone-600">
              {language === 'sv'
                ? 'Sparas automatiskt i din webbläsare. Bocka av moment allt eftersom du blir klar.'
                : 'Saved automatically in your browser. Adjust your window count to estimate total material cost.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {/* Window Count Stepper */}
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-stone-700">
                {language === 'sv' ? 'Antal fönster:' : 'Windows:'}
              </span>
              <div className="inline-flex items-center rounded-lg border border-stone-300 bg-stone-50">
                <button
                  type="button"
                  aria-label="Decrease window count"
                  onClick={() => onChangeWindowCount(Math.max(1, windowCount - 1))}
                  className="p-2 text-stone-700 hover:bg-stone-200 rounded-l-lg cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  data-testid="window-count-value"
                  className="w-10 text-center font-mono-num text-sm font-semibold text-stone-900"
                >
                  {windowCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase window count"
                  onClick={() => onChangeWindowCount(Math.min(30, windowCount + 1))}
                  className="p-2 text-stone-700 hover:bg-stone-200 rounded-r-lg cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Calculated Cost */}
            <div className="text-right">
              <p className="text-xs text-stone-500">
                {language === 'sv' ? 'Beräknad totalkostnad' : 'Estimated Plan Total'}
              </p>
              <p
                data-testid="plan-total-cost"
                className="font-mono-num text-xl font-bold text-[#134E4A]"
              >
                {formatCostRange(totals.totalMinSek, totals.totalMaxSek, currency)}
              </p>
            </div>
          </div>
        </div>

        {selectedMethods.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-stone-600">
              {language === 'sv'
                ? 'Din DIY-plan är tom ännu. Klicka "+ Lägg till" på valfri metod ovan eller ladda Fas 1.'
                : 'Your custom plan is empty. Click "Add" on any method card above or load the Phase 1 Starter Pack.'}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            {([1, 2, 3] as PhaseId[]).map((phaseNum) => {
              const items = selectedMethods.filter((m) => m.phase === phaseNum);
              if (items.length === 0) return null;
              const phaseStats = totals.byPhase[phaseNum];
              return (
                <div key={phaseNum}>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                    <h4 className="font-display text-sm font-semibold text-stone-900">
                      {language === 'sv' ? `Fas ${phaseNum}` : `Phase ${phaseNum}`} ({items.length})
                    </h4>
                    <span className="font-mono-num text-xs font-semibold text-stone-700">
                      {formatCostRange(phaseStats.minSek, phaseStats.maxSek, currency)}
                    </span>
                  </div>

                  <ul className="divide-y divide-stone-100">
                    {items.map((item) => {
                      const done = completedIds.includes(item.id);
                      return (
                        <li
                          key={item.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => onToggleCompleted(item.id)}
                              aria-label={
                                done
                                  ? `Mark ${item.title[language]} incomplete`
                                  : `Mark ${item.title[language]} completed`
                              }
                              className="mt-0.5 text-[#134E4A] shrink-0 cursor-pointer"
                            >
                              {done ? (
                                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                              ) : (
                                <Circle className="h-5 w-5 text-stone-300" aria-hidden="true" />
                              )}
                            </button>

                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onOpenMethod(item)}
                                className={`text-left text-sm font-semibold hover:text-[#134E4A] cursor-pointer ${
                                  done ? 'line-through text-stone-400' : 'text-stone-900'
                                }`}
                              >
                                #{item.number.toString().padStart(2, '0')}. {item.title[language]}
                              </button>
                              <p className="text-xs text-stone-500">
                                {item.timeEstimate[language]} ·{' '}
                                {formatCostRange(item.costMinSek, item.costMaxSek, currency)}{' '}
                                {item.costUnit[language]}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                            <button
                              type="button"
                              onClick={() => onOpenMethod(item)}
                              className="rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                            >
                              {language === 'sv' ? 'Instruktioner' : 'Steps'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onTogglePlan(item.id)}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-stone-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              {language === 'sv' ? 'Ta bort' : 'Remove'}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
