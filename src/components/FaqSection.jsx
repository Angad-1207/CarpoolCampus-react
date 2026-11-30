import React, { useState } from 'react';
import { FAQS } from '../data/seedData';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq-section" className="section-block">
      <div className="container" style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div className="section-heading-wrap" style={{ marginBottom: '26px' }}>
          <span className="badge badge-primary">Got Questions?</span>
          <h2>Frequently Asked Questions</h2>
        </div>

        <div className="faq-list">
          {FAQS.map((f, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={f.q} className={`faq-item${isOpen ? ' open' : ''}`}>
                <div
                  className="faq-question"
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                >
                  {f.q} <i className="fa-solid fa-chevron-down"></i>
                </div>
                <div className="faq-answer">{f.a}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
