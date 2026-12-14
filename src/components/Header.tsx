import React from 'react';
import { Language } from '../types/windowGuide';

interface HeaderProps {
  language: Language;
  planCount: number;
  onOpenPlan: () => void;
}

export const Header: React.FC<HeaderProps> = ({ language, planCount, onOpenPlan }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#F7F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-800"
        >
          DraftProof
        </a>

        <nav
          aria-label={language === 'sv' ? 'Huvudnavigering' : 'Primary navigation'}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <a
            href="#diagnostic"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'sv' ? 'Välj åtgärd' : 'Diagnostic'}
          </a>
          <a
            href="#methods"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'sv' ? 'Alla 55 metoder' : 'All 55 Methods'}
          </a>
          <a
            href="#phase-plan"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'sv' ? 'Prioritetsplan' : 'Phase Plan'}
          </a>
          <a
            href="#resources"
            className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'sv' ? 'Ritningar & Video' : 'Diagrams & Videos'}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenPlan}
            className="rounded-lg bg-[#134E4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134E4A] cursor-pointer"
          >
            {language === 'sv' ? `Min plan (${planCount})` : `My DIY Plan (${planCount})`}
          </button>
        </div>
      </div>
    </header>
  );
};
