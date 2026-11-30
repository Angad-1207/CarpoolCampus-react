import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import {
  AMENITIES,
  DEFAULT_VEHICLE,
  DEMO_PASSENGERS,
  FAV_KEY,
  FIRED_KEY,
  INITIAL_REVIEWS,
  INITIAL_RIDES,
  NOTIF_KEY,
  RECUR_KEY,
  REVIEWS_KEY,
  REVIEW_TEXTS,
  SAVEDR_KEY,
  STORAGE_KEYS,
  THEME_KEY,
  USERS_KEY
} from '../data/seedData';
import {
  cityText,
  dtOf,
  fmtTime,
  formatPhone,
  futureDates,
  hash,
  money,
  patternText,
  plural,
  sessionOf,
  timesText,
  todayISO,
  uid,
  whenLabel
} from '../utils/helpers';
import { Store, initStorage, save, withoutPassword } from '../utils/storage';

const AppContext = createContext(null);

const asArray = (v) => (Array.isArray(v) ? v : []);
const uniq = (a) => Array.from(new Set(asArray(a).filter((x) => typeof x === 'string')));

export const ACTIVE_BK = ['accepted'];
export const COUNTED_BK = ['accepted', 'completed'];
export const bStatus = (b) => {
  const st = b.status || 'accepted';
  return st === 'pending' ? 'accepted' : st === 'rejected' ? 'cancelled' : st;
};
export const rStatus = (r) => r.status || 'active';
export const bkSeats = (b) => b.seats || 1;
export const bkTotal = (b) => b.total || b.price * bkSeats(b);
export const activeBooking = (b) => ACTIVE_BK.includes(bStatus(b));

export function profVehicle(u) {
  const user = u || {};
  return {
    model: user.vehicleModel != null ? user.vehicleModel : DEFAULT_VEHICLE.model,
    plate: user.plate != null ? user.plate : DEFAULT_VEHICLE.plate
  };
}

export function vehLabel(u) {
  const v = profVehicle(u);
  return (v.model + (v.plate ? ' (' + v.plate + ')' : '')).trim();
}

function makeReview(b) {
  const rating = [5, 4, 5, 4, 3][hash(b.id) % 5];
  return { rating, text: REVIEW_TEXTS[rating], at: Date.now() };
}

function getInitialData() {
  initStorage();
  let rides = asArray(Store.get(STORAGE_KEYS.RIDES, INITIAL_RIDES)).filter((r) => !r.sample);
  let bookings = asArray(Store.get(STORAGE_KEYS.BOOKINGS, [])).filter((b) => !b.sample);
  const recurring = asArray(Store.get(RECUR_KEY, [])).filter((x) => !x.sample);
  let rc = false;
  let bc = false;
  rides = rides.map((r) => {
    if (!r.status) {
      rc = true;
      return { ...r, status: 'active' };
    }
    return r;
  });
  bookings = bookings.map((b) => {
    let nb = b;
    if (!b.status || b.status === 'pending') {
      bc = true;
      nb = { ...nb, status: 'accepted' };
    }
    if (nb.status === 'rejected') {
      bc = true;
      nb = { ...nb, status: 'cancelled' };
    }
    if (!nb.at) {
      bc = true;
      nb = { ...nb, at: parseInt(String(b.id).replace(/\D/g, '').slice(0, 13), 10) || Date.now() };
    }
    return nb;
  });
  try {
    if (rc) save(STORAGE_KEYS.RIDES, rides);
    if (bc) save(STORAGE_KEYS.BOOKINGS, bookings);
  } catch (e) {
    /* ignore */
  }
  const rideSet = new Set(rides.map((r) => r.id));
  const activeRideSet = new Set(rides.filter((r) => rStatus(r) === 'active').map((r) => r.id));
  const favouriteRides = uniq(Store.get(FAV_KEY, [])).filter((id) => rideSet.has(id));
  const savedRides = uniq(Store.get(SAVEDR_KEY, [])).filter((id) => activeRideSet.has(id));
  return {
    rides,
    bookings,
    recurring,
    favouriteRides,
    savedRides,
    user: Store.get(STORAGE_KEYS.CURRENT_USER, null),
    notifs: asArray(Store.get(NOTIF_KEY, [])),
    firedKeys: asArray(Store.get(FIRED_KEY, [])),
    reviews: asArray(Store.get(REVIEWS_KEY, INITIAL_REVIEWS)),
    theme: document.documentElement.getAttribute('data-theme') || 'light'
  };
}

