import type {
  ClubDocument,
  ClubSchedule,
  DrawRecord,
  GameReview,
  MemberSlot,
  WeightStep,
} from '../types';

export function isSlotEligible(slot: MemberSlot): boolean {
  return slot.gameName.trim().length > 0 && slot.weight > 0;
}

export function getEligibleSlots(slots: MemberSlot[]): MemberSlot[] {
  return slots.filter(isSlotEligible);
}

export function getTotalEligibleWeight(slots: MemberSlot[]): number {
  return getEligibleSlots(slots).reduce((acc, s) => acc + s.weight, 0);
}

export function getSlotChancePercent(
  slot: MemberSlot,
  slots: MemberSlot[]
): number {
  if (!isSlotEligible(slot)) return 0;
  const total = getTotalEligibleWeight(slots);
  if (total <= 0) return 0;
  return (slot.weight / total) * 100;
}

export function pickWeightedWinner(eligibleSlots: MemberSlot[]): MemberSlot {
  const totalWeight = eligibleSlots.reduce((sum, s) => sum + s.weight, 0);
  let random = Math.random() * totalWeight;

  for (const slot of eligibleSlots) {
    random -= slot.weight;
    if (random <= 0) {
      return slot;
    }
  }
  return eligibleSlots[eligibleSlots.length - 1];
}

export function normalizeActiveGameIds(
  raw: Array<string | null> | undefined,
  count: number
): Array<string | null> {
  const result: Array<string | null> = [];
  for (let i = 0; i < count; i += 1) {
    const val = raw?.[i];
    result.push(typeof val === 'string' ? val : null);
  }
  return result;
}

function normalizeGameName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Aplica as regras de sorteio do clube após escolher o vencedor:
 * - Vencedor: jogo sai da lista (espaço em branco) e peso vai para 0 (pausa).
 * - Outras pessoas que também indicaram o mesmo jogo sorteado: jogo sai da lista (espaço em branco)
 *   para escolherem outro, MAS não entram em pausa (peso segue a regra normal de quem não venceu).
 * - Quem estava em pausa (peso 0): peso pula para 1.
 * - Demais elegíveis (jogo preenchido e peso > 0): peso aumenta em +weightStep.
 * - Vaga vazia com peso > 0: mantém o peso atual.
 */
export function applyDrawResult(
  club: ClubDocument,
  winnerId: string,
  targetActiveSlot: number,
  drawnAtDate: Date = new Date()
): { nextClub: ClubDocument; record: DrawRecord; clearedDuplicateNames: string[] } {
  const eligible = getEligibleSlots(club.slots);
  const winner = eligible.find((s) => s.id === winnerId);
  if (!winner) {
    throw new Error('Vencedor inválido ou inelegível para o sorteio.');
  }

  const normalizedWinnerGame = normalizeGameName(winner.gameName);
  const clearedDuplicateNames: string[] = [];

  const totalWeight = eligible.reduce((sum, s) => sum + s.weight, 0);
  const chancePercent =
    totalWeight > 0 ? (winner.weight / totalWeight) * 100 : 0;
  const step: WeightStep = club.settings.weightStep;

  const nextRoundNumber =
    club.history.length > 0
      ? Math.max(...club.history.map((h) => h.roundNumber)) + 1
      : 1;

  const record: DrawRecord = {
    id: crypto.randomUUID(),
    roundNumber: nextRoundNumber,
    gameName: winner.gameName.trim(),
    ...(winner.bannerUrl ? { bannerUrl: winner.bannerUrl } : {}),
    ...(winner.gameMeta ? { gameMeta: winner.gameMeta } : {}),
    personName: winner.personName.trim(),
    slotId: winner.id,
    activeSlotIndex: targetActiveSlot,
    drawnAt: drawnAtDate.toISOString(),
    durationDays: club.settings.schedule.durationDays,
    weightAtDraw: winner.weight,
    chancePercent: Number(chancePercent.toFixed(1)),
    totalEligible: eligible.length,
  };

  const nextSlots: MemberSlot[] = club.slots.map((slot) => {
    if (slot.id === winner.id) {
      const { bannerUrl: _removed, gameMeta: _removedMeta, ...rest } = slot;
      return {
        ...rest,
        gameName: '',
        weight: 0,
      };
    }

    const hadSameGame =
      slot.gameName.trim().length > 0 &&
      normalizeGameName(slot.gameName) === normalizedWinnerGame;

    let nextWeight = slot.weight;
    if (slot.weight === 0) {
      nextWeight = 1;
    } else if (slot.gameName.trim().length > 0 && slot.weight > 0) {
      nextWeight = Number((slot.weight + step).toFixed(2));
    }

    if (hadSameGame) {
      clearedDuplicateNames.push(slot.personName);
      const { bannerUrl: _removed, gameMeta: _removedMeta, ...rest } = slot;
      return {
        ...rest,
        gameName: '',
        weight: nextWeight,
      };
    }

    return {
      ...slot,
      weight: nextWeight,
    };
  });

  const nextActiveGameIds = normalizeActiveGameIds(
    club.activeGameIds,
    club.settings.schedule.simultaneousGames
  );
  nextActiveGameIds[targetActiveSlot] = record.id;

  const nextClub: ClubDocument = {
    ...club,
    slots: nextSlots,
    history: [record, ...club.history],
    activeGameIds: nextActiveGameIds,
    updatedAt: Date.now(),
  };

  return { nextClub, record, clearedDuplicateNames };
}

