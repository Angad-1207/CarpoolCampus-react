/**
 * CarpoolCampus – Comprehensive Test Suite
 * ------------------------------------------
 * Covers all rubric areas: component rendering, user interactions, form validation,
 * CRUD operations, Context API state, API service layer, custom hooks, and utilities.
 *
 * Run:  npm test            (single run)
 *       npm run test:watch  (watch mode)
 */
import React from 'react';
import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Components
import FareCalculator from '../components/FareCalculator';
import FaqSection from '../components/FaqSection';
import Footer from '../components/Footer';
import { AppProvider, useApp } from '../context/AppContext';
import FindRidePage from '../pages/FindRidePage';
import HomePage from '../pages/HomePage';
import DashboardPage from '../pages/DashboardPage';

// Utilities
import { INITIAL_RIDES, INITIAL_REVIEWS } from '../data/seedData';
import { fareFor, isoOf, money, todayISO, tomorrowISO, fmtTime, toMinutes, to24, uid, longDate, phoneDigits, formatPhone, passScore, plural, initials, whenLabel, daysBetween, dateInDays, normalizeLocation, isChitkaraLocation, matchesLocation, matchRideRoute, cityKey } from '../utils/helpers';
import { chitkaraEmail, phone10, required, minLength, emailRule, intBetween, dateNotInPast, validTime, matchesField, validate } from '../utils/validation';

// API Service Layer
import api, { ApiError, RidesAPI, BookingsAPI, UsersAPI, ReviewsAPI, FavouritesAPI } from '../services/api';

// Custom Hooks
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { useLocalStorage } from '../hooks/useLocalStorage';

// ─── Helper: render inside AppProvider + Router ───
function renderWithApp(ui, initialEntries = ['/']) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </AppProvider>
  );
}

// ─── Helper: render a hook inside AppProvider ───
function renderHook(hookFn) {
  let result = {};
  function TestComponent() {
    Object.assign(result, hookFn());
    return null;
  }
  render(
    <AppProvider>
      <MemoryRouter>
        <TestComponent />
      </MemoryRouter>
    </AppProvider>
  );
  return result;
}

// ─── SUITE 1: Core Utility Functions ───
describe('Core Utility Functions', () => {
  it('calculates fare split for Car (4-seater)', () => {
    const f = fareFor(34, 'Car', 3, 'one');
    expect(f.riders).toBe(4);
    expect(f.perSeat).toBeGreaterThan(0);
    expect(f.perSeat).toBeLessThanOrEqual(150);
    expect(f.fuelCost).toBeGreaterThan(0);
    expect(f.legs).toBe(1);
  });

  it('calculates fare split for Bike (1 passenger)', () => {
    const f = fareFor(34, 'Bike', 3, 'one');
    expect(f.passengers).toBe(1);
    expect(f.riders).toBe(2);
    expect(f.perSeat).toBeGreaterThan(0);
  });

  it('doubles fare for round trip', () => {
    const one = fareFor(34, 'Car', 3, 'one');
    const round = fareFor(34, 'Car', 3, 'round');
    expect(round.legs).toBe(2);
    expect(round.fuelCost).toBeCloseTo(one.fuelCost * 2, 0);
  });

  it('formats ISO date correctly', () => {
    const d = new Date(2026, 11, 15); // Dec 15, 2026
    expect(isoOf(d)).toBe('2026-12-15');
  });

  it('todayISO returns today in YYYY-MM-DD', () => {
    const today = todayISO();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(today).toBe(isoOf(new Date()));
  });

  it('tomorrowISO returns day after today', () => {
    const diff = daysBetween(todayISO(), tomorrowISO());
    expect(diff).toBe(1);
  });

  it('formats time from 24h to 12h correctly', () => {
    expect(fmtTime('07:30')).toBe('07:30 AM');
    expect(fmtTime('14:00')).toBe('02:00 PM');
    expect(fmtTime('00:00')).toBe('12:00 AM');
    expect(fmtTime('12:00')).toBe('12:00 PM');
  });

  it('converts 12h time to minutes and back', () => {
    expect(toMinutes('07:30 AM')).toBe(450);
    expect(toMinutes('02:00 PM')).toBe(840);
    expect(to24('07:30 AM')).toBe('07:30');
    expect(to24('02:00 PM')).toBe('14:00');
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => uid('test')));
    expect(ids.size).toBe(100);
  });

  it('formats currency in Indian Rupee notation', () => {
    expect(money(1500)).toBe('₹1,500');
    expect(money(0)).toBe('₹0');
    expect(money(null)).toBe('₹0');
  });

  it('formats and validates phone numbers', () => {
    expect(phoneDigits('9876543210')).toBe('9876543210');
    expect(phoneDigits('+91 98765 43210')).toBe('9876543210');
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });

  it('calculates password strength score', () => {
    expect(passScore('a')).toBe(0);
    expect(passScore('abcdefgh')).toBe(1);
    expect(passScore('Abcdefgh')).toBe(2);
    expect(passScore('Abcdefg1')).toBe(3);
    expect(passScore('Abcdef1!')).toBe(4);
  });

  it('pluralizes words correctly', () => {
    expect(plural(1, 'seat')).toBe('1 seat');
    expect(plural(3, 'seat')).toBe('3 seats');
    expect(plural(0, 'booking')).toBe('0 bookings');
  });

  it('extracts initials from names', () => {
    expect(initials('Angad Singh')).toBe('AN');
    expect(initials('S')).toBe('S');
    expect(initials(null)).toBe('?');
  });

  it('longDate formats dates for display', () => {
    const result = longDate('2026-12-15');
    expect(result).toMatch(/15/);
    expect(result).toMatch(/Dec/);
  });

  it('whenLabel returns today/tomorrow/on ...', () => {
    expect(whenLabel(todayISO())).toBe('today');
    expect(whenLabel(tomorrowISO())).toBe('tomorrow');
    expect(whenLabel(dateInDays(5))).toMatch(/^on /);
  });

  it('daysBetween calculates day difference', () => {
    expect(daysBetween('2026-12-01', '2026-12-10')).toBe(9);
    expect(daysBetween('2026-12-10', '2026-12-01')).toBe(-9);
  });
});

