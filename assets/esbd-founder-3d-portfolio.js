/**
 * SUMIT SAHA RON — PREMIUM 3D EXECUTIVE PORTFOLIO
 * Three.js WebGL Trophy Gyroscope + Smooth Scroll/Pointer Parallax
 * Interactive Global Stage Switcher, Filterable 18-Event Deck & Lightbox
 */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fxEnabled = !prefersReduced;

  /* -------------------- PORTFOLIO DATA (28-PAGE PDF) -------------------- */
  let GLOBAL_STAGES = [
    {
      id: 'commonwealth',
      eyebrow: 'BIRMINGHAM, UK · AUG 2022',
      shortTitle: 'Commonwealth Esports',
      shortSub: 'Official Delegate & Coach',
      badge: 'COMMONWEALTH ESPORTS FORUM',
      image: '/img/events/commonwealth-2022.jpg',
      title: 'Commonwealth Esports Championship & Forum — Birmingham, UK',
      summary:
        'Represented Bangladesh as Official Delegate & Coach at the ICC Birmingham during the Commonwealth Esports Championship (6–7 August 2022) and Global Esports Forum.',
      bullets: [
        'Official Delegate & Coach for Team Bangladesh in Birmingham, UK.',
        'Competed in multiple FIFA & eFootball tournaments across Asia & Europe.',
        'Connected Bangladesh directly with Global Esports & Commonwealth federations.',
      ],
    },
    {
      id: 'atlanta',
      eyebrow: 'ATLANTA, USA · 2023',
      shortTitle: 'Esports Summit Atlanta',
      shortSub: '1st & Only Asian Speaker',
      badge: 'NASEF · DREAMHACK · LENOVO',
      image: '/img/gallery/forum.jpg',
      title: 'Esports Summit — Atlanta, USA (Partnership with NASEF)',
      summary:
        'Marked a historic milestone for Bangladesh on a global esports stage — becoming the first and only Asian speaker at the prestigious Esports Summit in Atlanta.',
      bullets: [
        'In partnership with the North America Scholastic Esports Federation (NASEF).',
        'Shared a clear vision of South Asia’s esports future focused on Bangladesh.',
        'Highlighted Bangladesh’s potential to emerge as a major global esports hub.',
      ],
    },
    {
      id: 'wcg',
      eyebrow: '2012 → SOUTH ASIA 2026',
      shortTitle: 'World Cyber Games (WCG)',
      shortSub: 'Long-Term Collaboration',
      badge: 'WCG BEYOND THE GAME',
      image: '/img/events/wcg-2012.jpg',
      title: 'World Cyber Games (WCG) — Legacy to South Asia 2026',
      summary:
        'One of Bangladesh’s most significant collaborations with a global esports platform — building a trusted relationship with WCG since early 2012.',
      bullets: [
        'Involved with World Cyber Games since early 2012.',
        'Participated in the latest WCG Creator Rumble with top BD content creators.',
        'Actively working with WCG to host the event in South Asia in 2026.',
      ],
    },
    {
      id: 'bali',
      eyebrow: 'BALI, INDONESIA · 2023',
      shortTitle: 'IESF World Finals',
      shortSub: 'National Delegation Lead',
      badge: 'TEAM BANGLADESH · IESF',
      image: '/img/events/bali-2023.jpg',
      title: 'IESF World Esports Championships & International Circuits',
      summary:
        'Led official Bangladeshi representation across international arenas — building credible global pathways for competitive athletes from Dhaka to the world.',
      bullets: [
        'Fielded official Team Bangladesh delegation at Bali 2023.',
        'Built enduring cross-border partnerships with publishers and federations.',
        'Elevated Bangladeshi athletes into international tournament standards.',
      ],
    },
  ];

  let EVENTS = [
    {
      title: 'Digital World Gaming Championship 2017',
      year: '2017',
      category: ['bangladesh'],
      tag: 'Flagship LAN',
      metric: '1,000+ Gamers',
      image: '/img/gallery/lan-hall.jpg',
      desc: 'Flagship large-scale LAN bringing together 1,000+ gamers — a landmark moment in Bangladesh’s competitive gaming history and the most talked-about event of that year.',
      highlights: [
        '1,000+ live competitors in a large-scale LAN arena',
        'Set a national benchmark for tournament scale and production',
        'Catalyzed mainstream visibility for Bangladeshi esports',
      ],
    },
    {
      title: 'National Telco Warfare 2024',
      year: '2024',
      category: ['bangladesh', 'campus'],
      tag: 'Campus Flagship',
      metric: 'EWU × GIGABYTE',
      image: '/img/gallery/arena-stage.jpg',
      desc: 'One of the largest and most impactful campus-driven esports events in Bangladesh, delivered in partnership with East West University and GIGABYTE.',
      highlights: [
        'Multiple competitive titles under one flagship tournament',
        'Brought together top university teams nationwide',
        'Set a new benchmark for campus esports production',
      ],
    },
    {
      title: 'Valorant Cup Bangladesh',
      year: '2024',
      category: ['bangladesh'],
      tag: 'Riot Games × Acer',
      metric: 'Massive Prize Pool',
      image: '/img/events/valorant-cup-2024.jpg',
      desc: 'Flagship Valorant tournament backed by Riot Games and Acer — uniting Bangladesh’s strongest ranked players and resonating powerfully with Gen Z.',
      highlights: [
        'Backed by Riot Games and Acer',
        'High-stakes prize pool raising competitive intensity',
        'Gave emerging tactical FPS talent a major breakout stage',
      ],
    },
    {
      title: 'Asian Football Gaming Championship (AFGC) BD',
      year: '2017',
      category: ['bangladesh', 'international'],
      tag: 'Asian Qualifiers',
      metric: 'Global Pathway',
      image: '/img/events/afgc-2017.jpg',
      desc: 'Among the first major tournaments spotlighting eFootball in Bangladesh — hosting Asian qualifiers and breaking the long dominance of shooting titles.',
      highlights: [
        'Earned Bangladesh direct representation on the global stage',
        'Sparked momentum for football gaming in mobile & console scenes',
        'Built a dedicated audience identity across South Asia',
      ],
    },
    {
      title: 'NSU Cybernauts (Since 2016)',
      year: '2016+',
      category: ['bangladesh', 'campus'],
      tag: 'NSU CEC Club',
      metric: 'Long-Running Series',
      image: '/img/events/nsu-cybernauts-2016.jpg',
      desc: 'One of North South University’s largest and most anticipated esports events, consistently supported by E-SPORTS BANGLADESH since 2016.',
      highlights: [
        'Trusted university esports institution for nearly a decade',
        'Close collaboration with the NSU CEC Club',
        'Showcased top-tier collegiate competitive talent',
      ],
    },
    {
      title: 'GIGABYTE Annual Esports Series',
      year: '2016+',
      category: ['bangladesh'],
      tag: 'OEM Partnership',
      metric: 'Multi-Title',
      image: '/img/gallery/lan-lab.jpg',
      desc: 'Uninterrupted year-after-year partnership with GIGABYTE since 2016 delivering hardcore tournaments across CS, Call of Duty, League of Legends & more.',
      highlights: [
        'Consistent annual execution without compromise',
        'Strengthened Bangladesh’s core PC esports fanbase',
        'Connected leading hardware tech directly with pro gamers',
      ],
    },
    {
      title: 'AFGC International Circuit (LGN)',
      year: '2013+',
      category: ['international'],
      tag: '18 Countries',
      metric: 'Annual Global',
      image: '/img/events/esports-masters-2013.jpg',
      desc: 'Launched under Let’s Game Now as one of the largest international football gaming tournaments — consistently hosted every year across 18 countries.',
      highlights: [
        'Consistent one-season-per-year international format since 2013',
        'Players and teams representing 18 countries',
        'Premier football esports brand across Asia',
      ],
    },
    {
      title: 'Virtual Bundesliga India 2019',
      year: '2019',
      category: ['international', 'broadcast'],
      tag: 'First Edition',
      metric: 'Host: Rannvijay',
      image: '/img/gallery/stadium-flags.jpg',
      desc: 'Hosted the Virtual Bundesliga in India for the very first time in 2019 — featuring Rannvijay Singha as official host and marking a milestone for football esports.',
      highlights: [
        'First-ever Virtual Bundesliga edition in India',
        'Star-powered broadcast hosted by Rannvijay Singha',
        'Elevated presentation standards for players and audiences',
      ],
    },
    {
      title: 'eISL Multi-City Qualifiers',
      year: '2023',
      category: ['international'],
      tag: 'Offline LAN',
      metric: 'Pan-India Circuit',
      image: '/img/gallery/cs2-grid.jpg',
      desc: 'Organized offline city qualifiers for all eISL team representatives across India, selecting one winner per city for the grand finals.',
      highlights: [
        'High-quality offline LAN setups in multiple major cities',
        'Seamless multi-city qualifier circuit execution',
        'Direct qualification pathway to the official eISL franchise stage',
      ],
    },
    {
      title: 'eISL Season 3 Grand Finals — Mumbai',
      year: '2024',
      category: ['international', 'broadcast'],
      tag: 'JioGames Broadcast',
      metric: 'Top 12 Finalists',
      image: '/img/gallery/tvlc-stage.jpg',
      desc: 'Hosted end-to-end at Mumbai Jio Corporate Park featuring the top 12 city representatives — broadcast live on JioGames with strong reach.',
      highlights: [
        'Venue: Mumbai Jio Corporate Park',
        'Official top 12 eISL franchise city representatives',
        'Full broadcast coverage on JioGames',
      ],
    },
    {
      title: 'Acer Gaming League (All 5 Seasons)',
      year: '5 Seasons',
      category: ['international', 'broadcast'],
      tag: 'Acer × Glance',
      metric: 'INR 100K / Season',
      image: '/img/gallery/led-booth.jpg',
      desc: 'Hosted all five seasons of the Acer Gaming League from start to finish — multi-title competition broadcast live on YouTube with consistent quality.',
      highlights: [
        '5 consecutive seasons executed start-to-finish',
        'Multi-title competitive calendar keeping audiences engaged',
        'Strong YouTube broadcast viewership and retention',
      ],
    },
    {
      title: 'Bengal Gaming League',
      year: '2023',
      category: ['international', 'campus'],
      tag: 'Multi-Title First',
      metric: '5 Titles · 8 Cities',
      image: '/img/gallery/crowd.jpg',
      desc: 'Bengal’s first-ever multi-title gaming league featuring five competitive titles, eight city qualifiers, and five crowned champions.',
      highlights: [
        '5 competitive game titles under one unified league',
        '8 city qualifiers feeding into the grand finals',
        'United multiple regional gaming communities',
      ],
    },
    {
      title: 'Free Fire MAX Community Showdown',
      year: '2024',
      category: ['international', 'campus'],
      tag: 'Inter-College LAN',
      metric: '4 Major Cities',
      image: '/img/gallery/pubg-grid.jpg',
      desc: 'Inter-college LAN tournament executed seamlessly across Mandya, Odisha, Bhopal, and Coimbatore with strong student turnout and arena energy.',
      highlights: [
        'Held across Mandya, Odisha, Bhopal & Coimbatore',
        'High-energy on-ground collegiate atmosphere',
        'Strong grassroots participation across campuses',
      ],
    },
    {
      title: 'Flipkart Pro Gaming Mega Showdown',
      year: '2022',
      category: ['international', 'broadcast'],
      tag: 'COD Mobile',
      metric: '1.47M YT Views',
      image: '/img/gallery/activation.jpg',
      desc: 'High-energy COD Mobile showdown featuring top Indian gaming influencers, broadcast live on YouTube to 1.47 million viewers.',
      highlights: [
        '1.47 million live & VOD views on YouTube',
        'Featured India’s top gaming creators and influencers',
        'INR 1,00,000+ prize & coupon pool activation',
      ],
    },
    {
      title: 'Flipkart Fleet of Gamers',
      year: '2022',
      category: ['international', 'broadcast'],
      tag: 'Free Fire MAX',
      metric: 'Top Pro Teams',
      image: '/img/gallery/award.jpg',
      desc: 'Structured Free Fire MAX tournament featuring India’s top competitive teams with crisp on-ground and YouTube broadcast execution.',
      highlights: [
        'Featured top-tier competitive squads',
        'High broadcast and match-integrity standards',
        'Broad competitive audience reach on YouTube',
      ],
    },
    {
      title: 'Nostra Gaming Week — Season 3',
      year: '2023',
      category: ['international', 'broadcast'],
      tag: 'Glance Broadcast',
      metric: 'INR 300K Pool',
      image: '/img/gallery/team-bali.jpg',
      desc: 'Multi-title spectacle featuring CS:GO, Pokémon Unite, and FIFA 23 — broadcast on Glance with strong viewership and engagement.',
      highlights: [
        '3 titles: CS:GO, Pokémon Unite & FIFA 23',
        'INR 3,00,000 prize pool',
        'Broadcast exclusively on Glance',
      ],
    },
    {
      title: 'Flipkart GameOnn Showdown',
      year: '2023',
      category: ['international', 'broadcast'],
      tag: 'Glance × Rooter',
      metric: 'Cricket 22 · FC 24',
      image: '/img/events/iub-intra-2015.jpg',
      desc: 'Fast-paced competitive showdown across Cricket 22 and EA FC 24, broadcast simultaneously on Glance and Rooter.',
      highlights: [
        'Dual-title format: Cricket 22 & FC 24',
        'Broadcast on Glance and Rooter',
        'Strong competitive flow and fan engagement',
      ],
    },
    {
      title: 'Lapcare Invitational & India Today League',
      year: '2020–24',
      category: ['international', 'broadcast'],
      tag: 'Invitational Series',
      metric: 'INR 300K Combined',
      image: '/img/gallery/arena-stage.jpg',
      desc: 'Curated invitational competitions including Lapcare Invitational (Free Fire MAX, INR 1L) and India Today League Valorant Cup (INR 2L).',
      highlights: [
        'Lapcare Invitational — Free Fire MAX (INR 1,00,000)',
        'India Today League — Valorant Cup (INR 2,00,000)',
        'High-caliber rosters & consistent viewer engagement',
      ],
    },
  ];

  let ARCHIVE_FRAMES = [
    { img: '/img/events/commonwealth-2022.jpg', label: 'Commonwealth Esports UK 2022' },
    { img: '/img/events/wcg-2012.jpg', label: 'WCG Bangladesh Legacy 2012' },
    { img: '/img/events/bali-2023.jpg', label: 'IESF World Finals Bali 2023' },
    { img: '/img/events/valorant-cup-2024.jpg', label: 'Valorant Cup Bangladesh' },
    { img: '/img/gallery/arena-stage.jpg', label: 'Main Arena Production' },
    { img: '/img/gallery/lan-hall.jpg', label: '1,000+ Player LAN Hall' },
    { img: '/img/gallery/forum.jpg', label: 'Global Esports Forum' },
    { img: '/img/gallery/award.jpg', label: 'Championship Podium' },
  ];

  /* -------------------- HELPERS -------------------- */
  function showToast(msg) {
    const toast = document.getElementById('p3d-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function openModal(html) {
    const modal = document.getElementById('p3d-modal');
    const content = document.getElementById('p3d-modal-content');
    if (!modal || !content) return;
    content.innerHTML = html;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('p3d-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* -------------------- RENDER GLOBAL STAGES -------------------- */
  let activeStageId = GLOBAL_STAGES[0].id;

  function renderGlobalStages() {
    const tabsEl = document.getElementById('p3d-global-tabs');
    const stageEl = document.getElementById('p3d-global-stage');
    if (!tabsEl || !stageEl) return;

    tabsEl.innerHTML = GLOBAL_STAGES.map(
      (s) => `
      <button type="button" class="p3d-gtab ${s.id === activeStageId ? 'active' : ''}" data-stage="${s.id}" role="tab" aria-selected="${s.id === activeStageId}">
        <small>${s.eyebrow}</small>
        <strong>${s.shortTitle}</strong>
        <span>${s.shortSub}</span>
      </button>
    `
    ).join('');

    const current = GLOBAL_STAGES.find((s) => s.id === activeStageId) || GLOBAL_STAGES[0];
    stageEl.innerHTML = `
      <div class="p3d-gstage-media">
        <img src="${current.image}" alt="${current.title}" loading="lazy" />
        <span class="p3d-gstage-badge">${current.badge}</span>
      </div>
      <div class="p3d-gstage-body">
        <span class="p3d-tag-emerald">${current.eyebrow}</span>
        <h3>${current.title}</h3>
        <p>${current.summary}</p>
        <ul class="p3d-gstage-list">
          ${current.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  /* -------------------- RENDER EVENTS GRID -------------------- */
  let activeFilter = 'all';

  function renderEvents() {
    const grid = document.getElementById('p3d-events-grid');
    if (!grid) return;

    const list =
      activeFilter === 'all'
        ? EVENTS
        : EVENTS.filter((e) => e.category.includes(activeFilter));

    grid.innerHTML = list
      .map((ev, idx) => {
        const realIdx = EVENTS.indexOf(ev);
        return `
        <article class="p3d-event-card tilt-card" data-tilt-max="7" data-event-idx="${realIdx}" style="animation-delay:${Math.min(idx * 35, 280)}ms">
          <div class="p3d-event-thumb">
            <img src="${ev.image}" alt="${ev.title}" loading="lazy" />
            <span class="p3d-event-year">${ev.year}</span>
          </div>
          <div class="p3d-event-body">
            <span class="p3d-event-cat">${ev.tag}</span>
            <h3>${ev.title}</h3>
            <p>${ev.desc}</p>
            <div class="p3d-event-foot">
              <span>${ev.metric}</span>
              <span>Case Study ↗</span>
            </div>
          </div>
        </article>
      `;
      })
      .join('');

    bindTiltCards(grid.querySelectorAll('.tilt-card'));
  }

  function renderArchive() {
    const grid = document.getElementById('p3d-archive-grid');
    if (!grid) return;
    grid.innerHTML = ARCHIVE_FRAMES.map(
      (f, i) => `
      <button type="button" class="p3d-archive-tile tilt-card" data-tilt-max="6" data-archive-idx="${i}">
        <img src="${f.img}" alt="${f.label}" loading="lazy" />
        <span>${f.label}</span>
      </button>
    `
    ).join('');
    bindTiltCards(grid.querySelectorAll('.tilt-card'));
  }

  /* -------------------- 3D TILT & GLARE -------------------- */
  function bindTiltCards(nodes) {
    nodes.forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      const max = parseFloat(card.dataset.tiltMax || '8');
      let rafId = null;

      card.addEventListener('pointermove', (e) => {
        if (!fxEnabled || e.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * max * 2;
        const ry = (px - 0.5) * max * 2;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0,-3px,0)`;
          card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-o', '1');
        });
      });

      card.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = '';
        card.style.setProperty('--glare-o', '0');
      });
    });
  }

  /* -------------------- MAGNETIC BUTTONS -------------------- */
  function bindMagnetics() {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (!fxEnabled || e.pointerType !== 'mouse') return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* -------------------- COUNTERS & REVEAL -------------------- */
  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const dur = 1250;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      const val = target * eased;
      el.textContent =
        (decimals > 0
          ? val.toFixed(decimals)
          : Math.round(val).toLocaleString('en-US')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initObservers() {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
            revObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => revObserver.observe(el));

    // Active Nav Scroll Spy
    const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
    const sections = navLinks
      .map((a) => document.getElementById(a.dataset.nav))
      .filter(Boolean);

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => a.classList.toggle('active', a.dataset.nav === id));
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* -------------------- SCROLL PROGRESS & CURSOR GLOW -------------------- */
  function initScrollAndCursor() {
    const fill = document.getElementById('p3d-progress-fill');
    const nav = document.querySelector('.p3d-nav');
    const glow = document.getElementById('p3d-cursor-glow');

    let ticking = false;
    function updateScroll() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(Math.max(window.scrollY / h, 0), 1) : 0;
      if (fill) fill.style.transform = `scaleX(${pct.toFixed(4)})`;
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateScroll();

    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 2;
    let tx = gx;
    let ty = gy;
    let glowRunning = false;

    function tickGlow() {
      gx += (tx - gx) * 0.14;
      gy += (ty - gy) * 0.14;
      if (glow) {
        glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) {
        requestAnimationFrame(tickGlow);
      } else {
        glowRunning = false;
      }
    }

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || !fxEnabled) return;
        document.body.classList.add('has-pointer');
        tx = e.clientX;
        ty = e.clientY;
        if (!glowRunning) {
          glowRunning = true;
          requestAnimationFrame(tickGlow);
        }
      },
      { passive: true }
    );
  }

  /* -------------------- THREE.JS 3D WEBGL SCENE -------------------- */
  function initWebGL() {
    const canvas = document.getElementById('p3d-webgl');
    if (!canvas || !window.THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (_) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x10b981, 2.2, 40);
    keyLight.position.set(8, 6, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.8, 40);
    rimLight.position.set(-9, -4, 8);
    scene.add(rimLight);

    const crimsonLight = new THREE.PointLight(0xef4444, 1.1, 32);
    crimsonLight.position.set(0, -8, 6);
    scene.add(crimsonLight);

    // Central Esports Gyroscope Monolith (offset right for hero balance)
    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(3.2, 0.2, -2.5);
    scene.add(gyroGroup);

    const coreGeo = new THREE.IcosahedronGeometry(2.1, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b1722,
      emissive: 0x052e23,
      metalness: 0.85,
      roughness: 0.2,
      wireframe: false,
      transparent: true,
      opacity: 0.55,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    gyroGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.18, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    gyroGroup.add(new THREE.Mesh(wireGeo, wireMat));

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.028, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.5 })
    );
    ring1.rotation.x = Math.PI * 0.38;
    gyroGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.25, 0.02, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38 })
    );
    ring2.rotation.y = Math.PI * 0.32;
    ring2.rotation.x = -Math.PI * 0.22;
    gyroGroup.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(5.1, 0.015, 10, 120),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.24 })
    );
    ring3.rotation.x = Math.PI * 0.48;
    gyroGroup.add(ring3);

    // Ambient Particle Field (arena embers & depth nodes)
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0x34d399),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xef4444),
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Smooth Pointer + Scroll Parallax
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let smoothScroll = 0;
    let running = !document.hidden;

    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(animate);
    });

    const clock = new THREE.Clock();
    function animate() {
      if (!running) return;
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();
      const scrollNorm = Math.min(
        window.scrollY / Math.max(document.documentElement.scrollHeight - window.innerHeight, 1),
        1
      );

      smoothX += (pointerX - smoothX) * 0.05;
      smoothY += (pointerY - smoothY) * 0.05;
      smoothScroll += (scrollNorm - smoothScroll) * 0.06;

      if (fxEnabled) {
        coreMesh.rotation.y = t * 0.14;
        coreMesh.rotation.x = t * 0.08;
        ring1.rotation.z = t * 0.22;
        ring2.rotation.z = -t * 0.16;
        ring3.rotation.y = t * 0.1;

        gyroGroup.position.x = 3.2 - smoothScroll * 6.4 + smoothX * 0.7;
        gyroGroup.position.y = 0.2 + Math.sin(t * 0.65) * 0.35 + smoothY * 0.5;
        gyroGroup.position.z = -2.5 - smoothScroll * 3.5;

        particles.rotation.y = t * 0.02 + smoothX * 0.06;
        particles.rotation.x = smoothY * 0.04;
      }

      camera.position.x = smoothX * 0.55;
      camera.position.y = smoothY * 0.35;
      camera.lookAt(0, 0, -2);

      renderer.render(scene, camera);
    }
    animate();
  }

  /* -------------------- EVENT BINDINGS -------------------- */
  function initInteractions() {
    // Global Stage Tabs
    const gTabs = document.getElementById('p3d-global-tabs');
    if (gTabs) {
      gTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-stage]');
        if (!btn || btn.dataset.stage === activeStageId) return;
        activeStageId = btn.dataset.stage;
        renderGlobalStages();
      });
    }

    // Event Filter Bar
    const fBar = document.getElementById('p3d-filter-bar');
    if (fBar) {
      fBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        activeFilter = btn.dataset.filter;
        fBar.querySelectorAll('.p3d-filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderEvents();
      });
    }

    // Event Card Case Study Modal
    const evGrid = document.getElementById('p3d-events-grid');
    if (evGrid) {
      evGrid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-event-idx]');
        if (!card) return;
        const ev = EVENTS[Number(card.dataset.eventIdx)];
        if (!ev) return;
        openModal(`
          <img src="${ev.image}" alt="${ev.title}" class="p3d-modal-hero" />
          <span class="p3d-tag-emerald">${ev.tag} · ${ev.year} · ${ev.metric}</span>
          <h3 class="p3d-modal-title">${ev.title}</h3>
          <p class="p3d-modal-desc">${ev.desc}</p>
          <ul class="p3d-gstage-list">
            ${ev.highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>
        `);
      });
    }

    // Archive Lightbox
    const arGrid = document.getElementById('p3d-archive-grid');
    if (arGrid) {
      arGrid.addEventListener('click', (e) => {
        const tile = e.target.closest('[data-archive-idx]');
        if (!tile) return;
        const frame = ARCHIVE_FRAMES[Number(tile.dataset.archiveIdx)];
        if (!frame) return;
        openModal(`
          <img src="${frame.img}" alt="${frame.label}" class="p3d-modal-hero" style="max-height:70vh;" />
          <span class="p3d-tag-cyan">ESBD VISUAL ARCHIVE</span>
          <h3 class="p3d-modal-title">${frame.label}</h3>
        `);
      });
    }

    // Close Modal
    const modal = document.getElementById('p3d-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-modal="true"]')) closeModal();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Copy to clipboard
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(val);
          showToast(`Copied: ${val}`);
        } catch (_) {
          showToast(val);
        }
      });
    });

    // Motion FX toggle
    const mBtn = document.getElementById('p3d-motion-toggle');
    if (mBtn) {
      mBtn.setAttribute('aria-pressed', String(fxEnabled));
      if (!fxEnabled) document.body.classList.add('reduced-fx');
      mBtn.addEventListener('click', () => {
        fxEnabled = !fxEnabled;
        mBtn.setAttribute('aria-pressed', String(fxEnabled));
        document.body.classList.toggle('reduced-fx', !fxEnabled);
        showToast(fxEnabled ? '3D Motion FX enabled' : 'Reduced Motion mode enabled');
      });
    }
  }

  /* -------------------- LIVE ADMIN CMS SYNC -------------------- */
  function applyPortfolioConfig(cfg) {
    if (!cfg || !cfg._customized) return;
    const p = cfg.profile || {};
    const s = cfg.socials || {};
    const setTxt = (sel, val) => {
      if (val === undefined || val === null || val === '') return;
      const el = document.querySelector(sel);
      if (el) el.textContent = String(val);
    };
    const setSrc = (sel, val) => {
      if (!val) return;
      document.querySelectorAll(sel).forEach((el) => { el.src = val; });
    };

    if (p.name) {
      setTxt('.p3d-brand-copy strong', p.name);
      setTxt('.p3d-id-top strong', p.name);
      setTxt('.p3d-intro-text', p.name + ' · PORTFOLIO 3D');
      document.title = p.name + ' — 3D Executive Portfolio | ESBD';
    }
    if (p.brandSub) setTxt('.p3d-brand-copy span', p.brandSub);
    if (p.roleTitle) setTxt('.p3d-chip-bottom strong', p.roleTitle);
    if (p.roleSub) setTxt('.p3d-chip-bottom small', p.roleSub);
    if (p.eyebrow) setTxt('.p3d-hero .p3d-eyebrow span:last-child', p.eyebrow);
    if (p.heroQuote) {
      const h1 = document.querySelector('.p3d-hero-title');
      if (h1) h1.textContent = String(p.heroQuote);
    }
    if (p.heroSub) setTxt('.p3d-hero-sub', p.heroSub);
    if (p.heroImageUrl) setSrc('.p3d-stage-media img', p.heroImageUrl);
    if (p.avatarUrl) setSrc('.p3d-portrait-frame img, .p3d-chip-bottom img, .p3d-id-top img', p.avatarUrl);
    if (p.summaryTitle) setTxt('#summary .p3d-sec-title', p.summaryTitle);
    if (p.summaryLead) setTxt('#summary .p3d-lead', p.summaryLead);
    if (p.summaryBody) setTxt('#summary .p3d-body', p.summaryBody);
    if (p.badgeLocation) setTxt('.p3d-portrait-badge .p3d-mono', p.badgeLocation);
    if (p.badgeRole) setTxt('.p3d-portrait-badge strong', p.badgeRole);
    if (p.contactTitle) setTxt('.p3d-contact-title', p.contactTitle);
    if (p.contactBody) setTxt('#contact .p3d-body', p.contactBody);
    if (p.contactBannerUrl) setSrc('.p3d-contact-bg img', p.contactBannerUrl);

    // Handle phone (supports clearing/hiding when left blank)
    const phoneBtn = Array.from(document.querySelectorAll('#contact .p3d-contact-list button[data-copy]'))
      .find(b => {
        const lbl = b.querySelector('.p3d-c-label');
        return lbl && /PHONE/i.test(lbl.textContent || '');
      });
    const telLink = document.querySelector('#contact a[href^="tel:"]');
    if (p.phone !== undefined) {
      const cleanPhone = String(p.phone || '').trim();
      if (cleanPhone) {
        if (phoneBtn) {
          phoneBtn.style.display = '';
          phoneBtn.dataset.copy = cleanPhone;
          const st = phoneBtn.querySelector('strong');
          if (st) st.textContent = cleanPhone;
        }
        if (telLink) {
          telLink.style.display = '';
          telLink.href = 'tel:' + cleanPhone.replace(/[^+\d]/g, '');
        }
      } else {
        if (phoneBtn) phoneBtn.style.display = 'none';
        if (telLink) telLink.style.display = 'none';
      }
    }

    // Handle email (supports clearing/hiding when left blank)
    const emailBtn = Array.from(document.querySelectorAll('#contact .p3d-contact-list button[data-copy]'))
      .find(b => {
        const lbl = b.querySelector('.p3d-c-label');
        return lbl && /EMAIL/i.test(lbl.textContent || '');
      });
    const mailLink = document.querySelector('#contact a[href^="mailto:"]');
    if (p.email !== undefined) {
      const cleanEmail = String(p.email || '').trim();
      if (cleanEmail) {
        if (emailBtn) {
          emailBtn.style.display = '';
          emailBtn.dataset.copy = cleanEmail;
          const st = emailBtn.querySelector('strong');
          if (st) st.textContent = cleanEmail;
        }
        if (mailLink) {
          mailLink.style.display = '';
          mailLink.href = 'mailto:' + cleanEmail + '?subject=Esports%20Partnership%20Inquiry';
        }
      } else {
        if (emailBtn) emailBtn.style.display = 'none';
        if (mailLink) mailLink.style.display = 'none';
      }
    }
    if (p.location) setTxt('#contact .p3d-contact-static strong', p.location);

    const socialMap = {
      Facebook: s.facebook,
      Instagram: s.instagram,
      LinkedIn: s.linkedin,
      'ESBD Community': s.community,
      YouTube: s.youtube,
      Discord: s.discord
    };
    document.querySelectorAll('.p3d-social-row .p3d-social-chip').forEach((a) => {
      const key = (a.textContent || '').trim();
      if (Object.prototype.hasOwnProperty.call(socialMap, key) && socialMap[key] !== undefined) {
        const url = String(socialMap[key] || '').trim();
        if (url) {
          a.style.display = '';
          a.href = url;
        } else {
          a.style.display = 'none';
        }
      }
    });

    if (cfg.sectionVisibility && typeof cfg.sectionVisibility === 'object') {
      const sv = cfg.sectionVisibility;
      const toggleSec = (sel, show) => {
        const el = document.querySelector(sel);
        if (el) el.style.display = show === false ? 'none' : '';
      };
      toggleSec('#summary', sv.showSummary);
      toggleSec('#experience', sv.showExperience);
      toggleSec('#global', sv.showGlobal);
      toggleSec('#events', sv.showEvents);
      toggleSec('#ecosystem', sv.showEcosystem);
      toggleSec('#p3d-archive-grid', sv.showArchive);
      const arHead = document.querySelector('.p3d-archive-head');
      if (arHead) arHead.style.display = sv.showArchive === false ? 'none' : '';
      toggleSec('#contact', sv.showContact);
    }

    if (Array.isArray(cfg.globalStages)) {
      GLOBAL_STAGES = cfg.globalStages.filter((g) => g && !g.hidden);
      const gSec = document.getElementById('global');
      if (!GLOBAL_STAGES.length && (!cfg.sectionVisibility || cfg.sectionVisibility.showGlobal !== true)) {
        if (gSec) gSec.style.display = 'none';
      } else {
        if (!GLOBAL_STAGES.some((g) => g.id === activeStageId) && GLOBAL_STAGES[0]) activeStageId = GLOBAL_STAGES[0].id;
        renderGlobalStages();
      }
    }
    if (Array.isArray(cfg.events)) {
      EVENTS = cfg.events.filter((ev) => ev && !ev.hidden);
      renderEvents();
    }
    if (Array.isArray(cfg.archiveFrames)) {
      ARCHIVE_FRAMES = cfg.archiveFrames.filter((fr) => fr && !fr.hidden);
      renderArchive();
    }
  }

  function loadLivePortfolioConfig() {
    fetch('/api/portfolio-config?t=' + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res && res.config) applyPortfolioConfig(res.config);
      })
      .catch(() => {});
  }

  window.addEventListener('focus', loadLivePortfolioConfig);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loadLivePortfolioConfig();
  });

  /* -------------------- BOOTSTRAP -------------------- */
  function init() {
    const yearEl = document.getElementById('p3d-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    renderGlobalStages();
    renderEvents();
    renderArchive();
    bindTiltCards(document.querySelectorAll('.tilt-card'));
    bindMagnetics();
    initObservers();
    initScrollAndCursor();
    initInteractions();
    initWebGL();
    loadLivePortfolioConfig();

    // Dismiss intro swiftly
    setTimeout(() => {
      const intro = document.getElementById('p3d-intro');
      if (intro) intro.classList.add('done');
    }, 620);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
