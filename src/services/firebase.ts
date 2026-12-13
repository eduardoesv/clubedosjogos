import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import type { UserProfile } from '../types';

const LOCAL_USER_KEY = 'clube_dos_jogos_local_user_v1';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export let app: FirebaseApp | null = null;
export let db: Firestore | null = null;
export let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

type AuthListener = (user: UserProfile | null) => void;
const localAuthListeners = new Set<AuthListener>();

function getLocalUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function subscribeAuth(
  callback: (user: UserProfile | null) => void
): () => void {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      callback({
        uid: firebaseUser.uid,
        displayName:
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'Jogador',
        email: firebaseUser.email || '',
        ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL } : {}),
      });
    });
  }

  localAuthListeners.add(callback);
  callback(getLocalUser());
  return () => {
    localAuthListeners.delete(callback);
  };
}

export async function signInWithGoogle(
  localFallbackName?: string
): Promise<UserProfile> {
  if (isFirebaseConfigured && auth && googleProvider) {
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    return {
      uid: u.uid,
      displayName: u.displayName || u.email?.split('@')[0] || 'Jogador',
      email: u.email || '',
      ...(u.photoURL ? { photoURL: u.photoURL } : {}),
    };
  }

  // Modo Local (sem Firebase configurado ainda)
  const name = localFallbackName?.trim() || 'Jogador Local';
  const demoUser: UserProfile = {
    uid: 'local-user-1',
    displayName: name,
    email: 'jogador@local.demo',
  };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser));
  localAuthListeners.forEach((cb) => cb(demoUser));
  return demoUser;
}

export async function signOutUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }

  localStorage.removeItem(LOCAL_USER_KEY);
  localAuthListeners.forEach((cb) => cb(null));
}