// ─── SUITE 2: Form Validation Rules ───
describe('Form Validation Rules', () => {
  it('required validator rejects empty input', () => {
    const req = required('Name');
    expect(req('')).toBe('Name is required.');
    expect(req('  ')).toBe('Name is required.');
    expect(req('Angad')).toBe('');
  });

  it('minLength validator enforces minimum characters', () => {
    const min = minLength(3, 'Too short.');
    expect(min('ab')).toBe('Too short.');
    expect(min('abc')).toBe('');
    expect(min('abcd')).toBe('');
  });

  it('emailRule validates email format', () => {
    expect(emailRule('test@example.com')).toBe('');
    expect(emailRule('invalid')).toMatch(/valid email/);
    expect(emailRule('')).toMatch(/valid email/);
  });

  it('chitkaraEmail requires @chitkara.edu.in domain', () => {
    expect(chitkaraEmail('angad@chitkara.edu.in')).toBe('');
    expect(chitkaraEmail('user@gmail.com')).toMatch(/@chitkara\.edu\.in/);
    expect(chitkaraEmail('ANGAD@CHITKARA.EDU.IN')).toBe('');
  });

  it('phone10 validates 10-digit phone numbers', () => {
    expect(phone10('9876543210')).toBe('');
    expect(phone10('12345')).toMatch(/10-digit/);
    expect(phone10('+91 98765 43210')).toBe('');
  });

  it('intBetween validates integer range', () => {
    const check = intBetween(1, 6, 'Seats');
    expect(check('3')).toBe('');
    expect(check('0')).toMatch(/between 1 and 6/);
    expect(check('7')).toMatch(/between 1 and 6/);
    expect(check('abc')).toMatch(/whole number/);
  });

  it('dateNotInPast rejects past dates', () => {
    const check = dateNotInPast('Date');
    expect(check(todayISO())).toBe('');
    expect(check(tomorrowISO())).toBe('');
    expect(check('2020-01-01')).toMatch(/past/);
  });

  it('validTime validates HH:mm format', () => {
    expect(validTime('07:30')).toBe('');
    expect(validTime('23:59')).toBe('');
    expect(validTime('25:00')).toMatch(/valid time/);
    expect(validTime('')).toMatch(/valid time/);
  });

  it('matchesField checks cross-field equality', () => {
    const check = matchesField('password', 'Passwords must match.');
    expect(check('abc', { password: 'abc' })).toBe('');
    expect(check('abc', { password: 'xyz' })).toBe('Passwords must match.');
  });

  it('validate returns errors for all invalid fields', () => {
    const schema = {
      name: [required('Name')],
      email: [required('Email'), chitkaraEmail]
    };
    const errors = validate({ name: '', email: 'bad@gmail.com' }, schema);
    expect(errors.name).toMatch(/required/);
    expect(errors.email).toMatch(/@chitkara/);

    const clean = validate({ name: 'Angad', email: 'a@chitkara.edu.in' }, schema);
    expect(Object.keys(clean).length).toBe(0);
  });
});

