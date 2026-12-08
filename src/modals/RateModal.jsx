import React from 'react';
import { bStatus, useApp } from '../context/AppContext';
import { useValidatedForm } from '../hooks/useForm';
import { FieldSelect, FieldTextarea, FormErrorBanner } from '../components/FormFields';

export default function RateModal({ bookingId }) {
  const { bookings, rateBooking, closeModal, notify } = useApp();
  const b = bookings.find((x) => x.id === bookingId);

  const { values, banner, busy, handleChange, handleSubmit } = useValidatedForm(
    {
      rating: String((b && b.review && b.review.rating) || 5),
      text: (b && b.review && b.review.text) || ''
    },
    {}
  );

  if (!b || bStatus(b) !== 'completed') {
    return (
      <div>
        <p>Only completed rides can be rated.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={closeModal}>
          Close
        </button>
      </div>
    );
  }

  return (
    <>
      <h3 style={{ marginBottom: '6px' }}>
        <i className="fa-solid fa-star" style={{ color: '#f59e0b' }}></i> Rate Your Ride
      </h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        {b.origin} → {b.dest} with {b.driver}
      </p>
      <FormErrorBanner message={banner} />
      <form
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            rateBooking(bookingId, v);
            closeModal();
            notify('Thanks for rating your ride!');
          })
        }
      >
        <FieldSelect
          id="rate-val"
          name="rating"
          label="Your Rating"
          value={values.rating}
          onChange={handleChange}
          options={[
            { value: '5', label: '★★★★★ Excellent' },
            { value: '4', label: '★★★★☆ Good' },
            { value: '3', label: '★★★☆☆ Average' },
            { value: '2', label: '★★☆☆☆ Poor' },
            { value: '1', label: '★☆☆☆☆ Bad' }
          ]}
        />
        <FieldTextarea
          id="rate-text"
          name="text"
          label="Comment (optional)"
          rows={3}
          placeholder="How was the ride?"
          value={values.text}
          onChange={handleChange}
        />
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
              'Submit Rating'
            )}
          </button>
        </div>
      </form>
    </>
  );
}
