import {
  STORAGE_KEYS,
  USERS_KEY,
  REVIEWS_KEY,
  RECUR_KEY,
  FAV_KEY,
  SAVEDR_KEY,
  INITIAL_RIDES,
  INITIAL_REVIEWS,
  DATA_VERSION,
  DATA_VERSION_KEY
} from '../data/seedData';
import { todayISO } from './helpers';

export const Store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }
};

export function save(key, value) {
  if (!Store.set(key, value)) {
    throw new Error('Could not save to browser storage. It may be full or blocked.');
  }
  return value;
}

export function withoutPassword(u) {
  const c = Object.assign({}, u);
  delete c.password;
  return c;
}

export function seedRides() {
  const stored = Store.get(STORAGE_KEYS.RIDES, null);
  if (!stored) {
    Store.set(STORAGE_KEYS.RIDES, INITIAL_RIDES);
  } else if (localStorage.getItem(DATA_VERSION_KEY) !== DATA_VERSION + ':' + todayISO()) {
    const mine = stored.filter((r) => r.owner);
    const bks = Store.get(STORAGE_KEYS.BOOKINGS, []);
    const fresh = INITIAL_RIDES.map((i) => {
      const held = bks
        .filter((b) => b.rideId === i.id && b.status !== 'cancelled' && b.status !== 'rejected')
        .reduce((s, b) => s + (b.seats || 1), 0);
      return Object.assign({}, i, { seats: Math.max(0, i.seats - held) });
    });
    Store.set(STORAGE_KEYS.RIDES, mine.concat(fresh));
  }
  try {
    localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION + ':' + todayISO());
  } catch (e) {
    /* ignore */
  }
}

export function initStorage() {
  seedRides();
  if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) Store.set(STORAGE_KEYS.BOOKINGS, []);
  if (!localStorage.getItem(REVIEWS_KEY)) Store.set(REVIEWS_KEY, INITIAL_REVIEWS);
  if (!localStorage.getItem(USERS_KEY)) Store.set(USERS_KEY, []);
  if (!localStorage.getItem(RECUR_KEY)) Store.set(RECUR_KEY, []);
  if (!localStorage.getItem(FAV_KEY)) Store.set(FAV_KEY, []);
  if (!localStorage.getItem(SAVEDR_KEY)) Store.set(SAVEDR_KEY, []);
  try {
    localStorage.removeItem('CC_EVAL4_SAVED_ROUTES');
  } catch (e) {
    /* ignore */
  }
}