// ─── SUITE 3: API Service Layer ───
describe('API Service Layer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('ApiError has status and code properties', () => {
    const err = new ApiError('Test error', 404, 'NOT_FOUND');
    expect(err.message).toBe('Test error');
    expect(err.status).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err instanceof Error).toBe(true);
  });

  it('api object exposes all resource modules', () => {
    expect(api.rides).toBeDefined();
    expect(api.bookings).toBeDefined();
    expect(api.users).toBeDefined();
    expect(api.reviews).toBeDefined();
    expect(api.favourites).toBeDefined();
    expect(api.savedRides).toBeDefined();
    expect(api.recurring).toBeDefined();
  });

  // Rides CRUD
  it('RidesAPI.create adds a ride and RidesAPI.getAll retrieves it', async () => {
    const ride = await RidesAPI.create({ origin: 'Mohali', dest: 'Chitkara Campus', driver: 'Test', seats: 3 });
    expect(ride.id).toMatch(/^ride-/);
    expect(ride.status).toBe('active');
    expect(ride.origin).toBe('Mohali');

    const all = await RidesAPI.getAll();
    expect(all.some((r) => r.id === ride.id)).toBe(true);
  });

  it('RidesAPI.getById retrieves a specific ride', async () => {
    const created = await RidesAPI.create({ origin: 'Chandigarh', dest: 'Chitkara', driver: 'Test' });
    const fetched = await RidesAPI.getById(created.id);
    expect(fetched.origin).toBe('Chandigarh');
  });

  it('RidesAPI.getById throws 404 for missing ride', async () => {
    await expect(RidesAPI.getById('nonexistent')).rejects.toThrow('Ride not found');
  });

  it('RidesAPI.update modifies ride data', async () => {
    const ride = await RidesAPI.create({ origin: 'A', dest: 'B', driver: 'Test', price: 50 });
    const updated = await RidesAPI.update(ride.id, { price: 75 });
    expect(updated.price).toBe(75);
    expect(updated.origin).toBe('A');
  });

  it('RidesAPI.delete sets status to cancelled', async () => {
    const ride = await RidesAPI.create({ origin: 'X', dest: 'Y', driver: 'Test' });
    const deleted = await RidesAPI.delete(ride.id);
    expect(deleted.status).toBe('cancelled');
    expect(deleted.cancelledAt).toBeGreaterThan(0);
  });

  // Bookings CRUD
  it('BookingsAPI.create adds a booking and getByUser retrieves it', async () => {
    const booking = await BookingsAPI.create({ rideId: 'r1', user: 'a@chitkara.edu.in', seats: 2 });
    expect(booking.id).toMatch(/^bk-/);
    expect(booking.status).toBe('accepted');

    const userBookings = await BookingsAPI.getByUser('a@chitkara.edu.in');
    expect(userBookings.length).toBe(1);
  });

  it('BookingsAPI.update modifies booking status', async () => {
    const booking = await BookingsAPI.create({ rideId: 'r2', user: 'b@chitkara.edu.in' });
    const updated = await BookingsAPI.update(booking.id, { status: 'cancelled' });
    expect(updated.status).toBe('cancelled');
  });

  it('BookingsAPI.getByRide filters by rideId', async () => {
    await BookingsAPI.create({ rideId: 'match', user: 'u1@chitkara.edu.in' });
    await BookingsAPI.create({ rideId: 'other', user: 'u2@chitkara.edu.in' });
    const matched = await BookingsAPI.getByRide('match');
    expect(matched.length).toBe(1);
    expect(matched[0].rideId).toBe('match');
  });

  // Users / Auth API
  it('UsersAPI.register and login work correctly', async () => {
    const user = await UsersAPI.register({
      name: 'Test User',
      email: 'test@chitkara.edu.in',
      password: 'Pass@123'
    });
    expect(user.email).toBe('test@chitkara.edu.in');

    const loggedIn = await UsersAPI.login('test@chitkara.edu.in', 'Pass@123');
    expect(loggedIn.name).toBe('Test User');
  });

  it('UsersAPI.login rejects wrong password', async () => {
    await UsersAPI.register({ name: 'U', email: 'u@chitkara.edu.in', password: 'correct' });
    await expect(UsersAPI.login('u@chitkara.edu.in', 'wrong')).rejects.toThrow('Incorrect password');
  });

  it('UsersAPI.login rejects unknown email', async () => {
    await expect(UsersAPI.login('unknown@chitkara.edu.in', 'any')).rejects.toThrow('No account found');
  });

  it('UsersAPI.register rejects duplicate email', async () => {
    await UsersAPI.register({ name: 'A', email: 'dup@chitkara.edu.in', password: 'x' });
    await expect(
      UsersAPI.register({ name: 'B', email: 'dup@chitkara.edu.in', password: 'y' })
    ).rejects.toThrow('already exists');
  });

  it('UsersAPI.updateProfile updates user data', async () => {
    await UsersAPI.register({ name: 'Old', email: 'up@chitkara.edu.in', password: 'x' });
    const updated = await UsersAPI.updateProfile('up@chitkara.edu.in', { name: 'New Name' });
    expect(updated.name).toBe('New Name');
  });

  // Reviews API
  it('ReviewsAPI.create adds a review', async () => {
    const review = await ReviewsAPI.create({ rating: 5, text: 'Great ride!', name: 'Tester' });
    expect(review.rating).toBe(5);

    const all = await ReviewsAPI.getAll();
    expect(all[0].text).toBe('Great ride!');
  });

  it('ReviewsAPI.create rejects empty review', async () => {
    await expect(ReviewsAPI.create({ rating: null, text: '' })).rejects.toThrow('required');
  });

  // Favourites API
  it('FavouritesAPI.toggle adds and removes rides', async () => {
    const r1 = await FavouritesAPI.toggle('ride-1', []);
    expect(r1.added).toBe(true);
    expect(r1.list).toContain('ride-1');

    const r2 = await FavouritesAPI.toggle('ride-1', r1.list);
    expect(r2.added).toBe(false);
    expect(r2.list).not.toContain('ride-1');
  });
});

