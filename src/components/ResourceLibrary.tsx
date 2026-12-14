import React from 'react';
import { ExternalLink, FileText, PlayCircle, Ruler } from 'lucide-react';
import { CURATED_RESOURCE_HUB } from '../data/categoriesAndPlans';
import { CategoryId, Language } from '../types/windowGuide';
import { WindowAnatomyExplorer } from './DiyDiagram';

interface ResourceLibraryProps {
  language: Language;
  onJumpToCategory: (cat: CategoryId) => void;
}

export const ResourceLibrary: React.FC<ResourceLibraryProps> = ({
  language,
  onJumpToCategory,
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

        <a
          href="/assets/aistudio/DIY_Fonsterisolering_Guide_4c55d8ce.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 whitespace-nowrap shrink-0"
        >
          <FileText className="h-4 w-4 text-[#134E4A]" aria-hidden="true" />
          <span>
            {language === 'sv'
              ? 'Ladda ner original-PDF (11 sidor)'
              : 'Download Original 11-Page PDF Guide'}
          </span>
        </a>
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
    </section>
  );
};
