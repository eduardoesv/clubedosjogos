import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Crown,
  Dices,
  Edit3,
  Gamepad2,
  History,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  List,
  Loader2,
  MessageSquareText,
  Pin,
  Plus,
  RefreshCw,
  Scale,
  Settings,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { deleteClub, saveClub } from '../services/clubs';
import { fetchGameDetails } from '../services/gameBanner';
import type {
  ClubDocument,
  DrawRecord,
  GameMetadata,
  GameReview,
  MemberSlot,
  UserProfile,
} from '../types';
import { ClubIconBadge } from '../utils/clubIcons';
import { getClubTheme } from '../utils/clubThemes';
import {
  formatDateBR,
  formatExpirationDateBR,
  formatHours,
  formatRating,
  formatScheduleSummary,
  formatWeight,
  getDaysRemaining,
  getEligibleSlots,
  getNextDrawDate,
  getReviewStats,
  getSlotChancePercent,
  isSlotEligible,
  normalizeActiveGameIds,
} from '../utils/raffle';
import { ClubSettingsModal } from './ClubSettingsModal';
import { DrawModal } from './DrawModal';
import { GameAutocompleteInput } from './GameAutocompleteInput';
import { InviteModal } from './InviteModal';
import { ManualGameModal } from './ManualGameModal';
import {
  ActiveGameGenres,
  ActiveGameTopMeta,
  MetacriticBadge,
  PlatformIcons,
} from './PlatformIcons';
import { ReviewModal } from './ReviewModal';

const VIEW_MODE_STORAGE_KEY = 'clube_dos_jogos_slots_view';

interface ClubPageProps {
  club: ClubDocument;
  currentUser: UserProfile;
  onBack: () => void;
}

