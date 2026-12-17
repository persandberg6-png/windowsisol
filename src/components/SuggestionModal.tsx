import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageSquarePlus, X } from 'lucide-react';
import type { WindowMethod } from '../types/windowGuide';
import {
  buildGitHubIssueUrl,
  CommunitySuggestion,
  formatSuggestionText,
  GITHUB_REPO_URL,
  SuggestionDraft,
  SuggestionKind,
  validateSuggestionDraft,
} from '../utils/suggestions';

interface SuggestionModalProps {
  isOpen: boolean;
  initialMethodId: string;
  allMethods: WindowMethod[];
  onClose: () => void;
  onSubmitSuggestion: (draft: SuggestionDraft) => Promise<CommunitySuggestion>;
}

const KIND_OPTIONS: { id: SuggestionKind; label: string }[] = [
  { id: 'video', label: 'Videolänk / ritning' },
  { id: 'tip', label: 'Förbättringstips' },
  { id: 'correction', label: 'Rättelse / pris' },
];

export const SuggestionModal: React.FC<SuggestionModalProps> = ({
  isOpen,
  initialMethodId,
  allMethods,
  onClose,
  onSubmitSuggestion,
}) => {
  const [kind, setKind] = useState<SuggestionKind>('video');
  const [methodId, setMethodId] = useState<string>(initialMethodId || 'general');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [author, setAuthor] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'url' | 'note' | 'title', string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [savedItem, setSavedItem] = useState<CommunitySuggestion | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMethodId(initialMethodId || 'general');
      setSavedItem(null);
      setErrors({});
      setCopied(false);
      setSubmitting(false);
    }
  }, [isOpen, initialMethodId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const draft: SuggestionDraft = {
      methodId,
      kind,
      title,
      url,
      note,
      author,
    };
    const check = validateSuggestionDraft(draft);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const created = await onSubmitSuggestion({
        ...draft,
        title: title.trim(),
        url: check.normalizedUrl,
        note: note.trim(),
        author: author.trim(),
      });
      setSavedItem(created);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!savedItem) return;
    const formatted = formatSuggestionText(savedItem, allMethods);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleResetForAnother = () => {
    setTitle('');
    setUrl('');
    setNote('');
    setErrors({});
    setSavedItem(null);
    setCopied(false);
  };

  const githubUrl = savedItem ? buildGitHubIssueUrl(savedItem, allMethods, GITHUB_REPO_URL) : '';

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-stone-950/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggest-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#F7F7F4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquarePlus className="h-5 w-5 text-[#134E4A] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="suggest-modal-title"
                className="font-display text-lg font-bold text-stone-900 truncate"
              >
                Föreslå förbättring eller videolänk
              </h2>
              <p className="text-xs text-stone-500 truncate">
                Registreras direkt på webbplatsen — inget GitHub-konto behövs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng förslagsformulär"
            className="rounded-lg border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {savedItem ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#134E4A] text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-stone-900">
                    {savedItem.syncedToServer
                      ? 'Ditt förslag är registrerat i databasen!'
                      : 'Ditt förslag är sparat lokalt i webbläsaren'}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                    {savedItem.syncedToServer
                      ? 'Tipset har skickats in för granskning utan krav på inloggning. Det syns redan nu i din webbläsare och visas för alla besökare så snart administratören har godkänt det.'
                      : 'Databasen på servern är inte kopplad ännu, så förslaget sparades lokalt i din webbläsare. Du kan även skicka det till GitHub eller kopiera texten nedan.'}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-700 space-y-1">
                {savedItem.title && (
                  <p className="font-semibold text-stone-900">{savedItem.title}</p>
                )}
                {savedItem.url && (
                  <p className="font-mono-num text-[#134E4A] break-all">{savedItem.url}</p>
                )}
                <p className="leading-relaxed">{savedItem.note}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {savedItem.syncedToServer ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#134E4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F3F3C] transition-colors cursor-pointer"
                  >
                    Klar
                  </button>
                ) : (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#134E4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F3F3C] transition-colors whitespace-nowrap"
                  >
                    <span>Skicka förslaget till GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copied ? 'Kopierat!' : 'Kopiera text'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs">
                <button
                  type="button"
                  onClick={handleResetForAnother}
                  className="font-semibold text-[#134E4A] hover:underline cursor-pointer"
                >
                  Lägg till ett förslag till
                </button>
                {savedItem.syncedToServer ? (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-stone-600 hover:text-[#134E4A] hover:underline"
                  >
                    <span>Skicka även via GitHub</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-stone-600 hover:text-stone-900 font-medium cursor-pointer"
                  >
                    Klar
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Type selector */}
              <div>
                <span className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Typ av förslag
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-stone-200/70 p-1">
                  {KIND_OPTIONS.map((opt) => {
                    const active = kind === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setKind(opt.id);
                          setErrors({});
                        }}
                        className={`rounded-md px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-stone-900 shadow-xs'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target method select */}
              <div>
                <label
                  htmlFor="suggest-method"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Vilken metod gäller förslaget?
                </label>
                <select
                  id="suggest-method"
                  value={methodId}
                  onChange={(e) => setMethodId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#134E4A] focus:outline-none"
                >
                  <option value="general">Hela guiden (allmänt förslag)</option>
                  {allMethods.map((m) => (
                    <option key={m.id} value={m.id}>
                      #{m.number.toString().padStart(2, '0')} · {m.title.sv}
                    </option>
                  ))}
                </select>
              </div>

              {/* Short Title */}
              <div>
                <label
                  htmlFor="suggest-title"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Kort rubrik (valfritt)
                </label>
                <input
                  id="suggest-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="T.ex. Bra svensk film om hur man byter tätningslist"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium text-red-700">{errors.title}</p>
                )}
              </div>

              {/* URL */}
              <div>
                <label
                  htmlFor="suggest-url"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  {kind === 'video'
                    ? 'Länk till video eller ritning (obligatorisk)'
                    : 'Webblänk som stöd (valfritt)'}
                </label>
                <input
                  id="suggest-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
                />
                {errors.url && (
                  <p className="mt-1 text-xs font-medium text-red-700">{errors.url}</p>
                )}
              </div>

              {/* Tip / Explanation */}
              <div>
                <label
                  htmlFor="suggest-note"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Ditt tips eller motivering (obligatoriskt)
                </label>
                <textarea
                  id="suggest-note"
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Beskriv vad som fungerar bra i verkligheten, ett bättre verktyg eller varför den här videon hjälper..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
                />
                {errors.note && (
                  <p className="mt-1 text-xs font-medium text-red-700">{errors.note}</p>
                )}
              </div>

              {/* Author */}
              <div>
                <label
                  htmlFor="suggest-author"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  Ditt namn eller signatur (valfritt)
                </label>
                <input
                  id="suggest-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="T.ex. Erik i Uppsala"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#134E4A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F3C] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Skickar förslag...' : 'Skicka in förslag'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