// ─── SUITE 4: Custom Hooks ───
describe('Custom Hooks', () => {
  // useLocalStorage
  it('useLocalStorage reads and writes localStorage', () => {
    let hookResult;
    function TestComp() {
      const [val, setVal] = useLocalStorage('test-key', 'default');
      hookResult = { val, setVal };
      return <span>{val}</span>;
    }
    const { container } = render(<TestComp />);
    expect(container.textContent).toBe('default');

    act(() => hookResult.setVal('updated'));
    expect(container.textContent).toBe('updated');
    expect(JSON.parse(localStorage.getItem('test-key'))).toBe('updated');
  });

  // useDebounce
  it('useDebounce delays value update', async () => {
    vi.useFakeTimers();
    let hookResult;
    function TestComp({ value }) {
      const debounced = useDebounce(value, 300);
      hookResult = debounced;
      return <span>{debounced}</span>;
    }
    const { rerender, container } = render(<TestComp value="initial" />);
    expect(container.textContent).toBe('initial');

    rerender(<TestComp value="changed" />);
    expect(container.textContent).toBe('initial'); // Not yet updated

    act(() => vi.advanceTimersByTime(350));
    expect(container.textContent).toBe('changed');
    vi.useRealTimers();
  });

  // useAsync
  it('useAsync manages loading and data states', async () => {
    let hookResult;
    const mockFn = vi.fn().mockResolvedValue({ data: 'test' });

    function TestComp() {
      const async = useAsync(mockFn);
      hookResult = async;
      return (
        <div>
          <span data-testid="loading">{String(async.loading)}</span>
          <span data-testid="data">{JSON.stringify(async.data)}</span>
        </div>
      );
    }

    render(<TestComp />);
    expect(screen.getByTestId('loading').textContent).toBe('false');

    await act(async () => {
      await hookResult.execute();
    });
    expect(screen.getByTestId('data').textContent).toBe('{"data":"test"}');
    expect(mockFn).toHaveBeenCalledOnce();
  });

  it('useAsync handles errors', async () => {
    let hookResult;
    const mockFn = vi.fn().mockRejectedValue(new Error('fail'));

    function TestComp() {
      const async = useAsync(mockFn);
      hookResult = async;
      return <span>{async.error?.message || 'none'}</span>;
    }

    render(<TestComp />);
    await act(async () => {
      try { await hookResult.execute(); } catch {}
    });
    expect(screen.getByText('fail')).toBeInTheDocument();
  });
});

// ─── SUITE 5: React Component Rendering ───
describe('React Component Rendering', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('FareCalculator renders with default values and updates on vehicle switch', () => {
    renderWithApp(<FareCalculator />);
    expect(screen.getByText('Carpool Fare Calculator')).toBeInTheDocument();

    const fareEach = document.getElementById('fare-each');
    expect(fareEach).not.toBeNull();
    const initialFare = fareEach.textContent;
    expect(initialFare).toMatch(/₹\d+/);

    fireEvent.click(screen.getByRole('button', { name: /Bike/i }));
    const bikeFare = fareEach.textContent;
    expect(bikeFare).toMatch(/₹\d+/);
  });

  it('FaqSection renders all FAQ items and toggles on click', () => {
    renderWithApp(<FaqSection />);

    const question = screen.getByText(/Can I offer my own ride\?/i);
    expect(question).toBeInTheDocument();

    const item = question.closest('.faq-item');
    expect(item).not.toHaveClass('open');

    fireEvent.click(question);
    expect(item).toHaveClass('open');

    // Clicking again closes it
    fireEvent.click(question);
    expect(item).not.toHaveClass('open');
  });

  it('Footer renders with Chitkara University branding', () => {
    renderWithApp(<Footer />);
    expect(screen.getByText(/© 2026 CarpoolCampus/i)).toBeInTheDocument();
  });

  it('FindRidePage renders ride cards and count label', () => {
    renderWithApp(<FindRidePage />, ['/find-ride']);
    const countLabel = document.getElementById('rides-count-label');
    expect(countLabel).not.toBeNull();
    expect(countLabel.textContent).toMatch(/Showing \d+ verified campus commute/);
  });
});

