const STORAGE_KEY = 'hostel-mess-portal-db-v1';
export const CHANNEL_NAME = 'hostel-mess-live-sync';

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

export const ISSUE_TAGS = [
  'Taste',
  'Hygiene',
  'Quantity',
  'Temperature',
  'Timing',
];

export const STATUSES = ['Pending', 'Reviewed', 'Resolved'];

export const MEAL_META = {
  Breakfast: { icon: 'Coffee', time: '7:00 – 10:00 AM', hours: [7, 10] },
  Lunch: { icon: 'UtensilsCrossed', time: '12:00 – 3:00 PM', hours: [12, 15] },
  Snacks: { icon: 'Cookie', time: '4:00 – 6:00 PM', hours: [16, 18] },
  Dinner: { icon: 'Moon', time: '7:00 – 10:00 PM', hours: [19, 22] },
};

const MENU_SEED = {
  Monday: {
    Breakfast: ['Poha', 'Boiled Eggs', 'Tea'],
    Lunch: ['Rajma Chawal', 'Tandoori Roti', 'Green Salad'],
    Snacks: ['Samosa', 'Masala Chai'],
    Dinner: ['Aloo Gobi', 'Tandoori Roti', 'Dal Tadka', 'Steamed Rice'],
  },
  Tuesday: {
    Breakfast: ['Idli', 'Sambar', 'Coconut Chutney'],
    Lunch: ['Chole Bhature', 'Onion Salad', 'Pickle'],
    Snacks: ['Bread Pakora', 'Masala Chai'],
    Dinner: ['Paneer Butter Masala', 'Tandoori Roti', 'Jeera Rice'],
  },
  Wednesday: {
    Breakfast: ['Upma', 'Banana', 'Tea'],
    Lunch: ['Dal Fry', 'Steamed Rice', 'Tandoori Roti', 'Papad'],
    Snacks: ['Vada Pav', 'Buttermilk'],
    Dinner: ['Mix Veg Curry', 'Tandoori Roti', 'Dal Tadka', 'Steamed Rice'],
  },
  Thursday: {
    Breakfast: ['Aloo Paratha', 'Curd', 'Pickle'],
    Lunch: ['Kadhi Chawal', 'Tandoori Roti', 'Green Salad'],
    Snacks: ['Bhel Puri', 'Masala Chai'],
    Dinner: ['Egg Curry', 'Tandoori Roti', 'Steamed Rice'],
  },
  Friday: {
    Breakfast: ['Aloo Puri', 'Tea'],
    Lunch: ['Veg Biryani', 'Boondi Raita'],
    Snacks: ['Paneer Tikka', 'Fresh Juice'],
    Dinner: ['Dal Makhani', 'Tandoori Roti', 'Steamed Rice', 'Gulab Jamun'],
  },
  Saturday: {
    Breakfast: ['Masala Dosa', 'Sambar', 'Tomato Chutney'],
    Lunch: ['Veg Pulao', 'Boondi Raita', 'Papad'],
    Snacks: ['French Fries', 'Masala Chai'],
    Dinner: ['Chicken Curry', 'Paneer Masala', 'Tandoori Roti', 'Steamed Rice'],
  },
  Sunday: {
    Breakfast: ['Chole Kulche', 'Sweet Lassi'],
    Lunch: ['Special Veg Thali', 'Green Salad', 'Kheer'],
    Snacks: ['Pav Bhaji', 'Masala Chai'],
    Dinner: ['Veg Fried Rice', 'Veg Manchurian'],
  },
};

