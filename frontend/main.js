
const VENDOR_WHATSAPP = '2348100885093'; 
const API_URL = '/api';

// Cursor
const cur = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
if (window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener('mousemove', e => {
    cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px';
    setTimeout(() => { ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; }, 50);
  });
}

// Mobile nav
function toggleMobileNav() { document.getElementById('mobile-nav').classList.toggle('open'); }

// ── Fetch products from API ──────────────────────────
let allProducts = [];
let activeFilter = 'All';

async function loadProducts() {
  // Preview mode — sample data (replace with API fetch when server is running)
  allProducts = [
    { id: '1', name: 'The Soleil Ring', material: '18k Gold · Diamond', price: 485000, category: 'Rings', badge: 'New', image_url: null, in_stock: true },
    { id: '2', name: 'Lumière Pendant', material: '18k White Gold · Sapphire', price: 620000, category: 'Necklaces', badge: 'Bestseller', image_url: null, in_stock: true },
    { id: '3', name: 'Étoile Drops', material: '22k Gold · Pearl', price: 310000, category: 'Earrings', badge: null, image_url: null, in_stock: true },
    { id: '4', name: 'Aura Bangle', material: '18k Gold · Multi-gem', price: 780000, category: 'Bangles', badge: 'Limited', image_url: null, in_stock: true },
    { id: '5', name: 'Rose Oval Ring', material: '18k Gold · Rose Quartz', price: 395000, category: 'Rings', badge: null, image_url: null, in_stock: true },
    { id: '6', name: 'Pearl Strand Necklace', material: '18k Gold · Freshwater Pearl', price: 540000, category: 'Necklaces', badge: null, image_url: null, in_stock: true },
    { id: '7', name: 'Azure Triangle Studs', material: '14k White Gold · Aquamarine', price: 265000, category: 'Earrings', badge: 'New', image_url: null, in_stock: true },
    { id: '8', name: 'Eternity Band', material: '18k Gold · Diamond · Sapphire', price: 920000, category: 'Rings', badge: null, image_url: null, in_stock: true },
  ];
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById('products-grid');
  const filtered = activeFilter === 'All'
    ? allProducts
    : allProducts.filter(p => p.category === activeFilter);

  if (!filtered.length) {
    grid.innerHTML = '<p style="padding:60px;color:var(--muted);grid-column:1/-1;text-align:center;font-family:var(--serif);font-size:20px;font-style:italic">No pieces in this category yet.</p>';
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img">
        <div class="product-visual">
          ${p.image_url
      ? `<img class="product-img-real" src="${p.image_url}" alt="${p.name}" loading="lazy"/>`
      : defaultJewelSVG(p.category)
    }
        </div>
        ${p.badge ? `<div class="product-badge">${p.badge}</div>` : ''}
        <div class="wishlist-btn" onclick="toggleWishlist(this)">♡</div>
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-material">${p.material}</div>
        <div class="product-price">₦${Number(p.price).toLocaleString()}</div>
      </div>
      <div class="product-actions">
        <button class="add-btn" onclick="addToCart('${p.id}','${p.name.replace(/'/g, "\\'")}','₦${Number(p.price).toLocaleString()}','${p.material.replace(/'/g, "\\'")}','${p.image_url || ''}')">Add to Cart</button>
      </div>
    </div>
  `).join('');

  // Scroll reveal
  document.querySelectorAll('.product-card').forEach((el, i) => {
    el.style.opacity = '0'; el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.6s ease ${i * 0.07}s, transform 0.6s ease ${i * 0.07}s`;
    observer.observe(el);
  });
}

