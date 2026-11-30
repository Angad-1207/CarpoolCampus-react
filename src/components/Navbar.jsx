import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { initials, timeAgo } from '../utils/helpers';

const NOTIF_ICON = {
  booked: 'fa-car',
  offered: 'fa-circle-plus',
  cancelled: 'fa-ban',
  removed: 'fa-trash',
  submitted: 'fa-paper-plane',
  accepted: 'fa-circle-check',
  rejected: 'fa-circle-xmark',
  updated: 'fa-pen-to-square',
  completed: 'fa-flag-checkered'
};

export default function Navbar() {
  const {
    user,
    theme,
    toggleTheme,
    sideOpen,
    setSideOpen,
    notifOpen,
    setNotifOpen,
    notifs,
    markNotifRead,
    markAllNotifsRead,
    deleteNotif,
    clearNotifs,
    confirmDialog,
    notify,
    openModal
  } = useApp();
  const navigate = useNavigate();
  const notifWrapRef = useRef(null);

  const myNotifs = user ? notifs.filter((n) => n.user === user.email) : [];
  const unread = myNotifs.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return undefined;
    const onDocClick = (e) => {
      if (
        notifWrapRef.current &&
        !notifWrapRef.current.contains(e.target) &&
        !e.target.closest('#modal-root')
      ) {
        setNotifOpen(false);
      }
    };
    const timer = setTimeout(() => document.addEventListener('click', onDocClick), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onDocClick);
    };
  }, [notifOpen, setNotifOpen]);

  const navLinks = [
    { to: '/', icon: 'fa-house', label: 'Home', end: true },
    { to: '/find-ride', icon: 'fa-magnifying-glass', label: 'Find a Ride' },
    { to: '/offer-ride', icon: 'fa-circle-plus', label: 'Offer a Ride' },
    { to: '/dashboard', icon: 'fa-gauge-high', label: 'Dashboard' },
    { to: '/profile', icon: 'fa-id-card', label: 'Profile' }
  ];

  return (
    <header className="site-header">
      <div className="container navbar">
        <div className="nav-left">
          <button
            type="button"
            className="icon-btn menu-btn"
            id="menu-btn"
            aria-label="Open site menu"
            aria-haspopup="dialog"
            aria-expanded={sideOpen ? 'true' : 'false'}
            title="Site menu"
            onClick={() => setSideOpen(!sideOpen)}
          >
            <i className="fa-solid fa-bars"></i>
          </button>
          <Link to="/" className="nav-brand">
            <div className="brand-text">
              <div className="brand-title">
                Carpool<span>Campus</span>
              </div>
              <div className="brand-sub">Chitkara University &bull; Punjab</div>
            </div>
            <img className="brand-car" src="/assets/logo.png" alt="" width="42" height="42" />
          </Link>
        </div>

        <nav className="nav-links" aria-label="Main">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <i className={`fa-solid ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="notif-wrap" ref={notifWrapRef}>
            <button
              type="button"
              className="icon-btn notif-btn"
              aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
              title="Notifications"
              onClick={() => setNotifOpen((prev) => !prev)}
            >
              <i className="fa-regular fa-bell"></i>
              {unread > 0 && <span className="notif-count">{unread > 9 ? '9+' : unread}</span>}
            </button>

            {notifOpen && (
              <div className="notif-panel" role="dialog" aria-label="Campus Commute Alerts">
                <div className="notif-head">
                  <div className="nh-left">
                    <i className="fa-solid fa-bell"></i>
                    <strong>Notifications</strong>
                    {unread > 0 && <span className="notif-new">({unread} new)</span>}
                  </div>
                  {myNotifs.length > 0 && (
                    <button type="button" className="notif-markall" onClick={markAllNotifsRead}>
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="notif-list">
                  {!user ? (
                    <div className="notif-empty">Sign in to see your commute alerts.</div>
                  ) : myNotifs.length === 0 ? (
                    <div className="notif-empty">
                      No alerts yet. Book a seat, offer a ride or cancel one and it will show up here.
                    </div>
                  ) : (
                    myNotifs.map((n) => (
                      <div
                        key={n.id}
                        className={`notif-item${n.read ? '' : ' unread'}`}
                        onClick={() => {
                          markNotifRead(n.id);
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                      >
                        <span className={`notif-ico t-${n.type}`}>
                          <i className={`fa-solid ${NOTIF_ICON[n.type] || 'fa-bell'}`}></i>
                        </span>
                        <div className="notif-main">
                          <div className="notif-title">{n.title}</div>
                          <div className="notif-text">{n.text}</div>
                          <div className="notif-time">{timeAgo(n.at)}</div>
                        </div>
                        <div className="notif-actions">
                          {!n.read && (
                            <button
                              type="button"
                              title="Mark as read"
                              aria-label="Mark as read"
                              onClick={(e) => {
                                e.stopPropagation();
                                markNotifRead(n.id);
                              }}
                            >
                              <i className="fa-solid fa-check"></i>
                            </button>
                          )}
                          <button
                            type="button"
                            title="Delete"
                            aria-label="Delete notification"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotif(n.id);
                            }}
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {myNotifs.length > 0 && (
                  <div className="notif-foot">
                    <button
                      type="button"
                      className="notif-clear"
                      onClick={() =>
                        confirmDialog(
                          'Clear all notifications?',
                          'Every alert in your list will be deleted. This cannot be undone.',
                          'Clear all',
                          () => {
                            clearNotifs();
                            notify('All notifications cleared.');
                          }
                        )
                      }
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn theme-toggle"
            id="theme-toggle"
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
            onClick={toggleTheme}
          >
            <i className={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
          </button>

          {user ? (
            <button
              type="button"
              className="user-chip"
              id="user-chip"
              style={{ display: 'inline-flex' }}
              title="Open your profile"
              onClick={() => navigate('/profile')}
            >
              <span className="uc-avatar">{initials(user.name)}</span>
              <span id="user-chip-name">{String(user.name || '').trim().split(' ')[0]}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openModal('login')}
              >
                Login
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openModal('signup')}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
