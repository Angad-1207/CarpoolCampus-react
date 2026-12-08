import React from 'react';
import { useApp } from '../context/AppContext';
import { useValidatedForm } from '../hooks/useForm';
import { required } from '../utils/validation';
import { FieldSelect, FieldTextarea, FormErrorBanner } from '../components/FormFields';

export default function ReviewModal() {
  const { addReview, closeModal, notify } = useApp();

  const { values, errors, banner, busy, handleChange, handleBlur, handleSubmit } = useValidatedForm(
    { rating: '5', text: '' },
    { text: [required('Your review')] }
  );

  return (
    <>
      <h3 style={{ marginBottom: '6px' }}>
        <i className="fa-solid fa-pen" style={{ color: 'var(--primary)' }}></i> Share Your Review
      </h3>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Tell fellow Chitkarians about your CarpoolCampus experience.
      </p>
      <FormErrorBanner message={banner} />
      <form
        id="review-form"
        noValidate
        onSubmit={(e) =>
          handleSubmit(e, (v) => {
            addReview(v.rating, v.text);
            closeModal();
            notify('Thanks for sharing your review!');
          })
        }
      >
        <FieldSelect
          id="review-rating-input"
          name="rating"
          label="Your Rating"
          value={values.rating}
          onChange={handleChange}
          options={[
            { value: '5', label: '★★★★★ Excellent' },
            { value: '4', label: '★★★★☆ Good' },
            { value: '3', label: '★★★☆☆ Average' }
          ]}
        />
        <FieldTextarea
          id="review-text-input"
          name="text"
          label="Your Review"
          rows={4}
          placeholder="Share your commute experience..."
          value={values.text}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.text}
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
                <i className="fa-solid fa-spinner fa-spin"></i> Submitting...
              </>
            ) : (
              'Submit Review'
            )}
          </button>
        </div>
      </form>
    </>
  );
}
