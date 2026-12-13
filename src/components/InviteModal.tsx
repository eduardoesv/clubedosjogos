import { Check, Copy, Link2, RefreshCw, Share2, X } from 'lucide-react';
import { useState } from 'react';
import { buildInviteUrl, generateInviteCode } from '../services/clubs';
import type { ClubDocument } from '../types';
import { getClubTheme } from '../utils/clubThemes';

interface InviteModalProps {
  club: ClubDocument;
  isAdmin: boolean;
  onRegenerateCode: (newCode: string) => Promise<void>;
  onClose: () => void;
}

export function InviteModal({
  club,
  isAdmin,
  onRegenerateCode,
  onClose,
}: InviteModalProps) {
  const theme = getClubTheme(club.theme);
  const [copiedField, setCopiedField] = useState<'link' | 'code' | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const inviteUrl = buildInviteUrl(club.inviteCode);

  const copyText = async (text: string, field: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleRegenerate = async () => {
    if (!isAdmin || regenerating) return;
    const confirmed = window.confirm(
      'Gerar um novo código de convite? O link antigo deixará de funcionar.'
    );
    if (!confirmed) return;

    setRegenerating(true);
    try {
      await onRegenerateCode(generateInviteCode());
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        className={`w-full max-w-md rounded-2xl border ${theme.modalBorder} bg-[#10182b] p-6 shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${theme.iconBox}`}
            >
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Convidar Amigos</h2>
              <p className="text-xs text-slate-400">
                Envie o link ou o código para entrar em{' '}
                <strong className="text-slate-200">{club.name}</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Código curto */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Código de Convite
            </label>
            <div className="flex items-center gap-2">
              <div
                className={`font-mono-code flex-1 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-center text-xl font-extrabold tracking-[0.25em] ${theme.accentText}`}
              >
                {club.inviteCode}
              </div>
              <button
                type="button"
                onClick={() => copyText(club.inviteCode, 'code')}
                className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-white transition hover:bg-slate-700"
              >
                {copiedField === 'code' ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Link direto */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Link2 className="h-3.5 w-3.5" />
              Link Direto
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="font-mono-code flex-1 truncate rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-xs text-slate-300 outline-none"
              />
              <button
                type="button"
                onClick={() => copyText(inviteUrl, 'link')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${theme.accentButton}`}
              >
                {copiedField === 'link' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copiar link
                  </>
                )}
              </button>
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-3">
              <span className="text-[11px] text-slate-400">
                Precisa invalidar o convite atual?
              </span>
              <button
                type="button"
                disabled={regenerating}
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`}
                />
                Gerar novo código
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
