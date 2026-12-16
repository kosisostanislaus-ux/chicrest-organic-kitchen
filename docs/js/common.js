// Shared header, footer, cart, icons and helpers
const S = MENU.settings;
const ITEMS = Object.fromEntries(MENU.items.map(i => [i.id, i]));
const money = n => '£' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = {
  cart: '<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17" cy="20.5" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  phone: '<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-.5 9.5-6 14.5-14 14Z"/><path d="M5 19c3-4 6-6.5 9-8"/>',
  rice: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M7 11c.5-2.5 2.5-4 5-4s4.5 1.5 5 4"/><path d="M9 7.5 8 5M12 7V4.5M15 7.5l1-2.5"/>',
  soup: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M9 4c-1 1 1 2 0 3.5M12.5 4c-1 1 1 2 0 3.5M16 4c-1 1 1 2 0 3.5"/>',
  fish: '<path d="M3 12c3-4.5 7-6 11-6 3 0 5 2.5 6 6-1 3.5-3 6-6 6-4 0-8-1.5-11-6Z"/><path d="M3 12 1 9M3 12l-2 3"/><circle cx="15.5" cy="10.5" r=".8"/>',
  bowl: '<path d="M4 10.5h16a8 8 0 0 1-16 0Z"/><path d="M8 18.5h8"/><path d="M12 10.5c0-3 1.5-5 4-6"/>',
  cup: '<path d="M6 7h12l-1.4 12.2a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8L6 7Z"/><path d="M5 7h14M13 7l2-4h3"/>',
  all: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3.5 20h17"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.6c1.6.6 2.6 2.2 3 4.9"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>',
  chef: '<path d="M7 14.5V20h10v-5.5"/><path d="M7 14.5a4 4 0 0 1-1-7.8A5 5 0 0 1 12 3.5a5 5 0 0 1 6 3.2 4 4 0 0 1-1 7.8Z"/><path d="M7 17h10"/>',
  insta: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
  wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8 18.8L4 20Z"/><path d="M9.2 8.6c.2-.4.5-.4.8-.4h.5l.9 2.1-.6.9a5 5 0 0 0 2.3 2.2l.8-.6 2 .9v.6c0 .5-.6 1.2-1.4 1.3-1.6.1-5.4-2.2-5.6-5 0-.8.1-1.6.3-2Z"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h11"/>',
  refresh: '<path d="M19.5 12A7.5 7.5 0 1 1 17 6.4M19.5 4v4h-4"/>',
};
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const waLink = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;

function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.innerHTML = icon('check') + esc(msg);
  t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  if (btn) { const old = btn.innerHTML; btn.classList.add('done'); btn.innerHTML = icon('check') + 'Copied'; setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = old; }, 1600); }
  else toast('Copied');
}

// ---------- Cart (saved in this browser) ----------
const Cart = {
  key: 'crk_cart',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
  save(c) { localStorage.setItem(this.key, JSON.stringify(c)); renderCart(); document.dispatchEvent(new Event('cart:change')); },
  add(id, n = 1) { const c = this.get(); c[id] = Math.min(99, (c[id] || 0) + n); if (c[id] <= 0) delete c[id]; this.save(c); },
  set(id, n) { const c = this.get(); if (n <= 0) delete c[id]; else c[id] = Math.min(99, n); this.save(c); },
  clear() { this.save({}); },
  lines() { const c = this.get(); return Object.keys(c).filter(id => ITEMS[id]).map(id => ({ ...ITEMS[id], qty: c[id], line: ITEMS[id].price * c[id] })); },
  count() { return this.lines().reduce((s, l) => s + l.qty, 0); },
  subtotal() { return this.lines().reduce((s, l) => s + l.line, 0); },
};

const thumb = (item, cls = 'th') => item.img
  ? `<div class="${cls}"><img src="${item.img}" alt="${esc(item.name)}" loading="lazy"></div>`
  : `<div class="${cls} noimg"><img src="img/logo-mark.png" alt=""></div>`;

