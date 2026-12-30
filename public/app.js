const appEl = document.getElementById('app');
const headerEl = document.getElementById('siteHeader');
const footerEl = document.getElementById('siteFooter');
const toastEl = document.getElementById('toast');

const state = {
  store: null,
  cart: loadCart(),
  user: null,
  admin: false,
  adminStore: null,
  editingProduct: null,
  gallery: {},
  notifications: [],
  unreadCount: 0,
  notifOpen: false,
  lastUnreadCount: 0
};

let toastTimer = null;
let notifTimer = null;

const ICONS = {
  wa: `<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.5 1.7 6.5L3 29l6.7-1.8c1.9 1 4.1 1.5 6.3 1.5 7.2 0 13-5.8 13-13S23.2 3 16 3zm0 23.6c-2 0-4-.5-5.7-1.5l-.4-.2-4 1.1 1.1-3.9-.3-.4A10.4 10.4 0 0 1 5.4 16C5.4 10.2 10.2 5.4 16 5.4S26.6 10.2 26.6 16 21.8 26.6 16 26.6zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5.1.8.3 1.4.5 1.9.7.8.2 1.5.2 2 .1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4z"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`,
  call: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.45-1.19a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function fmt(value) {
  return 'PKR ' + Number(value || 0).toLocaleString('en-PK');
}

function loadCart() {
  try { return JSON.parse(localStorage.getItem('ht_cart') || '[]'); }
  catch { return []; }
}

function saveCart() {
  localStorage.setItem('ht_cart', JSON.stringify(state.cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    badge.textContent = state.cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  }
}

async function api(url, options = {}) {
  const res = await fetch(url, options);
  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function toast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

function getProduct(id) {
  return state.store ? state.store.products.find(p => p.id === id) || null : null;
}

function getCategory(id) {
  return state.store ? state.store.categories.find(c => c.id === id) || null : null;
}

function productImage(product) {
  if (product && Array.isArray(product.images) && product.images.length) return product.images[0];
  return '/assets/product-placeholder.svg';
}

function categoryName(product) {
  const cat = getCategory(product.categoryId);
  return cat ? cat.name : 'Uncategorised';
}

const CONFIRMED_WA_DIGITS = '923260293919';
const CONFIRMED_CALL = '03224856601';
const CONFIRMED_EMAIL = 'hafizalihamza343@gmail.com';
const CONFIRMED_FB = 'https://www.facebook.com/share/1EUhHXUo68/';

function waNumber() {
  let digits = String(state.store?.settings?.whatsappNumber || '03260293919').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '92' + digits.slice(1);
  if (digits.length < 10) digits = CONFIRMED_WA_DIGITS;
  return digits;
}

function callNumber() {
  return String(state.store?.settings?.phone || CONFIRMED_CALL).trim();
}

function emailAddress() {
  return String(state.store?.settings?.email || CONFIRMED_EMAIL).trim();
}

function facebookUrl() {
  return String(state.store?.settings?.social?.facebook || CONFIRMED_FB).trim();
}

function defaultWhatsAppMessage() {
  return 'Assalam-o-Alaikum! I visited the HAFIZ TRADERS (Al Rehman Garments Shop) website. I want to inquire about baby & kids garments.';
}

function waLink(message) {
  const text = message || defaultWhatsAppMessage();
  return `https://wa.me/${waNumber()}?text=${encodeURIComponent(text)}`;
}

function cartDetails() {
  if (!state.store) return [];
  return state.cart.map((item, idx) => {
    const product = getProduct(item.productId);
    if (!product) return null;
    const qty = Math.max(1, Number(item.qty) || 1);
    return { ...item, idx, qty, product, lineTotal: Number(product.price) * qty };
  }).filter(Boolean);
}

function addToCart(productId, qty = 1, size = '', color = '') {
  const product = getProduct(productId);
  if (!product || product.available === false) {
    toast('This product is currently unavailable.');
    return;
  }
  qty = Math.max(1, Math.floor(Number(qty) || 1));
  size = String(size || '').trim();
  color = String(color || '').trim();

  const existing = state.cart.find(item =>
    item.productId === productId &&
    String(item.size || '') === size &&
    String(item.color || '') === color
  );

  if (existing) existing.qty = Number(existing.qty) + qty;
  else state.cart.push({ productId, qty, size, color });

  saveCart();
  toast(`${product.name} added to cart.`);
}

function productCard(product) {
  const img = productImage(product);
  const oldPrice = Number(product.oldPrice) > Number(product.price)
    ? `<span class="old-price">${fmt(product.oldPrice)}</span>` : '';

  const badges = [];
  if (product.newArrival) badges.push('<span class="badge badge-new">New</span>');
  if (product.bestSeller) badges.push('<span class="badge badge-best">Best Seller</span>');
  if (product.available === false) badges.push('<span class="badge badge-out">Out of Stock</span>');

  return `
    <article class="product-card">
      <a class="product-media" href="#/product/${encodeURIComponent(product.id)}">
        <img src="${esc(img)}" alt="${esc(product.name)}" loading="lazy">
        <div class="badges">${badges.join('')}</div>
      </a>
      <div class="product-info">
        <div class="product-cat">${esc(categoryName(product))}</div>
        <h3 class="product-name">${esc(product.name)}</h3>
        <div class="price-row">
          <span class="price">${fmt(product.price)}</span>
          ${oldPrice}
        </div>
        <div class="card-actions">
          <a class="btn btn-outline" href="#/product/${encodeURIComponent(product.id)}">View Details</a>
          <button class="btn btn-primary" data-action="add-cart" data-id="${esc(product.id)}" ${product.available === false ? 'disabled' : ''}>Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

function productGrid(products) {
  if (!products.length) return '<div class="empty">No products found. Add products from the admin dashboard.</div>';
  return `<div class="product-grid">${products.map(productCard).join('')}</div>`;
}

function renderFloatingWhatsApp() {
  if (document.body.classList.contains('admin-mode')) {
    const old = document.getElementById('floatingWhatsApp');
    if (old) old.remove();
    return;
  }

  let el = document.getElementById('floatingWhatsApp');
  if (!el) {
    el = document.createElement('a');
    el.id = 'floatingWhatsApp';
    el.className = 'floating-wa';
    el.target = '_blank';
    el.rel = 'noopener';
    el.setAttribute('aria-label', 'Order on WhatsApp');
    el.innerHTML = `
      ${ICONS.wa}
      <span class="wa-text">WhatsApp Chat</span>
    `;
    document.body.appendChild(el);
  }
  el.href = waLink(defaultWhatsAppMessage());
}

function renderHeaderFooter() {
  if (!state.store) return;
  const s = state.store.settings;
  const waUrl = waLink(defaultWhatsAppMessage());
  const telUrl = `tel:${callNumber()}`;
  const mailUrl = `mailto:${emailAddress()}`;
  const fbUrl = facebookUrl();

  const userNav = state.user
    ? `<div class="user-nav">
         <a class="user-chip" href="#/account" title="My Account & Orders">👤 ${esc(state.user.name)}</a>
         <button class="small-link" data-action="customer-logout">Logout</button>
       </div>`
    : `<div class="user-nav">
         <a class="small-link" href="#/login">Login</a>
         <a class="small-link" href="#/register">Register</a>
       </div>`;

  headerEl.innerHTML = `
    <div class="topbar">
      <div class="topbar-left">
        <span>📍 ${esc(s.address || 'Main Market, Township Bazaar, Lahore, Pakistan.')}</span>
      </div>
      <div class="topbar-right">
        <a href="${esc(telUrl)}">📞 ${esc(callNumber())}</a>
        <a href="${esc(waUrl)}" target="_blank" rel="noopener">WhatsApp: ${esc(s.whatsappNumber || '03260293919')}</a>
      </div>
    </div>
    <div class="nav-wrap">
      <a class="brand" href="#/">
        <img class="brand-logo" src="/assets/logo.jpg" alt="HAFIZ TRADERS logo">
        <span class="brand-text">
          <strong>${esc(s.businessName || 'HAFIZ TRADERS')}</strong>
          <span>${esc(s.shopName || 'Al Rehman Garments Shop')}</span>
        </span>
      </a>
      <button class="menu-btn" data-action="toggle-menu" aria-label="Open menu">☰</button>
      <nav class="main-nav" id="mainNav">
        <a href="#/">Home</a>
        <a href="#/shop">Shop</a>
        <a href="#/about">About Us</a>
        <a href="#/contact">Contact Us</a>
      </nav>
      <div class="header-icons" aria-label="Quick contact">
        <a class="icon-btn wa" href="${esc(waUrl)}" target="_blank" rel="noopener" title="WhatsApp: ${esc(s.whatsappNumber || '03260293919')}" aria-label="WhatsApp">${ICONS.wa}</a>
        <a class="icon-btn call" href="${esc(telUrl)}" title="Call: ${esc(callNumber())}" aria-label="Call">${ICONS.call}</a>
        <a class="icon-btn mail" href="${esc(mailUrl)}" title="Email: ${esc(emailAddress())}" aria-label="Email">${ICONS.mail}</a>
        <a class="icon-btn fb" href="${esc(fbUrl)}" target="_blank" rel="noopener" title="Facebook" aria-label="Facebook">${ICONS.fb}</a>
      </div>
      ${userNav}
      <a class="cart-link" href="#/cart">Cart <span id="cartBadge">0</span></a>
    </div>
  `;

  footerEl.innerHTML = `
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <img src="/assets/logo.jpg" alt="HAFIZ TRADERS logo">
          <h3>${esc(s.businessName || 'HAFIZ TRADERS')}</h3>
          <p>${esc(s.shopName || 'Al Rehman Garments Shop')} — baby and kids garments in ${esc(s.address || 'Main Market, Township Bazaar, Lahore, Pakistan.')}</p>
          <div class="social-row">
            <a class="social-btn wa" href="${esc(waUrl)}" target="_blank" rel="noopener">${ICONS.wa} WhatsApp</a>
            <a class="social-btn fb" href="${esc(fbUrl)}" target="_blank" rel="noopener">${ICONS.fb} Facebook</a>
            <a class="social-btn mail" href="${esc(mailUrl)}">${ICONS.mail} Email</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <a href="#/shop">All Products</a>
          <a href="#/shop?category=baby-newborn">Baby & Newborn</a>
          <a href="#/shop?category=boys-clothing">Boys' Clothing</a>
          <a href="#/shop?category=girls-clothing">Girls' Clothing</a>
        </div>
        <div class="footer-col">
          <h4>Information</h4>
          <a href="#/about">About Us</a>
          <a href="#/contact">Contact Us</a>
          <a href="#/cart">Shopping Cart</a>
          <a href="#/checkout">Checkout</a>
        </div>
        <div class="footer-col">
          <h4>Contact Us</h4>
          <div class="footer-contact-line">
            ${ICONS.pin}
            <p style="margin:0">${esc(s.address || 'Main Market, Township Bazaar, Lahore, Pakistan.')}</p>
          </div>
          <div class="footer-contact-line">
            ${ICONS.wa}
            <a href="${esc(waUrl)}" target="_blank" rel="noopener">WhatsApp: ${esc(s.whatsappNumber || '03260293919')}</a>
          </div>
          <div class="footer-contact-line">
            ${ICONS.call}
            <a href="${esc(telUrl)}">Call: ${esc(callNumber())}</a>
          </div>
          <div class="footer-contact-line">
            ${ICONS.mail}
            <a href="${esc(mailUrl)}">${esc(emailAddress())}</a>
          </div>
          <div class="footer-contact-line">
            ${ICONS.fb}
            <a href="${esc(fbUrl)}" target="_blank" rel="noopener">Facebook Page</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(s.businessName || 'HAFIZ TRADERS')}. All rights reserved.</span>
        <span>Cash on Delivery & Online Payment (with screenshot verification) available.</span>
      </div>
    </footer>
  `;

  updateCartBadge();
  renderFloatingWhatsApp();
}

function renderHome() {
  const products = state.store.products || [];
  const categories = state.store.categories || [];

  const latest = [...products].filter(p => p.available !== false).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4);
  const best = products.filter(p => p.bestSeller && p.available !== false).slice(0, 4);
  const newArrivals = products.filter(p => p.newArrival && p.available !== false).slice(0, 4);

  const categoryCards = categories.map(cat => `
    <a class="category-card" href="#/shop?category=${encodeURIComponent(cat.slug)}">
      <span class="cat-icon">👕</span>
      <h3>${esc(cat.name)}</h3>
      <p>Shop now →</p>
    </a>
  `).join('');

  const autoMsg = defaultWhatsAppMessage();

  appEl.innerHTML = `
    <section class="hero">
      <div>
        <div class="hero-logo-row">
          <img class="hero-logo" src="/assets/logo.jpg" alt="HAFIZ TRADERS logo">
          <div>
            <strong>${esc(state.store.settings.businessName)}</strong><br>
            <span class="muted">${esc(state.store.settings.shopName)}</span>
          </div>
        </div>
        <div class="hero-kicker">Baby & Kids Garments • Lahore, Pakistan</div>
        <h1>Little Moments.<br><span>Big Happiness.</span></h1>
        <p>Comfortable, stylish and family-friendly clothing for babies and children. Browse our collection, place your order on the website and pay via COD or online payment.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/shop">Shop Now</a>
          <a class="btn btn-whatsapp" href="${esc(waLink(autoMsg))}" target="_blank" rel="noopener">${ICONS.wa} Chat on WhatsApp</a>
          <a class="btn btn-outline" href="tel:${esc(callNumber())}">${ICONS.call} Call Now</a>
        </div>
      </div>
      <div class="hero-cover-wrap">
        <img class="hero-cover" src="/assets/cover.jpg" alt="HAFIZ TRADERS cover banner">
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>Shop by Category</h2><p>Find the right clothing for your little one.</p></div>
        <a class="section-link" href="#/shop">View all →</a>
      </div>
      <div class="category-grid">${categoryCards}</div>
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>Latest Products</h2><p>Recently added garments from our shop.</p></div>
        <a class="section-link" href="#/shop?sort=newest">See more →</a>
      </div>
      ${productGrid(latest)}
    </section>

    <section class="section">
      <div class="promo-grid">
        <div class="promo">
          <h3>Comfort for Every Little Moment</h3>
          <p>Soft baby suits, rompers and daily-wear garments for newborns and growing kids.</p>
          <a class="btn btn-primary" href="#/shop?category=baby-newborn">Shop Baby & Newborn</a>
        </div>
        <div class="promo pink">
          <h3>Stylish Outfits for Boys & Girls</h3>
          <p>Matching sets, frock dresses and casual clothing for everyday comfort and special occasions.</p>
          <a class="btn btn-secondary" href="#/shop?category=girls-clothing">Shop Girls' Clothing</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>Best Sellers</h2><p>Popular products chosen by families.</p></div>
        <a class="section-link" href="#/shop?sort=price-asc">Browse shop →</a>
      </div>
      ${productGrid(best)}
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>New Arrivals</h2><p>Fresh additions to our baby and kids collection.</p></div>
        <a class="section-link" href="#/shop?category=new-arrivals">View new arrivals →</a>
      </div>
      ${productGrid(newArrivals)}
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>About Our Shop</h2><p>A trusted baby and kids garments shop in Lahore.</p></div>
        <a class="section-link" href="#/about">Read more →</a>
      </div>
      <div class="panel">
        <p><strong>${esc(state.store.settings.businessName)}</strong> — ${esc(state.store.settings.shopName)} is a baby and kids clothing business based at Main Market, Township Bazaar, Lahore, Pakistan. We offer baby clothing, newborn dresses, baby suits, boys' and girls' outfits, matching sets, blankets and accessories.</p>
        <p>Customers register on the website, place orders directly, and can pay via Cash on Delivery, JazzCash, EasyPaisa, NayaPay or Bank Transfer (with payment screenshot verification).</p>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div><h2>Why Shop With Us</h2><p>Simple, family-friendly shopping.</p></div>
      </div>
      <div class="benefits">
        <div class="benefit"><span>👶</span><h3>Baby & Kids Focus</h3><p>Clothing selected for babies and children.</p></div>
        <div class="benefit"><span>🔐</span><h3>Registered Checkout</h3><p>Create your account and track your orders.</p></div>
        <div class="benefit"><span>💳</span><h3>COD & Online Payment</h3><p>Cash on Delivery + JazzCash, EasyPaisa, NayaPay, Bank Transfer.</p></div>
        <div class="benefit"><span>📍</span><h3>Lahore Based</h3><p>Main Market, Township Bazaar, Lahore, Pakistan.</p></div>
      </div>
    </section>
  `;
}

function renderShop(params) {
  const categories = state.store.categories || [];
  const selectedCat = params.get('category') || '';
  const q = (params.get('q') || '').trim();
  const minPrice = params.get('min');
  const maxPrice = params.get('max');
  const sort = params.get('sort') || 'newest';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);

  let products = [...(state.store.products || [])];

  if (selectedCat) {
    if (selectedCat === 'new-arrivals') products = products.filter(p => p.newArrival);
    else {
      const cat = categories.find(c => c.slug === selectedCat);
      products = cat ? products.filter(p => p.categoryId === cat.id) : products;
    }
  }

  if (q) {
    const term = q.toLowerCase();
    products = products.filter(p =>
      String(p.name || '').toLowerCase().includes(term) ||
      String(p.description || '').toLowerCase().includes(term)
    );
  }

  if (minPrice !== null && minPrice !== '') {
    const min = Number(minPrice);
    if (Number.isFinite(min)) products = products.filter(p => Number(p.price) >= min);
  }

  if (maxPrice !== null && maxPrice !== '') {
    const max = Number(maxPrice);
    if (Number.isFinite(max)) products = products.filter(p => Number(p.price) <= max);
  }

  if (sort === 'price-asc') products.sort((a, b) => Number(a.price) - Number(b.price));
  else if (sort === 'price-desc') products.sort((a, b) => Number(b.price) - Number(a.price));
  else if (sort === 'name') products.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  else products.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageProducts = products.slice((safePage - 1) * pageSize, safePage * pageSize);

  const catOptions = categories.map(c =>
    `<option value="${esc(c.slug)}" ${selectedCat === c.slug ? 'selected' : ''}>${esc(c.name)}</option>`
  ).join('');

  const pagination = Array.from({ length: totalPages }, (_, i) => i + 1).map(n => {
    const p = new URLSearchParams(params);
    p.set('page', String(n));
    if (n === safePage) return `<span class="current">${n}</span>`;
    return `<a href="#/shop?${p.toString()}">${n}</a>`;
  }).join('');

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / Shop</div>
    <div class="shop-layout">
      <form class="filters" id="shopFilters">
        <h3>Filters</h3>
        <label>Search
          <input name="q" value="${esc(q)}" placeholder="Product name...">
        </label>
        <label>Category
          <select name="category">
            <option value="">All Categories</option>
            ${catOptions}
          </select>
        </label>
        <label>Price range (PKR)
          <div class="price-inputs">
            <input name="min" type="number" min="0" value="${esc(minPrice || '')}" placeholder="Min">
            <input name="max" type="number" min="0" value="${esc(maxPrice || '')}" placeholder="Max">
          </div>
        </label>
        <label>Sort
          <select name="sort">
            <option value="newest" ${sort === 'newest' ? 'selected' : ''}>Newest</option>
            <option value="price-asc" ${sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
            <option value="price-desc" ${sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            <option value="name" ${sort === 'name' ? 'selected' : ''}>Name A–Z</option>
          </select>
        </label>
        <button class="btn btn-primary" type="submit">Apply Filters</button>
        <a class="btn btn-outline" href="#/shop">Clear</a>
      </form>

      <section>
        <div class="shop-top">
          <div>
            <h1>Shop</h1>
            <div class="result-count">${products.length} product(s) found</div>
          </div>
        </div>
        ${productGrid(pageProducts)}
        <div class="pagination">${pagination}</div>
      </section>
    </div>
  `;
}

function renderProduct(id) {
  const product = getProduct(id);
  if (!product) {
    appEl.innerHTML = '<div class="empty">Product not found. <a href="#/shop">Return to shop</a></div>';
    return;
  }

  const images = Array.isArray(product.images) && product.images.length ? product.images : ['/assets/product-placeholder.svg'];
  const mainImage = state.gallery[product.id] || images[0];

  const thumbs = images.map(src => `
    <button class="thumb" data-action="gallery" data-product="${esc(product.id)}" data-src="${esc(src)}">
      <img src="${esc(src)}" alt="${esc(product.name)}">
    </button>
  `).join('');

  const sizes = (product.sizes || []).filter(Boolean);
  const colors = (product.colors || []).filter(Boolean);
  const sizeOptions = sizes.length ? sizes.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('') : '<option value="">Default</option>';
  const colorOptions = colors.length ? colors.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') : '<option value="">Default</option>';

  const related = (state.store.products || []).filter(p => p.id !== product.id && p.available !== false && p.categoryId === product.categoryId).slice(0, 4);
  const fallbackRelated = related.length ? related : (state.store.products || []).filter(p => p.id !== product.id && p.available !== false).slice(0, 4);

  const disabled = product.available === false ? 'disabled' : '';
  const oldPrice = Number(product.oldPrice) > Number(product.price) ? `<span class="old-price">${fmt(product.oldPrice)}</span>` : '';

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / ${esc(product.name)}</div>
    <div class="product-detail">
      <div>
        <div class="gallery-main"><img id="mainImage" src="${esc(mainImage)}" alt="${esc(product.name)}"></div>
        <div class="thumbs">${thumbs}</div>
      </div>
      <div class="detail-info">
        <div class="product-cat">${esc(categoryName(product))}</div>
        <h1>${esc(product.name)}</h1>
        <div class="price-row">
          <span class="detail-price">${fmt(product.price)}</span>
          ${oldPrice}
        </div>
        ${product.available === false ? '<p><span class="badge badge-out">Out of Stock</span></p>' : ''}
        <p class="detail-desc">${esc(product.description || 'Product description will be added soon.')}</p>

        <div class="purchase-box" data-product-form="${esc(product.id)}">
          <div class="form-row">
            <label>Size<select name="size">${sizeOptions}</select></label>
            <label>Color<select name="color">${colorOptions}</select></label>
          </div>
          <label>Quantity
            <input name="qty" type="number" min="1" value="1" max="${Math.max(1, Number(product.stock) || 99)}">
          </label>
          <div class="purchase-actions">
            <button class="btn btn-primary" data-action="add-detail" ${disabled}>Add to Cart</button>
            <button class="btn btn-secondary" data-action="buy-now" ${disabled}>Buy Now</button>
          </div>
          <button class="btn btn-whatsapp" data-action="whatsapp-product" data-id="${esc(product.id)}">${ICONS.wa} Ask on WhatsApp</button>
        </div>
      </div>
    </div>

    <section class="section">
      <div class="section-head">
        <div><h2>Related Products</h2><p>More items you may like.</p></div>
      </div>
      ${productGrid(fallbackRelated)}
    </section>
  `;
}

function renderAbout() {
  const s = state.store.settings;
  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / About Us</div>
    <section class="section" style="margin-top:0">
      <div class="section-head">
        <div>
          <h2>About ${esc(s.businessName)}</h2>
          <p>${esc(s.shopName)} — Main Market, Township Bazaar, Lahore, Pakistan.</p>
        </div>
      </div>
      <div class="panel">
        <p><strong>${esc(s.businessName)}</strong> — ${esc(s.shopName)} is a baby and kids clothing business located at Main Market, Township Bazaar, Lahore, Pakistan. We provide practical, comfortable and attractive garments for babies and children.</p>
        <p>Our product range includes baby clothing and newborn dresses, baby suits and clothing sets, boys' shirts and trousers, girls' dresses and outfits, kids' casual wear, baby blankets, accessories and other baby and kids garments.</p>
        <p>Customers can register on the website, place orders directly and pay via Cash on Delivery, JazzCash, EasyPaisa, NayaPay or Bank Transfer. For online payments, customers upload a payment screenshot which our team verifies.</p>
      </div>
    </section>
  `;
}

function renderContact() {
  const s = state.store.settings;
  const waUrl = waLink(defaultWhatsAppMessage());
  const telUrl = `tel:${callNumber()}`;
  const mailUrl = `mailto:${emailAddress()}`;
  const fbUrl = facebookUrl();

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / Contact Us</div>
    <div class="contact-grid">
      <div class="info-box">
        <h2>Contact Us</h2>
        <p>Questions about sizes, products or your order? Contact us directly via WhatsApp, call, email or Facebook.</p>
        <div class="info-list">
          <div class="info-card">
            <div class="info-card-left">
              <span class="icon-btn wa">${ICONS.wa}</span>
              <div>
                <strong>WhatsApp Order & Inquiry</strong>
                <span class="val">${esc(s.whatsappNumber || '03260293919')}</span>
              </div>
            </div>
            <div class="info-actions">
              <a class="btn btn-whatsapp" href="${esc(waUrl)}" target="_blank" rel="noopener">Chat on WhatsApp</a>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-left">
              <span class="icon-btn call">${ICONS.call}</span>
              <div>
                <strong>Call for Orders / Information</strong>
                <span class="val">${esc(callNumber())}</span>
              </div>
            </div>
            <div class="info-actions">
              <a class="btn btn-outline" href="${esc(telUrl)}">Call Now</a>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-left">
              <span class="icon-btn mail">${ICONS.mail}</span>
              <div>
                <strong>Email</strong>
                <span class="val">${esc(emailAddress())}</span>
              </div>
            </div>
            <div class="info-actions">
              <a class="btn btn-outline" href="${esc(mailUrl)}">Send Email</a>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-left">
              <span class="icon-btn fb">${ICONS.fb}</span>
              <div>
                <strong>Facebook</strong>
                <span class="val">HAFIZ TRADERS</span>
              </div>
            </div>
            <div class="info-actions">
              <a class="btn btn-outline" href="${esc(fbUrl)}" target="_blank" rel="noopener">Visit Facebook</a>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-left">
              <span class="icon-btn call">${ICONS.pin}</span>
              <div>
                <strong>Business Location</strong>
                <span class="val">Main Market, Township Bazaar, Lahore, Pakistan.</span>
              </div>
            </div>
          </div>
        </div>

        <p class="muted"><strong>Business:</strong> ${esc(s.businessName)} — ${esc(s.shopName)}</p>
      </div>

      <div class="panel">
        <h2>Send a Message</h2>
        <form id="contactForm" class="form-grid">
          <div class="form-group">
            <label for="contactName">Your Name</label>
            <input id="contactName" name="name" required placeholder="Enter your name">
          </div>
          <div class="form-group">
            <label for="contactEmail">Email or Phone (optional)</label>
            <input id="contactEmail" name="email" placeholder="Enter email or phone">
          </div>
          <div class="form-group">
            <label for="contactMessage">Message</label>
            <textarea id="contactMessage" name="message" rows="5" required placeholder="How can we help?"></textarea>
          </div>
          <button class="btn btn-primary" type="submit">Send Message</button>
        </form>
      </div>
    </div>
  `;
}

function renderCart() {
  const details = cartDetails();
  const shipping = Number(state.store.settings.shippingFee) || 0;
  const subtotal = details.reduce((sum, item) => sum + item.lineTotal, 0);
  const total = subtotal + shipping;

  if (!details.length) {
    appEl.innerHTML = `
      <div class="breadcrumb"><a href="#/">Home</a> / Shopping Cart</div>
      <div class="empty">
        <h2>Your cart is empty</h2>
        <p>Add some baby and kids garments to your cart.</p>
        <a class="btn btn-primary" href="#/shop">Continue Shopping</a>
      </div>
    `;
    return;
  }

  const rows = details.map(item => `
    <div class="cart-item">
      <img class="cart-thumb" src="${esc(productImage(item.product))}" alt="${esc(item.product.name)}">
      <div>
        <h4>${esc(item.product.name)}</h4>
        <div class="cart-meta">
          ${item.size ? `Size: ${esc(item.size)} • ` : ''}
          ${item.color ? `Color: ${esc(item.color)} • ` : ''}
          ${fmt(item.product.price)} each
        </div>
        <div class="qty-control">
          <button data-action="qty-minus" data-index="${item.idx}" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button data-action="qty-plus" data-index="${item.idx}" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-btn" data-action="remove-cart" data-index="${item.idx}">Remove</button>
      </div>
      <div class="cart-line-total">${fmt(item.lineTotal)}</div>
    </div>
  `).join('');

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / Shopping Cart</div>
    <div class="cart-layout">
      <div class="panel">
        <h2>Shopping Cart</h2>
        ${rows}
      </div>
      <aside class="panel">
        <h3>Order Summary</h3>
        <div class="summary-row"><span>Subtotal</span><strong>${fmt(subtotal)}</strong></div>
        <div class="summary-row"><span>Shipping</span><strong>${fmt(shipping)}</strong></div>
        <div class="summary-row total"><span>Total</span><span>${fmt(total)}</span></div>
        <div class="summary-actions">
          <a class="btn btn-outline" href="#/shop">Continue Shopping</a>
          <a class="btn btn-primary" href="#/checkout">Proceed to Checkout</a>
        </div>
      </aside>
    </div>
  `;
}

function paymentAccountInfoHtml(method) {
  const pd = state.store?.settings?.paymentDetails || {};
  const m = String(method || '').toLowerCase();

  if (m.includes('jazzcash')) {
    const d = pd.jazzcash || {};
    return `
      <div class="pay-account-card">
        <strong>JazzCash Account</strong><br>
        Account Title: ${esc(d.accountTitle || 'HAFIZ TRADERS')}<br>
        Number: <strong>${esc(d.accountNumber || 'Admin Settings me set karein')}</strong><br>
        <span class="muted">${esc(d.note || '')}</span>
      </div>
    `;
  }
  if (m.includes('easypaisa')) {
    const d = pd.easypaisa || {};
    return `
      <div class="pay-account-card">
        <strong>EasyPaisa Account</strong><br>
        Account Title: ${esc(d.accountTitle || 'HAFIZ TRADERS')}<br>
        Number: <strong>${esc(d.accountNumber || 'Admin Settings me set karein')}</strong><br>
        <span class="muted">${esc(d.note || '')}</span>
      </div>
    `;
  }
  if (m.includes('nayapay') || m.includes('naya pay')) {
    const d = pd.nayapay || {};
    return `
      <div class="pay-account-card">
        <strong>NayaPay Account</strong><br>
        Account Title: ${esc(d.accountTitle || 'HAFIZ TRADERS')}<br>
        Number: <strong>${esc(d.accountNumber || 'Admin Settings me set karein')}</strong><br>
        <span class="muted">${esc(d.note || '')}</span>
      </div>
    `;
  }
  if (m.includes('bank')) {
    const d = pd.bank || {};
    return `
      <div class="pay-account-card">
        <strong>Bank Transfer Details</strong><br>
        Bank: ${esc(d.bankName || 'Admin Settings me set karein')}<br>
        Account Title: ${esc(d.accountTitle || 'HAFIZ TRADERS')}<br>
        Account #: <strong>${esc(d.accountNumber || 'Admin Settings me set karein')}</strong><br>
        IBAN: <strong>${esc(d.iban || 'Admin Settings me set karein')}</strong><br>
        <span class="muted">${esc(d.note || '')}</span>
      </div>
    `;
  }
  return '';
}

function isOnlinePaymentMethod(method) {
  const m = String(method || '').toLowerCase();
  if (!m) return false;
  return !m.includes('cash on delivery') && m !== 'cod';
}

function renderCheckout() {
  const details = cartDetails();
  if (!details.length) {
    appEl.innerHTML = `
      <div class="empty">
        <h2>Checkout</h2>
        <p>Your cart is empty. Add products before checkout.</p>
        <a class="btn btn-primary" href="#/shop">Go to Shop</a>
      </div>
    `;
    return;
  }

  if (!state.user) {
    appEl.innerHTML = `
      <div class="login-box">
        <h1>Login Required</h1>
        <p class="muted">Order place karne se pehle website par <strong>Register</strong> ya <strong>Login</strong> karna zaroori hai.</p>
        <div class="summary-actions">
          <a class="btn btn-primary" href="#/login?next=checkout">Login</a>
          <a class="btn btn-outline" href="#/register?next=checkout">Create Account / Register</a>
          <a class="btn btn-outline" href="#/cart">Back to Cart</a>
        </div>
      </div>
    `;
    return;
  }

  const shipping = Number(state.store.settings.shippingFee) || 0;
  const subtotal = details.reduce((sum, item) => sum + item.lineTotal, 0);
  const total = subtotal + shipping;
  const methods = state.store.settings.paymentMethods || ['Cash on Delivery'];
  const defaultMethod = methods[0] || 'Cash on Delivery';

  const summaryItems = details.map(item => `
    <div class="summary-row">
      <span>${esc(item.product.name)} × ${item.qty}${item.size ? ` (${esc(item.size)})` : ''}${item.color ? ` (${esc(item.color)})` : ''}</span>
      <strong>${fmt(item.lineTotal)}</strong>
    </div>
  `).join('');

  const methodOptions = methods.map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join('');
  const initialOnline = isOnlinePaymentMethod(defaultMethod);

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / <a href="#/cart">Cart</a> / Checkout</div>
    <div class="checkout-layout">
      <form id="checkoutForm" class="panel form-grid" enctype="multipart/form-data">
        <h2>Delivery Details</h2>
        <div class="form-grid two">
          <div class="form-group">
            <label for="coName">Customer Name</label>
            <input id="coName" name="name" required value="${esc(state.user.name)}">
          </div>
          <div class="form-group">
            <label for="coEmail">Email</label>
            <input id="coEmail" name="email" type="email" required value="${esc(state.user.email)}">
          </div>
          <div class="form-group">
            <label for="coPhone">Mobile Number</label>
            <input id="coPhone" name="phone" required value="${esc(state.user.phone)}">
          </div>
          <div class="form-group">
            <label for="coCity">City</label>
            <input id="coCity" name="city" required placeholder="City" value="Lahore">
          </div>
        </div>
        <div class="form-group">
          <label for="coAddress">Complete Delivery Address</label>
          <textarea id="coAddress" name="address" rows="3" required placeholder="House, street, area"></textarea>
        </div>

        <div class="form-group">
          <label for="coPayment">Payment Method</label>
          <select id="coPayment" name="paymentMethod">${methodOptions}</select>
        </div>

        <div id="paymentOnlineBox" class="payment-details-box" style="display:${initialOnline ? 'grid' : 'none'}">
          <h4>Online Payment Instructions (Lazmi)</h4>
          <p>Neeche diye gaye account mein total <strong>${fmt(total)}</strong> transfer karein. Payment karne ke baad <strong>screenshot lazmi upload karein</strong>, taake admin payment verify kar sake.</p>
          <div id="paymentAccountInfo">${paymentAccountInfoHtml(defaultMethod)}</div>
          <div class="proof-note">
            ⚠️ Payment Screenshot upload karna lazmi hai. Bina screenshot order confirm nahi hoga.
          </div>
          <div class="form-group">
            <label for="coPaymentProof" class="file-required">Payment Screenshot (Mandatory for online payment) *</label>
            <input id="coPaymentProof" name="paymentProof" type="file" accept="image/*" ${initialOnline ? 'required' : ''}>
            <span class="muted">JPG / PNG screenshot upload karein (max 5MB).</span>
          </div>
        </div>

        <button class="btn btn-primary" type="submit">Place Order (Website par confirm)</button>
        <p class="muted">Order place karne par website par save hoga aur Admin Panel me notification jayegi. WhatsApp automatically open nahi hoga — zaroorat ho to alag se WhatsApp chat button use karein.</p>
      </form>

      <aside class="panel">
        <h2>Order Summary</h2>
        ${summaryItems}
        <div class="summary-row"><span>Subtotal</span><strong>${fmt(subtotal)}</strong></div>
        <div class="summary-row"><span>Shipping</span><strong>${fmt(shipping)}</strong></div>
        <div class="summary-row total"><span>Total</span><span>${fmt(total)}</span></div>
        <div class="summary-actions">
          <a class="btn btn-outline" href="#/cart">Back to Cart</a>
        </div>
      </aside>
    </div>
  `;
}

function renderLogin(params) {
  const next = params.get('next') || '';
  appEl.innerHTML = `
    <div class="login-box">
      <h1>Customer Login</h1>
      <p class="muted">Order karne aur apne orders dekhne ke liye login karein.</p>
      <form id="customerLoginForm" class="form-grid">
        <input type="hidden" name="next" value="${esc(next)}">
        <div class="form-group">
          <label for="loginEmail">Email</label>
          <input id="loginEmail" name="email" type="email" required placeholder="Your email">
        </div>
        <div class="form-group">
          <label for="loginPassword">Password</label>
          <input id="loginPassword" name="password" type="password" required placeholder="Your password">
        </div>
        <button class="btn btn-primary" type="submit">Login</button>
        <a class="btn btn-outline" href="#/register${next ? '?next=' + encodeURIComponent(next) : ''}">New Customer? Register</a>
      </form>
    </div>
  `;
}

function renderRegister(params) {
  const next = params.get('next') || '';
  appEl.innerHTML = `
    <div class="login-box">
      <h1>Create Customer Account</h1>
      <p class="muted">Website par order karne ke liye register karna zaroori hai.</p>
      <form id="customerRegisterForm" class="form-grid">
        <input type="hidden" name="next" value="${esc(next)}">
        <div class="form-group">
          <label for="regName">Full Name</label>
          <input id="regName" name="name" required placeholder="Your full name">
        </div>
        <div class="form-group">
          <label for="regEmail">Email</label>
          <input id="regEmail" name="email" type="email" required placeholder="Your email">
        </div>
        <div class="form-group">
          <label for="regPhone">Mobile Number</label>
          <input id="regPhone" name="phone" required placeholder="e.g. 03XXXXXXXXX">
        </div>
        <div class="form-group">
          <label for="regPassword">Password (min 4 characters)</label>
          <input id="regPassword" name="password" type="password" required minlength="4" placeholder="Create password">
        </div>
        <button class="btn btn-primary" type="submit">Register</button>
        <a class="btn btn-outline" href="#/login${next ? '?next=' + encodeURIComponent(next) : ''}">Already have account? Login</a>
      </form>
    </div>
  `;
}

async function renderAccount() {
  if (!state.user) {
    location.hash = '#/login?next=account';
    return;
  }

  let orders = [];
  try {
    const data = await api('/api/my-orders');
    orders = data.orders || [];
  } catch (err) {
    toast(err.message);
  }

  const statusClass = ps => {
    if (ps === 'Paid / Verified') return 'paid';
    if (ps === 'Rejected / Not Received') return 'rejected';
    if (ps === 'Pending Verification') return 'pending';
    return '';
  };

  const ordersHtml = orders.length
    ? orders.map(o => {
        const items = o.items.map(it => `<li>${esc(it.name)}${it.size ? ` (${esc(it.size)})` : ''}${it.color ? ` (${esc(it.color)})` : ''} × ${it.qty} — ${fmt(it.lineTotal)}</li>`).join('');
        return `
          <div class="order-history-card">
            <div class="order-history-head">
              <div>
                <strong>Order ${esc(o.id)}</strong>
                <div class="muted">${esc(new Date(o.createdAt).toLocaleString())}</div>
              </div>
              <div>
                <span class="status-pill">${esc(o.status)}</span>
                <span class="status-pill ${statusClass(o.paymentStatus)}">${esc(o.paymentMethod)} — ${esc(o.paymentStatus)}</span>
              </div>
            </div>
            <ul class="order-items">${items}</ul>
            <div><strong>Total:</strong> ${fmt(o.total)}</div>
            ${o.paymentProof ? `<div style="margin-top:8px"><a href="${esc(o.paymentProof)}" target="_blank" rel="noopener"><img src="${esc(o.paymentProof)}" alt="Payment proof" class="proof-thumb"></a></div>` : ''}
          </div>
        `;
      }).join('')
    : '<div class="empty">Abhi tak koi order nahi kiya.</div>';

  appEl.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> / My Account</div>
    <div class="admin-head" style="margin-bottom:16px">
      <div>
        <h1>My Account</h1>
        <p class="muted">${esc(state.user.name)} • ${esc(state.user.email)} • ${esc(state.user.phone)}</p>
      </div>
      <button class="btn btn-outline" data-action="customer-logout">Logout</button>
    </div>
    <div class="panel">
      <h2>My Orders</h2>
      ${ordersHtml}
    </div>
  `;
}

function buildOrderMessage(order) {
  const lines = [];
  lines.push(`Order: ${order.id}`);
  lines.push(`Customer: ${order.customer.name}`);
  lines.push(`Email: ${order.customer.email}`);
  lines.push(`Contact: ${order.customer.phone}`);
  lines.push(`Address: ${order.customer.address}, ${order.customer.city}`);
  lines.push('');
  order.items.forEach(item => {
    let meta = '';
    if (item.size) meta += ` Size: ${item.size}`;
    if (item.color) meta += ` Color: ${item.color}`;
    lines.push(`- ${item.name}${meta} × ${item.qty} = ${fmt(item.price * item.qty)}`);
  });
  lines.push(`Total: ${fmt(order.total)}`);
  lines.push(`Payment: ${order.paymentMethod}`);
  return lines.join('\n');
}

async function checkAdmin() {
  try { await api('/api/admin/me'); return true; }
  catch { return false; }
}

async function pollAdminNotifications(silent = true) {
  if (!state.admin || !document.body.classList.contains('admin-mode')) return;
  try {
    const data = await api('/api/admin/notifications');
    const newUnread = Number(data.unreadCount || 0);
    state.notifications = data.notifications || [];
    state.unreadCount = newUnread;

    if (!silent && newUnread > state.lastUnreadCount) {
      toast('🔔 Naya order ya message website par aaya hai!');
    }
    state.lastUnreadCount = newUnread;

    updateBellUI();
  } catch {}
}

function updateBellUI() {
  const badge = document.getElementById('bellBadge');
  const panel = document.getElementById('notifPanel');
  if (badge) {
    if (state.unreadCount > 0) {
      badge.style.display = 'grid';
      badge.textContent = state.unreadCount;
    } else {
      badge.style.display = 'none';
    }
  }
  if (panel && state.notifOpen) {
    panel.innerHTML = notifPanelHtml();
  }
}

function notifPanelHtml() {
  const items = state.notifications.length
    ? state.notifications.map(n => `
        <div class="notif-item ${n.read ? '' : 'unread'}">
          <strong>${esc(n.title || 'Notification')}</strong>
          <div>${esc(n.message || '')}</div>
          <small>${esc(new Date(n.createdAt).toLocaleString())}</small>
        </div>
      `).join('')
    : '<div class="notif-item">Koi notification nahi.</div>';

  return `
    <div class="notif-head">
      <strong>Notifications</strong>
      <button class="small-link" data-action="mark-notifs-read">Mark all read</button>
    </div>
    ${items}
  `;
}

async function renderAdmin(params) {
  document.body.classList.add('admin-mode');

  if (!state.admin) state.admin = await checkAdmin();

  if (!state.admin) {
    appEl.innerHTML = `
      <div class="login-box">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
          <img src="/assets/logo.jpg" alt="HAFIZ TRADERS" style="width:60px;height:60px;border-radius:50%;object-fit:contain;border:2px solid #e6f7f9">
          <div>
            <h1 style="margin:0;font-size:22px">HAFIZ TRADERS Admin</h1>
            <p class="muted" style="margin:0">Separate Admin Panel</p>
          </div>
        </div>
        <p class="muted">Enter the admin password configured in the server environment variable <strong>ADMIN_PASSWORD</strong>.</p>
        <form id="adminLoginForm" class="form-grid">
          <div class="form-group">
            <label for="adminPassword">Password</label>
            <input id="adminPassword" name="password" type="password" required placeholder="Admin password">
          </div>
          <button class="btn btn-primary" type="submit">Login</button>
        </form>
        <a class="admin-back-link" href="/">← Back to Website</a>
      </div>
    `;
    return;
  }

  try {
    state.adminStore = await api('/api/admin/store');
    const notifData = await api('/api/admin/notifications');
    state.notifications = notifData.notifications || [];
    state.unreadCount = Number(notifData.unreadCount || 0);
    if (state.lastUnreadCount === 0) state.lastUnreadCount = state.unreadCount;
  } catch (err) {
    state.admin = false;
    toast(err.message);
    await renderAdmin(params);
    return;
  }

  const tab = params.get('tab') || 'products';
  const store = state.adminStore;

  const tabs = [['products', 'Products'], ['categories', 'Categories'], ['orders', 'Orders'], ['settings', 'Settings']]
    .map(([key, label]) => `<a href="#/admin?tab=${key}" class="${tab === key ? 'active' : ''}">${label}</a>`)
    .join('');

  let content = '';
  if (tab === 'products') content = adminProductsTab(store);
  else if (tab === 'categories') content = adminCategoriesTab(store);
  else if (tab === 'orders') content = adminOrdersTab(store);
  else content = adminSettingsTab(store);

  appEl.innerHTML = `
    <section class="admin">
      <div class="admin-topbar">
        <div class="admin-brand">
          <img src="/assets/logo.jpg" alt="HAFIZ TRADERS logo">
          <div>
            <strong>HAFIZ TRADERS</strong>
            <span>Admin Management Panel</span>
          </div>
        </div>
        <div class="admin-top-actions">
          <div class="admin-bell-wrap">
            <button class="admin-bell" data-action="toggle-notifs" title="Notifications">
              🔔
              <span class="bell-badge" id="bellBadge" style="display:${state.unreadCount ? 'grid' : 'none'}">${state.unreadCount}</span>
            </button>
            <div class="notif-panel" id="notifPanel" style="display:${state.notifOpen ? 'block' : 'none'}">
              ${notifPanelHtml()}
            </div>
          </div>
          <a class="btn btn-outline" href="/">← View Website</a>
          <button class="btn btn-primary" data-action="admin-logout">Logout</button>
        </div>
      </div>

      <div class="admin-head" style="margin-top:8px">
        <div>
          <h1>Admin Dashboard</h1>
          <p class="muted">Orders website par receive hote hain. Naye order par 🔔 notification aayegi.</p>
        </div>
      </div>
      <div class="admin-tabs">${tabs}</div>
      <div class="admin-content">${content}</div>
    </section>
  `;
}

function checkField(name, label, checked) {
  return `
    <label>
      <input type="hidden" name="${name}" value="false">
      <input type="checkbox" name="${name}" value="true" ${checked ? 'checked' : ''}>
      ${label}
    </label>
  `;
}

function adminProductsTab(store) {
  const editing = state.editingProduct === 'new' ? {} : store.products.find(p => p.id === state.editingProduct);
  const form = state.editingProduct ? adminProductForm(editing, store) : '';

  const rows = store.products.map(product => {
    const cat = store.categories.find(c => c.id === product.categoryId);
    return `
      <tr>
        <td><img class="table-thumb" src="${esc(productImage(product))}" alt=""></td>
        <td><strong>${esc(product.name)}</strong><br><span class="muted">${esc(cat ? cat.name : 'No category')}</span></td>
        <td>${fmt(product.price)}</td>
        <td>${Number(product.stock) || 0}</td>
        <td>${product.available === false ? 'No' : 'Yes'}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-outline" data-action="edit-product" data-id="${esc(product.id)}">Edit</button>
            <button class="btn btn-outline" data-action="delete-product" data-id="${esc(product.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="admin-head" style="margin-bottom:14px">
      <button class="btn btn-primary" data-action="new-product">+ Add Product</button>
    </div>
    ${form}
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Image</th><th>Product</th><th>Price</th><th>Stock</th><th>Available</th><th>Actions</th></tr>
        </thead>
        <tbody>${rows || '<tr><td colspan="6">No products yet.</td></tr>'}</tbody>
      </table>
    </div>
  `;
}

function adminProductForm(product, store) {
  const isEdit = !!(product && product.id);
  const p = product || {};
  const catOptions = store.categories.map(c => `<option value="${esc(c.id)}" ${p.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');

  return `
    <form id="productForm" class="admin-form" data-id="${isEdit ? esc(p.id) : ''}">
      <h3>${isEdit ? 'Edit Product' : 'Add Product'}</h3>
      <div class="form-grid two">
        <div class="form-group">
          <label>Product Name</label>
          <input name="name" required value="${esc(p.name || '')}">
        </div>
        <div class="form-group">
          <label>Category</label>
          <select name="categoryId" required>${catOptions}</select>
        </div>
        <div class="form-group">
          <label>Price (PKR)</label>
          <input name="price" type="number" min="0" required value="${esc(p.price ?? '')}">
        </div>
        <div class="form-group">
          <label>Old Price (optional)</label>
          <input name="oldPrice" type="number" min="0" value="${esc(p.oldPrice ?? '')}">
        </div>
        <div class="form-group">
          <label>Stock</label>
          <input name="stock" type="number" min="0" value="${esc(p.stock ?? 0)}">
        </div>
        <div class="form-group">
          <label>Available</label>
          <div class="check-row">${checkField('available', 'Available for sale', p.available !== false)}</div>
        </div>
        <div class="form-group full">
          <label>Description</label>
          <textarea name="description" rows="4">${esc(p.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label>Sizes (comma separated)</label>
          <input name="sizes" value="${esc((p.sizes || []).join(', '))}" placeholder="0-3M, 3-6M, 6-9M">
        </div>
        <div class="form-group">
          <label>Colors (comma separated)</label>
          <input name="colors" value="${esc((p.colors || []).join(', '))}" placeholder="Blue, Pink, Cream">
        </div>
        <div class="form-group full">
          <label>Upload Product Images (multiple allowed)</label>
          <input name="images" type="file" accept="image/*" multiple>
          <span class="muted">Images are uploaded to /public/uploads. On edit, new images are added to existing images.</span>
        </div>
        <div class="check-row full">
          ${checkField('featured', 'Featured', !!p.featured)}
          ${checkField('bestSeller', 'Best Seller', !!p.bestSeller)}
          ${checkField('newArrival', 'New Arrival', !!p.newArrival)}
        </div>
      </div>
      <div class="table-actions">
        <button class="btn btn-primary" type="submit">${isEdit ? 'Save Changes' : 'Add Product'}</button>
        <button class="btn btn-outline" type="button" data-action="cancel-product">Cancel</button>
      </div>
    </form>
  `;
}

function adminCategoriesTab(store) {
  const rows = store.categories.map(cat => {
    const count = store.products.filter(p => p.categoryId === cat.id).length;
    return `
      <tr>
        <td><strong>${esc(cat.name)}</strong></td>
        <td>${esc(cat.slug)}</td>
        <td>${count}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-outline" data-action="edit-category" data-id="${esc(cat.id)}" data-name="${esc(cat.name)}">Edit</button>
            <button class="btn btn-outline" data-action="delete-category" data-id="${esc(cat.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <form id="categoryForm" class="admin-form">
      <h3>Add Category</h3>
      <div class="form-grid two">
        <div class="form-group">
          <label>Category Name</label>
          <input name="name" required placeholder="e.g. Winter Collection">
        </div>
      </div>
      <div class="table-actions">
        <button class="btn btn-primary" type="submit">Add Category</button>
      </div>
    </form>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Slug</th><th>Products</th><th>Actions</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4">No categories.</td></tr>'}</tbody>
      </table>
    </div>
  `;
}

function adminOrdersTab(store) {
  if (!store.orders.length) {
    return '<div class="empty">No orders yet. Customers ke placed orders yahan show honge.</div>';
  }

  const statuses = ['New', 'Confirmed', 'Packed', 'Delivered', 'Cancelled'];
  const payStatuses = ['Cash on Delivery', 'Pending Verification', 'Paid / Verified', 'Rejected / Not Received'];

  return store.orders.map(order => {
    const options = statuses.map(status =>
      `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`
    ).join('');

    const payOptions = payStatuses.map(ps =>
      `<option value="${ps}" ${(order.paymentStatus || 'Pending Verification') === ps ? 'selected' : ''}>${ps}</option>`
    ).join('');

    const items = order.items.map(item => {
      const meta = [item.size ? `Size: ${item.size}` : '', item.color ? `Color: ${item.color}` : ''].filter(Boolean).join(', ');
      return `<li>${esc(item.name)}${meta ? ` (${esc(meta)})` : ''} × ${item.qty} — ${fmt(item.lineTotal)}</li>`;
    }).join('');

    return `
      <div class="order-card">
        <div class="order-head">
          <div>
            <h3>${esc(order.id)}</h3>
            <div class="muted">${esc(new Date(order.createdAt).toLocaleString())}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <label style="font-size:12px;font-weight:800;color:#0b2b4a">Order Status
              <select data-order-status="${esc(order.id)}">${options}</select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0b2b4a">Payment Status
              <select data-order-payment="${esc(order.id)}">${payOptions}</select>
            </label>
          </div>
        </div>
        <div><strong>Customer:</strong> ${esc(order.customer.name)} • ${esc(order.customer.email || '')} • ${esc(order.customer.phone)}</div>
        <div><strong>Address:</strong> ${esc(order.customer.address)}, ${esc(order.customer.city)}</div>
        <div><strong>Payment Method:</strong> ${esc(order.paymentMethod)}</div>
        <ul class="order-items">${items}</ul>
        <div><strong>Total:</strong> ${fmt(order.total)}</div>
        ${order.paymentProof ? `
          <div style="margin-top:10px">
            <strong>Payment Screenshot:</strong><br>
            <a href="${esc(order.paymentProof)}" target="_blank" rel="noopener">
              <img class="proof-thumb" src="${esc(order.paymentProof)}" alt="Payment proof">
            </a>
          </div>
        ` : '<div class="muted" style="margin-top:6px">No payment screenshot uploaded (COD or pending).</div>'}
      </div>
    `;
  }).join('');
}

function adminSettingsTab(store) {
  const s = store.settings;
  const paymentMethods = (s.paymentMethods || []).join('\n');
  const pd = s.paymentDetails || {};
  const jc = pd.jazzcash || {};
  const ep = pd.easypaisa || {};
  const np = pd.nayapay || {};
  const bk = pd.bank || {};

  return `
    <form id="settingsForm" class="admin-form">
      <h3>Store Settings</h3>
      <div class="form-grid two">
        <div class="form-group">
          <label>Business Name</label>
          <input name="businessName" value="${esc(s.businessName || '')}">
        </div>
        <div class="form-group">
          <label>Shop Name</label>
          <input name="shopName" value="${esc(s.shopName || '')}">
        </div>
        <div class="form-group">
          <label>WhatsApp Number</label>
          <input name="whatsappNumber" value="${esc(s.whatsappNumber || '03260293919')}">
        </div>
        <div class="form-group">
          <label>Call / Phone Number</label>
          <input name="phone" value="${esc(s.phone || '03224856601')}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input name="email" value="${esc(s.email || 'hafizalihamza343@gmail.com')}">
        </div>
        <div class="form-group">
          <label>Shipping Fee (PKR)</label>
          <input name="shippingFee" type="number" min="0" value="${esc(s.shippingFee ?? 0)}">
        </div>
        <div class="form-group full">
          <label>Address</label>
          <input name="address" value="${esc(s.address || 'Main Market, Township Bazaar, Lahore, Pakistan.')}">
        </div>
        <div class="form-group full">
          <label>Facebook Link</label>
          <input name="facebook" value="${esc(s.social?.facebook || 'https://www.facebook.com/share/1EUhHXUo68/')}">
        </div>
        <div class="form-group full">
          <label>Payment Methods (one per line)</label>
          <textarea name="paymentMethods" rows="5">${esc(paymentMethods)}</textarea>
          <span class="muted">Maslan: Cash on Delivery, JazzCash, EasyPaisa, NayaPay, Bank Transfer</span>
        </div>
      </div>

      <h3 style="margin-top:10px">Online Payment Account Details (Customer ko checkout par dikhenge)</h3>
      <div class="form-grid two">
        <div class="form-group">
          <label>JazzCash Account Title</label>
          <input name="jc_title" value="${esc(jc.accountTitle || '')}">
        </div>
        <div class="form-group">
          <label>JazzCash Number</label>
          <input name="jc_number" value="${esc(jc.accountNumber || '')}">
        </div>
        <div class="form-group full">
          <label>JazzCash Note</label>
          <input name="jc_note" value="${esc(jc.note || '')}">
        </div>

        <div class="form-group">
          <label>EasyPaisa Account Title</label>
          <input name="ep_title" value="${esc(ep.accountTitle || '')}">
        </div>
        <div class="form-group">
          <label>EasyPaisa Number</label>
          <input name="ep_number" value="${esc(ep.accountNumber || '')}">
        </div>
        <div class="form-group full">
          <label>EasyPaisa Note</label>
          <input name="ep_note" value="${esc(ep.note || '')}">
        </div>

        <div class="form-group">
          <label>NayaPay Account Title</label>
          <input name="np_title" value="${esc(np.accountTitle || '')}">
        </div>
        <div class="form-group">
          <label>NayaPay Number</label>
          <input name="np_number" value="${esc(np.accountNumber || '')}">
        </div>
        <div class="form-group full">
          <label>NayaPay Note</label>
          <input name="np_note" value="${esc(np.note || '')}">
        </div>

        <div class="form-group">
          <label>Bank Name</label>
          <input name="bk_bank" value="${esc(bk.bankName || '')}">
        </div>
        <div class="form-group">
          <label>Bank Account Title</label>
          <input name="bk_title" value="${esc(bk.accountTitle || '')}">
        </div>
        <div class="form-group">
          <label>Bank Account Number</label>
          <input name="bk_number" value="${esc(bk.accountNumber || '')}">
        </div>
        <div class="form-group">
          <label>Bank IBAN</label>
          <input name="bk_iban" value="${esc(bk.iban || '')}">
        </div>
        <div class="form-group full">
          <label>Bank Note</label>
          <input name="bk_note" value="${esc(bk.note || '')}">
        </div>
      </div>

      <div class="table-actions">
        <button class="btn btn-primary" type="submit">Save Settings</button>
      </div>
    </form>
  `;
}

async function route() {
  const isAdminPath = location.pathname.replace(/\/+$/, '') === '/admin';
  const rawHash = location.hash.slice(1) || '';

  let path, queryString = '';

  if (isAdminPath) {
    path = '/admin';
    if (rawHash.startsWith('/admin')) {
      const parts = rawHash.split('?');
      queryString = parts[1] || '';
    } else if (rawHash.includes('?')) {
      queryString = rawHash.split('?')[1] || '';
    }
  } else {
    const full = rawHash || '/';
    [path, queryString = ''] = full.split('?');
  }

  const params = new URLSearchParams(queryString);
  const isAdminRoute = isAdminPath || path === '/admin';

  document.body.classList.toggle('admin-mode', isAdminRoute);

  if (isAdminRoute) {
    headerEl.style.display = 'none';
    footerEl.style.display = 'none';
    renderFloatingWhatsApp();
    await renderAdmin(params);
    if (notifTimer) clearInterval(notifTimer);
    notifTimer = setInterval(() => pollAdminNotifications(false), 10000);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  if (notifTimer) {
    clearInterval(notifTimer);
    notifTimer = null;
  }

  headerEl.style.display = '';
  footerEl.style.display = '';
  renderFloatingWhatsApp();

  document.querySelectorAll('.main-nav a').forEach(a => {
    const href = a.getAttribute('href');
    const active = href === '#/' ? path === '/' : path.startsWith(href.replace('#', ''));
    a.classList.toggle('active', active);
  });

  window.scrollTo({ top: 0, behavior: 'instant' });

  if (path === '/' || path === '') renderHome();
  else if (path === '/shop') renderShop(params);
  else if (path.startsWith('/product/')) renderProduct(decodeURIComponent(path.split('/')[2] || ''));
  else if (path === '/about') renderAbout();
  else if (path === '/contact') renderContact();
  else if (path === '/cart') renderCart();
  else if (path === '/checkout') renderCheckout();
  else if (path === '/login') renderLogin(params);
  else if (path === '/register') renderRegister(params);
  else if (path === '/account') await renderAccount();
  else appEl.innerHTML = '<div class="empty">Page not found. <a href="#/">Go to homepage</a></div>';
}

document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'toggle-menu') {
    document.getElementById('mainNav')?.classList.toggle('open');
    return;
  }
  if (action === 'customer-logout') {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    state.user = null;
    renderHeaderFooter();
    location.hash = '#/';
    toast('Logged out.');
    return;
  }
  if (action === 'whatsapp-product') {
    const product = getProduct(btn.dataset.id);
    if (!product) return;
    window.open(waLink(`Assalam-o-Alaikum! I visited the HAFIZ TRADERS website and I am interested in: ${product.name} — ${fmt(product.price)}.`), '_blank', 'noopener');
    return;
  }
  if (action === 'add-cart') { addToCart(btn.dataset.id, 1); return; }
  if (action === 'gallery') {
    state.gallery[btn.dataset.product] = btn.dataset.src;
    const main = document.getElementById('mainImage');
    if (main) main.src = btn.dataset.src;
    return;
  }
  if (action === 'add-detail' || action === 'buy-now') {
    const box = btn.closest('[data-product-form]');
    if (!box) return;
    const qty = box.querySelector('[name="qty"]')?.value || 1;
    const size = box.querySelector('[name="size"]')?.value || '';
    const color = box.querySelector('[name="color"]')?.value || '';
    addToCart(box.dataset.productForm, qty, size, color);
    if (action === 'buy-now') location.hash = '#/checkout';
    return;
  }
  if (action === 'qty-minus' || action === 'qty-plus') {
    const idx = Number(btn.dataset.index);
    const item = state.cart[idx];
    if (!item) return;
    const product = getProduct(item.productId);
    const max = product && Number(product.stock) > 0 ? Number(product.stock) : 999;
    item.qty = Math.max(1, Math.min(max, Number(item.qty || 1) + (action === 'qty-plus' ? 1 : -1)));
    saveCart();
    renderCart();
    return;
  }
  if (action === 'remove-cart') {
    state.cart.splice(Number(btn.dataset.index), 1);
    saveCart();
    renderCart();
    return;
  }
  if (action === 'new-product') { state.editingProduct = 'new'; await renderAdmin(new URLSearchParams('tab=products')); return; }
  if (action === 'edit-product') { state.editingProduct = btn.dataset.id; await renderAdmin(new URLSearchParams('tab=products')); return; }
  if (action === 'cancel-product') { state.editingProduct = null; await renderAdmin(new URLSearchParams('tab=products')); return; }
  if (action === 'delete-product') {
    if (!confirm('Delete this product?')) return;
    try {
      await api('/api/admin/products/' + encodeURIComponent(btn.dataset.id), { method: 'DELETE' });
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=products'));
      toast('Product deleted.');
    } catch (err) { toast(err.message); }
    return;
  }
  if (action === 'edit-category') {
    const name = prompt('Category name:', btn.dataset.name || '');
    if (!name) return;
    try {
      await api('/api/admin/categories/' + encodeURIComponent(btn.dataset.id), {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name })
      });
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=categories'));
      toast('Category updated.');
    } catch (err) { toast(err.message); }
    return;
  }
  if (action === 'delete-category') {
    if (!confirm('Delete this category?')) return;
    try {
      await api('/api/admin/categories/' + encodeURIComponent(btn.dataset.id), { method: 'DELETE' });
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=categories'));
      toast('Category deleted.');
    } catch (err) { toast(err.message); }
    return;
  }
  if (action === 'toggle-notifs') {
    state.notifOpen = !state.notifOpen;
    const panel = document.getElementById('notifPanel');
    if (panel) {
      panel.style.display = state.notifOpen ? 'block' : 'none';
      panel.innerHTML = notifPanelHtml();
    }
    return;
  }
  if (action === 'mark-notifs-read') {
    try {
      await api('/api/admin/notifications/read', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      await pollAdminNotifications(true);
      state.notifOpen = false;
      const panel = document.getElementById('notifPanel');
      if (panel) panel.style.display = 'none';
    } catch (err) { toast(err.message); }
    return;
  }
  if (action === 'admin-logout') {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch {}
    state.admin = false;
    document.body.classList.remove('admin-mode');
    location.href = '/';
  }
});

document.addEventListener('submit', async e => {
  const form = e.target;

  if (form.id === 'shopFilters') {
    e.preventDefault();
    const fd = new FormData(form);
    const p = new URLSearchParams();
    for (const [key, value] of fd.entries()) {
      if (String(value || '').trim()) p.set(key, String(value).trim());
    }
    location.hash = '#/shop' + (p.toString() ? '?' + p.toString() : '');
    return;
  }

  if (form.id === 'customerRegisterForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const next = fd.get('next') || '';
    try {
      const data = await api('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          password: fd.get('password')
        })
      });
      state.user = data.user;
      renderHeaderFooter();
      toast('Account ban gaya! Welcome.');
      if (next === 'checkout') location.hash = '#/checkout';
      else if (next === 'account') location.hash = '#/account';
      else location.hash = '#/';
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'customerLoginForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const next = fd.get('next') || '';
    try {
      const data = await api('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') })
      });
      state.user = data.user;
      renderHeaderFooter();
      toast('Login ho gaya.');
      if (next === 'checkout') location.hash = '#/checkout';
      else if (next === 'account') location.hash = '#/account';
      else location.hash = '#/';
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'adminLoginForm') {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await api('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: fd.get('password') })
      });
      state.admin = true;
      await renderAdmin(new URLSearchParams('tab=products'));
      toast('Logged in.');
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'productForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const id = form.dataset.id;
    const url = id ? `/api/admin/products/${encodeURIComponent(id)}` : '/api/admin/products';
    try {
      await api(url, { method: id ? 'PUT' : 'POST', body: fd });
      state.editingProduct = null;
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=products'));
      toast('Product saved.');
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'categoryForm') {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await api('/api/admin/categories', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fd.get('name') })
      });
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=categories'));
      toast('Category added.');
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'settingsForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const paymentMethods = String(fd.get('paymentMethods') || '').split('\n').map(s => s.trim()).filter(Boolean);
    const body = {
      businessName: fd.get('businessName'),
      shopName: fd.get('shopName'),
      whatsappNumber: fd.get('whatsappNumber'),
      phone: fd.get('phone'),
      email: fd.get('email'),
      address: fd.get('address'),
      shippingFee: Number(fd.get('shippingFee')) || 0,
      paymentMethods,
      social: { facebook: fd.get('facebook') },
      paymentDetails: {
        jazzcash: { accountTitle: fd.get('jc_title'), accountNumber: fd.get('jc_number'), note: fd.get('jc_note') },
        easypaisa: { accountTitle: fd.get('ep_title'), accountNumber: fd.get('ep_number'), note: fd.get('ep_note') },
        nayapay: { accountTitle: fd.get('np_title'), accountNumber: fd.get('np_number'), note: fd.get('np_note') },
        bank: {
          bankName: fd.get('bk_bank'),
          accountTitle: fd.get('bk_title'),
          accountNumber: fd.get('bk_number'),
          iban: fd.get('bk_iban'),
          note: fd.get('bk_note')
        }
      }
    };
    try {
      await api('/api/admin/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      await loadStore(); renderHeaderFooter();
      await renderAdmin(new URLSearchParams('tab=settings'));
      toast('Settings saved.');
    } catch (err) { toast(err.message); }
    return;
  }

  if (form.id === 'checkoutForm') {
    e.preventDefault();
    const details = cartDetails();
    if (!details.length) { toast('Your cart is empty.'); return; }

    const fd = new FormData(form);
    const method = String(fd.get('paymentMethod') || '');
    const online = isOnlinePaymentMethod(method);
    const proofFile = fd.get('paymentProof');

    if (online && (!proofFile || !proofFile.name)) {
      toast('Online payment ke liye payment screenshot upload karna lazmi hai.');
      return;
    }

    // order items string
    fd.append('items', JSON.stringify(details.map(item => ({
      productId: item.productId,
      qty: item.qty,
      size: item.size || '',
      color: item.color || ''
    }))));

    try {
      const order = await api('/api/orders', { method: 'POST', body: fd });
      state.cart = [];
      saveCart();
      // Success screen (no auto WhatsApp)
      appEl.innerHTML = `
        <div class="login-box" style="max-width:600px">
          <h1>✅ Order Placed Successfully!</h1>
          <p class="muted">Shukriya ${esc(order.customer.name)}! Aapka order website par receive ho gaya hai.</p>
          <div class="pay-account-card">
            <strong>Order ID:</strong> ${esc(order.id)}<br>
            <strong>Total:</strong> ${fmt(order.total)}<br>
            <strong>Payment Method:</strong> ${esc(order.paymentMethod)}<br>
            <strong>Payment Status:</strong> ${esc(order.paymentStatus)}<br>
            <strong>Order Status:</strong> ${esc(order.status)}
          </div>
          <p class="muted" style="margin-top:12px">Admin aapke order ko confirm karega. Aap apne orders <strong>My Account</strong> mein dekh sakte hain.</p>
          <div class="summary-actions">
            <a class="btn btn-primary" href="#/account">View My Orders</a>
            <a class="btn btn-outline" href="#/shop">Continue Shopping</a>
          </div>
        </div>
      `;
      toast('Order website par receive ho gaya!');
    } catch (err) {
      toast(err.message);
    }
    return;
  }

  if (form.id === 'contactForm') {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      await api('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), message: fd.get('message') })
      });
      form.reset();
      toast('Message sent. We will get back to you.');
    } catch (err) { toast(err.message); }
  }
});

document.addEventListener('change', async e => {
  const el = e.target;

  // Checkout payment method change
  if (el.id === 'coPayment') {
    const method = el.value;
    const online = isOnlinePaymentMethod(method);
    const box = document.getElementById('paymentOnlineBox');
    const info = document.getElementById('paymentAccountInfo');
    const fileInput = document.getElementById('coPaymentProof');

    if (box) box.style.display = online ? 'grid' : 'none';
    if (info) info.innerHTML = paymentAccountInfoHtml(method);
    if (fileInput) {
      if (online) fileInput.setAttribute('required', 'required');
      else {
        fileInput.removeAttribute('required');
        fileInput.value = '';
      }
    }
    return;
  }

  if (el.matches('[data-order-status]')) {
    try {
      await api('/api/admin/orders/' + encodeURIComponent(el.dataset.orderStatus), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: el.value })
      });
      toast('Order status updated.');
    } catch (err) { toast(err.message); }
    return;
  }

  if (el.matches('[data-order-payment]')) {
    try {
      await api('/api/admin/orders/' + encodeURIComponent(el.dataset.orderPayment), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: el.value })
      });
      toast('Payment status updated.');
    } catch (err) { toast(err.message); }
  }
});

async function loadStore() {
  state.store = await api('/api/store');
}

async function loadUser() {
  try {
    const data = await api('/api/auth/me');
    state.user = data.user || null;
  } catch {
    state.user = null;
  }
}

window.addEventListener('hashchange', route);

(async function boot() {
  try {
    await loadStore();
    await loadUser();
    renderHeaderFooter();
    await route();
  } catch (err) {
    appEl.innerHTML = `
      <div class="error-box">
        <h2>Website could not load</h2>
        <p>${esc(err.message)}</p>
        <p>Make sure the Node server is running and open the site from <strong>http://localhost:3000</strong>.</p>
      </div>
    `;
  }
})();