export function ClubPage({ club, currentUser, onBack }: ClubPageProps) {
  const isAdmin = club.adminIds.includes(currentUser.uid);
  const theme = getClubTheme(club.theme);
  const [syncError, setSyncError] = useState('');

  const [slotsViewMode, setSlotsViewMode] = useState<'list' | 'grid'>(() => {
    try {
      return localStorage.getItem(VIEW_MODE_STORAGE_KEY) === 'grid'
        ? 'grid'
        : 'list';
    } catch {
      return 'list';
    }
  });

  // Modals
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [drawTargetSlot, setDrawTargetSlot] = useState<number | null>(null);
  const [showDrawModal, setShowDrawModal] = useState(false);
  const [manualTargetSlot, setManualTargetSlot] = useState<number | null>(null);
  const [reviewRecordId, setReviewRecordId] = useState<string | null>(null);

  // Add participant form
  const [newPerson, setNewPerson] = useState('');
  const [newMemberUid, setNewMemberUid] = useState<string>('');
  const [newGame, setNewGame] = useState('');
  const [newGameBanner, setNewGameBanner] = useState('');
  const [newGameMeta, setNewGameMeta] = useState<GameMetadata | undefined>(
    undefined
  );
  const [isAdding, setIsAdding] = useState(false);

  // Self-enrollment form for non-admin members without a slot yet
  const [selfGame, setSelfGame] = useState('');
  const [selfGameBanner, setSelfGameBanner] = useState('');
  const [selfGameMeta, setSelfGameMeta] = useState<GameMetadata | undefined>(
    undefined
  );
  const [isSelfAdding, setIsSelfAdding] = useState(false);

  // Inline edit state
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [editPerson, setEditPerson] = useState('');
  const [editGame, setEditGame] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [editBannerUrl, setEditBannerUrl] = useState('');
  const [editGameMeta, setEditGameMeta] = useState<GameMetadata | undefined>(
    undefined
  );
  const [fetchingEditBanner, setFetchingEditBanner] = useState(false);

  // Quick fill empty slot state
  const [fillingSlotId, setFillingSlotId] = useState<string | null>(null);
  const [quickGameName, setQuickGameName] = useState('');
  const [quickGameBanner, setQuickGameBanner] = useState('');
  const [quickGameMeta, setQuickGameMeta] = useState<GameMetadata | undefined>(
    undefined
  );
  const [isQuickFilling, setIsQuickFilling] = useState(false);

  const backfilledMetaKeysRef = useRef<Set<string>>(new Set());
  const clubRef = useRef(club);
  clubRef.current = club;

  const handleChangeViewMode = (mode: 'list' | 'grid') => {
    setSlotsViewMode(mode);
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.title = `${club.name} — Clube dos Jogos`;
    return () => {
      document.title = 'Clube dos Jogos — Zere jogos em grupo';
    };
  }, [club.name]);

  // Preenche metadados (plataformas, metacritic, genero) de jogos ja cadastrados sem meta (usando cache)
  useEffect(() => {
    if (!isAdmin) return;

    const missingSlots = club.slots.filter(
      (s) =>
        s.gameName.trim().length > 0 &&
        !s.gameMeta &&
        !backfilledMetaKeysRef.current.has(`slot:${s.id}:${s.gameName.trim()}`)
    );
    const activeIdsSet = new Set(club.activeGameIds.filter(Boolean));
    const missingActive = club.history.filter(
      (h) =>
        activeIdsSet.has(h.id) &&
        h.gameName.trim().length > 0 &&
        !h.gameMeta &&
        !backfilledMetaKeysRef.current.has(`hist:${h.id}:${h.gameName.trim()}`)
    );

    if (missingSlots.length === 0 && missingActive.length === 0) return;

    missingSlots.forEach((s) =>
      backfilledMetaKeysRef.current.add(`slot:${s.id}:${s.gameName.trim()}`)
    );
    missingActive.forEach((h) =>
      backfilledMetaKeysRef.current.add(`hist:${h.id}:${h.gameName.trim()}`)
    );

    let cancelled = false;

    (async () => {
      const slotUpdates = new Map<string, { bannerUrl?: string; meta: GameMetadata }>();
      const histUpdates = new Map<string, { bannerUrl?: string; meta: GameMetadata }>();

      await Promise.all([
        ...missingSlots.map(async (s) => {
          const details = await fetchGameDetails(s.gameName);
          if (details.meta) {
            slotUpdates.set(s.id, {
              bannerUrl: details.bannerUrl ?? undefined,
              meta: details.meta,
            });
          }
        }),
        ...missingActive.map(async (h) => {
          const details = await fetchGameDetails(h.gameName);
          if (details.meta) {
            histUpdates.set(h.id, {
              bannerUrl: details.bannerUrl ?? undefined,
              meta: details.meta,
            });
          }
        }),
      ]);

      if (cancelled || (slotUpdates.size === 0 && histUpdates.size === 0)) return;

      const latest = clubRef.current;
      await saveClub({
        ...latest,
        slots: latest.slots.map((s) => {
          const upd = slotUpdates.get(s.id);
          if (!upd || s.gameMeta) return s;
          return {
            ...s,
            gameMeta: upd.meta,
            ...(!s.bannerUrl && upd.bannerUrl ? { bannerUrl: upd.bannerUrl } : {}),
          };
        }),
        history: latest.history.map((h) => {
          const upd = histUpdates.get(h.id);
          if (!upd || h.gameMeta) return h;
          return {
            ...h,
            gameMeta: upd.meta,
            ...(!h.bannerUrl && upd.bannerUrl ? { bannerUrl: upd.bannerUrl } : {}),
          };
        }),
      }).catch(() => {});
    })();

    return () => {
      cancelled = true;
    };
  }, [club.slots, club.history, club.activeGameIds, isAdmin]);

  const persistClub = async (next: ClubDocument) => {
    try {
      await saveClub(next);
      setSyncError('');
    } catch (err) {
      setSyncError(
        `Não foi possível salvar: ${(err as Error).message || 'erro desconhecido'}`
      );
    }
  };

  const eligibleSlots = useMemo(
    () => getEligibleSlots(club.slots),
    [club.slots]
  );

  const cooldownSlots = useMemo(
    () => club.slots.filter((s) => s.weight === 0),
    [club.slots]
  );
  const cooldownCount = cooldownSlots.length;

  const emptySlotCount = useMemo(
    () => club.slots.filter((s) => s.gameName.trim().length === 0).length,
    [club.slots]
  );

  const simultaneousCount = club.settings.schedule.simultaneousGames;
  const defaultDurationDays = club.settings.schedule.durationDays;

  const activeRecords = useMemo<Array<DrawRecord | null>>(() => {
    const byId = new Map(club.history.map((h) => [h.id, h]));
    return Array.from({ length: simultaneousCount }, (_, idx) => {
      const id = club.activeGameIds[idx];
      return id ? (byId.get(id) ?? null) : null;
    });
  }, [club.activeGameIds, club.history, simultaneousCount]);

  const activeSlotByRecordId = useMemo(() => {
    const map = new Map<string, number>();
    activeRecords.forEach((rec, idx) => {
      if (rec) map.set(rec.id, idx);
    });
    return map;
  }, [activeRecords]);

  const activeReviewRecord = useMemo(
    () =>
      reviewRecordId
        ? (club.history.find((h) => h.id === reviewRecordId) ?? null)
        : null,
    [reviewRecordId, club.history]
  );

  const clubMembersList = useMemo(
    () =>
      club.memberIds
        .map((uid) => club.members[uid])
        .filter(Boolean)
        .sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [club.memberIds, club.members]
  );

  const slotsMemberUids = useMemo(
    () => new Set(club.slots.map((s) => s.memberUid).filter(Boolean)),
    [club.slots]
  );

  const slotsPersonNamesLower = useMemo(
    () => new Set(club.slots.map((s) => s.personName.trim().toLowerCase())),
    [club.slots]
  );

  const availableGoogleMembers = useMemo(
    () =>
      clubMembersList.filter(
        (m) =>
          !slotsMemberUids.has(m.uid) &&
          !slotsPersonNamesLower.has(m.displayName.trim().toLowerCase())
      ),
    [clubMembersList, slotsMemberUids, slotsPersonNamesLower]
  );

  const participantNames = useMemo(
    () =>
      Array.from(
        new Set([
          ...club.slots.map((s) => s.personName.trim()),
          ...Object.values(club.members).map((m) => m.displayName.trim()),
        ].filter(Boolean))
      ),
    [club.slots, club.members]
  );

  const nextDrawDateLabel = useMemo(() => {
    const latestDrawIso = club.history[0]?.drawnAt;
    return formatDateBR(
      getNextDrawDate(club.settings.schedule, latestDrawIso).toISOString()
    );
  }, [club.settings.schedule, club.history]);

  const openDrawModalFor = (slotIndex: number) => {
    setDrawTargetSlot(slotIndex);
    setShowDrawModal(true);
  };

  const handleClearActiveSlot = async (slotIndex: number) => {
    if (!isAdmin) return;
    const current = activeRecords[slotIndex];
    if (!current) return;
    const confirmed = window.confirm(
      `Liberar a Vaga ${slotIndex + 1} (${current.gameName})? O registro continuará salvo no Histórico.`
    );
    if (!confirmed) return;

    const nextIds = normalizeActiveGameIds(
      club.activeGameIds,
      simultaneousCount
    );
    nextIds[slotIndex] = null;

    await persistClub({
      ...club,
      activeGameIds: nextIds,
    });
  };

  const isOwnSlot = (slot: MemberSlot): boolean => {
    if (slot.memberUid && slot.memberUid === currentUser.uid) return true;
    if (
      !slot.memberUid &&
      slot.personName.trim().toLowerCase() ===
        currentUser.displayName.trim().toLowerCase()
    ) {
      return true;
    }
    return false;
  };

  const mySlot = useMemo(
    () =>
      club.slots.find(
        (s) =>
          s.memberUid === currentUser.uid ||
          (!s.memberUid &&
            s.personName.trim().toLowerCase() ===
              currentUser.displayName.trim().toLowerCase())
      ) ?? null,
    [club.slots, currentUser.uid, currentUser.displayName]
  );

  const handleSelfAddSlot = async (e: FormEvent) => {
    e.preventDefault();
    if (isSelfAdding || mySlot) return;
    const gameTrim = selfGame.trim();
    if (!gameTrim) return;

    setIsSelfAdding(true);
    try {
      let bannerUrl: string | null = selfGameBanner || null;
      let gameMeta = selfGameMeta;
      if (!bannerUrl || !gameMeta) {
        const details = await fetchGameDetails(gameTrim);
        if (!bannerUrl && details.bannerUrl) bannerUrl = details.bannerUrl;
        if (!gameMeta && details.meta) gameMeta = details.meta;
      }

      const latest = clubRef.current;
      const slot: MemberSlot = {
        id: crypto.randomUUID(),
        personName: currentUser.displayName,
        memberUid: currentUser.uid,
        ...(currentUser.photoURL
          ? { memberPhotoURL: currentUser.photoURL }
          : {}),
        gameName: gameTrim,
        ...(bannerUrl ? { bannerUrl } : {}),
        ...(gameMeta ? { gameMeta } : {}),
        weight: 1,
        createdAt: Date.now(),
      };

      await persistClub({
        ...latest,
        slots: [...latest.slots, slot],
      });
      setSelfGame('');
      setSelfGameBanner('');
      setSelfGameMeta(undefined);
    } finally {
      setIsSelfAdding(false);
    }
  };

  const handleAddSlot = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin || isAdding) return;
    const personTrim = newPerson.trim();
    const gameTrim = newGame.trim();
    if (!personTrim) return;

    setIsAdding(true);
    try {
      let bannerUrl: string | null = newGameBanner || null;
      let gameMeta = newGameMeta;
      if (gameTrim && (!bannerUrl || !gameMeta)) {
        const details = await fetchGameDetails(gameTrim);
        if (!bannerUrl && details.bannerUrl) bannerUrl = details.bannerUrl;
        if (!gameMeta && details.meta) gameMeta = details.meta;
      }
      const latest = clubRef.current;
      const matchedMember =
        (newMemberUid ? latest.members[newMemberUid] : undefined) ??
        clubMembersList.find(
          (m) =>
            m.displayName.trim().toLowerCase() === personTrim.toLowerCase()
        );

      const slot: MemberSlot = {
        id: crypto.randomUUID(),
        personName: personTrim,
        ...(matchedMember ? { memberUid: matchedMember.uid } : {}),
        ...(matchedMember?.photoURL
          ? { memberPhotoURL: matchedMember.photoURL }
          : {}),
        gameName: gameTrim,
        ...(bannerUrl ? { bannerUrl } : {}),
        ...(gameMeta ? { gameMeta } : {}),
        weight: 1,
        createdAt: Date.now(),
      };

      await persistClub({
        ...latest,
        slots: [...latest.slots, slot],
      });
      setNewPerson('');
      setNewMemberUid('');
      setNewGame('');
      setNewGameBanner('');
      setNewGameMeta(undefined);
    } finally {
      setIsAdding(false);
    }
  };

  const startEditingSlot = (slot: MemberSlot) => {
    setFillingSlotId(null);
    setEditingSlotId(slot.id);
    setEditPerson(slot.personName);
    setEditGame(slot.gameName);
    setEditWeight(String(slot.weight));
    setEditBannerUrl(slot.bannerUrl ?? '');
    setEditGameMeta(slot.gameMeta);
  };

  const handleRefreshEditBanner = async () => {
    const trimmed = editGame.trim();
    if (!trimmed) {
      setEditBannerUrl('');
      setEditGameMeta(undefined);
      return;
    }
    setFetchingEditBanner(true);
    try {
      const details = await fetchGameDetails(trimmed);
      setEditBannerUrl(details.bannerUrl ?? '');
      if (details.meta) setEditGameMeta(details.meta);
    } finally {
      setFetchingEditBanner(false);
    }
  };

  const handleSaveSlotEdit = async (slot: MemberSlot) => {
    const canEditThisSlot = isAdmin || isOwnSlot(slot);
    if (!canEditThisSlot) return;
    const personTrim = isAdmin ? editPerson.trim() : slot.personName;
    if (!personTrim) return;

    const gameTrim = editGame.trim();
    const parsedWeight = Number(editWeight.replace(',', '.'));
    const safeWeight = isAdmin
      ? Number.isFinite(parsedWeight) && parsedWeight >= 0
        ? Number(parsedWeight.toFixed(2))
        : 1
      : slot.weight;

    let finalBanner = editBannerUrl.trim();
    let finalMeta = editGameMeta;
    const gameChanged = gameTrim !== slot.gameName.trim();

    if (!gameTrim) {
      finalBanner = '';
      finalMeta = undefined;
    } else if (
      (gameChanged && finalBanner === (slot.bannerUrl ?? '')) ||
      !finalBanner ||
      !finalMeta
    ) {
      const details = await fetchGameDetails(gameTrim);
      if (gameChanged || !finalBanner) {
        finalBanner = details.bannerUrl ?? finalBanner;
      }
      if (gameChanged || !finalMeta) {
        finalMeta = details.meta ?? finalMeta;
      }
    }

    const latest = clubRef.current;
    await persistClub({
      ...latest,
      slots: latest.slots.map((s) => {
        if (s.id !== slot.id) return s;
        const { bannerUrl: _old, gameMeta: _oldMeta, ...rest } = s;
        return {
          ...rest,
          personName: personTrim,
          gameName: gameTrim,
          weight: safeWeight,
          ...(finalBanner ? { bannerUrl: finalBanner } : {}),
          ...(finalMeta ? { gameMeta: finalMeta } : {}),
        };
      }),
    });
    setEditingSlotId(null);
  };

  const handleQuickFillSubmit = async (e: FormEvent, slot: MemberSlot) => {
    e.preventDefault();
    if ((!isAdmin && !isOwnSlot(slot)) || isQuickFilling) return;
    const trimmed = quickGameName.trim();
    if (!trimmed) return;

    setIsQuickFilling(true);
    try {
      let bannerUrl: string | null = quickGameBanner || null;
      let gameMeta = quickGameMeta;
      if (!bannerUrl || !gameMeta) {
        const details = await fetchGameDetails(trimmed);
        if (!bannerUrl && details.bannerUrl) bannerUrl = details.bannerUrl;
        if (!gameMeta && details.meta) gameMeta = details.meta;
      }
      const latest = clubRef.current;

      await persistClub({
        ...latest,
        slots: latest.slots.map((s) => {
          if (s.id !== slot.id) return s;
          const { bannerUrl: _old, gameMeta: _oldMeta, ...rest } = s;
          return {
            ...rest,
            gameName: trimmed,
            ...(bannerUrl ? { bannerUrl } : {}),
            ...(gameMeta ? { gameMeta } : {}),
          };
        }),
      });
      setFillingSlotId(null);
      setQuickGameName('');
      setQuickGameBanner('');
      setQuickGameMeta(undefined);
    } finally {
      setIsQuickFilling(false);
    }
  };

  const handleDeleteSlot = async (slot: MemberSlot) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(
      `Remover "${slot.personName}" da lista de participantes?`
    );
    if (!confirmed) return;

    await persistClub({
      ...club,
      slots: club.slots.filter((s) => s.id !== slot.id),
    });
  };

  const handleDeleteHistoryItem = async (id: string, gameName: string) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(
      `Remover "${gameName}" do histórico? (Isso não altera os pesos atuais.)`
    );
    if (!confirmed) return;

    const nextActiveIds = club.activeGameIds.map((activeId) =>
      activeId === id ? null : activeId
    );

    await persistClub({
      ...club,
      history: club.history.filter((h) => h.id !== id),
      activeGameIds: nextActiveIds,
    });
  };

  const handleAddReview = async (recordId: string, review: GameReview) => {
    const latest = clubRef.current;
    await persistClub({
      ...latest,
      history: latest.history.map((h) =>
        h.id === recordId
          ? { ...h, reviews: [review, ...(h.reviews ?? [])] }
          : h
      ),
    });
  };

  const handleDeleteReview = async (recordId: string, reviewId: string) => {
    const latest = clubRef.current;
    await persistClub({
      ...latest,
      history: latest.history.map((h) =>
        h.id === recordId
          ? {
              ...h,
              reviews: (h.reviews ?? []).filter((r) => r.id !== reviewId),
            }
          : h
      ),
    });
  };

  const handleRegenerateInvite = async (newCode: string) => {
    await persistClub({
      ...club,
      inviteCode: newCode,
    });
  };

  const handleDeleteClub = async () => {
    await deleteClub(club.id);
    onBack();
  };

  return (
    <div className="min-h-screen pb-16" style={theme.pageBgStyle}>
      {/* Top Club Header */}
      <header
        className={`sticky top-0 z-30 border-b ${theme.headerBorder} bg-[#090e1a]/85 backdrop-blur-md`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              title="Voltar para Meus Clubes"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Clubes</span>
            </button>

            <ClubIconBadge icon={club.icon} size="md" />

            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                {club.name}
              </h1>
              <p className="truncate text-[11px] font-medium text-slate-400">
                {formatScheduleSummary(club.settings.schedule)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowInviteModal(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${theme.accentOutlineButton}`}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Convidar</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:text-white"
              >
                <Settings className={`h-4 w-4 ${theme.accentIcon}`} />
                <span className="hidden sm:inline">Configurações</span>
              </button>
            )}

            <div
              title={
                isAdmin
                  ? `${currentUser.displayName} (Admin do clube)`
                  : `${currentUser.displayName} (Membro)`
              }
              className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 py-1 pl-1.5 pr-2.5"
            >
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName}
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/30 text-xs font-bold text-violet-200">
                  {currentUser.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              {isAdmin && (
                <Crown className="h-3.5 w-3.5 text-amber-400" />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 pt-6 sm:px-6">
        {syncError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200">
            {syncError}
          </div>
        )}

        {/* Hero: Jogos em Andamento */}
        <section
          className={`relative rounded-2xl border ${theme.heroBorder} bg-gradient-to-br ${theme.heroBg} p-5 sm:p-6`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${theme.pillBadge}`}
            >
              <Trophy className="h-3.5 w-3.5" />
              Jogos em Andamento • {simultaneousCount}{' '}
              {simultaneousCount === 1 ? 'Jogo' : 'Jogos'}
            </span>

            {/* Métricas horizontais compactas */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-slate-300">
                <span className="font-mono-code font-bold text-emerald-400">
                  {eligibleSlots.length}
                </span>
                <span className="text-[11px] text-slate-400">Elegíveis</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-slate-300">
                <span className="font-mono-code font-bold text-amber-400">
                  {emptySlotCount}
                </span>
                <span className="text-[11px] text-slate-400">Em branco</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-slate-300">
                <span className="font-mono-code font-bold text-sky-400">
                  +{club.settings.weightStep === 0.5 ? '0,5' : '1'}
                </span>
                <span className="text-[11px] text-slate-400">Peso/rodada</span>
              </span>

              {cooldownCount > 0 && (
                <div className="group relative inline-flex">
                  <span
                    tabIndex={0}
                    className="inline-flex cursor-help items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 outline-none focus:ring-2 focus:ring-rose-400/40"
                  >
                    <span className="font-mono-code font-bold">
                      {cooldownCount}
                    </span>
                    <span>em pausa</span>
                  </span>

                  <div
                    role="tooltip"
                    className="pointer-events-none invisible absolute left-1/2 top-full z-40 mt-2 w-52 -translate-x-1/2 rounded-xl border border-rose-500/30 bg-[#0d1527]/95 p-3 text-left opacity-0 shadow-2xl backdrop-blur-md transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      Fora deste sorteio (Peso 0)
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {cooldownSlots.map((slot) => (
                        <li
                          key={slot.id}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-200"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                          <span className="truncate">{slot.personName}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <span className="font-mono-code inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className={`h-3.5 w-3.5 ${theme.accentIcon}`} />
              Próximo sorteio: {nextDrawDateLabel}
            </span>
          </div>

          <div
            className={`mt-4 grid gap-4 ${
              simultaneousCount === 1
                ? 'grid-cols-1'
                : simultaneousCount === 3
                  ? 'sm:grid-cols-2 lg:grid-cols-3'
                  : 'sm:grid-cols-2'
            }`}
          >
            {activeRecords.map((record, slotIndex) => {
              const accentClass =
                slotIndex === 0
                  ? theme.slotOneCard
                  : slotIndex === 1
                    ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                    : 'border-amber-400/30 bg-amber-500/[0.05]';

              const badgeClass =
                slotIndex === 0
                  ? theme.slotOneBadge
                  : slotIndex === 1
                    ? 'bg-emerald-500/90 text-slate-950'
                    : 'bg-amber-500/90 text-slate-950';

              if (!record) {
                return (
                  <div
                    key={slotIndex}
                    className="flex min-h-[240px] flex-col justify-between rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        Vaga {slotIndex + 1}
                      </span>
                      <span className="text-[11px] text-slate-500">Livre</span>
                    </div>

                    <div className="my-5 text-center">
                      <p className="text-sm font-semibold text-slate-300">
                        Nenhum jogo em andamento
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Sorteie um jogo para ocupar esta vaga por{' '}
                        {defaultDurationDays} dias.
                      </p>
                    </div>

                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={eligibleSlots.length === 0}
                          onClick={() => openDrawModalFor(slotIndex)}
                          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 ${theme.accentButton}`}
                        >
                          <Dices className="h-4 w-4" />
                          Sortear Vaga {slotIndex + 1}
                        </button>
                        <button
                          type="button"
                          onClick={() => setManualTargetSlot(slotIndex)}
                          title="Definir jogo manualmente sem sortear"
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${theme.accentOutlineButton}`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                          Manual
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              const duration = record.durationDays ?? defaultDurationDays;
              const daysLeft = getDaysRemaining(record.drawnAt, duration);
              const expiresAt = formatExpirationDateBR(record.drawnAt, duration);

              return (
                <div
                  key={slotIndex}
                  className={`flex flex-col overflow-hidden rounded-xl border ${accentClass}`}
                >
                  <div className="relative h-40 w-full overflow-hidden bg-slate-900 sm:h-48">
                    {record.bannerUrl ? (
                      <img
                        src={record.bannerUrl}
                        alt={record.gameName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-600">
                        <Gamepad2 className="h-9 w-9" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e1629] via-[#0e1629]/25 to-transparent" />

                    <div className="absolute inset-x-3 top-2.5 flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-mono-code rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${badgeClass}`}
                        >
                          Vaga {slotIndex + 1} • Rodada #
                          {String(record.roundNumber).padStart(2, '0')}
                        </span>

                        {record.isManual && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-indigo-300/40 bg-indigo-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                            <Pin className="h-2.5 w-2.5" />
                            Manual
                          </span>
                        )}
                      </div>

                      <div className="flex items-start gap-1.5">
                        <MetacriticBadge score={record.gameMeta?.metacritic} />
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleClearActiveSlot(slotIndex)}
                            title={`Liberar Vaga ${slotIndex + 1}`}
                            className="rounded-md bg-slate-950/75 p-1.5 text-slate-300 backdrop-blur-sm transition hover:bg-rose-600 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <span className="font-mono-code absolute bottom-2 right-3 rounded bg-slate-950/75 px-2 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur-sm">
                      {daysLeft > 0 ? `${daysLeft}d restantes` : 'Prazo encerrado'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-1.5">
                      {record.gameMeta?.platforms &&
                        record.gameMeta.platforms.length > 0 && (
                          <PlatformIcons
                            platforms={record.gameMeta.platforms}
                            size="sm"
                            className="mb-1"
                          />
                        )}

                      <div className="flex items-center justify-between gap-2">
                        <h3 className="min-w-0 flex-1 truncate text-lg font-extrabold leading-none tracking-tight text-white">
                          {record.gameName}
                        </h3>
                        <ActiveGameTopMeta meta={record.gameMeta} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-300">
                          Indicado por{' '}
                          <strong className="text-amber-300">
                            {record.personName}
                          </strong>
                        </p>
                        <ActiveGameGenres meta={record.gameMeta} />
                      </div>

                      <div className="font-mono-code text-[11px] text-slate-400">
                        {formatDateBR(record.drawnAt)} → {expiresAt}
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="mt-3.5 flex gap-2">
                        <button
                          type="button"
                          disabled={eligibleSlots.length === 0}
                          onClick={() => openDrawModalFor(slotIndex)}
                          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold shadow-md transition disabled:cursor-not-allowed disabled:opacity-40 ${theme.accentButton}`}
                        >
                          <Dices className="h-4 w-4" />
                          Sortear Vaga {slotIndex + 1}
                        </button>
                        <button
                          type="button"
                          onClick={() => setManualTargetSlot(slotIndex)}
                          title="Definir jogo manualmente sem sortear"
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${theme.accentOutlineButton}`}
                        >
                          <Pin className="h-3.5 w-3.5" />
                          Manual
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Content: Lista de Participantes e Jogos (9 cols) + Histórico (3 cols) */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Lista de Participantes e Jogos */}
          <section className="space-y-4 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gamepad2 className={`h-5 w-5 ${theme.accentIcon}`} />
                <h2 className="text-lg font-bold text-white">
                  Lista de Participantes e Jogos ({club.slots.length})
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="hidden text-xs text-slate-400 sm:inline">
                  1 vaga por pessoa • sem limite
                </span>
                <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-0.5">
                  <button
                    type="button"
                    onClick={() => handleChangeViewMode('list')}
                    title="Visualização em lista"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      slotsViewMode === 'list'
                        ? theme.viewToggleActive
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    Lista
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeViewMode('grid')}
                    title="Visualização em grade"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      slotsViewMode === 'grid'
                        ? theme.viewToggleActive
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grade
                  </button>
                </div>
              </div>
            </div>

            {/* Add participant form (Admins) */}
            {isAdmin && (
              <form
                onSubmit={handleAddSlot}
                className={`rounded-2xl border ${theme.accentBorder} bg-[#10182b] p-4`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${theme.accentText}`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Adicionar Participante & Jogo
                  </div>
                  {availableGoogleMembers.length > 0 && (
                    <span className="text-[11px] text-slate-400">
                      Clique em um membro do clube ou digite um nome
                    </span>
                  )}
                </div>

                {/* Membros do clube (Google) ainda sem vaga na lista */}
                {availableGoogleMembers.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {availableGoogleMembers.map((member) => {
                      const selected = newMemberUid === member.uid;
                      return (
                        <button
                          key={member.uid}
                          type="button"
                          onClick={() => {
                            setNewMemberUid(member.uid);
                            setNewPerson(member.displayName);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-semibold transition ${
                            selected
                              ? theme.memberChipActive
                              : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500 hover:text-white'
                          }`}
                        >
                          {member.photoURL ? (
                            <img
                              src={member.photoURL}
                              alt={member.displayName}
                              className="h-5 w-5 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-500/30 text-[10px] font-bold text-violet-200">
                              {member.displayName.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <span>{member.displayName}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    list="club-google-members"
                    value={newPerson}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewPerson(val);
                      const exact = clubMembersList.find(
                        (m) =>
                          m.displayName.trim().toLowerCase() ===
                          val.trim().toLowerCase()
                      );
                      setNewMemberUid(exact ? exact.uid : '');
                    }}
                    placeholder="Escolha um membro ou digite o nome"
                    required
                    className="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-400 sm:col-span-4"
                  />
                  <datalist id="club-google-members">
                    {clubMembersList.map((m) => (
                      <option key={m.uid} value={m.displayName} />
                    ))}
                  </datalist>
                  <GameAutocompleteInput
                    value={newGame}
                    selectedBannerUrl={newGameBanner}
                    placeholder="Digite o jogo e escolha da lista..."
                    className="sm:col-span-5"
                    inputClassName="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-400"
                    onChange={(name, banner, meta) => {
                      setNewGame(name);
                      if (banner !== undefined) {
                        setNewGameBanner(banner);
                      } else {
                        setNewGameBanner('');
                      }
                      setNewGameMeta(meta);
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isAdding}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-60 sm:col-span-3 ${theme.accentButton}`}
                  >
                    {isAdding ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {isAdding ? 'Buscando...' : 'Adicionar'}
                  </button>
                </div>
              </form>
            )}

            {/* Self-enrollment form for non-admin members who don't have a slot yet */}
            {!isAdmin && !mySlot && (
              <form
                onSubmit={handleSelfAddSlot}
                className={`rounded-2xl border ${theme.accentBorder} bg-[#10182b] p-4`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${theme.accentText}`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Inscrever Meu Jogo
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    {currentUser.photoURL && (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName}
                        className="h-4 w-4 rounded-full object-cover"
                      />
                    )}
                    <span>{currentUser.displayName}</span>
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-12">
                  <GameAutocompleteInput
                    value={selfGame}
                    selectedBannerUrl={selfGameBanner}
                    placeholder="Digite o jogo que você quer indicar e escolha da lista..."
                    className="sm:col-span-9"
                    inputClassName="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-400"
                    onChange={(name, banner, meta) => {
                      setSelfGame(name);
                      if (banner !== undefined) {
                        setSelfGameBanner(banner);
                      } else {
                        setSelfGameBanner('');
                      }
                      setSelfGameMeta(meta);
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isSelfAdding || !selfGame.trim()}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-60 sm:col-span-3 ${theme.accentButton}`}
                  >
                    {isSelfAdding ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {isSelfAdding ? 'Inscrevendo...' : 'Inscrever Jogo'}
                  </button>
                </div>
              </form>
            )}

            {/* Slots List / Grid */}
            {club.slots.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-violet-400/70" />
                <h3 className="mt-3 text-base font-bold text-slate-200">
                  A lista ainda está vazia
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {isAdmin
                    ? 'Use o formulário acima para inscrever os participantes e seus jogos.'
                    : 'Aguarde um administrador cadastrar os participantes e jogos do clube.'}
                </p>
              </div>
            ) : (
              <div
                className={
                  slotsViewMode === 'grid'
                    ? 'grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                    : 'space-y-3'
                }
              >
                {club.slots.map((slot) => {
                  const eligible = isSlotEligible(slot);
                  const chance = getSlotChancePercent(slot, club.slots);
                  const isEmpty = slot.gameName.trim().length === 0;
                  const isCooldown = slot.weight === 0;
                  const ownSlot = isOwnSlot(slot);
                  const canEditSlot = isAdmin || ownSlot;
                  const isEditing = editingSlotId === slot.id;
                  const isFilling = fillingSlotId === slot.id;
                  const isGrid = slotsViewMode === 'grid' && !isEditing;

                  return (
                    <div
                      key={slot.id}
                      className={`rounded-2xl border transition ${
                        isEditing && slotsViewMode === 'grid'
                          ? 'col-span-full'
                          : ''
                      } ${isGrid ? 'flex flex-col overflow-hidden' : 'p-4'} ${
                        isEmpty
                          ? 'border-dashed border-amber-500/40 bg-amber-500/[0.04]'
                          : isCooldown
                            ? 'border-slate-800 bg-slate-900/50 opacity-85'
                            : 'border-slate-800 bg-[#10182b]/90 hover:border-slate-700'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid gap-2.5 sm:grid-cols-12">
                            {isAdmin && (
                              <div className="sm:col-span-4">
                                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                                  Pessoa
                                </label>
                                <input
                                  type="text"
                                  value={editPerson}
                                  onChange={(e) => setEditPerson(e.target.value)}
                                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
                                />
                              </div>
                            )}
                            <div className={isAdmin ? 'sm:col-span-5' : 'sm:col-span-12'}>
                              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                                {isAdmin
                                  ? 'Jogo (vazio = espaço em branco)'
                                  : `Seu jogo (${slot.personName})`}
                              </label>
                              <GameAutocompleteInput
                                value={editGame}
                                selectedBannerUrl={editBannerUrl}
                                placeholder="Digite para buscar ou deixe em branco"
                                inputClassName="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
                                onChange={(name, banner, meta) => {
                                  setEditGame(name);
                                  if (banner !== undefined) {
                                    setEditBannerUrl(banner);
                                  }
                                  if (meta !== undefined) {
                                    setEditGameMeta(meta);
                                  }
                                }}
                              />
                            </div>
                            {isAdmin && (
                              <div className="sm:col-span-3">
                                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                                  Peso
                                </label>
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  value={editWeight}
                                  onChange={(e) => setEditWeight(e.target.value)}
                                  className="font-mono-code w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-violet-400"
                                />
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                              <ImageIcon className="h-3 w-3" />
                              URL do Banner (automático ou cole um link)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="url"
                                value={editBannerUrl}
                                onChange={(e) => setEditBannerUrl(e.target.value)}
                                placeholder="https://..."
                                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-violet-400"
                              />
                              <button
                                type="button"
                                disabled={fetchingEditBanner || !editGame.trim()}
                                onClick={handleRefreshEditBanner}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
                              >
                                <RefreshCw
                                  className={`h-3.5 w-3.5 ${fetchingEditBanner ? 'animate-spin' : ''}`}
                                />
                                Buscar
                              </button>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingSlotId(null)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                            >
                              <X className="h-3.5 w-3.5" />
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveSlotEdit(slot)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${theme.accentButton}`}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Salvar
                            </button>
                          </div>
                        </div>
                      ) : isGrid ? (
                        <>
                          {/* GRADE */}
                          <div className="relative h-24 w-full overflow-hidden bg-slate-900">
                            {!isEmpty && slot.bannerUrl ? (
                              <img
                                src={slot.bannerUrl}
                                alt={slot.gameName}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800/80 to-slate-900 text-slate-600">
                                <Gamepad2 className="h-7 w-7" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#10182b] via-[#10182b]/25 to-transparent" />

                            <div className="absolute inset-x-2.5 top-2 flex items-center justify-between gap-1.5">
                              {isCooldown ? (
                                <span className="rounded-full border border-rose-500/40 bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300 backdrop-blur-sm">
                                  Pausa (Peso 0)
                                </span>
                              ) : isEmpty ? (
                                <span className="rounded-full border border-amber-500/40 bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300 backdrop-blur-sm">
                                  Aguardando jogo
                                </span>
                              ) : (
                                <span className="rounded-full border border-emerald-500/40 bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur-sm">
                                  Elegível
                                </span>
                              )}

                              {canEditSlot && (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => startEditingSlot(slot)}
                                    className="rounded-md bg-slate-950/75 p-1.5 text-slate-300 backdrop-blur-sm transition hover:bg-slate-800 hover:text-amber-300"
                                    title={
                                      isAdmin
                                        ? 'Editar vaga'
                                        : 'Alterar meu jogo'
                                    }
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  {isAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSlot(slot)}
                                      className="rounded-md bg-slate-950/75 p-1.5 text-slate-300 backdrop-blur-sm transition hover:bg-rose-600 hover:text-white"
                                      title="Remover vaga"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-3">
                            <div>
                              <div className="flex items-center gap-1.5">
                                {slot.memberPhotoURL && (
                                  <img
                                    src={slot.memberPhotoURL}
                                    alt={slot.personName}
                                    className="h-4 w-4 rounded-full object-cover ring-1 ring-white/15"
                                  />
                                )}
                                <span
                                  className={`truncate text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}
                                >
                                  {slot.personName}
                                </span>
                              </div>

                              {isEmpty ? (
                                isFilling ? (
                                  <form
                                    onSubmit={(e) =>
                                      handleQuickFillSubmit(e, slot)
                                    }
                                    className="mt-2 space-y-2"
                                  >
                                    <GameAutocompleteInput
                                      autoFocus
                                      value={quickGameName}
                                      selectedBannerUrl={quickGameBanner}
                                      placeholder={`Buscar jogo de ${slot.personName}...`}
                                      inputClassName="rounded-lg border border-amber-400/50 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none"
                                      onChange={(name, banner, meta) => {
                                        setQuickGameName(name);
                                        if (banner !== undefined) {
                                          setQuickGameBanner(banner);
                                        } else {
                                          setQuickGameBanner('');
                                        }
                                        setQuickGameMeta(meta);
                                      }}
                                    />
                                    <div className="flex gap-1.5">
                                      <button
                                        type="submit"
                                        disabled={isQuickFilling}
                                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                                      >
                                        {isQuickFilling && (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        )}
                                        Confirmar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setFillingSlotId(null);
                                          setQuickGameName('');
                                        }}
                                        className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                                      >
                                        Cancelar
                                      </button>
                                    </div>
                                  </form>
                                ) : (
                                  <div className="mt-1.5 space-y-2">
                                    <p className="text-xs italic text-slate-400">
                                      [ Espaço em branco ]
                                    </p>
                                    {canEditSlot && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingSlotId(null);
                                          setFillingSlotId(slot.id);
                                          setQuickGameName('');
                                          setQuickGameBanner('');
                                        }}
                                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                        Preencher jogo
                                      </button>
                                    )}
                                  </div>
                                )
                              ) : (
                                <>
                                  <h3 className="mt-0.5 truncate text-sm font-bold text-white">
                                    {slot.gameName}
                                  </h3>
                                  {slot.gameMeta?.platforms &&
                                    slot.gameMeta.platforms.length > 0 && (
                                      <PlatformIcons
                                        platforms={slot.gameMeta.platforms}
                                        size="xs"
                                        className="mt-1.5"
                                      />
                                    )}
                                </>
                              )}
                            </div>

                            <div className="mt-3">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-mono-code inline-flex items-center gap-1 font-bold text-amber-300">
                                  <Scale className="h-3 w-3 text-amber-400" />
                                  Peso {formatWeight(slot.weight)}
                                </span>
                                <span className="font-mono-code font-semibold text-slate-400">
                                  {eligible ? `${chance.toFixed(1)}%` : '0%'}
                                </span>
                              </div>
                              {eligible && (
                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                                  <div
                                    className={`h-full rounded-full bg-gradient-to-r ${theme.progressBar} transition-all duration-500`}
                                    style={{ width: `${Math.max(chance, 2)}%` }}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* LISTA */}
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              {!isEmpty && (
                                <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/10 sm:h-16 sm:w-28">
                                  {slot.bannerUrl ? (
                                    <img
                                      src={slot.bannerUrl}
                                      alt={slot.gameName}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                                      <Gamepad2 className="h-5 w-5" />
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {slot.memberPhotoURL && (
                                    <img
                                      src={slot.memberPhotoURL}
                                      alt={slot.personName}
                                      className="h-5 w-5 rounded-full object-cover ring-1 ring-white/15"
                                    />
                                  )}
                                  <span
                                    className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}
                                  >
                                    {slot.personName}
                                  </span>

                                  {isCooldown && (
                                    <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300">
                                      Pausa (Peso 0)
                                    </span>
                                  )}
                                  {!isCooldown && isEmpty && (
                                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                                      Aguardando novo jogo
                                    </span>
                                  )}
                                  {eligible && (
                                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                                      Elegível
                                    </span>
                                  )}
                                </div>

                                {isEmpty ? (
                                  isFilling ? (
                                    <form
                                      onSubmit={(e) =>
                                        handleQuickFillSubmit(e, slot)
                                      }
                                      className="mt-2 flex flex-wrap gap-2"
                                    >
                                      <GameAutocompleteInput
                                        autoFocus
                                        value={quickGameName}
                                        selectedBannerUrl={quickGameBanner}
                                        placeholder={`Buscar novo jogo de ${slot.personName}...`}
                                        className="min-w-[200px] flex-1"
                                        inputClassName="rounded-lg border border-amber-400/50 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none"
                                        onChange={(name, banner, meta) => {
                                          setQuickGameName(name);
                                          if (banner !== undefined) {
                                            setQuickGameBanner(banner);
                                          } else {
                                            setQuickGameBanner('');
                                          }
                                          setQuickGameMeta(meta);
                                        }}
                                      />
                                      <button
                                        type="submit"
                                        disabled={isQuickFilling}
                                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60"
                                      >
                                        {isQuickFilling && (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        )}
                                        Confirmar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setFillingSlotId(null);
                                          setQuickGameName('');
                                        }}
                                        className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                                      >
                                        Cancelar
                                      </button>
                                    </form>
                                  ) : (
                                    <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                                      <span className="text-sm italic text-slate-400">
                                        [ Espaço em branco — preencher com novo jogo ]
                                      </span>
                                      {canEditSlot && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingSlotId(null);
                                            setFillingSlotId(slot.id);
                                            setQuickGameName('');
                                            setQuickGameBanner('');
                                          }}
                                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
                                        >
                                          <Plus className="h-3.5 w-3.5" />
                                          Preencher jogo
                                        </button>
                                      )}
                                    </div>
                                  )
                                ) : (
                                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                                    <h3 className="truncate text-base font-bold text-white">
                                      {slot.gameName}
                                    </h3>
                                    {slot.gameMeta?.platforms &&
                                      slot.gameMeta.platforms.length > 0 && (
                                        <PlatformIcons
                                          platforms={slot.gameMeta.platforms}
                                          size="xs"
                                        />
                                      )}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="text-right">
                                <div className="font-mono-code inline-flex items-center gap-1 rounded-lg bg-slate-800/90 px-2.5 py-1 text-xs font-bold text-amber-300">
                                  <Scale className="h-3 w-3 text-amber-400" />
                                  Peso {formatWeight(slot.weight)}
                                </div>
                                <div className="font-mono-code mt-1 text-[11px] font-semibold text-slate-400">
                                  {eligible
                                    ? `${chance.toFixed(1)}% de chance`
                                    : '0% neste sorteio'}
                                </div>
                              </div>

                              {canEditSlot && (
                                <div className="flex items-center gap-1 pl-1">
                                  <button
                                    type="button"
                                    onClick={() => startEditingSlot(slot)}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-amber-300"
                                    title={
                                      isAdmin
                                        ? 'Editar vaga'
                                        : 'Alterar meu jogo'
                                    }
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  {isAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSlot(slot)}
                                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
                                      title="Remover vaga"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {eligible && (
                            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${theme.progressBar} transition-all duration-500`}
                                style={{ width: `${Math.max(chance, 2)}%` }}
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Compact Rules Legend */}
            <div className="flex items-start gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/40 p-4 text-xs text-slate-400">
              <Info className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accentIcon}`} />
              <div className="space-y-1">
                <p className="font-semibold text-slate-200">
                  Como funcionam os pesos
                </p>
                <p>
                  Cada vaga começa com{' '}
                  <strong className="text-slate-200">peso 1</strong>. A cada
                  sorteio em que o jogo não vence, o peso aumenta em{' '}
                  <strong className="text-amber-300">
                    +{club.settings.weightStep === 0.5 ? '0,5' : '1'}
                  </strong>
                  . Quando sorteado, o jogo sai da lista deixando um espaço em
                  branco e o participante fica com{' '}
                  <strong className="text-rose-300">peso 0</strong> na rodada
                  seguinte (sem vitórias consecutivas). Depois dessa pausa, o
                  peso volta para{' '}
                  <strong className="text-emerald-300">1</strong> e continua
                  crescendo normalmente.
                </p>
              </div>
            </div>
          </section>

          {/* Right Column: Histórico (3 cols) */}
          <section className="space-y-3 lg:col-span-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className={`h-5 w-5 ${theme.accentIcon}`} />
                <h2 className="text-base font-bold text-white">
                  Histórico ({club.history.length})
                </h2>
              </div>
              <span className="text-[11px] text-slate-400">Jogos sorteados</span>
            </div>

            {club.history.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#10182b]/60 px-5 py-8 text-center">
                <Calendar className="mx-auto h-6 w-6 text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-400">
                  Nenhum jogo no histórico ainda.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {club.history.map((item) => {
                  const activeIdx = activeSlotByRecordId.get(item.id);
                  const reviewStats = getReviewStats(item.reviews);
                  const duration = item.durationDays ?? defaultDurationDays;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-[#10182b]/90 p-3 transition hover:border-slate-700"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`font-mono-code shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ring-1 ${theme.roundBadge}`}
                          >
                            Rodada #{String(item.roundNumber).padStart(2, '0')}
                          </span>
                          {activeIdx !== undefined && (
                            <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                              Vaga {activeIdx + 1}
                            </span>
                          )}
                          {item.isManual && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-300">
                              <Pin className="h-2.5 w-2.5" />
                              Manual
                            </span>
                          )}
                        </div>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteHistoryItem(item.id, item.gameName)
                            }
                            className="shrink-0 rounded p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                            title="Remover do histórico"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2.5">
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          {item.bannerUrl && (
                            <img
                              src={item.bannerUrl}
                              alt={item.gameName}
                              loading="lazy"
                              className="h-10 w-18 shrink-0 rounded-md object-cover ring-1 ring-white/10"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-bold text-white">
                              {item.gameName}
                            </h3>
                            <p className="truncate text-[11px] text-slate-400">
                              Por{' '}
                              <strong className="text-slate-200">
                                {item.personName}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setReviewRecordId(item.id)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${theme.accentOutlineButton}`}
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                          <span>
                            Reviews
                            {reviewStats.count > 0
                              ? ` (${reviewStats.count})`
                              : ''}
                          </span>
                        </button>
                      </div>

                      {(reviewStats.avgRating !== null ||
                        reviewStats.avgHours !== null) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                          {reviewStats.avgRating !== null && (
                            <span className="font-mono-code inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 font-bold text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {formatRating(reviewStats.avgRating)}/10
                            </span>
                          )}
                          {reviewStats.avgHours !== null && (
                            <span className="font-mono-code inline-flex items-center gap-1 rounded-md bg-sky-500/10 px-2 py-0.5 font-semibold text-sky-300">
                              <Clock className="h-3 w-3" />
                              Média {formatHours(reviewStats.avgHours)}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-[11px]">
                        <span className="font-mono-code inline-flex items-center gap-1 whitespace-nowrap text-slate-400">
                          <Calendar className="h-3 w-3 shrink-0 text-violet-400/80" />
                          {formatDateBR(item.drawnAt)} →{' '}
                          {formatExpirationDateBR(item.drawnAt, duration)}
                        </span>
                        <span className="font-mono-code whitespace-nowrap text-[10px] text-slate-500">
                          {item.isManual
                            ? 'Escolha manual'
                            : `Peso ${formatWeight(item.weightAtDraw)} (${item.chancePercent}%)`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Modals */}
      {showInviteModal && (
        <InviteModal
          club={club}
          isAdmin={isAdmin}
          onRegenerateCode={handleRegenerateInvite}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {showSettingsModal && isAdmin && (
        <ClubSettingsModal
          club={club}
          currentUserId={currentUser.uid}
          onSaveClub={persistClub}
          onDeleteClub={handleDeleteClub}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showDrawModal && isAdmin && (
        <DrawModal
          club={club}
          initialTargetSlot={drawTargetSlot}
          onCommitDraw={persistClub}
          onClose={() => {
            setShowDrawModal(false);
            setDrawTargetSlot(null);
          }}
        />
      )}

      {manualTargetSlot !== null && isAdmin && (
        <ManualGameModal
          club={club}
          targetSlot={manualTargetSlot}
          onCommitManual={persistClub}
          onClose={() => setManualTargetSlot(null)}
        />
      )}

      {activeReviewRecord && (
        <ReviewModal
          record={activeReviewRecord}
          clubThemeId={club.theme}
          defaultDurationDays={defaultDurationDays}
          currentUser={currentUser}
          participantNames={participantNames}
          isAdmin={isAdmin}
          onAddReview={handleAddReview}
          onDeleteReview={handleDeleteReview}
          onClose={() => setReviewRecordId(null)}
        />
      )}
    </div>
  );
}
