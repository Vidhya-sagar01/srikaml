import React from 'react';
import { Leaf, ShieldCheck, Handshake, Star, ArrowRight } from 'lucide-react';

export default function AboutPage({ onOpenEnquiry }) {
  return (
    <div style={{ background: 'var(--cream-bg)', minHeight: '70vh' }}>
      <section className="about-section">
        <div className="container about-grid">
          <div className="factory-card">
            <img src="/images/factory.jpg" alt="Shri Kamal Food Products Manufacturing Facility" />
          </div>

          <div className="about-text">
            <div className="section-kicker">Our Story</div>
            <h1 className="about-heading">Shri Kamal Food Products Pvt. Ltd.</h1>
            <p>
              Headquartered in Lucknow, Uttar Pradesh, Shri Kamal Food Products Pvt. Ltd. is committed to
              bringing the finest quality food staples made with care, using pure ingredients and modern
              technology. Our products are trusted by families across India for their purity, taste, and nutrition.
            </p>
            <p>
              From stone-ground Besan and chakki-fresh Atta to Sortex-cleaned Pulses, Sooji, and Poha,
              every pack undergoes strict quality checks before reaching your kitchen.
            </p>
            <button className="btn-maroon" onClick={onOpenEnquiry}>
              Connect With Us <ArrowRight size={15} />
            </button>
          </div>

          <div className="pillars-grid">
            <div className="pillar-item">
              <div className="pillar-icon"><Leaf size={20} /></div>
              <span>Pure Ingredients</span>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon"><ShieldCheck size={20} /></div>
              <span>Superior Quality</span>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon"><Handshake size={20} /></div>
              <span>Customer Trust</span>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon"><Star size={20} /></div>
              <span>Rich Heritage</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
