import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RideCard from '../components/RideCard';
import { activeBooking, rStatus, useApp } from '../context/AppContext';
import { CITIES, cityKey, cityText, kindOf, toMinutes, todayISO } from '../utils/helpers';
import { scrollToSection } from '../utils/scroll';

const DEFAULT_FILTERS = {
  trip: 'all',
  slot: 'all',
  date: '',
  city: 'all',
  maxPrice: 300,
  veh: 'all',
  seatsEq: 0,
  savedOnly: false,
  mineOnly: false,
  ladies: false,
  hideFull: true
};

const placeTerms = (s) =>
  String(s || '')
    .toLowerCase()
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

const byTime = (a, b) =>
  String(a.date || '').localeCompare(String(b.date || '')) ||
  toMinutes(a.time) - toMinutes(b.time);

const SORTERS = {
  earliest: byTime,
  fare: (a, b) => a.price - b.price || byTime(a, b),
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || byTime(a, b)
};

export default function FindRidePage() {
  const { rides, bookings, user, savedRides } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS }));
  const [query, setQuery] = useState({ from: '', to: '', date: '' });
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const [sort, setSort] = useState('earliest');

  // Sync URL query params into filters/search state
  useEffect(() => {
    const qFrom = searchParams.get('from') || searchParams.get('q') || '';
    const qTo = searchParams.get('to') || '';
    const qDate = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.get('date') || '')
      ? searchParams.get('date')
      : '';
    const t = searchParams.get('time');
    const qSlot = t === 'morning' || t === 'evening' ? t : 'all';
    const qSaved = searchParams.get('saved') === '1';

    setQuery({ from: qFrom, to: qTo, date: '' });
    setFromInput(qFrom);
    setToInput(qTo);
    setFilters((prev) => ({
      ...prev,
      date: qDate,
      slot: qSlot,
      savedOnly: qSaved
    }));
  }, [searchParams]);

  const updateUrlParams = useCallback(
    (nextFrom, nextTo, nextDate, nextSaved) => {
      const p = new URLSearchParams();
      if (nextFrom) p.set('from', nextFrom);
      if (nextTo) p.set('to', nextTo);
      if (nextDate) p.set('date', nextDate);
      if (nextSaved) p.set('saved', '1');
      setSearchParams(p, { replace: true });
    },
    [setSearchParams]
  );

  const bookedRideIds = useMemo(() => {
    if (!user) return new Set();
    return new Set(
      bookings
        .filter((b) => b.user === user.email && activeBooking(b))
        .map((b) => b.rideId)
    );
  }, [bookings, user]);

  const isMine = useCallback((r) => Boolean(user && r.owner && r.owner === user.email), [user]);
  const bookedByMe = useCallback((r) => bookedRideIds.has(r.id), [bookedRideIds]);

  const counts = useMemo(() => {
    const base = rides.filter(
      (r) => rStatus(r) === 'active' && r.date >= todayISO() && !bookedByMe(r)
    );
    const n = (fn) => base.filter(fn).length;
    return {
      all: base.length,
      oneway: n((r) => kindOf(r) !== 'round'),
      round: n((r) => kindOf(r) === 'round'),
      morning: n((r) => kindOf(r) === 'morning'),
      evening: n((r) => kindOf(r) === 'evening'),
      mine: user ? rides.filter((r) => r.owner === user.email && rStatus(r) === 'active').length : 0
    };
  }, [rides, bookedByMe, user]);

  const filteredList = useMemo(() => {
    const matches = (r) => {
      if (rStatus(r) !== 'active' || r.date < todayISO()) return false;
      if (bookedByMe(r)) return false;
      const k = kindOf(r);
      if (r.price > filters.maxPrice) return false;
      if (filters.trip === 'oneway' && k === 'round') return false;
      if (filters.trip === 'round' && k !== 'round') return false;
      if (filters.slot === 'morning' && k === 'evening') return false;
      if (filters.slot === 'evening' && k === 'morning') return false;
      const dt = filters.date || query.date;
      if (dt && r.date !== dt) return false;
      if (filters.city !== 'all' && cityKey(cityText(r)) !== filters.city) return false;
      if (filters.veh !== 'all' && r.vehicle !== filters.veh) return false;
      if (filters.mineOnly && !isMine(r)) return false;
      if (filters.savedOnly && !savedRides.includes(r.id)) return false;
      if (filters.hideFull && r.seats <= 0) return false;
      if (filters.seatsEq > 0 && r.seats !== filters.seatsEq) return false;
      if (filters.ladies && !(r.amen || []).includes('Ladies Only')) return false;
      const from = placeTerms(query.from);
      const to = placeTerms(query.to);
      if (from.length && !from.some((t) => cityText(r).toLowerCase().includes(t))) return false;
      if (to.length) {
        const both = (r.origin + ' ' + r.dest).toLowerCase();
        if (!to.some((t) => both.includes(t))) return false;
      }
      return true;
    };

    const sorted = rides.filter(matches).sort(SORTERS[sort] || byTime);
    if (filters.mineOnly) return sorted;
    return sorted.filter((r) => !isMine(r)).concat(sorted.filter(isMine));
  }, [rides, bookedByMe, isMine, savedRides, filters, query, sort]);

  const handleSearchSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const f = fromInput.trim();
      const t = toInput.trim();
      setQuery({ from: f, to: t, date: '' });
      updateUrlParams(f, t, filters.date, filters.savedOnly);
      scrollToSection('rides-container');
    },
    [filters.date, filters.savedOnly, fromInput, toInput, updateUrlParams]
  );

  const resetFilters = useCallback(() => {
    setFilters({ ...DEFAULT_FILTERS });
    setQuery({ from: '', to: '', date: '' });
    setFromInput('');
    setToInput('');
    setSort('earliest');
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const stepPrice = (dir) => {
    setFilters((prev) => ({
      ...prev,
      maxPrice: Math.min(300, Math.max(20, prev.maxPrice + dir * 20))
    }));
  };

  const sv = filters.savedOnly;
  const countLabel = filters.mineOnly
    ? `Showing ${filteredList.length} ride${filteredList.length === 1 ? '' : 's'} offered by you`
    : `Showing ${filteredList.length}${sv ? ' saved' : ' verified'}${
        sv
          ? ` ride${filteredList.length === 1 ? '' : 's'}`
          : ` campus commute${filteredList.length === 1 ? '' : 's'}`
      }`;

  return (
    <main id="view-find-ride" className="view-section active">
      <div className="container">
        <div className="fr-head">
          <div>
            <h2>Available University Carpools</h2>
            <p>Find a verified Chitkara commute and book your seat.</p>
          </div>
        </div>

        <form className="fr-bar" id="fr-form" noValidate onSubmit={handleSearchSubmit}>
          <span className="fb-pill pf">
            <i className="fa-solid fa-location-dot"></i> From
          </span>
          <input
            type="text"
            id="fr-from"
            className="form-control"
            aria-label="From"
            placeholder="e.g. Mohali or Chandigarh"
            autoComplete="off"
            value={fromInput}
            onChange={(e) => setFromInput(e.target.value)}
          />
          <span className="fb-pill pt">
            <i className="fa-solid fa-flag-checkered"></i> To
          </span>
          <input
            type="text"
            id="fr-to"
            className="form-control"
            placeholder="e.g. Chitkara"
            autoComplete="off"
            aria-label="To"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" id="fr-search-btn">
            <i className="fa-solid fa-magnifying-glass"></i> Search
          </button>
        </form>

        <div className="find-layout">
          <aside className="filter-card">
            <div className="fc-head">
              <strong>
                <i className="fa-solid fa-filter"></i> Filters
              </strong>
              <button type="button" className="btn btn-sm btn-secondary" onClick={resetFilters}>
                Reset
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Trip Type</label>
              <label className="radio-option slot">
                <input
                  type="radio"
                  name="trip-filter"
                  value="all"
                  checked={filters.trip === 'all'}
                  onChange={() => setFilters((p) => ({ ...p, trip: 'all' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">All Rides</span>
                </span>
                <span className="slot-count">{counts.all}</span>
              </label>

              <label className="radio-option slot">
                <input
                  type="radio"
                  name="trip-filter"
                  value="oneway"
                  checked={filters.trip === 'oneway'}
                  onChange={() => setFilters((p) => ({ ...p, trip: 'oneway' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">
                    <i className="fa-solid fa-arrow-right fc-ic"></i> One Way
                  </span>
                </span>
                <span className="slot-count">{counts.oneway}</span>
              </label>

              <label className="radio-option slot">
                <input
                  type="radio"
                  name="trip-filter"
                  value="round"
                  checked={filters.trip === 'round'}
                  onChange={() => setFilters((p) => ({ ...p, trip: 'round' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">
                    <i className="fa-solid fa-right-left fc-ic"></i> Round Trip (2-Way)
                  </span>
                  <small>City in the morning, back home in the evening</small>
                </span>
                <span className="slot-count">{counts.round}</span>
              </label>
            </div>

            <div className="filter-divider"></div>

            <div className="form-group">
              <label className="form-label">
                Ride Time <span className="fc-sub">(one way)</span>
              </label>
              <label className="radio-option slot">
                <input
                  type="radio"
                  name="slot-filter"
                  value="all"
                  checked={filters.slot === 'all'}
                  onChange={() => setFilters((p) => ({ ...p, slot: 'all' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">All Day Rides</span>
                </span>
              </label>

              <label className="radio-option slot">
                <input
                  type="radio"
                  name="slot-filter"
                  value="morning"
                  checked={filters.slot === 'morning'}
                  onChange={() => setFilters((p) => ({ ...p, slot: 'morning' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">
                    <i className="fa-solid fa-sun fc-ic"></i> Morning Rides
                  </span>
                  <small>To campus • 7:20 - 8:40 AM</small>
                </span>
                <span className="slot-count">{counts.morning}</span>
              </label>

              <label className="radio-option slot">
                <input
                  type="radio"
                  name="slot-filter"
                  value="evening"
                  checked={filters.slot === 'evening'}
                  onChange={() => setFilters((p) => ({ ...p, slot: 'evening' }))}
                />
                <span className="ro-text">
                  <span className="ro-main">
                    <i className="fa-solid fa-moon fc-ic"></i> Evening Rides
                  </span>
                  <small>From campus • 4:00 - 5:00 PM</small>
                </span>
                <span className="slot-count">{counts.evening}</span>
              </label>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-date">
                Travel Date
              </label>
              <input
                type="date"
                id="filter-date"
                className="form-control"
                min={todayISO()}
                value={filters.date}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilters((p) => ({ ...p, date: val }));
                  updateUrlParams(query.from, query.to, val, filters.savedOnly);
                }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-city">
                City
              </label>
              <select
                id="filter-city"
                className="form-control"
                value={filters.city}
                onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
              >
                <option value="all">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-price">
                Max Price:{' '}
                <span id="price-val" style={{ color: 'var(--primary)' }}>
                  ₹{filters.maxPrice}
                </span>
              </label>
              <div className="price-ctl">
                <button
                  type="button"
                  aria-label="Decrease max price by 20 rupees"
                  title="-₹20"
                  onClick={() => stepPrice(-1)}
                >
                  −
                </button>
                <input
                  type="range"
                  id="filter-price"
                  min="20"
                  max="300"
                  step="20"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters((p) => ({ ...p, maxPrice: parseInt(e.target.value, 10) }))
                  }
                />
                <button
                  type="button"
                  aria-label="Increase max price by 20 rupees"
                  title="+₹20"
                  onClick={() => stepPrice(1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-veh">
                Vehicle Category
              </label>
              <select
                id="filter-veh"
                className="form-control"
                value={filters.veh}
                onChange={(e) => setFilters((p) => ({ ...p, veh: e.target.value }))}
              >
                <option value="all">All Vehicles</option>
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
              </select>
            </div>

            <div className="filter-divider"></div>

            <div className="form-group">
              <label className="form-label">Seats Remaining</label>
              {[
                [0, 'Any Seats'],
                [1, '1 Seat Remaining'],
                [2, '2 Seats Remaining'],
                [3, '3 Seats Remaining'],
                [4, '4 Seats Remaining']
              ].map(([val, lbl]) => (
                <label className="radio-option" key={val}>
                  <input
                    type="radio"
                    name="seats-filter"
                    value={val}
                    checked={filters.seatsEq === val}
                    onChange={() => setFilters((p) => ({ ...p, seatsEq: val }))}
                  />{' '}
                  {lbl}
                </label>
              ))}
            </div>

            <div className="filter-divider"></div>

            <div className="fc-checks">
              <label className="chk-row">
                <input
                  type="checkbox"
                  id="filter-mine"
                  checked={filters.mineOnly}
                  onChange={(e) => setFilters((p) => ({ ...p, mineOnly: e.target.checked }))}
                />{' '}
                <i className="fa-solid fa-user" style={{ color: 'var(--primary)' }}></i> My Rides
                only <span className="slot-count">{counts.mine}</span>
              </label>

              <label className="chk-row">
                <input
                  type="checkbox"
                  id="filter-saved"
                  checked={filters.savedOnly}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFilters((p) => ({ ...p, savedOnly: checked }));
                    updateUrlParams(query.from, query.to, filters.date, checked);
                  }}
                />{' '}
                <i className="fa-solid fa-bookmark" style={{ color: 'var(--primary)' }}></i> Saved
                Rides only <span className="slot-count">{savedRides.length}</span>
              </label>

              <label className="chk-row">
                <input
                  type="checkbox"
                  id="filter-ladies"
                  checked={filters.ladies}
                  onChange={(e) => setFilters((p) => ({ ...p, ladies: e.target.checked }))}
                />{' '}
                <i className="fa-solid fa-person-dress" style={{ color: 'var(--primary)' }}></i>{' '}
                Ladies Only Commute
              </label>

              <label className="chk-row">
                <input
                  type="checkbox"
                  id="filter-hidefull"
                  checked={filters.hideFull}
                  onChange={(e) => setFilters((p) => ({ ...p, hideFull: e.target.checked }))}
                />{' '}
                <i className="fa-solid fa-eye-slash" style={{ color: 'var(--primary)' }}></i>{' '}
                Auto-hide full rides
              </label>
            </div>
          </aside>

          <section>
            <div className="rides-toolbar">
              <div className="count" id="rides-count-label">
                {countLabel}
              </div>
              <div className="sort-box">
                <label className="sort-lbl" htmlFor="fr-sort">
                  Sort by
                </label>
                <select
                  id="fr-sort"
                  className="form-control sort-sel"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="earliest">Earliest Departure</option>
                  <option value="fare">Lowest Fare (₹)</option>
                  <option value="rating">Highest Driver Rating</option>
                </select>
              </div>
            </div>

            <div className="rides-list" id="rides-container">
              {filteredList.length > 0 ? (
                filteredList.map((r) => <RideCard key={r.id} ride={r} />)
              ) : filters.mineOnly ? (
                <div className="state-box">
                  {user ? (
                    <>
                      You have not offered any rides that match these filters.{' '}
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => navigate('/offer-ride')}
                      >
                        Offer a ride
                      </button>
                    </>
                  ) : (
                    'Sign in to see the rides you offered.'
                  )}
                </div>
              ) : sv && savedRides.length === 0 ? (
                <div className="state-box">
                  You have not saved any rides yet. Tap the bookmark on a ride to save it, then come
                  back to this filter.
                </div>
              ) : sv ? (
                <div className="state-box">
                  None of your saved rides match the current search and filters.
                </div>
              ) : (
                <div className="state-box">
                  No rides match your search. Try a different date or clear the filters, or{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => navigate('/offer-ride')}
                  >
                    offer a ride
                  </button>{' '}
                  on this route.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
