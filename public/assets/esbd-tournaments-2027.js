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
      accent: 'emerald',
      seasonTag: '2027 Flagship Circuit',
      statusLabel: 'Registration Open',
      kicker: '8 Esports Titles · National Championship',
      title: 'Bangladesh Super Gaming League 2027 (BSGL)',
      logoUrl: '/img/tournaments/bsgl-2027.svg',
      bannerUrl: '/img/gallery/arena-stage.jpg',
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
      accent: 'cyan',
      seasonTag: 'Official WCG Concept',
      statusLabel: '2027 Open Track',
      kicker: 'World Cyber Games · Bangladesh',
      title: 'WCG National Showdown Bangladesh 2027',
      logoUrl: '/img/tournaments/wcg-bd-2027.svg',
      bannerUrl: '/img/events/wcg-2012.jpg',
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
      accent: 'crimson',
      seasonTag: 'Season 2 · Tactical FPS',
      statusLabel: 'Qualifiers Open',
      kicker: 'National VALORANT Championship',
      title: 'VALORANT Cup Bangladesh — Season 2',
      logoUrl: '/img/tournaments/valorant-cup-s2.svg',
      bannerUrl: '/img/events/valorant-cup-2024.jpg',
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
      accent: 'gold',
      seasonTag: 'Asian Continental Pathway',
      statusLabel: '2027 Qualifiers',
      kicker: 'EA SPORTS FC × KONAMI eFootball',
      title: 'Asian Football Gaming Championship Bangladesh 2027 (AFGC)',
      logoUrl: '/img/tournaments/afgc-bd-2027.svg',
      bannerUrl: '/img/events/afgc-2017.jpg',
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

  function spaNavigate(href) {
    if (!href) return;
    window.history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function buildSectionHTML() {
    return `
      <div class="esbd-2027-header">
        <div>
          <div class="esbd-2027-eyebrow">Official 2027 Tournament Circuit</div>
          <h2 class="esbd-2027-title">E-sports Bangladesh — <span>2027 Major Events</span></h2>
          <p class="esbd-2027-sub">
            Flagship national leagues, WCG showdowns, tactical shooter cups, and continental football pathways with online qualifiers, LAN finals, and multi-brand partnerships.
          </p>
        </div>
        <div class="esbd-2027-badge-strip">
          <span class="esbd-2027-pill">4 Major 2027 Circuits</span>
          <span class="esbd-2027-pill esbd-2027-pill-red">Free Player Entry · Pro Broadcast</span>
        </div>
      </div>

      <div class="esbd-2027-grid">
        ${MAJOR_EVENTS_2027.map(
          (ev) => `
          <article class="esbd-t27-card" data-accent="${ev.accent}" data-testid="card-major-2027-${ev.id}">
            <div class="esbd-t27-banner">
              <img src="${ev.bannerUrl}" alt="${ev.title}" loading="lazy" />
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
                  View Tournament &amp; Register →
                </a>
                <a href="/contact" class="esbd-t27-btn-sponsor" data-esbd-nav="/contact">
                  Partner / Sponsor
                </a>
              </div>
            </div>
          </article>
        `
        ).join('')}
      </div>
    `;
  }

  function sync2027Section() {
    const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
    const existing = document.getElementById('esbd-2027-major-events');

    if (cleanPath !== '/tournaments') {
      if (existing) existing.remove();
      return;
    }

    if (existing) return;

    const h1 = document.querySelector('#root h1');
    if (!h1) return;

    const mainSection = h1.closest('div.relative.mx-auto');
    if (!mainSection) return;

    const section = document.createElement('section');
    section.id = 'esbd-2027-major-events';
    section.setAttribute('aria-label', 'E-sports Bangladesh 2027 Major Events');
    section.innerHTML = buildSectionHTML();

    section.addEventListener('click', (e) => {
      const link = e.target.closest('[data-esbd-nav]');
      if (!link) return;
      e.preventDefault();
      spaNavigate(link.getAttribute('data-esbd-nav'));
    });

    mainSection.insertAdjacentElement('afterend', section);
  }

  let timer = null;
  function scheduleSync() {
    clearTimeout(timer);
    timer = setTimeout(sync2027Section, 80);
  }

  function init() {
    const root = document.getElementById('root') || document.body;
    const obs = new MutationObserver(scheduleSync);
    obs.observe(root, { childList: true, subtree: true });
    window.addEventListener('popstate', scheduleSync);
    scheduleSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
