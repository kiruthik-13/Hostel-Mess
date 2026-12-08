import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const MEALS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

export const MEAL_FIELDS = {
  Breakfast: 'breakfast',
  Lunch: 'lunch',
  Snacks: 'snacks',
  Dinner: 'dinner',
};

export const MEAL_META = {
  Breakfast: { icon: 'Coffee', time: '7:30 – 9:00 AM', hours: [7, 9] },
  Lunch: { icon: 'UtensilsCrossed', time: '12:30 – 2:00 PM', hours: [12, 14] },
  Snacks: { icon: 'Cookie', time: '4:30 – 5:30 PM', hours: [16, 18] },
  Dinner: { icon: 'Moon', time: '7:30 – 9:00 PM', hours: [19, 21] },
};

export const MENU_SEED = {
  Monday: {
    breakfast: ['Idli', 'Sambar', 'Coconut Chutney', 'Vadai'],
    lunch: [
      'White Rice',
      'Sambar',
      'Rasam',
      'Poriyal',
      'Buttermilk',
      'Appalam',
    ],
    snacks: ['Tea/Coffee', 'Sundal (Chickpeas)'],
    dinner: ['Chapati', 'Veg Kurma / Channa Masala'],
  },
  Tuesday: {
    breakfast: ['Ven Pongal', 'Medu Vada', 'Gotsu / Chutney'],
    lunch: ['Lemon Rice', 'Curd Rice', 'Potato Fry', 'Pickle'],
    snacks: ['Tea/Coffee', 'Onion Bajji / Bonda'],
    dinner: ['Dosai', 'Sambar', 'Tomato Chutney'],
  },
  Wednesday: {
    breakfast: ['Poori', 'Potato Masala'],
    lunch: [
      'White Rice',
      'Karakuzhambu',
      'Rasam',
      'Kootu',
      'Boiled Egg / Veg Cutlet',
    ],
    snacks: ['Tea/Coffee', 'Biscuits / Cake'],
    dinner: [
      'Veg Pulav / Fried Rice',
      'Chicken Gravy (or Paneer Gravy for Veg)',
    ],
  },
  Thursday: {
    breakfast: ['Rava Kichadi / Upma', 'Sambar', 'Chutney'],
    lunch: [
      'Tamarind Rice (Puliyodarai)',
      'Curd Rice',
      'Egg Omelette / Appalam',
    ],
    snacks: ['Tea/Coffee', 'Masala Vada'],
    dinner: ['Idiyappam / Kal Dosai', 'Coconut Milk or Veg Kurma'],
  },
  Friday: {
    breakfast: ['Uttapam', 'Sambar', 'Kara Chutney'],
    lunch: [
      'White Rice',
      'Paruppu Sambar',
      'Rasam',
      'Aviyal',
      'Payasam',
      'Appalam',
    ],
    snacks: ['Tea/Coffee', 'Samosa / Veg Puff'],
    dinner: ['Parotta', 'Veg Salna (or Chicken Salna)'],
  },
  Saturday: {
    breakfast: [
      'Semi-sweet/Savory Paniyaram or Pongal',
      'Chutney',
    ],
    lunch: ['Tomato Rice / Sambar Rice', 'Curd Rice', 'Potato Chips'],
    snacks: ['Tea/Coffee', 'Sweet Corn / Groundnut Sundal'],
    dinner: ['Chapati', 'Dal Tadka / Mix Veg Curry'],
  },
  Sunday: {
    breakfast: ['Masala Dosai / Chole Bhature', 'Chutney'],
    lunch: [
      'Chicken Biryani (or Veg Biryani)',
      'Onion Raitha',
      'Boiled Egg',
      'Bread Halwa',
    ],
    snacks: ['Tea/Coffee', 'Mixture / Murukku'],
    dinner: ['White Rice', 'Rasam', 'Egg Podimas / Veg Poriyal (Light Dinner)'],
  },
};

const COLLECTIONS = {
  menus: 'menus',
  feedback: 'feedback',
};

function normalizeTimestamp(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  return value;
}

