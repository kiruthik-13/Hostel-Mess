import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId', 'appId'];

export const missingFirebaseKeys = REQUIRED_KEYS.filter(
  (key) => !firebaseConfig[key],
);

export const firebaseConfigured = missingFirebaseKeys.length === 0;

export const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = firebaseConfigured ? getFirestore(app) : null;
export const auth = firebaseConfigured ? getAuth(app) : null;
