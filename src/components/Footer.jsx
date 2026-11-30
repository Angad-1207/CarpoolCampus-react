import React from 'react';
import { Link } from 'react-router-dom';

const corridor = (q) => '/find-ride?q=' + encodeURIComponent(q);

export default function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="f-brand">
              <div className="brand-text">
                <div className="brand-title">
                  Carpool<span>Campus</span>
                </div>
                <div className="brand-sub">Chitkara University &bull; Punjab</div>
              </div>
              <img className="brand-car" src="/assets/logo.png" alt="" width="42" height="42" />
            </Link>
            <p className="f-desc">
              Official campus carpooling platform for students and staff of Chitkara University,
              Punjab. Fostering highway travel safety, peer collaboration, and green campus goals.
            </p>
          </div>

          <div className="footer-col">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/find-ride">Find a Ride</Link></li>
              <li><Link to="/offer-ride">Offer a Ride</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Campus Corridors</h4>
            <ul>
              <li><Link to={corridor('Chandigarh')}>Chandigarh Route</Link></li>
              <li><Link to={corridor('Mohali')}>Mohali Phase 7</Link></li>
              <li><Link to={corridor('Zirakpur,Panchkula')}>Zirakpur &bull; VIP Road</Link></li>
              <li><Link to={corridor('Patiala,Ambala')}>Patiala &bull; Rajpura Bypass</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Helpline &amp; Safety</h4>
            <ul>
              <li><i className="fa-solid fa-phone"></i>Security: 01762-507084</li>
              <li><i className="fa-solid fa-truck-medical"></i>Medical: 01762-507000</li>
              <li>
                <Link to="/about?section=safety-directory">
                  <i className="fa-solid fa-circle-info"></i>Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/about">
                  <i className="fa-solid fa-circle-info"></i>About CarpoolCampus
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 CarpoolCampus &bull; Chitkara University, Punjab.</span>
        </div>
      </div>
    </footer>
  );
}
