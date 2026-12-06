import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase';
import { DEFAULT_UNITS, type UserProfile, type UserSettings } from '../types/inventory';
import { makeSafeId, sanitizeString } from '../utils/ledger';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const ensureUserProvisioned = async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);
    const settingsRef = doc(db, 'settings', uid);

    try {
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const displayName = sanitizeString(firebaseUser.displayName || 'Inventory Manager', 120);
        const email = sanitizeString(firebaseUser.email || 'user@example.com', 200);
        const payload = {
          uid,
          email,
          displayName,
          ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL.slice(0, 500) } : {}),
          businessName: 'My Inventory Warehouse',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, payload);
      }

      const settingsSnap = await getDoc(settingsRef);
      if (!settingsSnap.exists()) {
        await setDoc(settingsRef, {
          userId: uid,
          businessName: 'My Inventory Warehouse',
          dateFormat: 'DD MMM YYYY',
          defaultMinStock: 5,
          updatedAt: serverTimestamp(),
        });

        // Provision default units once for this account
        const batch = writeBatch(db);
        for (const unitName of DEFAULT_UNITS) {
          const unitId = makeSafeId('unit', uid.slice(0, 16), unitName);
          batch.set(doc(db, 'units', unitId), {
            id: unitId,
            userId: uid,
            name: unitName,
            isDefault: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }

      const [freshUser, freshSettings] = await Promise.all([
        getDoc(userRef),
        getDoc(settingsRef),
      ]);
      if (freshUser.exists()) {
        setProfile(freshUser.data() as UserProfile);
      }
      if (freshSettings.exists()) {
        setSettings(freshSettings.data() as UserSettings);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  };

  useEffect(() => {
    testConnection();
    void getRedirectResult(auth).catch((error) => {
      const msg = error instanceof Error ? error.message : 'Google Sign-In redirect failed';
      setAuthError(msg);
    });
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await ensureUserProvisioned(firebaseUser);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Failed to initialize account');
        }
      } else {
        setProfile(null);
        setSettings(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/popup-blocked'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const [uSnap, sSnap] = await Promise.all([
        getDoc(doc(db, 'users', user.uid)),
        getDoc(doc(db, 'settings', user.uid)),
      ]);
      if (uSnap.exists()) setProfile(uSnap.data() as UserProfile);
      if (sSnap.exists()) setSettings(sSnap.data() as UserSettings);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        settings,
        authReady,
        signingIn,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
