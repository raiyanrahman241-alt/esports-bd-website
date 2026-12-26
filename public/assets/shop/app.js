import {
  ESBD_PLATFORM_INFO,
  CATEGORIES,
  PARTNER_BRANDS,
  COLLECTION_STRIPS,
  ARENA_EVENTS_AND_LOADOUTS,
  DIGITAL_VOUCHERS,
  PRODUCTS,
  REVIEWS,
  FAQS,
} from './catalog.js';

const FREE_SHIP_THRESHOLD = 5000;
let liveProducts = [...PRODUCTS];
let ALL_BUYABLE = [...liveProducts, ...DIGITAL_VOUCHERS];

async function syncProductsFromBackend() {
  try {
    const res = await fetch('/api/shop-sync', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.success) return;
    const deleted = new Set(Array.isArray(data.deletedIds) ? data.deletedIds : []);
    const backendList = Array.isArray(data.products) ? data.products : [];

    // Start with static catalog.js products filtered by deleted IDs
    const mergedMap = new Map();
    for (const p of PRODUCTS) {
      if (!deleted.has(p.id)) mergedMap.set(p.id, { ...p });
    }
    // Apply backend additions/overrides normalized to shop schema
    for (const bp of backendList) {
      if (!bp || !bp.id || deleted.has(bp.id)) continue;
      const existing = mergedMap.get(bp.id) || {};
      const priceVal = Number(bp.price ?? bp.priceBDT ?? existing.price ?? 0);
      const oldPriceVal = Number(bp.oldPrice ?? existing.oldPrice ?? 0) || (priceVal ? Math.round(priceVal * 1.1) : 0);
      const imgVal = bp.image || bp.imageUrl || existing.image || '/img/shop/aula-f75-tkl.webp';
      const titleVal = bp.title || bp.name || existing.title || 'ESBD Gear';
      mergedMap.set(bp.id, {
        ...existing,
        id: bp.id,
        title: titleVal,
        name: titleVal,
        brand: bp.brand || existing.brand || 'ESBD Official',
        category: bp.category || existing.category || 'Accessories',
        price: priceVal,
        oldPrice: oldPriceVal,
        badge: bp.badge || existing.badge || 'OFFICIAL',
        spec: Array.isArray(bp.specs) ? bp.specs.join(' · ') : (bp.spec || existing.spec || 'Tournament Grade'),
        warranty: bp.warranty || existing.warranty || 'Official BD Warranty',
        stock: Number(bp.stock ?? bp.stockCount ?? existing.stock ?? 10),
        image: imgVal,
        description: bp.description || existing.description || '',
      });
    }
    // Keep backend-added new items at the top
    const newIds = new Set(backendList.map(p => p.id));
    const ordered = [];
    for (const bp of backendList) {
      if (bp && bp.id && mergedMap.has(bp.id) && !PRODUCTS.some(sp => sp.id === bp.id)) {
        ordered.push(mergedMap.get(bp.id));
      }
    }
    for (const [id, item] of mergedMap.entries()) {
      if (!ordered.some(o => o.id === id)) ordered.push(item);
    }
    liveProducts = ordered;
    // Also mutate PRODUCTS array in-place so all references in render functions stay synced
    PRODUCTS.splice(0, PRODUCTS.length, ...liveProducts);
    ALL_BUYABLE = [...PRODUCTS, ...DIGITAL_VOUCHERS];
    if (typeof renderApp === 'function') renderApp();
  } catch (_) {}
}

const DEFAULT_ORDERS = [
  {
    id: 'ESBD-202601',
    customer: 'Tanvir Hasan',
    district: 'Chattogram',
    payment: 'bKash',
    total: 94950,
    date: '2026-12-16',
    stage: 2,
    items: ['ZOTAC GAMING GeForce RTX 4070 Super Trinity 12GB', 'AULA F75 75% Tri-Mode Wireless Mechanical Keyboard'],
  },
];

const state = {
  theme: loadJSON('esbd_theme', 'dark'),
  view: 'home',
  activeTab: 'popular',
  filters: {
    category: 'all',
    brand: 'all',
    sort: 'featured',
    maxPrice: 200000,
    search: '',
  },
  cart: loadJSON('esbd_cart', [{ id: 'aula-f75-tkl', qty: 1 }]),
  wishlist: loadJSON('esbd_wishlist', ['zotac-4070-super']),
  compare: loadJSON('esbd_compare', []),
  promoApplied: loadJSON('esbd_promo', false),
  orders: loadJSON('esbd_orders', DEFAULT_ORDERS),
  trackedOrderId: 'ESBD-202601',
  selectedPayment: 'bKash',
  builder: loadJSON('esbd_builder', {
    cpu: 'ryzen-7-9800x3d',
    mobo: 'msi-b650-tomahawk',
    gpu: 'zotac-4070-super',
    ram: 'corsair-vengeance-32gb',
    ssd: 'sandisk-gx-pro-2tb',
    cooler: 'thermaltake-th360-aio',
    psu: 'thermaltake-toughpower-850',
    case: 'thermaltake-ceres-500',
  }),
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem('esbd_theme', JSON.stringify(state.theme));
  localStorage.setItem('esbd_cart', JSON.stringify(state.cart));
  localStorage.setItem('esbd_wishlist', JSON.stringify(state.wishlist));
  localStorage.setItem('esbd_compare', JSON.stringify(state.compare));
  localStorage.setItem('esbd_promo', JSON.stringify(state.promoApplied));
  localStorage.setItem('esbd_orders', JSON.stringify(state.orders));
  localStorage.setItem('esbd_builder', JSON.stringify(state.builder));
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.textContent = state.theme === 'dark' ? 'Theme: ESBD 3D Dark' : 'Theme: Daylight Shop';
  }
}

