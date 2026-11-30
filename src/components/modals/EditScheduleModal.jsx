import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AMENITIES, OFFER_TRIPS } from '../../data/seedData';
import {
  DAY_NAMES,
  DAY_ORDER,
  dateInDays,
  daysBetween,
  occurrenceDates,
  patternText,
  plural,
  to24,
  todayISO
} from '../../utils/helpers';
import { rideSchema } from '../../utils/rideSchema';
import { useValidatedForm } from '../../utils/useForm';
import { required } from '../../utils/validation';
import { FieldInput, FieldSelect, FormErrorBanner } from '../FormFields';

export default function EditScheduleModal({ scheduleId }) {
  const { recurring, user, updateSchedule, closeModal, notify } = useApp();
  const s = recurring.find((x) => x.id === scheduleId);

  const k = s ? (s.trip === 'round' ? 'round' : s.session) : 'morning';
  const [days, setDays] = useState(s && s.days && s.days.length ? s.days : [1, 2, 3]);
  const [amen, setAmen] = useState(s && s.amen ? s.amen : []);

  const schema = {
    ...rideSchema(1),
    date: [required('Start date')],
    repeatPattern: [(v) => (v === 'custom' && !days.length ? 'Select at least one weekday.' : '')],
    endDate: [
      (v, all) =>
        !v
          ? 'End date is required.'
          : v < all.date
          ? 'End date must be on or after the start date.'
          : daysBetween(all.date, v) > 90
          ? 'A recurring window can be at most 90 days.'
          : ''
    ]
  };

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    {
      trip: k,
      origin: s ? s.origin : '',
      dest: s ? s.dest : '',
      time: s ? to24(s.time) : '08:15',
      date: s ? s.startDate : todayISO(),
      returnTime: s && s.returnTime ? to24(s.returnTime) : '16:30',
      repeatPattern: s ? s.pattern : 'weekdays',
      endDate: s ? s.endDate : dateInDays(28),
      vehicle: s ? s.vehicle : 'Car',
      model: s ? s.model : '',
      seats: String(s ? s.cap : 3),
      price: String(s ? s.price : 65)
    },
    schema
  );

  if (!user || !s || s.owner !== user.email || s.status !== 'active') {
    return (
      <div className="bm-body">
        <p>This schedule cannot be edited.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={closeModal}>
          Close
        </button>
      </div>
    );
  }

  const toggleDay = (d) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };
  const toggleAmen = (a) => {
    setAmen((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const previewSched = {
    pattern: values.repeatPattern,
    days,
    startDate: values.date,
    endDate: values.endDate
  };
  const occCount =
    values.date && values.endDate
      ? occurrenceDates(previewSched).filter((d) => d >= todayISO()).length
      : 0;

  return (
    <>
      <div className="bm-head">
        <h3>
          <i className="fa-solid fa-repeat"></i> Edit Recurring Schedule
        </h3>
        <button type="button" className="bm-x" aria-label="Close" onClick={closeModal}>
          ×
        </button>
      </div>
      <div style={{ padding: '0 26px' }}>
        <FormErrorBanner message={banner} />
      </div>
      <form
        className="bm-body"
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            const r = updateSchedule(s.id, v, amen, days);
            closeModal();
            notify(
              `Schedule updated: ${plural(r.created, 'ride')} added, ${plural(r.updated, 'ride')} updated.`
            );
          })
        }
      >
        <FieldSelect
          id="es-trip"
          name="trip"
          label="Trip Type"
          value={values.trip}
          onChange={handleChange}
          options={OFFER_TRIPS}
        />

        <div className="form-row">
          <FieldInput
            id="es-origin"
            name="origin"
            label="Leaving From"
            value={values.origin}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.origin}
          />
          <FieldInput
            id="es-dest"
            name="dest"
            label="Going To"
            value={values.dest}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.dest}
          />
        </div>

        <div className="form-row">
          <FieldInput
            id="es-time"
            name="time"
            type="time"
            label="Departure Time"
            value={values.time}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.time}
          />
          <FieldInput
            id="es-date"
            name="date"
            type="date"
            label="Start Date"
            value={values.date}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.date}
          />
        </div>

        {values.trip === 'round' && (
          <div id="es-return-wrap">
            <FieldInput
              id="es-return"
              name="returnTime"
              type="time"
              label="Evening Return Time"
              value={values.returnTime}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.returnTime}
            />
          </div>
        )}

        <div className="form-row">
          <FieldSelect
            id="es-pattern"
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
            id="es-end"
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
          <div className="form-group">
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
              <i className="fa-solid fa-repeat" style={{ color: 'var(--primary)' }}></i> This will
              generate <b>{occCount}</b> ride{occCount === 1 ? '' : 's'} ({patternText(previewSched)}
              ).
            </>
          ) : (
            'No dates match this pattern yet.'
          )}
        </div>

        <div className="form-row">
          <FieldSelect
            id="es-vehicle"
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
            id="es-model"
            name="model"
            label="Vehicle Model & Plate"
            value={values.model}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.model}
          />
        </div>

        <div className="form-row">
          <FieldInput
            id="es-seats"
            name="seats"
            type="number"
            min="1"
            max="6"
            label="Seats per ride"
            value={values.seats}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.seats}
          />
          <FieldInput
            id="es-price"
            name="price"
            type="number"
            min="20"
            max={values.trip === 'round' ? '300' : '150'}
            label="Fare per Passenger (₹)"
            value={values.price}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.price}
          />
        </div>

        <div className="fare-hint" style={{ margin: '-6px 0 14px' }}>
          Changes apply to all upcoming rides in this series. Occurrences that already have
          passengers keep at least their booked seats, and cancelled occurrences stay cancelled.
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

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" className="btn btn-secondary" onClick={closeModal}>
            Cancel
          </button>
          <button
            type="submit"
            className={`btn btn-primary${busy ? ' is-loading' : ''}`}
            disabled={busy}
          >
            {busy ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Saving...
              </>
            ) : (
              <>
                <i className="fa-solid fa-floppy-disk"></i> Save Schedule
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
