import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Dices,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ClubDocument, DrawRecord, MemberSlot } from '../types';
import { getClubTheme } from '../utils/clubThemes';
import {
  applyDrawResult,
  formatDateBR,
  formatExpirationDateBR,
  formatWeight,
  getEligibleSlots,
  getSlotChancePercent,
  pickWeightedWinner,
} from '../utils/raffle';

interface DrawModalProps {
  club: ClubDocument;
  initialTargetSlot: number | null;
  onCommitDraw: (nextClub: ClubDocument) => Promise<void>;
  onClose: () => void;
}

type DrawPhase = 'confirm' | 'spinning' | 'result';

export function DrawModal({
  club,
  initialTargetSlot,
  onCommitDraw,
  onClose,
}: DrawModalProps) {
  const theme = getClubTheme(club.theme);
  const eligible = getEligibleSlots(club.slots);
  const emptyActiveCount = club.slots.filter(
    (s) => s.gameName.trim().length === 0 && s.weight > 0
  ).length;
  const cooldownCount = club.slots.filter((s) => s.weight === 0).length;
  const slotCount = club.settings.schedule.simultaneousGames;
  const durationDays = club.settings.schedule.durationDays;

  const currentActiveRecords = useMemo<Array<DrawRecord | null>>(() => {
    const byId = new Map(club.history.map((h) => [h.id, h]));
    return Array.from({ length: slotCount }, (_, idx) => {
      const id = club.activeGameIds[idx];
      return id ? (byId.get(id) ?? null) : null;
    });
  }, [club.activeGameIds, club.history, slotCount]);

  const [targetSlot, setTargetSlot] = useState<number | null>(() => {
    if (initialTargetSlot !== null && initialTargetSlot < slotCount) {
      return initialTargetSlot;
    }
    const firstEmpty = currentActiveRecords.findIndex((r) => r === null);
    if (firstEmpty !== -1) return firstEmpty;
    if (slotCount === 1) return 0;
    return null;
  });

  const [phase, setPhase] = useState<DrawPhase>('confirm');
  const [highlightedSlot, setHighlightedSlot] = useState<MemberSlot | null>(
    eligible[0] ?? null
  );
  const [finalRecord, setFinalRecord] = useState<DrawRecord | null>(null);
  const [clearedDuplicates, setClearedDuplicates] = useState<string[]>([]);
  const [error, setError] = useState('');
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleStartDraw = () => {
    if (eligible.length === 0 || targetSlot === null) return;
    setError('');
    setPhase('spinning');

    const winner = pickWeightedWinner(eligible);
    const { nextClub, record, clearedDuplicateNames } = applyDrawResult(
      club,
      winner.id,
      targetSlot,
      new Date()
    );

    const totalSteps = eligible.length === 1 ? 8 : 22;
    let step = 0;

    const tick = () => {
      step += 1;
      if (step < totalSteps) {
        const candidate =
          eligible[Math.floor(Math.random() * eligible.length)] ?? winner;
        setHighlightedSlot(candidate);
        const progress = step / totalSteps;
        const delay = 60 + Math.pow(progress, 2.2) * 260;
        timeoutRef.current = window.setTimeout(tick, delay);
      } else {
        setHighlightedSlot(winner);
        onCommitDraw(nextClub)
          .then(() => {
            setFinalRecord(record);
            setClearedDuplicates(clearedDuplicateNames);
            setPhase('result');
            confetti({
              particleCount: 95,
              spread: 75,
              origin: { y: 0.6 },
              colors: ['#8b5cf6', '#10b981', '#f59e0b', '#38bdf8'],
            });
          })
          .catch(() => {
            setError('Erro ao salvar o resultado do sorteio. Tente novamente.');
            setPhase('confirm');
          });
      }
    };

    tick();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border ${theme.modalBorder} bg-[#10182b] p-6 shadow-2xl`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${theme.iconBox}`}
            >
              {phase === 'result' ? (
                <Award className="h-5 w-5" />
              ) : (
                <Dices className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {phase === 'confirm' && 'Confirmar Sorteio'}
                {phase === 'spinning' && 'Sorteando Jogo...'}
                {phase === 'result' &&
                  `Rodada #${String(finalRecord?.roundNumber ?? 1).padStart(2, '0')} Definida!`}
              </h2>
              <p className="text-xs text-slate-400">
                {phase === 'confirm' &&
                  'Confira a vaga selecionada e as chances de cada jogo antes de sortear.'}
                {phase === 'spinning' &&
                  `Sorteando para a Vaga ${(targetSlot ?? 0) + 1} com base nos pesos acumulados.`}
                {phase === 'result' &&
                  `Definido na Vaga ${(targetSlot ?? 0) + 1} com vigência de ${durationDays} dias.`}
              </p>
            </div>
          </div>

          {phase !== 'spinning' && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Phase 1: Confirm */}
        {phase === 'confirm' && (
          <div className="mt-5 space-y-4">
            {slotCount > 1 && (
              <div>
                <div
                  className={`mb-2 text-xs font-semibold uppercase tracking-wider ${theme.accentText}`}
                >
                  Escolha qual vaga em andamento será sorteada:
                </div>
                <div
                  className={`grid gap-2.5 ${
                    slotCount === 3 ? 'sm:grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {currentActiveRecords.map((occupant, slotIdx) => {
                    const selected = targetSlot === slotIdx;
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => setTargetSlot(slotIdx)}
                        className={`rounded-xl border p-3 text-left transition ${
                          selected
                            ? theme.selectedCard
                            : 'border-slate-700 bg-slate-900/70 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono-code text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}
                          >
                            Vaga {slotIdx + 1}
                          </span>
                          {selected && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${theme.slotOneBadge}`}
                            >
                              Ativa
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 truncate text-sm font-bold text-white">
                          {occupant ? occupant.gameName : 'Vaga livre'}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {occupant
                            ? `Substitui jogo de ${occupant.personName}`
                            : 'Pronta para novo jogo'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {emptyActiveCount > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  {emptyActiveCount === 1
                    ? '1 participante com peso ativo ainda está sem jogo preenchido e não participará deste sorteio.'
                    : `${emptyActiveCount} participantes com peso ativo ainda estão sem jogo preenchido e não participarão deste sorteio.`}
                </span>
              </div>
            )}

            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {eligible.map((slot) => {
                const chance = getSlotChancePercent(slot, club.slots);
                return (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {slot.bannerUrl && (
                        <img
                          src={slot.bannerUrl}
                          alt={slot.gameName}
                          className="h-9 w-16 shrink-0 rounded-md object-cover ring-1 ring-white/10"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {slot.gameName}
                        </div>
                        <div className="text-xs text-slate-400">
                          Indicado por {slot.personName}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono-code rounded-md bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                        Peso {formatWeight(slot.weight)}
                      </span>
                      <span className="font-mono-code w-14 text-right text-xs font-bold text-emerald-400">
                        {chance.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs text-slate-400">
              Após o sorteio: o jogo vencedor ocupa a{' '}
              <strong className="text-amber-300">
                {targetSlot !== null
                  ? `Vaga ${targetSlot + 1}`
                  : 'vaga selecionada'}
              </strong>{' '}
              e sai da lista (espaço em branco) com{' '}
              <strong className="text-slate-200">peso 0</strong>; os demais
              elegíveis ganham{' '}
              <strong className="text-amber-300">
                +{club.settings.weightStep === 0.5 ? '0,5' : '1'}
              </strong>
              {cooldownCount > 0 && (
                <>
                  ; e quem estava em pausa (peso 0) retorna para{' '}
                  <strong className="text-emerald-300">peso 1</strong>
                </>
              )}
              .
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={targetSlot === null || eligible.length === 0}
                onClick={handleStartDraw}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 ${theme.accentButton}`}
              >
                <Sparkles className="h-4 w-4" />
                Sortear Agora
              </button>
            </div>
          </div>
        )}

        {/* Phase 2: Spinning */}
        {phase === 'spinning' && (
          <div className="my-6 flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-amber-500/30 bg-slate-950/70 px-6 py-8 text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Sorteando Vaga {(targetSlot ?? 0) + 1} ({durationDays} dias)
            </div>
            {highlightedSlot?.bannerUrl && (
              <img
                src={highlightedSlot.bannerUrl}
                alt={highlightedSlot.gameName}
                className="mt-4 h-28 w-60 rounded-xl object-cover shadow-lg ring-1 ring-amber-400/30"
              />
            )}
            <div className="mt-4 min-h-[2.5rem] text-2xl font-extrabold text-white sm:text-3xl">
              {highlightedSlot?.gameName}
            </div>
            <div className="mt-1.5 text-sm text-slate-400">
              Indicação de{' '}
              <span className="font-semibold text-amber-300">
                {highlightedSlot?.personName}
              </span>
            </div>
            <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-500 via-amber-400 to-emerald-400" />
            </div>
          </div>
        )}

        {/* Phase 3: Result */}
        {phase === 'result' && finalRecord && (
          <div className="mt-5 space-y-5">
            <div className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-b from-amber-500/15 via-slate-900/90 to-slate-950 text-center">
              {finalRecord.bannerUrl && (
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={finalRecord.bannerUrl}
                    alt={finalRecord.gameName}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                </div>
              )}

              <div className="p-6">
                <div className="animate-stamp inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Vaga {(targetSlot ?? 0) + 1} • Jogo Sorteado
                </div>

                <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
                  {finalRecord.gameName}
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Indicado por{' '}
                  <strong className="text-amber-300">
                    {finalRecord.personName}
                  </strong>
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
                  <span className="font-mono-code rounded-lg bg-slate-800/90 px-2.5 py-1 text-slate-300">
                    Vigência: {formatDateBR(finalRecord.drawnAt)} →{' '}
                    {formatExpirationDateBR(finalRecord.drawnAt, durationDays)}
                  </span>
                  <span className="font-mono-code rounded-lg bg-slate-800/90 px-2.5 py-1 text-amber-300">
                    Peso: {formatWeight(finalRecord.weightAtDraw)} (
                    {finalRecord.chancePercent}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
              <p>
                A vaga de{' '}
                <strong className="text-white">{finalRecord.personName}</strong>{' '}
                ficou em branco para um novo jogo e entrou em pausa (
                <strong className="text-amber-300">peso 0</strong>) para o
                próximo sorteio. Os pesos dos demais participantes já foram
                atualizados.
              </p>
              {clearedDuplicates.length > 0 && (
                <p className="text-amber-200">
                  Também tinham esse mesmo jogo e precisam escolher outro (sem
                  entrar em pausa):{' '}
                  <strong>{clearedDuplicates.join(', ')}</strong>.
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold transition ${theme.accentButton}`}
              >
                Concluir
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
