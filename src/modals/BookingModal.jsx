import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rStatus, useApp } from '../context/AppContext';
import { kindOf, whenLabel } from '../utils/helpers';
import { FieldInput, FieldSelect, FormErrorBanner } from '../components/FormFields';

export default function BookingModal({ rideId }) {
  const { rides, bookRide, closeModal, notify } = useApp();
  const navigate = useNavigate();
  const r = rides.find((x) => x.id === rideId);

  const [seats, setSeats] = useState('1');
  const [note, setNote] = useState('');
  const [banner, setBanner] = useState('');
  const [busy, setBusy] = useState(false);

  if (!r || r.seats <= 0 || rStatus(r) !== 'active') {
    return (
      <div className="bm-body">
        <p>Sorry, this ride is no longer available.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={closeModal}>
          Close
        </button>
      </div>
    );
  }

  const round = kindOf(r) === 'round';
  const max = Math.max(1, Math.min(r.seats, r.cap || r.seats, 6));
  const options = Array.from({ length: max }, (_, i) => ({
    value: String(i + 1),
    label: `${i + 1} Passenger Seat${i ? 's' : ''}`
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    setBanner('');
    setBusy(true);
    try {
      const b = bookRide(r.id, seats, note);
      closeModal();
      notify(`Seat booked with ${b.driver}. Their number is unlocked in Dashboard → My Bookings.`);
      navigate('/dashboard?tab=bookings');
    } catch (err) {
      setBanner(err && err.message ? err.message : 'Could not book seat.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="bm-head">
        <h3>
          <i className="fa-solid fa-ticket"></i> Book a Seat
        </h3>
        <button type="button" className="bm-x" aria-label="Close" onClick={closeModal}>
          ×
        </button>
      </div>
      <div style={{ padding: '0 26px' }}>
        <FormErrorBanner message={banner} />
      </div>
      <form className="bm-body" noValidate onSubmit={handleSubmit}>
        <div className="bm-route">
          <strong className="bm-r">
            {r.origin}
            {round ? ' ⇄ ' : ' → '}
            {r.dest}
          </strong>
          <span className="bm-s">
            Driver: <b>{r.driver}</b> •{' '}
            {round ? (
              <>
                Morning: <b>{r.time}</b> • Evening return: <b>{r.returnTime}</b>
              </>
            ) : (
              <>
                Departs: <b>{r.time}</b>
              </>
            )}{' '}
            • {whenLabel(r.date)}
          </span>
        </div>

        <FieldSelect
          id="bm-seats"
          name="seats"
          label="Number of Seats to Request"
          options={options}
          value={seats}
          onChange={(e) => setSeats(e.target.value)}
        />

        <FieldInput
          id="bm-note"
          name="note"
          label="Note for Driver (Optional)"
          placeholder="e.g. Standing near ISBT Gate 2 wearing blue jacket"
          value={note}
          maxLength={120}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="bm-total">
          <div>
            <small>Total Split Share{round ? ' (both ways)' : ''}:</small>
            <div className="bm-amt" id="bm-total">
              ₹{r.price * parseInt(seats, 10)}
            </div>
          </div>
          <button
            type="submit"
            className={`btn btn-primary${busy ? ' is-loading' : ''}`}
            disabled={busy}
          >
            {busy ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Booking...
              </>
            ) : (
              <>
                <i className="fa-solid fa-check"></i> Confirm Booking
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