function qtyControl(id, n) {
  return `<div class="qty"><button data-dec="${id}" aria-label="Remove one">${icon('minus')}</button><b>${n}</b><button data-inc="${id}" aria-label="Add one">${icon('plus')}</button></div>`;
}

// ---------- Layout ----------
function header(active) {
  const links = [['index', 'Home', './'], ['menu', 'Menu', './#menu'], ['events', 'Events & Catering', 'events'], ['track', 'Track Order', 'track'], ['contact', 'Contact', '#contact']];
  return `
  <header class="site-header"><div class="wrap">
    <a class="brand" href="./" aria-label="${S.brand} home"><img src="img/logo-mark.png" alt=""><span><b>Chicrest</b><small>ORGANIC KITCHEN</small></span></a>
    <nav class="nav" id="nav">${links.map(([k, t, h]) => `<a href="${h}" class="${k === active ? 'active' : ''}">${t}</a>`).join('')}</nav>
    <div class="header-actions">
      <span class="shop-pill" id="shopPill" aria-live="polite"></span>
      <a class="btn btn-primary btn-sm" href="./#menu">Order Now ${icon('arrow')}</a>
      <button class="cart-btn" id="cartOpen" aria-label="Open basket">${icon('cart')}<span class="cart-count" id="cartCount"></span></button>
      <button class="menu-toggle" id="menuToggle" aria-label="Menu">${icon('menu')}</button>
    </div>
  </div></header>
  <div class="closed-bar" id="closedBar" hidden></div>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer" id="contact"><div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <div class="logo-disc"><img src="img/logo-mark.png" alt="${S.brand}"></div>
        <p>Nigerian home cooking, made fresh in Salford and delivered to your door.</p>
      </div>
      <div><h4>Order</h4><ul><li><a href="./#menu">Menu</a></li><li><a href="events">Events & Catering</a></li><li><a href="track">Track Order</a></li><li><a href="checkout">Basket</a></li></ul></div>
      <div><h4>Follow</h4><ul><li><a href="https://instagram.com/${S.instagram}" target="_blank" rel="noopener">Instagram</a></li><li><a href="${waLink('Hello Chicrest Organic Kitchen')}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
      <div><h4>Contact</h4><ul class="contact">
        <li>${icon('pin')}<span>${S.address}</span></li>
        <li>${icon('phone')}<a href="tel:${S.phone}">${S.phone}</a></li>
        <li>${icon('wa')}<a href="${waLink('Hello Chicrest Organic Kitchen')}" target="_blank" rel="noopener">Chat on WhatsApp</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom">
      <span>&copy; ${year} ${S.brand}. A product of <b>${S.company}</b>.</span>
      <span>Company No. ${S.companyNo} &middot; Registered in England &amp; Wales &middot; <a href="credits">Photo credits</a></span>
    </div>
  </div></footer>
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="Basket">
    <div class="drawer-head"><h3>Your basket</h3><button class="x-btn" id="cartClose" aria-label="Close">${icon('x')}</button></div>
    <div class="drawer-body" id="cartBody"></div>
    <div class="drawer-foot" id="cartFoot"></div>
  </aside>
  <a class="float-cart" id="floatCart" href="checkout"><span id="floatCount"></span><span>Checkout ${icon('arrow')}</span></a>`;
}

