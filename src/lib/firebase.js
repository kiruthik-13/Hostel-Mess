import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyBxgmIpR50F0byVqbEey9tlB36fnYYdovg',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'hostel-mess-9759b.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hostel-mess-9759b',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'hostel-mess-9759b.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '31178793068',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:31178793068:web:f70b56b7695fc586ecb849',
};

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId', 'appId'];

export const missingFirebaseKeys = REQUIRED_KEYS.filter(
  (key) => !firebaseConfig[key],
);

export const firebaseConfigured = missingFirebaseKeys.length === 0;

export const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = firebaseConfigured ? getFirestore(app) : null;
export const auth = firebaseConfigured ? getAuth(app) : null;
