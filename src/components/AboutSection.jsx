import React from 'react';

/* About CarpoolCampus content shown as a section on the Home page.
   The separate About page (pages/AboutPage.jsx) is unchanged. */
export default function AboutSection() {
  return (
    <section className="home-about" id="about-section">
      <div className="container">
        <div className="cor-head ha-head">
          <span className="badge badge-primary ab-badge">
            <i className="fa-solid fa-shield-heart"></i> Campus Safety First
          </span>
          <h2>Built for Chitkara University Commuters</h2>
          <p>
            CarpoolCampus is a student-founded initiative uniting everyday travelers along
            National Highway 64. Our goal is 100% peer transparency, safer rides, and measurable
            carbon offsets.
          </p>
        </div>

        <div className="ab-grid ha-grid">
          <div className="ab-card">
            <i className="fa-solid fa-envelope-circle-check"></i>
            <h4>Chitkara Email Only</h4>
            <p>
              Zero external commercial drivers. Registration strictly requires a verified
              university mailbox.
            </p>
          </div>
          <div className="ab-card">
            <i className="fa-solid fa-eye-slash"></i>
            <h4>Privacy Phone Shield</h4>
            <p>
              Phone numbers and WhatsApp links remain locked until your seat is mutually
              confirmed.
            </p>
          </div>
          <div className="ab-card">
            <i className="fa-solid fa-star"></i>
            <h4>Ratings &amp; Reviews</h4>
            <p>
              Rate every completed ride so drivers and passengers stay accountable and the
              community stays trusted.
            </p>
          </div>
          <div className="ab-card">
            <i className="fa-solid fa-person-dress"></i>
            <h4>Ladies-Only Filters</h4>
            <p>
              Dedicated female-only commute filtering for enhanced peace of mind during evening
              travels.
            </p>
          </div>
        </div>

        <div className="ab-emerg ha-emerg" id="safety-directory">
          <div className="ab-eyebrow">Emergency Contacts</div>
          <h2>Campus 24x7 Safety Directory</h2>
          <div className="ab-contact-grid">
            <div className="ab-contact">
              <i className="fa-solid fa-shield-halved"></i>
              <h4>Campus Security Control</h4>
              <p>Main Gate Security &amp; Quick Response</p>
              <div className="ab-num">01762-507084</div>
              <span className="ab-pill red">24x7 Active</span>
            </div>
            <div className="ab-contact">
              <i className="fa-solid fa-truck-medical"></i>
              <h4>University Dispensary</h4>
              <p>Campus Ambulance &amp; Medical Room</p>
              <div className="ab-num">01762-507000</div>
              <span className="ab-pill amber">Emergency Room</span>
            </div>
            <div className="ab-contact">
              <i className="fa-solid fa-person-breastfeeding"></i>
              <h4>Women Safety Helpline</h4>
              <p>Punjab Police Special Cell</p>
              <div className="ab-num">1091 / 112</div>
              <span className="ab-pill green">Direct Dial</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
