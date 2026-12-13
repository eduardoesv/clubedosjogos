import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import type {
  ClubDocument,
  ClubIconId,
  ClubSchedule,
  ClubThemeId,
  UserProfile,
  WeightStep,
} from '../types';
import { normalizeActiveGameIds } from '../utils/raffle';
import { db, isFirebaseConfigured } from './firebase';

const CLUBS_COLLECTION = 'clubs';
const LOCAL_CLUBS_KEY = 'clube_dos_jogos_clubs_v1';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateInviteCode(length = 6): string {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)];
  }
  return code;
}

export function extractInviteCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('http://') || trimmed.includes('https://')) {
      const url = new URL(trimmed);
      const param = url.searchParams.get('convite');
      if (param) return param.trim().toUpperCase();
    }
  } catch {
    // fallback para texto simples
  }
  const match = trimmed.match(/convite=([A-Za-z0-9]+)/i);
  if (match?.[1]) return match[1].toUpperCase();
  return trimmed.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
}

export function buildInviteUrl(inviteCode: string): string {
  const origin = window.location.origin;
  return `${origin}/?convite=${encodeURIComponent(inviteCode)}`;
}

function normalizeClubDoc(id: string, raw: Partial<ClubDocument>): ClubDocument {
  const schedule: ClubSchedule = {
    frequency: raw.settings?.schedule?.frequency ?? 'biweekly_15_30',
    ...(raw.settings?.schedule?.customIntervalDays
      ? { customIntervalDays: raw.settings.schedule.customIntervalDays }
      : {}),
    durationDays: raw.settings?.schedule?.durationDays ?? 30,
    simultaneousGames: raw.settings?.schedule?.simultaneousGames ?? 2,
  };

  return {
    id,
    name: raw.name || 'Clube sem nome',
    icon: raw.icon || 'gamepad',
    theme: raw.theme || 'violet',
    inviteCode: raw.inviteCode || generateInviteCode(),
    createdBy: raw.createdBy || '',
    createdAt: raw.createdAt || Date.now(),
    memberIds: Array.isArray(raw.memberIds) ? raw.memberIds : [],
    adminIds: Array.isArray(raw.adminIds) ? raw.adminIds : [],
    members: raw.members && typeof raw.members === 'object' ? raw.members : {},
    slots: Array.isArray(raw.slots) ? raw.slots : [],
    history: Array.isArray(raw.history) ? raw.history : [],
    activeGameIds: normalizeActiveGameIds(
      raw.activeGameIds,
      schedule.simultaneousGames
    ),
    settings: {
      weightStep: raw.settings?.weightStep === 1 ? 1 : 0.5,
      schedule,
    },
    updatedAt: raw.updatedAt || Date.now(),
  };
}

// ---------- Local Storage Fallback ----------
type ClubsListener = () => void;
const localClubsListeners = new Set<ClubsListener>();

function readLocalClubs(): Record<string, ClubDocument> {
  try {
    const raw = localStorage.getItem(LOCAL_CLUBS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<ClubDocument>>;
    const normalized: Record<string, ClubDocument> = {};
    for (const [id, data] of Object.entries(parsed)) {
      normalized[id] = normalizeClubDoc(id, data);
    }
    return normalized;
  } catch {
    return {};
  }
}

function writeLocalClubs(map: Record<string, ClubDocument>): void {
  localStorage.setItem(LOCAL_CLUBS_KEY, JSON.stringify(map));
  localClubsListeners.forEach((fn) => fn());
}

// ---------- Public Service API ----------

export function subscribeUserClubs(
  uid: string,
  onUpdate: (clubs: ClubDocument[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, CLUBS_COLLECTION),
      where('memberIds', 'array-contains', uid)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => normalizeClubDoc(d.id, d.data() as Partial<ClubDocument>))
          .sort((a, b) => b.updatedAt - a.updatedAt);
        onUpdate(list);
      },
      (err) => onError?.(err)
    );
  }

  const emit = () => {
    const all = Object.values(readLocalClubs());
    const mine = all
      .filter((c) => c.memberIds.includes(uid))
      .sort((a, b) => b.updatedAt - a.updatedAt);
    onUpdate(mine);
  };

  localClubsListeners.add(emit);
  emit();

  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_CLUBS_KEY) emit();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    localClubsListeners.delete(emit);
    window.removeEventListener('storage', onStorage);
  };
}

