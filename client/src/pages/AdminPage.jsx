import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Save,
  LogOut,
  CheckCircle2,
  LayoutDashboard,
  Globe,
  Package,
  Users,
  FlaskConical,
  BookOpen,
  MessageSquare,
  Settings,
  Search,
  Bell,
  Plus,
  ExternalLink
} from 'lucide-react';
import { API_BASE } from '../data/siteData';
import AdminSettings from './AdminSettings';
import AddBannerForm from './AddBannerForm';

const ENQUIRIES_DATA = [
  { firm: 'Maa Katyayni Traders', city: 'Lucknow', product: 'Premium Maida', qty: '24 MT', status: 'New', color: '#C62828', bg: '#FFEBEE' },
  { firm: 'Srikamal Flour Mill (Partner)', city: 'Delhi', product: 'Choker (Bran)', qty: '45 MT', status: 'Contacted', color: '#B7791F', bg: '#FEFCBF' },
  { firm: 'Aura Food Distributors', city: 'Noida', product: 'Chakki Atta', qty: '18 MT', status: 'Quoted', color: '#0987A0', bg: '#E6FFFA' },
  { firm: "Nand's Family Ventures", city: 'Gorakhpur', product: 'Sooji', qty: '12 MT', status: 'New', color: '#C62828', bg: '#FFEBEE' }
];

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('sk_admin_token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [slides, setSlides] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [slideError, setSlideError] = useState('');
  const [addingBanner, setAddingBanner] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/slides`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSlides((current) => [
            ...data.filter((slide) => !current.some(({ id }) => id === slide.id)),
            ...current
          ].sort((a, b) => a.id - b.id));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setProfileError('');
    fetch(`${API_BASE}/admin/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem('sk_admin_token');
          setToken('');
          return;
        }
        if (!res.ok) throw new Error('Could not load settings.');
        setProfile(await res.json());
      })
      .catch(() => {
        if (!controller.signal.aborted) setProfileError('Could not load settings. Refresh to try again.');
      });
    return () => controller.abort();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('sk_admin_token', data.token);
        setToken(data.token);
        setPassword('');
      } else {
        setLoginError(data.error || 'Login failed');
      }
    } catch {
      setLoginError('Server not reachable');
    }
  };

  const clearSession = () => {
    localStorage.removeItem('sk_admin_token');
    setToken('');
    setProfile(null);
    setAddingBanner(false);
  };

  const handleLogout = () => {
    fetch(`${API_BASE}/admin/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
    clearSession();
  };

  const handleSlideChange = (id, field, value) => {
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleSaveSlide = async (slide) => {
    setSavingId(slide.id);
    setSavedMsg('');
    setSlideError('');
    try {
      const res = await fetch(`${API_BASE}/slides/${slide.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(slide)
      });
      if (res.ok) {
        setSavedMsg(`Slide #${slide.id} updated successfully!`);
      } else if (res.status === 401) {
        clearSession();
      } else {
        const data = await res.json();
        setSlideError(data.error || 'Could not save the banner.');
      }
    } catch {
      setSlideError('Could not save the banner.');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddBanner = async (banner) => {
    const res = await fetch(`${API_BASE}/slides`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(banner)
    });
    if (res.status === 401) {
      clearSession();
      return;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not add the banner.');
    setSlides((current) => [...current, data.slide].sort((a, b) => a.id - b.id));
    setAddingBanner(false);
    setSavedMsg('Banner added successfully!');
  };

  if (!token) {
    return (
      <div style={{ background: '#3A0709', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '34px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px', color: '#A50F15' }}>
            <Lock size={22} />
            <h2 style={{ fontFamily: 'Merriweather, serif', fontSize: '22px' }}>Shri Kamal Admin</h2>
          </div>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="admin-login">Username or email</label>
              <input id="admin-login" type="text" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />
            </div>
            <div className="form-group">
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {loginError && <p style={{ color: '#C62828', fontSize: '13px', marginBottom: '10px' }}>{loginError}</p>}
            <button type="submit" className="btn-maroon" style={{ width: '100%', justifyContent: 'center' }}>
              Login to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'banners', label: 'Website & Banners', icon: Globe },
    { id: 'reviews', label: 'Customer Contact', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];
  const activeLabel = navItems.find((item) => item.id === activeTab).label;
  const initials = profile?.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'A';

  const filteredEnquiries = ENQUIRIES_DATA.filter(
    (e) =>
      e.firm.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.product.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#FDF8EE' }}>
      {/* Deep Maroon Sidebar */}
      <aside style={{ width: '245px', background: '#4A080B', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div style={{ padding: 0, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <img src="/images/shrikamal-logo.png" alt="Shri Kamal Food Products" style={{ width: '100%', height: 'auto', display: 'block', transform: 'scale(1.35)' }} />
          </div>

          <nav style={{ padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 400,
                    background: isActive ? '#A50F15' : 'transparent',
                    color: isActive ? '#fff' : '#EBD9BE',
                    borderLeft: isActive ? '3px solid #F5A623' : '3px solid transparent'
                  }}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ padding: '14px 12px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFE082', textDecoration: 'none', fontSize: '12.5px', padding: '6px 10px' }}>
            <ExternalLink size={15} /> View Live Website
          </Link>
          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '12.5px' }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Header */}
        <header style={{ background: '#fff', padding: '12px 26px', borderBottom: '1px solid #EBD9BE', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontFamily: 'Merriweather, serif', fontSize: '20px', color: '#2C1D18' }}>
              {activeTab === 'banners' ? `Website & Banners (${slides.length} ${slides.length === 1 ? 'Slide' : 'Slides'})` : activeLabel}
            </h1>
            <div style={{ fontSize: '12px', color: '#7A6860' }}>Home / {activeLabel}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} color="#7A6860" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search transactions, enquiries, or products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '7px 12px 7px 32px', border: '1px solid #EBD9BE', borderRadius: '6px', fontSize: '12.5px', width: '260px', outline: 'none' }}
              />
            </div>
            <Bell size={18} color="#5C4D46" style={{ cursor: 'pointer' }} />
            <button type="button" aria-label="Settings" onClick={() => setActiveTab('settings')} style={{ border: 0, background: 'transparent', color: '#5C4D46', cursor: 'pointer', display: 'flex' }}>
              <Settings size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderLeft: '1px solid #EBD9BE', paddingLeft: '14px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#A50F15', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px' }}>
                {profile?.image ? <img src={profile.image} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : initials}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#2C1D18' }}>{profile?.name || 'Admin'}</div>
                <div style={{ fontSize: '11px', color: '#7A6860' }}>Admin</div>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <main style={{ padding: '22px 26px', flex: 1 }}>
          {activeTab === 'settings' ? (
            profile ? <AdminSettings profile={profile} token={token} onSaved={setProfile} onUnauthorized={clearSession} />
              : <p role="status">{profileError || 'Loading settings…'}</p>
          ) : activeTab === 'banners' ? (
            <div>
              {!addingBanner && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '18px' }}>
                  <button type="button" className="btn-maroon" onClick={() => {
                    setSavedMsg('');
                    setSlideError('');
                    setAddingBanner(true);
                  }}><Plus size={16} /> Add Banner</button>
                </div>
              )}
              {addingBanner && <AddBannerForm onSave={handleAddBanner} onCancel={() => setAddingBanner(false)} />}
              {slideError && <p role="alert" style={{ color: '#A50F15', marginBottom: '12px' }}>{slideError}</p>}
              {savedMsg && (
                <div role="status" style={{ background: '#E8F5E9', color: '#1E5F20', padding: '10px 16px', borderRadius: '8px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13.5px' }}>
                  <CheckCircle2 size={18} /> {savedMsg}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '18px' }}>
                {slides.map((slide) => (
                  <div key={slide.id} style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', overflow: 'hidden' }}>
                    <img src={slide.image} alt={slide.title} style={{ width: '100%', height: '145px', objectFit: 'cover' }} />
                    <div style={{ padding: '16px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#A50F15', marginBottom: '8px' }}>SLIDE #{slide.id}</div>
                      <div className="form-group">
                        <label htmlFor={`slide-image-${slide.id}`}>Image URL</label>
                        <input id={`slide-image-${slide.id}`} type="text" value={slide.image.startsWith('data:') ? '' : slide.image} placeholder={slide.image.startsWith('data:') ? 'Uploaded image' : undefined} onChange={(e) => handleSlideChange(slide.id, 'image', e.target.value)} />
                      </div>
                      <div className="form-group"><label>Title (Maroon)</label><input type="text" value={slide.title} onChange={(e) => handleSlideChange(slide.id, 'title', e.target.value)} /></div>
                      <div className="form-group"><label>Highlight (Green)</label><input type="text" value={slide.highlight} onChange={(e) => handleSlideChange(slide.id, 'highlight', e.target.value)} /></div>
                      <div className="form-group"><label>Subtitle</label><input type="text" value={slide.subtitle} onChange={(e) => handleSlideChange(slide.id, 'subtitle', e.target.value)} /></div>
                      <button className="btn-maroon" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleSaveSlide(slide)} disabled={savingId === slide.id}>
                        <Save size={15} /> {savingId === slide.id ? 'Saving...' : 'Save Slide'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* 4 KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <div style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '16px' }}>
                  <div style={{ fontSize: '12.5px', color: '#5C4D46', marginBottom: '6px' }}>Total Dealer Enquiries</div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#2C1D18' }}>1,482</div>
                  <span style={{ display: 'inline-block', marginTop: '4px', fontSize: '11px', background: '#E8F5E9', color: '#1E5F20', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>+12% this week</span>
                </div>
                <div style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '16px' }}>
                  <div style={{ fontSize: '12.5px', color: '#5C4D46', marginBottom: '6px' }}>Active Products</div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#2C1D18' }}>48 Varieties</div>
                  <div style={{ fontSize: '11.5px', color: '#7A6860', marginTop: '4px' }}>(Atta, Maida, Sooji, Bran)</div>
                </div>
                <div style={{ background: '#FFFBEB', border: '1.5px solid #F5A623', borderRadius: '10px', padding: '16px' }}>
                  <div style={{ fontSize: '12.5px', color: '#5C4D46', marginBottom: '6px' }}>Pending Bulk Orders</div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#2C1D18' }}>34 Orders</div>
                  <div style={{ fontSize: '11.5px', color: '#7A6860', marginTop: '4px' }}>(metric tons)</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '16px' }}>
                  <div style={{ fontSize: '12.5px', color: '#5C4D46', marginBottom: '6px' }}>Monthly Website Visitors</div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#2C1D18' }}>84,320</div>
                  <div style={{ fontSize: '11.5px', color: '#1E5F20', fontWeight: 600, marginTop: '4px' }}>+8.4% growth</div>
                </div>
              </div>

              {/* Monthly Enquiries Chart */}
              <div style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '18px 20px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#2C1D18' }}>Monthly Enquiries &amp; Product Demand (2026)</h3>
                  <div style={{ display: 'flex', gap: '14px', fontSize: '12px', color: '#5C4D46' }}>
                    <span>● <strong style={{ color: '#A50F15' }}>Atta</strong></span>
                    <span>● <strong style={{ color: '#E5A93B' }}>Maida</strong></span>
                    <span>● <strong style={{ color: '#6E2B1A' }}>Sooji</strong></span>
                  </div>
                </div>
                <svg viewBox="0 0 700 160" style={{ width: '100%', height: '150px' }}>
                  {[30, 65, 100, 135].map((y) => (
                    <line key={y} x1="20" y1={y} x2="680" y2={y} stroke="#F2E6CF" strokeWidth="1" />
                  ))}
                  {[
                    { m: 'Jul', a: 35, b: 22, c: 24, x: 70 },
                    { m: 'Aug', a: 62, b: 44, c: 54, x: 180 },
                    { m: 'Sep', a: 60, b: 36, c: 32, x: 290 },
                    { m: 'Oct', a: 105, b: 78, c: 64, x: 400 },
                    { m: 'Nov', a: 112, b: 52, c: 78, x: 510 },
                    { m: 'Dec', a: 108, b: 68, c: 48, x: 620 }
                  ].map((d) => (
                    <g key={d.m}>
                      <rect x={d.x - 18} y={135 - d.a} width="12" height={d.a} rx="2" fill="#A50F15" />
                      <rect x={d.x - 3} y={135 - d.b} width="12" height={d.b} rx="2" fill="#E5A93B" />
                      <rect x={d.x + 12} y={135 - d.c} width="12" height={d.c} rx="2" fill="#6E2B1A" />
                      <text x={d.x + 2} y="152" textAnchor="middle" fontSize="11" fill="#5C4D46">{d.m}</text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Recent Dealer & Bulk Enquiries Table */}
              <div style={{ background: '#fff', border: '1px solid #EBD9BE', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#2C1D18' }}>Recent Dealer &amp; Bulk Enquiries</h3>
                  <button className="btn-maroon" style={{ padding: '7px 14px', fontSize: '12.5px' }} onClick={() => setActiveTab('banners')}>
                    <Plus size={14} /> Manage Hero Banners
                  </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1.5px solid #EBD9BE', textAlign: 'left', color: '#5C4D46' }}>
                        <th style={{ padding: '10px 8px' }}>Firm Name</th>
                        <th style={{ padding: '10px 8px' }}>City</th>
                        <th style={{ padding: '10px 8px' }}>Product</th>
                        <th style={{ padding: '10px 8px' }}>Quantity (MT)</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnquiries.map((row) => (
                        <tr key={row.firm} style={{ borderBottom: '1px solid #F5EFE2' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{row.firm}</td>
                          <td style={{ padding: '10px 8px' }}>{row.city}</td>
                          <td style={{ padding: '10px 8px' }}>{row.product}</td>
                          <td style={{ padding: '10px 8px' }}>{row.qty}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span style={{ background: row.bg, color: row.color, padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 600 }}>
                              {row.status}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', color: '#A50F15', fontWeight: 500 }}>View | Contact | More</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
