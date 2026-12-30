const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';

const DATA_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOAD_DIR = path.join(PUBLIC_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const PLACEHOLDER = '/assets/product-placeholder.svg';

function defaultPaymentDetails() {
  return {
    jazzcash: {
      accountTitle: 'HAFIZ TRADERS',
      accountNumber: 'PASTE_JAZZCASH_NUMBER',
      note: 'JazzCash par payment bhej kar screenshot upload karein.'
    },
    easypaisa: {
      accountTitle: 'HAFIZ TRADERS',
      accountNumber: 'PASTE_EASYPAISA_NUMBER',
      note: 'EasyPaisa par payment bhej kar screenshot upload karein.'
    },
    nayapay: {
      accountTitle: 'HAFIZ TRADERS',
      accountNumber: 'PASTE_NAYAPAY_NUMBER',
      note: 'NayaPay par payment bhej kar screenshot upload karein.'
    },
    bank: {
      bankName: 'PASTE_BANK_NAME',
      accountTitle: 'HAFIZ TRADERS',
      accountNumber: 'PASTE_BANK_ACCOUNT_NUMBER',
      iban: 'PASTE_IBAN_NUMBER',
      note: 'Bank transfer kar ke receipt/screenshot upload karein.'
    }
  };
}

function defaultSettings() {
  return {
    businessName: 'HAFIZ TRADERS',
    shopName: 'Al Rehman Garments Shop',
    whatsappNumber: '03260293919',
    phone: '03224856601',
    email: 'hafizalihamza343@gmail.com',
    address: 'Main Market, Township Bazaar, Lahore, Pakistan.',
    social: {
      facebook: 'https://www.facebook.com/share/1EUhHXUo68/'
    },
    paymentMethods: [
      'Cash on Delivery',
      'JazzCash',
      'EasyPaisa',
      'NayaPay',
      'Bank Transfer'
    ],
    paymentDetails: defaultPaymentDetails(),
    shippingFee: 0
  };
}

function defaultCategories() {
  return [
    { id: 'cat_baby', name: 'Baby & Newborn', slug: 'baby-newborn' },
    { id: 'cat_boys', name: "Boys' Clothing", slug: 'boys-clothing' },
    { id: 'cat_girls', name: "Girls' Clothing", slug: 'girls-clothing' },
    { id: 'cat_sets', name: 'Kids Clothing Sets', slug: 'kids-clothing-sets' },
    { id: 'cat_blankets', name: 'Baby Blankets', slug: 'baby-blankets' },
    { id: 'cat_accessories', name: 'Accessories', slug: 'accessories' },
    { id: 'cat_new', name: 'New Arrivals', slug: 'new-arrivals' }
  ];
}

function defaultProducts() {
  const now = Date.now();
  return [
    {
      id: 'p_baby_romper',
      name: 'Soft Cotton Baby Romper Set',
      categoryId: 'cat_baby',
      price: 2490,
      oldPrice: 2990,
      description: 'Soft breathable cotton romper set for newborns and babies. Comfortable for daily wear and gentle on sensitive skin.',
      sizes: ['0-3M', '3-6M', '6-9M', '9-12M'],
      colors: ['Sky Blue', 'Cream', 'Pink'],
      images: [PLACEHOLDER],
      stock: 24,
      featured: true,
      bestSeller: true,
      newArrival: true,
      available: true,
      createdAt: now - 100000
    },
    {
      id: 'p_baby_suit',
      name: 'Newborn Baby Suit 3-Piece',
      categoryId: 'cat_baby',
      price: 3290,
      oldPrice: 3890,
      description: 'Complete newborn baby suit with soft shirt, trouser and matching cap. Ideal for gifting and everyday comfort.',
      sizes: ['0-3M', '3-6M', '6-9M'],
      colors: ['White', 'Light Blue', 'Mint'],
      images: [PLACEHOLDER],
      stock: 18,
      featured: true,
      bestSeller: false,
      newArrival: true,
      available: true,
      createdAt: now - 90000
    },
    {
      id: 'p_boys_shirt',
      name: "Boys' Casual Cotton Shirt",
      categoryId: 'cat_boys',
      price: 1890,
      oldPrice: 2290,
      description: 'Comfortable boys casual shirt made from soft cotton. Suitable for school, outings and daily wear.',
      sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
      colors: ['Navy', 'White', 'Olive'],
      images: [PLACEHOLDER],
      stock: 30,
      featured: true,
      bestSeller: true,
      newArrival: false,
      available: true,
      createdAt: now - 80000
    },
    {
      id: 'p_boys_set',
      name: "Boys' Shirt & Trouser Matching Set",
      categoryId: 'cat_sets',
      price: 3990,
      oldPrice: 4590,
      description: 'Smart matching shirt and trouser set for boys. Great for family functions, Eid and casual outings.',
      sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
      colors: ['Beige', 'Blue', 'Grey'],
      images: [PLACEHOLDER],
      stock: 16,
      featured: true,
      bestSeller: false,
      newArrival: true,
      available: true,
      createdAt: now - 70000
    },
    {
      id: 'p_girls_dress',
      name: 'Floral Girls Frock Dress',
      categoryId: 'cat_girls',
      price: 3490,
      oldPrice: 3990,
      description: 'Beautiful floral frock dress for girls with soft lining and comfortable fit. Perfect for parties and Eid.',
      sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
      colors: ['Floral Pink', 'Floral Blue'],
      images: [PLACEHOLDER],
      stock: 20,
      featured: true,
      bestSeller: true,
      newArrival: true,
      available: true,
      createdAt: now - 60000
    },
    {
      id: 'p_girls_set',
      name: "Girls' Top & Trouser Set",
      categoryId: 'cat_girls',
      price: 2990,
      oldPrice: 3490,
      description: 'Comfortable two-piece girls outfit with soft top and matching trouser for daily wear.',
      sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
      colors: ['Peach', 'White', 'Purple'],
      images: [PLACEHOLDER],
      stock: 22,
      featured: false,
      bestSeller: true,
      newArrival: false,
      available: true,
      createdAt: now - 50000
    },
    {
      id: 'p_kids_set',
      name: "Kids' Daily Wear Clothing Set",
      categoryId: 'cat_sets',
      price: 2790,
      oldPrice: 3190,
      description: 'Soft and durable daily wear clothing set for kids. Easy to wash and comfortable all day.',
      sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
      colors: ['Yellow', 'Teal', 'Grey'],
      images: [PLACEHOLDER],
      stock: 28,
      featured: false,
      bestSeller: false,
      newArrival: true,
      available: true,
      createdAt: now - 40000
    },
    {
      id: 'p_blanket',
      name: 'Soft Baby Blanket',
      categoryId: 'cat_blankets',
      price: 1590,
      oldPrice: 1890,
      description: 'Warm and soft baby blanket suitable for newborn wrapping and cot use.',
      sizes: ['Standard'],
      colors: ['Cream', 'Blue', 'Pink'],
      images: [PLACEHOLDER],
      stock: 35,
      featured: true,
      bestSeller: true,
      newArrival: false,
      available: true,
      createdAt: now - 30000
    },
    {
      id: 'p_baby_cap',
      name: 'Baby Cotton Cap Set',
      categoryId: 'cat_accessories',
      price: 690,
      oldPrice: 890,
      description: 'Soft cotton caps for babies. Available in gentle colors for everyday protection.',
      sizes: ['0-6M', '6-12M'],
      colors: ['White', 'Blue', 'Pink'],
      images: [PLACEHOLDER],
      stock: 40,
      featured: false,
      bestSeller: false,
      newArrival: true,
      available: true,
      createdAt: now - 20000
    },
    {
      id: 'p_baby_booties',
      name: 'Baby Booties Pair',
      categoryId: 'cat_accessories',
      price: 790,
      oldPrice: 990,
      description: 'Soft baby booties to keep little feet warm and comfortable.',
      sizes: ['0-6M', '6-12M'],
      colors: ['Grey', 'Pink', 'Blue'],
      images: [PLACEHOLDER],
      stock: 32,
      featured: false,
      bestSeller: true,
      newArrival: false,
      available: true,
      createdAt: now - 10000
    }
  ];
}

function defaultStore() {
  return {
    settings: defaultSettings(),
    categories: defaultCategories(),
    products: defaultProducts(),
    users: [],
    orders: [],
    messages: [],
    notifications: []
  };
}

function isBadValue(v) {
  return !v || /PASTE|YOUR|XXXX|CHANGE_ME/i.test(String(v));
}

function migrateSettings(existing) {
  const d = defaultSettings();
  const s = { ...d, ...(existing || {}) };

  if (isBadValue(s.whatsappNumber)) s.whatsappNumber = d.whatsappNumber;
  if (isBadValue(s.phone)) s.phone = d.phone;
  if (isBadValue(s.email)) s.email = d.email;

  if (
    isBadValue(s.address) ||
    String(s.address).trim() === 'Lahore, Punjab, Pakistan' ||
    String(s.address).trim() === 'Lahore, Punjab, Pakistan.'
  ) {
    s.address = d.address;
  }

  const oldSocial = s.social || {};
  s.social = {
    facebook: isBadValue(oldSocial.facebook) ? d.social.facebook : oldSocial.facebook
  };

  // Agar pehle wali default paymentMethods hain to nayi list set karein
  const oldMethods = Array.isArray(s.paymentMethods) ? s.paymentMethods : [];
  if (
    !oldMethods.length ||
    (oldMethods.length === 2 &&
      oldMethods.includes('Cash on Delivery') &&
      oldMethods.some(x => String(x).includes('Bank Transfer')))
  ) {
    s.paymentMethods = d.paymentMethods;
  }

  const pd = s.paymentDetails || {};
  const dpd = d.paymentDetails;
  s.paymentDetails = {
    jazzcash: { ...dpd.jazzcash, ...(pd.jazzcash || {}) },
    easypaisa: { ...dpd.easypaisa, ...(pd.easypaisa || {}) },
    nayapay: { ...dpd.nayapay, ...(pd.nayapay || {}) },
    bank: { ...dpd.bank, ...(pd.bank || {}) }
  };

  return s;
}

function readStore() {
  if (!fs.existsSync(STORE_FILE)) {
    const store = defaultStore();
    writeStore(store);
    return store;
  }
  const store = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
  store.settings = migrateSettings(store.settings);
  store.categories = store.categories || defaultCategories();
  store.products = store.products || defaultProducts();
  store.users = store.users || [];
  store.orders = store.orders || [];
  store.messages = store.messages || [];
  store.notifications = store.notifications || [];
  writeStore(store);
  return store;
}

function writeStore(store) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function publicSettings(s) {
  return {
    businessName: s.businessName,
    shopName: s.shopName,
    whatsappNumber: s.whatsappNumber,
    phone: s.phone,
    email: s.email,
    address: s.address,
    social: { facebook: s.social?.facebook || '' },
    paymentMethods: s.paymentMethods || [],
    paymentDetails: s.paymentDetails || defaultPaymentDetails(),
    shippingFee: Number(s.shippingFee) || 0
  };
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    createdAt: u.createdAt
  };
}

