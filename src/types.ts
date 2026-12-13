export type WeightStep = 0.5 | 1;

export type ClubThemeId =
  | 'violet'
  | 'ministerio'
  | 'emerald'
  | 'crimson'
  | 'cyber'
  | 'sunset'
  | 'ocean'
  | 'sakura'
  | 'lime'
  | 'monochrome';

export type ClubIconId =
  | 'gamepad'
  | 'trophy'
  | 'flame'
  | 'swords'
  | 'crown'
  | 'rocket'
  | 'ghost'
  | 'sparkles'
  | 'compass'
  | 'heart'
  | 'dices'
  | 'star'
  | 'shield'
  | 'coffee'
  | 'book'
  | 'joystick';

export type DrawFrequencyType =
  | 'biweekly_15_30'
  | 'monthly'
  | 'weekly'
  | 'custom_days';

export interface ClubSchedule {
  frequency: DrawFrequencyType;
  customIntervalDays?: number; // usado quando frequency === 'custom_days'
  durationDays: number; // vigencia de cada jogo (ex: 15, 30, 45, 60 dias)
  simultaneousGames: 1 | 2 | 3; // quantos jogos ficam ativos ao mesmo tempo
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
}

export interface ClubMember {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  joinedAt: number;
}

export type PlatformSlug =
  | 'pc'
  | 'playstation'
  | 'xbox'
  | 'nintendo'
  | 'mac'
  | 'linux'
  | 'ios'
  | 'android';

export interface GameMetadata {
  platforms?: PlatformSlug[];
  genres?: string[];
  metacritic?: number | null;
  communityRating?: number | null; // 0 a 5 da comunidade RAWG
  estimatedPlaytime?: number | null; // horas medias (RAWG)
  releasedYear?: string;
}

export interface MemberSlot {
  id: string;
  personName: string;
  memberUid?: string; // UID do membro Google vinculado a esta vaga (opcional)
  memberPhotoURL?: string;
  gameName: string; // vazio ("") quando sorteado e aguardando novo jogo
  bannerUrl?: string;
  gameMeta?: GameMetadata;
  weight: number; // inicia em 1; vira 0 apos sorteio; pula para 1 no sorteio seguinte; cresce +weightStep
  createdAt: number;
}

export interface GameReview {
  id: string;
  authorName: string;
  authorUid?: string;
  rating: number | null; // 0 a 10; null quando deixada em branco (nao entra na media)
  hoursPlayed: number | null; // em horas; null quando deixado em branco
  comment: string;
  createdAt: string; // ISO string
}

export interface DrawRecord {
  id: string;
  roundNumber: number;
  gameName: string;
  bannerUrl?: string;
  gameMeta?: GameMetadata;
  personName: string;
  slotId: string;
  activeSlotIndex?: number; // qual vaga em andamento recebeu este jogo (0, 1 ou 2)
  isManual?: boolean; // true quando o jogo foi definido manualmente em vez de sorteado
  drawnAt: string; // ISO string
  durationDays?: number; // vigencia vigente no momento do sorteio (fallback para settings.schedule.durationDays)
  weightAtDraw: number;
  chancePercent: number;
  totalEligible: number;
  reviews?: GameReview[];
}

export interface ClubSettings {
  weightStep: WeightStep;
  schedule: ClubSchedule;
}

export interface ClubDocument {
  id: string;
  name: string;
  icon: ClubIconId;
  theme?: ClubThemeId;
  inviteCode: string;
  createdBy: string;
  createdAt: number;
  memberIds: string[];
  adminIds: string[];
  members: Record<string, ClubMember>;
  slots: MemberSlot[];
  history: DrawRecord[];
  activeGameIds: Array<string | null>;
  settings: ClubSettings;
  updatedAt: number;
}