export function AppProvider({ children }) {
  const [initial] = useState(getInitialData);
  const [rides, setRides] = useState(initial.rides);
  const [bookings, setBookings] = useState(initial.bookings);
  const [recurring, setRecurring] = useState(initial.recurring);
  const [favouriteRides, setFavouriteRides] = useState(initial.favouriteRides);
  const [savedRides, setSavedRides] = useState(initial.savedRides);
  const [user, setUser] = useState(initial.user);
  const [theme, setTheme] = useState(initial.theme);
  const [notifs, setNotifs] = useState(initial.notifs);
  const [firedKeys, setFiredKeys] = useState(initial.firedKeys);
  const [reviews, setReviews] = useState(initial.reviews);
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null);
  const [sideOpen, setSideOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [offerPrefill, setOfferPrefill] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Sync/verify data through the API service layer on mount
  const syncWithApi = useCallback(async () => {
    setApiLoading(true);
    setApiError(null);
    try {
      const [remoteRides, remoteBookings, remoteReviews] = await Promise.all([
        api.rides.getAll(),
        api.bookings.getAll(),
        api.reviews.getAll()
      ]);
      if (Array.isArray(remoteRides) && remoteRides.length > 0) {
        setRides(remoteRides.filter((r) => !r.sample));
      }
      if (Array.isArray(remoteBookings)) {
        setBookings(remoteBookings.filter((b) => !b.sample));
      }
      if (Array.isArray(remoteReviews) && remoteReviews.length > 0) {
        setReviews(remoteReviews);
      }
    } catch (err) {
      setApiError(err && err.message ? err.message : 'Failed to sync with data service.');
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await syncWithApi();
    })();
    return () => {
      active = false;
    };
  }, [syncWithApi]);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* ignore */
    }
  }, [theme]);

  // Body scroll lock when side drawer is open
  useEffect(() => {
    document.body.classList.toggle('no-scroll', sideOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [sideOpen]);

  // Global Escape key handler for modal, notifications, and side drawer
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModal(null);
        setNotifOpen(false);
        setSideOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, type === 'info' ? 4600 : 2800);
  }, []);

  const addNotif = useCallback(
    (targetUser, type, title, text, opts = {}) => {
      if (opts.key) {
        const k = targetUser + '|' + opts.key;
        if (firedKeys.includes(k)) return false;
        const nextFired = [...firedKeys, k].slice(-800);
        setFiredKeys(nextFired);
        Store.set(FIRED_KEY, nextFired);
      }
      const entry = {
        id: uid('n'),
        user: targetUser,
        type,
        title,
        text,
        at: Date.now(),
        read: false,
        link: opts.link || null,
        key: opts.key || null
      };
      setNotifs((prev) => {
        const next = [entry, ...prev].slice(0, 120);
        Store.set(NOTIF_KEY, next);
        return next;
      });
      if (opts.toast && user && user.email === targetUser) {
        notify(title + ': ' + text, 'info');
      }
      return true;
    },
    [firedKeys, notify, user]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const closeModal = useCallback(() => setModal(null), []);

  const openModal = useCallback((type, payload = null) => {
    setModal({ type, payload });
  }, []);

  const confirmDialog = useCallback((title, text, okLabel, onOk) => {
    setModal({ type: 'confirm', payload: { title, text, okLabel, onOk } });
  }, []);

  // Auth actions
  const login = useCallback((emailRaw, password) => {
    const email = emailRaw.trim().toLowerCase();
    const found = Store.get(USERS_KEY, []).find((u) => u.email === email);
    if (!found) throw new Error('No account found for this email. Please sign up first.');
    if (found.password !== password) throw new Error('Incorrect password. Please try again.');
    const safe = withoutPassword(found);
    save(STORAGE_KEYS.CURRENT_USER, safe);
    setUser(safe);
    return safe;
  }, []);

  const signup = useCallback((v) => {
    const email = v.email.trim().toLowerCase();
    const users = Store.get(USERS_KEY, []);
    if (users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists. Please log in.');
    }
    const created = {
      name: v.name.trim(),
      email,
      studentId: v.studentId.trim(),
      dept: v.dept,
      year: v.year,
      phone: formatPhone(v.phone),
      password: v.password
    };
    save(USERS_KEY, [...users, created]);
    const safe = withoutPassword(created);
    save(STORAGE_KEYS.CURRENT_USER, safe);
    setUser(safe);
    return safe;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setUser(null);
    setNotifOpen(false);
  }, []);

  const updateProfile = useCallback(
    (v) => {
      if (!user) throw new Error('Please sign in first.');
      const updated = {
        ...user,
        name: v.name.trim(),
        studentId: v.studentId.trim(),
        dept: v.dept,
        year: v.year,
        phone: formatPhone(v.phone),
        vehicleModel: String(v.vehicleModel || '').trim(),
        plate: String(v.plate || '').trim().toUpperCase()
      };
      const users = Store.get(USERS_KEY, []);
      const idx = users.findIndex((u) => u.email === user.email);
      if (idx > -1) {
        users[idx] = {
          ...users[idx],
          name: updated.name,
          studentId: updated.studentId,
          dept: updated.dept,
          year: updated.year,
          phone: updated.phone,
          vehicleModel: updated.vehicleModel,
          plate: updated.plate
        };
        save(USERS_KEY, users);
      }
      save(STORAGE_KEYS.CURRENT_USER, updated);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const confirmedSeats = useCallback(
    (rideId) =>
      bookings
        .filter((b) => b.rideId === rideId && COUNTED_BK.includes(bStatus(b)))
        .reduce((s, b) => s + bkSeats(b), 0),
    [bookings]
  );

  const pruneCollections = useCallback((nextRides) => {
    const rideSet = new Set(nextRides.map((r) => r.id));
    const activeSet = new Set(nextRides.filter((r) => rStatus(r) === 'active').map((r) => r.id));
    setFavouriteRides((prev) => {
      const next = uniq(prev.filter((id) => rideSet.has(id)));
      try {
        save(FAV_KEY, next);
      } catch (e) {
        /* ignore */
      }
      return next;
    });
    setSavedRides((prev) => {
      const next = uniq(prev.filter((id) => activeSet.has(id)));
      try {
        save(SAVEDR_KEY, next);
      } catch (e) {
        /* ignore */
      }
      return next;
    });
  }, []);

  const toggleRideList = useCallback(
    (kind, id) => {
      const r = rides.find((x) => x.id === id);
      const list = kind === 'fav' ? favouriteRides : savedRides;
      const had = list.includes(id);
      if (!had && (!r || rStatus(r) !== 'active')) {
        throw new Error('This ride is no longer available.');
      }
      const next = had ? list.filter((x) => x !== id) : uniq([...list, id]);
      if (kind === 'fav') {
        save(FAV_KEY, next);
        setFavouriteRides(next);
      } else {
        save(SAVEDR_KEY, next);
        setSavedRides(next);
      }
      return !had;
    },
    [favouriteRides, rides, savedRides]
  );

  const removeFavourite = useCallback((id) => {
    setFavouriteRides((prev) => {
      const next = prev.filter((x) => x !== id);
      save(FAV_KEY, next);
      return next;
    });
  }, []);

  // Ride CRUD
  const addRide = useCallback(
    (ride) => {
      const full = { status: 'active', createdAt: Date.now(), ...ride };
      const nextRides = [full, ...rides];
      save(STORAGE_KEYS.RIDES, nextRides);
      setRides(nextRides);
      api.rides.bulkSave(nextRides).catch((err) => {
        setApiError(err && err.message ? err.message : 'Failed to sync new ride.');
      });
      addNotif(
        full.owner,
        'offered',
        'Ride Published!',
        `Your ride ${full.origin} → ${full.dest} is live for ${whenLabel(full.date)} ${timesText(full)} with ${plural(full.seats, 'open seat')}.`,
        { link: '/dashboard?tab=offered' }
      );
    },
    [addNotif, rides]
  );

  const cancelRide = useCallback(
    (id, silent = false) => {
      const target = rides.find((x) => x.id === id);
      if (!target || rStatus(target) !== 'active') throw new Error('This ride is no longer active.');
      let hit = 0;
      const nextRides = rides.map((r) => (r.id === id ? { ...r, status: 'cancelled', cancelledAt: Date.now() } : r));
      const nextBookings = bookings.map((b) => {
        if (b.rideId === id && activeBooking(b)) {
          hit++;
          if (!b.sim && b.user !== target.owner) {
            addNotif(
              b.user,
              'cancelled',
              'Ride Cancelled',
              `${b.driver} cancelled the ride ${b.origin} → ${b.dest} (${b.date}).`,
              { link: '/dashboard?tab=bookings' }
            );
          }
          return { ...b, status: 'cancelled', cancelledBy: 'driver', cancelledAt: Date.now() };
        }
        return b;
      });
      save(STORAGE_KEYS.RIDES, nextRides);
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setRides(nextRides);
      setBookings(nextBookings);
      api.bookings.bulkSave(nextBookings).catch(() => {});
      api.rides.bulkSave(nextRides).catch(() => {});
      if (!silent) {
        addNotif(
          target.owner,
          'cancelled',
          target.recurringId ? 'Occurrence Cancelled' : 'Ride Cancelled',
          `Your ride ${target.origin} → ${target.dest} (${whenLabel(target.date)}) was cancelled.${hit ? ' ' + plural(hit, 'booking') + ' cancelled.' : ''} It stays in your ride history.`,
          { link: '/dashboard?tab=history' }
        );
      }
      pruneCollections(nextRides);
      return hit;
    },
    [addNotif, bookings, pruneCollections, rides]
  );

  const updateRide = useCallback(
    (id, v, amen) => {
      const r = rides.find((x) => x.id === id);
      if (!user || !r || r.owner !== user.email) throw new Error('You can only edit your own rides.');
      if (rStatus(r) !== 'active') throw new Error('Only active rides can be edited.');
      const conf = confirmedSeats(id);
      const cap = parseInt(v.seats, 10);
      if (cap < conf) {
        throw new Error('Seats cannot be lower than the ' + plural(conf, 'confirmed passenger') + ' already booked.');
      }
      const round = v.trip === 'round';
      const updatedRide = {
        ...r,
        origin: v.origin.trim(),
        dest: v.dest.trim(),
        time: fmtTime(v.time),
        returnTime: round ? fmtTime(v.returnTime) : '',
        date: r.recurringId ? r.date : v.date,
        vehicle: v.vehicle,
        model: v.model.trim(),
        price: parseInt(v.price, 10),
        cap,
        seats: cap - conf,
        amen: AMENITIES.filter((a) => amen.includes(a)),
        session: v.trip === 'evening' ? 'evening' : 'morning',
        trip: round ? 'round' : 'oneway'
      };
      const nextRides = rides.map((x) => (x.id === id ? updatedRide : x));
      const nextBookings = bookings.map((b) => {
        if (b.rideId === id && activeBooking(b)) {
          if (!b.sim && b.user !== r.owner) {
            addNotif(
              b.user,
              'updated',
              'Ride Updated',
              `${b.driver} updated ${updatedRide.origin} → ${updatedRide.dest}: now ${whenLabel(updatedRide.date)} ${timesText(updatedRide)}.`,
              { link: '/dashboard?tab=bookings' }
            );
          }
          return {
            ...b,
            origin: updatedRide.origin,
            dest: updatedRide.dest,
            time: updatedRide.time,
            returnTime: updatedRide.returnTime,
            date: updatedRide.date,
            trip: updatedRide.trip,
            session: updatedRide.session,
            vehicle: updatedRide.model,
            vehicleType: updatedRide.vehicle
          };
        }
        return b;
      });
      save(STORAGE_KEYS.RIDES, nextRides);
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setRides(nextRides);
      setBookings(nextBookings);
      api.bookings.bulkSave(nextBookings).catch(() => {});
      api.rides.bulkSave(nextRides).catch(() => {});
      addNotif(
        r.owner,
        'updated',
        'Ride Updated',
        `Your ride ${updatedRide.origin} → ${updatedRide.dest} now runs ${whenLabel(updatedRide.date)} ${timesText(updatedRide)} at ${money(updatedRide.price)} per seat with ${plural(updatedRide.seats, 'open seat')}.`,
        { link: '/dashboard?tab=offered' }
      );
      return updatedRide;
    },
    [addNotif, bookings, confirmedSeats, rides, user]
  );

  // Booking CRUD
  const bookRide = useCallback(
    (rideId, count, note) => {
      const n = parseInt(count, 10) || 1;
      if (!user) throw new Error('Please sign in to book a ride.');
      const ride = rides.find((r) => r.id === rideId);
      if (!ride || rStatus(ride) !== 'active') throw new Error('This ride is no longer available.');
      if (ride.owner && ride.owner === user.email) throw new Error("You can't book your own ride.");
      if (ride.seats <= 0) throw new Error('Sorry, this ride is already full.');
      if (n < 1 || n > ride.seats) throw new Error('Only ' + plural(ride.seats, 'seat') + ' left on this ride.');
      if (bookings.some((b) => b.user === user.email && b.rideId === rideId && activeBooking(b))) {
        throw new Error('You already have an active booking on this ride. Cancel it first if you want to change seats.');
      }
      const nextRides = rides.map((r) => (r.id === rideId ? { ...r, seats: r.seats - n } : r));
      const booking = {
        id: uid('bk'),
        at: Date.now(),
        status: 'accepted',
        user: user.email,
        rideId: ride.id,
        driver: ride.driver,
        phone: ride.phone,
        origin: ride.origin,
        dest: ride.dest,
        time: ride.time,
        date: ride.date,
        price: ride.price,
        seats: n,
        total: ride.price * n,
        trip: ride.trip || 'oneway',
        session: sessionOf(ride),
        returnTime: ride.returnTime || '',
        note: String(note || '').trim(),
        vehicle: ride.model,
        vehicleType: ride.vehicle,
        recurringId: ride.recurringId || null
      };
      const nextBookings = [booking, ...bookings];
      save(STORAGE_KEYS.RIDES, nextRides);
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setRides(nextRides);
      setBookings(nextBookings);
      api.bookings.bulkSave(nextBookings).catch(() => {});
      api.rides.bulkSave(nextRides).catch(() => {});
      addNotif(
        user.email,
        'booked',
        'Seat Booked',
        `Your ${plural(n, 'seat')} with ${ride.driver} (${cityText(ride)}, ${whenLabel(ride.date)} ${timesText(ride)}) ${n === 1 ? 'is' : 'are'} booked. The driver's number is unlocked in My Bookings.`,
        { link: '/dashboard?tab=bookings' }
      );
      return booking;
    },
    [addNotif, bookings, rides, user]
  );

  const cancelBooking = useCallback(
    (id) => {
      const b = bookings.find((x) => x.id === id);
      if (!b) throw new Error('This booking no longer exists.');
      if (!activeBooking(b)) throw new Error('Only booked seats can be cancelled.');
      const nextBookings = bookings.map((x) =>
        x.id === id ? { ...x, status: 'cancelled', cancelledBy: 'passenger', cancelledAt: Date.now() } : x
      );
      const nextRides = rides.map((r) =>
        r.id === b.rideId && rStatus(r) === 'active' ? { ...r, seats: r.seats + bkSeats(b) } : r
      );
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      save(STORAGE_KEYS.RIDES, nextRides);
      setBookings(nextBookings);
      setRides(nextRides);
      addNotif(
        b.user,
        'cancelled',
        'Booking Cancelled',
        `Your ${plural(bkSeats(b), 'seat')} with ${b.driver} (${b.origin} → ${b.dest}, ${timesText(b)}) ${bkSeats(b) === 1 ? 'was' : 'were'} released. It stays in your history.`,
        { link: '/dashboard?tab=bookings' }
      );
    },
    [addNotif, bookings, rides]
  );

  const completeBookingById = useCallback(
    (id, auto = false) => {
      const b = bookings.find((x) => x.id === id);
      if (!b || bStatus(b) !== 'accepted') throw new Error('Only booked seats can be completed.');
      const nextBookings = bookings.map((x) =>
        x.id === id ? { ...x, status: 'completed', completedAt: Date.now() } : x
      );
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setBookings(nextBookings);
      addNotif(
        b.user,
        'completed',
        'Ride Completed',
        `Your ride with ${b.driver} (${b.origin} → ${b.dest}) is complete. Tap to see it in your history and rate it.`,
        { link: '/dashboard?tab=history', key: 'complete:' + b.id, toast: !!auto }
      );
    },
    [addNotif, bookings]
  );

  const completeRideById = useCallback(
    (id, auto = false) => {
      const r = rides.find((x) => x.id === id);
      if (!r || rStatus(r) !== 'active') throw new Error('This ride is no longer active.');
      const nextRides = rides.map((x) =>
        x.id === id ? { ...x, status: 'completed', completedAt: Date.now() } : x
      );
      const done = [];
      const nextBookings = bookings.map((b) => {
        if (b.rideId === id && bStatus(b) === 'accepted') {
          const updated = { ...b, status: 'completed', completedAt: Date.now() };
          if (b.sim) {
            if (!updated.review) updated.review = makeReview(updated);
            done.push(updated);
          }
          return updated;
        }
        return b;
      });
      save(STORAGE_KEYS.RIDES, nextRides);
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setRides(nextRides);
      setBookings(nextBookings);
      api.bookings.bulkSave(nextBookings).catch(() => {});
      api.rides.bulkSave(nextRides).catch(() => {});
      const earned = done.reduce((s, b) => s + bkTotal(b), 0);
      addNotif(
        r.owner,
        'completed',
        'Ride Completed',
        `Your ride ${r.origin} → ${r.dest} (${r.date}) is complete${done.length ? ' — you earned ' + money(earned) + ' from ' + plural(done.length, 'passenger') + '.' : '.'}`,
        { link: '/dashboard?tab=history', key: 'complete:o:' + r.id, toast: !!auto }
      );
    },
    [addNotif, bookings, rides]
  );

  const simPassenger = useCallback(
    (rideId) => {
      const r = rides.find((x) => x.id === rideId);
      if (!user || !r || r.owner !== user.email) throw new Error('Only the ride owner can add demo passengers.');
      if (rStatus(r) !== 'active') throw new Error('This ride is no longer active.');
      if (r.seats <= 0) throw new Error('This ride is already full.');
      const taken = bookings.filter((b) => b.rideId === rideId && b.sim).map((b) => b.passenger);
      const name = DEMO_PASSENGERS.find((n) => !taken.includes(n));
      if (!name) throw new Error('All demo passengers have already joined this ride.');
      const simBk = {
        id: uid('bk'),
        at: Date.now(),
        status: 'accepted',
        sim: true,
        passenger: name,
        user: name.toLowerCase().replace(/\s+/g, '.') + '@demo.sim',
        rideId: r.id,
        driver: r.driver,
        phone: '',
        origin: r.origin,
        dest: r.dest,
        time: r.time,
        date: r.date,
        price: r.price,
        seats: 1,
        total: r.price,
        trip: r.trip,
        session: sessionOf(r),
        returnTime: r.returnTime || '',
        note: '',
        vehicle: r.model,
        vehicleType: r.vehicle,
        recurringId: r.recurringId || null
      };
      const nextBookings = [simBk, ...bookings];
      const nextRides = rides.map((x) => (x.id === rideId ? { ...x, seats: x.seats - 1 } : x));
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      save(STORAGE_KEYS.RIDES, nextRides);
      setBookings(nextBookings);
      setRides(nextRides);
    },
    [bookings, rides, user]
  );

  const rateBooking = useCallback(
    (id, v) => {
      const b = bookings.find((x) => x.id === id);
      if (!b || bStatus(b) !== 'completed') throw new Error('Only completed rides can be rated.');
      const nextBookings = bookings.map((x) =>
        x.id === id ? { ...x, review: { rating: parseInt(v.rating, 10), text: String(v.text || '').trim(), at: Date.now() } } : x
      );
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setBookings(nextBookings);
    },
    [bookings]
  );

  // Auto-completion background timer (matches original 2000ms interval)
  useEffect(() => {
    if (!user) return undefined;
    const runTick = () => {
      const me = user.email;
      const now = Date.now();
      const dueBookings = bookings.filter(
        (b) => b.user === me && bStatus(b) === 'accepted' && dtOf(b.date, b.time).getTime() < now
      );
      const dueRides = rides.filter(
        (r) => r.owner === me && rStatus(r) === 'active' && dtOf(r.date, r.time).getTime() < now
      );
      if (!dueBookings.length && !dueRides.length) return;

      const dueBookingIds = new Set(dueBookings.map((b) => b.id));
      const dueRideIds = new Set(dueRides.map((r) => r.id));

      const nextRides = rides.map((r) =>
        dueRideIds.has(r.id) ? { ...r, status: 'completed', completedAt: now } : r
      );
      const nextBookings = bookings.map((b) => {
        if (dueBookingIds.has(b.id) || (dueRideIds.has(b.rideId) && bStatus(b) === 'accepted')) {
          const updated = { ...b, status: 'completed', completedAt: now };
          if (b.sim && !updated.review) updated.review = makeReview(updated);
          return updated;
        }
        return b;
      });
      try {
        save(STORAGE_KEYS.RIDES, nextRides);
        save(STORAGE_KEYS.BOOKINGS, nextBookings);
      } catch (e) {
        /* ignore */
      }
      setRides(nextRides);
      setBookings(nextBookings);
      dueBookings.forEach((b) => {
        addNotif(
          b.user,
          'completed',
          'Ride Completed',
          `Your ride with ${b.driver} (${b.origin} → ${b.dest}) is complete. Tap to see it in your history and rate it.`,
          { link: '/dashboard?tab=history', key: 'complete:' + b.id, toast: true }
        );
      });
      dueRides.forEach((r) => {
        const done = nextBookings.filter((b) => b.rideId === r.id && b.sim && bStatus(b) === 'completed');
        const earned = done.reduce((s, b) => s + bkTotal(b), 0);
        addNotif(
          r.owner,
          'completed',
          'Ride Completed',
          `Your ride ${r.origin} → ${r.dest} (${r.date}) is complete${done.length ? ' — you earned ' + money(earned) + ' from ' + plural(done.length, 'passenger') + '.' : '.'}`,
          { link: '/dashboard?tab=history', key: 'complete:o:' + r.id, toast: true }
        );
      });
      pruneCollections(nextRides);
    };

    runTick();
    const timer = setInterval(runTick, 2000);
    return () => clearInterval(timer);
  }, [addNotif, bookings, pruneCollections, rides, user]);

  // Recurring schedules
  const scheduleFromForm = useCallback(
    (v, amen, days) => {
      const round = v.trip === 'round';
      return {
        driver: user.name,
        phone: user.phone || '',
        owner: user.email,
        pattern: v.repeatPattern,
        days: v.repeatPattern === 'custom' ? days : [],
        startDate: v.date,
        endDate: v.endDate,
        origin: v.origin.trim(),
        dest: v.dest.trim(),
        time: fmtTime(v.time),
        returnTime: round ? fmtTime(v.returnTime) : '',
        vehicle: v.vehicle,
        model: v.model.trim(),
        price: parseInt(v.price, 10),
        cap: parseInt(v.seats, 10),
        amen: AMENITIES.filter((a) => amen.includes(a)),
        session: v.trip === 'evening' ? 'evening' : 'morning',
        trip: round ? 'round' : 'oneway'
      };
    },
    [user]
  );

  const syncScheduleWithState = useCallback(
    (s, currentRides) => {
      const today = todayISO();
      const want = futureDates(s);
      const wantSet = new Set(want);
      let created = 0;
      let updated = 0;
      let removed = 0;
      const fields = {
        driver: s.driver,
        origin: s.origin,
        dest: s.dest,
        time: s.time,
        returnTime: s.returnTime,
        vehicle: s.vehicle,
        model: s.model,
        price: s.price,
        amen: s.amen,
        phone: s.phone,
        owner: s.owner,
        session: s.session,
        trip: s.trip
      };

      const filtered = currentRides.filter((r) => {
        if (r.recurringId !== s.id || rStatus(r) !== 'active' || r.date < today) return true;
        if (wantSet.has(r.date)) return true;
        if (!bookings.some((b) => b.rideId === r.id)) {
          removed++;
          return false;
        }
        return true;
      });

      const updatedList = filtered.map((r) => {
        if (r.recurringId === s.id && rStatus(r) === 'active' && wantSet.has(r.date)) {
          const conf = confirmedSeats(r.id);
          const cap = Math.max(s.cap, conf);
          updated++;
          return { ...r, ...fields, cap, seats: cap - conf };
        }
        return r;
      });

      const have = new Set(updatedList.filter((r) => r.recurringId === s.id).map((r) => r.id));
      const fresh = [];
      want.forEach((d) => {
        const id = 'rec-' + s.id + '-' + d;
        if (have.has(id)) return;
        fresh.push({
          id,
          date: d,
          cap: s.cap,
          seats: s.cap,
          rating: null,
          status: 'active',
          recurringId: s.id,
          ...fields
        });
        created++;
      });

      const nextRides = [...fresh, ...updatedList];
      save(STORAGE_KEYS.RIDES, nextRides);
      setRides(nextRides);
      pruneCollections(nextRides);
      return { created, updated, removed };
    },
    [bookings, confirmedSeats, pruneCollections]
  );

  const createSchedule = useCallback(
    (v, amen, days) => {
      if (!user) throw new Error('Please sign in to offer a ride.');
      const s = { id: uid('rs'), status: 'active', createdAt: Date.now(), ...scheduleFromForm(v, amen, days) };
      if (!futureDates(s).length) {
        throw new Error('No upcoming dates match that pattern between the start and end date. Try a wider range or other weekdays.');
      }
      const nextRecurring = [s, ...recurring];
      save(RECUR_KEY, nextRecurring);
      setRecurring(nextRecurring);
      return syncScheduleWithState(s, rides);
    },
    [recurring, rides, scheduleFromForm, syncScheduleWithState, user]
  );

  const updateSchedule = useCallback(
    (id, v, amen, days) => {
      const s = recurring.find((x) => x.id === id);
      if (!s || s.owner !== (user && user.email)) throw new Error('Schedule not found.');
      if (s.status !== 'active') throw new Error('This series was cancelled and cannot be edited.');
      const next = { ...s, ...scheduleFromForm(v, amen, days) };
      if (!futureDates(next).length) {
        throw new Error('No upcoming dates match that pattern between the start and end date.');
      }
      const nextRecurring = recurring.map((x) => (x.id === id ? next : x));
      save(RECUR_KEY, nextRecurring);
      setRecurring(nextRecurring);
      const r = syncScheduleWithState(next, rides);
      addNotif(
        next.owner,
        'updated',
        'Recurring Schedule Updated',
        `${next.origin} → ${next.dest} (${patternText(next)}, ${next.time}): ${plural(r.created, 'ride')} added, ${plural(r.updated, 'ride')} updated, ${plural(r.removed, 'ride')} removed.`,
        { link: '/dashboard?tab=offered' }
      );
      return r;
    },
    [addNotif, recurring, rides, scheduleFromForm, syncScheduleWithState, user]
  );

  const cancelSeries = useCallback(
    (id) => {
      const s = recurring.find((x) => x.id === id);
      if (!s) throw new Error('Schedule not found.');
      if (s.status !== 'active') throw new Error('This series is already cancelled.');
      const nextRecurring = recurring.map((x) =>
        x.id === id ? { ...x, status: 'cancelled', cancelledAt: Date.now() } : x
      );
      const targetIds = new Set(
        rides.filter((r) => r.recurringId === id && rStatus(r) === 'active').map((r) => r.id)
      );
      let bkCancelled = 0;
      const nextRides = rides.map((r) =>
        targetIds.has(r.id) ? { ...r, status: 'cancelled', cancelledAt: Date.now() } : r
      );
      const nextBookings = bookings.map((b) => {
        if (targetIds.has(b.rideId) && activeBooking(b)) {
          bkCancelled++;
          if (!b.sim && b.user !== s.owner) {
            addNotif(
              b.user,
              'cancelled',
              'Ride Cancelled',
              `${b.driver} cancelled the ride ${b.origin} → ${b.dest} (${b.date}).`,
              { link: '/dashboard?tab=bookings' }
            );
          }
          return { ...b, status: 'cancelled', cancelledBy: 'driver', cancelledAt: Date.now() };
        }
        return b;
      });
      save(RECUR_KEY, nextRecurring);
      save(STORAGE_KEYS.RIDES, nextRides);
      save(STORAGE_KEYS.BOOKINGS, nextBookings);
      setRecurring(nextRecurring);
      setRides(nextRides);
      setBookings(nextBookings);
      pruneCollections(nextRides);
      addNotif(
        s.owner,
        'cancelled',
        'Recurring Series Cancelled',
        `Your series ${s.origin} → ${s.dest} (${patternText(s)}) was cancelled: ${plural(targetIds.size, 'upcoming ride')} removed${bkCancelled ? ', ' + plural(bkCancelled, 'booking') + ' cancelled' : ''}. Past rides stay in your history.`,
        { link: '/dashboard?tab=offered' }
      );
    },
    [addNotif, bookings, pruneCollections, recurring, rides]
  );

  // Reviews
  const addReview = useCallback(
    (rating, text) => {
      const name = user ? user.name : 'Anonymous Student';
      const meta = user
        ? (user.dept || 'Chitkara University') + (user.year ? ', ' + user.year : '') + ' • Chitkara University'
        : 'Chitkara University, Punjab';
      const next = [{ name, meta, rating: parseInt(rating, 10), text: text.trim() }, ...reviews];
      save(REVIEWS_KEY, next);
      setReviews(next);
    },
    [reviews, user]
  );

  // Notifications
  const markNotifRead = useCallback((id) => {
    setNotifs((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      Store.set(NOTIF_KEY, next);
      return next;
    });
  }, []);

  const markAllNotifsRead = useCallback(() => {
    if (!user) return;
    setNotifs((prev) => {
      const next = prev.map((n) => (n.user === user.email ? { ...n, read: true } : n));
      Store.set(NOTIF_KEY, next);
      return next;
    });
  }, [user]);

  const deleteNotif = useCallback((id) => {
    setNotifs((prev) => {
      const next = prev.filter((n) => n.id !== id);
      Store.set(NOTIF_KEY, next);
      return next;
    });
  }, []);

  const clearNotifs = useCallback(() => {
    if (!user) return;
    setNotifs((prev) => {
      const next = prev.filter((n) => n.user !== user.email);
      Store.set(NOTIF_KEY, next);
      return next;
    });
  }, [user]);

  const value = useMemo(
    () => ({
      rides,
      bookings,
      recurring,
      favouriteRides,
      savedRides,
      user,
      theme,
      notifs,
      reviews,
      toasts,
      modal,
      sideOpen,
      notifOpen,
      offerPrefill,
      apiLoading,
      apiError,
      syncWithApi,
      setSideOpen,
      setNotifOpen,
      setOfferPrefill,
      toggleTheme,
      notify,
      openModal,
      closeModal,
      confirmDialog,
      login,
      signup,
      logout,
      updateProfile,
      confirmedSeats,
      toggleRideList,
      removeFavourite,
      addRide,
      cancelRide,
      updateRide,
      bookRide,
      cancelBooking,
      completeBookingById,
      completeRideById,
      simPassenger,
      rateBooking,
      createSchedule,
      updateSchedule,
      cancelSeries,
      addReview,
      markNotifRead,
      markAllNotifsRead,
      deleteNotif,
      clearNotifs
    }),
    [
      rides,
      bookings,
      recurring,
      favouriteRides,
      savedRides,
      user,
      theme,
      notifs,
      reviews,
      toasts,
      modal,
      sideOpen,
      notifOpen,
      offerPrefill,
      apiLoading,
      apiError,
      syncWithApi,
      toggleTheme,
      notify,
      openModal,
      closeModal,
      confirmDialog,
      login,
      signup,
      logout,
      updateProfile,
      confirmedSeats,
      toggleRideList,
      removeFavourite,
      addRide,
      cancelRide,
      updateRide,
      bookRide,
      cancelBooking,
      completeBookingById,
      completeRideById,
      simPassenger,
      rateBooking,
      createSchedule,
      updateSchedule,
      cancelSeries,
      addReview,
      markNotifRead,
      markAllNotifsRead,
      deleteNotif,
      clearNotifs
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