function uid(prefix = 'id') {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return `${prefix}-${crypto.randomUUID()}`;
    }
  } catch {
    /* ignore */
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function seedMenuItems() {
  const items = [];
  DAYS.forEach((day) => {
    MEALS.forEach((meal) => {
      (MENU_SEED[day]?.[meal] || []).forEach((name) => {
        items.push({
          id: uid('menu'),
          day,
          meal,
          name,
        });
      });
    });
  });
  return items;
}

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function seedFeedback() {
  return [
    {
      id: uid('fb'),
      studentName: 'Aarav Sharma',
      studentEmail: 'aarav@hostel.com',
      day: 'Monday',
      mealType: 'Lunch',
      rating: 5,
      tags: ['Taste'],
      comment: 'Rajma Chawal was perfectly spiced today. Loved it!',
      status: 'Resolved',
      createdAt: hoursAgo(30),
    },
    {
      id: uid('fb'),
      studentName: 'Diya Patel',
      studentEmail: 'diya@hostel.com',
      day: 'Tuesday',
      mealType: 'Breakfast',
      rating: 3,
      tags: ['Timing', 'Temperature'],
      comment: 'Idli was served cold and the counter opened late.',
      status: 'Reviewed',
      createdAt: hoursAgo(22),
    },
    {
      id: uid('fb'),
      studentName: 'Rohan Verma',
      studentEmail: 'rohan@hostel.com',
      day: 'Wednesday',
      mealType: 'Snacks',
      rating: 4,
      tags: ['Quantity'],
      comment: 'Vada Pav was tasty but the portion could be bigger.',
      status: 'Pending',
      createdAt: hoursAgo(14),
    },
    {
      id: uid('fb'),
      studentName: 'Sneha Iyer',
      studentEmail: 'sneha@hostel.com',
      day: 'Thursday',
      mealType: 'Dinner',
      rating: 2,
      tags: ['Hygiene', 'Taste'],
      comment: 'Found a hair in the dal. Please check kitchen hygiene.',
      status: 'Pending',
      createdAt: hoursAgo(9),
    },
    {
      id: uid('fb'),
      studentName: 'Kabir Singh',
      studentEmail: 'kabir@hostel.com',
      day: 'Friday',
      mealType: 'Lunch',
      rating: 5,
      tags: [],
      comment: 'Veg Biryani and raita combo was excellent. Keep it up!',
      status: 'Resolved',
      createdAt: hoursAgo(4),
    },
    {
      id: uid('fb'),
      studentName: 'Meera Nair',
      studentEmail: 'meera@hostel.com',
      day: 'Saturday',
      mealType: 'Snacks',
      rating: 4,
      tags: ['Taste', 'Quantity'],
      comment: 'Pav Bhaji was good, though the pav was slightly dry.',
      status: 'Pending',
      createdAt: hoursAgo(1.5),
    },
  ];
}

function seedUsers() {
  return [
    {
      id: uid('user'),
      name: 'Mess Admin',
      email: 'admin@hostel.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: uid('user'),
      name: 'Demo Student',
      email: 'student@hostel.com',
      password: 'student123',
      role: 'student',
    },
  ];
}

export function createSeedDatabase() {
  return {
    version: 1,
    menuItems: seedMenuItems(),
    feedback: seedFeedback(),
    users: seedUsers(),
    updatedAt: Date.now(),
  };
}

function isValidDatabase(value) {
  return (
    value &&
    typeof value === 'object' &&
    Array.isArray(value.menuItems) &&
    Array.isArray(value.feedback) &&
    Array.isArray(value.users)
  );
}

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidDatabase(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStorage(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* storage may be unavailable */
  }
}

let state = null;
const listeners = new Set();
let channel = null;

function emit() {
  listeners.forEach((listener) => {
    try {
      listener(state);
    } catch {
      /* ignore listener errors */
    }
  });
}

function setState(next) {
  state = next;
  writeStorage(next);
  emit();
}

export function getState() {
  if (state) return state;
  const stored = readStorage();
  if (stored) {
    state = stored;
  } else {
    state = createSeedDatabase();
    writeStorage(state);
  }
  return state;
}

function initChannel() {
  if (channel || typeof BroadcastChannel === 'undefined') return;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
  } catch {
    return;
  }

  channel.addEventListener('message', (event) => {
    if (event.data?.type === 'db-update') {
      const stored = readStorage();
      if (stored) {
        state = stored;
        emit();
      }
    }
  });
}

if (typeof window !== 'undefined') {
  initChannel();
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      const stored = readStorage();
      if (stored) {
        state = stored;
        emit();
      }
    }
  });
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateDatabase(updater) {
  const current = getState();
  const draft = JSON.parse(JSON.stringify(current));
  const next = updater(draft) || draft;
  next.updatedAt = Date.now();
  setState(next);
  if (channel) {
    channel.postMessage({ type: 'db-update', updatedAt: next.updatedAt });
  }
  return next;
}

export function resetDatabase() {
  const fresh = createSeedDatabase();
  setState(fresh);
  if (channel) {
    channel.postMessage({ type: 'db-update', updatedAt: fresh.updatedAt });
  }
  return fresh;
}

export const actions = {
  addMenuItem({ day, meal, name }) {
    return updateDatabase((db) => {
      db.menuItems.push({ id: uid('menu'), day, meal, name: name.trim() });
    });
  },
  updateMenuItem(id, updates) {
    return updateDatabase((db) => {
      const item = db.menuItems.find((entry) => entry.id === id);
      if (item) Object.assign(item, updates);
    });
  },
  deleteMenuItem(id) {
    return updateDatabase((db) => {
      db.menuItems = db.menuItems.filter((entry) => entry.id !== id);
    });
  },
  addFeedback(feedback) {
    return updateDatabase((db) => {
      db.feedback.unshift({
        id: uid('fb'),
        createdAt: new Date().toISOString(),
        status: 'Pending',
        ...feedback,
      });
    });
  },
  updateFeedbackStatus(id, status) {
    return updateDatabase((db) => {
      const entry = db.feedback.find((item) => item.id === id);
      if (entry) entry.status = status;
    });
  },
  deleteFeedback(id) {
    return updateDatabase((db) => {
      db.feedback = db.feedback.filter((item) => item.id !== id);
    });
  },
  registerUser(user) {
    const created = { id: uid('user'), ...user };
    updateDatabase((db) => {
      db.users.push(created);
    });
    return created;
  },
};

export { uid };
