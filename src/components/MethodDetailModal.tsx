import React, { useEffect } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquarePlus,
  Plus,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categoriesAndPlans';
import { Currency, Language, WindowMethod } from '../types/windowGuide';
import { formatCostRange } from '../utils/planner';
import {
  buildGitHubIssueUrl,
  CommunitySuggestion,
  getSuggestionKindLabel,
  GITHUB_REPO_URL,
} from '../utils/suggestions';
import { DiyDiagram } from './DiyDiagram';

interface MethodDetailModalProps {
  method: WindowMethod | null;
  allMethods: WindowMethod[];
  language: Language;
  currency: Currency;
  inPlan: boolean;
  userSuggestions: CommunitySuggestion[];
  onClose: () => void;
  onTogglePlan: (id: string) => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onOpenSuggest: (methodId: string) => void;
  onDeleteSuggestion: (id: string) => void;
}

export const MethodDetailModal: React.FC<MethodDetailModalProps> = ({
  method,
  allMethods,
  language,
  currency,
  inPlan,
  userSuggestions,
  onClose,
  onTogglePlan,
  onNavigate,
  onOpenSuggest,
  onDeleteSuggestion,
}) => {
  useEffect(() => {
    if (!method) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate('prev');
      if (e.key === 'ArrowRight') onNavigate('next');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [method, onClose, onNavigate]);

  if (!method) return null;

  const cat = CATEGORIES.find((c) => c.id === method.category);
  const diffLabel =
    language === 'sv'
      ? method.difficulty === 'easy'
        ? 'Lätt'
        : method.difficulty === 'medium'
          ? 'Medel'
          : 'Pro'
      : method.difficulty === 'easy'
        ? 'Easy'
        : method.difficulty === 'medium'
          ? 'Medium'
          : 'Pro';

  const impactLabel =
    language === 'sv'
      ? method.impact === 'high'
        ? 'Hög effekt'
        : method.impact === 'medium'
          ? 'Medel effekt'
          : 'Låg effekt'
      : method.impact === 'high'
        ? 'High impact'
        : method.impact === 'medium'
          ? 'Medium impact'
          : 'Low impact';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="method-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#F7F7F4] shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs text-stone-500 truncate">
              #{method.number.toString().padStart(2, '0')} · {cat?.title[language]} ·{' '}
              {diffLabel} · {impactLabel} ·{' '}
              {language === 'sv' ? `Fas ${method.phase}` : `Phase ${method.phase}`}
            </p>
            <h2
              id="method-modal-title"
              className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-stone-900 truncate"
            >
              {method.title[language]}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Föregående metod"
              className="rounded-lg border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Nästa metod"
              className="rounded-lg border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Stäng instruktioner"
              className="rounded-lg border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Summary + Cost/Time strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-stone-200 bg-white p-4">
            <div className="md:col-span-2">
              <p className="text-sm text-stone-700 leading-relaxed">
                {method.summary[language]}
              </p>
            </div>
            <div className="flex flex-col justify-between gap-2.5 border-t md:border-t-0 md:border-l border-stone-100 pt-3 md:pt-0 md:pl-4 text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-stone-500 shrink-0">
                  {language === 'sv' ? 'Kostnad' : 'Est. Cost'}
                </span>
                <span className="font-mono-num font-semibold text-stone-900 text-right">
                  {formatCostRange(method.costMinSek, method.costMaxSek, currency)}{' '}
                  <span className="font-normal text-stone-500">({method.costUnit[language]})</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-stone-500 shrink-0">
                  {language === 'sv' ? 'Tidsåtgång' : 'Typical Time'}
                </span>
                <span className="font-mono-num font-medium text-stone-800 text-right">
                  {method.timeEstimate[language]}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-stone-500 shrink-0">
                  {language === 'sv' ? 'Hyresgästvänlig' : 'Renter-Safe'}
                </span>
                <span className="font-medium text-stone-800 text-right">
                  {method.renterFriendly
                    ? language === 'sv'
                      ? 'Ja (avtagbar)'
                      : 'Yes (reversible)'
                    : language === 'sv'
                      ? 'Permanent'
                      : 'Permanent fix'}
                </span>
              </div>
            </div>
          </div>

          {/* Technical SVG Diagram */}
          <DiyDiagram type={method.diagramType} caption={method.diagramCaption} />

          {/* Two-Column: Step-by-Step Instructions + Tools & Materials */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-xl border border-stone-200 bg-white p-5">
              <h3 className="font-display text-base font-bold text-stone-900">
                {language === 'sv'
                  ? 'Steg-för-steg DIY-instruktioner'
                  : 'Step-by-Step DIY Instructions'}
              </h3>
              <ol className="mt-4 space-y-3.5">
                {method.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-stone-800 leading-relaxed">
                    <span className="font-mono-num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-stone-100 text-xs font-semibold text-stone-900">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {/* Pro Tip */}
              <div className="mt-5 rounded-lg border border-stone-200 bg-[#F8FAFC] p-3.5">
                <p className="text-xs font-semibold text-[#134E4A]">
                  {language === 'sv' ? 'Viktigt proffstips' : 'Field Manual Pro Tip'}
                </p>
                <p className="mt-1 text-xs text-stone-700 leading-relaxed">
                  {method.proTip}
                </p>
              </div>

              {method.safetyNote && (
                <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold">Säkerhetsnotis: </span>
                    {method.safetyNote}
                  </div>
                </div>
              )}
            </div>

            {/* Tools, Materials & Resources */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <div className="flex items-center gap-2 text-stone-900">
                  <Wrench className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold">
                    {language === 'sv' ? 'Verktyg & Material' : 'Tools & Materials Needed'}
                  </h3>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-semibold text-stone-500">
                    {language === 'sv' ? 'Verktyg' : 'Tools'}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm text-stone-800">
                    {method.tools.map((tool, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-stone-400">•</span>
                        <span>{tool}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100">
                  <p className="text-xs font-semibold text-stone-500">
                    {language === 'sv' ? 'Material att köpa' : 'Materials'}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm text-stone-800">
                    {method.materials.map((mat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-stone-400">•</span>
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* External DIY Videos & Diagram Links */}
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-stone-900">
                    Videoguider & ritningslänkar
                  </h3>
                  <button
                    type="button"
                    onClick={() => onOpenSuggest(method.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#134E4A] px-2.5 py-1 text-[11px] font-semibold text-[#134E4A] hover:bg-[#134E4A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3 w-3" aria-hidden="true" />
                    <span>Föreslå video / tips</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {method.resources.map((res, idx) => (
                    <a
                      key={idx}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-lg border border-stone-200 p-3 hover:border-[#134E4A] hover:bg-stone-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[#134E4A] leading-snug">
                          {res.title}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-400 mt-0.5" aria-hidden="true" />
                      </div>
                      <p className="mt-1 text-[11px] text-stone-500">
                        {res.source} · {res.durationOrFormat}
                      </p>
                      <p className="mt-1 text-xs text-stone-600 leading-snug">
                        {res.description}
                      </p>
                    </a>
                  ))}
                </div>

                {/* Community approved & personal saved links/notes for this method */}
                {userSuggestions.filter((s) => s.methodId === method.id).length > 0 && (
                  <div className="mt-4 pt-3 border-t border-stone-100 space-y-2">
                    <p className="text-xs font-semibold text-stone-700">
                      Tips & länkar från besökare
                    </p>
                    {userSuggestions
                      .filter((s) => s.methodId === method.id)
                      .map((item) => {
                        const isApproved = item.status === 'approved';
                        const statusLabel = isApproved
                          ? 'Publicerad'
                          : item.syncedToServer
                            ? 'Inväntar granskning'
                            : 'Sparat lokalt';

                        return (
                          <div
                            key={item.id}
                            className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-stone-900">
                                {item.title || getSuggestionKindLabel(item.kind)}
                              </span>
                              {!isApproved && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteSuggestion(item.id)}
                                  aria-label={`Ta bort förslag ${item.title || item.note.slice(0, 20)}`}
                                  className="text-stone-400 hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-[#134E4A] font-medium hover:underline break-all"
                              >
                                <span>{item.url}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                              </a>
                            )}
                            <p className="mt-1 text-stone-700 leading-snug">{item.note}</p>
                            <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
                              <span>
                                {item.author ? `Av ${item.author}` : item.createdAt} ·{' '}
                                <span className={isApproved ? 'font-semibold text-[#134E4A]' : ''}>
                                  {statusLabel}
                                </span>
                              </span>
                              {!isApproved && (
                                <a
                                  href={buildGitHubIssueUrl(item, allMethods, GITHUB_REPO_URL)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-[#134E4A] hover:underline"
                                >
                                  Skicka via GitHub →
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            {language === 'sv' ? 'Stäng' : 'Close Guide'}
          </button>

          <button
            type="button"
            onClick={() => onTogglePlan(method.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              inPlan
                ? 'bg-stone-900 text-white hover:bg-stone-800'
                : 'bg-[#134E4A] text-white hover:bg-[#0F3F3C]'
            }`}
          >
            {inPlan ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'sv' ? 'Sparad i Min Plan (klicka för att ta bort)' : 'Saved in My DIY Plan'}
                </span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'sv' ? 'Lägg till i Min DIY-plan' : 'Add to My DIY Plan'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