export function formatWeight(weight: number): string {
  return weight.toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(weight) ? 0 : 1,
    maximumFractionDigits: 2,
  });
}

export function formatDateBR(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function addDays(isoDate: string, days: number): Date {
  const date = new Date(isoDate);
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

export function formatExpirationDateBR(
  isoDate: string,
  durationDays = 30
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return addDays(isoDate, durationDays).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function getDaysRemaining(isoDate: string, durationDays = 30): number {
  const end = addDays(isoDate, durationDays);
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getNextDrawDate(
  schedule: ClubSchedule,
  latestDrawIso?: string,
  fromDate: Date = new Date()
): Date {
  const year = fromDate.getFullYear();
  const month = fromDate.getMonth();
  const day = fromDate.getDate();

  if (schedule.frequency === 'biweekly_15_30') {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const secondDrawDay = Math.min(30, daysInMonth);
    if (day <= 15) return new Date(year, month, 15);
    if (day <= secondDrawDay) return new Date(year, month, secondDrawDay);
    return new Date(year, month + 1, 15);
  }

  if (schedule.frequency === 'monthly') {
    if (day === 1) return new Date(year, month, 1);
    return new Date(year, month + 1, 1);
  }

  const interval =
    schedule.frequency === 'weekly'
      ? 7
      : Math.max(1, schedule.customIntervalDays || 15);

  if (latestDrawIso) {
    const base = new Date(latestDrawIso);
    if (!Number.isNaN(base.getTime())) {
      const candidate = new Date(base.getTime());
      candidate.setDate(candidate.getDate() + interval);
      while (candidate.getTime() < fromDate.getTime() - 86400000) {
        candidate.setDate(candidate.getDate() + interval);
      }
      return candidate;
    }
  }

  const fallback = new Date(fromDate.getTime());
  fallback.setDate(fallback.getDate() + interval);
  return fallback;
}

export function formatFrequencyShort(schedule: ClubSchedule): string {
  switch (schedule.frequency) {
    case 'biweekly_15_30':
      return 'Dias 15 e 30';
    case 'monthly':
      return 'Mensal (dia 1º)';
    case 'weekly':
      return 'Semanal';
    case 'custom_days':
      return `A cada ${schedule.customIntervalDays || 15} dias`;
  }
}

export function formatScheduleSummary(schedule: ClubSchedule): string {
  return `Sorteios: ${formatFrequencyShort(schedule)} • Vigência de ${schedule.durationDays} dias`;
}

export interface ReviewStats {
  count: number;
  avgRating: number | null;
  ratedCount: number;
  avgHours: number | null;
  hoursCount: number;
}

export function getReviewStats(reviews?: GameReview[]): ReviewStats {
  const list = Array.isArray(reviews) ? reviews : [];
  const rated = list.filter(
    (r) => typeof r.rating === 'number' && Number.isFinite(r.rating)
  );
  const withHours = list.filter(
    (r) => typeof r.hoursPlayed === 'number' && Number.isFinite(r.hoursPlayed)
  );

  const avgRating =
    rated.length > 0
      ? rated.reduce((sum, r) => sum + (r.rating as number), 0) / rated.length
      : null;

  const avgHours =
    withHours.length > 0
      ? withHours.reduce((sum, r) => sum + (r.hoursPlayed as number), 0) /
        withHours.length
      : null;

  return {
    count: list.length,
    avgRating,
    ratedCount: rated.length,
    avgHours,
    hoursCount: withHours.length,
  };
}

export function formatRating(rating: number): string {
  return rating.toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(rating) ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

export function formatHours(hours: number): string {
  return `${hours.toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(hours) ? 0 : 1,
    maximumFractionDigits: 1,
  })}h`;
}