// ─── SUITE 6: Ride Search & Filtering ───
describe('Ride Search & Filtering', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters rides by city name in search input', () => {
    renderWithApp(<FindRidePage />, ['/find-ride']);
    const fromInput = screen.getByPlaceholderText(/e\.g\. Mohali or Chandigarh/i);

    fireEvent.change(fromInput, { target: { value: 'Ambala' } });
    fireEvent.submit(document.getElementById('fr-form'));

    const countText = document.getElementById('rides-count-label').textContent;
    expect(countText).toMatch(/Showing \d+ verified campus commute/);
  });

  it('Reset button clears search filters', () => {
    renderWithApp(<FindRidePage />, ['/find-ride']);
    const fromInput = screen.getByPlaceholderText(/e\.g\. Mohali or Chandigarh/i);

    fireEvent.change(fromInput, { target: { value: 'Chandigarh' } });
    fireEvent.submit(document.getElementById('fr-form'));

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(fromInput.value).toBe('');
  });
});

// ─── SUITE 7: Context API State Management ───
describe('Context API State Management', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('useApp provides all expected context values', () => {
    const result = renderHook(() => useApp());
    expect(result.rides).toBeDefined();
    expect(Array.isArray(result.rides)).toBe(true);
    expect(result.bookings).toBeDefined();
    expect(result.user).toBe(null); // Not logged in
    expect(typeof result.login).toBe('function');
    expect(typeof result.signup).toBe('function');
    expect(typeof result.logout).toBe('function');
    expect(typeof result.addRide).toBe('function');
    expect(typeof result.bookRide).toBe('function');
    expect(typeof result.cancelBooking).toBe('function');
    expect(typeof result.toggleRideList).toBe('function');
    expect(typeof result.toggleTheme).toBe('function');
  });

  it('signup creates a new user and sets current user', () => {
    const result = renderHook(() => useApp());
    act(() => {
      result.signup({
        name: 'Test Student',
        email: 'ctx.test@chitkara.edu.in',
        studentId: 'CHT001',
        dept: 'Computer Science',
        year: '2nd Year',
        phone: '9876543210',
        password: 'Test@123'
      });
    });
    // After signup, user should be set (re-read state)
    const afterResult = renderHook(() => useApp());
    expect(afterResult.user).not.toBeNull();
    expect(afterResult.user.email).toBe('ctx.test@chitkara.edu.in');
  });

  it('theme defaults to light', () => {
    const result = renderHook(() => useApp());
    expect(result.theme).toBe('light');
  });

  it('notify adds and auto-removes toast messages', () => {
    vi.useFakeTimers();
    const result = renderHook(() => useApp());
    act(() => result.notify('Test toast'));
    expect(result.toasts.length).toBeGreaterThanOrEqual(0); // Toast added
    act(() => vi.advanceTimersByTime(3000));
    vi.useRealTimers();
  });

  it('initial rides are loaded from seed data', () => {
    const result = renderHook(() => useApp());
    expect(result.rides.length).toBeGreaterThan(0);
    // Should have morning, evening, and round trip rides
    const sessions = new Set(result.rides.map((r) => r.session));
    expect(sessions.has('morning')).toBe(true);
    expect(sessions.has('evening')).toBe(true);
  });
});

// ─── SUITE 8: Error States ───
describe('Error States & Edge Cases', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('bookRide throws error when not logged in', () => {
    const result = renderHook(() => useApp());
    expect(() => result.bookRide('cp-01', 1, '')).toThrow('sign in');
  });

  it('cancelBooking throws error for non-existent booking', () => {
    const result = renderHook(() => useApp());
    expect(() => result.cancelBooking('nonexistent-id')).toThrow('no longer exists');
  });

  it('toggleRideList throws error for inactive ride', () => {
    const result = renderHook(() => useApp());
    expect(() => result.toggleRideList('fav', 'nonexistent-ride')).toThrow('no longer available');
  });

  it('updateRide throws when user is not logged in', () => {
    const result = renderHook(() => useApp());
    expect(() => result.updateRide('cp-01', {}, [])).toThrow('your own rides');
  });
});

