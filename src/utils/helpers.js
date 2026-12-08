/* Shared date, time, fare, and formatting utilities preserved from original CarpoolCampus */

export const FUEL_PRICE = Number(import.meta.env.VITE_FUEL_PRICE) || 105;

export const CITY_DIST = {
  Chandigarh: 40,
  Mohali: 34,
  Zirakpur: 27,
  Panchkula: 38,
  Patiala: 29,
  Ambala: 31,
  Rajpura: 8
};

export const CITIES = Object.keys(CITY_DIST);

const CAMPUS_LANDMARKS = [
  'chitkara',
  'le corbusier',
  'picasso block',
  'turing block',
  'main gate rajpura',
  'nh-64'
];

export function normalizeLocation(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function isChitkaraLocation(text) {
  const t = normalizeLocation(text);
  return Boolean(t && t.includes('chitkara'));
}

export function parsePlaceTerms(s) {
  return String(s || '')
    .split(',')
    .map((t) => normalizeLocation(t))
    .filter(Boolean);
}

export function matchesLocation(ridePlace, queryTerm) {
  const place = normalizeLocation(ridePlace);
  const term = normalizeLocation(queryTerm);
  if (!term) return true;
  if (!place) return false;

  const placeIsCampus = isChitkaraLocation(place);
  const termIsCampus = isChitkaraLocation(term);

  if (termIsCampus) {
    return placeIsCampus;
  }

  if (placeIsCampus) {
    return CAMPUS_LANDMARKS.some((lm) => lm !== 'chitkara' && term.includes(lm) && place.includes(lm));
  }

  return place.includes(term);
}

export function cityKey(text) {
  const t = normalizeLocation(text);
  if (!t || isChitkaraLocation(t)) return null;
  return CITIES.find((c) => t.includes(c.toLowerCase())) || null;
}

export function fareFor(dist, veh, pass, trip) {
  const bike = veh === 'Bike';
  const mileage = bike ? 40 : 15;
  const legs = trip === 'round' ? 2 : 1;
  const fuelCost = (dist / mileage) * FUEL_PRICE * legs;
  const total = fuelCost;
  const passengers = bike ? 1 : Math.min(4, Math.max(1, parseInt(pass, 10) || 1));
  const riders = passengers + 1;
  const perSeat = Math.min(150 * legs, Math.max(20, Math.round(total / riders / 5) * 5));
  return { dist, mileage, legs, fuelCost, total, passengers, riders, perSeat };
}

export function isoOf(d) {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function dateInDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoOf(d);
}

export const todayISO = () => dateInDays(0);
export const tomorrowISO = () => dateInDays(1);

const EVAL_START = '2026-12-14';
export function rideDay(n) {
  const t = dateInDays(1);
  const b = EVAL_START > t ? EVAL_START : t;
  const d = new Date(b + 'T00:00:00');
  d.setDate(d.getDate() + n - 1);
  return isoOf(d);
}

export function initials(name) {
  return String(name || '?').trim().substring(0, 2).toUpperCase();
}

export function toMinutes(t) {
  const m = String(t || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return 0;
  let h = +m[1];
  const ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + +m[2];
}

export function fmtTime(t24) {
  const parts = String(t24).split(':').map(Number);
  const h = parts[0];
  const m = parts[1];
  return String(h % 12 || 12).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ' ' + (h >= 12 ? 'PM' : 'AM');
}

export function to24(t) {
  const m = toMinutes(t);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

export function dtOf(date, time) {
  return new Date(String(date) + 'T' + to24(time) + ':00');
}

export function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
}

export function hash(s) {
  let h = 0;
  const str = String(s);
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export const uid = (p) => p + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
export const money = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN');
export const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export function longDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d)
    ? String(iso)
    : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function whenLabel(iso) {
  const diff = Math.round((new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 86400000);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return 'on ' + new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function sessionOf(r) {
  return r.session || (toMinutes(r.time) >= 720 ? 'evening' : 'morning');
}

export function kindOf(r) {
  return r.trip === 'round' ? 'round' : sessionOf(r);
}

export function cityText(r) {
  return kindOf(r) === 'evening' ? r.dest : r.origin;
}

export function matchRideRoute(ride, fromQuery, toQuery) {
  const fromTerms = parsePlaceTerms(fromQuery);
  const toTerms = parsePlaceTerms(toQuery);

  if (!fromTerms.length && !toTerms.length) {
    return { matched: true, leg: kindOf(ride) === 'round' ? 'both' : 'forward' };
  }

  const forwardFrom = !fromTerms.length || fromTerms.some((t) => matchesLocation(ride.origin, t));
  const forwardTo = !toTerms.length || toTerms.some((t) => matchesLocation(ride.dest, t));
  const forwardMatch = forwardFrom && forwardTo;

  if (kindOf(ride) !== 'round') {
    return forwardMatch ? { matched: true, leg: 'forward' } : { matched: false, leg: null };
  }

  const returnFrom = !fromTerms.length || fromTerms.some((t) => matchesLocation(ride.dest, t));
  const returnTo = !toTerms.length || toTerms.some((t) => matchesLocation(ride.origin, t));
  const returnMatch = returnFrom && returnTo;

  if (forwardMatch && returnMatch) return { matched: true, leg: 'both' };
  if (forwardMatch) return { matched: true, leg: 'forward' };
  if (returnMatch) return { matched: true, leg: 'return' };
  return { matched: false, leg: null };
}

export function timesText(x) {
  return kindOf(x) === 'round' && x.returnTime ? x.time + ' → back ' + x.returnTime : x.time;
}

export function kindLabel(x) {
  const k = kindOf(x);
  return k === 'round' ? 'Round Trip' : k === 'evening' ? 'One Way • Evening' : 'One Way • Morning';
}

export function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' hr ago';
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function phoneDigits(raw) {
  return String(raw || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
}

export function formatPhone(raw) {
  const d = phoneDigits(raw);
  return '+91 ' + d.slice(0, 5) + ' ' + d.slice(5);
}

export function passScore(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

export const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

export const hhmm = (v) => {
  const m = /^(\d{2}):(\d{2})$/.exec(String(v || ''));
  return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : -1;
};

export const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function scheduleDays(s) {
  if (s.pattern === 'daily') return [0, 1, 2, 3, 4, 5, 6];
  if (s.pattern === 'weekdays') return [1, 2, 3, 4, 5];
  if (s.pattern === 'weekends') return [0, 6];
  return s.days || [];
}

export function patternText(s) {
  if (s.pattern === 'daily') return 'Every day';
  if (s.pattern === 'weekdays') return 'Weekdays (Mon–Fri)';
  if (s.pattern === 'weekends') return 'Weekends (Sat, Sun)';
  return (
    scheduleDays(s)
      .slice()
      .sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b))
      .map((d) => DAY_NAMES[d])
      .join(', ') || 'No days selected'
  );
}

export function occurrenceDates(s) {
  const out = [];
  const days = scheduleDays(s);
  const d = new Date(s.startDate + 'T00:00:00');
  const end = new Date(s.endDate + 'T00:00:00');
  if (isNaN(d) || isNaN(end)) return out;
  while (d <= end && out.length < 100) {
    if (days.includes(d.getDay())) out.push(isoOf(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export const futureDates = (s) => {
  const today = todayISO();
  const now = Date.now();
  return occurrenceDates(s).filter((d) => d > today || (d === today && dtOf(d, s.time).getTime() > now));
};
