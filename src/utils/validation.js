import { phoneDigits, todayISO } from './helpers';

export const required = (label) => (v) =>
  String(v == null ? '' : v).trim() ? '' : label + ' is required.';

export const minLength = (n, message) => (v) =>
  String(v == null ? '' : v).trim().length >= n ? '' : message;

export const emailRule = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()) ? '' : 'Enter a valid email address.';

export const chitkaraEmail = (v) =>
  String(v || '').trim().toLowerCase().endsWith('@chitkara.edu.in')
    ? ''
    : 'Must be an official @chitkara.edu.in university email.';

export const phone10 = (v) =>
  /^\d{10}$/.test(phoneDigits(v)) ? '' : 'Enter a valid 10-digit phone number.';

export const intBetween = (min, max, label) => (v) => {
  const s = String(v == null ? '' : v).trim();
  if (!/^-?\d+$/.test(s)) return label + ' must be a whole number.';
  const n = parseInt(s, 10);
  return n >= min && n <= max ? '' : label + ' must be between ' + min + ' and ' + max + '.';
};

export const dateNotInPast = (label) => (v) =>
  String(v) >= todayISO() ? '' : label + ' cannot be in the past.';

export const validTime = (v) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || '')) ? '' : 'Enter a valid time.';

export const matchesField = (other, message) => (v, all) =>
  v === all[other] ? '' : message;

export function validateField(name, values, schema) {
  const rules = schema[name] || [];
  for (const rule of rules) {
    const msg = rule(values[name], values);
    if (msg) return msg;
  }
  return '';
}

export function validate(values, schema) {
  const errors = {};
  Object.keys(schema).forEach((n) => {
    const m = validateField(n, values, schema);
    if (m) errors[n] = m;
  });
  return errors;
}
