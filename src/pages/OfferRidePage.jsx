import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FareCalculator from '../components/FareCalculator';
import { scrollToSection } from '../utils/scroll';
import { TripPills } from '../components/RideCard';
import { FieldInput, FieldSelect, FormErrorBanner } from '../components/FormFields';
import { useApp, vehLabel } from '../context/AppContext';
import { AMENITIES, CAMPUS, OFFER_TRIPS } from '../data/seedData';
import {
  CITY_DIST,
  DAY_NAMES,
  DAY_ORDER,
  cityKey,
  dateInDays,
  daysBetween,
  fareFor,
  fmtTime,
  hhmm,
  initials,
  occurrenceDates,
  patternText,
  plural,
  todayISO,
  tomorrowISO
} from '../utils/helpers';
import { rideSchema } from '../utils/rideSchema';
import { useValidatedForm } from '../hooks/useForm';

export default function OfferRidePage() {
  const { user, offerPrefill, setOfferPrefill, addRide, createSchedule, openModal, notify } =
    useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const wantsFare = new URLSearchParams(location.search).get('section') === 'fare-section';
  const [openOffer, setOpenOffer] = useState(!wantsFare);
  const [openFare, setOpenFare] = useState(wantsFare);

  useEffect(() => {
    if (wantsFare) {
      setOpenFare(true);
      setOpenOffer(false);
    }
  }, [wantsFare, location.key]);

  useEffect(() => {
    const onOpen = (e) => {
      if (e.detail === 'fare-section') setOpenFare(true);
    };
    window.addEventListener('cc:open-section', onOpen);
    return () => window.removeEventListener('cc:open-section', onOpen);
  }, []);

  const [initialPre] = useState(() => offerPrefill || {});
  const pt = initialPre.trip || 'morning';
  const initCity = initialPre.city || '';

  const [amen, setAmen] = useState(['AC On']);
  const [days, setDays] = useState([1, 2, 3]);

  useEffect(() => {
    if (offerPrefill) setOfferPrefill(null);
  }, [offerPrefill, setOfferPrefill]);

  const schema = {
    ...rideSchema(1),
    repeatPattern: [
      (v, all) =>
        all.repeat && v === 'custom' && !days.length ? 'Select at least one weekday.' : ''
    ],
    endDate: [
      (v, all) =>
        !all.repeat
          ? ''
          : !v
            ? 'End date is required.'
            : v < all.date
              ? 'End date must be on or after the start date.'
              : daysBetween(all.date, v) > 90
                ? 'A recurring window can be at most 90 days.'
                : ''
    ]
  };

  const { values, setValues, errors, banner, busy, handleChange, handleBlur, handleSubmit } =
    useValidatedForm(
      {
        trip: pt,
        origin: pt === 'evening' ? CAMPUS : initCity,
        dest: pt === 'evening' ? initCity : CAMPUS,
        time: pt === 'evening' ? '16:30' : '08:15',
        date: tomorrowISO(),
        returnTime: '16:30',
        vehicle: initialPre.vehicle || 'Car',
        model: initialPre.model || (user ? vehLabel(user) : ''),
        seats: String(initialPre.seats || 3),
        price: String(initialPre.price || 65),
        repeat: false,
        repeatPattern: 'weekdays',
        endDate: dateInDays(28)
      },
      schema
    );

  const handleTripChange = (e) => {
    const prev = values.trip;
    const nextTrip = e.target.value;
    setValues((v) => {
      const toEve = nextTrip === 'evening';
      const fromEve = prev === 'evening';
      let nextOrigin = v.origin;
      let nextDest = v.dest;
      if (toEve !== fromEve) {
        nextOrigin = v.dest;
        nextDest = v.origin;
      }
      const m = hhmm(v.time);
      let nextTime = v.time;
      if (toEve && m < 720) nextTime = '16:30';
      if (!toEve && m >= 720) nextTime = '08:15';
      return { ...v, trip: nextTrip, origin: nextOrigin, dest: nextDest, time: nextTime };
    });
  };

  const applyFare = (pre) => {
    const eve = pre.trip === 'evening';
    setValues((v) => ({
      ...v,
      trip: pre.trip,
      origin: eve ? CAMPUS : pre.city,
      dest: eve ? pre.city : CAMPUS,
      time: eve ? '16:30' : '08:15',
      vehicle: pre.vehicle,
      seats: String(pre.seats),
      price: String(pre.price)
    }));
    setOpenOffer(true);
    setOpenFare(false);
    notify(`Fare of ₹${pre.price} per seat applied to your ride.`);
    setTimeout(() => scrollToSection('offer-section'), 120);
  };

  const showFare = () => {
    setOpenFare(true);
    setTimeout(() => scrollToSection('fare-section'), 120);
  };

  const toggleAmen = (item) => {
    setAmen((prev) => (prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]));
  };
  const toggleDay = (d) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  // Suggested fare based on city & seats
  const sugCity = cityKey(values.trip === 'evening' ? values.dest : values.origin);
  const sugSeats = Math.min(4, Math.max(1, parseInt(values.seats, 10) || 1));
  const sugFare = sugCity
    ? fareFor(
        CITY_DIST[sugCity],
        values.vehicle,
        sugSeats,
        values.trip === 'round' ? 'round' : 'one'
      )
    : null;

  // Recurring count preview
  const schedPreview = {
    pattern: values.repeatPattern,
    days,
    startDate: values.date,
    endDate: values.endDate
  };
  const occCount =
    values.date && values.endDate
      ? occurrenceDates(schedPreview).filter((d) => d >= todayISO()).length
      : 0;

  const prevName = user ? user.name : 'Guest Student';
  const previewRide = {
    trip: values.trip === 'round' ? 'round' : 'oneway',
    session: values.trip === 'evening' ? 'evening' : 'morning',
    time: fmtTime(values.time || '08:15'),
    returnTime: fmtTime(values.returnTime || '16:30'),
    recurringId: values.repeat ? 'x' : null
  };

  return (
    <main id="view-offer-ride" className="view-section active">
      <div className="container offer-acc">
        <div className={`oa-item${openOffer ? ' open' : ''}`} id="offer-section">
          <button
            type="button"
            className="oa-head"
            aria-expanded={openOffer}
            onClick={() => setOpenOffer((o) => !o)}
          >
            <span className="oa-ico">
              <i className="fa-solid fa-car"></i>
            </span>
            <span className="oa-txt">
              <b>Offer a Ride</b>
              <small>Publish your route and empty seats for Chitkara students</small>
            </span>
            <i className="fa-solid fa-chevron-down oa-chev"></i>
          </button>
          {openOffer && (
            <div className="oa-body offer-layout">
              <div className="search-card">
                <h2 style={{ fontSize: '1.35rem', marginBottom: '4px' }}>Offer an Empty Seat</h2>
                <p
                  style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: '18px' }}
                >
                  Share your highway route with fellow Chitkara students and split petrol costs. Not
                  sure what to charge?{' '}
                  <button type="button" className="link-btn" onClick={showFare}>
                    Open the Fare Calculator
                  </button>{' '}
                  or{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => openModal('fareInfo', 'Mohali')}
                  >
                    see how fares are calculated
                  </button>
                  .
                </p>

                {!user && (
                  <div
                    id="offer-login-notice"
                    className="badge badge-primary"
                    style={{ marginBottom: '14px' }}
                  >
                    <i className="fa-solid fa-lock"></i>&nbsp; Sign in required to publish a ride
                  </div>
                )}

                <FormErrorBanner message={banner} />

                <form
                  id="offer-form"
                  noValidate
                  onSubmit={(e) =>
                    handleSubmit(e, (v) => {
                      if (!user) {
                        notify('Please sign in to offer a ride.', 'error');
                        openModal('login');
                        return;
                      }
                      if (v.repeat) {
                        const r = createSchedule(v, amen, days);
                        notify(`${plural(r.created, 'recurring ride')} created!`);
                        navigate('/dashboard?tab=offered');
                        return;
                      }
                      const round = v.trip === 'round';
                      addRide({
                        id: 'rd-' + Date.now(),
                        driver: user.name,
                        origin: v.origin.trim(),
                        dest: v.dest.trim(),
                        time: fmtTime(v.time),
                        returnTime: round ? fmtTime(v.returnTime) : '',
                        date: v.date,
                        vehicle: v.vehicle,
                        model: v.model.trim(),
                        price: parseInt(v.price, 10),
                        cap: parseInt(v.seats, 10),
                        seats: parseInt(v.seats, 10),
                        phone: user.phone || '',
                        owner: user.email,
                        rating: null,
                        amen: AMENITIES.filter((a) => amen.includes(a)),
                        session: v.trip === 'evening' ? 'evening' : 'morning',
                        trip: round ? 'round' : 'oneway'
                      });
                      notify('Ride posted to campus board!');
                      navigate('/dashboard?tab=offered');
                    })
                  }
                >
                  <FieldSelect
                    id="offer-trip"
                    name="trip"
                    label={
                      <>
                        <i className="fa-solid fa-route" style={{ color: 'var(--primary)' }}></i>{' '}
                        Trip Type
                      </>
                    }
                    value={values.trip}
                    onChange={handleTripChange}
                    options={OFFER_TRIPS}
                  />

                  <div className="form-row">
                    <FieldInput
                      id="offer-origin"
                      name="origin"
                      placeholder="e.g. Mohali Phase 7"
                      label={
                        <>
                          <i
                            className="fa-solid fa-location-dot"
                            style={{ color: 'var(--primary)' }}
                          ></i>{' '}
                          Leaving From
                        </>
                      }
                      value={values.origin}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.origin}
                    />
                    <FieldInput
                      id="offer-dest"
                      name="dest"
                      placeholder="e.g. Mohali Phase 7"
                      label={
                        <>
                          <i
                            className="fa-solid fa-flag-checkered"
                            style={{ color: 'var(--accent)' }}
                          ></i>{' '}
                          Going To
                        </>
                      }
                      value={values.dest}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.dest}
                    />
                  </div>

                  <div className="form-row">
                    <FieldInput
                      id="offer-time"
                      name="time"
                      type="time"
                      label={
                        values.trip === 'evening'
                          ? 'Departure Time (Evening)'
                          : 'Departure Time (Morning)'
                      }
                      value={values.time}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.time}
                    />
                    <FieldInput
                      id="offer-date"
                      name="date"
                      type="date"
                      label="Departure Date"
                      value={values.date}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.date}
                    />
                  </div>

                  {values.trip === 'round' && (
                    <div id="offer-return-wrap">
                      <FieldInput
                        id="offer-return"
                        name="returnTime"
                        type="time"
                        label="Evening Return Time (from campus)"
                        value={values.returnTime}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.returnTime}
                      />
                    </div>
                  )}

                  <div className="form-row">
                    <FieldSelect
                      id="offer-vehicle"
                      name="vehicle"
                      label="Vehicle Type"
                      value={values.vehicle}
                      onChange={handleChange}
                      options={[
                        { value: 'Car', label: 'Four Wheeler' },
                        { value: 'Bike', label: 'Two-Wheeler (Bike)' }
                      ]}
                    />
                    <FieldInput
                      id="offer-model"
                      name="model"
                      placeholder="e.g. Hyundai i20 (CH 01 AB 1234)"
                      label="Vehicle Model & Plate"
                      value={values.model}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.model}
                    />
                  </div>

                  <div className="form-row">
                    <FieldInput
                      id="offer-seats"
                      name="seats"
                      type="number"
                      min="1"
                      max="6"
                      label="Available Seats"
                      value={values.seats}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.seats}
                    />
                    <FieldInput
                      id="offer-price"
                      name="price"
                      type="number"
                      min="20"
                      max={values.trip === 'round' ? '300' : '150'}
                      label="Price per Seat (₹)"
                      value={values.price}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors.price}
                    />
                  </div>

                  <div className="offer-suggest" id="offer-suggest">
                    {sugFare && (
                      <>
                        <i className="fa-solid fa-calculator"></i>
                        <span>
                          Fare calculator suggests <b>₹{sugFare.perSeat}</b> per seat for {sugCity}
                          {values.trip === 'round' ? ' (round trip)' : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setValues((v) => ({ ...v, price: String(sugFare.perSeat) }))
                          }
                        >
                          Use ₹{sugFare.perSeat}
                        </button>
                      </>
                    )}
                  </div>

                  <div className="form-group">
                    <span className="form-label">Amenities</span>
                    <div className="amen-grid">
                      {AMENITIES.map((a) => (
                        <label key={a}>
                          <input
                            type="checkbox"
                            checked={amen.includes(a)}
                            onChange={() => toggleAmen(a)}
                          />{' '}
                          {a}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="chk-row">
                      <input
                        type="checkbox"
                        name="repeat"
                        id="offer-repeat"
                        checked={values.repeat}
                        onChange={handleChange}
                      />{' '}
                      <i className="fa-solid fa-repeat" style={{ color: 'var(--primary)' }}></i>{' '}
                      Make this a recurring ride (repeat on a schedule)
                    </label>
                  </div>

                  {values.repeat && (
                    <div className="repeat-box" id="offer-repeat-wrap">
                      <div className="form-row">
                        <FieldSelect
                          id="offer-rp-pattern"
                          name="repeatPattern"
                          label="Repeat"
                          value={values.repeatPattern}
                          onChange={handleChange}
                          error={errors.repeatPattern}
                          options={[
                            { value: 'daily', label: 'Daily' },
                            { value: 'weekdays', label: 'Weekdays (Mon–Fri)' },
                            { value: 'weekends', label: 'Weekends (Sat–Sun)' },
                            { value: 'custom', label: 'Custom weekdays' }
                          ]}
                        />
                        <FieldInput
                          id="offer-rp-end"
                          name="endDate"
                          type="date"
                          label="Repeat Until (end date)"
                          value={values.endDate}
                          min={todayISO()}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={errors.endDate}
                        />
                      </div>

                      {values.repeatPattern === 'custom' && (
                        <div className="form-group" id="offer-rp-days">
                          <span className="form-label">Days of the week</span>
                          <div className="day-grid">
                            {DAY_ORDER.map((d) => (
                              <label key={d}>
                                <input
                                  type="checkbox"
                                  checked={days.includes(d)}
                                  onChange={() => toggleDay(d)}
                                />{' '}
                                {DAY_NAMES[d]}
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="fare-hint" style={{ margin: '-6px 0 12px' }}>
                        {occCount > 0 ? (
                          <>
                            <i
                              className="fa-solid fa-repeat"
                              style={{ color: 'var(--primary)' }}
                            ></i>{' '}
                            This will generate <b>{occCount}</b> ride{occCount === 1 ? '' : 's'} (
                            {patternText(schedPreview)}).
                          </>
                        ) : (
                          'No dates match this pattern yet.'
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className={`btn btn-primary btn-block${busy ? ' is-loading' : ''}`}
                    disabled={busy}
                  >
                    {busy ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i> Publishing...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-plus-circle"></i> Publish Campus Ride
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>
                  <i className="fa-solid fa-eye" style={{ color: 'var(--primary)' }}></i> Live
                  Passenger Preview
                </h3>
                <div className="ride-card">
                  <div className="ride-header">
                    <div className="driver-meta">
                      <div className="avatar-circle" id="prev-avatar">
                        {initials(prevName)}
                      </div>
                      <div>
                        <strong id="prev-name">{prevName}</strong>
                        <div
                          style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                          id="prev-vehicle"
                        >
                          {values.model || 'Car'}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}
                        id="prev-price"
                      >
                        ₹{values.price || '65'}
                      </span>
                      <small
                        style={{
                          display: 'block',
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)'
                        }}
                        id="prev-per"
                      >
                        per seat{values.trip === 'round' ? ' • round trip' : ''}
                      </small>
                    </div>
                  </div>

                  <div className="route-bar">
                    <span id="prev-origin">{values.origin || 'Origin'}</span>{' '}
                    <i
                      className={`fa-solid rb-arrow ${
                        values.trip === 'round' ? 'fa-right-left' : 'fa-arrow-right'
                      }`}
                      id="prev-arrow"
                    ></i>{' '}
                    <span id="prev-dest">{values.dest || 'Chitkara'}</span>
                  </div>

                  <div className="trip-row" id="prev-pills">
                    <TripPills ride={previewRide} />
                  </div>

                  <div
                    style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--success)' }}
                    id="prev-seats"
                  >
                    {values.seats || 3} seats available
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={`oa-item${openFare ? ' open' : ''}`} id="fare-section">
          <button
            type="button"
            className="oa-head"
            aria-expanded={openFare}
            onClick={() => setOpenFare((o) => !o)}
          >
            <span className="oa-ico">
              <i className="fa-solid fa-calculator"></i>
            </span>
            <span className="oa-txt">
              <b>Fare Calculator</b>
              <small>Pick your city and see a fair per-seat split instantly</small>
            </span>
            <i className="fa-solid fa-chevron-down oa-chev"></i>
          </button>
          {openFare && (
            <div className="oa-body oa-fare">
              <FareCalculator embedded onOffer={applyFare} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
