import React, { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, Lock, LogOut, ShieldCheck, Trash2, X } from 'lucide-react';
import type { WindowMethod } from '../types/windowGuide';
import {
  CommunitySuggestion,
  getSuggestionKindLabel,
  normalizeSafeHttpUrl,
  resolveMethodLabel,
} from '../utils/suggestions';

interface AdminReviewModalProps {
  isOpen: boolean;
  allMethods: WindowMethod[];
  adminToken: string;
  onSetAdminToken: (token: string) => void;
  onClose: () => void;
  onApprovedChanged: () => void;
}

interface AdminStatusResponse {
  dbConfigured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  bootstrapAvailable: boolean;
  authenticated: boolean;
}

export const AdminReviewModal: React.FC<AdminReviewModalProps> = ({
  isOpen,
  allMethods,
  adminToken,
  onSetAdminToken,
  onClose,
  onApprovedChanged,
}) => {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [items, setItems] = useState<CommunitySuggestion[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [actionError, setActionError] = useState('');
  const [filterTab, setFilterTab] = useState<'pending' | 'approved' | 'all'>('pending');

  const fetchStatusAndItems = useCallback(async () => {
    setLoadingStatus(true);
    setActionError('');
    try {
      const headers: Record<string, string> = {};
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const res = await fetch('/api/admin', { headers });
      if (!res.ok) {
        setStatus({
          dbConfigured: false,
          mode: 'unclaimed',
          bootstrapAvailable: false,
          authenticated: false,
        });
        return;
      }
      const data = (await res.json()) as AdminStatusResponse;
      setStatus(data);

      if (data.authenticated && adminToken) {
        setLoadingItems(true);
        const listRes = await fetch('/api/suggestions?scope=all', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (listRes.ok) {
          const listJson = (await listRes.json()) as { suggestions?: CommunitySuggestion[] };
          setItems(Array.isArray(listJson.suggestions) ? listJson.suggestions : []);
        } else if (listRes.status === 401) {
          onSetAdminToken('');
        }
      }
    } catch {
      setStatus({
        dbConfigured: false,
        mode: 'unclaimed',
        bootstrapAvailable: false,
        authenticated: false,
      });
    } finally {
      setLoadingStatus(false);
      setLoadingItems(false);
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    if (!isOpen) return;
    fetchStatusAndItems();
  }, [isOpen, fetchStatusAndItems]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password.trim()) {
      setAuthError('Ange ett lösenord.');
      return;
    }

    const action = status?.bootstrapAvailable ? 'claim' : 'login';
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, password: password.trim() }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Kunde inte logga in.');
        return;
      }
      setPassword('');
      onSetAdminToken(json.token);
    } catch {
      setAuthError('Nätverksfel vid inloggning.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleUpdateStatus = async (id: string, nextStatus: 'approved' | 'pending') => {
    setActionError('');
    try {
      const res = await fetch('/api/suggestions', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setActionError(json.error || 'Kunde inte uppdatera status.');
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
      onApprovedChanged();
    } catch {
      setActionError('Kunde inte nå servern.');
    }
  };

  const handleDeleteServer = async (id: string) => {
    setActionError('');
    try {
      const res = await fetch(`/api/suggestions?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setActionError(json.error || 'Kunde inte ta bort förslaget.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      onApprovedChanged();
    } catch {
      setActionError('Kunde inte nå servern.');
    }
  };

  const pendingCount = items.filter((i) => i.status !== 'approved').length;
  const approvedCount = items.filter((i) => i.status === 'approved').length;
  const filteredItems = items.filter((i) => {
    if (filterTab === 'pending') return i.status !== 'approved';
    if (filterTab === 'approved') return i.status === 'approved';
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-stone-950/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#F7F7F4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="h-5 w-5 text-[#134E4A] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="admin-modal-title"
                className="font-display text-lg font-bold text-stone-900 truncate"
              >
                Granska inskickade tips & videolänkar
              </h2>
              <p className="text-xs text-stone-500 truncate">
                Godkänn besökares tips i Cloudflare D1 så visas de för alla
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {status?.authenticated && (
              <button
                type="button"
                onClick={() => {
                  onSetAdminToken('');
                  setItems([]);
                }}
                aria-label="Logga ut"
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logga ut</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Stäng granskning"
              className="rounded-lg border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {loadingStatus && !status ? (
            <p className="text-sm text-stone-600">Kontrollerar databasstatus...</p>
          ) : !status?.dbConfigured ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-2 text-sm text-stone-700">
              <h3 className="font-display text-base font-bold text-stone-900">
                Cloudflare D1-databasen är inte kopplad ännu
              </h3>
              <p className="text-xs leading-relaxed text-stone-600">
                För att samla in tips från besökare utan GitHub-konto skapar du en gratis
                D1-databas i Cloudflare och binder den som <code className="font-mono-num">DB</code>{' '}
                under Cloudflare Pages → Settings → Bindings.
              </p>
            </div>
          ) : !status.authenticated ? (
            <form
              onSubmit={handleAuthSubmit}
              className="rounded-xl border border-stone-200 bg-white p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-[#134E4A]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-stone-900">
                    {status.bootstrapAvailable
                      ? 'Skapa administratörslösenord (första gången)'
                      : 'Logga in som administratör'}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                    {status.bootstrapAvailable
                      ? 'Inget lösenord är inställt ännu. Välj ett lösenord (minst 8 tecken) för att låsa och hantera granskningskön, eller sätt ADMIN_SECRET i Cloudflare Pages.'
                      : 'Ange ditt administratörslösenord för att se väntande tips och publicera dem i guiden.'}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-stone-700 mb-1.5"
                >
                  {status.bootstrapAvailable ? 'Nytt administratörslösenord' : 'Lösenord'}
                </label>
                <input
                  id="admin-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={status.bootstrapAvailable ? 'Minst 8 tecken...' : 'Ange lösenord...'}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#134E4A] focus:outline-none"
                />
                {authError && (
                  <p className="mt-1.5 text-xs font-medium text-red-700">{authError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="rounded-lg bg-[#134E4A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F3C] disabled:opacity-60 cursor-pointer"
                >
                  {submittingAuth
                    ? 'Verifierar...'
                    : status.bootstrapAvailable
                      ? 'Spara lösenord & öppna kö'
                      : 'Logga in'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg bg-stone-200/70 p-1">
                  <button
                    type="button"
                    onClick={() => setFilterTab('pending')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      filterTab === 'pending'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Väntar ({pendingCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterTab('approved')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      filterTab === 'approved'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Publicerade ({approvedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterTab('all')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      filterTab === 'all'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Alla ({items.length})
                  </button>
                </div>
              </div>

              {actionError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {actionError}
                </p>
              )}

              {loadingItems ? (
                <p className="text-sm text-stone-600">Hämtar förslag...</p>
              ) : filteredItems.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
                  {filterTab === 'pending'
                    ? 'Inga väntande tips att granska just nu.'
                    : 'Inga registrerade tips i denna vy ännu.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItems.map((item) => {
                    const safeUrl = item.url ? normalizeSafeHttpUrl(item.url) : '';
                    const isApproved = item.status === 'approved';
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-medium text-stone-500">
                            {getSuggestionKindLabel(item.kind)} ·{' '}
                            {resolveMethodLabel(item.methodId, allMethods)} ·{' '}
                            <span
                              className={
                                isApproved ? 'text-[#134E4A] font-semibold' : 'text-amber-800 font-semibold'
                              }
                            >
                              {isApproved ? 'Publicerad' : 'Väntar på granskning'}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteServer(item.id)}
                            aria-label={`Ta bort ${item.title || item.id}`}
                            className="text-stone-400 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        {item.title && (
                          <h4 className="text-sm font-semibold text-stone-900">{item.title}</h4>
                        )}

                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#134E4A] hover:underline break-all"
                          >
                            <span>{safeUrl}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        <p className="text-xs text-stone-700 leading-relaxed">{item.note}</p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                          <span>
                            {item.author ? `Av ${item.author}` : 'Anonym besökare'} · {item.createdAt}
                          </span>
                          {isApproved ? (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(item.id, 'pending')}
                              className="rounded-md border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                            >
                              Dölj från publika guiden
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(item.id, 'approved')}
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#134E4A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0F3F3C] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Godkänn & publicera</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
