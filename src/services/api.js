/**
 * CarpoolCampus API Service Layer
 * --------------------------------
 * Provides a RESTful API abstraction over localStorage for all CRUD operations.
 * This layer simulates async network calls with proper loading/error/success states,
 * making the codebase ready for a real backend swap (just change the implementation
 * inside each method).
 *
 * Pattern: Repository / Data-Access-Object pattern
 *   - Each resource (rides, bookings, users, reviews, etc.) has CRUD methods
 *   - All methods return Promises (async/await compatible)
 *   - Simulated network latency for realistic UX
 *   - Proper error handling with custom ApiError class
 *
 * To connect a real backend later:
 *   1. Replace the localStorage calls with fetch()/axios calls
 *   2. Update BASE_URL to point to your REST API
 *   3. Everything else (components, context) stays the same
 */

import { STORAGE_KEYS, USERS_KEY, REVIEWS_KEY, RECUR_KEY, FAV_KEY, SAVEDR_KEY, INITIAL_RIDES, INITIAL_REVIEWS } from '../data/seedData';
import { Store } from '../utils/storage';

// ---------- Configuration ----------
const SIMULATED_DELAY_MS = parseInt(import.meta.env.VITE_API_DELAY, 10) || 80;
const API_MODE = import.meta.env.VITE_API_MODE || 'local'; // 'local' | 'remote'