function renderCart() {
  const lines = Cart.lines(); const n = Cart.count();
  const cc = $('#cartCount'); if (cc) { cc.textContent = n || ''; cc.dataset.n = n; }
  const fc = $('#floatCart'); if (fc) { fc.classList.toggle('show', n > 0 && !/checkout|pay/.test(location.pathname)); $('#floatCount').textContent = `${n} item${n === 1 ? '' : 's'} · ${money(Cart.subtotal())}`; }
  const body = $('#cartBody'); if (!body) return;
  if (!lines.length) {
    body.innerHTML = `<div class="cart-empty">${icon('cart')}<p>Your basket is empty.</p></div>`;
    $('#cartFoot').innerHTML = `<a class="btn btn-primary btn-block" href="./#menu" data-close>Browse the menu</a>`;
    return;
  }
  body.innerHTML = lines.map(l => `<div class="line">${thumb(l)}<div class="info"><b>${esc(l.name)}</b><span>${money(l.price)} each</span><div style="margin-top:6px">${qtyControl(l.id, l.qty)}</div></div><div class="lt">${money(l.line)}</div></div>`).join('');
  const fee = S.deliveryFee || 0;
  $('#cartFoot').innerHTML = `<div class="totals"><div><span>Subtotal</span><b>${money(Cart.subtotal())}</b></div>${fee ? `<div><span>Delivery</span><b>${money(fee)}</b></div>` : ''}<div class="grand"><span>Total</span><span>${money(Cart.subtotal() + fee)}</span></div></div>${SHOP.open ? `<a class="btn btn-primary btn-block" href="checkout">Checkout ${icon('arrow')}</a>` : `<button class="btn btn-primary btn-block" disabled>${esc(SHOP.short)}</button>`}`;
}

function openCart(open = true) { $('#drawer').classList.toggle('open', open); $('#overlay').classList.toggle('open', open); }

function mountLayout(active) {
  document.body.insertAdjacentHTML('afterbegin', header(active));
  document.body.insertAdjacentHTML('beforeend', footer());
  renderCart();
  $('#cartOpen').onclick = () => openCart(true);
  $('#cartClose').onclick = $('#overlay').onclick = () => openCart(false);
  $('#menuToggle').onclick = () => $('#nav').classList.toggle('open');
  $$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  document.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), add = e.target.closest('[data-add]');
    if (add) {
      if (!SHOP.open) { toast(SHOP.line); return; }
      Cart.add(add.dataset.add); toast(`${ITEMS[add.dataset.add].name} added`);
    }
    if (inc) Cart.add(inc.dataset.inc);
    if (dec) Cart.add(dec.dataset.dec, -1);
    if (e.target.closest('[data-close]')) openCart(false);
  });
  window.addEventListener('storage', renderCart);
  renderShop();
  setInterval(() => updateShop(), 60000);
  if (typeof API !== 'undefined' && API.ready) API.getShop().then(r => { if (r) { SHOP_OVERRIDE = r; updateShop(); } }).catch(() => {});
}

// ---------- Open / closed ----------
// Mode comes from the dashboard (auto = follow opening hours, open, closed).
let SHOP_OVERRIDE = { mode: 'auto', note: '' };
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_NAMES = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmtTime = t => { const [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; const h12 = h % 12 || 12; return m ? `${h12}:${String(m).padStart(2, '0')}${ap}` : `${h12}${ap}`; };

function ukNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { day: DAYS.indexOf(p.weekday.toLowerCase().slice(0, 3)), min: (+p.hour) * 60 + (+p.minute) };
}

function computeShop() {
  const H = S.hours || {};
  const now = ukNow();
  const o = SHOP_OVERRIDE || { mode: 'auto' };
  if (o.mode === 'open') return { open: true, line: 'We are open and taking orders.', short: 'Open now', pill: 'Open now' };
  if (o.mode === 'closed') {
    const note = o.note ? ' ' + o.note : ' Please check back soon.';
    return { open: false, line: 'We are closed right now.' + note, short: 'Closed', pill: 'Closed', title: 'We are closed', sub: o.note || 'Please check back soon.' };
  }
  const today = H[DAYS[now.day]];
  if (today && now.min >= toMin(today[0]) && now.min < toMin(today[1])) {
    return { open: true, line: `We are open until ${fmtTime(today[1])}.`, short: 'Open now', pill: `Open · until ${fmtTime(today[1])}` };
  }
  // find next opening
  for (let i = 0; i < 8; i++) {
    const d = (now.day + i) % 7; const h = H[DAYS[d]];
    if (!h) continue;
    if (i === 0 && now.min >= toMin(h[0])) continue;
    const when = i === 0 ? `today at ${fmtTime(h[0])}` : i === 1 ? `tomorrow at ${fmtTime(h[0])}` : `${DAY_NAMES[DAYS[d]]} at ${fmtTime(h[0])}`;
    return { open: false, line: `We are closed right now. We open ${when}.`, short: `Opens ${i === 0 ? fmtTime(h[0]) : when}`, pill: `Closed · opens ${i === 0 ? fmtTime(h[0]) : when.replace(' at', '')}`, title: 'We are closed', sub: `Check back ${when} (UK time).` };
  }
  return { open: false, line: 'We are closed right now. Please check back soon.', short: 'Closed', pill: 'Closed', title: 'We are closed', sub: 'Please check back soon.' };
}

