import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Handshake, Headset, Leaf, Mail, MapPin, MessageSquare, Phone, Send, ShieldCheck, UserRound } from 'lucide-react';
import { API_BASE, PRODUCTS } from '../data/siteData';
import './ContactPage.css';

const initialForm = { name: '', phone: '', email: '', product: 'Besan', message: '' };

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_BASE}/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ message: data.message, success: true });
        setForm(initialForm);
      } else {
        setStatus({ message: data.error || 'Failed to submit.' });
      }
    } catch {
      setStatus({ message: 'Could not connect to server.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="contact-page">
      <section className="contact-hero" aria-labelledby="contact-title">
        <div className="contact-hero-inner">
          <div className="contact-hero-copy">
            <h1 id="contact-title">Tradition of Taste,<br /><span>Commitment to Quality</span></h1>
            <p>Bringing you the finest food products<br /> with purity and trust.</p>
            <Link className="btn-maroon" to="/products">Explore Our Products <ArrowRight size={18} /></Link>
          </div>
          <ul className="contact-values">
            <li><span><Leaf size={24} /></span>Premium<br /> Quality</li>
            <li><span><ShieldCheck size={24} /></span>Hygienic<br /> Production</li>
            <li><span><Handshake size={24} /></span>Customer<br /> First</li>
          </ul>
        </div>
      </section>

      <div className="contact-panels">
        <section className="contact-panel">
          <h2><Headset aria-hidden="true" /> Get in Touch</h2>
          <div className="contact-methods">
            <div>
              <span className="contact-method-icon"><Phone size={18} /></span>
              <a href="tel:+915221234567">+91-522-1234567</a>
              <small>Call Us Anytime</small>
            </div>
            <div>
              <span className="contact-method-icon"><Mail size={18} /></span>
              <a href="mailto:info@shrikamalfoods.in">info@shrikamalfoods.in</a>
              <small>Drop Us an Email</small>
            </div>
            <div>
              <span className="contact-method-icon"><MapPin size={18} /></span>
              <address>Shri Kamal Food Products Pvt. Ltd., Lucknow, Uttar Pradesh</address>
              <small>Our Address</small>
            </div>
          </div>
        </section>

        <section className="contact-panel">
          <h2><Mail aria-hidden="true" /> Send a Message</h2>
          <form className="contact-message" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label className="contact-field">
                <UserRound aria-hidden="true" size={16} />
                <input aria-label="Your name" placeholder="Your Name *" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="contact-field">
                <Phone aria-hidden="true" size={16} />
                <input aria-label="Phone number" placeholder="Phone Number *" type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </label>
            </div>
            <label className="contact-field contact-message-field">
              <MessageSquare aria-hidden="true" size={16} />
              <textarea aria-label="Message" placeholder="Enter your message..." rows="2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <div className="contact-form-actions">
              <label>
                Product
                <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })}>
                  {PRODUCTS.map(({ name }) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <button type="submit" className="btn-maroon" disabled={sending}>
                <Send size={16} /> {sending ? 'Sending…' : 'Send Message'}
              </button>
            </div>
            {status && <p role="status" className={status.success ? 'contact-success' : 'contact-error'}>{status.message}</p>}
          </form>
        </section>
      </div>
    </div>
  );
}
