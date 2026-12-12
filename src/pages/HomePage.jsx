import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AboutSection from '../components/AboutSection';
import FaqSection from '../components/FaqSection';
import ReviewsMarquee from '../components/ReviewsMarquee';
import { rStatus, useApp } from '../context/AppContext';
import { CITY_DIST, cityKey, cityText, initials, kindOf } from '../utils/helpers';

const REVEALS = [
  ['#how-it-works .dark-eyebrow, #how-it-works .process-row', 'sr-up', 1, 80],
  ['.step-card', 'sr-up', 3, 100],
  ['#features .dark-eyebrow, #features h2', 'sr-up', 1, 80],
  ['.dark-feature-card', 'sr-up', 3, 100],
  ['#corridors', 'sr-up', 1, 0],
  ['.cor-card', 'sr-up', 4, 90],
  ['#about-section .ha-head', 'sr-up', 1, 0],
  ['.ha-grid .ab-card', 'sr-up', 4, 90],
  ['.ha-emerg', 'sr-up', 1, 0],
  ['.ha-emerg .ab-contact', 'sr-up', 3, 100],
  ['#faq-section .section-heading-wrap', 'sr-up', 1, 0],
  ['.faq-list', 'sr-up', 1, 0],
  ['.cta-banner', 'sr-zoom', 1, 0]
];

