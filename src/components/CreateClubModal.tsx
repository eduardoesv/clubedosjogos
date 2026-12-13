import { Loader2, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type {
  ClubIconId,
  ClubThemeId,
  DrawFrequencyType,
  WeightStep,
} from '../types';
import { CLUB_ICONS, ClubIconBadge } from '../utils/clubIcons';
import { ThemePicker } from '../utils/clubThemes';
import type { CreateClubParams } from '../services/clubs';

interface CreateClubModalProps {
  onCreate: (params: CreateClubParams) => Promise<void>;
  onClose: () => void;
}

export function CreateClubModal({ onCreate, onClose }: CreateClubModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<ClubIconId>('gamepad');
  const [theme, setTheme] = useState<ClubThemeId>('violet');
  const [frequency, setFrequency] =
    useState<DrawFrequencyType>('biweekly_15_30');
  const [customIntervalDays, setCustomIntervalDays] = useState('15');
  const [durationDays, setDurationDays] = useState('30');
  const [simultaneousGames, setSimultaneousGames] = useState<1 | 2 | 3>(2);
  const [weightStep, setWeightStep] = useState<WeightStep>(0.5);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Dê um nome para o seu clube.');
      return;
    }

    const parsedDuration = Math.max(1, Math.min(365, Number(durationDays) || 30));
    const parsedCustomInterval = Math.max(
      1,
      Math.min(365, Number(customIntervalDays) || 15)
    );

    setSaving(true);
    try {
      await onCreate({
        name: name.trim(),
        icon,
        theme,
        weightStep,
        schedule: {
          frequency,
          ...(frequency === 'custom_days'
            ? { customIntervalDays: parsedCustomInterval }
            : {}),
          durationDays: parsedDuration,
          simultaneousGames,
        },
      });
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Não foi possível criar o clube.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-violet-500/30 bg-[#10182b] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClubIconBadge icon={icon} size="md" />
            <div>
              <h2 className="text-lg font-bold text-white">Criar Novo Clube</h2>
              <p className="text-xs text-slate-400">
                Personalize o nome, o ícone e as regras de sorteio do seu grupo.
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
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Clube dos Indies, Zerar ou Morrer, Turma do Coop..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-400"
            />
          </div>

          {/* Seletor de Ícone */}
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
                      className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="max-w-full truncate text-[10px] text-slate-300">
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
              Esquema de Cores
            </label>
            <ThemePicker value={theme} onChange={setTheme} />
          </div>

          {/* Periodicidade e Vigência */}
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
                Vigência de cada jogo (dias)
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="font-mono-code w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Ex: 30 dias para zerar cada jogo sorteado.
              </p>
            </div>
          </div>

          {/* Jogos simultâneos + Incremento */}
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

          {error && <p className="text-xs font-medium text-rose-400">{error}</p>}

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
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {saving ? 'Criando...' : 'Criar Clube'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
