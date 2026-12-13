import type { CSSProperties } from 'react';
import type { ClubThemeId } from '../types';

export interface ClubTheme {
  id: ClubThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
  pageBgStyle: CSSProperties;
  headerBorder: string;
  heroBorder: string;
  heroBg: string;
  modalBorder: string;
  iconBox: string;
  selectedCard: string;
  pillBadge: string;
  accentIcon: string;
  accentText: string;
  accentButton: string;
  accentOutlineButton: string;
  accentBorder: string;
  accentFocus: string;
  progressBar: string;
  roundBadge: string;
  slotOneCard: string;
  slotOneBadge: string;
  viewToggleActive: string;
  memberChipActive: string;
}

export const CLUB_THEMES: ClubTheme[] = [
  {
    id: 'violet',
    name: 'Clube Neon',
    description: 'Roxo vibrante com esmeralda',
    swatches: ['#0b1120', '#8b5cf6', '#10b981'],
    pageBgStyle: {
      backgroundColor: '#090e1a',
      backgroundImage:
        'radial-gradient(circle at 12% 0%, rgba(139, 92, 246, 0.14), transparent 40%), radial-gradient(circle at 88% 8%, rgba(16, 185, 129, 0.09), transparent 36%)',
    },
    headerBorder: 'border-violet-500/20',
    heroBorder: 'border-violet-500/25',
    heroBg: 'from-[#121c33] via-[#0e1629] to-[#0b1120]',
    modalBorder: 'border-violet-500/30',
    iconBox: 'bg-violet-500/15 text-violet-300 ring-violet-400/30',
    selectedCard: 'border-violet-400 bg-violet-500/15 ring-1 ring-violet-400/40',
    pillBadge: 'border-violet-400/30 bg-violet-500/10 text-violet-200',
    accentIcon: 'text-violet-400',
    accentText: 'text-violet-300',
    accentButton: 'bg-violet-500 text-white hover:bg-violet-400',
    accentOutlineButton:
      'border-violet-500/35 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25',
    accentBorder: 'border-violet-500/25',
    accentFocus: 'focus:border-violet-400',
    progressBar: 'from-violet-500 to-emerald-400',
    roundBadge: 'bg-violet-500/15 text-violet-300 ring-violet-500/25',
    slotOneCard: 'border-violet-400/35 bg-violet-500/[0.06]',
    slotOneBadge: 'bg-violet-500/90 text-white',
    viewToggleActive: 'bg-violet-500 text-white',
    memberChipActive:
      'border-violet-400 bg-violet-500/25 text-white ring-1 ring-violet-400/50',
  },
  {
    id: 'ministerio',
    name: 'Ouro Clássico',
    description: 'Azul marinho com ouro e esmeralda',
    swatches: ['#090e1a', '#eab308', '#10b981'],
    pageBgStyle: {
      backgroundColor: '#090e1a',
      backgroundImage:
        'radial-gradient(circle at 15% 0%, rgba(234, 179, 8, 0.11), transparent 42%), radial-gradient(circle at 85% 10%, rgba(16, 185, 129, 0.08), transparent 36%)',
    },
    headerBorder: 'border-amber-500/20',
    heroBorder: 'border-amber-500/25',
    heroBg: 'from-[#121c33] via-[#0e1629] to-[#0b1120]',
    modalBorder: 'border-amber-500/30',
    iconBox: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
    selectedCard: 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/40',
    pillBadge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    accentIcon: 'text-amber-400',
    accentText: 'text-amber-300',
    accentButton: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
    accentOutlineButton:
      'border-amber-500/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25',
    accentBorder: 'border-amber-500/25',
    accentFocus: 'focus:border-amber-400',
    progressBar: 'from-amber-500 to-emerald-400',
    roundBadge: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
    slotOneCard: 'border-amber-400/35 bg-amber-500/[0.06]',
    slotOneBadge: 'bg-amber-500/90 text-slate-950',
    viewToggleActive: 'bg-amber-500 text-slate-950',
    memberChipActive:
      'border-amber-400 bg-amber-500/25 text-white ring-1 ring-amber-400/50',
  },
  {
    id: 'emerald',
    name: 'Floresta Indie',
    description: 'Verde esmeralda com turquesa',
    swatches: ['#071412', '#10b981', '#2dd4bf'],
    pageBgStyle: {
      backgroundColor: '#071210',
      backgroundImage:
        'radial-gradient(circle at 15% 0%, rgba(16, 185, 129, 0.14), transparent 42%), radial-gradient(circle at 85% 10%, rgba(45, 212, 191, 0.09), transparent 38%)',
    },
    headerBorder: 'border-emerald-500/20',
    heroBorder: 'border-emerald-500/25',
    heroBg: 'from-[#0d221d] via-[#0a1a17] to-[#081311]',
    modalBorder: 'border-emerald-500/30',
    iconBox: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    selectedCard:
      'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/40',
    pillBadge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    accentIcon: 'text-emerald-400',
    accentText: 'text-emerald-300',
    accentButton: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    accentOutlineButton:
      'border-emerald-500/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25',
    accentBorder: 'border-emerald-500/25',
    accentFocus: 'focus:border-emerald-400',
    progressBar: 'from-emerald-400 to-teal-300',
    roundBadge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/25',
    slotOneCard: 'border-emerald-400/35 bg-emerald-500/[0.06]',
    slotOneBadge: 'bg-emerald-400/90 text-slate-950',
    viewToggleActive: 'bg-emerald-500 text-slate-950',
    memberChipActive:
      'border-emerald-400 bg-emerald-500/25 text-white ring-1 ring-emerald-400/50',
  },
  {
    id: 'crimson',
    name: 'Arena Rubi',
    description: 'Vermelho rubi com laranja quente',
    swatches: ['#140a0e', '#f43f5e', '#fb923c'],
    pageBgStyle: {
      backgroundColor: '#11080c',
      backgroundImage:
        'radial-gradient(circle at 14% 0%, rgba(244, 63, 94, 0.14), transparent 42%), radial-gradient(circle at 86% 10%, rgba(251, 146, 60, 0.09), transparent 36%)',
    },
    headerBorder: 'border-rose-500/20',
    heroBorder: 'border-rose-500/25',
    heroBg: 'from-[#221018] via-[#190c13] to-[#12090e]',
    modalBorder: 'border-rose-500/30',
    iconBox: 'bg-rose-500/15 text-rose-300 ring-rose-400/30',
    selectedCard: 'border-rose-400 bg-rose-500/15 ring-1 ring-rose-400/40',
    pillBadge: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
    accentIcon: 'text-rose-400',
    accentText: 'text-rose-300',
    accentButton: 'bg-rose-500 text-white hover:bg-rose-400',
    accentOutlineButton:
      'border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25',
    accentBorder: 'border-rose-500/25',
    accentFocus: 'focus:border-rose-400',
    progressBar: 'from-rose-500 to-orange-400',
    roundBadge: 'bg-rose-500/15 text-rose-300 ring-rose-500/25',
    slotOneCard: 'border-rose-400/35 bg-rose-500/[0.07]',
    slotOneBadge: 'bg-rose-500/90 text-white',
    viewToggleActive: 'bg-rose-500 text-white',
    memberChipActive:
      'border-rose-400 bg-rose-500/25 text-white ring-1 ring-rose-400/50',
  },
  {
    id: 'cyber',
    name: 'Ciano Cyberpunk',
    description: 'Azul futurista com ciano elétrico',
    swatches: ['#060d18', '#06b6d4', '#38bdf8'],
    pageBgStyle: {
      backgroundColor: '#060c17',
      backgroundImage:
        'radial-gradient(circle at 14% 0%, rgba(6, 182, 212, 0.15), transparent 42%), radial-gradient(circle at 86% 10%, rgba(56, 189, 248, 0.1), transparent 36%)',
    },
    headerBorder: 'border-cyan-500/20',
    heroBorder: 'border-cyan-500/25',
    heroBg: 'from-[#0c1e2e] via-[#091624] to-[#07101b]',
    modalBorder: 'border-cyan-500/30',
    iconBox: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
    selectedCard: 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/40',
    pillBadge: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
    accentIcon: 'text-cyan-400',
    accentText: 'text-cyan-300',
    accentButton: 'bg-cyan-500 text-slate-950 hover:bg-cyan-400',
    accentOutlineButton:
      'border-cyan-500/35 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25',
    accentBorder: 'border-cyan-500/25',
    accentFocus: 'focus:border-cyan-400',
    progressBar: 'from-cyan-400 to-sky-400',
    roundBadge: 'bg-cyan-500/15 text-cyan-300 ring-cyan-500/25',
    slotOneCard: 'border-cyan-400/35 bg-cyan-500/[0.06]',
    slotOneBadge: 'bg-cyan-400/90 text-slate-950',
    viewToggleActive: 'bg-cyan-500 text-slate-950',
    memberChipActive:
      'border-cyan-400 bg-cyan-500/25 text-white ring-1 ring-cyan-400/50',
  },
  {
    id: 'sunset',
    name: 'Retrô Sunset',
    description: 'Synthwave laranja e magenta',
    swatches: ['#120a1d', '#f97316', '#ec4899'],
    pageBgStyle: {
      backgroundColor: '#10091a',
      backgroundImage:
        'radial-gradient(circle at 15% 0%, rgba(249, 115, 22, 0.14), transparent 42%), radial-gradient(circle at 85% 10%, rgba(236, 72, 153, 0.12), transparent 38%)',
    },
    headerBorder: 'border-orange-500/20',
    heroBorder: 'border-orange-500/25',
    heroBg: 'from-[#22122b] via-[#190e22] to-[#120a1a]',
    modalBorder: 'border-orange-500/30',
    iconBox: 'bg-orange-500/15 text-orange-300 ring-orange-400/30',
    selectedCard:
      'border-orange-400 bg-orange-500/15 ring-1 ring-orange-400/40',
    pillBadge: 'border-orange-400/30 bg-orange-500/10 text-orange-300',
    accentIcon: 'text-orange-400',
    accentText: 'text-orange-300',
    accentButton: 'bg-orange-500 text-slate-950 hover:bg-orange-400',
    accentOutlineButton:
      'border-orange-500/35 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25',
    accentBorder: 'border-orange-500/25',
    accentFocus: 'focus:border-orange-400',
    progressBar: 'from-orange-400 to-pink-500',
    roundBadge: 'bg-orange-500/15 text-orange-300 ring-orange-500/25',
    slotOneCard: 'border-orange-400/35 bg-orange-500/[0.06]',
    slotOneBadge: 'bg-orange-400/90 text-slate-950',
    viewToggleActive: 'bg-orange-500 text-slate-950',
    memberChipActive:
      'border-orange-400 bg-orange-500/25 text-white ring-1 ring-orange-400/50',
  },
  {
    id: 'ocean',
    name: 'Oceano Profundo',
    description: 'Azul royal clássico com índigo',
    swatches: ['#060e1c', '#3b82f6', '#818cf8'],
    pageBgStyle: {
      backgroundColor: '#060c18',
      backgroundImage:
        'radial-gradient(circle at 14% 0%, rgba(59, 130, 246, 0.16), transparent 44%), radial-gradient(circle at 86% 10%, rgba(129, 140, 248, 0.1), transparent 36%)',
    },
    headerBorder: 'border-blue-500/20',
    heroBorder: 'border-blue-500/25',
    heroBg: 'from-[#0d1c36] via-[#0a1529] to-[#07101f]',
    modalBorder: 'border-blue-500/30',
    iconBox: 'bg-blue-500/15 text-blue-300 ring-blue-400/30',
    selectedCard: 'border-blue-400 bg-blue-500/15 ring-1 ring-blue-400/40',
    pillBadge: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
    accentIcon: 'text-blue-400',
    accentText: 'text-blue-300',
    accentButton: 'bg-blue-500 text-white hover:bg-blue-400',
    accentOutlineButton:
      'border-blue-500/35 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25',
    accentBorder: 'border-blue-500/25',
    accentFocus: 'focus:border-blue-400',
    progressBar: 'from-blue-500 to-indigo-400',
    roundBadge: 'bg-blue-500/15 text-blue-300 ring-blue-500/25',
    slotOneCard: 'border-blue-400/35 bg-blue-500/[0.06]',
    slotOneBadge: 'bg-blue-500/90 text-white',
    viewToggleActive: 'bg-blue-500 text-white',
    memberChipActive:
      'border-blue-400 bg-blue-500/25 text-white ring-1 ring-blue-400/50',
  },
  {
    id: 'sakura',
    name: 'Rosa Sakura',
    description: 'Rosa suave com lavanda cozy',
    swatches: ['#140a14', '#f472b6', '#c084fc'],
    pageBgStyle: {
      backgroundColor: '#120813',
      backgroundImage:
        'radial-gradient(circle at 14% 0%, rgba(244, 114, 182, 0.14), transparent 42%), radial-gradient(circle at 86% 10%, rgba(192, 132, 252, 0.11), transparent 36%)',
    },
    headerBorder: 'border-pink-500/20',
    heroBorder: 'border-pink-500/25',
    heroBg: 'from-[#241126] via-[#1a0d1d] to-[#130916]',
    modalBorder: 'border-pink-500/30',
    iconBox: 'bg-pink-500/15 text-pink-300 ring-pink-400/30',
    selectedCard: 'border-pink-400 bg-pink-500/15 ring-1 ring-pink-400/40',
    pillBadge: 'border-pink-400/30 bg-pink-500/10 text-pink-300',
    accentIcon: 'text-pink-400',
    accentText: 'text-pink-300',
    accentButton: 'bg-pink-500 text-white hover:bg-pink-400',
    accentOutlineButton:
      'border-pink-500/35 bg-pink-500/15 text-pink-200 hover:bg-pink-500/25',
    accentBorder: 'border-pink-500/25',
    accentFocus: 'focus:border-pink-400',
    progressBar: 'from-pink-400 to-purple-400',
    roundBadge: 'bg-pink-500/15 text-pink-300 ring-pink-500/25',
    slotOneCard: 'border-pink-400/35 bg-pink-500/[0.06]',
    slotOneBadge: 'bg-pink-400/90 text-slate-950',
    viewToggleActive: 'bg-pink-500 text-white',
    memberChipActive:
      'border-pink-400 bg-pink-500/25 text-white ring-1 ring-pink-400/50',
  },
  {
    id: 'lime',
    name: 'Ácido Arcade',
    description: 'Verde lima neon com amarelo retrô',
    swatches: ['#0a1209', '#84cc16', '#facc15'],
    pageBgStyle: {
      backgroundColor: '#091008',
      backgroundImage:
        'radial-gradient(circle at 14% 0%, rgba(132, 204, 22, 0.14), transparent 42%), radial-gradient(circle at 86% 10%, rgba(250, 204, 21, 0.08), transparent 36%)',
    },
    headerBorder: 'border-lime-500/20',
    heroBorder: 'border-lime-500/25',
    heroBg: 'from-[#142211] via-[#0f1a0d] to-[#0a1209]',
    modalBorder: 'border-lime-500/30',
    iconBox: 'bg-lime-500/15 text-lime-300 ring-lime-400/30',
    selectedCard: 'border-lime-400 bg-lime-500/15 ring-1 ring-lime-400/40',
    pillBadge: 'border-lime-400/30 bg-lime-500/10 text-lime-300',
    accentIcon: 'text-lime-400',
    accentText: 'text-lime-300',
    accentButton: 'bg-lime-400 text-slate-950 hover:bg-lime-300',
    accentOutlineButton:
      'border-lime-500/35 bg-lime-500/15 text-lime-200 hover:bg-lime-500/25',
    accentBorder: 'border-lime-500/25',
    accentFocus: 'focus:border-lime-400',
    progressBar: 'from-lime-400 to-yellow-400',
    roundBadge: 'bg-lime-500/15 text-lime-300 ring-lime-500/25',
    slotOneCard: 'border-lime-400/35 bg-lime-500/[0.06]',
    slotOneBadge: 'bg-lime-400/90 text-slate-950',
    viewToggleActive: 'bg-lime-400 text-slate-950',
    memberChipActive:
      'border-lime-400 bg-lime-500/25 text-white ring-1 ring-lime-400/50',
  },
  {
    id: 'monochrome',
    name: 'Grafite Minimal',
    description: 'Cinza escuro sóbrio com prata',
    swatches: ['#0c0d10', '#e4e4e7', '#71717a'],
    pageBgStyle: {
      backgroundColor: '#0b0c0f',
      backgroundImage:
        'radial-gradient(circle at 15% 0%, rgba(228, 228, 231, 0.08), transparent 42%), radial-gradient(circle at 85% 10%, rgba(161, 161, 170, 0.06), transparent 36%)',
    },
    headerBorder: 'border-zinc-700/60',
    heroBorder: 'border-zinc-700/70',
    heroBg: 'from-[#18191f] via-[#121318] to-[#0d0e12]',
    modalBorder: 'border-zinc-600/70',
    iconBox: 'bg-zinc-700/40 text-zinc-200 ring-zinc-500/40',
    selectedCard: 'border-zinc-300 bg-zinc-700/40 ring-1 ring-zinc-400/50',
    pillBadge: 'border-zinc-500/40 bg-zinc-700/30 text-zinc-200',
    accentIcon: 'text-zinc-300',
    accentText: 'text-zinc-200',
    accentButton: 'bg-zinc-200 text-zinc-950 hover:bg-white',
    accentOutlineButton:
      'border-zinc-600 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700',
    accentBorder: 'border-zinc-700/70',
    accentFocus: 'focus:border-zinc-400',
    progressBar: 'from-zinc-200 to-zinc-400',
    roundBadge: 'bg-zinc-700/50 text-zinc-200 ring-zinc-600/60',
    slotOneCard: 'border-zinc-500/45 bg-zinc-500/[0.07]',
    slotOneBadge: 'bg-zinc-200 text-zinc-950',
    viewToggleActive: 'bg-zinc-200 text-zinc-950',
    memberChipActive:
      'border-zinc-300 bg-zinc-700/60 text-white ring-1 ring-zinc-400/50',
  },
];

export function getClubTheme(id?: ClubThemeId | string): ClubTheme {
  return CLUB_THEMES.find((t) => t.id === id) ?? CLUB_THEMES[0];
}

interface ThemePickerProps {
  value: ClubThemeId;
  onChange: (theme: ClubThemeId) => void;
}

export function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {CLUB_THEMES.map((theme) => {
        const selected = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            className={`rounded-xl border p-2.5 text-left transition ${
              selected
                ? 'border-white/60 bg-slate-800/95 ring-1 ring-white/35'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1">
              {theme.swatches.map((hex, i) => (
                <span
                  key={i}
                  className="h-3.5 w-3.5 rounded-full ring-1 ring-white/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="mt-2 truncate text-[11px] font-bold text-white">
              {theme.name}
            </div>
            <div className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-slate-400">
              {theme.description}
            </div>
          </button>
        );
      })}
    </div>
  );
}
