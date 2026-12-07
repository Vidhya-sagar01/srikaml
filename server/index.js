import express from 'express';
import cors from 'cors';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import db, { getAccount, initializeDatabase, transaction } from './database.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use('/api/admin/profile', express.json({ limit: '3mb' }));
app.use('/api/slides', express.json({ limit: '3mb' }));
app.use(express.json());

const ADMIN_USER = 'admin';
const profileFile = new URL('./admin-profile.json', import.meta.url);
const sessions = new Map();
const asyncRoute = (handler) => (req, res, next) => handler(req, res).catch(next);

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

function loadAccount() {
  try {
    return JSON.parse(readFileSync(profileFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return {
      name: 'Vidhya Sagar',
      email: '',
      image: '',
      password: hashPassword(process.env.ADMIN_PASSWORD || 'shrikamal123')
    };
  }
}

function passwordMatches(password, account) {
  if (typeof password !== 'string' || password.length > 128) return false;
  const { salt, hash } = account.password;
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
}

function publicProfile(account) {
  const { name, email, image } = account;
  return { name, email, image };
}

function createSession() {
  const now = Date.now();
  for (const [token, expires] of sessions) {
    if (expires <= now) sessions.delete(token);
  }
  const token = randomBytes(32).toString('hex');
  sessions.set(token, now + 24 * 60 * 60 * 1000);
  return token;
}

function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if ((sessions.get(token) ?? 0) <= Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.adminToken = token;
  next();
}

const defaultSlides = [
  {
    id: 1,
    title: 'Pure Taste.',
    highlight: 'Trusted Quality.',
    subtitle: 'High quality food products for a healthier and happier life.',
    image: '/images/hero-banner.jpg'
  },
  {
    id: 2,
    title: '100% Pure Besan.',
    highlight: 'Authentic Aroma.',
    subtitle: 'Stone-ground Chana Dal Besan for crispier pakoras and soft dhoklas.',
    image: '/images/besan.jpg'
  },
  {
    id: 3,
    title: 'Chakki Fresh Atta.',
    highlight: 'Soft & Healthy.',
    subtitle: 'Rich in natural fiber for soft, fluffy rotis every day.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80'
  },
  {
    id: 4,
    title: 'Nutritious Pulses.',
    highlight: 'Sortex Cleaned.',
    subtitle: 'Unpolished, protein-rich dals for your family’s daily nutrition.',
    image: '/images/pulses.jpg'
  },
  {
    id: 5,
    title: 'Light & Crispy Poha.',
    highlight: 'Healthy Breakfast.',
    subtitle: 'Clean, thick flattened rice that cooks in minutes.',
    image: '/images/poha.jpg'
  },
  {
    id: 6,
    title: 'Modern Processing.',
    highlight: 'FSSAI Certified.',
    subtitle: 'Hygienic automated manufacturing and strict lab quality testing.',
    image: '/images/processing.jpg'
  }
];

app.get('/api/slides', asyncRoute(async (req, res) => {
  const [slides] = await db.execute('SELECT id, title, highlight, subtitle, image FROM hero_slides ORDER BY id');
  res.json(slides);
}));

app.post('/api/admin/login', asyncRoute(async (req, res) => {
  const { username, password } = req.body;
  const login = typeof username === 'string' ? username.trim().toLowerCase() : '';
  const account = await getAccount();
  if ((login === ADMIN_USER || (account.email && login === account.email)) && passwordMatches(password, account)) {
    return res.json({ success: true, token: createSession() });
  }
  return res.status(401).json({ error: 'Invalid login or password' });
}));

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  sessions.delete(req.adminToken);
  res.sendStatus(204);
});

app.get('/api/admin/profile', requireAdmin, asyncRoute(async (req, res) => {
  res.set('Cache-Control', 'no-store').json(publicProfile(await getAccount()));
}));

async function updateAdminProfile(body, connection) {
  const account = await getAccount(connection, true);
  const { currentPassword, newPassword = '', image = account.image, name: inputName = account.name, email: inputEmail = account.email } = body ?? {};
  const name = typeof inputName === 'string' ? inputName.trim() : '';
  const email = typeof inputEmail === 'string' ? inputEmail.trim().toLowerCase() : null;
  if (!name || name.length > 100 || email === null || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { error: 'Enter a valid name and email address.' };
  }
  if (typeof image !== 'string' || (image && (
    image.length > 2_796_240 || !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
  ))) {
    return { error: 'Choose a PNG, JPEG or WebP image up to 2 MB.' };
  }
  if (typeof newPassword !== 'string' || (newPassword && (newPassword.length < 8 || newPassword.length > 128))) {
    return { error: 'Use 8 to 128 characters for the new password.' };
  }
  if ((newPassword || email !== account.email) && !passwordMatches(currentPassword, account)) {
    return { error: 'Enter your current password to change your email or password.' };
  }
  const password = newPassword ? hashPassword(newPassword) : account.password;
  await connection.execute(
    'UPDATE admin_profile SET name = ?, email = ?, image = ?, password_salt = ?, password_hash = ? WHERE id = 1',
    [name, email, image, password.salt, password.hash]
  );
  return { profile: { name, email, image }, passwordChanged: Boolean(newPassword) };
}

