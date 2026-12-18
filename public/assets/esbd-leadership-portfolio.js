/**
 * E-SPORTS BANGLADESH (ESBD) — FOUNDER PORTFOLIO & LEADERSHIP SHOWCASE
 * Enhances /about -> LEADERSHIP ("The people behind ESBD") with:
 *   1. Big in-depth profile view of Sumit Saha Ron (CEO & FOUNDER)
 *   2. Dedicated 3 COOs Executive Operations section
 *   3. Dedicated Bigger-View ESBD Ambassadors section
 */
(function () {
  'use strict';

  if (window.__ESBD_LEADERSHIP_INIT__) return;
  window.__ESBD_LEADERSHIP_INIT__ = true;

  const FOUNDER_DATA = {
    id: 'sumit-s-ron',
    name: 'SUMIT SAHA RON',
    displayName: 'SUMIT S RON',
    role: 'CEO & FOUNDER',
    secondaryRole: "Country Head — Let's Game Now (LGN) Bangladesh",
    tagline: '"The Architect of Bangladesh\'s Esports Ecosystem"',
    imageUrl: '/img/team/sumit-s-ron.jpg',
    phone: '+880 1892 575999',
    email: 'sumit@e-sportsbd.com',
    location: 'Dhaka, Bangladesh',
    summary:
      "Sumit isn't just a former champion—he's a builder. A former professional FIFA player active since 2009 and CEO & Founder of E-SPORTS BANGLADESH since 2012, he brings the mindset of a top athlete into running high-impact events, shaping campus & creator communities, and positioning Bangladesh to stand shoulder-to-shoulder with Asia's leading esports hubs.",
    stats: [
      { value: '2009+', label: 'Active in Esports' },
      { value: '100+', label: 'Major Tournaments' },
      { value: '18+', label: 'Countries Reached' },
      { value: '11+', label: 'University Hubs' },
    ],
    tabs: {
      roles: [
        {
          title: 'CEO & Founder — E-SPORTS BANGLADESH (Since 2012)',
          desc: 'Pioneer of the Bangladeshi esports ecosystem—built from the ground up to elevate young gamers nationwide and turn raw talent into world-stage competitors.',
        },
        {
          title: "Country Head — Let's Game Now (LGN) Bangladesh",
          desc: 'Leads LGN Bangladesh vision, partnerships, policies, and international esports pathways connecting local players to regional and global leagues.',
        },
        {
          title: 'Former Professional FIFA Competitor',
          desc: 'Represented Bangladesh on international stages across Asia & Europe, carrying the national flag beyond local borders from day one.',
        },
        {
          title: 'Campus & Tech Brand Partnerships',
          desc: 'Collaborated with DU, BUET, NSU, BRACU, EWU, ULAB, AIUB, AUST, DIU, IUB, Stamford & global OEMs including GIGABYTE (since 2016), ASUS ROG, MSI & Thermaltake.',
        },
      ],
      global: [
        {
          title: 'Commonwealth Esports Championship — Birmingham, UK (Aug 2022)',
          desc: 'Official Delegate & Coach for Team Bangladesh at the Commonwealth Esports Championship and Commonwealth Esports Forum.',
        },
        {
          title: 'Esports Summit Atlanta, USA (2023) — 1st Asian Speaker',
          desc: 'Represented Bangladesh alongside NASEF, Twitch, DreamHack & Lenovo; the only Asian speaker spotlighting South Asia\'s esports future.',
        },
        {
          title: 'World Cyber Games (WCG) — Since 2012 to South Asia 2026',
          desc: 'Long-term WCG collaboration from Kunshan 2012 to WCG Creator Rumble and expanding WCG across South Asia in 2026.',
        },
        {
          title: 'IESF Bali (2023) & AFGC Asian Qualifiers (2017)',
          desc: 'Fielded official Bangladesh delegations in Bali and organized Asian Football Gaming Championship qualifiers across 18 countries.',
        },
      ],
      events: [
        {
          title: 'Digital World Gaming Championship 2017',
          desc: 'Flagship large-scale LAN bringing together 1,000+ gamers—a landmark milestone in Bangladesh\'s competitive gaming history.',
        },
        {
          title: 'Valorant Cup Bangladesh & National Telco Warfare 2024',
          desc: 'Flagship Valorant Cup (Riot Games & Acer) and National Telco Warfare 2024 in partnership with East West University & GIGABYTE.',
        },
        {
          title: 'NSU Cybernauts (Since 2016) & University Circuits',
          desc: 'Long-running flagship campus LAN series in collaboration with NSU CEC Club and leading Bangladeshi universities.',
        },
        {
          title: 'International LGN & Broadcast Circuits',
          desc: 'Executed Virtual Bundesliga India (2019), eISL Season 3 Grand Finals Mumbai, Acer Gaming League (5 seasons), Bengal Gaming League & Flipkart Pro Gaming (1.47M YT views).',
        },
      ],
      gallery: [
        { img: '/img/events/commonwealth-2022.jpg', label: 'Commonwealth Esports UK 2022' },
        { img: '/img/events/wcg-2012.jpg', label: 'WCG Bangladesh Legacy 2012' },
        { img: '/img/events/bali-2023.jpg', label: 'IESF World Finals Bali 2023' },
        { img: '/img/events/valorant-cup-2024.jpg', label: 'Valorant Cup Bangladesh' },
      ],
    },
  };

  const DEFAULT_COOS = [
    {
      id: 'taksib-amin-khan',
      name: 'TAKSIB AMIN KHAN',
      role: 'COO',
      division: 'Partnerships, Hardware & Creator Relations',
      imageUrl: '/img/team/taksib-amin-khan.jpg',
      bio: 'Chief Operating Officer managing enterprise hardware partnerships, creator roster relations, and nationwide tournament event operations.',
      highlights: [
        'Leads ESBD Pro Armory OEM alliances (ASUS ROG, MSI, Gigabyte, ViewSonic, Thermaltake, ZOTAC)',
        'Directs 50M+ combined creator & influencer activations across Bangladesh',
        'Oversees nationwide LAN logistics, venue partners & campus festivals',
      ],
    },
    {
      id: 'md-mahdiul-alam',
      name: 'Md. Mahdiul Alam',
      role: 'COO',
      division: '4K Broadcast, Stage Tech & Global Ops',
      imageUrl: '/img/team/md-mahdiul-alam.jpg',
      bio: 'Chief Operating Officer directing 4K multi-stream arena broadcasting, stage visual engineering, and Commonwealth Esports Championships team operations.',
      highlights: [
        'Architects 4K multi-camera simulcast production to YouTube, Facebook & Twitch',
        'Directs real-time AR broadcast HUDs, LED arena stages & caster desks',
        'Led Team Bangladesh operations for Commonwealth & IESF international championships',
      ],
    },
    {
      id: 'gazi-rahman',
      name: 'GAZI RAHMAN',
      role: 'COO',
      division: 'Tournament Integrity, Rulesets & Refereeing',
      imageUrl: '/img/team/gazi-rahman.jpg',
      bio: 'Chief Operating Officer overseeing tournament rulesets, live refereeing panels, anti-cheat validation, and national competitive integrity.',
      highlights: [
        'Governs official competitive rulebooks across Free Fire, PUBG Mobile, Valorant, CS2 & eFootball',
        'Leads live match refereeing, screenshot score verification & dispute rulings',
        'Enforces anti-cheat, emulator bans & fair-play standards across all brackets',
      ],
    },
  ];

  const DEFAULT_AMBASSADORS = [
    {
      id: 'md-shoikot-islam',
      name: 'MD. SHOIKOT ISLAM',
      role: 'ESBD Ambassador',
      handle: 'ITZ KABBO',
      specialty: 'Free Fire Icon · 4.2M+ Reach',
      imageUrl: '/img/team/md-shoikot-islam.jpg',
      bio: "Official ESBD Team Ambassador & premier Free Fire creator uniting millions across Bangladesh's battle royale communities, headline LAN watch-parties, and national qualifiers.",
    },
    {
      id: 'noyon-hossain',
      name: 'NOYON HOSSAIN',
      role: 'ESBD Ambassador',
      handle: 'APOLLO GAMING',
      specialty: 'Grassroots & Youth Competitive',
      imageUrl: '/img/team/noyon-hossain.jpg',
      bio: 'Official ESBD Team Ambassador representing Apollo Gaming, driving grassroots community tournaments, collegiate qualifiers, and next-gen Bangladeshi player development.',
    },
    {
      id: 'md-rayhan',
      name: 'MD. RAYHAN',
      role: 'ESBD Ambassador',
      handle: 'HEADSHOT KING',
      specialty: 'FPS Marksman & Broadcast Analyst',
      imageUrl: '/img/team/md-rayhan.jpg',
      bio: 'Official ESBD Team Ambassador, celebrated as Headshot King for competitive sharpshooting, mechanical skill showcases, and live championship broadcast analysis.',
    },
    {
      id: 'md-tanvir-ahmed',
      name: 'MD. TANVIR AHMED',
      role: 'ESBD Ambassador',
      handle: 'TIMEBURNERGG',
      specialty: 'Pro Roster Mentor · 950K+ Reach',
      imageUrl: '/img/team/md-tanvir-ahmed.jpg',
      bio: 'Official ESBD Team Ambassador & veteran creator TimeBurnerGG, mentoring emerging competitive rosters, university esports clubs, and national LAN champions.',
    },
  ];

  let cachedStaff = null;
  let activeFounderTab = 'roles';

  async function fetchStaffOnce() {
    if (cachedStaff) return cachedStaff;
    try {
      const res = await fetch('/api/staff');
      if (res.ok) {
        cachedStaff = await res.json();
        return cachedStaff;
      }
    } catch (_) {}
    cachedStaff = [];
    return cachedStaff;
  }

  function ensureModal() {
    let modal = document.getElementById('esbd-leader-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'esbd-leader-modal';
      modal.innerHTML = `<div class="esbd-leader-modal-box" id="esbd-leader-modal-body"></div>`;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
      document.body.appendChild(modal);
    }
    return modal;
  }

  function openLeaderModal(person, kindLabel) {
    const modal = ensureModal();
    const body = document.getElementById('esbd-leader-modal-body');
    const highlights = (person.highlights || []).map((h) => `<li><strong>Verified Mandate</strong>${h}</li>`).join('');

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:1.2rem; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:0.8rem;">
        <span class="esbd-pill-emerald">${kindLabel}</span>
        <button type="button" id="esbd-close-leader-modal" style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.18); color:#fff; padding:6px 12px; border-radius:8px; cursor:pointer; font-weight:700;">Close ✕</button>
      </div>
      <div style="display:grid; grid-template-columns:220px 1fr; gap:1.5rem; align-items:start;">
        <div style="border-radius:14px; overflow:hidden; border:1px solid rgba(16,185,129,0.45);">
          <img src="${person.imageUrl}" alt="${person.name}" style="width:100%; aspect-ratio:4/5; object-fit:cover; object-position:top center; display:block;" />
        </div>
        <div>
          <h3 style="font-family:'Oxanium',sans-serif; font-size:1.75rem; font-weight:800; color:#fff;">${person.name}</h3>
          <div style="font-family:'JetBrains Mono',monospace; font-size:0.8rem; color:#34d399; margin-top:4px;">
            ${person.handle ? `${person.handle} · ` : ''}${person.division || person.specialty || person.role}
          </div>
          <p style="color:#cbd5e1; font-size:0.92rem; line-height:1.65; margin-top:0.9rem;">${person.bio || person.summary || ''}</p>
          ${highlights ? `<ul class="esbd-ptab-list" style="grid-template-columns:1fr; margin-top:1rem;">${highlights}</ul>` : ''}
        </div>
      </div>
    `;
    document.getElementById('esbd-close-leader-modal').onclick = () => modal.classList.remove('open');
    modal.classList.add('open');
  }

  function renderFounderTabContent(tabKey) {
    if (tabKey === 'gallery') {
      return `
        <div class="esbd-founder-gallery-strip">
          ${FOUNDER_DATA.tabs.gallery
            .map(
              (g) => `
            <div class="esbd-gallery-thumb" data-gal-img="${g.img}" data-gal-label="${g.label}">
              <img src="${g.img}" alt="${g.label}" loading="lazy" />
              <span>${g.label}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }
    const items = FOUNDER_DATA.tabs[tabKey] || FOUNDER_DATA.tabs.roles;
    return `
      <ul class="esbd-ptab-list">
        ${items
          .map(
            (it) => `
          <li>
            <strong>${it.title}</strong>
            ${it.desc}
          </li>
        `
          )
          .join('')}
      </ul>
    `;
  }

  function buildPortfolioHTML(staffList) {
    const apiCoos = staffList.filter((m) => m.kind === 'team' && m.id !== 'sumit-s-ron');
    const coos = apiCoos.length >= 3 ? apiCoos : DEFAULT_COOS;
    const apiAmbassadors = staffList.filter((m) => m.kind === 'ambassador');
    const ambassadors = apiAmbassadors.length > 0 ? apiAmbassadors : DEFAULT_AMBASSADORS;

    return `
      <!-- 1. IN-DEPTH FOUNDER PORTFOLIO: SUMIT SAHA RON -->
      <article class="esbd-founder-card bg-card">
        <div class="esbd-founder-grid">
          <div>
            <div class="esbd-founder-portrait-wrap">
              <img src="${FOUNDER_DATA.imageUrl}" alt="${FOUNDER_DATA.name} — CEO & Founder" />
              <div class="esbd-founder-portrait-overlay">
                <div class="esbd-pill-emerald" style="margin-bottom:6px;">● CEO &amp; FOUNDER · SINCE 2012</div>
                <div style="font-family:'JetBrains Mono',monospace; font-size:0.72rem; color:#cbd5e1;">${FOUNDER_DATA.location}</div>
              </div>
            </div>
          </div>

          <div>
            <div class="esbd-role-pill-row">
              <span class="esbd-pill-emerald">CEO &amp; Founder — E-SPORTS BANGLADESH</span>
              <span class="esbd-pill-crimson">Country Head — Let's Game Now (LGN)</span>
              <span class="esbd-pill-gold">Commonwealth &amp; Atlanta Summit Delegate</span>
            </div>

            <h3 class="esbd-founder-name">${FOUNDER_DATA.name}</h3>
            <div class="esbd-founder-quote">${FOUNDER_DATA.tagline}</div>
            <p class="esbd-founder-bio">${FOUNDER_DATA.summary}</p>

            <div class="esbd-founder-stats">
              ${FOUNDER_DATA.stats
                .map(
                  (s) => `
                <div class="esbd-founder-stat-box">
                  <strong>${s.value}</strong>
                  <span>${s.label}</span>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="esbd-portfolio-tabs" role="tablist">
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'roles' ? 'active' : ''}" data-ftab="roles">Executive Roles</button>
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'global' ? 'active' : ''}" data-ftab="global">Global Stages</button>
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'events' ? 'active' : ''}" data-ftab="events">100+ Events &amp; LGN</button>
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'gallery' ? 'active' : ''}" data-ftab="gallery">Stage Archive</button>
            </div>

            <div class="esbd-ptab-panel" id="esbd-founder-tab-panel">
              ${renderFounderTabContent(activeFounderTab)}
            </div>

            <div class="esbd-founder-actions">
              <a class="esbd-contact-chip" href="tel:+8801892575999">📞 ${FOUNDER_DATA.phone}</a>
              <a class="esbd-contact-chip" href="mailto:${FOUNDER_DATA.email}">✉️ ${FOUNDER_DATA.email}</a>
              <button type="button" class="esbd-btn-emerald" id="esbd-open-founder-modal">View Full Founder Dossier →</button>
            </div>
          </div>
        </div>
      </article>

      <!-- 2. THE 3 COOs — EXECUTIVE OPERATIONS -->
      <section aria-label="ESBD Chief Operating Officers">
        <div class="esbd-tier-header">
          <div>
            <div class="esbd-tier-eyebrow">Executive Operations · Core Command</div>
            <h3 class="esbd-tier-title">The 3 COOs Driving ESBD</h3>
          </div>
          <span class="esbd-pill-emerald">Partnerships · 4K Broadcast · Integrity</span>
        </div>

        <div class="esbd-coo-grid">
          ${coos
            .map((coo, idx) => {
              const fallback = DEFAULT_COOS[idx] || DEFAULT_COOS[0];
              const division = coo.division || fallback.division;
              const bullets = coo.highlights || fallback.highlights || [];
              return `
              <article class="esbd-coo-card bg-card" data-coo-idx="${idx}">
                <div class="esbd-coo-media">
                  <img src="${coo.imageUrl || fallback.imageUrl}" alt="${coo.name}" />
                  <span class="esbd-coo-media-badge">COO · ESBD</span>
                </div>
                <div class="esbd-coo-body">
                  <div>
                    <h4>${coo.name}</h4>
                    <div class="esbd-coo-division">${division}</div>
                  </div>
                  <p class="esbd-coo-bio">${coo.bio || fallback.bio}</p>
                  <ul class="esbd-coo-bullets">
                    ${bullets.slice(0, 3).map((b) => `<li>${b}</li>`).join('')}
                  </ul>
                  <button type="button" class="esbd-btn-emerald" style="margin-top:0.5rem; width:100%;" data-open-coo="${idx}">
                    Inspect COO Mandate
                  </button>
                </div>
              </article>
            `;
            })
            .join('')}
        </div>
      </section>

      <!-- 3. AMBASSADORS — BIGGER SPOTLIGHT VIEW -->
      <section aria-label="ESBD Ambassadors">
        <div class="esbd-tier-header">
          <div>
            <div class="esbd-tier-eyebrow">Ambassadors · Community Voices</div>
            <h3 class="esbd-tier-title">ESBD Official Ambassadors</h3>
          </div>
          <span class="esbd-pill-crimson">Creators · Champions · Community Icons</span>
        </div>

        <div class="esbd-ambassador-grid">
          ${ambassadors
            .map((amb, idx) => {
              const fallback = DEFAULT_AMBASSADORS[idx] || DEFAULT_AMBASSADORS[0];
              const specialty = amb.specialty || fallback.specialty;
              return `
              <article class="esbd-ambassador-card bg-card">
                <div class="esbd-ambassador-photo">
                  <img src="${amb.imageUrl || fallback.imageUrl}" alt="${amb.name}" />
                  <span class="esbd-ambassador-handle-tag">${amb.handle || fallback.handle}</span>
                </div>
                <div class="esbd-ambassador-body">
                  <div>
                    <div class="esbd-pill-crimson" style="margin-bottom:0.55rem;">ESBD Ambassador</div>
                    <h4>${amb.name}</h4>
                    <div style="font-family:'JetBrains Mono',monospace; font-size:0.72rem; color:#34d399; margin:4px 0 10px;">
                      ${specialty}
                    </div>
                    <p>${amb.bio || fallback.bio}</p>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:0.6rem; border-top:1px solid rgba(255,255,255,0.08);">
                    <span style="font-family:'JetBrains Mono',monospace; font-size:0.7rem; color:#94a3b8;">Official ESBD Roster</span>
                    <button type="button" class="esbd-btn-emerald" style="padding:7px 12px; font-size:0.74rem;" data-open-amb="${idx}">
                      Spotlight View
                    </button>
                  </div>
                </div>
              </article>
            `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  async function mountLeadershipPortfolio() {
    if (!window.location.pathname.startsWith('/about')) return;

    const headings = Array.from(document.querySelectorAll('h2'));
    const leadershipHeading = headings.find((h) => h.textContent.includes('The people behind ESBD'));
    if (!leadershipHeading) return;

    const section = leadershipHeading.closest('section');
    if (!section) return;

    // Hide React's original compact grids safely (without removing React-owned nodes)
    Array.from(section.children).forEach((child, idx) => {
      if (idx > 0 && child.id !== 'esbd-leadership-portfolio-root') {
        child.style.display = 'none';
      }
    });

    if (document.getElementById('esbd-leadership-portfolio-root')) return;

    const container = document.createElement('div');
    container.id = 'esbd-leadership-portfolio-root';
    section.appendChild(container);

    const staffList = await fetchStaffOnce();
    const apiCoos = staffList.filter((m) => m.kind === 'team' && m.id !== 'sumit-s-ron');
    const coos = apiCoos.length >= 3 ? apiCoos : DEFAULT_COOS;
    const apiAmbassadors = staffList.filter((m) => m.kind === 'ambassador');
    const ambassadors = apiAmbassadors.length > 0 ? apiAmbassadors : DEFAULT_AMBASSADORS;

    container.innerHTML = buildPortfolioHTML(staffList);

    // Interactive Tabs & Modal wiring
    container.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-ftab]');
      if (tabBtn) {
        activeFounderTab = tabBtn.dataset.ftab;
        container.querySelectorAll('[data-ftab]').forEach((b) => b.classList.toggle('active', b === tabBtn));
        const panel = document.getElementById('esbd-founder-tab-panel');
        if (panel) panel.innerHTML = renderFounderTabContent(activeFounderTab);
        return;
      }

      if (e.target.closest('#esbd-open-founder-modal')) {
        openLeaderModal(
          {
            name: FOUNDER_DATA.name,
            role: FOUNDER_DATA.role,
            division: `${FOUNDER_DATA.role} · ${FOUNDER_DATA.secondaryRole}`,
            imageUrl: FOUNDER_DATA.imageUrl,
            bio: FOUNDER_DATA.summary,
            highlights: [
              ...FOUNDER_DATA.tabs.roles.map((r) => `${r.title} — ${r.desc}`),
              ...FOUNDER_DATA.tabs.global.map((g) => `${g.title} — ${g.desc}`),
            ],
          },
          'CEO & FOUNDER DOSSIER'
        );
        return;
      }

      const cooBtn = e.target.closest('[data-open-coo]');
      if (cooBtn) {
        const idx = Number(cooBtn.dataset.openCoo);
        const item = { ...DEFAULT_COOS[idx], ...(coos[idx] || {}) };
        openLeaderModal(item, 'CHIEF OPERATING OFFICER · ESBD');
        return;
      }

      const ambBtn = e.target.closest('[data-open-amb]');
      if (ambBtn) {
        const idx = Number(ambBtn.dataset.openAmb);
        const item = { ...DEFAULT_AMBASSADORS[idx], ...(ambassadors[idx] || {}) };
        openLeaderModal(item, 'OFFICIAL ESBD AMBASSADOR');
      }
    });
  }

  let mountTimer = null;
  function scheduleMount() {
    clearTimeout(mountTimer);
    mountTimer = setTimeout(mountLeadershipPortfolio, 80);
  }

  const rootObserver = new MutationObserver(scheduleMount);
  function init() {
    const root = document.getElementById('root') || document.body;
    rootObserver.observe(root, { childList: true, subtree: true });
    window.addEventListener('popstate', scheduleMount);
    scheduleMount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