function defaultJewelSVG(cat) {
  const svgs = {
    Rings: `<svg viewBox="0 0 200 200" width="130" height="130" fill="none"><defs><radialGradient id="dg" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#f5e9c8"/><stop offset="100%" stop-color="#7a5a1a"/></radialGradient></defs><ellipse cx="100" cy="145" rx="50" ry="13" fill="none" stroke="url(#dg)" stroke-width="16"/><polygon points="100,60 118,88 100,116 82,88" fill="url(#dg)"/></svg>`,
    Necklaces: `<svg viewBox="0 0 200 200" width="130" height="130" fill="none"><defs><radialGradient id="dg2" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#e8f4fd"/><stop offset="100%" stop-color="#3a7ca8"/></radialGradient></defs><path d="M 50 60 Q 100 30 150 60" stroke="#c9a84c" stroke-width="1.5" fill="none"/><line x1="100" y1="30" x2="100" y2="88" stroke="#c9a84c" stroke-width="1.5"/><polygon points="100,88 120,114 100,140 80,114" fill="url(#dg2)"/></svg>`,
    Earrings: `<svg viewBox="0 0 200 200" width="130" height="130" fill="none"><defs><radialGradient id="dg3" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#f5e9c8"/><stop offset="100%" stop-color="#7a5a1a"/></radialGradient></defs><g transform="translate(50,30)"><circle cx="0" cy="0" r="5" fill="#c9a84c"/><line x1="0" y1="5" x2="0" y2="22" stroke="#c9a84c" stroke-width="1.5"/><circle cx="0" cy="28" r="15" fill="none" stroke="url(#dg3)" stroke-width="4"/><circle cx="0" cy="68" r="7" fill="url(#dg3)"/></g><g transform="translate(130,30)"><circle cx="0" cy="0" r="5" fill="#c9a84c"/><line x1="0" y1="5" x2="0" y2="22" stroke="#c9a84c" stroke-width="1.5"/><circle cx="0" cy="28" r="15" fill="none" stroke="url(#dg3)" stroke-width="4"/><circle cx="0" cy="68" r="7" fill="url(#dg3)"/></g></svg>`,
    Bangles: `<svg viewBox="0 0 200 200" width="130" height="130" fill="none"><defs><radialGradient id="dg4" cx="50%" cy="35%" r="60%"><stop offset="0%" stop-color="#f5e9c8"/><stop offset="100%" stop-color="#7a5a1a"/></radialGradient></defs><ellipse cx="100" cy="100" rx="58" ry="17" fill="none" stroke="url(#dg4)" stroke-width="7"/><circle cx="57" cy="88" r="6" fill="#a8d4f0"/><circle cx="143" cy="88" r="6" fill="#c9a84c"/></svg>`,
  };
  return svgs[cat] || svgs['Rings'];
}

function filterProducts(btn, filter) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = filter;
  renderProducts();
}

// ── Cart ─────────────────────────────────────────────
let cart = [], cartCount = 0;

function toggleCart(e) { e && e.preventDefault(); document.getElementById('cart-overlay').classList.toggle('open'); }
function closeCartOutside(e) { if (e.target === document.getElementById('cart-overlay')) document.getElementById('cart-overlay').classList.remove('open'); }

function addToCart(id, name, price, material, imageUrl) {
  cart.push({ id, name, price, material, imageUrl });
  cartCount++;
  document.getElementById('cart-nav-btn').textContent = `Cart (${cartCount})`;
  renderCart();
  document.getElementById('cart-overlay').classList.add('open');
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  if (!cart.length) { container.innerHTML = '<div class="cart-empty">Your cart is empty</div>'; footer.style.display = 'none'; return; }
  footer.style.display = 'block';
  container.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-img">
        ${item.imageUrl
      ? `<img src="${item.imageUrl}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover"/>`
      : `<svg width="36" height="36" viewBox="0 0 40 40" fill="none"><polygon points="20,8 30,20 20,32 10,20" fill="#b8892e" opacity="0.8"/></svg>`}
      </div>
      <div style="flex:1">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-material">${item.material}</div>
        <div class="cart-item-price">${item.price}</div>
      </div>
      <button onclick="removeFromCart(${i})" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:20px;align-self:flex-start;line-height:1">×</button>
    </div>
  `).join('');
  document.getElementById('cart-total-val').textContent = '₦' + cart.reduce((s, item) => s + parseInt(item.price.replace(/[₦,]/g, '')), 0).toLocaleString();
}

function removeFromCart(i) {
  cart.splice(i, 1); cartCount--;
  document.getElementById('cart-nav-btn').textContent = `Cart (${cartCount})`;
  renderCart();
}

function sendWhatsApp() {
  if (!cart.length) return;
  const name = document.getElementById('customer-name').value.trim() || 'A customer';
  const total = cart.reduce((s, item) => s + parseInt(item.price.replace(/[₦,]/g, '')), 0);
  const date = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const lines = cart.map((item, i) => `  ${i + 1}. ${item.name} — ${item.price}`).join('\n');
  const msg = `🌟 *New Order — MAEVEN Fine Jewellery*\n\n👤 *Customer:* ${name}\n📅 *Date:* ${date}\n\n🛒 *Order Summary:*\n${lines}\n\n💰 *Total: ₦${total.toLocaleString()}*\n\n---\n_Sent via maeven.ng_`;
  window.open(`https://wa.me/${VENDOR_WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');
}

function toggleWishlist(btn) {
  btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
  btn.style.color = btn.textContent === '♥' ? 'var(--gold)' : '';
}

// Scroll reveal observer
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.style.opacity = '1'; entry.target.style.transform = 'translateY(0)'; }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.testi-card').forEach(el => {
  el.style.opacity = '0'; el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  observer.observe(el);
});

// Boot
loadProducts();