function normalizeMenu(id, data = {}) {
  return {
    id,
    day: data.day || id,
    breakfast: Array.isArray(data.breakfast) ? data.breakfast : [],
    lunch: Array.isArray(data.lunch) ? data.lunch : [],
    snacks: Array.isArray(data.snacks) ? data.snacks : [],
    dinner: Array.isArray(data.dinner) ? data.dinner : [],
    updatedAt: normalizeTimestamp(data.updatedAt),
  };
}

function normalizeFeedback(id, data = {}) {
  return {
    id,
    studentName: data.studentName || 'Student',
    rollNumber: data.rollNumber || '',
    mealType: data.mealType || '',
    rating: Number(data.rating) || 0,
    comment: data.comment || '',
    createdAt: normalizeTimestamp(data.createdAt),
  };
}

function feedbackTime(item) {
  if (!item.createdAt) return Number.MAX_SAFE_INTEGER;
  const time = new Date(item.createdAt).getTime();
  return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time;
}

let state = {
  menus: [],
  feedback: [],
  menusLoading: true,
  feedbackLoading: true,
};

const listeners = new Set();
let menuSeeded = false;
let started = false;

function emit() {
  listeners.forEach((listener) => {
    try {
      listener(state);
    } catch {
      /* ignore listener errors */
    }
  });
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

export function getState() {
  ensureStarted();
  return state;
}

export function subscribe(listener) {
  ensureStarted();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function seedMenus() {
  const batch = writeBatch(db);
  DAYS.forEach((day) => {
    const menu = MENU_SEED[day];
    const ref = doc(db, COLLECTIONS.menus, day);
    batch.set(ref, {
      day,
      breakfast: menu.breakfast,
      lunch: menu.lunch,
      snacks: menu.snacks,
      dinner: menu.dinner,
      updatedAt: serverTimestamp(),
    });
  });
  return batch.commit();
}

function listenToMenus() {
  onSnapshot(
    collection(db, COLLECTIONS.menus),
    (snapshot) => {
      const menus = snapshot.docs
        .map((entry) => normalizeMenu(entry.id, entry.data()))
        .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
      setState({ menus, menusLoading: false });
      if (snapshot.empty && !menuSeeded) {
        menuSeeded = true;
        seedMenus().catch((error) =>
          console.error('Failed to seed menus:', error),
        );
      }
    },
    (error) => {
      console.error('Firestore menu listener failed:', error);
      setState({ menusLoading: false });
    },
  );
}

function listenToFeedback() {
  onSnapshot(
    collection(db, COLLECTIONS.feedback),
    (snapshot) => {
      const feedback = snapshot.docs
        .map((entry) => normalizeFeedback(entry.id, entry.data()))
        .sort((a, b) => feedbackTime(b) - feedbackTime(a));
      setState({ feedback, feedbackLoading: false });
    },
    (error) => {
      console.error('Firestore feedback listener failed:', error);
      setState({ feedbackLoading: false });
    },
  );
}

function ensureStarted() {
  if (started) return;
  started = true;
  listenToMenus();
  listenToFeedback();
}

async function wipeCollection(name) {
  const snapshot = await getDocs(collection(db, name));
  if (snapshot.empty) return;
  const batch = writeBatch(db);
  snapshot.docs.forEach((entry) => batch.delete(entry.ref));
  await batch.commit();
}

export async function resetDatabase() {
  menuSeeded = false;
  await Promise.all([
    wipeCollection(COLLECTIONS.menus),
    wipeCollection(COLLECTIONS.feedback),
  ]);
}

export const actions = {
  saveMenu(day, { breakfast, lunch, snacks, dinner }) {
    return setDoc(doc(db, COLLECTIONS.menus, day), {
      day,
      breakfast: breakfast || [],
      lunch: lunch || [],
      snacks: snacks || [],
      dinner: dinner || [],
      updatedAt: serverTimestamp(),
    });
  },
  addFeedback(payload) {
    return addDoc(collection(db, COLLECTIONS.feedback), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  },
  deleteFeedback(id) {
    return deleteDoc(doc(db, COLLECTIONS.feedback, id));
  },
};