function parseList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).map(s => s.trim()).filter(Boolean);
  return String(value).split(',').map(s => s.trim()).filter(Boolean);
}

function boolField(value) {
  if (Array.isArray(value)) {
    return value.some(v => v === 'true' || v === 'on' || v === '1' || v === true);
  }
  return value === 'true' || value === 'on' || value === '1' || value === true;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  const test = crypto.scryptSync(String(password), salt, 64).toString('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
  } catch {
    return false;
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, Date.now() + '-' + crypto.randomBytes(5).toString('hex') + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed.'));
    }
    cb(null, true);
  }
});

const adminSessions = new Set();
const customerSessions = new Map(); // token -> userId

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  });
  return out;
}

function requireAdmin(req, res, next) {
  const token = parseCookies(req).ht_admin;
  if (!token || !adminSessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please login as admin.' });
  }
  next();
}

function getCustomer(req) {
  const store = readStore();
  const token = parseCookies(req).ht_customer;
  if (!token) return null;
  const userId = customerSessions.get(token);
  if (!userId) return null;
  const user = store.users.find(u => u.id === userId);
  return user ? { store, user, token } : null;
}

function requireCustomer(req, res, next) {
  const ctx = getCustomer(req);
  if (!ctx) {
    return res.status(401).json({ error: 'Please login or register to continue.' });
  }
  req.store = ctx.store;
  req.user = ctx.user;
  req.customerToken = ctx.token;
  next();
}

