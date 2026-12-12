import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import RideCard from '../components/RideCard';
import {
  COUNTED_BK,
  activeBooking,
  bStatus,
  bkSeats,
  bkTotal,
  rStatus,
  useApp
} from '../context/AppContext';
import {
  dtOf,
  initials,
  kindLabel,
  longDate,
  money,
  patternText,
  plural,
  timesText
} from '../utils/helpers';

const DASH_TABS = ['overview', 'bookings', 'offered', 'history', 'favourites'];
const ST_LABEL = { accepted: 'Booked', completed: 'Completed', cancelled: 'Cancelled', upcoming: 'Active' };
const ST_ICON = {
  accepted: 'fa-circle-check',
  completed: 'fa-flag-checkered',
  cancelled: 'fa-ban',
  upcoming: 'fa-circle-dot'
};

function StatusBadge({ st }) {
  return (
    <span className={`st st-${st}`}>
      <i className={`fa-solid ${ST_ICON[st]}`}></i> {ST_LABEL[st]}
    </span>
  );
}

function ExtraBadges({ item }) {
  return (
    <>
      {' '}
      <span className="badge trip-badge">{kindLabel(item)}</span>
      {item.recurringId && (
        <>
          {' '}
          <span className="badge badge-recurring">
            <i className="fa-solid fa-repeat"></i> Recurring
          </span>
        </>
      )}
    </>
  );
}

