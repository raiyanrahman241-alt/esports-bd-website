/**
 * E-SPORTS BANGLADESH (ESBD) — PRO ARMORY UNIFIED UI & CONTRAST ENGINE
 * Mirrors /shop's exact background bands, scroll progress bar, 3D cursor spotlight,
 * and Pro Armory Ticker across Home (/) and all sub-pages (/tournaments, /newsroom,
 * /communities, /creators, /leaderboards, /work, /about, /contact, /portal).
 */
(function () {
  if (window.__esbdArmoryUiLoaded) return;
  window.__esbdArmoryUiLoaded = true;

  // 1. Signature ESBD Top Scroll Progress Bar (Matches /shop)
  function ensureScrollProgressBar() {
    if (document.getElementById('esbd-scroll-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'esbd-scroll-progress';
    bar.className = 'esbd-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      bar.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // 2. Cursor Spotlight Coordinates (--mx, --my) + Subtle 3D Hover Polish on Cards
  document.addEventListener('mousemove', function (e) {
    const card = e.target && e.target.closest
      ? e.target.closest('.glass, article, .bg-card, .news-card, .featured-article')
      : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%';
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%';
    card.style.setProperty('--mx', x);
    card.style.setProperty('--my', y);
  }, { passive: true });

  // 3. Apply /shop-style Alternating Section Contrast Bands across every SPA route
  function applyArmorySectionBands() {
    const sections = Array.from(document.querySelectorAll('#root section'));
    if (!sections.length) return;

    sections.forEach((sec, idx) => {
      if (idx === 0) return; // Hero stays open to 3D Canvas + Radial Hero Glow
      sec.classList.remove('esbd-armory-band-muted', 'esbd-armory-band-cyan');
      if (idx % 3 === 2) {
        sec.classList.add('esbd-armory-band-cyan');
        sec.style.setProperty(
          'background',
          'linear-gradient(135deg, rgba(16, 185, 129, 0.11) 0%, rgba(11, 15, 19, 0.88) 100%)',
          'important'
        );
      } else if (idx % 2 === 1) {
        sec.classList.add('esbd-armory-band-muted');
        sec.style.setProperty('background', 'rgba(11, 15, 19, 0.86)', 'important');
      }
    });
  }

  // 4. Inject Pro Armory Ticker Band after first hero section on Home & Newsroom
  function injectArmoryTicker() {
    const p = window.location.pathname;
    const hash = window.location.hash;
    const isHome = (p === '/' || p === '/index.html') && (!hash || hash === '#/' || hash === '#');
    const isNews = p.includes('newsroom');
    if (!isHome && !isNews) return;
    if (document.getElementById('esbd-armory-ticker')) return;

    const firstSection = document.querySelector('#root section, .news-hero');
    if (!firstSection || !firstSection.parentElement) return;

    const items = [
      'ESBD SEASON 2026 • NATIONAL ESPORTS INFRASTRUCTURE',
      'FREE ENTRY TOURNAMENTS • SPONSOR-FUNDED PRIZE POOLS',
      'AES-256 ENCRYPTED MATCH ROOM CREDENTIALS',
      '85,000+ VERIFIED ATHLETES • 2M+ COMMUNITY REACH',
      'PRO ARMORY SHOP • CUSTOM PC + FPS LAB • 0% EMI',
      'SINCE 2012 • WCG • COMMONWEALTH UK • IESF BALI'
    ];
    const trackHtml = [...items, ...items]
      .map(t => `<span class="esbd-armory-ticker-item"><span class="esbd-armory-ticker-dot"></span>${t}</span>`)
      .join('');

    const ticker = document.createElement('div');
    ticker.id = 'esbd-armory-ticker';
    ticker.className = 'esbd-armory-ticker';
    ticker.innerHTML = `<div class="esbd-armory-ticker-track">${trackHtml}</div>`;
    firstSection.parentElement.insertBefore(ticker, firstSection.nextSibling);
  }

  let syncTimer = null;
  function syncArmoryUI() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      applyArmorySectionBands();
      injectArmoryTicker();
    }, 60);
  }

  function boot() {
    ensureScrollProgressBar();
    syncArmoryUI();
    const obs = new MutationObserver(syncArmoryUI);
    const root = document.getElementById('root');
    if (root) obs.observe(root, { childList: true, subtree: false });
    window.addEventListener('popstate', syncArmoryUI);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