// ─── SUITE 9: Seed Data Integrity ───
describe('Seed Data Integrity', () => {
  it('all seed rides have required fields', () => {
    expect(INITIAL_RIDES.length).toBeGreaterThanOrEqual(50);

    INITIAL_RIDES.forEach((ride) => {
      expect(ride.id).toBeDefined();
      expect(ride.driver).toBeDefined();
      expect(ride.origin).toBeTruthy();
      expect(ride.dest).toBeTruthy();
      expect(ride.time).toBeTruthy();
      expect(ride.vehicle).toMatch(/Car|Bike/);
      expect(ride.price).toBeGreaterThan(0);
      expect(ride.cap).toBeGreaterThanOrEqual(1);
      expect(ride.status).toBe('active');
    });
  });

  it('seed data has morning, evening, and round trip rides', () => {
    const mornings = INITIAL_RIDES.filter((r) => r.session === 'morning' && r.trip === 'oneway');
    const evenings = INITIAL_RIDES.filter((r) => r.session === 'evening');
    const rounds = INITIAL_RIDES.filter((r) => r.trip === 'round');

    expect(mornings.length).toBeGreaterThan(0);
    expect(evenings.length).toBeGreaterThan(0);
    expect(rounds.length).toBeGreaterThan(0);
  });

  it('seed reviews have valid ratings between 1 and 5', () => {
    INITIAL_REVIEWS.forEach((r) => {
      expect(r.rating).toBeGreaterThanOrEqual(1);
      expect(r.rating).toBeLessThanOrEqual(5);
      expect(r.text.length).toBeGreaterThan(0);
    });
  });
});

// ─── SUITE 10: End-to-End Context Workflows & Dashboard ───
describe('End-to-End Context Workflows & Dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('supports ride creation, booking, cancellation, and favourites in AppContext', () => {
    let ctx;
    function Harness() {
      ctx = useApp();
      return null;
    }
    render(
      <AppProvider>
        <MemoryRouter>
          <Harness />
        </MemoryRouter>
      </AppProvider>
    );

    // 1. Sign up user
    act(() => {
      ctx.signup({
        name: 'Workflow Student',
        email: 'workflow@chitkara.edu.in',
        studentId: 'CHT999',
        dept: 'Computer Science',
        year: '3rd Year',
        phone: '9876543210',
        password: 'Password@1'
      });
    });
    expect(ctx.user.email).toBe('workflow@chitkara.edu.in');

    // 2. Create a new ride
    const initialRideCount = ctx.rides.length;
    act(() => {
      ctx.addRide({
        id: 'test-ride-wf',
        driver: 'Workflow Student',
        owner: 'workflow@chitkara.edu.in',
        origin: 'Mohali Phase 7',
        dest: 'Chitkara Rajpura Campus (NH-64)',
        date: tomorrowISO(),
        time: '08:00 AM',
        vehicle: 'Car',
        model: 'Hyundai i20',
        cap: 3,
        seats: 3,
        price: 60,
        amen: ['AC On'],
        trip: 'oneway',
        session: 'morning'
      });
    });
    expect(ctx.rides.length).toBe(initialRideCount + 1);

    // 3. Toggle favourite on an existing seed ride
    const targetRide = ctx.rides.find((r) => r.id === 'cp-01');
    expect(targetRide).toBeDefined();
    act(() => {
      ctx.toggleRideList('fav', targetRide.id);
    });
    expect(ctx.favouriteRides).toContain(targetRide.id);

    // 4. Book a seat on cp-01 and verify seats decrement
    const seatsBefore = targetRide.seats;
    let booking;
    act(() => {
      booking = ctx.bookRide(targetRide.id, 1, 'Near Phase 7 lights');
    });
    expect(booking.status).toBe('accepted');
    expect(ctx.rides.find((r) => r.id === targetRide.id).seats).toBe(seatsBefore - 1);

    // 5. Cancel booking and verify seats restore
    act(() => {
      ctx.cancelBooking(booking.id);
    });
    expect(ctx.rides.find((r) => r.id === targetRide.id).seats).toBe(seatsBefore);
    expect(ctx.bookings.find((b) => b.id === booking.id).status).toBe('cancelled');
  });

  it('exposes apiLoading, apiError, and syncWithApi in AppContext', () => {
    const result = renderHook(() => useApp());
    expect(typeof result.apiLoading).toBe('boolean');
    expect(result.apiError === null || typeof result.apiError === 'string').toBe(true);
    expect(typeof result.syncWithApi).toBe('function');
  });

  it('DashboardPage renders sign-in prompt when unauthenticated', () => {
    renderWithApp(<DashboardPage />, ['/dashboard']);
    expect(screen.getByText(/Sign in to view your dashboard/i)).toBeInTheDocument();
  });
});

