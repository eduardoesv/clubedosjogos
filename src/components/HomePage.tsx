import {
  ArrowRight,
  Cloud,
  Crown,
  Dices,
  Gamepad2,
  HardDrive,
  KeyRound,
  Loader2,
  LogOut,
  MessageSquareText,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { isFirebaseConfigured } from '../services/firebase';
import type { ClubDocument, UserProfile } from '../types';
import { ClubIconBadge } from '../utils/clubIcons';
import { formatFrequencyShort } from '../utils/raffle';

interface HomePageProps {
  user: UserProfile | null;
  authLoading: boolean;
  clubs: ClubDocument[];
  clubsLoading: boolean;
  clubsError?: string;
  pendingInviteCode: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenCreateModal: () => void;
  onJoinByCode: (codeOrUrl: string) => Promise<void>;
  onSelectClub: (clubId: string) => void;
}

export function HomePage({
  user,
  authLoading,
  clubs,
  clubsLoading,
  clubsError,
  pendingInviteCode,
  onSignIn,
  onSignOut,
  onOpenCreateModal,
  onJoinByCode,
  onSelectClub,
}: HomePageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [inviteInput, setInviteInput] = useState(pendingInviteCode);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const handleGoogleLogin = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      setAuthError(
        (err as Error).message || 'Não foi possível fazer login com o Google.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim() || joining) return;
    setJoinError('');
    setJoining(true);
    try {
      await onJoinByCode(inviteInput);
      setInviteInput('');
    } catch (err) {
      setJoinError(
        (err as Error).message || 'Não foi possível entrar com esse convite.'
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090e1a]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/25">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                Clube dos Jogos
              </div>
              <div className="text-[11px] font-medium text-slate-400">
                Como um clube do livro, mas para zerar jogos juntos
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
                isFirebaseConfigured
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-700 bg-slate-800/80 text-slate-300'
              }`}
            >
              {isFirebaseConfigured ? (
                <>
                  <Cloud className="h-3.5 w-3.5" />
                  Online
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5" />
                  Modo Local
                </>
              )}
            </span>

            {user && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 py-1 pl-1.5 pr-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/30 text-xs font-bold text-violet-200">
                      {user.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-200 sm:inline">
                    {user.displayName}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sair da conta"
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        {authLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
            <p className="mt-3 text-sm">Verificando sua sessão...</p>
          </div>
        ) : !user ? (
          /* ---------------- LANDING PAGE (DESLOGADO) ---------------- */
          <div className="space-y-14">
            <section className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-300">
                <Sparkles className="h-3.5 w-3.5" />
                Organize seus clubes de gameplay com amigos
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Um clube do livro, só que para{' '}
                <span className="bg-gradient-to-r from-violet-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
                  zerar jogos juntos
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                Crie quantos clubes quiser, convide seus amigos, sorteie jogos com
                sistema de pesos justo para ninguém ficar de fora e registre as
                notas e reviews de cada rodada no histórico do grupo.
              </p>

              {pendingInviteCode && (
                <div className="mx-auto mt-6 max-w-md rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                  Você recebeu um convite para o clube{' '}
                  <strong className="font-mono-code text-white">
                    {pendingInviteCode}
                  </strong>
                  ! Entre com sua conta Google para participar automaticamente.
                </div>
              )}

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleLogin}
                  className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-violet-500/15 transition hover:bg-slate-100 disabled:opacity-60"
                >
                  {signingIn ? (
                    <Loader2 className="h-5 w-5 animate-spin text-slate-700" />
                  ) : (
                    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
                      />
                    </svg>
                  )}
                  {isFirebaseConfigured
                    ? 'Entrar com Google'
                    : 'Entrar no Modo Demonstração (Local)'}
                </button>
              </div>

              {authError && (
                <p className="mt-3 text-xs font-medium text-rose-400">
                  {authError}
                </p>
              )}
            </section>

            {/* 3 Feature Cards */}
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800/90 bg-[#10182b]/85 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Dices className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-white">
                  Sorteio Justo com Pesos
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Quem não é sorteado acumula peso para a próxima rodada, e quem
                  vence faz uma pausa automática para todo mundo ter sua vez.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800/90 bg-[#10182b]/85 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Users className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-white">
                  Múltiplos Clubes & Convites
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Participe de vários grupos ao mesmo tempo, escolha um ícone para
                  cada clube, defina a periodicidade e promova outros admins.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800/90 bg-[#10182b]/85 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <MessageSquareText className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-white">
                  Histórico & Reviews do Grupo
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Guarde todos os jogos já zerados pelo clube com banners, notas
                  médias, tempo de jogo e comentários de cada participante.
                </p>
              </div>
            </section>
          </div>
        ) : (
          /* ---------------- DASHBOARD LOGADO (MEUS CLUBES) ---------------- */
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Olá, {user.displayName.split(' ')[0]}!
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Escolha um dos seus clubes abaixo, crie um novo ou entre por convite.
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400"
              >
                <Plus className="h-4 w-4" />
                Criar Novo Clube
              </button>
            </div>

            {/* Entrar por código de convite */}
            <form
              onSubmit={handleJoinSubmit}
              className="rounded-2xl border border-slate-800 bg-[#10182b]/90 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-200 sm:shrink-0">
                  <KeyRound className="h-4 w-4 text-amber-400" />
                  Entrar em um clube existente:
                </div>
                <div className="flex flex-1 gap-2">
                  <input
                    type="text"
                    value={inviteInput}
                    onChange={(e) => {
                      setInviteInput(e.target.value);
                      setJoinError('');
                    }}
                    placeholder="Cole o código (ex: JOGO42) ou link de convite..."
                    className="font-mono-code flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition focus:border-amber-400 sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={joining || !inviteInput.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                  >
                    {joining ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                    Entrar
                  </button>
                </div>
              </div>
              {joinError && (
                <p className="mt-2 text-xs font-medium text-rose-400">
                  {joinError}
                </p>
              )}
            </form>

            {/* Lista de Clubes */}
            <section className="space-y-4">
              {clubsError && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200">
                  {clubsError}
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                  Meus Clubes ({clubs.length})
                </h2>
              </div>

              {clubsLoading ? (
                <div className="flex items-center gap-2 py-12 text-sm text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                  Carregando seus clubes...
                </div>
              ) : clubs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
                  <Gamepad2 className="mx-auto h-10 w-10 text-violet-400/70" />
                  <h3 className="mt-3 text-base font-bold text-white">
                    Você ainda não participa de nenhum clube
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
                    Crie o seu primeiro clube agora mesmo ou cole o código de
                    convite de um amigo no campo acima.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenCreateModal}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-400"
                  >
                    <Plus className="h-4 w-4" />
                    Criar meu primeiro clube
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {clubs.map((club) => {
                    const isAdmin = club.adminIds.includes(user.uid);
                    const activeCount = club.activeGameIds.filter(Boolean).length;
                    const byId = new Map(club.history.map((h) => [h.id, h]));
                    const firstActive = club.activeGameIds
                      .map((id) => (id ? byId.get(id) : null))
                      .find(Boolean);

                    return (
                      <button
                        key={club.id}
                        type="button"
                        onClick={() => onSelectClub(club.id)}
                        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#10182b]/90 p-5 text-left transition hover:border-violet-400/50 hover:bg-[#131d35]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <ClubIconBadge icon={club.icon} size="md" />
                              <div className="min-w-0">
                                <h3 className="truncate text-base font-extrabold text-white group-hover:text-violet-200">
                                  {club.name}
                                </h3>
                                <p className="text-[11px] text-slate-400">
                                  {formatFrequencyShort(club.settings.schedule)} •{' '}
                                  {club.settings.schedule.durationDays}d
                                </p>
                              </div>
                            </div>

                            {isAdmin && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                <Crown className="h-2.5 w-2.5" />
                                Admin
                              </span>
                            )}
                          </div>

                          {firstActive && (
                            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2">
                              {firstActive.bannerUrl && (
                                <img
                                  src={firstActive.bannerUrl}
                                  alt={firstActive.gameName}
                                  className="h-9 w-16 shrink-0 rounded-md object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                  Em andamento
                                </div>
                                <div className="truncate text-xs font-bold text-slate-200">
                                  {firstActive.gameName}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5 text-slate-500" />
                              {club.memberIds.length}{' '}
                              {club.memberIds.length === 1 ? 'membro' : 'membros'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Gamepad2 className="h-3.5 w-3.5 text-slate-500" />
                              {activeCount}/
                              {club.settings.schedule.simultaneousGames} ativos
                            </span>
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-violet-300" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