let SHOP = computeShop();

function renderShop() {
  const pill = $('#shopPill');
  if (pill) { pill.className = 'shop-pill ' + (SHOP.open ? 'is-open' : 'is-closed'); pill.innerHTML = `<i></i><span>${esc(SHOP.pill)}</span>`; }
  const bar = $('#closedBar');
  if (bar) { bar.hidden = SHOP.open; bar.innerHTML = SHOP.open ? '' : `<div class="wrap">${icon('clock')}<span>${esc(SHOP.line)} You can still browse the menu.</span></div>`; }
  document.documentElement.classList.toggle('shop-closed', !SHOP.open);
  renderCart();
  if (!SHOP.open) closedPopup();
}

function updateShop() {
  const was = SHOP.open + SHOP.line;
  SHOP = computeShop();
  if (was !== SHOP.open + SHOP.line) { renderShop(); document.dispatchEvent(new Event('shop:change')); }
}

// Shown once per visit when the shop is closed
function closedPopup() {
  try { if (sessionStorage.getItem('crk_closed_seen')) return; sessionStorage.setItem('crk_closed_seen', '1'); } catch {}
  if (/admin|pay|track|credits/.test(location.pathname)) return;
  const el = document.createElement('div');
  el.className = 'closed-pop';
  el.innerHTML = `<div class="closed-card" role="dialog" aria-modal="true" aria-labelledby="cpT">
    <div class="closed-ic">${icon('clock')}</div>
    <h3 id="cpT">${esc(SHOP.title || 'We are closed')}</h3>
    <p>${esc(SHOP.sub || '')}</p>
    <div class="closed-acts"><button class="btn btn-primary" data-x>Browse the menu</button><a class="btn btn-light" href="events">Plan an event</a></div>
  </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  const close = () => { el.classList.toggle('show', false); setTimeout(() => el.parentNode && el.parentNode.removeChild(el), 300); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }, { once: true });
}

const STATUS_LABEL = {
  awaiting_quote: 'Waiting for quote', awaiting_payment: 'Awaiting payment', receipt_uploaded: 'Receipt received',
  paid: 'Payment confirmed', preparing: 'Preparing', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};

// ---------- Animations ----------
const REVEAL = '.sec-head, .card, .step, .band, .chef-photo, .chef > div, .drink, .gallery figure, .panel, .cat, .menu-group h3, .foot-grid > div';
const revealObs = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

function revealScan(root = document) {
  if (!revealObs || !root.querySelectorAll) return;
  $$(REVEAL, root).forEach(el => {
    if (el.classList.contains('rv') || el.closest('.drawer, .detail, .ad-top')) return;
    const sibs = [...el.parentElement.children].filter(x => x.matches(REVEAL));
    el.style.setProperty('--i', Math.min(sibs.indexOf(el), 7));
    el.classList.add('rv'); revealObs.observe(el);
  });
}

if (revealObs) {
  new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) revealScan(n.parentElement || document); })))
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => revealScan());
}

// Smooth page leave: fade out, then go
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === '_blank' || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search) return; // same page or anchor
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  document.documentElement.classList.add('leaving');
  setTimeout(() => { location.href = url.href; }, 200);
});
window.addEventListener('pageshow', e => { if (e.persisted) document.documentElement.classList.toggle('leaving', false); });

// Cart button bounce when something is added
document.addEventListener('cart:change', () => {
  const b = document.getElementById('cartOpen'); if (!b) return;
  b.classList.toggle('bump', false); void b.offsetWidth; b.classList.add('bump');
});

