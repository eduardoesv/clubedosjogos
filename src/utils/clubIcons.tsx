import {
  BookOpen,
  Coffee,
  Compass,
  Crown,
  Dices,
  Flame,
  Gamepad2,
  Ghost,
  Heart,
  Joystick,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { ClubIconId } from '../types';

export interface ClubIconMeta {
  id: ClubIconId;
  label: string;
  Icon: LucideIcon;
  gradient: string;
}

export const CLUB_ICONS: ClubIconMeta[] = [
  {
    id: 'gamepad',
    label: 'Controle',
    Icon: Gamepad2,
    gradient: 'from-violet-500 to-indigo-600',
  },
  {
    id: 'trophy',
    label: 'Troféu',
    Icon: Trophy,
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    id: 'flame',
    label: 'Fogo',
    Icon: Flame,
    gradient: 'from-orange-500 to-rose-600',
  },
  {
    id: 'swords',
    label: 'RPG',
    Icon: Swords,
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    id: 'crown',
    label: 'Coroa',
    Icon: Crown,
    gradient: 'from-yellow-400 to-amber-500',
  },
  {
    id: 'rocket',
    label: 'Sci-Fi',
    Icon: Rocket,
    gradient: 'from-sky-400 to-blue-600',
  },
  {
    id: 'ghost',
    label: 'Retrô',
    Icon: Ghost,
    gradient: 'from-fuchsia-500 to-purple-600',
  },
  {
    id: 'sparkles',
    label: 'Indie',
    Icon: Sparkles,
    gradient: 'from-emerald-400 to-teal-600',
  },
  {
    id: 'compass',
    label: 'Aventura',
    Icon: Compass,
    gradient: 'from-teal-400 to-cyan-600',
  },
  {
    id: 'heart',
    label: 'Cozy',
    Icon: Heart,
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    id: 'dices',
    label: 'Sorte',
    Icon: Dices,
    gradient: 'from-amber-500 to-yellow-500',
  },
  {
    id: 'star',
    label: 'Estrela',
    Icon: Star,
    gradient: 'from-indigo-400 to-violet-600',
  },
  {
    id: 'shield',
    label: 'Guilda',
    Icon: Shield,
    gradient: 'from-blue-500 to-indigo-700',
  },
  {
    id: 'coffee',
    label: 'Clube',
    Icon: Coffee,
    gradient: 'from-amber-600 to-stone-700',
  },
  {
    id: 'book',
    label: 'História',
    Icon: BookOpen,
    gradient: 'from-emerald-500 to-green-700',
  },
  {
    id: 'joystick',
    label: 'Arcade',
    Icon: Joystick,
    gradient: 'from-cyan-400 to-sky-600',
  },
];

export function getClubIconMeta(id: ClubIconId | string | undefined): ClubIconMeta {
  return CLUB_ICONS.find((item) => item.id === id) ?? CLUB_ICONS[0];
}

interface ClubIconBadgeProps {
  icon: ClubIconId;
  size?: 'sm' | 'md' | 'lg';
}

export function ClubIconBadge({ icon, size = 'md' }: ClubIconBadgeProps) {
  const { Icon, gradient } = getClubIconMeta(icon);
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : 'h-10 w-10 rounded-xl';
  const iconClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-gradient-to-br ${gradient} text-white shadow-lg ring-1 ring-white/15 ${sizeClass}`}
    >
      <Icon className={iconClass} />
    </div>
  );
}