export default function HomePage() {
  const { rides, user, openModal } = useApp();
  const navigate = useNavigate();
  const homeRef = useRef(null);

  useEffect(() => {
    const root = homeRef.current;
    if (
      !root ||
      !('IntersectionObserver' in window) ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return undefined;
    }

    const timers = [];
    const revealEl = (el) => {
      if (el.classList.contains('in')) return;
      el.classList.add('in');
      timers.push(setTimeout(() => el.classList.add('settled'), 1100));
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          revealEl(e.target);
          io.unobserve(e.target);
        });
      },
      { threshold: 0.05, rootMargin: '0px' }
    );

    const targets = [];
    REVEALS.forEach(([sel, cls, mod, step]) => {
      root.querySelectorAll(sel).forEach((el, i) => {
        if (!el.classList.contains('sr')) {
          el.classList.add('sr', cls);
          el.style.setProperty('--d', `${(mod > 1 ? i % mod : i) * step}ms`);
        }
        targets.push(el);
        if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
          revealEl(el);
        } else {
          io.observe(el);
        }
      });
    });

    const onScroll = () => {
      targets.forEach((el) => {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight * 0.98) {
          revealEl(el);
          io.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const picks = [];
  ['Chandigarh', 'Mohali', 'Panchkula'].forEach((c) => {
    const r = rides.find(
      (x) => rStatus(x) === 'active' && kindOf(x) === 'morning' && cityKey(x.origin) === c
    );
    if (r) picks.push(r);
  });
  const liveCount = rides.filter((r) => rStatus(r) === 'active').length;

  const kmRange = (keys) => {
    const d = keys.map((k) => CITY_DIST[k]);
    const lo = Math.min(...d);
    const hi = Math.max(...d);
    return '~' + (lo === hi ? lo : `${lo}-${hi}`) + ' Km';
  };

  const rangePill = (keys) => {
    const p = rides
      .filter((r) => rStatus(r) === 'active' && r.trip !== 'round' && keys.includes(cityKey(cityText(r))))
      .map((r) => r.price);
    return p.length ? (
      <span className="pill pill-price">
        ₹{Math.min(...p)} - ₹{Math.max(...p)} / seat
      </span>
    ) : (
      <span className="pill pill-price">See rides</span>
    );
  };

  const goSearch = (q) => navigate('/find-ride?q=' + encodeURIComponent(q));

  return (
    <main id="view-home" className="view-section active" ref={homeRef}>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-pill hero-badge-float" style={{ marginBottom: '18px' }}>
              <i className="fa-solid fa-graduation-cap"></i> Exclusively for Chitkara University
              Students &amp; Faculty
            </span>
            <h1>
              Ride Together, <br />
              <span>Save Together.</span>
            </h1>
            <p>
              Say goodbye to overcrowded buses and overpriced cabs. Carpool daily between Chitkara
              Rajpura Campus and Chandigarh, Mohali, Panchkula, Zirakpur, Patiala, and Ambala with
              verified peers.
            </p>
            <div className="hero-btn-row" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/find-ride')}>
                <i className="fa-solid fa-magnifying-glass"></i> Find a Ride
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/offer-ride')}
              >
                <i className="fa-solid fa-car"></i> Offer Seats
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hv-card">
              <div className="hv-head">
                <img className="hv-logo" src="/assets/logo.png" alt="" width="40" height="40" />
                <div>
                  <strong>Live on CarpoolCampus</strong>
                  <small>Verified Chitkara commuters</small>
                </div>
              </div>
              {picks.map((r) => (
                <div className="hv-row" key={r.id}>
                  <span className="hv-av">{initials(r.driver)}</span>
                  <div className="hv-info">
                    <b>{r.origin}</b>
                    <small>to Chitkara &bull; {r.time}</small>
                  </div>
                  <span className="hv-price">₹{r.price}</span>
                </div>
              ))}
              <div className="hv-foot">
                <span>
                  <i className="fa-solid fa-circle"></i> {liveCount} rides live
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/find-ride')}
                >
                  Browse rides
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-stats" aria-label="CarpoolCampus impact">
        <div className="container">
          <div className="hs-row">
            <div className="home-stat">
              <span className="hs-ico"><i className="fa-solid fa-road"></i></span>
              <div><div className="hs-val">1,42,800+</div><div className="hs-lbl">Kilometers Carpooled</div></div>
            </div>
            <div className="home-stat">
              <span className="hs-ico"><i className="fa-solid fa-indian-rupee-sign"></i></span>
              <div><div className="hs-val">₹14.8 Lakhs</div><div className="hs-lbl">Student Fuel Money Saved</div></div>
            </div>
            <div className="home-stat">
              <span className="hs-ico"><i className="fa-solid fa-users"></i></span>
              <div><div className="hs-val">520+</div><div className="hs-lbl">Verified Student Drivers</div></div>
            </div>
            <div className="home-stat">
              <span className="hs-ico"><i className="fa-solid fa-tree"></i></span>
              <div><div className="hs-val">9.8 Tons</div><div className="hs-lbl">Carbon Dioxide Offset</div></div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="cor-head" id="corridors">
          <div className="cor-eyebrow">Popular Routes</div>
          <h2>Major Daily Highway Routes</h2>
          <p>
            Tap a route to see the rides on it. Drivers leave daily between 7:30 AM &ndash; 8:30 AM
            to campus, returning at 4:30 PM.
          </p>
        </div>

        <div className="cor-grid">
          <div className="cor-card" onClick={() => goSearch('Chandigarh')}>
            <div className="cor-ico"><i className="fa-solid fa-landmark"></i></div>
            <h3>Chandigarh Corridor</h3>
            <p>ISBT 43 &bull; Sec 35 &bull; Tribune Chowk &bull; NH-64 Toll &bull; Chitkara</p>
            <div className="cor-foot">
              <span className="pill pill-km">{kmRange(['Chandigarh'])}</span>
              {rangePill(['Chandigarh'])}
            </div>
          </div>

          <div className="cor-card" onClick={() => goSearch('Mohali')}>
            <div className="cor-ico"><i className="fa-solid fa-laptop-code"></i></div>
            <h3>Mohali Tech Corridor</h3>
            <p>Phase 7 &bull; Phase 3B2 &bull; Sohana Gurdwara &bull; Airport Rd &bull; Chitkara</p>
            <div className="cor-foot">
              <span className="pill pill-km">{kmRange(['Mohali'])}</span>
              {rangePill(['Mohali'])}
            </div>
          </div>

          <div className="cor-card" onClick={() => goSearch('Zirakpur,Panchkula')}>
            <div className="cor-ico"><i className="fa-solid fa-signs-post"></i></div>
            <h3>Zirakpur / Panchkula</h3>
            <p>Panchkula Sec 5 &bull; VIP Road Zirakpur &bull; Banur &bull; Chitkara Rajpura</p>
            <div className="cor-foot">
              <span className="pill pill-km">{kmRange(['Zirakpur', 'Panchkula'])}</span>
              {rangePill(['Zirakpur', 'Panchkula'])}
            </div>
          </div>

          <div className="cor-card" onClick={() => goSearch('Patiala,Ambala')}>
            <div className="cor-ico"><i className="fa-solid fa-compass"></i></div>
            <h3>Patiala &amp; Ambala</h3>
            <p>
              Patiala Bus Stand &bull; Bahadurgarh &bull; Ambala Cantt &bull; Ambala City &bull;
              Rajpura Bypass &bull; Chitkara
            </p>
            <div className="cor-foot">
              <span className="pill pill-km">{kmRange(['Patiala', 'Ambala'])}</span>
              {rangePill(['Patiala', 'Ambala'])}
            </div>
          </div>
        </div>
      </div>

      <section className="dark-panel dp-screen" id="features">
        <div className="container">
          <div>
            <span className="dark-eyebrow">Features</span>
            <h2>Why CarpoolCampus</h2>
            <div className="dark-feature-grid">
              <div className="dark-feature-card">
                <i className="fa-solid fa-user-check"></i>
                <h4>Verified Students Only</h4>
                <p>
                  Every account is authenticated through a verified university email. Your ride pool
                  is students who share your campus and route, not the open internet.
                </p>
              </div>
              <div className="dark-feature-card">
                <i className="fa-solid fa-eye-slash"></i>
                <h4>Privacy First</h4>
                <p>Your number stays hidden and is only shared once your seat is booked.</p>
              </div>
              <div className="dark-feature-card">
                <i className="fa-solid fa-leaf"></i>
                <h4>Eco-Friendly</h4>
                <p>
                  Fewer cars on the same NH-64 stretch means less traffic and a smaller footprint
                  for every trip you share.
                </p>
              </div>
              <div className="dark-feature-card">
                <i className="fa-solid fa-car-side"></i>
                <h4>Easy Carpooling</h4>
                <p>
                  Post your route once and students heading the same way can find and book your
                  seats.
                </p>
              </div>
              <div className="dark-feature-card">
                <i className="fa-solid fa-repeat"></i>
                <h4>Recurring Rides</h4>
                <p>
                  Offer the same ride every weekday on a schedule, so regular commuters can plan
                  ahead.
                </p>
              </div>
              <div className="dark-feature-card">
                <i className="fa-solid fa-indian-rupee-sign"></i>
                <h4>Affordable Travel</h4>
                <p>
                  Fares are set per seat by the driver and split fairly. No cash confusion, no
                  &quot;so how much do I owe you.&quot;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dark-panel dp-screen" id="how-it-works">
        <div className="container">
          <div>
            <span className="dark-eyebrow">Process</span>
            <div className="process-row">
              <h2 style={{ marginBottom: 0 }}>How It Works</h2>
              <span className="sub">Three steps. That&apos;s it.</span>
            </div>
            <div className="steps-grid" style={{ marginTop: '20px' }}>
              <div className="step-card">
                <div className="step-num">01</div>
                <i className="fa-solid fa-envelope"></i>
                <h4>Sign Up</h4>
                <p>Join with your @chitkara.edu.in email. Verified in under 2 minutes.</p>
              </div>
              <div className="step-card">
                <div className="step-num">02</div>
                <i className="fa-solid fa-route"></i>
                <h4>Post or Find</h4>
                <p>
                  Set your daily route on Offer Ride, or find someone already driving it on Find
                  Ride.
                </p>
              </div>
              <div className="step-card">
                <div className="step-num">03</div>
                <i className="fa-solid fa-car"></i>
                <h4>Ride &amp; Split</h4>
                <p>Book a verified seat and split the fare directly with your driver.</p>
              </div>
            </div>
            <div className="hiw-stats">
              <div>
                <b>520+</b>
                <span>Registered Students</span>
              </div>
              <div>
                <b>33+</b>
                <span>Campus Routes Posted</span>
              </div>
              <div>
                <b>₹2,400</b>
                <span>Fares Split Across Campus</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AboutSection />
      <ReviewsMarquee />
      <FaqSection />

      <section className="cta-banner-section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-eyebrow">Get Started</div>
            <h2>Your Next Ride Leaves Soon.</h2>
            <p>
              Create your account with your Chitkara University email and start splitting fares on
              your daily NH-64 commute today.
            </p>
            <button
              type="button"
              className="cta-get-started-btn"
              onClick={() => (user ? navigate('/dashboard') : openModal('signup'))}
            >
              Get Started <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
