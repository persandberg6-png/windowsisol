import React from 'react';
import { ExternalLink, FileText, MessageSquarePlus, PlayCircle, Ruler, Trash2 } from 'lucide-react';
import { CURATED_RESOURCE_HUB } from '../data/categoriesAndPlans';
import { CategoryId, Language, WindowMethod } from '../types/windowGuide';
import {
  buildGitHubIssueUrl,
  CommunitySuggestion,
  getSuggestionKindLabel,
  GITHUB_REPO_URL,
  resolveMethodLabel,
} from '../utils/suggestions';
import { WindowAnatomyExplorer } from './DiyDiagram';

interface ResourceLibraryProps {
  language: Language;
  allMethods: WindowMethod[];
  userSuggestions: CommunitySuggestion[];
  onJumpToCategory: (cat: CategoryId) => void;
  onOpenSuggest: (methodId?: string) => void;
  onOpenAdmin: () => void;
  onDeleteSuggestion: (id: string) => void;
}

export const ResourceLibrary: React.FC<ResourceLibraryProps> = ({
  language,
  allMethods,
  userSuggestions,
  onJumpToCategory,
  onOpenSuggest,
  onOpenAdmin,
  onDeleteSuggestion,
}) => {
  return (
    <section
      id="resources"
      className="scroll-mt-20 mx-auto max-w-[1200px] px-4 py-12 sm:px-6 border-t border-stone-200"
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-stone-900">
            {language === 'sv'
              ? 'Ritningar, tvärsnitt & externa DIY-videor'
              : 'Interactive Window Diagrams & External DIY Video Library'}
          </h2>
          <p className="mt-1 text-sm text-stone-600 max-w-2xl">
            {language === 'sv'
              ? 'Utforska var värme läcker runt ett fönster och öppna verifierade guider, ritningar och steg-för-steg-videor.'
              : 'Inspect every leak path on a standard window cross-section, then browse curated cutaway schematics and DIY video walkthroughs.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSuggest('general')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#134E4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>Föreslå video eller tips</span>
          </button>

          <a
            href="/assets/aistudio/DIY_Fonsterisolering_Guide_4c55d8ce.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
            <span>Ladda ner original-PDF (11 sidor)</span>
          </a>
        </div>
      </div>

      {/* Interactive Window Anatomy Explorer */}
      <WindowAnatomyExplorer language={language} onJumpToCategory={onJumpToCategory} />

      {/* Categorized Curated External Resources */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CURATED_RESOURCE_HUB.map((group) => (
          <div
            key={group.category}
            className="rounded-xl border border-stone-200 bg-white p-5 flex flex-col"
          >
            <h3 className="font-display text-base font-bold text-stone-900 pb-3 border-b border-stone-100">
              {group.category}
            </h3>
            <ul className="mt-3 space-y-3">
              {group.links.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-lg border border-stone-200 p-3.5 hover:border-[#134E4A] hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-start gap-2 text-xs font-semibold text-stone-900 group-hover:text-[#134E4A] leading-snug">
                        {link.kind === 'video' ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-[#134E4A] mt-0.5" aria-hidden="true" />
                        ) : (
                          <Ruler className="h-4 w-4 shrink-0 text-[#134E4A] mt-0.5" aria-hidden="true" />
                        )}
                        <span>{link.title}</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-stone-400 group-hover:text-[#134E4A] mt-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-mono-num text-stone-500">
                      {link.source} · {link.durationOrFormat}
                    </p>
                    <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                      {link.description}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Community Contributions & Saved Tips Hub */}
      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-stone-900">
              Saknar du en bra instruktionsvideo eller har du ett eget DIY-knep?
            </h3>
            <p className="mt-1 text-sm text-stone-600 max-w-2xl">
              Hjälp andra användare genom att föreslå bättre svenska videoguider, smartare verktyg
              eller uppdaterade butikspriser. Tips registreras direkt i guidens databas — inget
              GitHub-konto behövs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenSuggest('general')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#134E4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F3F3C] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>Lämna tips eller videolänk</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 whitespace-nowrap cursor-pointer"
            >
              <span>Granska tips</span>
            </button>
          </div>
        </div>

        {userSuggestions.length > 0 && (
          <div className="mt-5 pt-5 border-t border-stone-200">
            <p className="text-xs font-semibold text-stone-700 mb-3">
              Tips & videolänkar från besökare ({userSuggestions.length})
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {userSuggestions.map((item) => {
                const isApproved = item.status === 'approved';
                const statusText = isApproved
                  ? 'Publicerat i guiden'
                  : item.syncedToServer
                    ? 'Registrerat · inväntar granskning'
                    : 'Sparat lokalt';

                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-stone-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-medium text-stone-500">
                          {getSuggestionKindLabel(item.kind)} · {resolveMethodLabel(item.methodId, allMethods)}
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
                      {item.title && (
                        <h4 className="mt-1 text-sm font-semibold text-stone-900">{item.title}</h4>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#134E4A] hover:underline break-all"
                        >
                          <span>{item.url}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                      <p className="mt-1.5 text-xs text-stone-700 leading-relaxed">{item.note}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200/70 text-[11px] text-stone-500">
                      <span>
                        {item.author ? `Av ${item.author}` : item.createdAt} ·{' '}
                        <span className={isApproved ? 'font-semibold text-[#134E4A]' : 'text-stone-600'}>
                          {statusText}
                        </span>
                      </span>
                      {!isApproved && (
                        <a
                          href={buildGitHubIssueUrl(item, allMethods, GITHUB_REPO_URL)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#134E4A] hover:underline"
                        >
                          <span>Skicka via GitHub</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
