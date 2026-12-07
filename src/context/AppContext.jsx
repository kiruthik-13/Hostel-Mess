import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  actions,
  getState,
  resetDatabase,
  subscribe,
  CHANNEL_NAME,
} from '../lib/store';

const SESSION_KEY = 'hostel-mess-portal-session-v1';
const AppContext = createContext(null);

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function makeToastId() {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AppProvider({ children }) {
  const db = useSyncExternalStore(subscribe, getState, getState);
  const [currentUser, setCurrentUser] = useState(readSession);
  const [activePage, setActivePage] = useState('menu');
  const [toasts, setToasts] = useState([]);
  const [liveConnected] = useState(
    () => typeof BroadcastChannel !== 'undefined',
  );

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

  const applySession = useCallback((user) => {
    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      /* ignore */
    }
    setCurrentUser(session);
    return session;
  }, []);

  const login = useCallback(
    (email, password) => {
      const normalized = String(email || '').trim().toLowerCase();
      const user = db.users.find(
        (entry) => entry.email.toLowerCase() === normalized,
      );
      if (!user || user.password !== password) {
        pushToast('Invalid email or password', 'error');
        return false;
      }
      applySession(user);
      setActivePage(user.role === 'admin' ? 'analytics' : 'menu');
      pushToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      return true;
    },
    [db.users, applySession, pushToast],
  );

  const register = useCallback(
    ({ name, email, password }) => {
      const normalized = String(email || '').trim().toLowerCase();
      if (db.users.some((entry) => entry.email.toLowerCase() === normalized)) {
        pushToast('An account with this email already exists', 'error');
        return false;
      }
      const created = actions.registerUser({
        name: String(name || '').trim(),
        email: normalized,
        password,
        role: 'student',
      });
      applySession(created);
      setActivePage('menu');
      pushToast('Registration successful. Welcome to the portal!');
      return true;
    },
    [db.users, actions, applySession, pushToast],
  );

  const demoLogin = useCallback(
    (role) => {
      const email = role === 'admin' ? 'admin@hostel.com' : 'student@hostel.com';
      const password = role === 'admin' ? 'admin123' : 'student123';
      return login(email, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setCurrentUser(null);
    setActivePage('menu');
    pushToast('You have been signed out', 'info');
  }, [pushToast]);

  const resetDemo = useCallback(() => {
    resetDatabase();
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setCurrentUser(null);
    setActivePage('menu');
    pushToast('Demo data reset. All live tabs are in sync.', 'info');
  }, [pushToast]);

  const value = useMemo(
    () => ({
      db,
      currentUser,
      isAdmin: currentUser?.role === 'admin',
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
      liveConnected,
      channelName: CHANNEL_NAME,
      actions,
    }),
    [
      db,
      currentUser,
      activePage,
      toasts,
      pushToast,
      dismissToast,
      login,
      register,
      demoLogin,
      logout,
      resetDemo,
      liveConnected,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
