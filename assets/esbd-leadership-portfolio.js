/**
 * E-SPORTS BANGLADESH (ESBD) — FOUNDER PORTFOLIO & LEADERSHIP SHOWCASE
 * Enhances /about & /team -> LEADERSHIP ("The people behind ESBD") with:
 *   1. Main CEO & Founder card featuring circular headshot + social links
 *   2. Inner full-profile / portfolio modal featuring the full WCG x ESBD Founder poster
 *   3. Dedicated Bigger-View ESBD Ambassadors section (COOs removed per latest mandate)
 *   4. Vivid brand colors on "Brands we've put in the winner's circle"
 */
(function () {
  'use strict';

  if (window.__ESBD_LEADERSHIP_INIT__) return;
  window.__ESBD_LEADERSHIP_INIT__ = true;

  const FOUNDER_SOCIALS = [
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/esportsbd',
      colorClass: 'esbd-soc-fb',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z"/></svg>',
    },
    {
      id: 'fb-group',
      label: 'FB Community',
      url: 'https://facebook.com/groups/esbd',
      colorClass: 'esbd-soc-fb',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/esportsbd',
      colorClass: 'esbd-soc-ig',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/company/esports-bangladesh',
      colorClass: 'esbd-soc-in',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      url: 'https://www.youtube.com/@esportsbd',
      colorClass: 'esbd-soc-yt',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>',
    },
    {
      id: 'discord',
      label: 'Discord',
      url: 'https://discord.gg/esbd',
      colorClass: 'esbd-soc-dc',
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.1.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/></svg>',
    },
  ];

  const FOUNDER_DATA = {
    id: 'sumit-s-ron',
    name: 'SUMIT SAHA RON',
    displayName: 'SUMIT S RON',
    role: 'CEO & FOUNDER',
    secondaryRole: "Country Head — Let's Game Now (LGN) Bangladesh",
    tagline: '"The Architect of Bangladesh\'s Esports Ecosystem"',
    imageUrl: '/img/team/sumit-s-ron-circle.jpg',
    portfolioImageUrl: '/img/team/sumit-s-ron-portfolio.jpg',
    phone: '+880 1892 575999',
    email: 'sumit@e-sportsbd.com',
    location: 'Dhaka, Bangladesh',
    summary:
      "Sumit isn't just a former champion—he's a builder. A former professional FIFA player active since 2009 and CEO & Founder of E-SPORTS BANGLADESH since 2012, he brings the mindset of a top athlete into running high-impact events, shaping campus & creator communities, and positioning Bangladesh to stand shoulder-to-shoulder with Asia's leading esports hubs.",
    stats: [
      { value: '16+', label: 'Years in Esports' },
      { value: '500+', label: 'Events Organized' },
      { value: '18+', label: 'Countries Reached' },
      { value: '11+', label: 'University Hubs' },
    ],
    socials: FOUNDER_SOCIALS,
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
          desc: "Represented Bangladesh alongside NASEF, Twitch, DreamHack & Lenovo; the only Asian speaker spotlighting South Asia's esports future.",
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
          desc: "Flagship large-scale LAN bringing together 1,000+ gamers—a landmark milestone in Bangladesh's competitive gaming history.",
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

  async function fetchStaffOnce(forceRefresh) {
    if (cachedStaff && !forceRefresh) return cachedStaff;
    try {
      const res = await fetch('/api/staff', { cache: 'no-store' });
      if (res.ok) {
        cachedStaff = await res.json();
        return cachedStaff;
      }
    } catch (_) {}
    cachedStaff = cachedStaff || [];
    return cachedStaff;
  }

  function resolveFounderData(staffList) {
    const apiFounder = Array.isArray(staffList)
      ? staffList.find((m) => m && (m.id === 'sumit-s-ron' || m.tier === 'founder' || /ceo/i.test(m.role || '')))
      : null;
    if (!apiFounder) return FOUNDER_DATA;

    const apiSocials = apiFounder.socials && typeof apiFounder.socials === 'object' ? apiFounder.socials : {};
    const mergedSocials = FOUNDER_SOCIALS.map((s) => {
      const keyMap = {
        facebook: 'facebook',
        'fb-group': 'facebookGroup',
        instagram: 'instagram',
        linkedin: 'linkedin',
        youtube: 'youtube',
        discord: 'discord',
      };
      const overrideUrl = apiSocials[keyMap[s.id]];
      return overrideUrl && typeof overrideUrl === 'string' && overrideUrl.trim()
        ? { ...s, url: overrideUrl.trim() }
        : s;
    });

    return {
      ...FOUNDER_DATA,
      name: apiFounder.name || FOUNDER_DATA.name,
      displayName: apiFounder.displayName || FOUNDER_DATA.displayName,
      role: apiFounder.role || FOUNDER_DATA.role,
      secondaryRole: apiFounder.secondaryRole || FOUNDER_DATA.secondaryRole,
      tagline: apiFounder.tagline ? `"${String(apiFounder.tagline).replace(/^"|"$/g, '')}"` : FOUNDER_DATA.tagline,
      imageUrl: apiFounder.imageUrl || apiFounder.avatarUrl || FOUNDER_DATA.imageUrl,
      portfolioImageUrl: apiFounder.portfolioImageUrl || FOUNDER_DATA.portfolioImageUrl,
      phone: apiFounder.phone || FOUNDER_DATA.phone,
      email: apiFounder.email || FOUNDER_DATA.email,
      location: apiFounder.location || FOUNDER_DATA.location,
      summary: apiFounder.bio || FOUNDER_DATA.summary,
      socials: mergedSocials,
      highlights: Array.isArray(apiFounder.highlights) && apiFounder.highlights.length ? apiFounder.highlights : undefined,
    };
  }

  function renderSocialLinks(socials, compact) {
    return `
      <div class="esbd-social-row ${compact ? 'esbd-social-row-compact' : ''}">
        ${(socials || FOUNDER_SOCIALS)
          .map(
            (s) => `
          <a href="${s.url}" target="_blank" rel="noopener noreferrer" class="esbd-social-chip ${s.colorClass || ''}" aria-label="${s.label}" title="${s.label}">
            <span class="esbd-social-ico">${s.icon}</span>
            <span>${s.label}</span>
          </a>
        `
          )
          .join('')}
      </div>
    `;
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
    const modalImg = person.portfolioImageUrl || person.imageUrl;
    const isPoster = Boolean(person.portfolioImageUrl);

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:1.2rem; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:0.8rem;">
        <span class="esbd-pill-emerald">${kindLabel}</span>
        <button type="button" id="esbd-close-leader-modal" style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.18); color:#fff; padding:6px 12px; border-radius:8px; cursor:pointer; font-weight:700;">Close ✕</button>
      </div>
      <div class="esbd-modal-profile-grid ${isPoster ? 'esbd-modal-poster-grid' : ''}">
        <div class="${isPoster ? 'esbd-modal-poster-frame' : 'esbd-modal-portrait-frame'}">
          <img src="${modalImg}" alt="${person.name} — Full Portfolio" />
        </div>
        <div>
          <h3 style="font-family:'Oxanium',sans-serif; font-size:1.75rem; font-weight:800; color:#fff;">${person.name}</h3>
          <div style="font-family:'JetBrains Mono',monospace; font-size:0.8rem; color:#34d399; margin-top:4px;">
            ${person.handle ? `${person.handle} · ` : ''}${person.division || person.specialty || person.role}
          </div>
          <p style="color:#cbd5e1; font-size:0.92rem; line-height:1.65; margin-top:0.9rem;">${person.bio || person.summary || ''}</p>
          ${person.socials ? `<div style="margin-top:1rem;"><div style="font-family:'JetBrains Mono',monospace; font-size:0.68rem; text-transform:uppercase; letter-spacing:0.14em; color:#94a3b8; margin-bottom:0.5rem;">Official Socials &amp; Channels</div>${renderSocialLinks(person.socials, true)}</div>` : ''}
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
    const founder = resolveFounderData(staffList);
    const apiAmbassadors = staffList.filter((m) => m.kind === 'ambassador');
    const ambassadors = apiAmbassadors.length > 0 ? apiAmbassadors : DEFAULT_AMBASSADORS;

    return `
      <!-- 1. IN-DEPTH FOUNDER PORTFOLIO: SUMIT SAHA RON (CIRCLE PORTRAIT -> FULL POSTER MODAL) -->
      <article class="esbd-founder-card bg-card">
        <div class="esbd-founder-grid">
          <div class="esbd-founder-avatar-col">
            <div class="esbd-founder-circle-wrap" id="esbd-open-founder-photo" role="button" tabindex="0" title="Click to open full Founder Portfolio & Profile">
              <img src="${founder.imageUrl}" alt="${founder.name} — CEO & Founder" />
            </div>
            <div class="esbd-founder-avatar-meta">
              <div class="esbd-pill-emerald" style="justify-content:center;">● CEO &amp; FOUNDER · SINCE 2012</div>
              <div style="font-family:'JetBrains Mono',monospace; font-size:0.74rem; color:#cbd5e1; margin-top:6px;">${founder.location}</div>
              <button type="button" class="esbd-circle-cta-hint" id="esbd-open-founder-photo-btn">
                View Full Portfolio Poster ↗
              </button>
            </div>
          </div>

          <div>
            <div class="esbd-role-pill-row">
              <span class="esbd-pill-emerald">CEO &amp; Founder — E-SPORTS BANGLADESH</span>
              <span class="esbd-pill-crimson">${founder.secondaryRole}</span>
              <span class="esbd-pill-gold">Commonwealth &amp; WCG Delegate</span>
            </div>

            <h3 class="esbd-founder-name">${founder.name}</h3>
            <div class="esbd-founder-quote">${founder.tagline}</div>
            <p class="esbd-founder-bio">${founder.summary}</p>

            <div class="esbd-founder-stats">
              ${founder.stats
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
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'events' ? 'active' : ''}" data-ftab="events">500+ Events &amp; LGN</button>
              <button type="button" class="esbd-ptab-btn ${activeFounderTab === 'gallery' ? 'active' : ''}" data-ftab="gallery">Stage Archive</button>
            </div>

            <div class="esbd-ptab-panel" id="esbd-founder-tab-panel">
              ${renderFounderTabContent(activeFounderTab)}
            </div>

            ${renderSocialLinks(founder.socials, false)}

            <div class="esbd-founder-actions">
              <a class="esbd-contact-chip" href="tel:${founder.phone.replace(/[^+\d]/g, '')}">📞 ${founder.phone}</a>
              <a class="esbd-contact-chip" href="mailto:${founder.email}">✉️ ${founder.email}</a>
              <button type="button" class="esbd-btn-emerald" id="esbd-open-founder-modal">Open Full Founder Portfolio →</button>
            </div>
          </div>
        </div>
      </article>

      <!-- 2. AMBASSADORS — BIGGER SPOTLIGHT VIEW -->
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

  function enhanceWinnersCircleBrands() {
    const headings = Array.from(document.querySelectorAll('h2'));
    const winnerHeading = headings.find((h) => /winner.?s circle/i.test(h.textContent || ''));
    if (!winnerHeading) return;

    const section = winnerHeading.closest('section');
    if (!section) return;
    section.classList.add('esbd-winners-circle-section');

    const grid = section.querySelector('.grid');
    if (!grid) return;
    grid.classList.add('esbd-winners-circle-grid');

    Array.from(grid.children).forEach((card) => {
      card.classList.add('esbd-winners-brand-card');
      const img = card.querySelector('img');
      const labelSource = ((img && (img.alt || img.getAttribute('src'))) || card.textContent || '').toLowerCase();
      let brandKey = 'default';
      if (labelSource.includes('asus')) brandKey = 'asus';
      else if (labelSource.includes('gigabyte') || labelSource.includes('aorus')) brandKey = 'gigabyte';
      else if (labelSource.includes('msi')) brandKey = 'msi';
      else if (labelSource.includes('thermaltake')) brandKey = 'thermaltake';
      else if (labelSource.includes('viewsonic')) brandKey = 'viewsonic';
      else if (labelSource.includes('zotac')) brandKey = 'zotac';
      card.setAttribute('data-brand-key', brandKey);
    });
  }

  async function mountLeadershipPortfolio() {
    const path = window.location.pathname;
    if (!path.startsWith('/about') && !path.startsWith('/team')) return;

    enhanceWinnersCircleBrands();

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

    const staffList = await fetchStaffOnce(false);
    const founder = resolveFounderData(staffList);
    const apiAmbassadors = staffList.filter((m) => m.kind === 'ambassador');
    const ambassadors = apiAmbassadors.length > 0 ? apiAmbassadors : DEFAULT_AMBASSADORS;

    container.innerHTML = buildPortfolioHTML(staffList);

    function openFounderModal() {
      openLeaderModal(
        {
          name: founder.name,
          role: founder.role,
          division: `${founder.role} · ${founder.secondaryRole}`,
          imageUrl: founder.imageUrl,
          portfolioImageUrl: founder.portfolioImageUrl,
          bio: founder.summary,
          socials: founder.socials,
          highlights: founder.highlights || [
            ...FOUNDER_DATA.tabs.roles.map((r) => `${r.title} — ${r.desc}`),
            ...FOUNDER_DATA.tabs.global.map((g) => `${g.title} — ${g.desc}`),
          ],
        },
        'CEO & FOUNDER PORTFOLIO'
      );
    }

    container.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-ftab]');
      if (tabBtn) {
        activeFounderTab = tabBtn.dataset.ftab;
        container.querySelectorAll('[data-ftab]').forEach((b) => b.classList.toggle('active', b === tabBtn));
        const panel = document.getElementById('esbd-founder-tab-panel');
        if (panel) panel.innerHTML = renderFounderTabContent(activeFounderTab);
        return;
      }

      if (
        e.target.closest('#esbd-open-founder-modal') ||
        e.target.closest('#esbd-open-founder-photo') ||
        e.target.closest('#esbd-open-founder-photo-btn')
      ) {
        openFounderModal();
        return;
      }

      const ambBtn = e.target.closest('[data-open-amb]');
      if (ambBtn) {
        const idx = Number(ambBtn.dataset.openAmb);
        const item = { ...DEFAULT_AMBASSADORS[idx], ...(ambassadors[idx] || {}), socials: FOUNDER_SOCIALS };
        openLeaderModal(item, 'OFFICIAL ESBD AMBASSADOR');
      }
    });

    container.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('#esbd-open-founder-photo')) {
        e.preventDefault();
        openFounderModal();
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
    window.addEventListener('storage', (e) => {
      if (e.key === 'esbd_cms_updated') {
        fetchStaffOnce(true).then(() => {
          const existing = document.getElementById('esbd-leadership-portfolio-root');
          if (existing) existing.remove();
          scheduleMount();
        });
      }
    });
    scheduleMount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
