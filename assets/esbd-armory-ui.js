/**
 * E-SPORTS BANGLADESH (ESBD) — PRO ARMORY UNIFIED UI & CONTRAST ENGINE v4
 * Mirrors /shop's exact background bands (Dark-Glass + Emerald + Crimson),
 * scroll progress bar, 3D cursor spotlight, and Pro Armory Ticker across
 * Home (/) and all sub-pages (/tournaments, /newsroom, /communities, /creators,
 * /leaderboards, /work, /about, /contact, /portal).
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

  // 2. Cursor Spotlight Coordinates (--mx, --my) on Cards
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

  // 3. Apply /shop-style Alternating Section Contrast Bands (Muted / Emerald / Crimson)
  function applyArmorySectionBands() {
    const sections = Array.from(document.querySelectorAll('#root section'));
    if (!sections.length) return;

    sections.forEach((sec, idx) => {
      if (idx === 0) return; // Hero preserves 3D Canvas + Dual Emerald/Crimson Glow
      sec.classList.remove('esbd-armory-band-muted', 'esbd-armory-band-cyan', 'esbd-armory-band-crimson');
      if (idx % 3 === 1) {
        sec.classList.add('esbd-armory-band-muted');
        sec.style.setProperty('background', 'rgba(11, 15, 19, 0.88)', 'important');
      } else if (idx % 3 === 2) {
        sec.classList.add('esbd-armory-band-cyan');
        sec.style.setProperty(
          'background',
          'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(11, 15, 19, 0.90) 65%, rgba(56, 189, 248, 0.07) 100%)',
          'important'
        );
      } else {
        sec.classList.add('esbd-armory-band-crimson');
        sec.style.setProperty(
          'background',
          'linear-gradient(135deg, rgba(239, 68, 68, 0.11) 0%, rgba(14, 11, 15, 0.92) 58%, rgba(16, 185, 129, 0.07) 100%)',
          'important'
        );
      }
    });
  }

  // 4. Inject Pro Armory Ticker Band after Hero on Home & Newsroom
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

  // 5. Live CMS Site-Config Overrides (Logos, Ticker, Writings)
  let cachedSiteConfig = null;
  function applySiteConfigOverrides(cfg) {
    if (!cfg) return;
    if (cfg.brand) {
      if (cfg.brand.navbarLogoUrl) {
        document.querySelectorAll('header .logo-group img, .esbd-nav .logo-group img, [data-testid="logo-esbd"] img').forEach(img => {
          if (img.src !== cfg.brand.navbarLogoUrl && !img.src.endsWith(cfg.brand.navbarLogoUrl)) {
            img.src = cfg.brand.navbarLogoUrl;
          }
        });
      }
      if (cfg.brand.footerLogoUrl) {
        document.querySelectorAll('footer img').forEach(img => {
          if (img.alt && img.alt.toLowerCase().includes('esports') || img.alt.toLowerCase().includes('e-sports')) {
            img.src = cfg.brand.footerLogoUrl;
          }
        });
      }
    }
    if (Array.isArray(cfg.tickerItems) && cfg.tickerItems.length > 0) {
      const track = document.querySelector('#esbd-armory-ticker .esbd-armory-ticker-track');
      if (track) {
        const html = [...cfg.tickerItems, ...cfg.tickerItems]
          .map(t => `<span class="esbd-armory-ticker-item"><span class="esbd-armory-ticker-dot"></span>${t}</span>`)
          .join('');
        if (track.innerHTML !== html) track.innerHTML = html;
      }
    }
  }

  function loadLiveSiteConfig() {
    fetch('/api/site-config')
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        if (res && res.config) {
          cachedSiteConfig = res.config;
          applySiteConfigOverrides(cachedSiteConfig);
        }
      })
      .catch(() => {});
  }

  let syncTimer = null;
  function syncArmoryUI() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      applyArmorySectionBands();
      injectArmoryTicker();
      if (cachedSiteConfig) applySiteConfigOverrides(cachedSiteConfig);
    }, 60);
  }

  function boot() {
    ensureScrollProgressBar();
    syncArmoryUI();
    loadLiveSiteConfig();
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