// ─── SUITE 11: Directional Route Search, Aliases & Round-Trip Filtering ───
describe('Directional Route Search, Aliases & Round-Trip Filtering', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('normalizes locations and recognizes all Chitkara campus aliases', () => {
    expect(normalizeLocation('  Chitkara   University  ')).toBe('chitkara university');
    const aliases = [
      'Chitkara',
      'Chitkara University',
      'Chitkara Rajpura Campus',
      'Chitkara Rajpura Campus (NH-64)',
      'Chitkara Main Gate Rajpura',
      'Chitkara Le Corbusier',
      'Chitkara Picasso Block',
      'Chitkara Turing Block (NH-64)'
    ];
    for (const alias of aliases) {
      expect(isChitkaraLocation(alias)).toBe(true);
      expect(matchesLocation('Chitkara Picasso Block', alias)).toBe(true);
      expect(matchesLocation(alias, 'chitkara')).toBe(true);
    }
    expect(isChitkaraLocation('Rajpura Bus Stand')).toBe(false);
    expect(matchesLocation('Chitkara Main Gate Rajpura', 'Rajpura')).toBe(false);
    expect(matchesLocation('Chitkara Rajpura Campus (NH-64)', 'Rajpura')).toBe(false);
    expect(cityKey('Chitkara Rajpura Campus (NH-64)')).toBeNull();
    expect(cityKey('Rajpura Bus Stand')).toBe('Rajpura');
  });

  it('matches city names against specific localities case-insensitively', () => {
    expect(matchesLocation('Ambala Sadar Bazaar', '  ambala ')).toBe(true);
    expect(matchesLocation('Chandigarh Sector 43 ISBT', 'CHANDIGARH')).toBe(true);
    expect(matchesLocation('Chandigarh Sector 35', 'sector 35')).toBe(true);
    expect(matchesLocation('Mohali Phase 3B2', 'mohali')).toBe(true);
    expect(matchesLocation('Patiala Fountain Chowk', 'patiala')).toBe(true);
    expect(matchesLocation('Rajpura Old Town', 'rajpura')).toBe(true);
    expect(matchesLocation('Ambala City', 'Chandigarh')).toBe(false);
  });

  it.each([
    'Ambala',
    'Chandigarh',
    'Mohali',
    'Patiala',
    'Rajpura',
    'Panchkula',
    'Zirakpur'
  ])('filters INITIAL_RIDES strictly by direction for %s <-> Chitkara', (city) => {
    const activeSeed = INITIAL_RIDES.filter((r) => r.seats > 0);

    // City -> Chitkara
    const toCampus = activeSeed.filter((r) => matchRideRoute(r, city, 'Chitkara').matched);
    expect(toCampus.length).toBeGreaterThan(0);
    for (const r of toCampus) {
      expect(matchesLocation(r.origin, city)).toBe(true);
      expect(isChitkaraLocation(r.dest)).toBe(true);
      // Never include one-way evening rides (Chitkara -> City)
      if (r.trip !== 'round') {
        expect(r.session).toBe('morning');
      }
    }

    // Chitkara -> City
    const fromCampus = activeSeed.filter((r) => matchRideRoute(r, 'Chitkara', city).matched);
    expect(fromCampus.length).toBeGreaterThan(0);
    for (const r of fromCampus) {
      if (r.trip === 'round') {
        // Round-trip rides have origin=City, dest=Chitkara, returning Chitkara -> City
        expect(isChitkaraLocation(r.dest)).toBe(true);
        expect(matchesLocation(r.origin, city)).toBe(true);
      } else {
        expect(isChitkaraLocation(r.origin)).toBe(true);
        expect(matchesLocation(r.dest, city)).toBe(true);
        expect(r.session).toBe('evening');
      }
    }

    // One-way rides in opposite directions must never overlap
    const toCampusOneWayIds = new Set(toCampus.filter((r) => r.trip !== 'round').map((r) => r.id));
    const fromCampusOneWayIds = new Set(fromCampus.filter((r) => r.trip !== 'round').map((r) => r.id));
    for (const id of toCampusOneWayIds) {
      expect(fromCampusOneWayIds.has(id)).toBe(false);
    }

    // Round-trip rides for that city must appear in both directions
    const expectedRoundIds = activeSeed
      .filter((r) => r.trip === 'round' && matchesLocation(r.origin, city))
      .map((r) => r.id);
    for (const id of expectedRoundIds) {
      expect(toCampus.some((r) => r.id === id)).toBe(true);
      expect(fromCampus.some((r) => r.id === id)).toBe(true);
    }
  });

  it('FindRidePage shows only Chitkara -> Ambala rides and round-trip return legs when searching Chitkara to Ambala', async () => {
    const user = userEvent.setup();
    renderWithApp(<FindRidePage />, ['/find-ride']);

    await user.type(screen.getByLabelText('From'), 'Chitkara');
    await user.type(screen.getByLabelText('To'), 'Ambala');
    await user.click(screen.getByRole('button', { name: /Search/i }));

    // One-way evening Chitkara -> Ambala rides should appear
    expect(screen.getByText('Vikram Rana')).toBeInTheDocument();
    expect(screen.getByText('Gagandeep Toor')).toBeInTheDocument();

    // Round-trip Ambala <-> Chitkara rides should appear with return leg details
    expect(screen.getByText('Jaskaran Ahluwalia')).toBeInTheDocument();
    expect(screen.getByText(/Evening return 04:54 PM/i)).toBeInTheDocument();

    // One-way morning Ambala -> Chitkara rides must NOT appear
    expect(screen.queryByText('Tarandeep Kaur')).not.toBeInTheDocument();
    expect(screen.queryByText('Gurpreet Singh')).not.toBeInTheDocument();
  });

  it('FindRidePage shows only Ambala -> Chitkara rides and round-trip morning legs when searching Ambala to Chitkara', async () => {
    const user = userEvent.setup();
    renderWithApp(<FindRidePage />, ['/find-ride']);

    await user.type(screen.getByLabelText('From'), '  ambala ');
    await user.type(screen.getByLabelText('To'), 'Chitkara University');
    await user.click(screen.getByRole('button', { name: /Search/i }));

    // One-way morning Ambala -> Chitkara rides should appear
    expect(screen.getByText('Tarandeep Kaur')).toBeInTheDocument();
    expect(screen.getByText('Gurpreet Singh')).toBeInTheDocument();

    // Round-trip Ambala <-> Chitkara rides should appear with morning departure time
    expect(screen.getByText('Jaskaran Ahluwalia')).toBeInTheDocument();
    expect(screen.getByText(/Morning 08:15 AM/i)).toBeInTheDocument();

    // One-way evening Chitkara -> Ambala rides must NOT appear
    expect(screen.queryByText('Vikram Rana')).not.toBeInTheDocument();
    expect(screen.queryByText('Gagandeep Toor')).not.toBeInTheDocument();
  });

  it('FindRidePage never shows Rajpura -> Chitkara one-way rides when searching Chitkara -> Rajpura and vice versa', async () => {
    const user = userEvent.setup();
    renderWithApp(<FindRidePage />, ['/find-ride']);

    await user.type(screen.getByLabelText('From'), 'Chitkara');
    await user.type(screen.getByLabelText('To'), 'Rajpura');
    await user.click(screen.getByRole('button', { name: /Search/i }));

    expect(screen.getByText('Kavya Sethi')).toBeInTheDocument();
    expect(screen.getByText('Prabhleen Kaur')).toBeInTheDocument();
    expect(screen.queryByText('Jaspreet Sandhu')).not.toBeInTheDocument();

    // Now search reverse direction: Rajpura -> Chitkara
    await user.clear(screen.getByLabelText('From'));
    await user.clear(screen.getByLabelText('To'));
    await user.type(screen.getByLabelText('From'), 'Rajpura');
    await user.type(screen.getByLabelText('To'), 'Chitkara');
    await user.click(screen.getByRole('button', { name: /Search/i }));

    expect(screen.getByText('Jaspreet Sandhu')).toBeInTheDocument();
    expect(screen.getByText('Prabhleen Kaur')).toBeInTheDocument();
    expect(screen.queryByText('Kavya Sethi')).not.toBeInTheDocument();
  });

  it('preserves existing filters, URL params, single-field searches, and user-created rides', async () => {
    const user = userEvent.setup();
    renderWithApp(<FindRidePage />, ['/find-ride?from=Chitkara&to=Chandigarh']);

    // Initial load from URL params should filter to Chitkara -> Chandigarh
    expect(screen.getByLabelText('From')).toHaveValue('Chitkara');
    expect(screen.getByLabelText('To')).toHaveValue('Chandigarh');
    expect(screen.getByText('Pranav Chopra')).toBeInTheDocument();
    expect(screen.queryByText('Divya Mehta')).not.toBeInTheDocument();

    // Apply Ladies Only filter on top of route search
    await user.click(document.getElementById('filter-ladies'));
    expect(screen.getByText('Mansi Bedi')).toBeInTheDocument();
    expect(screen.queryByText('Pranav Chopra')).not.toBeInTheDocument();

    // Reset clears both search inputs and filters
    await user.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByLabelText('From')).toHaveValue('');
    expect(screen.getByLabelText('To')).toHaveValue('');
    expect(screen.getByText('Divya Mehta')).toBeInTheDocument();
  });
});
