import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SIDE_GROUPS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { scrollToSection } from '../utils/scroll';

export default function SideDrawer() {
  const { sideOpen, setSideOpen, setNotifOpen, notify } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (sideOpen) {
      setNotifOpen(false);
      const t = setTimeout(() => {
        if (closeBtnRef.current) closeBtnRef.current.focus();
      }, 60);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [sideOpen, setNotifOpen]);

  const handleItem = (it) => {
    setSideOpen(false);
    if (it.act === 'notif') {
      setNotifOpen(true);
      return;
    }
    if (it.section && (!it.path || location.pathname === it.path)) {
      window.dispatchEvent(new CustomEvent('cc:open-section', { detail: it.section }));
      setTimeout(() => {
        if (!scrollToSection(it.section)) {
          notify('That section is not available here.', 'error');
        }
      }, 140);
      return;
    }
    if (it.section) {
      navigate(`${it.path}?section=${it.section}`);
      return;
    }
    if (location.pathname === it.path) {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 80);
      return;
    }
    navigate(it.path);
  };

  return (
    <div id="side-root" className={sideOpen ? 'side-open' : ''}>
      <div className="side-backdrop" id="side-backdrop" onClick={() => setSideOpen(false)}></div>
      <aside
        className="side-panel"
        id="side-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={sideOpen ? 'false' : 'true'}
      >
        <div className="side-head">
          <Link
            to="/"
            className="side-brand"
            id="side-brand"
            aria-label="CarpoolCampus home"
            onClick={() => setSideOpen(false)}
          >
            <img className="brand-car side-car" src="/assets/logo.png" alt="" width="42" height="42" />
            <span className="brand-title">
              Carpool<span>Campus</span>
            </span>
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn"
            id="side-close"
            aria-label="Close menu"
            onClick={() => setSideOpen(false)}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="side-body">
          {SIDE_GROUPS.map((g) => (
            <div className="side-group" key={g.title}>
              <h5>{g.title}</h5>
              {g.items.map((it) => {
                const active = Boolean(it.path && !it.section && it.path === location.pathname);
                return (
                  <button
                    key={it.label}
                    type="button"
                    className={`side-item${active ? ' active' : ''}`}
                    onClick={() => handleItem(it)}
                  >
                    <i className={`fa-solid ${it.icon}`}></i>
                    <span>{it.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
