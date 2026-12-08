import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, onSnapshot as onDocSnapshot, setDoc } from 'firebase/firestore';
import { auth, db as firestore } from '../lib/firebase';
import { actions, getState, resetDatabase, subscribe } from '../lib/store';

const THEME_KEY = 'hostel-mess-theme-v1';
const AppContext = createContext(null);

const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@hostel.com',
    password: 'admin123',
    name: 'Mess Admin',
    role: 'admin',
  },
  student: {
    email: 'student@hostel.com',
    password: 'student123',
    name: 'Demo Student',
    role: 'student',
  },
};

function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase.';
    default:
      return error?.message || 'Something went wrong. Please try again.';
  }
}

function makeToastId() {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function readTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    /* ignore */
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

export function AppProvider({ children }) {
  const db = useSyncExternalStore(subscribe, getState, getState);
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activePage, setActivePage] = useState('menu');
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (!firebaseUser) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      const fallbackName =
        firebaseUser.displayName ||
        (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Student');

      setCurrentUser((previous) =>
        previous?.uid === firebaseUser.uid
          ? previous
          : {
              uid: firebaseUser.uid,
              name: fallbackName,
              email: firebaseUser.email || '',
              role: 'student',
            },
      );

      unsubscribeProfile = onDocSnapshot(
        doc(firestore, 'users', firebaseUser.uid),
        (snapshot) => {
          if (snapshot.exists()) {
            const profile = snapshot.data();
            setCurrentUser({
              uid: firebaseUser.uid,
              name: profile.name || fallbackName,
              email: profile.email || firebaseUser.email || '',
              role: profile.role === 'admin' ? 'admin' : 'student',
            });
          }
          setAuthLoading(false);
        },
        (error) => {
          console.error('User profile listener failed:', error);
          setAuthLoading(false);
        },
      );
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const currentUid = currentUser?.uid;
  const currentRole = currentUser?.role;

  useEffect(() => {
    if (!currentUid) return;
    setActivePage(currentRole === 'admin' ? 'analytics' : 'menu');
  }, [currentUid, currentRole]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const pushToast = useCallback((message, type = 'success') => {
    const id = makeToastId();
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const login = useCallback(
    async (email, password) => {
      try {
        await signInWithEmailAndPassword(
          auth,
          String(email || '').trim(),
          password,
        );
        pushToast('Welcome back!');
        return true;
      } catch (error) {
        pushToast(authErrorMessage(error), 'error');
        return false;
      }
    },
    [pushToast],
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const trimmedName = String(name || '').trim();
      const normalizedEmail = String(email || '').trim().toLowerCase();
      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          normalizedEmail,
          password,
        );
        await setDoc(doc(firestore, 'users', credential.user.uid), {
          uid: credential.user.uid,
          name: trimmedName,
          email: normalizedEmail,
          role: 'student',
        });
        pushToast('Registration successful. Welcome to the portal!');
        return true;
      } catch (error) {
        pushToast(authErrorMessage(error), 'error');
        return false;
      }
    },
    [pushToast],
  );

  const demoLogin = useCallback(
    async (role) => {
      const account = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.student;
      try {
        await signInWithEmailAndPassword(
          auth,
          account.email,
          account.password,
        );
        pushToast(`Signed in as demo ${account.role}`);
        return true;
      } catch (error) {
        const accountMissing = [
          'auth/user-not-found',
          'auth/invalid-credential',
          'auth/invalid-login-credentials',
        ].includes(error?.code);
        if (!accountMissing) {
          pushToast(authErrorMessage(error), 'error');
          return false;
        }
        try {
          const credential = await createUserWithEmailAndPassword(
            auth,
            account.email,
            account.password,
          );
          await setDoc(doc(firestore, 'users', credential.user.uid), {
            uid: credential.user.uid,
            name: account.name,
            email: account.email,
            role: account.role,
          });
          pushToast(`Demo ${account.role} account ready`);
          return true;
        } catch (createError) {
          pushToast(authErrorMessage(createError), 'error');
          return false;
        }
      }
    },
    [pushToast],
  );

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      pushToast('You have been signed out', 'info');
    } catch (error) {
      pushToast(authErrorMessage(error), 'error');
    }
  }, [pushToast]);

  const resetDemo = useCallback(async () => {
    try {
      await resetDatabase();
      pushToast('Menu reset and feedback cleared. Live tabs update instantly.', 'info');
    } catch (error) {
      console.error('Reset failed:', error);
      pushToast('Reset failed. Check your Firestore rules.', 'error');
    }
  }, [pushToast]);

  const value = useMemo(
    () => ({
      db,
      currentUser,
      isAdmin: currentUser?.role === 'admin',
      authLoading,
      activePage,
      setActivePage,
      toasts,
      pushToast,
      dismissToast,
      login,
      register,
      demoLogin,
      logout,
      resetDemo,
      liveConnected: true,
      channelName: 'Cloud Firestore',
      theme,
      toggleTheme,
      actions,
    }),
    [
      db,
      currentUser,
      authLoading,
      activePage,
      toasts,
      pushToast,
      dismissToast,
      login,
      register,
      demoLogin,
      logout,
      resetDemo,
      theme,
      toggleTheme,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
