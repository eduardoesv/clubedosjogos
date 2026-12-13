import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ClubPage } from './components/ClubPage';
import { CreateClubModal } from './components/CreateClubModal';
import { HomePage } from './components/HomePage';
import {
  createClub,
  extractInviteCode,
  joinClubByInviteCode,
  subscribeClub,
  subscribeUserClubs,
  type CreateClubParams,
} from './services/clubs';
import {
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
} from './services/firebase';
import type { ClubDocument, UserProfile } from './types';

const LAST_CLUB_STORAGE_KEY = 'clube_dos_jogos_active_club_id';

function readInitialInviteParam(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('convite');
    return code ? extractInviteCode(code) : '';
  } catch {
    return '';
  }
}

function readInitialClubId(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('clube')?.trim();
    if (fromUrl) return fromUrl;
    const fromSession = sessionStorage.getItem(LAST_CLUB_STORAGE_KEY)?.trim();
    return fromSession || null;
  } catch {
    return null;
  }
}

function syncClubIdToUrlAndStorage(clubId: string | null): void {
  try {
    const url = new URL(window.location.href);
    if (clubId) {
      url.searchParams.set('clube', clubId);
      sessionStorage.setItem(LAST_CLUB_STORAGE_KEY, clubId);
    } else {
      url.searchParams.delete('clube');
      sessionStorage.removeItem(LAST_CLUB_STORAGE_KEY);
    }
    window.history.replaceState({}, '', url.pathname + url.search);
  } catch {
    // ignore
  }
}

function clearInviteParamFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('convite')) {
      url.searchParams.delete('convite');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  } catch {
    // ignore
  }
}

export function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [clubs, setClubs] = useState<ClubDocument[]>([]);
  const [clubsLoading, setClubsLoading] = useState(false);
  const [clubsError, setClubsError] = useState('');

  const [selectedClubId, setSelectedClubIdState] = useState<string | null>(
    readInitialClubId
  );
  const [activeClub, setActiveClub] = useState<ClubDocument | null>(null);
  const [activeClubLoading, setActiveClubLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pendingInviteCode, setPendingInviteCode] = useState<string>(
    readInitialInviteParam
  );

  const selectClub = (clubId: string | null) => {
    setSelectedClubIdState(clubId);
    syncClubIdToUrlAndStorage(clubId);
  };

  // 1. Auth listener
  useEffect(() => {
    const unsub = subscribeAuth((profile) => {
      setUser(profile);
      setAuthLoading(false);
      if (!profile) {
        setClubs([]);
        setActiveClub(null);
      }
    });
    return unsub;
  }, []);

  // 2. Subscribe to user's clubs
  useEffect(() => {
    if (!user) return;
    setClubsLoading(true);
    setClubsError('');
    const unsub = subscribeUserClubs(
      user.uid,
      (list) => {
        setClubs(list);
        setClubsLoading(false);
        setClubsError('');
      },
      (err) => {
        setClubsLoading(false);
        setClubsError(
          `Erro ao conectar no Firestore: ${err.message || 'verifique se o Cloud Firestore foi criado e se as Regras foram publicadas.'}`
        );
      }
    );
    return unsub;
  }, [user]);

  // 3. Auto-join if user arrived via invite link (?convite=CODE)
  useEffect(() => {
    if (!user || !pendingInviteCode) return;

    let cancelled = false;
    joinClubByInviteCode(user, pendingInviteCode)
      .then((joined) => {
        if (!cancelled) {
          setPendingInviteCode('');
          clearInviteParamFromUrl();
          selectClub(joined.id);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearInviteParamFromUrl();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, pendingInviteCode]);

  // 4. Subscribe to selected club in real time (only after user is authenticated)
  useEffect(() => {
    if (!user || !selectedClubId) {
      setActiveClub(null);
      setActiveClubLoading(false);
      return;
    }

    setActiveClubLoading(true);
    const unsub = subscribeClub(
      selectedClubId,
      (doc) => {
        if (!doc || !doc.memberIds.includes(user.uid)) {
          setActiveClub(null);
          setActiveClubLoading(false);
          selectClub(null);
          return;
        }
        setActiveClub(doc);
        setActiveClubLoading(false);
        syncClubIdToUrlAndStorage(doc.id);
      },
      () => {
        setActiveClubLoading(false);
      }
    );
    return unsub;
  }, [user, selectedClubId]);

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    selectClub(null);
    await signOutUser();
  };

  const handleCreateClub = async (params: CreateClubParams) => {
    if (!user) return;
    const created = await createClub(user, params);
    selectClub(created.id);
  };

  const handleJoinByCode = async (codeOrUrl: string) => {
    if (!user) return;
    const joined = await joinClubByInviteCode(user, codeOrUrl);
    setPendingInviteCode('');
    selectClub(joined.id);
  };

  if (user && selectedClubId) {
    if (activeClubLoading || !activeClub) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090e1a] text-slate-300">
          <div className="flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
            <span className="text-sm font-medium">Carregando clube...</span>
          </div>
        </div>
      );
    }

    return (
      <ClubPage
        club={activeClub}
        currentUser={user}
        onBack={() => selectClub(null)}
      />
    );
  }

  return (
    <>
      <HomePage
        user={user}
        authLoading={authLoading}
        clubs={clubs}
        clubsLoading={clubsLoading}
        clubsError={clubsError}
        pendingInviteCode={pendingInviteCode}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenCreateModal={() => setShowCreateModal(true)}
        onJoinByCode={handleJoinByCode}
        onSelectClub={(id) => selectClub(id)}
      />

      {showCreateModal && user && (
        <CreateClubModal
          onCreate={handleCreateClub}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </>
  );
}

export default App;
