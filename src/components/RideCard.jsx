import React from 'react';
import { rStatus, useApp } from '../context/AppContext';
import { initials, kindOf, whenLabel } from '../utils/helpers';

export function TripPills({ ride, searchLeg }) {
  const k = kindOf(ride);
  const showForwardOnly = k === 'round' && searchLeg === 'forward';
  const showReturnOnly = k === 'round' && searchLeg === 'return';
  return (
    <>
      {ride.recurringId && (
        <span className="trip-pill rt">
          <i className="fa-solid fa-repeat"></i> Recurring
        </span>
      )}
      {k === 'round' ? (
        <>
          <span className="trip-pill rt">
            <i className="fa-solid fa-right-left"></i> Round Trip
          </span>
          {!showReturnOnly && (
            <span className="trip-pill am">
              <i className="fa-solid fa-sun"></i> Morning {ride.time}
            </span>
          )}
          {!showForwardOnly && (
            <span className="trip-pill pm">
              <i className="fa-solid fa-moon"></i> Evening return {ride.returnTime}
            </span>
          )}
        </>
      ) : (
        <>
          <span className="trip-pill ow">
            <i className="fa-solid fa-arrow-right"></i> One Way
          </span>
          {k === 'evening' ? (
            <span className="trip-pill pm">
              <i className="fa-solid fa-moon"></i> Evening {ride.time}
            </span>
          ) : (
            <span className="trip-pill am">
              <i className="fa-solid fa-sun"></i> Morning {ride.time}
            </span>
          )}
        </>
      )}
    </>
  );
}

function RideCard({ ride, searchLeg }) {
  const { user, favouriteRides, savedRides, toggleRideList, openModal, notify } = useApp();

  const round = kindOf(ride) === 'round';
  const mine = Boolean(user && ride.owner && ride.owner === user.email);
  const split = ride.cap || ride.seats || 1;
  const fav = favouriteRides.includes(ride.id);
  const sv = savedRides.includes(ride.id);
  const active = rStatus(ride) === 'active';

  const handleToggle = (kind) => {
    try {
      const on = toggleRideList(kind, ride.id);
      notify(
        kind === 'fav'
          ? on
            ? 'Added to Favourite Rides.'
            : 'Removed from Favourite Rides.'
          : on
          ? 'Ride saved. Use the Saved Rides filter to find it again.'
          : 'Removed from Saved Rides.'
      );
    } catch (err) {
      notify(err.message || 'Something went wrong.', 'error');
    }
  };

  const handleBookClick = () => {
    if (!user) {
      notify('Please sign in to book a ride.');
      openModal('login');
      return;
    }
    if (ride.seats <= 0 || !active) {
      notify('Sorry, this ride is no longer available.', 'error');
      return;
    }
    openModal('booking', ride.id);
  };

  return (
    <div className="ride-card">
      <div className="ride-header">
        <div className="driver-meta">
          <div className="avatar-circle">{initials(ride.driver)}</div>
          <div>
            <div className="drv-name">
              {ride.driver} <i className="fa-solid fa-circle-check"></i>
            </div>
            <div className="drv-sub">
              {ride.rating ? (
                <>
                  <span className="star">★ {Number(ride.rating).toFixed(1)}</span> •{' '}
                </>
              ) : (
                'New driver • '
              )}
              {ride.model} ({ride.vehicle})
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="price-big">₹{ride.price}</div>
          <small style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            per seat{round ? ' • round trip' : ''}
          </small>
          <small style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {split} passenger{split === 1 ? '' : 's'} split
          </small>
        </div>
      </div>

      <div className="route-bar">
        <span>
          <i className="fa-solid fa-location-dot" style={{ color: 'var(--primary)' }}></i>{' '}
          {round && searchLeg === 'return' ? ride.dest : ride.origin}
        </span>
        <i className={`fa-solid ${round ? 'fa-right-left' : 'fa-arrow-right'} rb-arrow`}></i>
        <span>
          <i className="fa-solid fa-flag-checkered" style={{ color: 'var(--accent)' }}></i>{' '}
          {round && searchLeg === 'return' ? ride.origin : ride.dest}
        </span>
        <span className="rb-time">
          <i className="fa-regular fa-calendar"></i> {whenLabel(ride.date)} • {ride.date}
        </span>
      </div>

      <div className="trip-row">
        <TripPills ride={ride} searchLeg={searchLeg} />
      </div>

      {ride.amen && ride.amen.length > 0 && (
        <div className="amen-row">
          {ride.amen.map((a) => (
            <span className="amen" key={a}>
              <i className="fa-solid fa-check"></i>
              {a}
            </span>
          ))}
        </div>
      )}

      <div className="ride-footer">
        <span
          style={{
            fontSize: '0.88rem',
            fontWeight: 700,
            color: ride.seats > 0 ? 'var(--success)' : 'var(--danger)'
          }}
        >
          <i className="fa-solid fa-chair"></i>{' '}
          {ride.seats > 0
            ? `${ride.seats} seat${ride.seats === 1 ? '' : 's'} remaining`
            : 'Full'}
        </span>

        <div className="act-row">
          <button
            type="button"
            className={`icon-btn ic-toggle${fav ? ' on' : ''}`}
            aria-pressed={fav ? 'true' : 'false'}
            aria-label={fav ? 'Remove from Favourite Rides' : 'Add to Favourite Rides'}
            title={fav ? 'Remove from Favourite Rides' : 'Add to Favourite Rides'}
            onClick={() => handleToggle('fav')}
          >
            <i className={`${fav ? 'fa-solid' : 'fa-regular'} fa-heart`}></i>
          </button>
          <button
            type="button"
            className={`icon-btn ic-toggle${sv ? ' on' : ''}`}
            aria-pressed={sv ? 'true' : 'false'}
            aria-label={sv ? 'Remove from Saved Rides' : 'Save this ride'}
            title={sv ? 'Remove from Saved Rides' : 'Save this ride'}
            onClick={() => handleToggle('saved')}
          >
            <i className={`${sv ? 'fa-solid' : 'fa-regular'} fa-bookmark`}></i>
          </button>

          {mine ? (
            <>
              <span className="badge badge-primary">
                <i className="fa-solid fa-user"></i> Your ride
              </span>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => openModal('editRide', ride.id)}
              >
                <i className="fa-solid fa-pen"></i> Edit Ride
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-primary btn-book"
              disabled={ride.seats <= 0 || !active}
              onClick={handleBookClick}
            >
              <i className="fa-solid fa-ticket"></i>{' '}
              {!active ? 'Ended' : ride.seats > 0 ? 'Book Seat' : 'Full'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default React.memo(RideCard);
