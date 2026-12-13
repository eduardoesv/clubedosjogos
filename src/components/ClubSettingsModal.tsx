import {
  AlertTriangle,
  Crown,
  Download,
  Save,
  Settings,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type {
  ClubDocument,
  ClubIconId,
  ClubThemeId,
  DrawFrequencyType,
  WeightStep,
} from '../types';
import { CLUB_ICONS } from '../utils/clubIcons';
import { ThemePicker } from '../utils/clubThemes';
import { normalizeActiveGameIds } from '../utils/raffle';

interface ClubSettingsModalProps {
  club: ClubDocument;
  currentUserId: string;
  onSaveClub: (updated: ClubDocument) => Promise<void>;
  onDeleteClub: () => Promise<void>;
  onClose: () => void;
}

export function ClubSettingsModal({
  club,
  currentUserId,
  onSaveClub,
  onDeleteClub,
  onClose,
}: ClubSettingsModalProps) {
  const [name, setName] = useState(club.name);
  const [icon, setIcon] = useState<ClubIconId>(club.icon);
  const [theme, setTheme] = useState<ClubThemeId>(club.theme ?? 'violet');
  const [frequency, setFrequency] = useState<DrawFrequencyType>(
    club.settings.schedule.frequency
  );
  const [customIntervalDays, setCustomIntervalDays] = useState(
    String(club.settings.schedule.customIntervalDays ?? 15)
  );
  const [durationDays, setDurationDays] = useState(
    String(club.settings.schedule.durationDays)
  );
  const [simultaneousGames, setSimultaneousGames] = useState<1 | 2 | 3>(
    club.settings.schedule.simultaneousGames
  );
  const [weightStep, setWeightStep] = useState<WeightStep>(
    club.settings.weightStep
  );
  const [adminIds, setAdminIds] = useState<string[]>(club.adminIds);

  const [saving, setSaving] = useState(false);
  const [importError, setImportError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearConfirmText, setClearConfirmText] = useState('');
  const [clearing, setClearing] = useState(false);
  const [showDeleteClubConfirm, setShowDeleteClubConfirm] = useState(false);
  const [deleteClubText, setDeleteClubText] = useState('');
  const [deletingClub, setDeletingClub] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const membersList = club.memberIds
    .map((uid) => club.members[uid])
    .filter(Boolean);

  const canConfirmClear = clearConfirmText.trim().toLowerCase() === 'excluir';
  const canConfirmDeleteClub =
    deleteClubText.trim().toLowerCase() === 'excluir clube';

  const toggleAdmin = (uid: string) => {
    const isCurrentlyAdmin = adminIds.includes(uid);
    if (isCurrentlyAdmin) {
      if (adminIds.length <= 1) return; // sempre manter ao menos 1 admin
      setAdminIds((prev) => prev.filter((id) => id !== uid));
    } else {
      setAdminIds((prev) => [...prev, uid]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;

    const parsedDuration = Math.max(
      1,
      Math.min(365, Number(durationDays) || 30)
    );
    const parsedCustom = Math.max(
      1,
      Math.min(365, Number(customIntervalDays) || 15)
    );

    setSaving(true);
    try {
      await onSaveClub({
        ...club,
        name: name.trim(),
        icon,
        theme,
        adminIds,
        activeGameIds: normalizeActiveGameIds(
          club.activeGameIds,
          simultaneousGames
        ),
        settings: {
          weightStep,
          schedule: {
            frequency,
            ...(frequency === 'custom_days'
              ? { customIntervalDays: parsedCustom }
              : {}),
            durationDays: parsedDuration,
            simultaneousGames,
          },
        },
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(club, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clube-${club.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ClubDocument>;
      if (!Array.isArray(parsed.slots) || !Array.isArray(parsed.history)) {
        throw new Error('Formato inválido');
      }
      await onSaveClub({
        ...club,
        slots: parsed.slots,
        history: parsed.history,
        activeGameIds: normalizeActiveGameIds(
          parsed.activeGameIds,
          club.settings.schedule.simultaneousGames
        ),
      });
      onClose();
    } catch {
      setImportError('Arquivo JSON inválido para restauração.');
    }
  };

  const handleClearData = async () => {
    if (!canConfirmClear || clearing) return;
    setClearing(true);
    try {
      await onSaveClub({
        ...club,
        slots: [],
        history: [],
        activeGameIds: normalizeActiveGameIds(
          [],
          club.settings.schedule.simultaneousGames
        ),
      });
      onClose();
    } finally {
      setClearing(false);
    }
  };

  const handleDeleteClub = async () => {
    if (!canConfirmDeleteClub || deletingClub) return;
    setDeletingClub(true);
    try {
      await onDeleteClub();
      onClose();
    } finally {
      setDeletingClub(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-violet-500/30 bg-[#10182b] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Configurações do Clube
              </h2>
              <p className="text-xs text-slate-400">
                Gerencie periodicidade, vigência, pesos, ícone e administradores.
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Nome */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Nome do Clube
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white outline-none transition focus:border-violet-400"
              required
            />
          </div>

          {/* Ícone */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Ícone do Clube
            </label>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {CLUB_ICONS.map(({ id, label, Icon, gradient }) => {
                const selected = icon === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIcon(id)}
                    title={label}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 transition ${
                      selected
                        ? 'border-violet-400 bg-violet-500/20 ring-1 ring-violet-400/50'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="max-w-full truncate text-[9px] text-slate-300">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Esquema de Cores */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Esquema de Cores do Clube
            </label>
            <ThemePicker value={theme} onChange={setTheme} />
          </div>

          {/* Periodicidade & Vigência */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Periodicidade dos Sorteios
              </label>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as DrawFrequencyType)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400"
              >
                <option value="biweekly_15_30">Todo dia 15 e 30</option>
                <option value="monthly">Mensal (todo dia 1º)</option>
                <option value="weekly">Semanal (a cada 7 dias)</option>
                <option value="custom_days">Personalizado (a cada X dias)</option>
              </select>
              {frequency === 'custom_days' && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-400">A cada</span>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={customIntervalDays}
                    onChange={(e) => setCustomIntervalDays(e.target.value)}
                    className="font-mono-code w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-violet-400"
                  />
                  <span className="text-xs text-slate-400">dias</span>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Vigência dos Jogos (dias)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="font-mono-code w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400"
              />
            </div>
          </div>

          {/* Jogos Simultâneos & Incremento de Peso */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Jogos Simultâneos
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSimultaneousGames(n)}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      simultaneousGames === n
                        ? 'border-violet-400 bg-violet-500/20 text-white'
                        : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {n} {n === 1 ? 'jogo' : 'jogos'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Incremento de Peso
              </label>
              <div className="grid grid-cols-2 gap-2">
                {([0.5, 1] as WeightStep[]).map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setWeightStep(step)}
                    className={`font-mono-code rounded-xl border py-2 text-xs font-bold transition ${
                      weightStep === step
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    +{step === 0.5 ? '0,5' : '1'} / rodada
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Membros e Administradores */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Users className="h-4 w-4 text-violet-400" />
              Membros & Administradores ({membersList.length})
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Administradores podem editar participantes, realizar sorteios, alterar configurações e promover outros admins.
            </p>

            <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
              {membersList.map((member) => {
                const isMemberAdmin = adminIds.includes(member.uid);
                const isOnlyAdmin = isMemberAdmin && adminIds.length <= 1;
                const isSelf = member.uid === currentUserId;

                return (
                  <div
                    key={member.uid}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {member.photoURL ? (
                        <img
                          src={member.photoURL}
                          alt={member.displayName}
                          className="h-8 w-8 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/25 text-xs font-bold text-violet-200">
                          {member.displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-bold text-white">
                            {member.displayName}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] text-slate-400">
                              (você)
                            </span>
                          )}
                          {isMemberAdmin && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                              <Crown className="h-2.5 w-2.5" />
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {member.email}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOnlyAdmin}
                      onClick={() => toggleAdmin(member.uid)}
                      title={
                        isOnlyAdmin
                          ? 'O clube precisa ter pelo menos 1 administrador'
                          : isMemberAdmin
                            ? 'Remover permissão de admin'
                            : 'Tornar administrador'
                      }
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        isMemberAdmin
                          ? 'border-slate-700 bg-slate-800 text-slate-300 hover:border-rose-500/40 hover:text-rose-300'
                          : 'border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
                      }`}
                    >
                      {isMemberAdmin ? (
                        <>
                          <ShieldOff className="h-3 w-3" />
                          Remover Admin
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="h-3 w-3" />
                          Tornar Admin
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Backup JSON */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Backup dos Dados do Clube
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Upload className="h-3.5 w-3.5" />
                Restaurar JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            {importError && (
              <p className="mt-2 text-xs text-rose-400">{importError}</p>
            )}
          </div>

          {/* Zona de Perigo: Limpar Dados + Excluir Clube */}
          <div className="space-y-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Zona de Perigo
              </div>
              <div className="flex flex-wrap gap-2">
                {!showClearConfirm && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteClubConfirm(false);
                      setShowClearConfirm(true);
                      setClearConfirmText('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Limpar Jogos & Histórico
                  </button>
                )}
                {!showDeleteClubConfirm && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowClearConfirm(false);
                      setShowDeleteClubConfirm(true);
                      setDeleteClubText('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-600/50 bg-rose-950/70 px-3 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-900/70"
                  >
                    Excluir Clube
                  </button>
                )}
              </div>
            </div>

            {showClearConfirm && (
              <div className="space-y-2.5 border-t border-rose-500/20 pt-3">
                <p className="text-xs text-rose-200/90">
                  Apaga <strong>todos os jogos da lista e o histórico</strong>{' '}
                  (mantendo membros e configurações). Digite{' '}
                  <code className="font-mono-code rounded bg-rose-950/80 px-1.5 py-0.5 font-bold text-rose-200">
                    excluir
                  </code>{' '}
                  para confirmar:
                </p>
                <input
                  type="text"
                  value={clearConfirmText}
                  onChange={(e) => setClearConfirmText(e.target.value)}
                  placeholder="Digite excluir para confirmar"
                  className="font-mono-code w-full rounded-lg border border-rose-500/40 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-rose-400"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(false)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={!canConfirmClear || clearing}
                    onClick={handleClearData}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {clearing ? 'Limpando...' : 'Confirmar Exclusão'}
                  </button>
                </div>
              </div>
            )}

            {showDeleteClubConfirm && (
              <div className="space-y-2.5 border-t border-rose-500/20 pt-3">
                <p className="text-xs text-rose-200/90">
                  Isso vai <strong>excluir permanentemente o clube &ldquo;{club.name}&rdquo;</strong>{' '}
                  para todos os membros. Digite{' '}
                  <code className="font-mono-code rounded bg-rose-950/80 px-1.5 py-0.5 font-bold text-rose-200">
                    excluir clube
                  </code>{' '}
                  para confirmar:
                </p>
                <input
                  type="text"
                  value={deleteClubText}
                  onChange={(e) => setDeleteClubText(e.target.value)}
                  placeholder="Digite excluir clube"
                  className="font-mono-code w-full rounded-lg border border-rose-500/40 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-rose-400"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDeleteClubConfirm(false)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={!canConfirmDeleteClub || deletingClub}
                    onClick={handleDeleteClub}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {deletingClub ? 'Excluindo...' : 'Excluir Clube Permanentemente'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-400 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Salvando...' : 'Salvar Configurações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
