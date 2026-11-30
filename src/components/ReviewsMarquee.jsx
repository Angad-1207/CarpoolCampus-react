import React from 'react';
import { useApp } from '../context/AppContext';
import { initials } from '../utils/helpers';

function ReviewCard({ r }) {
  const rating = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 5));
  return (
    <article className="rev-card">
      <i className="fa-solid fa-quote-left rev-quote-icon"></i>
      <p className="rev-text">{r.text}</p>
      <div className="rev-foot">
        <div className="rev-avatar">{initials(r.name)}</div>
        <div>
          <div className="rev-name">{r.name}</div>
          <div className="rev-meta">{r.meta}</div>
          <div className="rev-stars">{'★'.repeat(rating) + '☆'.repeat(5 - rating)}</div>
        </div>
      </div>
    </article>
  );
}

export default function ReviewsMarquee() {
  const { reviews, openModal } = useApp();

  return (
    <section id="reviews-section" className="reviews-band">
      <div className="container">
        <span className="rev-eyebrow">Student Reviews</span>
        <h2 className="rev-title">What Students Say</h2>
        <p className="rev-sub">Real stories from Chitkarians who share their daily NH-64 commute.</p>
      </div>

      <div className="marquee" id="review-marquee" aria-label="Student reviews">
        {reviews.length === 0 ? (
          <div className="marquee-track" id="review-track" style={{ animation: 'none' }}>
            <p style={{ padding: '0 20px' }}>No reviews yet. Be the first to share yours!</p>
          </div>
        ) : (
          <div
            className="marquee-track"
            id="review-track"
            style={{ animationDuration: `${Math.max(36, reviews.length * 10)}s` }}
          >
            {reviews.map((r, i) => (
              <ReviewCard key={`a-${i}`} r={r} />
            ))}
            {reviews.map((r, i) => (
              <ReviewCard key={`b-${i}`} r={r} />
            ))}
          </div>
        )}
      </div>

      <div className="rev-actions">
        <button type="button" className="btn btn-primary" onClick={() => openModal('review')}>
          <i className="fa-solid fa-pen"></i> Share Your Review
        </button>
      </div>
    </section>
  );
}