function StatCard({ icon, value, label, sub }) {
  return (
    <div className="stat-card">
      <span className="stat-ico">
        <i className={`fa-solid ${icon}`}></i>
      </span>
      <div>
        <div className="stat-val">{value}</div>
        <div className="stat-lbl">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const {
    user,
    rides,
    bookings,
    recurring,
    favouriteRides,
    openModal,
    confirmDialog,
    cancelBooking,
    cancelRide,
    cancelSeries,
    completeBookingById,
    completeRideById,
    simPassenger,
    confirmedSeats,
    notify
  } = useApp();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [bf, setBf] = useState('booked');
  const [hf, setHf] = useState('offered');
  const [hsort, setHsort] = useState('newest');

  useEffect(() => {
    const want = searchParams.get('tab');
    if (DASH_TABS.includes(want)) setTab(want);
    else if (want === 'recurring') setTab('offered');
    else setTab('overview');
  }, [searchParams]);

  if (!user) {
    return (
      <main id="view-dashboard" className="view-section active">
        <div className="container">
          <div className="guest-prompt">
            <i className="fa-solid fa-lock"></i>
            <h3>Sign in to view your dashboard</h3>
            <p>
              Log in with your Chitkara University email to see your bookings, the rides you offer
              and your favourite rides.
            </p>
            <div className="guest-btns">
              <button type="button" className="btn btn-primary" onClick={() => openModal('login')}>
                Login
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => openModal('signup')}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const me = user.email;
  const myBookings = bookings.filter((b) => b.user === me);
  const myRides = rides.filter((r) => r.owner === me);

  const runAction = (task, okMsg) => {
    try {
      task();
      notify(okMsg);
    } catch (err) {
      notify(err.message || 'Something went wrong.', 'error');
    }
  };

  const offeredCount = (activeOnly) => {
    const singles = myRides.filter(
      (r) => !r.recurringId && (activeOnly ? rStatus(r) === 'active' : rStatus(r) !== 'cancelled')
    ).length;
    const series = recurring.filter(
      (s) => s.owner === me && (activeOnly ? s.status === 'active' : s.status !== 'cancelled')
    ).length;
    return singles + series;
  };

  const byStatus = { accepted: 0, cancelled: 0, completed: 0 };
  myBookings.forEach((b) => {
    const st = bStatus(b);
    byStatus[st] = (byStatus[st] || 0) + 1;
  });

  const counts = {
    totalBookings: myBookings.length,
    activeBookings: byStatus.accepted,
    offered: offeredCount(false),
    offeredActive: offeredCount(true),
    completed: byStatus.completed + myRides.filter((r) => rStatus(r) === 'completed').length,
    favs: favouriteRides.filter((id) => rides.some((r) => r.id === id)).length
  };

  // Next upcoming ride
  const now = Date.now();
  const upcomingCandidates = [];
  myBookings.filter(activeBooking).forEach((b) => {
    const t = dtOf(b.date, b.time).getTime();
    if (t >= now) upcomingCandidates.push({ t, kind: 'booked', x: b });
  });
  myRides
    .filter((r) => rStatus(r) === 'active')
    .forEach((r) => {
      const t = dtOf(r.date, r.time).getTime();
      if (t >= now) upcomingCandidates.push({ t, kind: 'offered', x: r });
    });
  const nextRide = upcomingCandidates.sort((a, b) => a.t - b.t)[0] || null;

  const renderDashEmpty = (text, btnTo, btnLabel) => (
    <div className="state-box">
      {text}
      {btnTo && (
        <>
          <br />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ marginTop: '12px' }}
            onClick={() => navigate(btnTo)}
          >
            {btnLabel}
          </button>
        </>
      )}
    </div>
  );

  // History data
  const bookedDone = myBookings.filter((b) => bStatus(b) === 'completed');
  const offeredDone = myRides.filter((r) => rStatus(r) === 'completed');
  const myRideIds = new Set(myRides.map((r) => r.id));
  const totalEarned = bookings
    .filter((b) => myRideIds.has(b.rideId) && b.user !== me && bStatus(b) === 'completed')
    .reduce((s, b) => s + bkTotal(b), 0);
  const totalSpent = bookedDone.reduce((s, b) => s + bkTotal(b), 0);

  const histEntries = (hf === 'booked'
    ? bookedDone.map((b) => ({
        kind: 'booked',
        status: 'completed',
        item: b,
        when: dtOf(b.date, b.time).getTime() || b.at
      }))
    : offeredDone.map((r) => ({
        kind: 'offered',
        status: 'completed',
        item: r,
        pax: bookings.filter((b) => b.rideId === r.id && b.user !== me),
        when: dtOf(r.date, r.time).getTime() || 0
      }))
  ).sort((a, b) => (hsort === 'oldest' ? a.when - b.when : b.when - a.when));

  const favRidesList = favouriteRides
    .map((id) => rides.find((r) => r.id === id))
    .filter(Boolean);

  return (
    <main id="view-dashboard" className="view-section active">
      <div className="container">
        <div id="dash-authed">
          <div className="dash-banner">
            <div className="dash-id">
              <div className="dash-avatar" id="dash-avatar">
                {initials(user.name)}
              </div>
              <div>
                <h2 id="dash-name" style={{ fontSize: '1.7rem', lineHeight: 1.2 }}>
                  Welcome, {user.name}!
                </h2>
                <p id="dash-info" style={{ fontSize: '0.9rem', opacity: 0.92, marginTop: '4px' }}>
                  {user.dept || 'Chitkara University'} • ID: {user.studentId || user.roll || '-'} •
                  Chitkara University
                </p>
              </div>
            </div>
          </div>

          <div className="dash-tabs" role="tablist">
            <div
              className={`dash-tab${tab === 'overview' ? ' active' : ''}`}
              role="tab"
              onClick={() => setTab('overview')}
            >
              <i className="fa-solid fa-chart-pie"></i>Overview
            </div>
            <div
              className={`dash-tab${tab === 'bookings' ? ' active' : ''}`}
              role="tab"
              onClick={() => setTab('bookings')}
            >
              <i className="fa-solid fa-ticket"></i>My Bookings ({' '}
              <span id="tab-count-bookings">{counts.activeBookings}</span> )
            </div>
            <div
              className={`dash-tab${tab === 'offered' ? ' active' : ''}`}
              role="tab"
              onClick={() => setTab('offered')}
            >
              <i className="fa-solid fa-car"></i>Offered Rides ({' '}
              <span id="tab-count-offered">{counts.offeredActive}</span> )
            </div>
            <div
              className={`dash-tab${tab === 'history' ? ' active' : ''}`}
              role="tab"
              onClick={() => setTab('history')}
            >
              <i className="fa-solid fa-clock-rotate-left"></i>Ride History
            </div>
            <div
              className={`dash-tab${tab === 'favourites' ? ' active' : ''}`}
              role="tab"
              onClick={() => setTab('favourites')}
            >
              <i className="fa-solid fa-heart"></i>Favourite Rides ({' '}
              <span id="tab-count-favourites">{counts.favs}</span> )
            </div>
          </div>

          <div id="dash-body">
            {tab === 'overview' && (
              <div className="dash-content active" id="dashcontent-overview">
                <div className="ov-stats" id="ov-stats">
                  <StatCard
                    icon="fa-ticket"
                    value={counts.totalBookings}
                    label="Total Bookings"
                    sub="all seats you booked"
                  />
                  <StatCard
                    icon="fa-circle-check"
                    value={counts.activeBookings}
                    label="Active Bookings"
                    sub="upcoming booked seats"
                  />
                  <StatCard
                    icon="fa-car-side"
                    value={counts.offered}
                    label="Rides Offered"
                    sub="excluding cancelled"
                  />
                  <StatCard
                    icon="fa-flag-checkered"
                    value={counts.completed}
                    label="Completed Rides"
                    sub="booked + offered"
                  />
                </div>

                <div className="ov-grid">
                  <div className="search-card">
                    <h3>
                      <i className="fa-solid fa-clock" style={{ color: 'var(--primary)' }}></i> Your
                      Next Ride
                    </h3>
                    <div className="nr-box" id="ov-next">
                      {!nextRide ? (
                        <p className="nr-empty">
                          No upcoming rides yet. Find a ride or offer one and your next trip will
                          show up here.
                        </p>
                      ) : (
                        (() => {
                          const x = nextRide.x;
                          const booked = nextRide.kind === 'booked';
                          const pass = booked
                            ? 0
                            : bookings
                                .filter((b) => b.rideId === x.id && COUNTED_BK.includes(bStatus(b)))
                                .reduce((s, b) => s + bkSeats(b), 0);
                          return (
                            <>
                              <div className="route-bar nr-route">
                                <span>
                                  <i
                                    className="fa-solid fa-location-dot"
                                    style={{ color: 'var(--primary)' }}
                                  ></i>{' '}
                                  {x.origin}
                                </span>
                                <i className="fa-solid fa-arrow-right rb-arrow"></i>
                                <span>
                                  <i
                                    className="fa-solid fa-flag-checkered"
                                    style={{ color: 'var(--accent)' }}
                                  ></i>{' '}
                                  {x.dest}
                                </span>
                              </div>
                              <p className="nr-meta">
                                <i className="fa-regular fa-clock"></i> {timesText(x)} ({x.date})
                                &bull;{' '}
                                {booked ? (
                                  <>
                                    Driver: <strong>{x.driver}</strong> &bull; {money(bkTotal(x))}{' '}
                                    <StatusBadge st="accepted" />
                                  </>
                                ) : (
                                  <>
                                    You are driving &bull; {money(x.price)} per seat &bull;{' '}
                                    {plural(pass, 'passenger')}{' '}
                                    <span className="st st-accepted">
                                      <i className="fa-solid fa-car"></i> Offered
                                    </span>
                                  </>
                                )}
                              </p>
                            </>
                          );
                        })()
                      )}
                    </div>
                  </div>

                  <div className="search-card">
                    <h3>
                      <i className="fa-solid fa-bolt" style={{ color: 'var(--primary)' }}></i> Quick
                      Actions
                    </h3>
                    <div className="quick-list">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => navigate('/find-ride')}
                      >
                        <i className="fa-solid fa-magnifying-glass"></i> Find a Ride
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/offer-ride')}
                      >
                        <i className="fa-solid fa-circle-plus"></i> Offer a Ride
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/profile')}
                      >
                        <i className="fa-solid fa-id-card"></i> Edit Profile
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'bookings' && (
              <div className="dash-content active" id="dashcontent-bookings">
                <div className="chips dash-chips">
                  <button
                    type="button"
                    className={`chip${bf === 'booked' ? ' active' : ''}`}
                    onClick={() => setBf('booked')}
                  >
                    Booked
                  </button>
                  <button
                    type="button"
                    className={`chip${bf === 'cancelled' ? ' active' : ''}`}
                    onClick={() => setBf('cancelled')}
                  >
                    Cancelled
                  </button>
                </div>

                <div className="rides-list" id="my-bookings-list">
                  {(() => {
                    const want = bf === 'cancelled' ? 'cancelled' : 'accepted';
                    const list = myBookings
                      .slice()
                      .sort((a, b) => (b.at || 0) - (a.at || 0))
                      .filter((b) => bStatus(b) === want);

                    if (!list.length) {
                      return want === 'accepted' ? (
                        renderDashEmpty(
                          'You have no booked seats right now. Find a ride and book a seat.',
                          '/find-ride',
                          'Find a Ride'
                        )
                      ) : (
                        <div className="state-box">You have no cancelled bookings.</div>
                      );
                    }

                    return list.map((b) => {
                      const st = bStatus(b);
                      const live = st === 'accepted';
                      return (
                        <div className="ride-card" key={b.id}>
                          <div className="ride-header">
                            <div>
                              <StatusBadge st={st} />
                              <ExtraBadges item={b} />
                              <h4 style={{ marginTop: '4px' }}>
                                {b.origin} &rarr; {b.dest}
                              </h4>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                                ₹{bkTotal(b)}
                              </strong>
                              <small
                                style={{
                                  display: 'block',
                                  fontSize: '0.72rem',
                                  color: 'var(--text-muted)'
                                }}
                              >
                                {plural(bkSeats(b), 'seat')}
                              </small>
                            </div>
                          </div>

                          <p
                            style={{
                              fontSize: '0.84rem',
                              color: 'var(--text-muted)',
                              marginBottom: '8px'
                            }}
                          >
                            <i className="fa-regular fa-clock"></i> {timesText(b)}
                            {b.date ? ` (${b.date})` : ''} &bull; Driver:{' '}
                            <strong>{b.driver}</strong>
                          </p>

                          {b.note && (
                            <p
                              style={{
                                fontSize: '0.82rem',
                                color: 'var(--text-muted)',
                                marginBottom: '8px'
                              }}
                            >
                              <i className="fa-regular fa-comment"></i> Note: {b.note}
                            </p>
                          )}

                          {live ? (
                            <div
                              style={{
                                background: 'var(--success-soft)',
                                padding: '8px 12px',
                                borderRadius: '6px',
                                fontSize: '0.84rem',
                                marginBottom: '10px'
                              }}
                            >
                              <strong>Unlocked Driver Contact:</strong>{' '}
                              <a
                                href={`tel:${b.phone}`}
                                style={{ color: 'var(--primary)', fontWeight: 700 }}
                              >
                                {b.phone}
                              </a>
                            </div>
                          ) : st === 'cancelled' ? (
                            <div
                              style={{
                                background: 'var(--surface-hover)',
                                padding: '8px 12px',
                                borderRadius: '6px',
                                fontSize: '0.84rem',
                                marginBottom: '10px'
                              }}
                            >
                              <i className="fa-solid fa-ban"></i>{' '}
                              {b.cancelledBy === 'driver'
                                ? 'The driver cancelled this ride.'
                                : 'You cancelled this seat.'}
                            </div>
                          ) : null}

                          {live && (
                            <div
                              className="ride-footer"
                              style={{
                                borderTop: 'none',
                                paddingTop: 0,
                                justifyContent: 'flex-end'
                              }}
                            >
                              <div className="act-row">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-secondary"
                                  title="Demo shortcut: rides also complete automatically after their departure time"
                                  onClick={() =>
                                    runAction(
                                      () => completeBookingById(b.id, false),
                                      'Ride marked as completed. You can rate it in Ride History.'
                                    )
                                  }
                                >
                                  <i className="fa-solid fa-flag-checkered"></i> Mark Completed
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger"
                                  onClick={() =>
                                    confirmDialog(
                                      'Cancel this seat?',
                                      'Your seat is released for other students and the booking moves to the Cancelled tab in My Bookings.',
                                      'Yes, cancel seat',
                                      () =>
                                        runAction(
                                          () => cancelBooking(b.id),
                                          'Booking cancelled. Find it under Cancelled in My Bookings.'
                                        )
                                    )
                                  }
                                >
                                  <i className="fa-solid fa-xmark"></i> Cancel Seat
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {tab === 'offered' && (
              <div className="dash-content active" id="dashcontent-offered">
                <div className="saved-top">
                  <span className="dash-intro" style={{ margin: 0 }}>
                    Rides you posted. Edit or cancel them here. For a repeating ride, tick “Make
                    this a recurring ride” on Offer a Ride.
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate('/offer-ride')}
                  >
                    <i className="fa-solid fa-circle-plus"></i> Offer a Ride
                  </button>
                </div>

                {(() => {
                  const one = rides.filter(
                    (r) => r.owner === me && rStatus(r) === 'active' && !r.recurringId
                  );
                  const series = recurring.filter((s) => s.owner === me);

                  return (
                    <>
                      <div className="rides-list" id="my-offered-list">
                        {one.length === 0 ? (
                          <div className="state-box">
                            You have not posted a ride yet. Use Offer a Ride to publish one.
                          </div>
                        ) : (
                          one.map((r) => {
                            const conf = confirmedSeats(r.id);
                            return (
                              <div className="ride-card" key={r.id}>
                                <div className="ride-header">
                                  <div>
                                    <span className="badge badge-primary">Active Listing</span>
                                    <ExtraBadges item={r} />
                                    <h4 style={{ marginTop: '4px' }}>
                                      {r.origin} &rarr; {r.dest}
                                    </h4>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                                      ₹{r.price}
                                    </strong>
                                    <small
                                      style={{
                                        display: 'block',
                                        fontSize: '0.72rem',
                                        color: 'var(--text-muted)'
                                      }}
                                    >
                                      per seat
                                    </small>
                                  </div>
                                </div>

                                <div className="route-bar">
                                  <span>
                                    <i className="fa-regular fa-clock"></i> {timesText(r)} ({r.date})
                                  </span>
                                  <span style={{ marginLeft: 'auto' }}>
                                    {r.seats} seat{r.seats === 1 ? '' : 's'} open &bull;{' '}
                                    {plural(conf, 'passenger')}
                                  </span>
                                </div>

                                <div className="ride-footer">
                                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                    Vehicle: <strong>{r.model}</strong>
                                  </span>
                                  <div className="act-row">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-secondary"
                                      onClick={() => openModal('editRide', r.id)}
                                    >
                                      <i className="fa-solid fa-pen"></i> Edit Ride
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-secondary"
                                      title="Demo: a sample passenger books a seat"
                                      disabled={r.seats <= 0}
                                      onClick={() =>
                                        runAction(
                                          () => simPassenger(r.id),
                                          'A demo passenger booked a seat.'
                                        )
                                      }
                                    >
                                      <i className="fa-solid fa-user-plus"></i> Add demo passenger
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-secondary"
                                      title="Demo shortcut: rides also complete automatically after their departure time"
                                      onClick={() =>
                                        runAction(
                                          () => completeRideById(r.id, false),
                                          'Ride marked as completed. See it in Ride History.'
                                        )
                                      }
                                    >
                                      <i className="fa-solid fa-flag-checkered"></i> Mark Completed
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-danger"
                                      onClick={() =>
                                        confirmDialog(
                                          'Delete this listing?',
                                          'The ride is removed from Find a Ride and any booked passengers are cancelled.',
                                          'Yes, delete listing',
                                          () => runAction(() => cancelRide(r.id), 'Listing deleted.')
                                        )
                                      }
                                    >
                                      <i className="fa-solid fa-trash"></i> Delete Listing
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {series.length > 0 && (
                        <>
                          <h3 className="dash-group">
                            Recurring rides <span className="cnt">{series.length}</span>
                          </h3>
                          <div className="rides-list" id="my-recurring-list">
                            {series.map((s) => {
                              const occ = rides
                                .filter((r) => r.recurringId === s.id)
                                .sort((a, b) => a.date.localeCompare(b.date));
                              const up = occ.filter((r) => rStatus(r) === 'active').length;
                              const isActive = s.status === 'active';

                              return (
                                <div className="ride-card" key={s.id}>
                                  <div className="ride-header">
                                    <div>
                                      {isActive ? (
                                        <span className="badge badge-primary">Active Series</span>
                                      ) : (
                                        <span className="st st-cancelled">
                                          <i className="fa-solid fa-ban"></i> Series Cancelled
                                        </span>
                                      )}{' '}
                                      <span className="badge badge-recurring">
                                        <i className="fa-solid fa-repeat"></i> Recurring
                                      </span>{' '}
                                      <span className="badge trip-badge">{kindLabel(s)}</span>
                                      <h4 style={{ marginTop: '4px' }}>
                                        {s.origin} &rarr; {s.dest}
                                      </h4>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                      <strong
                                        style={{ color: 'var(--primary)', fontSize: '1.15rem' }}
                                      >
                                        ₹{s.price}
                                      </strong>
                                      <small
                                        style={{
                                          display: 'block',
                                          fontSize: '0.72rem',
                                          color: 'var(--text-muted)'
                                        }}
                                      >
                                        per seat
                                      </small>
                                    </div>
                                  </div>

                                  <div className="route-bar">
                                    <span>
                                      <i className="fa-solid fa-repeat"></i> {patternText(s)}
                                    </span>
                                    <span className="rb-time">{timesText(s)}</span>
                                  </div>

                                  <p
                                    style={{
                                      fontSize: '0.84rem',
                                      color: 'var(--text-muted)',
                                      marginBottom: '6px'
                                    }}
                                  >
                                    <i className="fa-regular fa-calendar"></i> {s.startDate} to{' '}
                                    {s.endDate} &bull; <strong>{up}</strong> upcoming &bull;{' '}
                                    {occ.filter((r) => rStatus(r) === 'cancelled').length}{' '}
                                    cancelled &bull;{' '}
                                    {occ.filter((r) => rStatus(r) === 'completed').length} completed
                                  </p>

                                  <details className="occ-details">
                                    <summary>View occurrences ({occ.length})</summary>
                                    <div className="occ-list">
                                      {occ.length === 0 ? (
                                        <div className="chart-empty">No occurrences.</div>
                                      ) : (
                                        occ.map((r) => {
                                          const st =
                                            rStatus(r) === 'active' ? 'upcoming' : rStatus(r);
                                          const conf = confirmedSeats(r.id);
                                          return (
                                            <div className="occ-row" key={r.id}>
                                              <div className="occ-info">
                                                <strong>{longDate(r.date)}</strong>
                                                <span>{r.time}</span>
                                                <StatusBadge st={st} />
                                                {st === 'upcoming' && (
                                                  <span style={{ color: 'var(--text-muted)' }}>
                                                    {r.seats} open • {plural(conf, 'passenger')}
                                                  </span>
                                                )}
                                              </div>
                                              {st === 'upcoming' && (
                                                <div className="act-row">
                                                  <button
                                                    type="button"
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => openModal('editRide', r.id)}
                                                  >
                                                    <i className="fa-solid fa-pen"></i> Edit
                                                  </button>
                                                  <button
                                                    type="button"
                                                    className="btn btn-sm btn-secondary"
                                                    disabled={r.seats <= 0}
                                                    title="Demo: a sample passenger books a seat"
                                                    onClick={() =>
                                                      runAction(
                                                        () => simPassenger(r.id),
                                                        'A demo passenger booked a seat.'
                                                      )
                                                    }
                                                  >
                                                    <i className="fa-solid fa-user-plus"></i>
                                                  </button>
                                                  <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() =>
                                                      confirmDialog(
                                                        'Cancel this occurrence?',
                                                        'Only this one ride is cancelled. Any booked passengers are cancelled too, and the rest of the series is unaffected.',
                                                        'Cancel this ride',
                                                        () =>
                                                          runAction(
                                                            () => cancelRide(r.id),
                                                            'This occurrence was cancelled.'
                                                          )
                                                      )
                                                    }
                                                  >
                                                    <i className="fa-solid fa-xmark"></i> Cancel
                                                    this ride
                                                  </button>
                                                </div>
                                              )}
                                            </div>
                                          );
                                        })
                                      )}
                                    </div>
                                  </details>

                                  <div className="ride-footer">
                                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                      Vehicle: <strong>{s.model}</strong>
                                    </span>
                                    {isActive && (
                                      <div className="act-row">
                                        <button
                                          type="button"
                                          className="btn btn-sm btn-secondary"
                                          onClick={() => openModal('editSchedule', s.id)}
                                        >
                                          <i className="fa-solid fa-pen"></i> Edit Schedule
                                        </button>
                                        <button
                                          type="button"
                                          className="btn btn-sm btn-danger"
                                          onClick={() =>
                                            confirmDialog(
                                              'Cancel the whole series?',
                                              'All upcoming rides in this series are cancelled along with their bookings. Past rides stay in your history.',
                                              'Cancel series',
                                              () =>
                                                runAction(
                                                  () => cancelSeries(s.id),
                                                  'Recurring series cancelled.'
                                                )
                                            )
                                          }
                                        >
                                          <i className="fa-solid fa-ban"></i> Cancel Series
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            {tab === 'history' && (
              <div className="dash-content active" id="dashcontent-history">
                <div className="ov-stats hist-stats">
                  <StatCard
                    icon="fa-flag-checkered"
                    value={bookedDone.length + offeredDone.length}
                    label="Completed Rides"
                  />
                  <StatCard
                    icon="fa-indian-rupee-sign"
                    value={money(totalSpent)}
                    label="Total Money Spent"
                  />
                  <StatCard icon="fa-wallet" value={money(totalEarned)} label="Total Money Earned" />
                </div>

                <div className="hist-bar">
                  <div className="chips">
                    <button
                      type="button"
                      className={`chip${hf === 'offered' ? ' active' : ''}`}
                      onClick={() => setHf('offered')}
                    >
                      Completed Offered Rides ({offeredDone.length})
                    </button>
                    <button
                      type="button"
                      className={`chip${hf === 'booked' ? ' active' : ''}`}
                      onClick={() => setHf('booked')}
                    >
                      Completed Booked Rides ({bookedDone.length})
                    </button>
                  </div>

                  <label className="hist-sort">
                    Sort:{' '}
                    <select
                      id="hist-sort"
                      className="form-control"
                      value={hsort}
                      onChange={(e) => setHsort(e.target.value)}
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                    </select>
                  </label>
                </div>

                <div className="rides-list" id="history-list">
                  {histEntries.length === 0 ? (
                    renderDashEmpty(
                      hf === 'booked'
                        ? 'No completed booked rides yet. Seats you book are recorded here once the ride is completed.'
                        : 'No completed offered rides yet. Rides you offer are recorded here once they are completed.',
                      hf === 'booked' ? '/find-ride' : '/offer-ride',
                      hf === 'booked' ? 'Find a Ride' : 'Offer a Ride'
                    )
                  ) : (
                    histEntries.map((e) => {
                      const x = e.item;
                      if (e.kind === 'booked') {
                        return (
                          <div className="ride-card" key={`hb-${x.id}`}>
                            <div className="ride-header">
                              <div>
                                <span className="badge badge-primary">
                                  <i className="fa-solid fa-ticket"></i> Booked
                                </span>{' '}
                                <StatusBadge st={e.status} />
                                <ExtraBadges item={x} />
                                <h4 style={{ marginTop: '4px' }}>
                                  {x.origin} &rarr; {x.dest}
                                </h4>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                                  {money(bkTotal(x))}
                                </strong>
                                <small
                                  style={{
                                    display: 'block',
                                    fontSize: '0.72rem',
                                    color: 'var(--text-muted)'
                                  }}
                                >
                                  {plural(bkSeats(x), 'seat')} • paid
                                </small>
                              </div>
                            </div>

                            <div className="hist-meta">
                              <span>
                                <i className="fa-regular fa-calendar"></i>{' '}
                                <b>{longDate(x.date)}</b>
                              </span>
                              <span>
                                <i className="fa-regular fa-clock"></i> {timesText(x)}
                              </span>
                              <span>
                                <i className="fa-solid fa-car"></i> {x.vehicle || '—'}
                              </span>
                              <span>
                                <i className="fa-solid fa-user"></i> Driver:{' '}
                                <b>{x.driver}</b>
                              </span>
                            </div>

                            <div className="act-row" style={{ alignItems: 'center' }}>
                              {x.review ? (
                                <>
                                  <span style={{ color: '#f59e0b', fontWeight: 800 }}>
                                    {'★'.repeat(x.review.rating)}
                                  </span>{' '}
                                  <span style={{ color: 'var(--text-muted)' }}>(your rating)</span>{' '}
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => openModal('rate', x.id)}
                                  >
                                    Edit
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-primary"
                                  onClick={() => openModal('rate', x.id)}
                                >
                                  <i className="fa-solid fa-star"></i> Rate Ride
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      }

                      const live = e.pax.filter((b) => COUNTED_BK.includes(bStatus(b)));
                      const earnedHere = e.pax
                        .filter((b) => bStatus(b) === 'completed')
                        .reduce((s, b) => s + bkTotal(b), 0);
                      const names = live.map((b) => b.passenger || b.user).join(', ');

                      return (
                        <div className="ride-card" key={`ho-${x.id}`}>
                          <div className="ride-header">
                            <div>
                              <span className="badge badge-primary">
                                <i className="fa-solid fa-car"></i> Offered
                              </span>{' '}
                              <StatusBadge st={e.status} />
                              <ExtraBadges item={x} />
                              <h4 style={{ marginTop: '4px' }}>
                                {x.origin} &rarr; {x.dest}
                              </h4>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <strong style={{ color: 'var(--primary)', fontSize: '1.15rem' }}>
                                {money(earnedHere)}
                              </strong>
                              <small
                                style={{
                                  display: 'block',
                                  fontSize: '0.72rem',
                                  color: 'var(--text-muted)'
                                }}
                              >
                                earned
                              </small>
                            </div>
                          </div>

                          <div className="hist-meta">
                            <span>
                              <i className="fa-regular fa-calendar"></i> <b>{longDate(x.date)}</b>
                            </span>
                            <span>
                              <i className="fa-regular fa-clock"></i> {timesText(x)}
                            </span>
                            <span>
                              <i className="fa-solid fa-car"></i> {x.model}
                            </span>
                            <span>
                              <i className="fa-solid fa-users"></i> Passengers:{' '}
                              <b>{names || 'none'}</b>
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {tab === 'favourites' && (
              <div className="dash-content active" id="dashcontent-favourites">
                <p className="dash-intro">
                  Rides you marked with the heart. Tap the heart again to remove one.
                </p>
                <div className="rides-list" id="favourites-list">
                  {favRidesList.length === 0
                    ? renderDashEmpty(
                        'No favourite rides yet. Tap the heart on any ride in Find a Ride to add it here.',
                        '/find-ride',
                        'Find a Ride'
                      )
                    : favRidesList.map((r) => <RideCard key={r.id} ride={r} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