// ---------- Custom Error ----------
export class ApiError extends Error {
  constructor(message, status = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// ---------- Helpers ----------
function delay(ms = SIMULATED_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId(prefix = 'id') {
  return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
}

function safeGet(key, fallback = []) {
  return Store.get(key, fallback);
}

function safeSave(key, value) {
  if (!Store.set(key, value)) {
    throw new ApiError('Could not persist data. Browser storage may be full.', 507, 'STORAGE_FULL');
  }
  return value;
}

// ---------- Rides API ----------
export const RidesAPI = {
  async getAll() {
    await delay();
    return safeGet(STORAGE_KEYS.RIDES, INITIAL_RIDES);
  },

  async getById(id) {
    await delay();
    const rides = safeGet(STORAGE_KEYS.RIDES, []);
    const ride = rides.find((r) => r.id === id);
    if (!ride) throw new ApiError('Ride not found.', 404, 'NOT_FOUND');
    return ride;
  },

  async create(rideData) {
    await delay();
    if (!rideData.origin || !rideData.dest) {
      throw new ApiError('Origin and destination are required.', 400, 'VALIDATION_ERROR');
    }
    const ride = { id: generateId('ride'), status: 'active', createdAt: Date.now(), ...rideData };
    const rides = safeGet(STORAGE_KEYS.RIDES, []);
    const updated = [ride, ...rides];
    safeSave(STORAGE_KEYS.RIDES, updated);
    return ride;
  },

  async update(id, changes) {
    await delay();
    const rides = safeGet(STORAGE_KEYS.RIDES, []);
    const idx = rides.findIndex((r) => r.id === id);
    if (idx === -1) throw new ApiError('Ride not found.', 404, 'NOT_FOUND');
    const updated = { ...rides[idx], ...changes };
    rides[idx] = updated;
    safeSave(STORAGE_KEYS.RIDES, rides);
    return updated;
  },

  async delete(id) {
    await delay();
    const rides = safeGet(STORAGE_KEYS.RIDES, []);
    const idx = rides.findIndex((r) => r.id === id);
    if (idx === -1) throw new ApiError('Ride not found.', 404, 'NOT_FOUND');
    rides[idx] = { ...rides[idx], status: 'cancelled', cancelledAt: Date.now() };
    safeSave(STORAGE_KEYS.RIDES, rides);
    return rides[idx];
  },

  async bulkSave(rides) {
    await delay();
    safeSave(STORAGE_KEYS.RIDES, rides);
    return rides;
  }
};

// ---------- Bookings API ----------
export const BookingsAPI = {
  async getAll() {
    await delay();
    return safeGet(STORAGE_KEYS.BOOKINGS, []);
  },

  async getByUser(email) {
    await delay();
    const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
    return bookings.filter((b) => b.user === email);
  },

  async getByRide(rideId) {
    await delay();
    const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
    return bookings.filter((b) => b.rideId === rideId);
  },

  async create(bookingData) {
    await delay();
    if (!bookingData.rideId || !bookingData.user) {
      throw new ApiError('Ride ID and user are required.', 400, 'VALIDATION_ERROR');
    }
    const booking = { id: generateId('bk'), at: Date.now(), status: 'accepted', ...bookingData };
    const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
    safeSave(STORAGE_KEYS.BOOKINGS, [booking, ...bookings]);
    return booking;
  },

  async update(id, changes) {
    await delay();
    const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) throw new ApiError('Booking not found.', 404, 'NOT_FOUND');
    bookings[idx] = { ...bookings[idx], ...changes };
    safeSave(STORAGE_KEYS.BOOKINGS, bookings);
    return bookings[idx];
  },

  async bulkSave(bookings) {
    await delay();
    safeSave(STORAGE_KEYS.BOOKINGS, bookings);
    return bookings;
  }
};

// ---------- Users / Auth API ----------
export const UsersAPI = {
  async getAll() {
    await delay();
    return safeGet(USERS_KEY, []);
  },

  async findByEmail(email) {
    await delay();
    const users = safeGet(USERS_KEY, []);
    return users.find((u) => u.email === email.trim().toLowerCase()) || null;
  },

  async login(email, password) {
    await delay();
    const cleanEmail = email.trim().toLowerCase();
    const users = safeGet(USERS_KEY, []);
    const found = users.find((u) => u.email === cleanEmail);
    if (!found) throw new ApiError('No account found for this email. Please sign up first.', 401, 'USER_NOT_FOUND');
    if (found.password !== password) throw new ApiError('Incorrect password. Please try again.', 401, 'INVALID_CREDENTIALS');
    return found;
  },

  async register(userData) {
    await delay();
    const email = userData.email.trim().toLowerCase();
    const users = safeGet(USERS_KEY, []);
    if (users.some((u) => u.email === email)) {
      throw new ApiError('An account with this email already exists. Please log in.', 409, 'DUPLICATE_EMAIL');
    }
    const created = { ...userData, email };
    safeSave(USERS_KEY, [...users, created]);
    return created;
  },

  async updateProfile(email, profileData) {
    await delay();
    const users = safeGet(USERS_KEY, []);
    const idx = users.findIndex((u) => u.email === email);
    if (idx === -1) throw new ApiError('User not found.', 404, 'NOT_FOUND');
    users[idx] = { ...users[idx], ...profileData };
    safeSave(USERS_KEY, users);
    return users[idx];
  }
};

// ---------- Reviews API ----------
export const ReviewsAPI = {
  async getAll() {
    await delay();
    return safeGet(REVIEWS_KEY, INITIAL_REVIEWS);
  },

  async create(reviewData) {
    await delay();
    if (!reviewData.rating || !reviewData.text) {
      throw new ApiError('Rating and review text are required.', 400, 'VALIDATION_ERROR');
    }
    const reviews = safeGet(REVIEWS_KEY, INITIAL_REVIEWS);
    const updated = [reviewData, ...reviews];
    safeSave(REVIEWS_KEY, updated);
    return reviewData;
  }
};

// ---------- Favourites API ----------
export const FavouritesAPI = {
  async getAll() {
    await delay();
    return safeGet(FAV_KEY, []);
  },

  async toggle(rideId, currentList) {
    await delay();
    const had = currentList.includes(rideId);
    const next = had ? currentList.filter((x) => x !== rideId) : [...currentList, rideId];
    safeSave(FAV_KEY, next);
    return { added: !had, list: next };
  },

  async save(list) {
    await delay();
    safeSave(FAV_KEY, list);
    return list;
  }
};

// ---------- Saved Rides API ----------
export const SavedRidesAPI = {
  async getAll() {
    await delay();
    return safeGet(SAVEDR_KEY, []);
  },

  async save(list) {
    await delay();
    safeSave(SAVEDR_KEY, list);
    return list;
  }
};

// ---------- Recurring Schedules API ----------
export const RecurringAPI = {
  async getAll() {
    await delay();
    return safeGet(RECUR_KEY, []);
  },

  async create(scheduleData) {
    await delay();
    const schedules = safeGet(RECUR_KEY, []);
    safeSave(RECUR_KEY, [scheduleData, ...schedules]);
    return scheduleData;
  },

  async update(id, changes) {
    await delay();
    const schedules = safeGet(RECUR_KEY, []);
    const idx = schedules.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError('Schedule not found.', 404, 'NOT_FOUND');
    schedules[idx] = { ...schedules[idx], ...changes };
    safeSave(RECUR_KEY, schedules);
    return schedules[idx];
  },

  async bulkSave(schedules) {
    await delay();
    safeSave(RECUR_KEY, schedules);
    return schedules;
  }
};

// ---------- Unified API Object ----------
const api = {
  rides: RidesAPI,
  bookings: BookingsAPI,
  users: UsersAPI,
  reviews: ReviewsAPI,
  favourites: FavouritesAPI,
  savedRides: SavedRidesAPI,
  recurring: RecurringAPI,
  mode: API_MODE,
  ApiError
};

export default api;