function pushNotification(store, data) {
  store.notifications.unshift({
    id: 'N-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex'),
    createdAt: new Date().toISOString(),
    read: false,
    ...data
  });
  // max 100 notifications rakhein
  store.notifications = store.notifications.slice(0, 100);
}

// ---------- Public API ----------
app.get('/api/store', (req, res) => {
  const store = readStore();
  res.json({
    settings: publicSettings(store.settings),
    categories: store.categories,
    products: store.products
  });
});

// ---------- Customer Auth ----------
app.post('/api/auth/register', (req, res) => {
  const store = readStore();
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const phone = String(b.phone || '').trim();
  const password = String(b.password || '');

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ error: 'Name, email, mobile number and password are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }
  if (store.users.some(u => u.email === email)) {
    return res.status(400).json({ error: 'This email is already registered. Please login.' });
  }

  const user = {
    id: 'u_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    name,
    email,
    phone,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  store.users.push(user);
  writeStore(store);

  const token = crypto.randomBytes(32).toString('hex');
  customerSessions.set(token, user.id);

  res.setHeader(
    'Set-Cookie',
    `ht_customer=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${86400 * 30}`
  );
  res.status(201).json({ user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const store = readStore();
  const b = req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');

  const user = store.users.find(u => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  customerSessions.set(token, user.id);

  res.setHeader(
    'Set-Cookie',
    `ht_customer=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${86400 * 30}`
  );
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  const token = parseCookies(req).ht_customer;
  if (token) customerSessions.delete(token);
  res.setHeader('Set-Cookie', 'ht_customer=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const ctx = getCustomer(req);
  if (!ctx) return res.json({ user: null });
  res.json({ user: publicUser(ctx.user) });
});

app.get('/api/my-orders', requireCustomer, (req, res) => {
  const orders = req.store.orders
    .filter(o => o.customer && (o.customer.userId === req.user.id || o.customer.email === req.user.email))
    .map(o => ({
      id: o.id,
      createdAt: o.createdAt,
      items: o.items,
      subtotal: o.subtotal,
      shipping: o.shipping,
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus || 'Pending Verification',
      status: o.status,
      paymentProof: o.paymentProof || ''
    }));
  res.json({ orders });
});

// ---------- Orders (Customer, website par confirm) ----------
app.post('/api/orders', requireCustomer, upload.single('paymentProof'), (req, res) => {
  const store = req.store;
  const user = req.user;
  const b = req.body || {};

  const name = String(b.name || user.name || '').trim();
  const email = String(b.email || user.email || '').trim().toLowerCase();
  const phone = String(b.phone || user.phone || '').trim();
  const address = String(b.address || '').trim();
  const city = String(b.city || '').trim();
  const paymentMethod = String(b.paymentMethod || 'Cash on Delivery').trim();

  if (!name || !email || !phone || !address || !city) {
    return res.status(400).json({ error: 'Please complete name, email, mobile number, address and city.' });
  }

  let items = [];
  try {
    items = typeof b.items === 'string' ? JSON.parse(b.items) : (Array.isArray(b.items) ? b.items : []);
  } catch {
    items = [];
  }

  if (!items.length) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const isCod = paymentMethod.toLowerCase().includes('cash on delivery') || paymentMethod.toLowerCase() === 'cod';
  const requiresProof = !isCod;

  if (requiresProof && !req.file) {
    return res.status(400).json({ error: 'Online payment ke liye payment screenshot upload karna lazmi hai.' });
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = store.products.find(p => p.id === item.productId);
    if (!product || product.available === false) {
      return res.status(400).json({ error: 'One of the selected products is unavailable.' });
    }

    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    const size = String(item.size || '').trim();
    const color = String(item.color || '').trim();
    const lineTotal = Number(product.price) * qty;

    orderItems.push({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      qty,
      size,
      color,
      lineTotal
    });

    subtotal += lineTotal;
  }

  const shipping = Number(store.settings.shippingFee) || 0;
  const total = subtotal + shipping;

  const paymentProof = req.file ? '/uploads/' + req.file.filename : '';

  const order = {
    id: 'HT-' + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toISOString(),
    customer: {
      userId: user.id,
      name,
      email,
      phone,
      address,
      city
    },
    items: orderItems,
    subtotal,
    shipping,
    total,
    paymentMethod,
    paymentStatus: requiresProof ? 'Pending Verification' : 'Cash on Delivery',
    paymentProof,
    status: 'New'
  };

  store.orders.unshift(order);

  pushNotification(store, {
    type: 'order',
    title: 'New Order ' + order.id,
    message: `${name} ne order kiya: ${fmtSimple(total)} (${paymentMethod})`,
    orderId: order.id
  });

  writeStore(store);
  res.status(201).json(order);
});

function fmtSimple(n) {
  return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
}

app.post('/api/contact', (req, res) => {
  const store = readStore();
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();

  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required.' });
  }

  const msg = {
    id: 'MSG-' + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toISOString(),
    name,
    email,
    message
  };
  store.messages.unshift(msg);

  pushNotification(store, {
    type: 'message',
    title: 'New Contact Message',
    message: `${name}: ${message.slice(0, 80)}${message.length > 80 ? '...' : ''}`
  });

  writeStore(store);
  res.json({ ok: true });
});

// ---------- Admin auth ----------
app.post('/api/admin/login', (req, res) => {
  const password = String((req.body || {}).password || '');
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.add(token);

  res.setHeader(
    'Set-Cookie',
    `ht_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`
  );
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  const token = parseCookies(req).ht_admin;
  if (token) adminSessions.delete(token);
  res.setHeader('Set-Cookie', 'ht_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ ok: true });
});

app.get('/api/admin/store', requireAdmin, (req, res) => {
  const store = readStore();
  res.json({
    settings: publicSettings(store.settings),
    categories: store.categories,
    products: store.products,
    orders: store.orders,
    messages: store.messages,
    notifications: store.notifications,
    usersCount: store.users.length
  });
});

// ---------- Admin Notifications ----------
app.get('/api/admin/notifications', requireAdmin, (req, res) => {
  const store = readStore();
  const notifications = store.notifications || [];
  const unreadCount = notifications.filter(n => !n.read).length;
  res.json({ notifications, unreadCount });
});

app.post('/api/admin/notifications/read', requireAdmin, (req, res) => {
  const store = readStore();
  const id = String((req.body || {}).id || '').trim();

  if (id) {
    const n = store.notifications.find(x => x.id === id);
    if (n) n.read = true;
  } else {
    store.notifications.forEach(n => { n.read = true; });
  }
  writeStore(store);
  res.json({ ok: true });
});

// ---------- Products ----------
app.post('/api/admin/products', requireAdmin, upload.array('images', 8), (req, res) => {
  const store = readStore();
  const b = req.body || {};

  const name = String(b.name || '').trim();
  const price = Number(b.price);
  const category = store.categories.find(c => c.id === b.categoryId);

  if (!name) return res.status(400).json({ error: 'Product name is required.' });
  if (!Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: 'Valid product price is required.' });
  }
  if (!category) return res.status(400).json({ error: 'Please select a valid category.' });

  const uploaded = (req.files || []).map(f => '/uploads/' + f.filename);

  const product = {
    id: 'p_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    name,
    categoryId: category.id,
    price,
    oldPrice: Number(b.oldPrice) || 0,
    description: String(b.description || '').trim(),
    sizes: parseList(b.sizes),
    colors: parseList(b.colors),
    images: uploaded.length ? uploaded : [PLACEHOLDER],
    stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
    featured: boolField(b.featured),
    bestSeller: boolField(b.bestSeller),
    newArrival: boolField(b.newArrival),
    available: b.available === undefined ? true : boolField(b.available),
    createdAt: Date.now()
  };

  store.products.unshift(product);
  writeStore(store);
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', requireAdmin, upload.array('images', 8), (req, res) => {
  const store = readStore();
  const product = store.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};

  if (b.name !== undefined) {
    const name = String(b.name).trim();
    if (!name) return res.status(400).json({ error: 'Product name is required.' });
    product.name = name;
  }

  if (b.categoryId !== undefined) {
    const category = store.categories.find(c => c.id === b.categoryId);
    if (!category) return res.status(400).json({ error: 'Invalid category.' });
    product.categoryId = category.id;
  }

  if (b.price !== undefined) {
    const price = Number(b.price);
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Valid price is required.' });
    }
    product.price = price;
  }

  if (b.oldPrice !== undefined) product.oldPrice = Number(b.oldPrice) || 0;
  if (b.description !== undefined) product.description = String(b.description).trim();
  if (b.sizes !== undefined) product.sizes = parseList(b.sizes);
  if (b.colors !== undefined) product.colors = parseList(b.colors);
  if (b.stock !== undefined) product.stock = Math.max(0, Math.floor(Number(b.stock) || 0));

  if (b.featured !== undefined) product.featured = boolField(b.featured);
  if (b.bestSeller !== undefined) product.bestSeller = boolField(b.bestSeller);
  if (b.newArrival !== undefined) product.newArrival = boolField(b.newArrival);
  if (b.available !== undefined) product.available = boolField(b.available);

  const uploaded = (req.files || []).map(f => '/uploads/' + f.filename);
  if (uploaded.length) {
    product.images = [...new Set([...(product.images || []), ...uploaded])];
  }

  writeStore(store);
  res.json(product);
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const before = store.products.length;
  store.products = store.products.filter(p => p.id !== req.params.id);

  if (store.products.length === before) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  writeStore(store);
  res.json({ ok: true });
});

// ---------- Categories ----------
app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const store = readStore();
  const name = String((req.body || {}).name || '').trim();
  if (!name) return res.status(400).json({ error: 'Category name is required.' });

  let slug = slugify(name);
  if (!slug) slug = 'category-' + Date.now();
  let base = slug;
  let i = 2;
  while (store.categories.some(c => c.slug === slug)) {
    slug = base + '-' + i++;
  }

  const category = {
    id: 'cat_' + Date.now() + '_' + crypto.randomBytes(2).toString('hex'),
    name,
    slug
  };

  store.categories.push(category);
  writeStore(store);
  res.status(201).json(category);
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const category = store.categories.find(c => c.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  const name = String((req.body || {}).name || '').trim();
  if (!name) return res.status(400).json({ error: 'Category name is required.' });

  category.name = name;
  category.slug = slugify(name) || category.slug;

  writeStore(store);
  res.json(category);
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const category = store.categories.find(c => c.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });

  if (store.products.some(p => p.categoryId === category.id)) {
    return res.status(400).json({ error: 'This category has products. Move or delete those products first.' });
  }

  store.categories = store.categories.filter(c => c.id !== category.id);
  writeStore(store);
  res.json({ ok: true });
});

