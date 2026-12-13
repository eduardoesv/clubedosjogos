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
    pillBadge: 'border-violet-400/30 bg-violet-500/10 text-violet-200',
    accentIcon: 'text-violet-400',
    accentText: 'text-violet-300',
    accentButton: 'bg-violet-500 text-white hover:bg-violet-400',
    accentOutlineButton:
      'border-violet-500/35 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25',
    accentBorder: 'border-violet-500/20',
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
    name: 'Dourado Oficial',
    description: 'Azul marinho e dourado (estilo Ministério)',
    swatches: ['#090e1a', '#eab308', '#10b981'],
    pageBgStyle: {
      backgroundColor: '#090e1a',
      backgroundImage:
        'radial-gradient(circle at 15% 0%, rgba(234, 179, 8, 0.11), transparent 42%), radial-gradient(circle at 85% 10%, rgba(16, 185, 129, 0.08), transparent 36%)',
    },
    headerBorder: 'border-amber-500/20',
    heroBorder: 'border-amber-500/25',
    heroBg: 'from-[#121c33] via-[#0e1629] to-[#0b1120]',
    pillBadge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    accentIcon: 'text-amber-400',
    accentText: 'text-amber-300',
    accentButton: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
    accentOutlineButton:
      'border-amber-500/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25',
    accentBorder: 'border-amber-500/20',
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
    pillBadge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    accentIcon: 'text-emerald-400',
    accentText: 'text-emerald-300',
    accentButton: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    accentOutlineButton:
      'border-emerald-500/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25',
    accentBorder: 'border-emerald-500/20',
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
    pillBadge: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
    accentIcon: 'text-rose-400',
    accentText: 'text-rose-300',
    accentButton: 'bg-rose-500 text-white hover:bg-rose-400',
    accentOutlineButton:
      'border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25',
    accentBorder: 'border-rose-500/20',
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
    pillBadge: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
    accentIcon: 'text-cyan-400',
    accentText: 'text-cyan-300',
    accentButton: 'bg-cyan-500 text-slate-950 hover:bg-cyan-400',
    accentOutlineButton:
      'border-cyan-500/35 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25',
    accentBorder: 'border-cyan-500/20',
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
    pillBadge: 'border-orange-400/30 bg-orange-500/10 text-orange-300',
    accentIcon: 'text-orange-400',
    accentText: 'text-orange-300',
    accentButton: 'bg-orange-500 text-slate-950 hover:bg-orange-400',
    accentOutlineButton:
      'border-orange-500/35 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25',
    accentBorder: 'border-orange-500/20',
    accentFocus: 'focus:border-orange-400',
    progressBar: 'from-orange-400 to-pink-500',
    roundBadge: 'bg-orange-500/15 text-orange-300 ring-orange-500/25',
    slotOneCard: 'border-orange-400/35 bg-orange-500/[0.06]',
    slotOneBadge: 'bg-orange-400/90 text-slate-950',
    viewToggleActive: 'bg-orange-500 text-slate-950',
    memberChipActive:
      'border-orange-400 bg-orange-500/25 text-white ring-1 ring-orange-400/50',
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
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {CLUB_THEMES.map((theme) => {
        const selected = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            className={`rounded-xl border p-3 text-left transition ${
              selected
                ? 'border-white/50 bg-slate-800/90 ring-1 ring-white/30'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {theme.swatches.map((hex, i) => (
                <span
                  key={i}
                  className="h-4 w-4 rounded-full ring-1 ring-white/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="mt-2 text-xs font-bold text-white">
              {theme.name}
            </div>
            <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
              {theme.description}
            </div>
          </button>
        );
      })}
    </div>
  );
}