app.put('/api/admin/profile', requireAdmin, asyncRoute(async (req, res) => {
  const { error, profile, passwordChanged } = await transaction((connection) => updateAdminProfile(req.body, connection));
  if (error) return res.status(400).json({ error });
  if (passwordChanged) {
    const expires = sessions.get(req.adminToken);
    sessions.clear();
    sessions.set(req.adminToken, expires);
  }
  res.set('Cache-Control', 'no-store').json(profile);
}));

function validBannerImage(image) {
  if (typeof image !== 'string' || image.length > 2_796_240) return false;
  if (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) return true;
  if (image.length > 2048 || /[\s"<>\\]/.test(image)) return false;
  if (/^\/(?!\/).+/.test(image)) return true;
  return /^https?:\/\//i.test(image) && URL.canParse(image);
}

app.post('/api/slides', requireAdmin, asyncRoute(async (req, res) => {
  const { title, highlight = '', subtitle = '', image } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || title.length > 200 ||
      typeof highlight !== 'string' || highlight.length > 200 ||
      typeof subtitle !== 'string' || subtitle.length > 500) {
    return res.status(400).json({ error: 'Enter a title and keep the banner text within the field limits.' });
  }
  if (!validBannerImage(image)) {
    return res.status(400).json({ error: 'Enter a valid image URL or upload a PNG, JPEG or WebP up to 2 MB.' });
  }
  const slide = { title: title.trim(), highlight: highlight.trim(), subtitle: subtitle.trim(), image };
  const [result] = await db.execute(
    'INSERT INTO hero_slides (title, highlight, subtitle, image) VALUES (?, ?, ?, ?)',
    [slide.title, slide.highlight, slide.subtitle, slide.image]
  );
  res.status(201).json({ success: true, slide: { id: result.insertId, ...slide } });
}));

app.put('/api/slides/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0 || id > 4294967295) {
    return res.status(404).json({ error: 'Slide not found' });
  }
  const { title, highlight, subtitle, image } = req.body;
  if (image != null && !validBannerImage(image)) {
    return res.status(400).json({ error: 'Enter a valid banner image.' });
  }
  const slide = await transaction(async (connection) => {
    await connection.execute(
      'UPDATE hero_slides SET title = COALESCE(?, title), highlight = COALESCE(?, highlight), subtitle = COALESCE(?, subtitle), image = COALESCE(?, image) WHERE id = ?',
      [title ?? null, highlight ?? null, subtitle ?? null, image ?? null, id]
    );
    const [[updated]] = await connection.execute('SELECT id, title, highlight, subtitle, image FROM hero_slides WHERE id = ?', [id]);
    return updated;
  });
  if (!slide) return res.status(404).json({ error: 'Slide not found' });
  res.json({ success: true, slide });
}));

app.get('/api/health', asyncRoute(async (req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok', message: 'Shri Kamal Food Products API is running' });
}));

app.post('/api/enquiry', asyncRoute(async (req, res) => {
  const { name, phone, email, message, product } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone are required' });
  }
  const entry = {
    name,
    phone,
    email: email || '',
    product: product || 'General',
    message: message || '',
    createdAt: new Date().toISOString()
  };
  const [result] = await db.execute(
    'INSERT INTO enquiries (name, phone, email, product, message, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [entry.name, entry.phone, entry.email, entry.product, entry.message, new Date(entry.createdAt)]
  );
  entry.id = result.insertId;
  res.status(201).json({ success: true, message: 'Thank you! Your enquiry has been received.', data: entry });
}));

app.post('/api/distributor', asyncRoute(async (req, res) => {
  const { businessName, contactPerson, phone, email, city, state } = req.body;
  if (!businessName || !contactPerson || !phone) {
    return res.status(400).json({ error: 'Business name, contact person, and phone are required' });
  }
  const entry = {
    businessName,
    contactPerson,
    phone,
    email: email || '',
    city: city || '',
    state: state || '',
    createdAt: new Date().toISOString()
  };
  const [result] = await db.execute(
    'INSERT INTO distributor_registrations (business_name, contact_person, phone, email, city, state, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [entry.businessName, entry.contactPerson, entry.phone, entry.email, entry.city, entry.state, new Date(entry.createdAt)]
  );
  entry.id = result.insertId;
  res.status(201).json({ success: true, message: 'Distributor registration submitted successfully!', data: entry });
}));

app.post('/api/newsletter', asyncRoute(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  if (!email.includes('@') || email.length > 254) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }
  const createdAt = new Date().toISOString();
  let result;
  try {
    [result] = await db.execute(
      'INSERT INTO newsletter_subscribers (email, created_at) VALUES (?, ?)',
      [email, new Date(createdAt)]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(200).json({ success: true, message: 'You are already subscribed!' });
    }
    throw error;
  }
  res.status(201).json({
    success: true,
    message: 'Subscribed to Shri Kamal updates!',
    data: { id: result.insertId, email, createdAt }
  });
}));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Invalid request' });
  }
  console.error('API request failed:', error.code || error.name);
  res.status(500).json({ error: 'Could not complete the request.' });
});

try {
  await initializeDatabase(loadAccount, defaultSlides);
} catch (error) {
  console.error('Could not initialize MySQL:', error.code || error.message);
  await db.end();
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
