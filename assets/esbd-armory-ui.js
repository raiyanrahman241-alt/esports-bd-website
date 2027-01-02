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
  function removeArmoryTicker() {
    const existing = document.getElementById('esbd-armory-ticker');
    if (existing && existing.parentNode) {
      try { existing.parentNode.removeChild(existing); } catch (_) {}
    }
  }

  function injectArmoryTicker() {
    const p = window.location.pathname;
    const hash = window.location.hash;
    const isHome = (p === '/' || p === '/index.html') && (!hash || hash === '#/' || hash === '#');
    const isNews = p.includes('newsroom');
    if (!isHome && !isNews) {
      removeArmoryTicker();
      return;
    }
    if (document.getElementById('esbd-armory-ticker')) return;

    const firstSection = document.querySelector('#root section, .news-hero');
    if (!firstSection || !firstSection.parentElement || !document.contains(firstSection)) return;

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
    try {
      firstSection.parentElement.insertBefore(ticker, firstSection.nextSibling);
    } catch (_) {}
  }

  // 5. Live CMS Site-Config Overrides (Logos, Ticker, Writings, Section Titles)
  let cachedSiteConfig = null;
  function applySiteConfigOverrides(cfg) {
    if (!cfg) return;
    const custom = cfg._customized || {};

    if (cfg.brand) {
      if (cfg.brand.navbarLogoUrl) {
        document.querySelectorAll('header [data-testid="logo-esbd"] img, header .logo-group img, .esbd-nav .logo-group img').forEach(img => {
          if (img.getAttribute('src') !== cfg.brand.navbarLogoUrl) {
            img.src = cfg.brand.navbarLogoUrl;
          }
        });
      }
      if (cfg.brand.footerLogoUrl) {
        document.querySelectorAll('footer [data-testid="logo-esbd"] img, footer img').forEach(img => {
          const isBrandLogo = Boolean(img.closest('[data-testid="logo-esbd"]')) ||
            (img.alt && (img.alt.toLowerCase().includes('esports') || img.alt.toLowerCase().includes('e-sports') || img.alt.toLowerCase().includes('esbd')));
          if (isBrandLogo && img.getAttribute('src') !== cfg.brand.footerLogoUrl) {
            img.src = cfg.brand.footerLogoUrl;
          }
        });
      }
      if (custom.brand && cfg.brand.siteName && document.title !== cfg.brand.siteName) {
        document.title = cfg.brand.siteName;
      }
      if (custom.brand && cfg.brand.footerTagline) {
        const fp = document.querySelector('footer p');
        if (fp && fp.textContent !== cfg.brand.footerTagline) {
          fp.textContent = cfg.brand.footerTagline;
        }
      }
    }

    if (custom.hero && cfg.hero) {
      const heroSec = document.querySelector('#root section');
      if (heroSec && (window.location.pathname === '/' || window.location.pathname === '/index.html')) {
        if (cfg.hero.eyebrow) {
          let pill = heroSec.querySelector('[data-esbd-cms-slot="hero-eyebrow"]');
          if (!pill) {
            const candidates = Array.from(heroSec.querySelectorAll('span, div, p')).slice(0, 12);
            pill = candidates.find(el => {
              const t = (el.textContent || '').trim();
              return t.length > 4 && t.length < 80 && /ESPORTS|SEASON|BANGLADESH|SINCE/i.test(t) && el.children.length <= 2;
            }) || null;
            if (pill) pill.dataset.esbdCmsSlot = 'hero-eyebrow';
          }
          if (pill && pill.textContent !== cfg.hero.eyebrow) {
            pill.textContent = cfg.hero.eyebrow;
          }
        }
        if (cfg.hero.headline) {
          const h1 = heroSec.querySelector('h1');
          if (h1 && h1.dataset.esbdCmsHeadline !== cfg.hero.headline) {
            h1.dataset.esbdCmsHeadline = cfg.hero.headline;
            h1.textContent = cfg.hero.headline;
          }
        }
        if (cfg.hero.subtitle) {
          let sub = heroSec.querySelector('[data-esbd-cms-slot="hero-subtitle"]') || heroSec.querySelector('p');
          if (sub) {
            sub.dataset.esbdCmsSlot = 'hero-subtitle';
            if (sub.textContent !== cfg.hero.subtitle) sub.textContent = cfg.hero.subtitle;
          }
        }
        if (cfg.hero.primaryCtaText || cfg.hero.secondaryCtaText) {
          const ctas = Array.from(heroSec.querySelectorAll('a, button')).filter(el => {
            const t = (el.textContent || '').trim();
            return t.length > 1 && t.length < 40;
          });
          if (cfg.hero.primaryCtaText && ctas[0]) {
            ctas[0].dataset.esbdCmsSlot = 'hero-cta1';
            if (ctas[0].textContent.trim() !== cfg.hero.primaryCtaText) {
              ctas[0].textContent = cfg.hero.primaryCtaText;
            }
          }
          if (cfg.hero.secondaryCtaText && ctas[1]) {
            ctas[1].dataset.esbdCmsSlot = 'hero-cta2';
            if (ctas[1].textContent.trim() !== cfg.hero.secondaryCtaText) {
              ctas[1].textContent = cfg.hero.secondaryCtaText;
            }
          }
        }
        if (cfg.hero.heroBannerUrl) {
          const bgImg = heroSec.querySelector('img[src*="arena"], img[src*="hero"], img[src*="banner"], [data-esbd-cms-slot="hero-banner"]');
          if (bgImg) {
            bgImg.dataset.esbdCmsSlot = 'hero-banner';
            if (bgImg.getAttribute('src') !== cfg.hero.heroBannerUrl) {
              bgImg.src = cfg.hero.heroBannerUrl;
            }
          }
        }
      }
    }

    if (custom.sections && cfg.sections) {
      if (cfg.sections.trustedBrandsTitle) {
        let bt = document.querySelector('[data-esbd-cms-slot="trusted-brands-title"]');
        if (!bt) {
          bt = Array.from(document.querySelectorAll('#root section p')).find(
            p => p.textContent && /Trusted by 100\+ brands/i.test(p.textContent)
          ) || null;
          if (bt) bt.dataset.esbdCmsSlot = 'trusted-brands-title';
        }
        if (bt && bt.textContent !== cfg.sections.trustedBrandsTitle) {
          bt.textContent = cfg.sections.trustedBrandsTitle;
        }
      }
      if (cfg.sections.partnersTitle) {
        const pt = document.querySelector('#esbd-sponsors-showcase h2');
        if (pt && pt.textContent !== cfg.sections.partnersTitle) {
          pt.textContent = cfg.sections.partnersTitle;
        }
      }
      if (cfg.sections.partnersEyebrow) {
        const pe = document.querySelector('#esbd-sponsors-showcase .esbd-section-kicker, #esbd-sponsors-showcase span');
        if (pe && pe.textContent !== cfg.sections.partnersEyebrow) {
          pe.textContent = cfg.sections.partnersEyebrow;
        }
      }
      if (cfg.sections.partnersSubtitle) {
        const ps = document.querySelector('#esbd-sponsors-showcase p');
        if (ps && ps.textContent !== cfg.sections.partnersSubtitle) {
          ps.textContent = cfg.sections.partnersSubtitle;
        }
      }
      if (cfg.sections.newsroomTitle) {
        const nt = document.querySelector('#esbd-newsroom-preview h2');
        if (nt && nt.textContent !== cfg.sections.newsroomTitle) nt.textContent = cfg.sections.newsroomTitle;
      }
      if (cfg.sections.shopPromoTitle) {
        const st = document.querySelector('#esbd-shop-promo h2');
        if (st && st.textContent !== cfg.sections.shopPromoTitle) st.textContent = cfg.sections.shopPromoTitle;
      }
    }

    if (custom.pages && cfg.pages) {
      const p = window.location.pathname;
      const setHeading = (selector, text) => {
        if (!text) return;
        const el = document.querySelector(selector);
        if (el && el.textContent.trim() !== text) el.textContent = text;
      };
      if (p.startsWith('/about') || p.startsWith('/team')) {
        const visionHeading = Array.from(document.querySelectorAll('#root section h2')).find(
          h => /The Visionary Behind ESBD|The people behind ESBD/i.test(h.textContent || '')
        );
        if (visionHeading && cfg.pages.aboutTitle && visionHeading.textContent.trim() !== cfg.pages.aboutTitle) {
          visionHeading.textContent = cfg.pages.aboutTitle;
        }
      } else if (p.startsWith('/tournaments')) {
        setHeading('#root main h1, #root section h1', cfg.pages.tournamentsTitle);
      } else if (p.startsWith('/communities')) {
        setHeading('#root main h1, #root section h1', cfg.pages.communityTitle);
      } else if (p.startsWith('/work')) {
        setHeading('#root main h1, #root section h1', cfg.pages.workTitle);
      }
      if (cfg.pages.contactEmail) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
          a.href = 'mailto:' + cfg.pages.contactEmail;
          if (a.textContent.includes('@')) a.textContent = cfg.pages.contactEmail;
        });
      }
      if (cfg.pages.contactPhone) {
        document.querySelectorAll('a[href^="tel:"]').forEach(a => {
          a.href = 'tel:' + cfg.pages.contactPhone.replace(/[^+\d]/g, '');
          if (/\+?\d[\d\s-]{6,}/.test(a.textContent)) a.textContent = cfg.pages.contactPhone;
        });
      }
    }

    if (Array.isArray(cfg.tickerItems) && cfg.tickerItems.length > 0) {
      const track = document.querySelector('#esbd-armory-ticker .esbd-armory-ticker-track');
      if (track) {
        const escTicker = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const html = [...cfg.tickerItems, ...cfg.tickerItems]
          .map(t => `<span class="esbd-armory-ticker-item"><span class="esbd-armory-ticker-dot"></span>${escTicker(t)}</span>`)
          .join('');
        if (track.innerHTML !== html) track.innerHTML = html;
      }
    }
  }

  function loadLiveSiteConfig() {
    fetch('/api/site-config', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        if (res && res.config) {
          cachedSiteConfig = res.config;
          applySiteConfigOverrides(cachedSiteConfig);
        }
      })
      .catch(() => {});
  }

  function injectLegalFooterLinks() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    if (footer.querySelector('#esbd-legal-footer-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'esbd-legal-footer-bar';
    bar.style.cssText = 'max-width:1280px; margin:16px auto 0; padding:12px 24px 6px; border-top:1px solid rgba(255,255,255,0.08); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; font-size:0.78rem; color:#94a3b8;';
    bar.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; gap:16px; align-items:center;">
        <a href="/privacy" style="color:#cbd5e1; text-decoration:none; font-weight:600;">Privacy Policy</a>
        <a href="/terms" style="color:#cbd5e1; text-decoration:none; font-weight:600;">Terms of Service</a>
        <a href="/rules" style="color:#cbd5e1; text-decoration:none; font-weight:600;">Tournament Rules</a>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:14px; align-items:center;">
        <a href="/partners" style="color:#6ee7b7; text-decoration:none;">Partners Hub</a>
        <a href="/campus" style="color:#6ee7b7; text-decoration:none;">Campus Hub</a>
        <a href="/portfolio" style="color:#6ee7b7; text-decoration:none;">Founder 3D Portfolio</a>
      </div>
    `;
    footer.appendChild(bar);
  }

  let syncTimer = null;
  function syncArmoryUI() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      applyArmorySectionBands();
      injectArmoryTicker();
      injectLegalFooterLinks();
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
    window.addEventListener('popstate', () => {
      syncArmoryUI();
      loadLiveSiteConfig();
    });
    window.addEventListener('focus', loadLiveSiteConfig);
    window.addEventListener('storage', (e) => {
      if (e.key === 'esbd_cms_updated') loadLiveSiteConfig();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
