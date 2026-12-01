import React, { useState } from 'react';
import { rStatus, useApp } from '../../context/AppContext';
import { AMENITIES, OFFER_TRIPS } from '../../data/seedData';
import { to24, todayISO } from '../../utils/helpers';
import { rideSchema } from '../../utils/rideSchema';
import { useValidatedForm } from '../../hooks/useForm';
import { FieldInput, FieldSelect, FormErrorBanner } from '../FormFields';

export default function EditRideModal({ rideId }) {
  const { rides, user, confirmedSeats, updateRide, closeModal, notify } = useApp();
  const r = rides.find((x) => x.id === rideId);

  const conf = r ? confirmedSeats(r.id) : 0;
  const k = r ? (r.trip === 'round' ? 'round' : r.session || 'morning') : 'morning';

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    {
      trip: k,
      origin: r ? r.origin : '',
      dest: r ? r.dest : '',
      time: r ? to24(r.time) : '08:15',
      date: r ? r.date : todayISO(),
      returnTime: r && r.returnTime ? to24(r.returnTime) : '16:30',
      vehicle: r ? r.vehicle : 'Car',
      model: r ? r.model : '',
      seats: String(r ? r.cap || r.seats + conf : 3),
      price: String(r ? r.price : 65)
    },
    rideSchema(conf)
  );

  const [amen, setAmen] = useState(r && r.amen ? r.amen : []);

  if (!user || !r || r.owner !== user.email || rStatus(r) !== 'active') {
    return (
      <div className="bm-body">
        <p>This ride cannot be edited.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={closeModal}>
          Close
        </button>
      </div>
    );
  }

  const toggleAmen = (item) => {
    setAmen((prev) => (prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]));
  };

  return (
    <>
      <div className="bm-head">
        <h3>
          <i className="fa-solid fa-pen-to-square"></i> Edit Ride
          {r.recurringId && (
            <>
              {' '}
              <span className="badge badge-recurring">
                <i className="fa-solid fa-repeat"></i> This occurrence
              </span>
            </>
          )}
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
            updateRide(r.id, v, amen);
            closeModal();
            notify('Ride updated successfully!');
          })
        }
      >
        <FieldSelect
          id="er-trip"
          name="trip"
          label="Trip Type"
          value={values.trip}
          onChange={handleChange}
          options={OFFER_TRIPS}
        />

        <div className="form-row">
          <FieldInput
            id="er-origin"
            name="origin"
            label="Leaving From"
            value={values.origin}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.origin}
          />
          <FieldInput
            id="er-dest"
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
            id="er-time"
            name="time"
            type="time"
            label="Departure Time"
            value={values.time}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.time}
          />
          <FieldInput
            id="er-date"
            name="date"
            type="date"
            label={r.recurringId ? 'Date (fixed for a recurring ride)' : 'Departure Date'}
            value={values.date}
            min={todayISO()}
            readOnly={Boolean(r.recurringId)}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.date}
          />
        </div>

        {values.trip === 'round' && (
          <div id="er-return-wrap">
            <FieldInput
              id="er-return"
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
            id="er-vehicle"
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
            id="er-model"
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
            id="er-seats"
            name="seats"
            type="number"
            min={String(Math.max(1, conf))}
            max="6"
            label="Available Seats (total offered)"
            value={values.seats}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.seats}
          />
          <FieldInput
            id="er-price"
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
          Confirmed passengers: <b>{conf}</b>. Seats can’t go below this. Fares already agreed with
          passengers stay unchanged.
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
                <i className="fa-solid fa-floppy-disk"></i> Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
