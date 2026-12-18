/**
 * E-SPORTS BANGLADESH (ESBD) — PRO ARMORY INTERACTIVE UI ENHANCER
 * Adds shop.html-style cursor spotlight tracking (.glass, article, .news-card)
 * and a sleek Pro Armory Ticker Band on the Landing Page.
 */
(function () {
  if (window.__esbdArmoryUiLoaded) return;
  window.__esbdArmoryUiLoaded = true;

  // 1. Cursor Spotlight Coordinates (--mx, --my) on Cards
  document.addEventListener('mousemove', function (e) {
    const card = e.target && e.target.closest
      ? e.target.closest('.glass, article.rounded-xl, .bg-card.rounded-xl, .news-card')
      : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%';
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%';
    card.style.setProperty('--mx', x);
    card.style.setProperty('--my', y);
  }, { passive: true });

  // 2. Inject Pro Armory Ticker Band after first hero section on Home
  function injectArmoryTicker() {
    const p = window.location.pathname;
    const hash = window.location.hash;
    const isHome = (p === '/' || p === '/index.html') && (!hash || hash === '#/' || hash === '#');
    if (!isHome) return;
    if (document.getElementById('esbd-armory-ticker')) return;

    const firstSection = document.querySelector('#root section');
    if (!firstSection || !firstSection.parentElement) return;

    const items = [
      'ESBD SEASON 2026 • NATIONAL ESPORTS INFRASTRUCTURE',
      'FREE ENTRY TOURNAMENTS • SPONSOR-FUNDED PRIZE POOLS',
      'AES-256 ENCRYPTED MATCH ROOM CREDENTIALS',
      '2M+ COMMUNITY REACH • 85,000+ VERIFIED ATHLETES',
      'PRO ARMORY SHOP • CUSTOM PC + FPS LAB • 0% EMI',
      '14+ YEARS ON STAGE • WCG • COMMONWEALTH • IESF BALI'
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

  function boot() {
    injectArmoryTicker();
    const obs = new MutationObserver(() => injectArmoryTicker());
    const root = document.getElementById('root');
    if (root) obs.observe(root, { childList: true, subtree: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
