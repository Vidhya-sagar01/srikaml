import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  ArrowRight,
  Leaf,
  ShieldCheck,
  Handshake,
  Star,
  CheckCircle2,
  Award,
  Factory,
  FlaskConical,
  Heart,
  Megaphone,
  Home,
  Info,
  LayoutGrid,
  BookOpen,
  X
} from 'lucide-react';
import { API_BASE, PRODUCTS, RECIPES } from './data/siteData';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import QualityPage from './pages/QualityPage';
import RecipesPage from './pages/RecipesPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

function ShriKamalLogo({ size = 'md' }) {
  const isLg = size === 'lg';
  return (
    <img
      src="/images/shrikamal-logo.png"
      alt="Shri Kamal Food Products Logo"
      style={{ width: isLg ? '220px' : '130px', height: 'auto', display: 'block', objectFit: 'contain' }}
    />
  );
}

function HomePage({ onSelectProduct, onOpenDistributor }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(null);
  const [slides, setSlides] = useState([
    {
      id: 1,
      title: 'Pure Taste.',
      highlight: 'Trusted Quality.',
      subtitle: 'High quality food products for a healthier and happier life.',
      image: '/images/hero-banner.jpg'
    }
  ]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/slides`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setSlides(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[currentSlide] || slides[0];

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterStatus('Subscribing...');
    try {
      const res = await fetch(`${API_BASE}/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      const data = await res.json();
      if (res.ok) {
        setNewsletterStatus(data.message);
        setNewsletterEmail('');
      } else {
        setNewsletterStatus(data.error || 'Invalid email');
      }
    } catch {
      setNewsletterStatus('Server unavailable.');
    }
  };

  return (
    <>
      <section className="hero-section" style={{ backgroundImage: `url("${activeSlide.image}")`, transition: 'background-image 0.5s ease-in-out' }}>
        <div className="hero-overlay" />
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
          aria-label="Previous Slide"
          style={{ position: 'absolute', left: '16px', top: '45%', zIndex: 4, background: 'rgba(165,15,21,0.75)', color: '#fff', border: 'none', borderRadius: '50%', width: '38px', height: '38px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
          aria-label="Next Slide"
          style={{ position: 'absolute', right: '16px', top: '45%', zIndex: 4, background: 'rgba(165,15,21,0.75)', color: '#fff', border: 'none', borderRadius: '50%', width: '38px', height: '38px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <ChevronRight size={20} />
        </button>
        <div className="container hero-content">
          <div className="hero-left">
            <h2 className="hero-title">
              <span className="maroon">{activeSlide.title}</span>
              <span className="green">{activeSlide.highlight}</span>
            </h2>
            <p className="hero-subtitle">{activeSlide.subtitle}</p>
            <Link to="/products" className="btn-maroon">
              Explore Our Products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-right-badge">
            <ShriKamalLogo size="lg" />
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: '58px', left: '50%', transform: 'translateX(-50%)', zIndex: 4, display: 'flex', gap: '8px' }}>
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              style={{
                width: idx === currentSlide ? '24px' : '10px',
                height: '10px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                background: idx === currentSlide ? '#A50F15' : 'rgba(255,255,255,0.8)',
                transition: 'all 0.25s'
              }}
            />
          ))}
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1440 70" preserveAspectRatio="none" style={{ width: '100%', height: '52px', display: 'block' }}>
            <path d="M0,25 C360,75 1080,-15 1440,35 L1440,70 L0,70 Z" fill="#A50F15" />
            <path d="M0,38 C360,82 1080,-2 1440,46 L1440,70 L0,70 Z" fill="#F5A623" />
            <path d="M0,48 C360,88 1080,8 1440,54 L1440,70 L0,70 Z" fill="#FDF8EE" />
          </svg>
        </div>
      </section>

      <section className="about-section">
        <div className="container about-grid">
          <div className="factory-card">
            <img src="/images/factory.jpg" alt="Shri Kamal Food Products Manufacturing Facility" />
          </div>
          <div className="about-text">
            <div className="section-kicker">About Our Company</div>
            <h2>Shri Kamal Food Products Pvt. Ltd.</h2>
            <p>
              We are committed to bring the best quality food products made with care, using pure
              ingredients, and modern technology. Our products are trusted by families across India
              for their purity, taste and nutrition.
            </p>
            <Link to="/about" className="btn-maroon">
              Know More <ArrowRight size={15} />
            </Link>
          </div>
          <div className="pillars-grid">
            <div className="pillar-item"><div className="pillar-icon"><Leaf size={20} /></div><span>Pure Ingredients</span></div>
            <div className="pillar-item"><div className="pillar-icon"><ShieldCheck size={20} /></div><span>Superior Quality</span></div>
            <div className="pillar-item"><div className="pillar-icon"><Handshake size={20} /></div><span>Customer Trust</span></div>
            <div className="pillar-item"><div className="pillar-icon"><Star size={20} /></div><span>Rich Heritage</span></div>
          </div>
        </div>
      </section>

      <section className="products-section">
        <div className="container">
          <div className="section-heading"><h2>Our Product Range</h2></div>
          <div className="products-grid">
            {PRODUCTS.map((product) => (
              <div className="product-card" key={product.name}>
                <div className="product-img-wrap"><img src={product.image} alt={product.name} /></div>
                <div className="product-band">{product.name}</div>
                <div className="product-meta">
                  <p>{product.tagline}</p>
                  <button className="view-details-link" onClick={() => onSelectProduct(product)}>
                    View Details <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="why-section">
        <div className="container why-grid">
          <div className="why-left">
            <h2>Why Choose Shri Kamal?</h2>
            <ul className="why-list">
              <li><CheckCircle2 size={18} color="#2E7D32" /> Premium Quality Products</li>
              <li><CheckCircle2 size={18} color="#2E7D32" /> Advanced Processing</li>
              <li><CheckCircle2 size={18} color="#2E7D32" /> Strict Quality Control</li>
              <li><CheckCircle2 size={18} color="#2E7D32" /> 100% Customer Satisfaction</li>
            </ul>
          </div>
          <div className="why-badges">
            <div className="why-badge-card"><div className="why-badge-icon" style={{ background: '#FFF3E0', color: '#E65100' }}><Award size={22} /></div><span>FSSAI Compliant</span></div>
            <div className="why-badge-card"><div className="why-badge-icon" style={{ background: '#FBE9E7', color: '#C62828' }}><Factory size={22} /></div><span>Modern Manufacturing Unit</span></div>
            <div className="why-badge-card"><div className="why-badge-icon" style={{ background: '#FFF8E1', color: '#F57F17' }}><FlaskConical size={22} /></div><span>Quality Testing</span></div>
            <div className="why-badge-card"><div className="why-badge-icon" style={{ background: '#E8F5E9', color: '#2E7D32' }}><Heart size={22} /></div><span>Healthy Choice</span></div>
          </div>
          <div className="why-photo"><img src="/images/processing.jpg" alt="Modern Hygienic Processing Unit" /></div>
        </div>
      </section>

      <section className="three-col-section">
        <div className="container three-col-grid">
          <div className="feature-card">
            <div>
              <h3>Our Manufacturing &amp; Quality</h3>
              <p>State-of-the-art infrastructure and stringent quality checks to ensure the highest standards.</p>
              <Link to="/quality" className="btn-maroon" style={{ padding: '8px 16px', fontSize: '13px' }}>
                Our Process <ArrowRight size={14} />
              </Link>
            </div>
            <img src="/images/quality-check.jpg" alt="Quality Check" className="feature-card-img" />
          </div>
          <div className="feature-card">
            <div>
              <h3>Our Distribution Network</h3>
              <p>Available across India through our strong distribution network.</p>
              <button className="btn-maroon" style={{ padding: '8px 16px', fontSize: '13px' }} onClick={onOpenDistributor}>
                Find Our Network <ArrowRight size={14} />
              </button>
            </div>
            <figure className="distribution-map">
              <img src="/images/india-distribution-map.svg" alt="Map of India with Lucknow marked" width="160" height="170" loading="lazy" />
              <figcaption>
                <span>Lucknow HQ</span>
                <a href="https://yashveeeeeeer.github.io/india-geodata/#india-country-boundary">Map data © DataMeet</a>
              </figcaption>
            </figure>
          </div>
          <div className="feature-card distributor-card">
            <div>
              <h3>Become a Distributor</h3>
              <p>Join our growing network and grow together.</p>
              <button className="btn-enquiry" onClick={onOpenDistributor}>Register Now <ArrowRight size={14} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="bottom-row-section">
        <div className="container bottom-row-grid">
          <div className="recipes-card">
            <div>
              <h3 style={{ fontFamily: 'Merriweather, serif', fontSize: '18px', color: '#A50F15', marginBottom: '6px' }}>Delicious Recipes</h3>
              <p style={{ fontSize: '12.5px', color: '#5C4D46', marginBottom: '14px' }}>Tasty recipes with Shri Kamal products.</p>
              <Link to="/recipes" className="btn-maroon" style={{ padding: '8px 16px', fontSize: '13px' }}>
                View Recipes <ArrowRight size={14} />
              </Link>
            </div>
            <div className="recipes-thumbs">
              {RECIPES.map((r) => (
                <div className="recipe-thumb" key={r.name}>
                  <img src={r.image} alt={r.name} />
                  <span>{r.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="updates-card">
            <div className="card-title-icon"><Megaphone size={20} color="#F5A623" /><h3>Latest Updates</h3></div>
            <div className="update-item">
              <div className="date-box"><strong>28</strong><span>Nov</span></div>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '6px' }}>Shri Kamal launches new premium Besan range.</p>
                <Link to="/products" className="view-details-link">Read More <ArrowRight size={13} /></Link>
              </div>
            </div>
          </div>
          <div className="newsletter-card">
            <div className="card-title-icon"><Mail size={20} color="#F5A623" /><h3>Stay Connected</h3></div>
            <p style={{ fontSize: '12.5px', color: '#5C4D46' }}>Get the latest updates and offers.</p>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input type="email" placeholder="Your Email Address" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} required />
              <button type="submit" className="btn-maroon" style={{ justifyContent: 'center', padding: '8px 14px', fontSize: '13px' }}>
                Subscribe <ArrowRight size={14} />
              </button>
              {newsletterStatus && <small style={{ color: '#1E5F20', fontWeight: 600 }}>{newsletterStatus}</small>}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [distributorOpen, setDistributorOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', phone: '', email: '', product: 'Besan', message: '' });
  const [enquiryStatus, setEnquiryStatus] = useState(null);
  const [distForm, setDistForm] = useState({ businessName: '', contactPerson: '', phone: '', email: '', city: '', state: '' });
  const [distStatus, setDistStatus] = useState(null);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryStatus('Sending...');
    try {
      const res = await fetch(`${API_BASE}/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiryForm)
      });
      const data = await res.json();
      if (res.ok) {
        setEnquiryStatus(data.message);
        setEnquiryForm({ name: '', phone: '', email: '', product: 'Besan', message: '' });
      } else {
        setEnquiryStatus(data.error || 'Failed to submit.');
      }
    } catch {
      setEnquiryStatus('Could not connect to server.');
    }
  };

  const handleDistSubmit = async (e) => {
    e.preventDefault();
    setDistStatus('Submitting...');
    try {
      const res = await fetch(`${API_BASE}/distributor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(distForm)
      });
      const data = await res.json();
      if (res.ok) {
        setDistStatus(data.message);
        setDistForm({ businessName: '', contactPerson: '', phone: '', email: '', city: '', state: '' });
      } else {
        setDistStatus(data.error || 'Failed to submit.');
      }
    } catch {
      setDistStatus('Could not connect to server.');
    }
  };

  return (
    <>
      {!isAdminRoute && (
        <>
          <div className="top-bar">
            <div className="container top-bar-inner">
              <div className="top-bar-left">
                <a href="tel:+915221234567" className="top-bar-item"><Phone size={13} /> +91-522-1234567</a>
                <a href="mailto:info@shrikamalfoods.in" className="top-bar-item"><Mail size={13} /> info@shrikamalfoods.in</a>
                <span className="top-bar-item"><MapPin size={13} /> Lucknow, Uttar Pradesh</span>
              </div>
              <div className="top-bar-right">
                <a href="#facebook" className="social-circle" aria-label="Facebook">f</a>
                <a href="#youtube" className="social-circle" aria-label="YouTube">▶</a>
                <a href="#instagram" className="social-circle" aria-label="Instagram">ig</a>
                <a href="#linkedin" className="social-circle" aria-label="LinkedIn">in</a>
              </div>
            </div>
          </div>

          <header className="main-header">
            <div className="header-inner">
              <Link to="/" className="brand-wrap">
                <ShriKamalLogo size="md" />
                <div className="brand-text">
                  <h1>Shri Kamal Food Products Pvt. Ltd.</h1>
                  <p>Pure Taste... Trusted Quality...</p>
                </div>
              </Link>

              <nav className="nav-links">
                <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Home</NavLink>
                <NavLink to="/about" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>About&nbsp;Us <ChevronDown size={14} /></NavLink>
                <NavLink to="/products" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Products <ChevronDown size={14} /></NavLink>
                <NavLink to="/quality" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Quality <ChevronDown size={14} /></NavLink>
                <NavLink to="/recipes" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Recipes <ChevronDown size={14} /></NavLink>
                <NavLink to="/contact" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Contact</NavLink>
              </nav>

              <button className="btn-enquiry" onClick={() => { setEnquiryStatus(null); setEnquiryOpen(true); }}>
                Enquiry Now <ArrowRight size={15} />
              </button>
            </div>
          </header>
        </>
      )}

      <Routes>
        <Route path="/" element={<HomePage onSelectProduct={setSelectedProduct} onOpenDistributor={() => { setDistStatus(null); setDistributorOpen(true); }} />} />
        <Route path="/about" element={<AboutPage onOpenEnquiry={() => { setEnquiryStatus(null); setEnquiryOpen(true); }} />} />
        <Route path="/products" element={<ProductsPage onSelectProduct={setSelectedProduct} onOpenEnquiry={() => { setEnquiryStatus(null); setEnquiryOpen(true); }} />} />
        <Route path="/quality" element={<QualityPage />} />
        <Route path="/recipes" element={<RecipesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>

      {!isAdminRoute && (
        <footer className="main-footer">
          <div className="container footer-grid">
            <div>
              <ShriKamalLogo size="lg" />
              <p style={{ fontSize: '12px', fontStyle: 'italic', color: '#FFE082', marginTop: '8px' }}>Pure Taste... Trusted Quality...</p>
            </div>
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/"><Home size={13} /> Home</Link></li>
                <li><Link to="/about"><Info size={13} /> About Us</Link></li>
                <li><Link to="/products"><LayoutGrid size={13} /> Products</Link></li>
                <li><Link to="/quality"><ShieldCheck size={13} /> Quality</Link></li>
                <li><Link to="/recipes"><BookOpen size={13} /> Recipes</Link></li>
                <li><Link to="/contact"><Mail size={13} /> Contact</Link></li>
                <li><Link to="/admin"><Lock size={13} /> Admin Login</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contact Us</h4>
              <div className="footer-contact-item"><Phone size={15} color="#F5A623" /><span>+91-522-1234567</span></div>
              <div className="footer-contact-item"><Mail size={15} color="#F5A623" /><span>info@shrikamalfoods.in</span></div>
              <div className="footer-contact-item"><MapPin size={15} color="#F5A623" /><span>Lucknow, Uttar Pradesh</span></div>
              <button className="btn-enquiry" style={{ marginTop: '8px', padding: '7px 14px', fontSize: '12.5px' }} onClick={() => { setEnquiryStatus(null); setEnquiryOpen(true); }}>
                Get Directions <ArrowRight size={13} />
              </button>
            </div>
            <div className="footer-col">
              <h4>Follow Us</h4>
              <div style={{ display: 'flex', gap: '10px' }}>
                <a href="#facebook" className="social-circle" style={{ width: '32px', height: '32px' }}>f</a>
                <a href="#youtube" className="social-circle" style={{ width: '32px', height: '32px' }}>▶</a>
                <a href="#instagram" className="social-circle" style={{ width: '32px', height: '32px' }}>ig</a>
                <a href="#linkedin" className="social-circle" style={{ width: '32px', height: '32px' }}>in</a>
              </div>
            </div>
            <div className="footer-col" style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ border: '1px solid rgba(255,255,255,0.35)', padding: '6px 14px', borderRadius: '6px', fontWeight: 700, fontSize: '16px', letterSpacing: '1px' }}>fssai</div>
              <div style={{ border: '1px solid rgba(255,255,255,0.35)', padding: '5px 10px', borderRadius: '6px', fontWeight: 700, fontSize: '11px' }}>MAKE IN INDIA</div>
            </div>
          </div>
          <div className="footer-bottom">© 2026 Shri Kamal Food Products Pvt. Ltd. All Rights Reserved. | Designed with ♥ in India</div>
        </footer>
      )}

      {enquiryOpen && (
        <div className="modal-backdrop" onClick={() => setEnquiryOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setEnquiryOpen(false)}><X size={16} /></button>
            <h3 style={{ fontFamily: 'Merriweather, serif', color: '#A50F15', marginBottom: '14px' }}>Send an Enquiry</h3>
            <form onSubmit={handleEnquirySubmit}>
              <div className="form-group"><label>Your Name *</label><input type="text" required value={enquiryForm.name} onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })} /></div>
              <div className="form-group"><label>Phone Number *</label><input type="tel" required value={enquiryForm.phone} onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })} /></div>
              <div className="form-group">
                <label>Product</label>
                <select value={enquiryForm.product} onChange={(e) => setEnquiryForm({ ...enquiryForm, product: e.target.value })}>
                  {PRODUCTS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Message</label><textarea rows="3" value={enquiryForm.message} onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })} /></div>
              <button type="submit" className="btn-maroon" style={{ width: '100%', justifyContent: 'center' }}>Submit Enquiry <ArrowRight size={15} /></button>
              {enquiryStatus && <p style={{ marginTop: '10px', fontSize: '13px', color: '#1E5F20', fontWeight: 600 }}>{enquiryStatus}</p>}
            </form>
          </div>
        </div>
      )}

      {distributorOpen && (
        <div className="modal-backdrop" onClick={() => setDistributorOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setDistributorOpen(false)}><X size={16} /></button>
            <h3 style={{ fontFamily: 'Merriweather, serif', color: '#A50F15', marginBottom: '14px' }}>Become a Distributor</h3>
            <form onSubmit={handleDistSubmit}>
              <div className="form-group"><label>Business / Firm Name *</label><input type="text" required value={distForm.businessName} onChange={(e) => setDistForm({ ...distForm, businessName: e.target.value })} /></div>
              <div className="form-group"><label>Contact Person *</label><input type="text" required value={distForm.contactPerson} onChange={(e) => setDistForm({ ...distForm, contactPerson: e.target.value })} /></div>
              <div className="form-group"><label>Phone Number *</label><input type="tel" required value={distForm.phone} onChange={(e) => setDistForm({ ...distForm, phone: e.target.value })} /></div>
              <div className="form-group"><label>City &amp; State</label><input type="text" placeholder="e.g. Lucknow, Uttar Pradesh" value={distForm.city} onChange={(e) => setDistForm({ ...distForm, city: e.target.value })} /></div>
              <button type="submit" className="btn-maroon" style={{ width: '100%', justifyContent: 'center' }}>Register Now <ArrowRight size={15} /></button>
              {distStatus && <p style={{ marginTop: '10px', fontSize: '13px', color: '#1E5F20', fontWeight: 600 }}>{distStatus}</p>}
            </form>
          </div>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}><X size={16} /></button>
            <img src={selectedProduct.image} alt={selectedProduct.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '14px' }} />
            <h3 style={{ fontFamily: 'Merriweather, serif', color: '#A50F15', marginBottom: '4px' }}>Shri Kamal {selectedProduct.name}</h3>
            <p style={{ fontSize: '12px', color: '#1E5F20', fontWeight: 600, marginBottom: '10px' }}>{selectedProduct.tagline}</p>
            <p style={{ fontSize: '13.5px', color: '#5C4D46', marginBottom: '16px' }}>{selectedProduct.desc}</p>
            <button
              className="btn-maroon"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                setEnquiryForm({ ...enquiryForm, product: selectedProduct.name });
                setSelectedProduct(null);
                setEnquiryStatus(null);
                setEnquiryOpen(true);
              }}
            >
              Enquire for {selectedProduct.name} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