// ---------- Orders (Admin) ----------
app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const order = store.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const b = req.body || {};

  if (b.status !== undefined) {
    const status = String(b.status).trim();
    const allowed = ['New', 'Confirmed', 'Packed', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    order.status = status;
  }

  if (b.paymentStatus !== undefined) {
    const ps = String(b.paymentStatus).trim();
    const allowed = ['Cash on Delivery', 'Pending Verification', 'Paid / Verified', 'Rejected / Not Received'];
    if (!allowed.includes(ps)) {
      return res.status(400).json({ error: 'Invalid payment status.' });
    }
    order.paymentStatus = ps;
  }

  writeStore(store);
  res.json(order);
});

// ---------- Settings ----------
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const store = readStore();
  const b = req.body || {};
  const s = store.settings;

  ['businessName', 'shopName', 'whatsappNumber', 'phone', 'email', 'address'].forEach(key => {
    if (b[key] !== undefined) s[key] = String(b[key]).trim();
  });

  if (b.social && typeof b.social === 'object') {
    s.social = {
      facebook: String(b.social.facebook || s.social?.facebook || '').trim()
    };
  }

  if (Array.isArray(b.paymentMethods)) {
    s.paymentMethods = b.paymentMethods.map(x => String(x).trim()).filter(Boolean);
  }

  if (b.paymentDetails && typeof b.paymentDetails === 'object') {
    const pd = s.paymentDetails || defaultPaymentDetails();
    const incoming = b.paymentDetails;
    s.paymentDetails = {
      jazzcash: { ...pd.jazzcash, ...(incoming.jazzcash || {}) },
      easypaisa: { ...pd.easypaisa, ...(incoming.easypaisa || {}) },
      nayapay: { ...pd.nayapay, ...(incoming.nayapay || {}) },
      bank: { ...pd.bank, ...(incoming.bank || {}) }
    };
  }

  if (b.shippingFee !== undefined) {
    s.shippingFee = Math.max(0, Number(b.shippingFee) || 0);
  }

  writeStore(store);
  res.json(publicSettings(s));
});

// Separate Admin URL
app.get('/admin', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.use(express.static(PUBLIC_DIR));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`HAFIZ TRADERS store running at http://localhost:${PORT}`);
  console.log(`Separate Admin Panel: http://localhost:${PORT}/admin`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
});