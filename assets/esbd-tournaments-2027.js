/**
 * E-SPORTS BANGLADESH (ESBD) — 2027 MAJOR EVENTS CIRCUIT SHOWCASE
 * Renders flagship 2027 tournaments on /tournaments with bespoke logos & pro platform details
 */
(function () {
  'use strict';

  if (window.__ESBD_TOURNAMENTS_2027_INIT__) return;
  window.__ESBD_TOURNAMENTS_2027_INIT__ = true;

  const MAJOR_EVENTS_2027 = [
    {
      id: 'bsgl-2027',
      slug: 'bsgl-2027',
      kind: 'league',
      accent: 'emerald',
      seasonTag: 'Official League · 2027',
      statusLabel: 'Registration Open',
      kicker: '8 Esports Titles · National Championship League',
      title: 'Bangladesh Super Gaming League 2027 (BSGL)',
      logoUrl: '/img/events/esbd-fb.jpg',
      bannerUrl: '/img/gallery/arena-stage.jpg',
      fbUrl: 'https://www.facebook.com/share/1FUN76A1si/?mibextid=wwXIfr',
      prizePool: 'BDT 25,00,000',
      pathway: 'Online → Regional → LAN',
      slots: '512 Teams / Players',
      features: [
        '8 esports titles across PC, Console & Mobile divisions',
        'National online qualifiers open across Bangladesh',
        'Regional competitions leading divisional brackets',
        'LAN playoffs and grand finals on main arena stage',
        'Multi-brand sponsorship opportunities & OEM activations',
      ],
      tags: ['Free Fire', 'PUBG Mobile', 'VALORANT', 'CS2', 'EA SPORTS FC', 'eFootball', 'Mobile Legends', 'Honor of Kings'],
    },
    {
      id: 'wcg-national-showdown-bd-2027',
      slug: 'wcg-national-showdown-2027',
      kind: 'tournament',
      accent: 'cyan',
      seasonTag: 'Official WCG Concept',
      statusLabel: '2027 Open Track',
      kicker: 'World Cyber Games · Bangladesh',
      title: 'WCG National Showdown Bangladesh 2027',
      logoUrl: '/img/events/wcg-fb.jpg',
      bannerUrl: '/img/events/wcg-2012.jpg',
      fbUrl: 'https://www.facebook.com/share/1A2CsyLmhE/?mibextid=wwXIfr',
      prizePool: 'BDT 15,00,000',
      pathway: 'National → WCG Global',
      slots: '256 Roster & Creator Slots',
      features: [
        'Official WCG Bangladesh event concept',
        'National gaming and creator competition',
        'Team Bangladesh selection/representation, subject to WCG format',
        'International exposure on global WCG stage',
        'Live broadcast and brand activations across streaming hubs',
      ],
      tags: ['WCG Concept', 'National Squads', 'Creator Competition', 'Live Broadcast', 'Brand Activations'],
    },
    {
      id: 'valorant-cup-bangladesh-s2',
      slug: 'valorant-cup-bangladesh-s2',
      kind: 'tournament',
      accent: 'crimson',
      seasonTag: 'Season 2 · Tactical FPS',
      statusLabel: 'Qualifiers Open',
      kicker: 'National VALORANT Championship',
      title: 'VALORANT Cup Bangladesh — Season 2',
      logoUrl: '/img/events/lgn-fb.jpg',
      bannerUrl: '/img/events/valorant-cup-2024.jpg',
      fbUrl: 'https://www.facebook.com/share/1ADc4dixxz/?mibextid=wwXIfr',
      prizePool: 'BDT 8,00,000',
      pathway: 'Open → Pro Playoffs → LAN',
      slots: '128 Squads · 5v5',
      features: [
        'National VALORANT competition across Bangladesh',
        'Open qualifiers open to collegiate & challenger rosters',
        'Professional team playoffs (Double Elimination BO3)',
        'LAN grand finals staged live in Dhaka',
        'Publisher and gaming brand partnerships',
      ],
      tags: ['VALORANT 5v5', 'Riot Vanguard', 'Open Qualifiers', 'Pro Playoffs', 'LAN Grand Finals'],
    },
    {
      id: 'afgc-bangladesh-2027',
      slug: 'afgc-bangladesh-2027',
      kind: 'tournament',
      accent: 'gold',
      seasonTag: 'Asian Continental Pathway',
      statusLabel: '2027 Qualifiers',
      kicker: 'EA SPORTS FC × KONAMI eFootball',
      title: 'Asian Football Gaming Championship Bangladesh 2027 (AFGC)',
      logoUrl: '/img/events/afgc-fb.jpg',
      bannerUrl: '/img/events/afgc-2017.jpg',
      bannerContain: true,
      fbUrl: 'https://www.facebook.com/share/1CdTQ492wf/?mibextid=wwXIfr',
      prizePool: 'BDT 6,00,000',
      pathway: 'National → Asia Finals',
      slots: '256 Competitors · 1v1',
      features: [
        'EA SPORTS FC competition across pro & open tiers',
        'KONAMI eFootball competition for national football specialists',
        'PC, console and mobile opportunities under one championship',
        'National qualifiers crowning Bangladesh champions',
        'Asian-level competitive pathway into AFGC finals',
      ],
      tags: ['EA SPORTS FC', 'KONAMI eFootball', 'PC', 'Console (PS5/Xbox)', 'Mobile', 'Asian Pathway'],
    },
  ];

  let liveApiTournaments = null;

  async function fetchLiveTournaments() {
    try {
      const res = await fetch('/api/tournaments', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) liveApiTournaments = data;
      }
    } catch (_) {}
  }

  function mergeEventWithApi(ev) {
    if (!Array.isArray(liveApiTournaments)) return ev;
    const match = liveApiTournaments.find(t =>
      t.id === ev.id ||
      t.slug === ev.slug ||
      (ev.id === 'bsgl-2027' && /bsgl|bangladesh super gaming league/i.test(`${t.id} ${t.slug} ${t.title}`)) ||
      (ev.id === 'wcg-national-showdown-bd-2027' && /wcg national showdown/i.test(t.title || '')) ||
      (ev.id === 'valorant-cup-bangladesh-s2' && /valorant cup bangladesh/i.test(t.title || '')) ||
      (ev.id === 'afgc-bangladesh-2027' && /afgc|asian football gaming championship/i.test(t.title || ''))
    );
    if (!match) return null; // Removed or hidden in admin CMS
    const statusMap = {
      live: 'Live Now',
      registration_open: ev.statusLabel || 'Registration Open',
      check_in_open: 'Check-In Open',
      completed: 'Completed',
      cancelled: 'Cancelled',
      draft: 'Draft',
      upcoming: 'Upcoming'
    };
    const mergedTags = Array.isArray(match.titles) && match.titles.length ? match.titles : ev.tags;
    const mergedFeatures = Array.isArray(match.highlights) && match.highlights.length
      ? match.highlights
      : ev.features;
    return {
      ...ev,
      id: match.id || ev.id,
      slug: match.slug || ev.slug,
      title: match.title || ev.title,
      logoUrl: match.logoUrl || (match.game && match.game.iconUrl) || ev.logoUrl,
      bannerUrl: match.bannerUrl || ev.bannerUrl,
      bannerContain: (match.bannerUrl && match.bannerUrl !== ev.bannerUrl) ? false : ev.bannerContain,
      prizePool: match.prizePool || ev.prizePool,
      statusLabel: statusMap[match.status] || match.status || ev.statusLabel,
      slots: match.maxSlots || match.slots ? `${match.registeredCount || 0} / ${match.maxSlots || match.slots} Slots` : ev.slots,
      kicker: match.tagline || match.description || ev.kicker,
      features: mergedFeatures,
      tags: mergedTags
    };
  }

  function spaNavigate(href) {
    if (!href) return;
    window.history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderEventCard(ev) {
    return `
      <article class="esbd-t27-card" data-accent="${ev.accent}" data-testid="card-major-2027-${ev.id}">
        <div class="esbd-t27-banner"${ev.bannerContain ? ' style="background:#ffffff;"' : ''}>
          <img src="${ev.bannerUrl}" alt="${ev.title}" loading="lazy"${ev.bannerContain ? ' style="object-fit:contain; padding:12px; background:#ffffff;"' : ''} />
          <div class="esbd-t27-banner-overlay"></div>
          <div class="esbd-t27-top-tags">
            <span class="esbd-t27-season">${ev.seasonTag}</span>
            <span class="esbd-t27-status">● ${ev.statusLabel}</span>
          </div>
        </div>

        <div class="esbd-t27-body">
          <div class="esbd-t27-head">
            <div class="esbd-t27-logo-box">
              <img src="${ev.logoUrl}" alt="${ev.title} Logo" />
            </div>
            <div class="esbd-t27-title-wrap">
              <div class="esbd-t27-kicker">${ev.kicker}</div>
              <h3>${ev.title}</h3>
            </div>
          </div>

          <div class="esbd-t27-telemetry">
            <div class="esbd-t27-stat">
              <span>Prize Pool</span>
              <strong class="emerald">${ev.prizePool}</strong>
            </div>
            <div class="esbd-t27-stat">
              <span>Circuit Pathway</span>
              <strong>${ev.pathway}</strong>
            </div>
            <div class="esbd-t27-stat">
              <span>Bracket Scale</span>
              <strong>${ev.slots}</strong>
            </div>
          </div>

          <ul class="esbd-t27-features">
            ${ev.features
              .map(
                (f) => `
              <li>
                <span class="esbd-t27-check">✓</span>
                <span>${f}</span>
              </li>
            `
              )
              .join('')}
          </ul>

          <div class="esbd-t27-chips">
            ${ev.tags.map((t) => `<span class="esbd-t27-chip">${t}</span>`).join('')}
          </div>

          <div class="esbd-t27-actions">
            <a href="/tournaments/${ev.slug}" class="esbd-t27-btn-primary" data-esbd-nav="/tournaments/${ev.slug}">
              View &amp; Register →
            </a>
            ${ev.fbUrl ? `<a href="${ev.fbUrl}" target="_blank" rel="noopener noreferrer" class="esbd-t27-btn-sponsor">Facebook Coverage ↗</a>` : `<a href="/contact" class="esbd-t27-btn-sponsor" data-esbd-nav="/contact">Partner / Sponsor</a>`}
          </div>
        </div>
      </article>
    `;
  }

  function buildSectionHTML() {
    const cards = Array.isArray(liveApiTournaments)
      ? MAJOR_EVENTS_2027.map(mergeEventWithApi).filter(Boolean)
      : MAJOR_EVENTS_2027;

    if (!cards.length) return '';

    const leagues = cards.filter(c => c.kind === 'league');
    const tournaments = cards.filter(c => c.kind !== 'league');

    return `
      <div class="esbd-2027-header">
        <div>
          <div class="esbd-2027-eyebrow">Official 2027 Circuit · Separated Views</div>
          <h2 class="esbd-2027-title">E-sports Bangladesh — <span>Leagues &amp; Major Tournaments</span></h2>
          <p class="esbd-2027-sub">
            Dedicated sections separating multi-title National Leagues from flagship Championship Tournaments &amp; Cups — with direct official Facebook coverage.
          </p>
        </div>
        <div class="esbd-2027-badge-strip">
          <span class="esbd-2027-pill">${leagues.length} League${leagues.length === 1 ? '' : 's'} · ${tournaments.length} Tournaments</span>
          <span class="esbd-2027-pill esbd-2027-pill-red">Free Player Entry · Pro Broadcast</span>
        </div>
      </div>

      ${leagues.length ? `
      <div style="margin-bottom:2.4rem;">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:1rem; padding-bottom:0.65rem; border-bottom:1px solid rgba(16,185,129,0.28);">
          <h3 style="font-family:'Oxanium',sans-serif; font-size:1.3rem; font-weight:800; color:#f0f6fc; margin:0;">🏆 Official Leagues Section</h3>
          <span class="esbd-2027-pill">Multi-Title Season Circuits</span>
        </div>
        <div class="esbd-2027-grid">
          ${leagues.map(renderEventCard).join('')}
        </div>
      </div>` : ''}

      ${tournaments.length ? `
      <div>
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:1rem; padding-bottom:0.65rem; border-bottom:1px solid rgba(239,68,68,0.28);">
          <h3 style="font-family:'Oxanium',sans-serif; font-size:1.3rem; font-weight:800; color:#f0f6fc; margin:0;">⚔️ Major Tournaments &amp; Cups Section</h3>
          <span class="esbd-2027-pill esbd-2027-pill-red">WCG · VALORANT Cup · AFGC</span>
        </div>
        <div class="esbd-2027-grid">
          ${tournaments.map(renderEventCard).join('')}
        </div>
      </div>` : ''}
    `;
  }

  function remove2027Section() {
    const existing = document.getElementById('esbd-2027-major-events');
    if (existing && existing.parentNode) {
      try { existing.parentNode.removeChild(existing); } catch (_) {}
    }
  }

  function sync2027Section() {
    const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
    const existing = document.getElementById('esbd-2027-major-events');

    if (cleanPath !== '/tournaments') {
      remove2027Section();
      return;
    }

    const html = buildSectionHTML();
    if (!html) {
      remove2027Section();
      return;
    }

    if (existing) {
      if (liveApiTournaments && existing.dataset.apiSynced !== '1') {
        existing.innerHTML = html;
        existing.dataset.apiSynced = '1';
      }
      return;
    }

    // Mount cleanly OUTSIDE React's fiber reconciliation tree by placing inside a dedicated sibling slot
    // after #root's <main> if present, or directly after the page header wrapper only when safe.
    const h1 = document.querySelector('#root h1');
    if (!h1 || !/tournament|arena/i.test(h1.textContent || '')) return;

    const mainSection = h1.closest('div.relative.mx-auto');
    if (!mainSection || !document.contains(mainSection) || !mainSection.parentNode) return;

    const section = document.createElement('section');
    section.id = 'esbd-2027-major-events';
    section.setAttribute('aria-label', 'E-sports Bangladesh 2027 Major Events');
    section.innerHTML = html;
    if (liveApiTournaments) section.dataset.apiSynced = '1';

    section.addEventListener('click', (e) => {
      const link = e.target.closest('[data-esbd-nav]');
      if (!link) return;
      e.preventDefault();
      remove2027Section();
      spaNavigate(link.getAttribute('data-esbd-nav'));
    });

    try {
      mainSection.insertAdjacentElement('afterend', section);
    } catch (_) {}
  }

  let timer = null;
  function scheduleSync() {
    clearTimeout(timer);
    timer = setTimeout(sync2027Section, 120);
  }

  function wrapHistoryForSafeCleanup() {
    if (window.__esbdHistoryWrapped2027) return;
    window.__esbdHistoryWrapped2027 = true;
    ['pushState', 'replaceState'].forEach((fn) => {
      const orig = history[fn];
      if (typeof orig !== 'function') return;
      history[fn] = function () {
        // Remove injected DOM sibling BEFORE React unmounts/reconciles the route
        remove2027Section();
        const result = orig.apply(this, arguments);
        scheduleSync();
        return result;
      };
    });
  }

  function init() {
    wrapHistoryForSafeCleanup();
    const root = document.getElementById('root') || document.body;
    const obs = new MutationObserver(scheduleSync);
    obs.observe(root, { childList: true, subtree: true });
    window.addEventListener('popstate', () => {
      remove2027Section();
      scheduleSync();
    });
    window.addEventListener('storage', (e) => {
      if (e.key === 'esbd_cms_updated') {
        const el = document.getElementById('esbd-2027-major-events');
        if (el) el.dataset.apiSynced = '0';
        fetchLiveTournaments().then(scheduleSync);
      }
    });
    fetchLiveTournaments().then(scheduleSync);
    scheduleSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