export function subscribeClub(
  clubId: string,
  onUpdate: (club: ClubDocument | null) => void,
  onError?: (err: Error) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const ref = doc(db, CLUBS_COLLECTION, clubId);
    return onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          onUpdate(null);
          return;
        }
        onUpdate(
          normalizeClubDoc(snap.id, snap.data() as Partial<ClubDocument>)
        );
      },
      (err) => onError?.(err)
    );
  }

  const emit = () => {
    const all = readLocalClubs();
    onUpdate(all[clubId] ?? null);
  };

  localClubsListeners.add(emit);
  emit();

  const onStorage = (e: StorageEvent) => {
    if (e.key === LOCAL_CLUBS_KEY) emit();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    localClubsListeners.delete(emit);
    window.removeEventListener('storage', onStorage);
  };
}

export interface CreateClubParams {
  name: string;
  icon: ClubIconId;
  theme: ClubThemeId;
  schedule: ClubSchedule;
  weightStep: WeightStep;
}

export async function createClub(
  user: UserProfile,
  params: CreateClubParams
): Promise<ClubDocument> {
  const id = crypto.randomUUID();
  const now = Date.now();
  const club: ClubDocument = {
    id,
    name: params.name.trim(),
    icon: params.icon,
    theme: params.theme,
    inviteCode: generateInviteCode(),
    createdBy: user.uid,
    createdAt: now,
    memberIds: [user.uid],
    adminIds: [user.uid],
    members: {
      [user.uid]: {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        ...(user.photoURL ? { photoURL: user.photoURL } : {}),
        joinedAt: now,
      },
    },
    slots: [],
    history: [],
    activeGameIds: normalizeActiveGameIds([], params.schedule.simultaneousGames),
    settings: {
      weightStep: params.weightStep,
      schedule: params.schedule,
    },
    updatedAt: now,
  };

  await saveClub(club);
  return club;
}

export async function saveClub(club: ClubDocument): Promise<void> {
  const payload: ClubDocument = {
    ...club,
    activeGameIds: normalizeActiveGameIds(
      club.activeGameIds,
      club.settings.schedule.simultaneousGames
    ),
    updatedAt: Date.now(),
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, CLUBS_COLLECTION, payload.id), payload);
    return;
  }

  const all = readLocalClubs();
  all[payload.id] = payload;
  writeLocalClubs(all);
}

export async function joinClubByInviteCode(
  user: UserProfile,
  rawCodeOrUrl: string
): Promise<ClubDocument> {
  const code = extractInviteCode(rawCodeOrUrl);
  if (!code) {
    throw new Error('Informe um código ou link de convite válido.');
  }

  let found: ClubDocument | null = null;

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, CLUBS_COLLECTION),
      where('inviteCode', '==', code)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const first = snap.docs[0];
      found = normalizeClubDoc(first.id, first.data() as Partial<ClubDocument>);
    }
  } else {
    const all = Object.values(readLocalClubs());
    found = all.find((c) => c.inviteCode.toUpperCase() === code) ?? null;
  }

  if (!found) {
    throw new Error('Nenhum clube encontrado com esse código de convite.');
  }

  if (found.memberIds.includes(user.uid)) {
    // Atualiza dados de perfil do membro caso tenham mudado
    const updatedExisting: ClubDocument = {
      ...found,
      members: {
        ...found.members,
        [user.uid]: {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          ...(user.photoURL ? { photoURL: user.photoURL } : {}),
          joinedAt: found.members[user.uid]?.joinedAt ?? Date.now(),
        },
      },
    };
    await saveClub(updatedExisting);
    return updatedExisting;
  }

  const updated: ClubDocument = {
    ...found,
    memberIds: [...found.memberIds, user.uid],
    members: {
      ...found.members,
      [user.uid]: {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        ...(user.photoURL ? { photoURL: user.photoURL } : {}),
        joinedAt: Date.now(),
      },
    },
  };

  await saveClub(updated);
  return updated;
}

export async function deleteClub(clubId: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, CLUBS_COLLECTION, clubId));
    return;
  }

  const all = readLocalClubs();
  delete all[clubId];
  writeLocalClubs(all);
}