function formatBDT(amount) {
  return `৳${Number(amount).toLocaleString('en-IN')}`;
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function findItem(id) {
  return ALL_BUYABLE.find((p) => p.id === id);
}

/* ============================================================================
   ESBD REAL-TIME 3D ARENA CANVAS ENGINE (Perspective Grid + Polyhedron + Stars)
   ============================================================================ */
function init3DArenaCanvas() {
  const canvas = document.getElementById('esbd-three-arena-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  let mouseX = 0;
  let mouseY = 0;
  let angle = 0;

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / w - 0.5) * 2;
    mouseY = (e.clientY / h - 0.5) * 2;
  });

  // 3D Starfield nodes
  const stars = Array.from({ length: 85 }, (_, i) => ({
    x: (Math.random() - 0.5) * 1800,
    y: (Math.random() - 0.5) * 1100,
    z: Math.random() * 1200 + 100,
    color: i % 3 === 0 ? '#10b981' : i % 3 === 1 ? '#ef4444' : '#38bdf8',
  }));

  // 3D Octahedron / Cyber Crystal vertices
  const verts = [
    [0, -1.35, 0],
    [1.15, 0, 0],
    [0, 0, 1.15],
    [-1.15, 0, 0],
    [0, 0, -1.15],
    [0, 1.35, 0],
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ];

  function project3D(x, y, z, cx, cy, fov = 560) {
    const scale = fov / (fov + z);
    return [cx + x * scale, cy + y * scale, scale];
  }

  function renderFrame() {
    ctx.clearRect(0, 0, w, h);
    angle += 0.008;

    // 1. Perspective 3D cyber-grid floor at bottom
    const horizonY = h * 0.62 + mouseY * 14;
    const centerX = w * 0.5 + mouseX * 26;
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX + i * 32, horizonY);
      ctx.lineTo(centerX + i * 240, h);
      ctx.stroke();
    }
    for (let row = 1; row <= 8; row++) {
      const t = (row + ((angle * 12) % 1)) / 9;
      const y = horizonY + t * t * (h - horizonY);
      ctx.strokeStyle = `rgba(16, 185, 129, ${0.04 + t * 0.12})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 2. Floating 3D Stars moving toward viewer
    stars.forEach((s) => {
      s.z -= 1.6;
      if (s.z < 60) s.z = 1200;
      const [px, py, sc] = project3D(s.x - mouseX * 60, s.y - mouseY * 40, s.z, w * 0.5, h * 0.45);
      if (px >= 0 && px <= w && py >= 0 && py <= h) {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.min(0.85, sc * 0.9);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, sc * 2.1), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    // 3. Rotating Wireframe Cyber Crystal (top-right arena accent)
    const cx = w * 0.82 - mouseX * 18;
    const cy = h * 0.28 - mouseY * 18;
    const cosY = Math.cos(angle + mouseX * 0.4);
    const sinY = Math.sin(angle + mouseX * 0.4);
    const cosX = Math.cos(angle * 0.6 + mouseY * 0.3);
    const sinX = Math.sin(angle * 0.6 + mouseY * 0.3);

    const projected = verts.map(([vx, vy, vz]) => {
      const rx = vx * cosY - vz * sinY;
      const rz1 = vx * sinY + vz * cosY;
      const ry = vy * cosX - rz1 * sinX;
      const rz = vy * sinX + rz1 * cosX;
      return project3D(rx * 110, ry * 110, rz * 110 + 380, cx, cy, 480);
    });

    ctx.lineWidth = 1.4;
    edges.forEach(([a, b], idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath();
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
      ctx.stroke();
    });

    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);
}

/* ============================================================================
   SCROLL PROGRESS BAR & 3D CARD TILT + SCROLL FOCUS OBSERVERS
   ============================================================================ */
window.addEventListener(
  'scroll',
  () => {
    const bar = document.getElementById('esbd-scroll-progress');
    if (!bar) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  },
  { passive: true }
);

let sectionObserver = null;

function observe3DSections() {
  if (sectionObserver) sectionObserver.disconnect();
  const sections = document.querySelectorAll('.esbd-3d-section');
  sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('esbd-section-revealed');
          if (entry.intersectionRatio > 0.25) {
            entry.target.classList.add('esbd-section-in-focus');
          } else {
            entry.target.classList.remove('esbd-section-in-focus');
          }
        }
      });
    },
    { threshold: [0.08, 0.3] }
  );
  sections.forEach((s, i) => {
    if (i === 0) s.classList.add('esbd-section-revealed', 'esbd-section-in-focus');
    sectionObserver.observe(s);
  });
}

document.addEventListener('mousemove', (e) => {
  const card = e.target.closest('.tilt-3d');
  if (!card) return;
  const r = card.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  const rotY = (px - 0.5) * 11;
  const rotX = (0.5 - py) * 11;
  card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
  card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
});

document.addEventListener('mouseout', (e) => {
  const card = e.target.closest('.tilt-3d');
  if (card && !card.contains(e.relatedTarget)) {
    card.style.transform = '';
  }
});

/* ============================================================================
   SVG HARDWARE ARTWORK & PRODUCT CARDS
   ============================================================================ */
function getCategoryIconSVG(icon) {
  const icons = {
    gpu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="8" cy="12" r="2.5"/><circle cx="15" cy="12" r="2.5"/><path d="M6 18v2M18 18v2"/></svg>',
    cpu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
    laptop: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    monitor: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    ram: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 10v4M11 10v4M15 10v4M19 17v2M5 17v2"/></svg>',
    ssd: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h8"/></svg>',
    keyboard: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h2M10 10h2M14 10h2M7 14h10"/></svg>',
    chair: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 4h10l1 9H6L7 4z"/><path d="M5 13h14v3H5zM12 16v5M8 21h8"/></svg>',
  };
  return icons[icon] || icons.gpu;
}

function getProductArtworkSVG(product) {
  const accent = product.refurbished ? '#94a3b8' : '#10b981';
  const accent2 = product.badgeTone === 'amber' ? '#ef4444' : '#38bdf8';
  const cat = product.category;

  if (cat === 'gpus') {
    return `<svg viewBox="0 0 220 130" width="190" height="112" aria-hidden="true">
      <rect x="14" y="26" width="192" height="78" rx="10" fill="#07090c" stroke="${accent}" stroke-width="2.2"/>
      <rect x="24" y="34" width="172" height="9" rx="4" fill="${accent}" opacity="0.24"/>
      <circle cx="62" cy="70" r="24" fill="#111822" stroke="${accent}" stroke-width="2"/>
      <circle cx="114" cy="70" r="24" fill="#111822" stroke="${accent}" stroke-width="2"/>
      <circle cx="166" cy="70" r="24" fill="#111822" stroke="${accent2}" stroke-width="2"/>
      <circle cx="62" cy="70" r="7" fill="${accent}"/><circle cx="114" cy="70" r="7" fill="${accent}"/><circle cx="166" cy="70" r="7" fill="${accent2}"/>
      <rect x="44" y="104" width="76" height="7" rx="2" fill="#ef4444"/>
    </svg>`;
  }
  if (cat === 'processors' || cat === 'motherboards') {
    return `<svg viewBox="0 0 200 130" width="175" height="112" aria-hidden="true">
      <rect x="45" y="15" width="110" height="100" rx="12" fill="#07090c" stroke="${accent}" stroke-width="2.2"/>
      <rect x="66" y="36" width="68" height="58" rx="8" fill="#111822" stroke="${accent2}" stroke-width="2"/>
      <path d="M80 54h40M80 65h28M80 76h36" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
      <path d="M35 38h10M35 55h10M35 72h10M35 89h10M155 38h10M155 55h10M155 72h10M155 89h10" stroke="#94a3b8" stroke-width="2.2"/>
    </svg>`;
  }
  if (cat === 'monitors' || cat === 'laptops') {
    return `<svg viewBox="0 0 220 130" width="190" height="112" aria-hidden="true">
      <rect x="26" y="14" width="168" height="90" rx="8" fill="#07090c" stroke="${accent}" stroke-width="2.2"/>
      <rect x="35" y="23" width="150" height="72" rx="4" fill="#0b1815"/>
      <path d="M48 78 L88 46 L118 66 L168 32" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="98" y="104" width="24" height="10" fill="#1e293b"/>
      <rect x="74" y="114" width="72" height="6" rx="3" fill="${accent2}"/>
    </svg>`;
  }
  if (cat === 'peripherals') {
    return `<svg viewBox="0 0 220 130" width="190" height="112" aria-hidden="true">
      <rect x="20" y="34" width="180" height="64" rx="10" fill="#07090c" stroke="${accent}" stroke-width="2.2"/>
      <g fill="#111822" stroke="${accent}" stroke-width="1">
        <rect x="32" y="45" width="16" height="12" rx="2"/><rect x="52" y="45" width="16" height="12" rx="2"/><rect x="72" y="45" width="16" height="12" rx="2"/>
        <rect x="92" y="45" width="16" height="12" rx="2"/><rect x="112" y="45" width="16" height="12" rx="2"/><rect x="132" y="45" width="16" height="12" rx="2"/>
        <rect x="152" y="45" width="16" height="12" rx="2"/><circle cx="182" cy="51" r="7" fill="${accent2}"/>
        <rect x="32" y="63" width="26" height="12" rx="2"/><rect x="64" y="63" width="76" height="12" rx="2"/><rect x="146" y="63" width="42" height="12" rx="2"/>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 200 130" width="175" height="112" aria-hidden="true">
    <rect x="34" y="20" width="132" height="90" rx="12" fill="#07090c" stroke="${accent}" stroke-width="2.2"/>
    <circle cx="100" cy="65" r="28" fill="#111822" stroke="${accent2}" stroke-width="2.2"/>
    <path d="M88 65l8 8 16-16" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderProductPhoto(product, cls = 'shop-product-img') {
  if (product && product.image) {
    return `<img src="${product.image}" alt="${(product.title || product.brand || 'Product').replace(/"/g, '&quot;')}" class="${cls}" loading="lazy" decoding="async" />`;
  }
  return getProductArtworkSVG(product);
}

function renderProductCard(product) {
  const badgeClass =
    product.badgeTone === 'amber'
      ? 'badge-amber'
      : product.badgeTone === 'yellow'
      ? 'badge-yellow'
      : product.badgeTone === 'slate'
      ? 'badge-slate'
      : 'badge-cyan';

  const discountPct = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  const isWished = state.wishlist.includes(product.id);
  const isCompared = state.compare.includes(product.id);
  const emiMonthly = product.price >= 10000 ? Math.round(product.price / 12) : 0;

  return `
    <article class="product-card tilt-3d">
      <div class="product-thumb" data-quickview="${product.id}">
        <div class="product-badges">
          <span class="badge ${badgeClass}">${product.badge}</span>
          ${discountPct > 0 ? `<span class="badge badge-amber">-${discountPct}%</span>` : ''}
        </div>
        ${renderProductPhoto(product, 'shop-product-img')}
        <button type="button" class="quick-view-btn" data-quickview="${product.id}">3D Quick View + EMI</button>
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span>${product.brand}</span>
          <span>${product.inStock ? 'In Stock • BD' : 'Sold Out'}</span>
        </div>
        <h3 class="product-title" data-quickview="${product.id}">${product.title}</h3>
        <p class="product-spec">${product.spec}</p>
        <div class="product-price-row">
          <div>
            <span class="price-current">${formatBDT(product.price)}</span>
            ${product.oldPrice ? `<span class="price-old">${formatBDT(product.oldPrice)}</span>` : ''}
          </div>
          ${emiMonthly ? `<span class="emi-mini">0% EMI ${formatBDT(emiMonthly)}/mo</span>` : ''}
        </div>
        <div class="card-action-row">
          <button type="button" class="btn btn-primary btn-sm" data-add-cart="${product.id}">Add to Cart</button>
          <button type="button" class="mini-icon-btn ${isCompared ? 'active' : ''}" data-toggle-compare="${product.id}" title="Compare Specs">
            ${isCompared ? '✓ Cmp' : 'Cmp'}
          </button>
          <button type="button" class="mini-icon-btn ${isWished ? 'wish-active' : ''}" data-toggle-wish="${product.id}" title="Save to Wishlist">
            ${isWished ? '♥' : '♡'}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderLaserDivider() {
  return `
    <div class="esbd-sleek-laser-divider" aria-hidden="true">
      <div class="esbd-sleek-laser-glow"></div>
      <div class="esbd-sleek-laser-sparkler"></div>
    </div>
  `;
}

/* ---------- Views ---------- */
function renderHomeView() {
  const featured = PRODUCTS.slice(0, 4);
  const tabbed = PRODUCTS.filter((p) => !p.refurbished && p.tags.includes(state.activeTab)).slice(0, 8);

  return `
    <!-- Hero Showcase with 3D Beams & Perspective Rig -->
    <section class="hero-section esbd-3d-section esbd-section-revealed">
      <div class="esbd-hero-light-beams" aria-hidden="true">
        <div class="beam beam-emerald"></div>
        <div class="beam beam-crimson"></div>
        <div class="beam beam-cyan"></div>
      </div>

      <div class="container hero-grid">
        <div>
          <span class="hero-eyebrow"><span class="esbd-radar-dot"></span>ESBD PRO ARMORY · OFFICIAL HARDWARE SHOWCASE</span>
          <h1 class="hero-title">ESBD Gaming Shop. <span>3D Pro Armory.</span></h1>
          <p class="hero-subtitle">
            Bangladesh's flagship tournament-grade hardware armory—featuring ASUS ROG, MSI, Gigabyte AORUS, ViewSonic ELITE, Thermaltake &amp; ZOTAC gear with bKash, Nagad, Rocket &amp; 0% EMI.
          </p>
          <div class="hero-ctas">
            <button type="button" class="btn btn-primary" data-nav="catalog">Browse Pro Armory</button>
            <button type="button" class="btn btn-crimson" data-nav="builder">3D PC + FPS Lab</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat">
              <strong class="esbd-stat-highlight">Since 2012</strong>
              <span>Bangladesh's Longest-Running Operator</span>
            </div>
            <div class="hero-stat">
              <strong class="esbd-stat-highlight">64 Districts</strong>
              <span>bKash / Nagad / Rocket / 0% EMI</span>
            </div>
            <div class="hero-stat">
              <strong class="esbd-stat-highlight">380+ FPS</strong>
              <span>Online &amp; LAN Certified Rigs</span>
            </div>
          </div>

          <div class="ecosystem-bar" aria-label="ESBD Main Platform Ecosystem">
            ${ESBD_PLATFORM_INFO.ecosystemLinks
              .slice(0, 6)
              .map(
                (l) =>
                  `<a class="eco-pill" href="${l.href}" target="_blank" rel="noopener">${l.label} ↗</a>`
              )
              .join('')}
          </div>
        </div>

        <div class="hero-visual-card tilt-3d">
          <img src="/assets/shop/hero-rig.jpg" alt="ESBD Pro Armory 3D Gaming Rig Setup" />
          <div class="hero-floating-tag">
            <div>
              <small>ESBD Flagship Tournament Rig</small>
              <strong>Ryzen 7 9800X3D + ZOTAC RTX 4070 Super + ViewSonic 240Hz</strong>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-nav="builder">3D Lab →</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Ultra-Glow 3D Animated Telemetry Bar (Signature ESBD Component) -->
    <div class="esbd-3d-animated-bar" aria-label="ESBD Armory Live Telemetry">
      <div class="esbd-3d-laser-runner-top"></div>
      <div class="esbd-3d-laser-runner-bottom"></div>
      <div class="esbd-bar-telemetry-left">
        <span class="esbd-bar-dot"></span>
        <span>DHAKA HUB ONLINE • 64 DISTRICTS</span>
      </div>
      <div class="esbd-bar-center-brand">
        <div class="esbd-eq-visualizer">
          <span class="esbd-eq-bar"></span>
          <span class="esbd-eq-bar"></span>
          <span class="esbd-eq-bar"></span>
        </div>
        <span>ESBD PRO ARMORY</span>
      </div>
      <div class="esbd-bar-telemetry-right">
        <span>0% EMI + INSTANT VOUCHERS</span>
        <span class="esbd-bar-dot esbd-bar-dot-red"></span>
      </div>
    </div>

    <!-- Official Global Hardware Lineup (Real Partner Logos from esports-bd-website.vercel.app) -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Official Hardware Partners</span>
            <h2 class="section-title">Global Manufacturers at ESBD Armory</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-nav="catalog">Filter by Brand →</button>
        </div>

        <div class="brands-logo-grid">
          ${PARTNER_BRANDS.map(
            (b) => `
            <button type="button" class="partner-logo-card tilt-3d" data-brand-pick="${b.filterBrand}">
              <img src="${b.logo}" alt="${b.name} Official Logo" />
              <div>
                <strong style="display:block; font-family:var(--font-heading); font-size:15px; color:var(--color-text);">${b.name}</strong>
                <span>${b.role}</span>
              </div>
            </button>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Main Platform Sync: Live ESBD Tournaments & Recommended Gear -->
    <section class="section section-muted esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Official E-SPORTS BANGLADESH Arena Sync</span>
            <h2 class="section-title">Active ESBD Tournaments &amp; Stage-Spec Gear</h2>
          </div>
          <a href="${ESBD_PLATFORM_INFO.baseUrl}/tournaments" target="_blank" rel="noopener" class="btn btn-outline btn-sm">
            Enter Free Brackets ↗
          </a>
        </div>

        <div class="tournament-sync-grid">
          ${ESBD_PLATFORM_INFO.activeTournaments
            .map(
              (t) => `
            <div class="arena-card tilt-3d" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
              <div>
                <div class="arena-live-tag"><span class="esbd-radar-dot"></span>Free Entry · ESBD</div>
                <h4 style="font-size:17px; margin-bottom:6px;">${t.name}</h4>
                <p style="font-size:12.5px; color:var(--color-text-muted); margin:0;">${t.matchup}</p>
              </div>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-cat="${t.recommendedGear}">Shop Gear</button>
                <a href="${t.url}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Bracket ↗</a>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    ${renderLaserDivider()}

    <!-- Pro Player Loadouts & Tournament Bundles -->
    <section class="section section-muted esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">ESBD Arena Synergy</span>
            <h2 class="section-title">Pro Player Loadouts &amp; Tournament Bundles</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-nav="builder">Customize Your Own →</button>
        </div>

        <div class="arena-strip-grid">
          ${ARENA_EVENTS_AND_LOADOUTS.map((l) => {
            const bundleItems = l.items.map(findItem).filter(Boolean);
            const bundleTotal = bundleItems.reduce((sum, item) => sum + (item.price || 0), 0);
            return `
            <div class="arena-card tilt-3d">
              <div class="arena-live-tag"><span class="esbd-radar-dot"></span>${l.badge}</div>
              <div class="loadout-thumbs">
                ${bundleItems
                  .map(
                    (it) => `<div class="loadout-thumb-box" title="${it.title}"><img src="${it.image}" alt="${it.title}" loading="lazy" /></div>`
                  )
                  .join('')}
              </div>
              <h3 style="font-size:21px; margin-bottom:6px;">${l.title}</h3>
              <p style="font-size:13px; color:var(--color-text-muted); margin:0 0 12px;">${l.subtitle}</p>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <span class="badge badge-cyan">${l.prizeOrStat}</span>
                <strong class="font-mono" style="font-size:19px; color:var(--color-accent);">${formatBDT(bundleTotal)}</strong>
              </div>
              <button type="button" class="btn btn-dark btn-sm btn-block" data-add-bundle="${l.id}">
                Add Full Loadout to Cart
              </button>
            </div>
          `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- Shop by Category -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Browse Inventory</span>
            <h2 class="section-title">Shop by Category</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-nav="catalog">View Full Catalog →</button>
        </div>

        <div class="category-grid">
          ${CATEGORIES.map(
            (cat) => `
            <button type="button" class="category-card tilt-3d" data-cat="${cat.id}">
              <div class="category-icon category-thumb">
                ${cat.image ? `<img src="${cat.image}" alt="${cat.name}" loading="lazy" />` : getCategoryIconSVG(cat.icon)}
              </div>
              <div>
                <h4>${cat.name}</h4>
                <span>${cat.count}</span>
              </div>
            </button>
          `
          ).join('')}
        </div>

        <div class="collection-strip">
          ${COLLECTION_STRIPS.map((c) =>
            c.view
              ? `<button type="button" class="collection-pill" data-nav="${c.view}">${c.label}</button>`
              : `<button type="button" class="collection-pill" data-cat="${c.category}">${c.label}</button>`
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Scrolling Ticker -->
    <div class="ticker-band">
      <div class="ticker-track">
        <span class="ticker-item"><span class="ticker-dot"></span>Free Shipping Over ৳5,000 Across Bangladesh</span>
        <span class="ticker-item"><span class="ticker-dot"></span>3D Interactive Armory • Side-by-Side Comparison &amp; 0% EMI</span>
        <span class="ticker-item"><span class="ticker-dot"></span>Instant Valorant VP &amp; Steam Wallet Delivery</span>
        <span class="ticker-item"><span class="ticker-dot"></span>Promo Code ESPORTSBD5 for 5% Off Gear</span>
        <span class="ticker-item"><span class="ticker-dot"></span>Free Shipping Over ৳5,000 Across Bangladesh</span>
        <span class="ticker-item"><span class="ticker-dot"></span>3D Interactive Armory • Side-by-Side Comparison &amp; 0% EMI</span>
        <span class="ticker-item"><span class="ticker-dot"></span>Instant Valorant VP &amp; Steam Wallet Delivery</span>
        <span class="ticker-item"><span class="ticker-dot"></span>Promo Code ESPORTSBD5 for 5% Off Gear</span>
      </div>
    </div>

    <!-- Featured Collection -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Curated Armory Highlights</span>
            <h2 class="section-title">Featured Pro Hardware</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-nav="catalog">Explore All</button>
        </div>
        <div class="product-grid">
          ${featured.map(renderProductCard).join('')}
        </div>
      </div>
    </section>

    ${renderLaserDivider()}

    <!-- Tabbed Product Grid -->
    <section class="section section-muted esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Live Storefront Picks</span>
            <h2 class="section-title">Trending in Bangladesh</h2>
          </div>
          <div class="tabs-row">
            ${[
              ['popular', 'Popular'],
              ['new', 'New Arrival'],
              ['offer', 'Best Offer'],
              ['bestseller', 'Best Sellers'],
            ]
              .map(
                ([key, label]) =>
                  `<button type="button" class="tab-pill ${state.activeTab === key ? 'active' : ''}" data-home-tab="${key}">${label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="product-grid">
          ${tabbed.map(renderProductCard).join('')}
        </div>
      </div>
    </section>

    <!-- Instant Digital Top-Ups & Tournament Passes -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Instant bKash / Nagad Delivery</span>
            <h2 class="section-title">Digital Game Vouchers &amp; ESBD Passes</h2>
          </div>
          <span class="badge badge-yellow">Zero Waiting • 24/7 Automated</span>
        </div>

        <div class="voucher-grid">
          ${DIGITAL_VOUCHERS.map(
            (v) => `
            <div class="voucher-card tilt-3d">
              <div>
                ${
                  v.image
                    ? `<div class="voucher-thumb"><img src="${v.image}" alt="${v.title}" loading="lazy" /></div>`
                    : ''
                }
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                  <span class="badge badge-cyan">${v.badge}</span>
                  <span style="font-size:11.5px; color:var(--color-text-muted); font-weight:700;">${v.brand}</span>
                </div>
                <h4 style="font-size:17px; margin-bottom:6px;">${v.title}</h4>
                <p style="font-size:12.5px; color:var(--color-text-muted); margin:0;">${v.delivery}</p>
              </div>
              <div>
                <div class="font-mono" style="font-size:21px; font-weight:700; color:var(--color-accent); margin-bottom:10px;">
                  ${formatBDT(v.price)}
                </div>
                <button type="button" class="btn btn-dark btn-sm btn-block" data-add-cart="${v.id}">
                  Instant Add to Cart
                </button>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Brand Story Split Section -->
    <section class="section section-cyan esbd-3d-section">
      <div class="container split-banner">
        <div class="split-media tilt-3d">
          <img src="/assets/shop/studio-gear.jpg" alt="ESBD Pro Components and Gaming Peripherals" />
        </div>
        <div>
          <span class="section-kicker">Built for Bangladeshi Competitive Play</span>
          <h2 class="section-title" style="margin-bottom:12px;">Your Official ESBD Hardware &amp; Tournament Partner</h2>
          <p style="color:var(--color-text-muted); margin:0;">
            Whether you are competing in BSGL Valorant qualifiers in Dhaka, grinding PUBG Mobile scrims in Chattogram, or rendering in Sylhet—we deliver factory-sealed hardware with verified BD distributor warranties.
          </p>
          <ul class="feature-checklist">
            <li>✓ Factory-Sealed Genuine Units</li>
            <li>✓ bKash, Nagad, Rocket &amp; 0% EMI</li>
            <li>✓ Pro Cable Management &amp; BIOS Setup</li>
            <li>✓ Live WhatsApp Rig Consultation</li>
          </ul>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" data-nav="builder">Launch 3D PC + FPS Lab</button>
            <button type="button" class="btn btn-outline" data-nav="support">Check Warranty Rules</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Dual Promo Banners -->
    <section class="section esbd-3d-section">
      <div class="container promo-grid">
        <div class="promo-card promo-card-pc tilt-3d">
          <div>
            <span class="badge badge-cyan">2–5 Day BD Dispatch</span>
            <h3>3D Custom PC + FPS Lab</h3>
            <p>Check AM5/LGA1700 socket compatibility, estimated FPS for Valorant &amp; CS2, and Thermaltake PSU headroom before you buy.</p>
          </div>
          <div>
            <button type="button" class="btn btn-primary" data-nav="builder">Configure Your Rig →</button>
          </div>
        </div>
        <div class="promo-card promo-card-gear tilt-3d">
          <div>
            <span class="badge badge-amber">Tournament Grade</span>
            <h3>ViewSonic 240Hz &amp; Esports Peripherals</h3>
            <p>Compare keyboards, mice, and Blur Busters certified 240Hz monitors side-by-side before placing your express BD order.</p>
          </div>
          <div>
            <button type="button" class="btn btn-crimson" data-cat="monitors">Shop Monitors &amp; Gear →</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Reviews -->
    <section class="section section-muted esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">Community Trust</span>
            <h2 class="section-title">Verified Bangladeshi Gamer Reviews</h2>
          </div>
        </div>
        <div class="reviews-grid">
          ${REVIEWS.map(
            (r) => `
            <div class="review-card tilt-3d">
              <div class="review-stars">${'★'.repeat(r.rating)}</div>
              <h4>${r.title}</h4>
              <p>${r.text}</p>
              <div class="review-author">${r.author}</div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- Refurbished Zone Banner -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="refurb-banner tilt-3d">
          <div style="max-width:620px;">
            <span class="badge badge-cyan" style="margin-bottom:10px;">ESBD Lab Certified</span>
            <h2 class="font-heading" style="font-size:32px; margin-bottom:8px;">Looking for Certified Refurbished Gaming Tech?</h2>
            <p style="margin:0; color:#cbd5e1;">
              Save up to 25% on 24-hour stress-tested ZOTAC GPUs and Legion laptops backed by our 6-month Dhaka lab replacement warranty.
            </p>
          </div>
          <button type="button" class="btn btn-primary" data-nav="refurbished">Visit Refurbished Zone →</button>
        </div>
      </div>
    </section>

    <!-- About & FAQ + Early Drop Notification -->
    <section class="section esbd-3d-section">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">${ESBD_PLATFORM_INFO.location}</span>
            <h2 class="section-title">About ESBD Armory, Warranty &amp; Support</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="${ESBD_PLATFORM_INFO.phoneHref}" class="btn btn-primary btn-sm">Call ${ESBD_PLATFORM_INFO.phone}</a>
            <a href="mailto:${ESBD_PLATFORM_INFO.email}" class="btn btn-outline btn-sm">${ESBD_PLATFORM_INFO.email}</a>
          </div>
        </div>

        <div style="background:var(--color-card-bg); border:1px solid var(--color-border-strong); border-radius:var(--radius-lg); padding:22px; margin-bottom:22px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:18px;">
          <div style="max-width:560px;">
            <span class="badge badge-cyan" style="margin-bottom:8px; display:inline-block;">ESBD Early Access</span>
            <h3 style="font-size:22px; margin-bottom:6px;">Get Launch &amp; Restock Alerts (GPU / QD-OLED Drops)</h3>
            <p style="margin:0; font-size:13.5px; color:var(--color-text-muted);">
              Register your IGN or phone/email for priority restock notifications from ESBD Pro Armory.
            </p>
          </div>
          <form id="notify-drop-form" style="display:flex; gap:8px; flex-wrap:wrap; flex:1; min-width:280px; max-width:480px;">
            <input id="notify-name" required class="form-control" style="flex:1; min-width:120px;" placeholder="Player / IGN" />
            <input id="notify-contact" required class="form-control" style="flex:1.2; min-width:160px;" placeholder="Phone or Email" />
            <button type="submit" class="btn btn-primary btn-sm">Notify Me</button>
          </form>
        </div>

        <div class="faq-list">
          ${FAQS.map(
            (f, idx) => `
            <div class="faq-item ${idx === 0 ? 'open' : ''}">
              <button type="button" class="faq-trigger" data-faq-toggle>
                <span>${f.q}</span>
                <span>+</span>
              </button>
              <div class="faq-body">${f.a}</div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCatalogView(onlyRefurbished = false) {
  const brands = ['all', ...new Set(PRODUCTS.map((p) => p.brand))];
  const filtered = PRODUCTS.filter((p) => {
    if (onlyRefurbished && !p.refurbished) return false;
    if (!onlyRefurbished && state.filters.category !== 'all' && p.category !== state.filters.category) return false;
    if (state.filters.brand !== 'all' && p.brand !== state.filters.brand) return false;
    if (p.price > state.filters.maxPrice) return false;
    if (state.filters.search) {
      const q = state.filters.search.toLowerCase();
      if (!`${p.title} ${p.brand} ${p.spec}`.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (state.filters.sort === 'price-asc') return a.price - b.price;
    if (state.filters.sort === 'price-desc') return b.price - a.price;
    return 0;
  });

  return `
    <section class="section esbd-3d-section esbd-section-revealed">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">${onlyRefurbished ? 'ESBD Lab Certified' : 'Full Inventory'}</span>
            <h1 class="section-title">${onlyRefurbished ? 'Certified Refurbished Deals' : 'ESBD Armory Hardware Catalog'}</h1>
          </div>
          <span style="font-size:13.5px; color:var(--color-text-muted); font-weight:600;">Showing ${filtered.length} products</span>
        </div>

        <div class="catalog-layout">
          <aside class="filter-panel">
            ${
              onlyRefurbished
                ? ''
                : `
              <div class="filter-group">
                <label for="filter-category">Category</label>
                <select id="filter-category">
                  <option value="all" ${state.filters.category === 'all' ? 'selected' : ''}>All Categories</option>
                  ${CATEGORIES.map(
                    (c) => `<option value="${c.id}" ${state.filters.category === c.id ? 'selected' : ''}>${c.name}</option>`
                  ).join('')}
                  <option value="motherboards" ${state.filters.category === 'motherboards' ? 'selected' : ''}>Motherboards</option>
                  <option value="psu" ${state.filters.category === 'psu' ? 'selected' : ''}>Power Supplies (PSU)</option>
                  <option value="cooling" ${state.filters.category === 'cooling' ? 'selected' : ''}>Coolers</option>
                  <option value="cases" ${state.filters.category === 'cases' ? 'selected' : ''}>Cabinets / Cases</option>
                </select>
              </div>
            `
            }

            <div class="filter-group">
              <label for="filter-brand">Brand</label>
              <select id="filter-brand">
                ${brands
                  .map(
                    (b) => `<option value="${b}" ${state.filters.brand === b ? 'selected' : ''}>${b === 'all' ? 'All Brands' : b}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="filter-group">
              <label for="filter-price">Max Budget: <strong class="font-mono" style="color:var(--color-accent);">${formatBDT(state.filters.maxPrice)}</strong></label>
              <input id="filter-price" type="range" min="10000" max="200000" step="5000" value="${state.filters.maxPrice}" />
            </div>

            <div class="filter-group">
              <label for="filter-sort">Sort By</label>
              <select id="filter-sort">
                <option value="featured" ${state.filters.sort === 'featured' ? 'selected' : ''}>Featured</option>
                <option value="price-asc" ${state.filters.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-desc" ${state.filters.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
              </select>
            </div>

            <button type="button" id="reset-filters-btn" class="btn btn-outline btn-sm btn-block">Reset Filters</button>
          </aside>

          <div>
            ${
              filtered.length
                ? `<div class="product-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr));">${filtered
                    .map(renderProductCard)
                    .join('')}</div>`
                : `<div style="background:var(--color-card-bg); border:1px solid var(--color-border); padding:40px; border-radius:var(--radius-md); text-align:center;">
                    <h3>No products match your filters</h3>
                    <p style="color:var(--color-text-muted);">Try increasing your max budget or clearing the search term.</p>
                    <button type="button" id="reset-filters-btn-empty" class="btn btn-primary btn-sm">Reset All Filters</button>
                   </div>`
            }
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderBuilderView() {
  const slots = [
    { key: 'cpu', label: 'Processor (CPU)' },
    { key: 'mobo', label: 'Motherboard' },
    { key: 'gpu', label: 'Graphics Card' },
    { key: 'ram', label: 'Memory (RAM)' },
    { key: 'ssd', label: 'NVMe Storage' },
    { key: 'cooler', label: 'CPU Cooler' },
    { key: 'psu', label: 'Power Supply' },
    { key: 'case', label: 'PC Cabinet' },
  ];

  let total = 0;
  let estWattage = 0;
  const selectedParts = [];

  slots.forEach((s) => {
    const prod = PRODUCTS.find((p) => p.id === state.builder[s.key]);
    if (prod) {
      total += prod.price;
      estWattage += prod.wattage || 0;
      selectedParts.push(prod);
    }
  });

  const cpu = PRODUCTS.find((p) => p.id === state.builder.cpu);
  const mobo = PRODUCTS.find((p) => p.id === state.builder.mobo);
  const gpu = PRODUCTS.find((p) => p.id === state.builder.gpu);
  const psu = PRODUCTS.find((p) => p.id === state.builder.psu);

  const socketMismatch = cpu?.socket && mobo?.socket && cpu.socket !== mobo.socket;
  const psuCap = psu?.psuCapacity || 850;
  const psuOk = psuCap >= estWattage + 150;

  const gpuScore = gpu?.tierScore || 45;
  const cpuScore = cpu?.tierScore || 50;
  const perfFactor = (gpuScore * 0.65 + cpuScore * 0.35) / 100;
  const fpsValorant = Math.round(460 * perfFactor);
  const fpsCS2 = Math.round(330 * perfFactor);
  const fpsApex = Math.round(235 * perfFactor);
  const fpsCyber = Math.round(125 * perfFactor);

  return `
    <section class="section esbd-3d-section esbd-section-revealed">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-kicker">ESBD Rig &amp; FPS Studio</span>
            <h1 class="section-title">3D Custom PC Builder + Live FPS Estimator</h1>
          </div>
          <span class="badge badge-cyan">Socket Check + Pro Cable Management + 24-Hr Stress Test</span>
        </div>

        ${
          socketMismatch
            ? `<div style="background:rgba(239,68,68,0.16); border:1px solid var(--color-crimson); color:#fecaca; padding:14px 18px; border-radius:var(--radius-md); margin-bottom:18px; font-weight:600;">
                ⚠ Socket Mismatch Detected: Your CPU (${cpu.socket}) does not fit the selected Motherboard (${mobo.socket}). Please align CPU &amp; Motherboard sockets!
               </div>`
            : ''
        }

        <div class="builder-layout">
          <div class="builder-slots">
            ${slots
              .map((slot) => {
                const options = PRODUCTS.filter((p) => p.builderSlot === slot.key);
                const current = PRODUCTS.find((p) => p.id === state.builder[slot.key]);
                return `
                <div class="builder-slot-card tilt-3d">
                  <div>
                    <strong style="font-family:var(--font-heading); font-size:17px;">${slot.label}</strong>
                    <div style="font-size:11.5px; color:var(--color-text-muted);">${current?.socket ? `Socket: ${current.socket}` : 'Official BD Warranty'}</div>
                  </div>
                  <select class="form-control" data-builder-slot="${slot.key}">
                    <option value="">— Skip / None —</option>
                    ${options
                      .map(
                        (opt) =>
                          `<option value="${opt.id}" ${state.builder[slot.key] === opt.id ? 'selected' : ''}>${opt.title} (${formatBDT(opt.price)})</option>`
                      )
                      .join('')}
                  </select>
                  <strong class="font-mono" style="font-size:18px; min-width:105px; text-align:right; color:var(--color-accent);">
                    ${current ? formatBDT(current.price) : '৳0'}
                  </strong>
                </div>
              `;
              })
              .join('')}
          </div>

          <aside class="builder-summary tilt-3d">
            <span class="badge badge-cyan" style="margin-bottom:10px;">Live Rig Telemetry</span>
            <h3 style="font-size:25px; margin-bottom:12px;">Build &amp; FPS Summary</h3>

            <div class="builder-summary-row">
              <span>Compatibility</span>
              <strong style="color:${socketMismatch ? '#ef4444' : '#10b981'};">${socketMismatch ? 'Socket Mismatch!' : '100% Compatible'}</strong>
            </div>
            <div class="builder-summary-row">
              <span>Estimated Peak Load</span>
              <strong class="font-mono">~${estWattage}W</strong>
            </div>
            <div class="builder-summary-row">
              <span>PSU Headroom</span>
              <strong class="font-mono" style="color:${psuOk ? '#10b981' : '#f59e0b'};">${psuCap}W (${psuOk ? 'Optimal' : 'Upgrade PSU'})</strong>
            </div>
            <div class="builder-summary-row">
              <span>0% EMI (12 Months)</span>
              <strong class="font-mono" style="color:#f59e0b;">${formatBDT(Math.round(total / 12))}/mo</strong>
            </div>

            <div style="margin-top:14px; font-size:11.5px; font-weight:700; color:#94a3b8; text-transform:uppercase;">Estimated 1440p Competitive FPS</div>
            <div class="fps-grid">
              <div class="fps-tile"><small>Valorant (High)</small><strong>${fpsValorant} FPS</strong></div>
              <div class="fps-tile"><small>CS2 (Competitive)</small><strong>${fpsCS2} FPS</strong></div>
              <div class="fps-tile"><small>Apex Legends</small><strong>${fpsApex} FPS</strong></div>
              <div class="fps-tile"><small>Cyberpunk 2077</small><strong>${fpsCyber} FPS</strong></div>
            </div>

            <div style="margin:14px 0 16px; display:flex; justify-content:space-between; align-items:baseline;">
              <span style="color:#94a3b8;">Total Build Price</span>
              <strong class="font-mono" style="font-size:28px; color:var(--color-accent);">${formatBDT(total)}</strong>
            </div>

            <button type="button" id="add-full-build-btn" class="btn btn-primary btn-block" style="margin-bottom:10px;">
              Add Complete Build to Cart
            </button>
            <p style="margin:0; font-size:12px; color:#94a3b8;">
              Includes complimentary BIOS update, cable routing &amp; 24-hr stress-test report via WhatsApp.
            </p>
          </aside>
        </div>
      </div>
    </section>
  `;
}

function renderTrackView() {
  const order = state.orders.find((o) => o.id.toUpperCase() === state.trackedOrderId.toUpperCase());
  const stages = [
    'Order Confirmed (BD Hub)',
    'Sealed / Rig Stress Tested',
    'Handed to Steadfast / Pathao Courier',
    'Out for Delivery',
  ];

  return `
    <section class="section esbd-3d-section esbd-section-revealed">
      <div class="container" style="max-width:860px;">
        <div class="section-header">
          <div>
            <span class="section-kicker">Courier Telemetry</span>
            <h1 class="section-title">Track Your Shipment</h1>
          </div>
        </div>

        <form id="track-order-form" style="display:flex; gap:10px; margin-bottom:24px;">
          <input id="track-input" class="form-control" value="${state.trackedOrderId}" placeholder="Enter Tracking ID (e.g. ESBD-202601)" />
          <button type="submit" class="btn btn-primary">Track Now</button>
        </form>

        ${
          order
            ? `<div class="tilt-3d" style="background:var(--color-card-bg); border:1px solid var(--color-border); border-radius:var(--radius-lg); padding:24px;">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
                  <div>
                    <span class="badge badge-cyan">${order.id}</span>
                    <h3 style="font-size:24px; margin-top:6px;">Destination: ${order.district}, Bangladesh</h3>
                    <div style="font-size:13px; color:var(--color-text-muted);">Customer: ${order.customer} • Payment: ${order.payment} • Placed: ${order.date}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:12px; color:var(--color-text-muted);">Order Total</div>
                    <strong class="font-mono" style="font-size:25px; color:var(--color-accent);">${formatBDT(order.total)}</strong>
                  </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; margin-bottom:20px;">
                  ${stages
                    .map(
                      (st, idx) => `
                    <div style="padding:12px; border-radius:var(--radius-md); background:${idx <= order.stage ? 'var(--color-cyan-tint)' : 'var(--color-elevated-bg)'}; border:1.5px solid ${idx <= order.stage ? 'var(--color-accent)' : 'var(--color-border)'};">
                      <div class="font-mono" style="font-size:11px; font-weight:700; color:${idx <= order.stage ? 'var(--color-accent)' : 'var(--color-text-muted)'};">STEP ${idx + 1}</div>
                      <div style="font-size:13px; font-weight:600; margin-top:4px;">${st}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <strong style="font-size:13px;">Items in Parcel:</strong>
                <ul style="margin:8px 0 0; padding-left:18px; color:var(--color-text-muted); font-size:13.5px;">
                  ${order.items.map((it) => `<li>${it}</li>`).join('')}
                </ul>
              </div>`
            : `<div style="background:var(--color-card-bg); border:1px solid var(--color-border); padding:28px; border-radius:var(--radius-md); text-align:center;">
                <h3>Tracking ID "${state.trackedOrderId}" not found</h3>
                <p style="color:var(--color-text-muted);">Try sample order <strong>ESBD-202601</strong> or place a test order in Checkout.</p>
               </div>`
        }
      </div>
    </section>
  `;
}

function renderSupportView() {
  return `
    <section class="section esbd-3d-section esbd-section-revealed">
      <div class="container" style="max-width:920px;">
        <div class="section-header">
          <div>
            <span class="section-kicker">Buyer Protection</span>
            <h1 class="section-title">Warranty, Returns &amp; BD Support Center</h1>
          </div>
        </div>

        <div class="promo-grid" style="margin-bottom:28px;">
          <div class="tilt-3d" style="background:var(--color-cyan-tint); border:1px solid rgba(16,185,129,0.38); border-radius:var(--radius-md); padding:22px;">
            <h3 style="font-size:22px; margin-bottom:8px;">ESBD Direct Contact &amp; Official Warranty</h3>
            <p style="margin:0 0 10px; font-size:14px; color:var(--color-text-muted);">
              ${ESBD_PLATFORM_INFO.tagline}
            </p>
            <p style="margin:0; font-size:13.5px;">
              Email: <strong style="color:var(--color-accent);">${ESBD_PLATFORM_INFO.email}</strong> • Hotline: <strong style="color:var(--color-accent);">${ESBD_PLATFORM_INFO.phone}</strong>
            </p>
          </div>
          <div class="tilt-3d" style="background:var(--color-amber-soft); border:1px solid rgba(245,158,11,0.38); border-radius:var(--radius-md); padding:22px;">
            <h3 style="font-size:22px; margin-bottom:8px;">48-Hour DOA &amp; Unboxing Video Rule</h3>
            <p style="margin:0; font-size:14px; color:var(--color-text-muted);">
              Please record an uncut unboxing video showing the courier shipping label, outer seal, and serial number. Report any transit damage or DOA issues within 48 hours via WhatsApp (${ESBD_PLATFORM_INFO.phone}) for instant replacement.
            </p>
          </div>
        </div>

        <div class="faq-list">
          ${FAQS.map(
            (f) => `
            <div class="faq-item open">
              <div class="faq-trigger"><span>${f.q}</span></div>
              <div class="faq-body" style="display:block;">${f.a}</div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;
}

/* ---------- Cart, Compare, Wishlist & Modals ---------- */
function getCartTotals() {
  let subtotal = 0;
  let count = 0;
  state.cart.forEach((item) => {
    const p = findItem(item.id);
    if (p) {
      subtotal += p.price * item.qty;
      count += item.qty;
    }
  });
  const discount = state.promoApplied ? Math.round(subtotal * 0.05) : 0;
  return { subtotal, discount, finalSubtotal: subtotal - discount, count };
}

function renderIndicators() {
  document.getElementById('header-wish-count').textContent = state.wishlist.length;
  const dock = document.getElementById('compare-dock');
  if (state.compare.length > 0) {
    dock.classList.add('open');
    document.getElementById('compare-dock-text').textContent = `${state.compare.length} / 3 items ready to compare`;
  } else {
    dock.classList.remove('open');
  }
}

function renderCartDrawer() {
  const { subtotal, discount, finalSubtotal, count } = getCartTotals();
  document.getElementById('header-cart-count').textContent = count;

  const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIP_THRESHOLD) * 100));
  document.getElementById('free-ship-box').innerHTML = `
    <div>${
      remaining === 0
        ? '🎉 <strong>Unlocked!</strong> You qualify for <strong>FREE Nationwide Shipping</strong> across Bangladesh.'
        : `Add <strong>${formatBDT(remaining)}</strong> more to unlock <strong>FREE Delivery</strong> across Bangladesh.`
    }</div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
  `;

  const listEl = document.getElementById('cart-items-list');
  if (!state.cart.length) {
    listEl.innerHTML = `<div style="text-align:center; padding:32px 10px; color:var(--color-text-muted);">
      <h4 style="font-size:20px; margin-bottom:6px;">Your ESBD cart is empty</h4>
      <p style="font-size:13.5px;">Explore GPUs, ViewSonic 240Hz monitors, digital vouchers, or build a custom PC!</p>
    </div>`;
  } else {
    listEl.innerHTML = state.cart
      .map((item) => {
        const p = findItem(item.id);
        if (!p) return '';
        return `
        <div class="cart-item">
          <div class="cart-thumb-box">
            ${renderProductPhoto(p, 'shop-cart-img')}
          </div>
          <div>
            <div style="font-weight:700; font-size:13.5px; line-height:1.25;">${p.title}</div>
            <div class="font-mono" style="color:var(--color-accent); font-weight:700; font-size:14px; margin-top:4px;">${formatBDT(p.price)}</div>
          </div>
          <div style="display:grid; gap:6px; justify-items:end;">
            <div class="qty-stepper">
              <button type="button" data-qty-delta="-1" data-id="${p.id}">−</button>
              <span style="padding:0 8px; font-size:13px; font-weight:700;">${item.qty}</span>
              <button type="button" data-qty-delta="1" data-id="${p.id}">+</button>
            </div>
            <button type="button" data-remove-item="${p.id}" style="background:none; border:none; color:var(--color-crimson); font-size:11.5px; cursor:pointer;">Remove</button>
          </div>
        </div>
      `;
      })
      .join('');
  }

  document.getElementById('cart-subtotal').textContent = formatBDT(finalSubtotal);
  const discRow = document.getElementById('cart-discount-row');
  if (state.promoApplied && discount > 0) {
    discRow.style.display = 'flex';
    document.getElementById('cart-discount').textContent = `-${formatBDT(discount)}`;
  } else {
    discRow.style.display = 'none';
  }
}

function addToCart(productId, qty = 1, silent = false) {
  const existing = state.cart.find((i) => i.id === productId);
  if (existing) existing.qty += qty;
  else state.cart.push({ id: productId, qty });
  saveState();
  renderCartDrawer();
  if (!silent) {
    const p = findItem(productId);
    showToast(`Added "${p?.title.slice(0, 34)}..." to cart`);
  }
}

function openQuickView(productId) {
  const p = findItem(productId);
  if (!p) return;
  const emi3 = Math.round(p.price / 3);
  const emi6 = Math.round(p.price / 6);
  const emi12 = Math.round(p.price / 12);

  document.getElementById('qv-header-title').textContent = p.brand + ' • ' + p.category.toUpperCase();
  document.getElementById('qv-body').innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1.25fr; gap:24px; align-items:center;">
      <div class="tilt-3d qv-media-box">
        ${renderProductPhoto(p, 'shop-qv-img')}
      </div>
      <div>
        <span class="badge badge-cyan" style="margin-bottom:8px; display:inline-block;">${p.badge}</span>
        <h2 style="font-size:25px; margin-bottom:8px;">${p.title}</h2>
        <p style="color:var(--color-text-muted); font-size:14px; margin:0 0 12px;">${p.spec}</p>
        <div style="background:var(--color-cyan-tint); border:1px solid rgba(16,185,129,0.35); padding:10px 12px; border-radius:var(--radius-sm); font-size:13px; font-weight:600; margin-bottom:14px;">
          🛡️ ${p.warranty} • 48-Hr DOA Protection
        </div>
        <div style="margin-bottom:12px;">
          <span class="price-current" style="font-size:27px;">${formatBDT(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old" style="font-size:15px;">${formatBDT(p.oldPrice)}</span>` : ''}
        </div>

        ${
          p.price >= 10000
            ? `<div style="background:var(--color-elevated-bg); border:1px solid var(--color-border); border-radius:var(--radius-sm); padding:10px 12px; margin-bottom:14px; font-size:12.5px;">
                <strong style="color:var(--color-gold); display:block; margin-bottom:4px;">0% EMI Plans (SSLCommerz BD Cards):</strong>
                <span class="font-mono">3 Mo: <strong>${formatBDT(emi3)}/mo</strong> • 6 Mo: <strong>${formatBDT(emi6)}/mo</strong> • 12 Mo: <strong>${formatBDT(emi12)}/mo</strong></span>
               </div>`
            : ''
        }

        <div style="display:flex; gap:10px;">
          <button type="button" class="btn btn-primary" id="qv-add-btn">Add to Cart</button>
          <button type="button" class="btn btn-crimson" id="qv-buy-btn">Express Buy Now</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('quickview-backdrop').classList.add('open');
  document.getElementById('qv-add-btn').onclick = () => {
    addToCart(p.id, 1);
    document.getElementById('quickview-backdrop').classList.remove('open');
  };
  document.getElementById('qv-buy-btn').onclick = () => {
    addToCart(p.id, 1, true);
    document.getElementById('quickview-backdrop').classList.remove('open');
    openCheckoutModal();
  };
}

function openCompareModal() {
  const items = state.compare.map(findItem).filter(Boolean);
  if (!items.length) return;
  document.getElementById('compare-body').innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Feature</th>
          ${items.map((p) => `<th>${p.title}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Brand</strong></td>${items.map((p) => `<td>${p.brand}</td>`).join('')}</tr>
        <tr><td><strong>BDT Price</strong></td>${items.map((p) => `<td class="font-mono" style="color:var(--color-accent); font-weight:700;">${formatBDT(p.price)}</td>`).join('')}</tr>
        <tr><td><strong>Key Specs</strong></td>${items.map((p) => `<td>${p.spec}</td>`).join('')}</tr>
        <tr><td><strong>Warranty</strong></td>${items.map((p) => `<td>${p.warranty}</td>`).join('')}</tr>
        <tr><td><strong>Wattage</strong></td>${items.map((p) => `<td class="font-mono">${p.wattage ? `~${p.wattage}W` : 'N/A'}</td>`).join('')}</tr>
        <tr><td><strong>Action</strong></td>${items.map((p) => `<td><button type="button" class="btn btn-sm btn-primary" data-add-cart="${p.id}">Add to Cart</button></td>`).join('')}</tr>
      </tbody>
    </table>
  `;
  document.getElementById('compare-backdrop').classList.add('open');
}

function openWishlistModal() {
  const items = state.wishlist.map(findItem).filter(Boolean);
  document.getElementById('wishlist-body').innerHTML = items.length
    ? `<div style="display:grid; gap:12px;">
        ${items
          .map(
            (p) => `
          <div class="cart-item">
            <div class="cart-thumb-box">${renderProductPhoto(p, 'shop-cart-img')}</div>
            <div>
              <strong>${p.title}</strong>
              <div class="font-mono" style="color:var(--color-accent); font-weight:700;">${formatBDT(p.price)}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-sm btn-primary" data-add-cart="${p.id}">Add</button>
              <button type="button" class="btn btn-sm btn-outline" data-toggle-wish="${p.id}">Remove</button>
            </div>
          </div>`
          )
          .join('')}
       </div>`
    : `<p style="color:var(--color-text-muted); text-align:center; padding:24px 0;">No saved items yet. Tap ♡ on any gear card to save it!</p>`;
  document.getElementById('wishlist-backdrop').classList.add('open');
}

function openCheckoutModal() {
  if (!state.cart.length) {
    showToast('Your cart is empty — add gear first!');
    return;
  }
  updateCheckoutSummary();
  document.getElementById('cart-backdrop').classList.remove('open');
  document.getElementById('checkout-backdrop').classList.add('open');
}

function updateCheckoutSummary() {
  const { finalSubtotal } = getCartTotals();
  const district = document.getElementById('checkout-district').value;
  const shipping = finalSubtotal >= FREE_SHIP_THRESHOLD ? 0 : district === 'Dhaka' ? 60 : 120;
  const grandTotal = finalSubtotal + shipping;
  document.getElementById('checkout-summary-box').innerHTML = `
    <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>Items Total</span><strong class="font-mono">${formatBDT(finalSubtotal)}</strong></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>Delivery (${district})</span><strong class="font-mono">${shipping === 0 ? 'FREE (৳0)' : formatBDT(shipping)}</strong></div>
    <div style="display:flex; justify-content:space-between; border-top:1px solid var(--color-border); padding-top:8px; margin-top:8px; font-size:16px;">
      <strong>Payable Amount (${state.selectedPayment})</strong>
      <strong class="font-mono" style="color:var(--color-accent);">${formatBDT(grandTotal)}</strong>
    </div>
  `;
}

/* ---------- Render Router ---------- */
function renderApp() {
  applyTheme();
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === state.view);
  });

  const root = document.getElementById('app-root');
  if (state.view === 'home') root.innerHTML = renderHomeView();
  else if (state.view === 'catalog') root.innerHTML = renderCatalogView(false);
  else if (state.view === 'refurbished') root.innerHTML = renderCatalogView(true);
  else if (state.view === 'builder') root.innerHTML = renderBuilderView();
  else if (state.view === 'track') root.innerHTML = renderTrackView();
  else if (state.view === 'support') root.innerHTML = renderSupportView();

  renderCartDrawer();
  renderIndicators();
  observe3DSections();
}

function navigateTo(view) {
  state.view = view;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Event Wiring ---------- */
document.addEventListener('click', (e) => {
  if (e.target.id === 'theme-toggle-btn') {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    showToast(`Switched to ${state.theme === 'dark' ? 'ESBD 3D Dark' : 'Daylight Shop'} theme`);
    return;
  }

  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    navigateTo(navBtn.dataset.nav);
    return;
  }

  const brandBtn = e.target.closest('[data-brand-pick]');
  if (brandBtn) {
    state.filters.brand = brandBtn.dataset.brandPick;
    state.filters.category = 'all';
    state.filters.search = '';
    navigateTo('catalog');
    return;
  }

  const catBtn = e.target.closest('[data-cat]');
  if (catBtn) {
    state.filters.category = catBtn.dataset.cat;
    state.filters.brand = 'all';
    state.filters.search = '';
    navigateTo('catalog');
    return;
  }

  const tabBtn = e.target.closest('[data-home-tab]');
  if (tabBtn) {
    state.activeTab = tabBtn.dataset.homeTab;
    renderApp();
    return;
  }

  const addBtn = e.target.closest('[data-add-cart]');
  if (addBtn) {
    addToCart(addBtn.dataset.addCart, 1);
    return;
  }

  const bundleBtn = e.target.closest('[data-add-bundle]');
  if (bundleBtn) {
    const bundle = ARENA_EVENTS_AND_LOADOUTS.find((l) => l.id === bundleBtn.dataset.addBundle);
    if (bundle) {
      bundle.items.forEach((id) => addToCart(id, 1, true));
      showToast(`Added "${bundle.title}" (${bundle.items.length} items) to cart!`);
      document.getElementById('cart-backdrop').classList.add('open');
    }
    return;
  }

  const wishBtn = e.target.closest('[data-toggle-wish]');
  if (wishBtn) {
    const id = wishBtn.dataset.toggleWish;
    if (state.wishlist.includes(id)) {
      state.wishlist = state.wishlist.filter((x) => x !== id);
      showToast('Removed from Saved Gear');
    } else {
      state.wishlist.push(id);
      showToast('Saved to Wishlist');
    }
    saveState();
    renderApp();
    if (document.getElementById('wishlist-backdrop').classList.contains('open')) openWishlistModal();
    return;
  }

  const cmpBtn = e.target.closest('[data-toggle-compare]');
  if (cmpBtn) {
    const id = cmpBtn.dataset.toggleCompare;
    if (state.compare.includes(id)) {
      state.compare = state.compare.filter((x) => x !== id);
    } else if (state.compare.length >= 3) {
      showToast('You can compare up to 3 items at once.');
      return;
    } else {
      state.compare.push(id);
    }
    saveState();
    renderApp();
    return;
  }

  const qvBtn = e.target.closest('[data-quickview]');
  if (qvBtn) {
    openQuickView(qvBtn.dataset.quickview);
    return;
  }

  const faqBtn = e.target.closest('[data-faq-toggle]');
  if (faqBtn) {
    faqBtn.closest('.faq-item').classList.toggle('open');
    return;
  }

  const qtyBtn = e.target.closest('[data-qty-delta]');
  if (qtyBtn) {
    const id = qtyBtn.dataset.id;
    const delta = Number(qtyBtn.dataset.qtyDelta);
    const item = state.cart.find((i) => i.id === id);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
      saveState();
      renderCartDrawer();
    }
    return;
  }

  const remBtn = e.target.closest('[data-remove-item]');
  if (remBtn) {
    state.cart = state.cart.filter((i) => i.id !== remBtn.dataset.removeItem);
    saveState();
    renderCartDrawer();
    return;
  }

  const payOpt = e.target.closest('[data-pay]');
  if (payOpt) {
    state.selectedPayment = payOpt.dataset.pay;
    document.querySelectorAll('#payment-options .payment-option').forEach((el) => el.classList.remove('selected'));
    payOpt.classList.add('selected');
    updateCheckoutSummary();
    return;
  }

  if (e.target.id === 'add-full-build-btn') {
    const ids = Object.values(state.builder).filter(Boolean);
    ids.forEach((id) => addToCart(id, 1, true));
    showToast(`Added ${ids.length} Custom PC components to your cart!`);
    document.getElementById('cart-backdrop').classList.add('open');
    return;
  }

  if (e.target.id === 'reset-filters-btn' || e.target.id === 'reset-filters-btn-empty') {
    state.filters = { category: 'all', brand: 'all', sort: 'featured', maxPrice: 200000, search: '' };
    renderApp();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'filter-category') {
    state.filters.category = e.target.value;
    renderApp();
  } else if (e.target.id === 'filter-brand') {
    state.filters.brand = e.target.value;
    renderApp();
  } else if (e.target.id === 'filter-sort') {
    state.filters.sort = e.target.value;
    renderApp();
  } else if (e.target.id === 'filter-price') {
    state.filters.maxPrice = Number(e.target.value);
    renderApp();
  } else if (e.target.dataset.builderSlot) {
    state.builder[e.target.dataset.builderSlot] = e.target.value;
    saveState();
    renderApp();
  } else if (e.target.id === 'checkout-district') {
    updateCheckoutSummary();
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'notify-drop-form') {
    e.preventDefault();
    const player = document.getElementById('notify-name').value.trim();
    const contact = document.getElementById('notify-contact').value.trim();
    const alerts = loadJSON('esbd_drop_alerts', []);
    alerts.push({ player, contact, date: new Date().toISOString().slice(0, 10) });
    localStorage.setItem('esbd_drop_alerts', JSON.stringify(alerts));
    e.target.reset();
    showToast(`Registered ${player} for ESBD Pro Armory restock alerts!`);
  } else if (e.target.id === 'track-order-form') {
    e.preventDefault();
    state.trackedOrderId = document.getElementById('track-input').value.trim();
    renderApp();
  } else if (e.target.id === 'checkout-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { finalSubtotal } = getCartTotals();
    const district = fd.get('district');
    const shipping = finalSubtotal >= FREE_SHIP_THRESHOLD ? 0 : district === 'Dhaka' ? 60 : 120;
    const newId = 'ESBD-' + Math.floor(100000 + Math.random() * 900000);
    const itemNames = state.cart.map((c) => {
      const p = findItem(c.id);
      return `${p?.title || c.id} × ${c.qty}`;
    });
    state.orders.unshift({
      id: newId,
      customer: fd.get('name'),
      district,
      payment: state.selectedPayment,
      total: finalSubtotal + shipping,
      date: new Date().toISOString().slice(0, 10),
      stage: 0,
      items: itemNames,
    });
    state.cart = [];
    state.promoApplied = false;
    state.trackedOrderId = newId;
    saveState();
    document.getElementById('checkout-backdrop').classList.remove('open');
    showToast(`Order Confirmed! Tracking ID: ${newId}`);
    navigateTo('track');
  }
});

// Live Global Search
const searchInput = document.getElementById('global-search');
const searchDropdown = document.getElementById('search-dropdown');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchDropdown.classList.remove('open');
    return;
  }
  const matches = ALL_BUYABLE.filter((p) => `${p.title} ${p.brand} ${p.category}`.toLowerCase().includes(q)).slice(0, 6);
  searchDropdown.innerHTML = matches.length
    ? matches
        .map(
          (m) => `
        <div class="search-result-item" data-search-pick="${m.id}">
          <div style="display:flex; align-items:center; gap:10px; min-width:0;">
            ${m.image ? `<img src="${m.image}" alt="" class="search-result-thumb" />` : ''}
            <div style="min-width:0;">
              <div style="font-weight:700; font-size:13.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${m.title}</div>
              <div style="font-size:12px; color:var(--color-text-muted);">${m.brand} • ${m.warranty}</div>
            </div>
          </div>
          <strong class="font-mono" style="color:var(--color-accent); white-space:nowrap;">${formatBDT(m.price)}</strong>
        </div>`
        )
        .join('')
    : '<div style="padding:14px; font-size:13px; color:var(--color-text-muted);">No matching gear found.</div>';
  searchDropdown.classList.add('open');
});

searchDropdown.addEventListener('click', (e) => {
  const item = e.target.closest('[data-search-pick]');
  if (item) {
    searchDropdown.classList.remove('open');
    openQuickView(item.dataset.searchPick);
  }
});

document.getElementById('search-clear-btn').onclick = () => {
  state.filters.search = searchInput.value.trim();
  state.filters.category = 'all';
  state.filters.brand = 'all';
  searchDropdown.classList.remove('open');
  navigateTo('catalog');
};

// Drawer & Modal Controls
document.getElementById('open-cart-btn').onclick = () => document.getElementById('cart-backdrop').classList.add('open');
document.getElementById('close-cart-btn').onclick = () => document.getElementById('cart-backdrop').classList.remove('open');
document.getElementById('close-qv-btn').onclick = () => document.getElementById('quickview-backdrop').classList.remove('open');
document.getElementById('close-checkout-btn').onclick = () => document.getElementById('checkout-backdrop').classList.remove('open');
document.getElementById('open-compare-btn').onclick = openCompareModal;
document.getElementById('close-compare-btn').onclick = () => document.getElementById('compare-backdrop').classList.remove('open');
document.getElementById('clear-compare-btn').onclick = () => {
  state.compare = [];
  saveState();
  renderApp();
};
document.getElementById('open-wishlist-btn').onclick = openWishlistModal;
document.getElementById('close-wishlist-btn').onclick = () => document.getElementById('wishlist-backdrop').classList.remove('open');
document.getElementById('proceed-checkout-btn').onclick = openCheckoutModal;

document.getElementById('apply-promo-btn').onclick = () => {
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  if (code === 'ESPORTSBD5') {
    state.promoApplied = true;
    saveState();
    renderCartDrawer();
    showToast('Promo ESPORTSBD5 applied — 5% off!');
  } else {
    showToast('Invalid promo code. Try ESPORTSBD5');
  }
};

['cart-backdrop', 'quickview-backdrop', 'checkout-backdrop', 'compare-backdrop', 'wishlist-backdrop'].forEach((id) => {
  document.getElementById(id).addEventListener('click', (e) => {
    if (e.target.id === id) e.target.classList.remove('open');
  });
});

// 3D Three.js Arena Globe & Nebula handled by /assets/esbd-platform-3d.js
renderApp();
syncProductsFromBackend();
