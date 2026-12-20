import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection, formatFriendlyFirestoreError } from '../lib/firebase';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  DEFAULT_APP_SETTING,
  DEFAULT_SCHOOL_PROFILE,
  type AppSetting,
  type SchoolProfile,
  type UserAccount,
  type UserRole,
} from '../types/models';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserAccount | null;
  role: UserRole;
  authReady: boolean;
  dbConnected: boolean;
  authError: string | null;
  schoolProfile: SchoolProfile;
  appSettings: AppSetting;
  isSuperAdmin: boolean;
  isGuruBK: boolean;
  isKepalaSekolah: boolean;
  isWaliKelas: boolean;
  isStaff: boolean;
  canViewConfidential: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshConfig: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(DEFAULT_SCHOOL_PROFILE);
  const [appSettings, setAppSettings] = useState<AppSetting>(DEFAULT_APP_SETTING);

  const loadConfig = useCallback(async () => {
    try {
      const [schoolSnap, settingsSnap] = await Promise.all([
        getDoc(doc(db, 'school_profile', 'main')),
        getDoc(doc(db, 'app_settings', 'main')),
      ]);
      if (schoolSnap.exists()) {
        setSchoolProfile({
          ...DEFAULT_SCHOOL_PROFILE,
          ...(schoolSnap.data() as Partial<SchoolProfile>),
          id: schoolSnap.id,
        });
      }
      if (settingsSnap.exists()) {
        setAppSettings({
          ...DEFAULT_APP_SETTING,
          ...(settingsSnap.data() as Partial<AppSetting>),
          id: settingsSnap.id,
        });
      }
    } catch {
      // Fall back to default identity until configured
    }
  }, []);

  const ensureUserProfile = useCallback(async (user: User): Promise<UserAccount | null> => {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const isBootstrap =
      user.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

    if (snap.exists()) {
      const data = snap.data() as Omit<UserAccount, 'id'>;
      return { id: snap.id, ...data };
    }

    const newRole: UserRole = isBootstrap ? 'super_admin' : 'pending';
    const newDoc = {
      uid: user.uid,
      email: user.email || '',
      nama: isBootstrap
        ? 'Hari Maktoharibi, S.Pd.'
        : (user.displayName || user.email || 'Pengguna Baru').slice(0, 120),
      nip: '',
      jabatan: isBootstrap ? 'Guru Bimbingan dan Konseling / Administrator' : 'Menunggu Penetapan Peran',
      role: newRole,
      assignedClass: '',
      photoUrl: (user.photoURL || '').slice(0, 500),
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newDoc);
    const createdSnap = await getDoc(userRef);
    if (createdSnap.exists()) {
      return { id: createdSnap.id, ...(createdSnap.data() as Omit<UserAccount, 'id'>) };
    }
    return null;
  }, []);

  useEffect(() => {
    let mounted = true;
    testConnection().then((ok) => {
      if (mounted) setDbConnected(ok);
    });

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        try {
          const prof = await ensureUserProfile(user);
          if (mounted) {
            setProfile(prof);
          }
          await loadConfig();
        } catch (err) {
          if (mounted) {
            setAuthError(formatFriendlyFirestoreError(err));
          }
        }
      } else {
        setProfile(null);
        setSchoolProfile(DEFAULT_SCHOOL_PROFILE);
        setAppSettings(DEFAULT_APP_SETTING);
      }
      if (mounted) setAuthReady(true);
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, [ensureUserProfile, loadConfig]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') return;
      setAuthError(formatFriendlyFirestoreError(err));
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const snap = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (snap.exists()) {
        setProfile({ id: snap.id, ...(snap.data() as Omit<UserAccount, 'id'>) });
      }
    } catch {
      // ignore
    }
  }, []);

  const role: UserRole = !firebaseUser
    ? 'pending'
    : firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
    ? 'super_admin'
    : profile?.isActive
    ? profile.role
    : 'pending';

  const isSuperAdmin = role === 'super_admin';
  const isGuruBK = role === 'super_admin' || role === 'guru_bk';
  const isKepalaSekolah = role === 'kepala_sekolah';
  const isWaliKelas = role === 'wali_kelas';
  const isStaff = isSuperAdmin || role === 'guru_bk' || isKepalaSekolah || isWaliKelas;
  const canViewConfidential = isGuruBK;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        role,
        authReady,
        dbConnected,
        authError,
        schoolProfile,
        appSettings,
        isSuperAdmin,
        isGuruBK,
        isKepalaSekolah,
        isWaliKelas,
        isStaff,
        canViewConfidential,
        signInWithGoogle,
        logout,
        refreshConfig: loadConfig,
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
