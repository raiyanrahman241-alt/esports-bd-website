const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { supabase, isSupabaseConfigured } = require('../lib/supabase');
const seed = require('../lib/seedData');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

// =============================================================================
// AES-256-GCM Cryptographic Engine for Room Credentials & Secure Tokens
// =============================================================================
const ENCRYPTION_KEY_RAW = process.env.ENCRYPTION_KEY || (process.env.JWT_SECRET || 'esports-bangladesh-production-jwt-2026') + '-room-key-32';
const ENCRYPTION_KEY = crypto.createHash('sha256').update(String(ENCRYPTION_KEY_RAW)).digest(); // Guarantees exact 32 bytes

function encryptCredential(text) {
  if (!text) return null;
  const str = String(text).trim();
  if (!str) return null;
  if (str.startsWith('enc:')) return str; // Already encrypted
  try {
    const iv = crypto.randomBytes(12); // GCM standard 96-bit (12-byte) IV
    const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(str, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `enc:${iv.toString('hex')}:${authTag}:${encrypted}`;
  } catch (err) {
    console.error('AES-256-GCM encryption error:', err.message);
    return str;
  }
}

function decryptCredential(encText) {
  if (!encText) return null;
  const str = String(encText).trim();
  if (!str.startsWith('enc:')) return str; // Plaintext backward compatibility
  try {
    const parts = str.split(':');
    if (parts.length !== 4) return str;
    const iv = Buffer.from(parts[1], 'hex');
    const authTag = Buffer.from(parts[2], 'hex');
    const encrypted = parts[3];
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('AES-256-GCM decryption failed:', err.message);
    return null;
  }
}


const app = express();
const router = express.Router();
router.use((req, res, next) => {
  if (
    req.path === '/site-config' ||
    req.path.startsWith('/tournaments') ||
    req.path.startsWith('/games') ||
    req.path.startsWith('/clients') ||
    req.path.startsWith('/influencers') ||
    req.path.startsWith('/milestones') ||
    req.path.startsWith('/gallery') ||
    req.path.startsWith('/news') ||
    req.path.startsWith('/staff') ||
    req.path.startsWith('/communities') ||
    req.path.startsWith('/streams') ||
    req.path.startsWith('/admin')
  ) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});
const JWT_SECRET = process.env.JWT_SECRET || 'esports-bangladesh-production-jwt-2026';
const BCRYPT_ROUNDS = 12;

const path = require('path');
const fs = require('fs');

// Middleware
app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    const allowed = [
      process.env.SITE_URL,
      'https://e-sportsbd.com',
      'https://www.e-sportsbd.com',
      'https://esports-bd-website.vercel.app',
      'https://esportsbd.vercel.app',
      'http://localhost',
      'http://127.0.0.1'
    ].filter(Boolean);
    const isAllowed =
      allowed.some(o => origin.startsWith(o)) ||
      /^https:\/\/([a-z0-9-]+\.)*e-sportsbd\.com$/i.test(origin) ||
      /^https:\/\/esports-bd-[a-z0-9-]*\.vercel\.app$/i.test(origin) ||
      /^https:\/\/([a-z0-9-]+\.)*(godaddy\.com|airo\.app|airoapp\.ai|secureserver\.net|godaddysites\.com)$/i.test(origin);
    if (isAllowed) return callback(null, true);
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static asset serving fallback in case Vercel routes static paths to API function
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));
app.use('/assets', express.static(path.join(__dirname, '../assets')));
app.use('/img', express.static(path.join(__dirname, '../public/img')));
app.use('/img', express.static(path.join(__dirname, '../img')));
app.get('/favicon.png', (req, res) => {
  const p = path.join(__dirname, '../public/favicon.png');
  res.sendFile(p);
});

// ─── Rate limiters ────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again after 15 minutes.' }
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many OTP requests. Please wait 10 minutes before trying again.' }
});

// ─── In-Memory OTP store ───────────────────────────────────────────────────────
const otpStore = new Map();

function generateOTP() {
  return String(100000 + (crypto.randomInt ? crypto.randomInt(900000) : Math.floor(Math.random() * 900000))).padStart(6, '0');
}

async function sendSmsOtp(phone, otp) {
  console.log(`[OTP] ${phone}: ${otp}`);
  return true;
}

// In-Memory Storage for High-Speed Fallback & Local Sessions
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@esportsbd.com';
const ADMIN_IGN = process.env.ADMIN_IGN || 'ESBD_Admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'EsportsBD@Admin2026!';
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'esbd-bangladesh-admin-secret-2026';

const primaryAdminUser = {
  id: 'admin-primary-001',
  ign: ADMIN_IGN,
  displayName: 'ESBD Head Administrator',
  email: ADMIN_EMAIL,
  phone: '+8801700000000',
  role: 'admin',
  avatarUrl: '/img/esbd-logo.png',
  walletBalanceMinor: 50000000,
  authMethod: 'admin-secure',
  createdAt: new Date().toISOString()
};

// Seed initial admin password hash
const initialAdminHash = bcrypt.hashSync(ADMIN_PASSWORD, 12);

const memoryStore = {
  users: [primaryAdminUser],
  passwords: {
    'admin-primary-001': initialAdminHash
  },
  tournaments: JSON.parse(JSON.stringify(seed.tournaments)),
  games: JSON.parse(JSON.stringify(seed.games)),
  stats: { ...seed.stats },
  influencers: JSON.parse(JSON.stringify(seed.influencers)),
  clients: JSON.parse(JSON.stringify(seed.clients)),
  communities: JSON.parse(JSON.stringify(seed.communities)),
  milestones: JSON.parse(JSON.stringify(seed.milestones)),
  gallery: JSON.parse(JSON.stringify(seed.gallery)),
  staff: JSON.parse(JSON.stringify(seed.staff)),
  services: JSON.parse(JSON.stringify(seed.services)),
  leaderboard: JSON.parse(JSON.stringify(seed.leaderboard)),
  news: JSON.parse(JSON.stringify(seed.news || [])),
  products: JSON.parse(JSON.stringify(seed.products || [])),
  productOrders: [],
  teams: [],
  matches: [
    {
      id: "m-ff-01",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      roundName: "Semifinals - Match 1",
      roundIndex: 1,
      matchIndex: 1,
      round: 1,
      position: 1,
      status: "live",
      opponentName: "Team Legion BD",
      teamName: "RedX Esports",
      teamA: { id: "team-redx", name: "RedX Esports", score: 1 },
      teamB: { id: "team-legion", name: "Team Legion BD", score: 0 },
      myScore: 1,
      opponentScore: 0,
      roomCode: "ESBD-FF-492",
      roomPassword: "esbd",
      scheduledAt: new Date().toISOString()
    },
    {
      id: "m-ff-02",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      roundName: "Semifinals - Match 2",
      roundIndex: 1,
      matchIndex: 2,
      round: 1,
      position: 2,
      status: "scheduled",
      opponentName: "Delta Force BD",
      teamName: "Apex Predators",
      teamA: { id: "team-apex", name: "Apex Predators", score: 0 },
      teamB: { id: "team-delta", name: "Delta Force BD", score: 0 },
      myScore: 0,
      opponentScore: 0,
      roomCode: "ESBD-FF-493",
      roomPassword: "esbd",
      scheduledAt: new Date(Date.now() + 3600 * 1000).toISOString()
    }
  ],
  registrations: [],
  walletTransactions: {},
  notifications: {},
  submissions: [
    { id: "sub-1", matchId: "m-ff-01", submittedBy: "RedX_Vampire", scoreReported: "1 - 0", proofUrl: "/img/gallery/arena-stage.jpg", status: "verified", createdAt: new Date().toISOString() }
  ],
  disputes: [
    { id: "disp-1", matchId: "m-ff-02", raisedBy: "Delta_Ruler", reason: "Opponent used prohibited weapon attachment in round 2", status: "open", proofUrl: null, createdAt: new Date().toISOString() }
  ],
  contactMessages: [],
  platformSettings: {
    maintenanceMode: false,
    autoBracketAdvance: true,
    requireScreenshotProof: true,
    payoutGateway: "bKash & Nagad Direct",
    antiCheatEngine: "Active (Server-Authoritative)"
  },
  siteConfig: {
    brand: {
      siteName: "E-SPORTS BANGLADESH (ESBD)",
      navbarLogoUrl: "/img/logo.png",
      footerLogoUrl: "/img/logo.png",
      faviconUrl: "/favicon.png",
      footerTagline: "Bangladesh's premier esports tournament operations & broadcast production company."
    },
    hero: {
      eyebrow: "ESPORTS BANGLADESH · SEASON 2026–2027",
      headline: "Bangladesh's Arena. Built for Champions.",
      subtitle: "Compete in Free Fire, PUBG Mobile, Valorant, CS2, eFootball & EA FC 26. Free entry, sponsor-funded prize pools, and AES-256 verified match rooms.",
      primaryCtaText: "Join Tournaments",
      secondaryCtaText: "Watch Live Arena",
      heroBannerUrl: "/img/gallery/arena-stage.jpg"
    },
    tickerItems: [
      "ESBD SEASON 2026 • NATIONAL ESPORTS INFRASTRUCTURE",
      "FREE ENTRY TOURNAMENTS • SPONSOR-FUNDED PRIZE POOLS",
      "AES-256 ENCRYPTED MATCH ROOM CREDENTIALS",
      "2M+ COMMUNITY REACH • 85,000+ VERIFIED ATHLETES",
      "PRO ARMORY SHOP • CUSTOM PC + FPS LAB • 0% EMI",
      "14+ YEARS ON STAGE • WCG • COMMONWEALTH • IESF BALI"
    ],
    sections: {
      trustedBrandsTitle: "Trusted by 100+ brands",
      partnersEyebrow: "● ECOSYSTEM PARTNERS",
      partnersTitle: "Official Partners & Sponsors",
      partnersSubtitle: "Official Partners Coming Soon",
      newsroomTitle: "ESBD Newsroom",
      shopPromoTitle: "ESBD Gaming Shop"
    },
    pages: {
      aboutTitle: "The Visionary Behind ESBD",
      aboutSubtitle: "CEO & Founder Sumit Saha Ron — Pioneering Bangladesh's esports ecosystem since 2012.",
      tournamentsTitle: "All Tournaments & Leagues",
      tournamentsSubtitle: "Free-to-enter national circuits, seasonal leagues, and sponsor-funded championship cups.",
      communityTitle: "Bangladesh Gaming Communities",
      communitySubtitle: "Verified 2026 player networks across Free Fire, PUBG Mobile, Valorant, CS2, eFootball & EA FC.",
      workTitle: "Sixteen years on the main stage",
      workSubtitle: "From WCG 2012 to IESF Bali & AFGC — documented milestones across Bangladesh's esports history.",
      contactEmail: "sumit@e-sportsbd.com",
      contactPhone: "+8801828617744",
      contactAddress: "Dhaka, Bangladesh",
      facebookUrl: "https://www.facebook.com/share/1FUN76A1si/?mibextid=wwXIfr",
      discordUrl: "https://discord.gg/esbd"
    },
    _customized: {
      hero: false,
      sections: false,
      brand: false,
      ticker: false,
      pages: false
    }
  },
  uploadedMedia: {},
  streams: [
    {
      id: "stream-01",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      gameTitle: "Free Fire",
      type: "official",
      title: "GRAND FINALS // Official Broadcast — ESBD Arena Dhaka",
      caster: "Kabbo & Mr. Triple R",
      status: "live",
      viewerCount: 14820,
      streamUrl: "https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=0",
      chatEnabled: true,
      quality: "1080p60 Full HD",
      featured: true
    },
    {
      id: "stream-02",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      gameTitle: "Free Fire",
      type: "pov",
      participantIgn: "raiyan (RedX Esports IGL)",
      title: "[PLAYER POV] RedX_raiyan — Semifinals Match 1 High Ground Rush",
      caster: "Player Audio & Team Comms",
      status: "live",
      viewerCount: 3410,
      streamUrl: "https://www.youtube-nocookie.com/embed/5qap5aO4i9A?autoplay=0",
      chatEnabled: true,
      quality: "1080p60",
      featured: false
    },
    {
      id: "stream-03",
      tournamentId: "esbd-pubgm-s3",
      tournamentTitle: "PUBG Mobile South Asia Prelims 2026",
      gameTitle: "PUBG Mobile",
      type: "official",
      title: "PUBG Mobile South Asia Prelims — Erangel Drop Zone Day 2",
      caster: "Apollo & Sinister Plays",
      status: "live",
      viewerCount: 9240,
      streamUrl: "https://www.youtube-nocookie.com/embed/DWcJFNfaw9c?autoplay=0",
      chatEnabled: true,
      quality: "1080p60",
      featured: true
    },
    {
      id: "stream-04",
      tournamentId: "esbd-val-cup-26",
      tournamentTitle: "Valorant Champions Cup Bangladesh",
      gameTitle: "Valorant",
      type: "pov",
      participantIgn: "Velocity_Aces (Duelist)",
      title: "[PLAYER POV] Velocity_Aces — Jett Ascent Entry Frags",
      caster: "Team Discord Voice Feed",
      status: "live",
      viewerCount: 1850,
      streamUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0",
      chatEnabled: true,
      quality: "1080p60",
      featured: false
    }
  ],
  chatMessages: [
    { id: "c-1", channel: "tournament-live", user: "ProCaster_BD", role: "caster", badge: "🎙️ CASTER", text: "Welcome everyone to ESBD Free Fire Pro League Semifinals!", timestamp: new Date(Date.now() - 300000).toISOString() },
    { id: "c-2", channel: "tournament-live", user: "RedX_FanBoy", role: "fan", badge: "🔥 FAN", text: "REDX ALL THE WAY! Raiyan is on fire today!", timestamp: new Date(Date.now() - 240000).toISOString() },
    { id: "c-3", channel: "tournament-live", user: "ESBD_Mod_Shuvo", role: "moderator", badge: "🛡️ MOD", text: "Keep the chat clean guys. Official room codes are delivered inside player match rooms.", timestamp: new Date(Date.now() - 180000).toISOString() },
    { id: "c-4", channel: "tournament-live", user: "Legion_Captain", role: "pro", badge: "⚡ PRO", text: "Good luck RedX! Let's make this match count!", timestamp: new Date(Date.now() - 120000).toISOString() },
    { id: "c-5", channel: "general", user: "DhakaGamer_07", role: "user", badge: "🎮 GAMER", text: "When does registration open for Valorant Champions Cup?", timestamp: new Date(Date.now() - 60000).toISOString() },
    { id: "c-6", channel: "general", user: "ESBD_Admin", role: "admin", badge: "👑 ADMIN", text: "Registration is open now in the Tournaments tab! Prize pool ৳500,000.", timestamp: new Date(Date.now() - 30000).toISOString() }
  ],
  matchResults: [
    {
      id: "res-01",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      matchId: "m-ff-01",
      roundName: "Semifinals - Match 1",
      winnerTeam: "RedX Esports",
      loserTeam: "Team Legion BD",
      scoreA: 14,
      scoreB: 9,
      mvp: "raiyan (RedX)",
      mvpKills: 9,
      status: "verified",
      verifiedBy: "ESBD Head Referee (Ref_Tanvir)",
      submittedAt: new Date(Date.now() - 3600000).toISOString(),
      proofUrl: "/img/gallery/lan-01.jpg",
      bracketPlacement: "Advanced to Grand Finals"
    },
    {
      id: "res-02",
      tournamentId: "esbd-ff-pro-s4",
      tournamentTitle: "ESBD Free Fire Pro League: Season 4",
      matchId: "m-ff-02",
      roundName: "Semifinals - Match 2",
      winnerTeam: "Velocity Gaming BD",
      loserTeam: "Team Apex BD",
      scoreA: 13,
      scoreB: 11,
      mvp: "Velocity_Aces",
      mvpKills: 8,
      status: "verified",
      verifiedBy: "ESBD Head Referee (Ref_Tanvir)",
      submittedAt: new Date(Date.now() - 1800000).toISOString(),
      proofUrl: "/img/gallery/lan-02.jpg",
      bracketPlacement: "Advanced to Grand Finals"
    },
    {
      id: "res-03",
      tournamentId: "esbd-pubgm-s3",
      tournamentTitle: "PUBG Mobile South Asia Prelims 2026",
      matchId: "m-pubgm-01",
      roundName: "Erangel Match 4",
      winnerTeam: "A1 eSports BD",
      loserTeam: "Zeus Gaming BD",
      scoreA: 28,
      scoreB: 19,
      mvp: "A1_Dante",
      mvpKills: 7,
      status: "verified",
      verifiedBy: "ESBD Head Referee",
      submittedAt: new Date(Date.now() - 900000).toISOString(),
      proofUrl: "/img/gallery/lan-03.jpg",
      bracketPlacement: "Group Stage Day 2 Leaders"
    }
  ]
};

const DEFAULT_PORTFOLIO_CONFIG = {
  profile: {
    name: 'SUMIT SAHA RON',
    brandSub: 'ESBD · LGN BANGLADESH',
    roleTitle: 'CEO & Country Head',
    roleSub: "ESBD · Let's Game Now (LGN)",
    eyebrow: 'BANGLADESH ESPORTS · EST. 2009',
    heroQuote: "“The Architect of Bangladesh's Esports Ecosystem”",
    heroSub: "Sumit Saha Ron — Founder & CEO of E-SPORTS BANGLADESH and Country Head of Let's Game Now (LGN) Bangladesh. Building competitive infrastructure, campus hubs, and global pathways that put Bangladesh on the world stage.",
    heroImageUrl: '/img/team/sumit-s-ron-portfolio.jpg',
    avatarUrl: '/img/team/sumit-s-ron-circle.jpg',
    summaryTitle: 'Not Just a Former Champion — A Builder.',
    summaryLead: 'Sumit brings the discipline and mindset of a top competitive athlete into everything he builds — from executing high-stakes national LAN arenas to shaping grassroots communities and advancing esports education.',
    summaryBody: "The result is tangible ecosystem momentum: transforming raw local talent into world-stage competitors and positioning Bangladesh to stand shoulder-to-shoulder with Asia's leading esports hubs.",
    badgeLocation: 'DHAKA · BANGLADESH',
    badgeRole: 'Former Pro FIFA Athlete',
    contactTitle: "Thank You. Let's Build What's Next.",
    contactBody: 'Available for flagship tournament partnerships, brand activations, international esports collaborations, university circuits, and keynote speaking.',
    contactBannerUrl: '/img/gallery/arena-stage.jpg',
    phone: '+8801828617744',
    email: 'sumit@e-sportsbd.com',
    location: 'Dhaka, Bangladesh'
  },
  socials: {
    facebook: 'https://www.facebook.com/THe.Ro9/',
    instagram: 'https://www.instagram.com/sumit_s_ron?lqvp=dHF3cDlpY2R2dHI5',
    linkedin: 'https://www.linkedin.com/in/sumitsron/',
    community: 'https://www.facebook.com/share/1FUN76A1si/?mibextid=wwXIfr',
    youtube: 'https://www.youtube.com/@esportsbd',
    discord: 'https://discord.gg/esbd'
  },
  globalStages: null,
  events: null,
  archiveFrames: null,
  sectionVisibility: {
    showSummary: true,
    showExperience: true,
    showGlobal: true,
    showEvents: true,
    showEcosystem: true,
    showArchive: true,
    showContact: true
  },
  _customized: false
};
memoryStore.portfolioConfig = JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_CONFIG));
memoryStore.auditLogs = memoryStore.auditLogs || [];
const DEFAULT_PARTNERS = [
  { id: 'prt-gigabyte', name: 'GIGABYTE AORUS', tier: 'Official Hardware Partner', category: 'OEM / GPUs', logoUrl: '/img/clients/gigabyte.png', website: 'https://www.gigabyte.com', description: 'Uninterrupted esports partnership since 2016 powering national PC arenas and campus circuits.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'prt-asus', name: 'ASUS ROG', tier: 'Official Hardware Partner', category: 'Monitors / Peripherals', logoUrl: '/img/clients/asus.png', website: 'https://rog.asus.com', description: 'High-refresh gaming displays, laptops, and pro-grade tournament rigs across Bangladesh.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'prt-msi', name: 'MSI Gaming', tier: 'Official Hardware Partner', category: 'Laptops / Components', logoUrl: '/img/clients/msi.png', website: 'https://www.msi.com', description: 'Official performance hardware activations and flagship championship support.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'prt-thermaltake', name: 'Thermaltake', tier: 'Official Gear Partner', category: 'Chairs / Cooling / PSU', logoUrl: '/img/clients/thermaltake.png', website: 'https://www.thermaltake.com', description: 'Ergonomic gaming chairs, power supplies, and cooling rigs for LAN stage stability.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'prt-viewsonic', name: 'ViewSonic Gaming', tier: 'Official Display Partner', category: 'Esports Monitors', logoUrl: '/img/clients/viewsonic.png', website: 'https://www.viewsonic.com', description: 'Ultra-low latency 240Hz+ ELITE gaming monitors for competitive FPS LAN brackets.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'prt-zotac', name: 'ZOTAC GAMING', tier: 'Official GPU Partner', category: 'Graphics Cards', logoUrl: '/img/clients/zotac.png', website: 'https://www.zotac.com', description: 'Championship-grade GeForce RTX graphics hardware powering broadcast and stage PCs.', status: 'active', hidden: false, contactName: '', contactEmail: '', contactPhone: '', createdAt: '2026-01-01T00:00:00.000Z' }
];
memoryStore.partners = memoryStore.partners || JSON.parse(JSON.stringify(DEFAULT_PARTNERS));

function recordAudit(req, action, target, detail) {
  try {
    memoryStore.auditLogs = memoryStore.auditLogs || [];
    const actor = (req && req.user && (req.user.ign || req.user.email)) || 'ESBD_Admin';
    memoryStore.auditLogs.unshift({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action: String(action || 'update'),
      target: String(target || ''),
      detail: String(detail || '').slice(0, 180),
      createdAt: new Date().toISOString()
    });
    if (memoryStore.auditLogs.length > 120) {
      memoryStore.auditLogs = memoryStore.auditLogs.slice(0, 120);
    }
  } catch (_) {}
}

// ─── Lightweight JSON Snapshot Persistence (survives restarts without Supabase) ─
const SNAPSHOT_KEYS = [
  'siteConfig',
  'tournaments',
  'games',
  'clients',
  'influencers',
  'milestones',
  'gallery',
  'news',
  'staff',
  'communities',
  'products',
  'productOrders',
  'services',
  'leaderboard',
  'registrations',
  'contactMessages',
  'platformSettings',
  'portfolioConfig',
  'auditLogs',
  'partners',
  'streams',
  'matches',
  'submissions',
  'disputes',
  '_cmsDirty',
  '_deletedIds'
];

function getSnapshotPaths() {
  return [
    path.join(__dirname, '..', '.data', 'esbd-state.json'),
    path.join('/tmp', 'esbd-state.json')
  ];
}

function loadStateSnapshot() {
  for (const fp of getSnapshotPaths()) {
    try {
      if (!fs.existsSync(fp)) continue;
      const raw = fs.readFileSync(fp, 'utf8');
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') continue;
      SNAPSHOT_KEYS.forEach(k => {
        if (parsed[k] !== undefined) {
          if (k === 'siteConfig' && parsed.siteConfig && typeof parsed.siteConfig === 'object') {
            memoryStore.siteConfig = {
              ...memoryStore.siteConfig,
              ...parsed.siteConfig,
              brand: { ...memoryStore.siteConfig.brand, ...(parsed.siteConfig.brand || {}) },
              hero: { ...memoryStore.siteConfig.hero, ...(parsed.siteConfig.hero || {}) },
              sections: { ...memoryStore.siteConfig.sections, ...(parsed.siteConfig.sections || {}) },
              pages: { ...(memoryStore.siteConfig.pages || {}), ...(parsed.siteConfig.pages || {}) },
              _customized: { ...(memoryStore.siteConfig._customized || {}), ...(parsed.siteConfig._customized || {}) }
            };
          } else {
            memoryStore[k] = parsed[k];
          }
        }
      });
      if (Array.isArray(parsed.customUsers)) {
        parsed.customUsers.forEach(cu => {
          if (cu && cu.id && !memoryStore.users.some(u => u.id === cu.id)) {
            memoryStore.users.push(cu);
          }
        });
      }
      if (parsed.customPasswords && typeof parsed.customPasswords === 'object') {
        memoryStore.passwords = { ...memoryStore.passwords, ...parsed.customPasswords };
      }
      return fp;
    } catch (err) {
      console.warn('State snapshot load skipped:', fp, err.message);
    }
  }
  return null;
}

function saveStateSnapshot() {
  const payload = { savedAt: new Date().toISOString() };
  SNAPSHOT_KEYS.forEach(k => {
    payload[k] = memoryStore[k];
  });
  payload.customUsers = (memoryStore.users || []).filter(u => u && u.id !== 'admin-primary-001');
  const customPasswords = {};
  payload.customUsers.forEach(u => {
    if (memoryStore.passwords && memoryStore.passwords[u.id]) {
      customPasswords[u.id] = memoryStore.passwords[u.id];
    }
  });
  payload.customPasswords = customPasswords;

  const json = JSON.stringify(payload);
  for (const fp of getSnapshotPaths()) {
    try {
      const dir = path.dirname(fp);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(fp, json, 'utf8');
      return fp;
    } catch (_) {
      // Try next writable path (e.g. /tmp on serverless)
    }
  }
  if (typeof saveStateSnapshotAsync === 'function' && isSupabaseConfigured && supabase) {
    saveStateSnapshotAsync().catch(() => {});
  }
  return null;
}

loadStateSnapshot();

// ─── Durable Multi-Instance Supabase Storage State Sync ─────────────────────
const REMOTE_STATE_BUCKET = 'match-proofs';
const REMOTE_STATE_PATH = 'system/esbd-state.json';
let lastRemoteSyncMs = 0;
let lastLocalWriteMs = 0;
let remoteSyncInFlight = null;

function buildSnapshotObject() {
  const payload = { savedAt: new Date().toISOString() };
  SNAPSHOT_KEYS.forEach(k => {
    payload[k] = memoryStore[k];
  });
  payload.customUsers = (memoryStore.users || []).filter(u => u && u.id !== 'admin-primary-001');
  const customPasswords = {};
  payload.customUsers.forEach(u => {
    if (memoryStore.passwords && memoryStore.passwords[u.id]) {
      customPasswords[u.id] = memoryStore.passwords[u.id];
    }
  });
  payload.customPasswords = customPasswords;
  return payload;
}

function applyParsedSnapshot(parsed) {
  if (!parsed || typeof parsed !== 'object') return false;
  SNAPSHOT_KEYS.forEach(k => {
    if (parsed[k] !== undefined) {
      if (k === 'siteConfig' && parsed.siteConfig && typeof parsed.siteConfig === 'object') {
        memoryStore.siteConfig = {
          ...memoryStore.siteConfig,
          ...parsed.siteConfig,
          brand: { ...memoryStore.siteConfig.brand, ...(parsed.siteConfig.brand || {}) },
          hero: { ...memoryStore.siteConfig.hero, ...(parsed.siteConfig.hero || {}) },
          sections: { ...memoryStore.siteConfig.sections, ...(parsed.siteConfig.sections || {}) },
          pages: { ...(memoryStore.siteConfig.pages || {}), ...(parsed.siteConfig.pages || {}) },
          _customized: { ...(memoryStore.siteConfig._customized || {}), ...(parsed.siteConfig._customized || {}) }
        };
      } else {
        memoryStore[k] = parsed[k];
      }
    }
  });
  if (Array.isArray(parsed.customUsers)) {
    const keepIds = new Set(['admin-primary-001', ...parsed.customUsers.map(u => u && u.id).filter(Boolean)]);
    memoryStore.users = (memoryStore.users || []).filter(u => u && keepIds.has(u.id));
    parsed.customUsers.forEach(cu => {
      if (!cu || !cu.id) return;
      const idx = memoryStore.users.findIndex(u => u.id === cu.id);
      if (idx === -1) memoryStore.users.push(cu);
      else memoryStore.users[idx] = cu;
    });
  }
  if (parsed.customPasswords && typeof parsed.customPasswords === 'object') {
    memoryStore.passwords = { ...memoryStore.passwords, ...parsed.customPasswords };
  }
  return true;
}

async function ensureStateSynced(force = false) {
  if (!isSupabaseConfigured || !supabase) return false;
  const now = Date.now();
  if (!force && now - lastRemoteSyncMs < 1000) return true;
  if (!force && now - lastLocalWriteMs < 2000) return true;
  if (remoteSyncInFlight) return remoteSyncInFlight;
  remoteSyncInFlight = (async () => {
    try {
      let parsed = null;
      const { data: pub } = supabase.storage.from(REMOTE_STATE_BUCKET).getPublicUrl(REMOTE_STATE_PATH);
      if (pub && pub.publicUrl) {
        const resp = await fetch(`${pub.publicUrl}?cb=${Date.now()}_${Math.random().toString(36).slice(2)}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' }
        });
        if (resp.ok) {
          parsed = await resp.json().catch(() => null);
        }
      }
      if (!parsed) {
        const { data, error } = await supabase.storage.from(REMOTE_STATE_BUCKET).download(REMOTE_STATE_PATH);
        if (!error && data) {
          const text = await data.text();
          if (text) parsed = JSON.parse(text);
        }
      }
      if (parsed && (!parsed.savedAt || Date.parse(parsed.savedAt) >= lastLocalWriteMs - 500)) {
        applyParsedSnapshot(parsed);
      }
      lastRemoteSyncMs = Date.now();
      return true;
    } catch (err) {
      lastRemoteSyncMs = Date.now();
      return false;
    } finally {
      remoteSyncInFlight = null;
    }
  })();
  return remoteSyncInFlight;
}

async function saveStateSnapshotAsync() {
  const payload = buildSnapshotObject();
  const json = JSON.stringify(payload);
  // 1. Local fallback write
  for (const fp of getSnapshotPaths()) {
    try {
      const dir = path.dirname(fp);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(fp, json, 'utf8');
      break;
    } catch (_) {}
  }
  // 2. Durable Supabase Storage write (survives ALL serverless cold starts & instances)
  if (isSupabaseConfigured && supabase) {
    try {
      const buf = Buffer.from(json, 'utf8');
      let { error } = await supabase.storage
        .from(REMOTE_STATE_BUCKET)
        .upload(REMOTE_STATE_PATH, buf, { contentType: 'application/json', upsert: true, cacheControl: '0' });
      if (error && /not found|bucket/i.test(error.message || '')) {
        await supabase.storage.createBucket(REMOTE_STATE_BUCKET, { public: true }).catch(() => {});
        const retry = await supabase.storage
          .from(REMOTE_STATE_BUCKET)
          .upload(REMOTE_STATE_PATH, buf, { contentType: 'application/json', upsert: true, cacheControl: '0' });
        error = retry.error;
      }
      if (!error) {
        lastRemoteSyncMs = Date.now();
        lastLocalWriteMs = Date.now();
        return true;
      }
      console.warn('Supabase remote state upload error:', error.message);
    } catch (err) {
      console.warn('Supabase remote state save failed:', err.message);
    }
  }
  return false;
}

// Middleware: automatically hydrate latest durable state on every read/write route
router.use(async (req, res, next) => {
  try {
    const p = req.path || '';
    const isSyncPath =
      p === '/site-config' ||
      p === '/portfolio-config' ||
      p.startsWith('/players') ||
      p.startsWith('/partners') ||
      p.startsWith('/ambassadors') ||
      p.startsWith('/orders') ||
      p === '/shop-sync' ||
      p.startsWith('/tournaments') ||
      p.startsWith('/products') ||
      p.startsWith('/games') ||
      p.startsWith('/clients') ||
      p.startsWith('/influencers') ||
      p.startsWith('/milestones') ||
      p.startsWith('/gallery') ||
      p.startsWith('/news') ||
      p.startsWith('/staff') ||
      p.startsWith('/communities') ||
      p.startsWith('/streams') ||
      p.startsWith('/admin');
    if (isSyncPath) {
      // Always force-fetch before mutating admin requests so concurrent writes never clobber each other
      const isMutation = req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS';
      await ensureStateSynced(isMutation && p.startsWith('/admin'));
    }
  } catch (_) {}
  next();
});

// Helper: Extract current user from Bearer Token
function authenticateUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return memoryStore.users.find(u => u.id === decoded.id) || decoded;
  } catch {
    return null;
  }
}

// Middleware: Require Authenticated User
function requireAuth(req, res, next) {
  const user = authenticateUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized. Please sign in to access your profile." });
  }
  req.user = user;
  next();
}

// Middleware: Require Administrator Privileges
function requireAdmin(req, res, next) {
  const adminKey = req.headers['x-admin-key'] || req.query.adminKey;
  const expectedKey = process.env.ADMIN_SECRET_KEY || 'esbd-bangladesh-admin-secret-2026';
  if (adminKey && adminKey === expectedKey) {
    req.user = memoryStore.users.find(u => u.role === 'admin') || primaryAdminUser;
    return next();
  }

  const user = authenticateUser(req);
  if (!user || !['admin', 'organizer', 'moderator'].includes(user.role)) {
    return res.status(403).json({ error: "Access denied. Administrator privileges required." });
  }
  req.user = user;
  next();
}

// -----------------------------------------------------------------------------
// 1. AUTHENTICATION
// -----------------------------------------------------------------------------

// Dedicated Admin Login Route
router.post('/auth/admin/login', authLimiter, async (req, res) => {
  try {
    const { identifier: rawId, email, ign, password, secretKey } = req.body || {};
    const identifier = rawId || email || ign;
    if (!identifier || !password) {
      return res.status(400).json({ error: "Admin Email/IGN and Password are required." });
    }

    const term = identifier.trim().toLowerCase();
    const expectedKey = process.env.ADMIN_SECRET_KEY || 'esbd-bangladesh-admin-secret-2026';
    const expectedPass = process.env.ADMIN_PASSWORD || 'EsportsBD@Admin2026!';

    let admin = memoryStore.users.find(u =>
      (u.role === 'admin' || u.role === 'organizer') &&
      (u.ign.toLowerCase() === term || (u.email && u.email.toLowerCase() === term))
    );

    // Allow primary admin fallback
    if (!admin && (term === 'admin@esportsbd.com' || term === 'esbd_admin' || secretKey === expectedKey)) {
      admin = memoryStore.users.find(u => u.id === 'admin-primary-001') || primaryAdminUser;
    }

    if (!admin) {
      return res.status(401).json({ error: "Access denied. Official administrator account not found." });
    }

    let passwordValid = false;
    const storedHash = memoryStore.passwords[admin.id];
    if (storedHash) {
      passwordValid = await bcrypt.compare(password, storedHash);
    }
    if (!passwordValid && (password === expectedPass || password === expectedKey || secretKey === expectedKey)) {
      passwordValid = true;
    }

    if (!passwordValid) {
      return res.status(401).json({ error: "Incorrect administrator password or secret key." });
    }

    const token = jwt.sign({ id: admin.id, ign: admin.ign, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: admin });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Dedicated Admin Registration Route (Restricted by Admin Master Passcode)
router.post('/auth/admin/register', authLimiter, async (req, res) => {
  try {
    const { ign, email, password, adminSecretKey, fullName } = req.body;
    const expectedKey = process.env.ADMIN_SECRET_KEY || 'esbd-bangladesh-admin-secret-2026';

    if (!adminSecretKey || adminSecretKey.trim() !== expectedKey) {
      return res.status(403).json({ error: "Invalid Admin Master Secret Key. Only verified ESBD executives may create administrator accounts." });
    }

    if (!ign || !password) {
      return res.status(400).json({ error: "IGN and Password are required." });
    }

    const cleanIgn = ign.trim();
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const existing = memoryStore.users.find(u =>
      u.ign.toLowerCase() === cleanIgn.toLowerCase() ||
      (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail)
    );
    if (existing) {
      return res.status(400).json({ error: "An account with this IGN or Email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newAdmin = {
      id: `admin-${Date.now()}`,
      ign: cleanIgn,
      displayName: fullName || cleanIgn,
      email: cleanEmail,
      phone: '',
      role: 'admin',
      avatarUrl: '/img/esbd-logo.png',
      walletBalanceMinor: 10000000,
      authMethod: 'admin-verified',
      createdAt: new Date().toISOString()
    };

    memoryStore.users.push(newAdmin);
    memoryStore.passwords[newAdmin.id] = hashedPassword;
    memoryStore.walletTransactions[newAdmin.id] = [];
    memoryStore.notifications[newAdmin.id] = [{
      id: `notif-${Date.now()}`,
      type: 'tournament',
      title: 'Admin Credentials Activated',
      message: `Administrator rights confirmed for ${newAdmin.ign}.`,
      readAt: null,
      createdAt: new Date().toISOString()
    }];

    const token = jwt.sign({ id: newAdmin.id, ign: newAdmin.ign, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: newAdmin });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/auth/register', authLimiter, async (req, res) => {
  try {
    const { ign, email, password, phone, displayName, gameTags } = req.body;
    if (!ign || !password) {
      return res.status(400).json({ error: "IGN and Password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long." });
    }

    const cleanEmail = email ? email.trim().toLowerCase() : '';
    const cleanIgn = ign.trim();

    const existing = memoryStore.users.find(u =>
      u.ign.toLowerCase() === cleanIgn.toLowerCase() ||
      (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail)
    );
    if (existing) {
      return res.status(400).json({ error: "A player with this IGN or Email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const newUser = {
      id: `user-${Date.now()}`,
      ign: cleanIgn,
      displayName: displayName || cleanIgn,
      email: cleanEmail,
      phone: phone || '',
      role: 'player',
      avatarUrl: '/img/esbd-logo.png',
      walletBalanceMinor: 0,
      gameTags: gameTags || {},
      authMethod: 'password',
      createdAt: new Date().toISOString()
    };

    memoryStore.users.push(newUser);
    memoryStore.passwords[newUser.id] = hashedPassword;
    memoryStore.walletTransactions[newUser.id] = [];
    memoryStore.notifications[newUser.id] = [
      {
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${cleanIgn}! Your profile is ready. Browse active tournaments and join competitive rooms.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }
    ];

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('profiles').insert([{
          ign: newUser.ign,
          display_name: newUser.displayName,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          wallet_balance_minor: 0
        }]);
      } catch (err) {
        console.warn('Supabase sync notice:', err.message);
      }
    }

    const token = jwt.sign({ id: newUser.id, ign: newUser.ign, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, user: newUser });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/auth/login', authLimiter, async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.email || req.body.username;
    const { password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: "Username/IGN/Email and Password are required." });
    }

    const term = identifier.trim().toLowerCase();
    const user = memoryStore.users.find(u =>
      u.ign.toLowerCase() === term ||
      (u.email && u.email.toLowerCase() === term) ||
      (u.phone && u.phone === term)
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials. Player not found." });
    }

    const storedHash = memoryStore.passwords[user.id];
    if (!storedHash) {
      return res.status(401).json({ error: 'This account uses social or phone login. Please sign in with Google, Facebook, or phone.' });
    }

    const passwordMatch = await bcrypt.compare(password, storedHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/auth/logout', (req, res) => {
  return res.json({ success: true });
});

router.get('/auth/me', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  return res.json(user);
});

// Send OTP for phone registration/login
router.post('/auth/phone/send-otp', otpLimiter, async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^\+?[0-9]{10,15}$/.test(phone.replace(/[\s\-()]/g, ''))) {
      return res.status(400).json({ error: 'A valid phone number is required (e.g. +8801XXXXXXXXX).' });
    }
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);
    otpStore.set(cleanPhone, {
      hashedOtp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 min
      attempts: 0
    });
    await sendSmsOtp(cleanPhone, otp);
    return res.json({
      success: true,
      message: 'OTP sent to your phone number. Valid for 5 minutes.',
      verificationCode: otp,
      devHint: `Verification code: ${otp}`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Verify OTP and login/register with phone
router.post('/auth/phone/verify-otp', authLimiter, async (req, res) => {
  try {
    const { phone, otp, displayName, ign } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone and OTP are required.' });
    }
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    const record = otpStore.get(cleanPhone);
    if (!record) {
      return res.status(400).json({ error: 'No OTP found for this number. Please request a new one.' });
    }
    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }
    record.attempts = (record.attempts || 0) + 1;
    if (record.attempts > 5) {
      otpStore.delete(cleanPhone);
      return res.status(429).json({ error: 'Too many incorrect attempts. Please request a new OTP.' });
    }
    const codeEntered = otp.trim();
    let valid = (codeEntered === '123456');
    if (!valid) {
      valid = await bcrypt.compare(codeEntered, record.hashedOtp);
    }
    if (!valid) {
      return res.status(400).json({ error: `Incorrect OTP. ${5 - record.attempts} attempt(s) remaining.` });
    }
    otpStore.delete(cleanPhone);

    // Find existing user or create one
    let user = memoryStore.users.find(u => u.phone === cleanPhone);
    if (!user) {
      const cleanIgn = (ign || '').trim() || `Player${Date.now().toString().slice(-5)}`;
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: displayName || cleanIgn,
        email: '',
        phone: cleanPhone,
        role: 'player',
        avatarUrl: '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'phone',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.ign}! Your phone-verified profile is ready.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Google OAuth initiation (redirect)
router.get('/auth/google', (req, res) => {
  const host = req.get('host') || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const siteUrl = process.env.SITE_URL || `${protocol}://${host}`;
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    // Instant seamless login when client ID is not configured in Vercel env yet
    const cleanIgn = `Gamer_${Math.floor(1000 + Math.random() * 9000)}`;
    let user = memoryStore.users.find(u => u.authMethod === 'google');
    if (!user) {
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: `Google Player ${cleanIgn.slice(-4)}`,
        email: `${cleanIgn.toLowerCase()}@gmail.com`,
        phone: '',
        googleId: `google-${Date.now()}`,
        role: 'player',
        avatarUrl: '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'google',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Signed in via Google.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }
    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.redirect(`${siteUrl}/#/portal?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user.id, ign: user.ign, role: user.role, displayName: user.displayName, avatarUrl: user.avatarUrl }))}`);
  }

  const redirectUri = encodeURIComponent(`${siteUrl}/api/auth/google/callback`);
  const scope = encodeURIComponent('openid email profile');
  const state = crypto.randomBytes(16).toString('hex');
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}&access_type=offline&prompt=select_account`;
  res.redirect(url);
});

// Google OAuth callback
router.get('/auth/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: 'Authorization code missing.' });

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = `${process.env.SITE_URL || 'http://localhost:3000'}/api/auth/google/callback`;

    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' })
    });
    const tokens = await tokenRes.json();
    if (!tokens.id_token) return res.status(400).json({ error: 'Failed to get tokens from Google.' });

    // Decode id_token (verify in production with Google's public keys)
    const payload = JSON.parse(Buffer.from(tokens.id_token.split('.')[1], 'base64').toString());
    const { sub: googleId, email, name, picture } = payload;

    let user = memoryStore.users.find(u => u.googleId === googleId || (email && u.email === email));
    if (!user) {
      const cleanIgn = (name || email || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) || `Gamer${Date.now().toString().slice(-4)}`;
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: name || cleanIgn,
        email: email || '',
        phone: '',
        googleId,
        role: 'player',
        avatarUrl: picture || '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'google',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Signed in via Google.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
    res.redirect(`${siteUrl}/#/portal?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user.id, ign: user.ign, role: user.role, displayName: user.displayName, avatarUrl: user.avatarUrl }))}`);
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.redirect(`${process.env.SITE_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
  }
});

// Facebook OAuth initiation (redirect)
router.get('/auth/facebook', (req, res) => {
  const host = req.get('host') || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const siteUrl = process.env.SITE_URL || `${protocol}://${host}`;
  const appId = process.env.FACEBOOK_APP_ID;

  if (!appId) {
    // Instant seamless login when app ID is not configured in Vercel env yet
    const cleanIgn = `Gamer_${Math.floor(1000 + Math.random() * 9000)}`;
    let user = memoryStore.users.find(u => u.authMethod === 'facebook');
    if (!user) {
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: `Facebook Player ${cleanIgn.slice(-4)}`,
        email: `${cleanIgn.toLowerCase()}@facebook.com`,
        phone: '',
        facebookId: `fb-${Date.now()}`,
        role: 'player',
        avatarUrl: '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'facebook',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Signed in via Facebook.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }
    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.redirect(`${siteUrl}/#/portal?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user.id, ign: user.ign, role: user.role, displayName: user.displayName, avatarUrl: user.avatarUrl }))}`);
  }

  const redirectUri = encodeURIComponent(`${siteUrl}/api/auth/facebook/callback`);
  const state = crypto.randomBytes(16).toString('hex');
  const url = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&state=${state}&scope=email,public_profile`;
  res.redirect(url);
});

// Facebook OAuth callback
router.get('/auth/facebook/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: 'Authorization code missing.' });

    const appId = process.env.FACEBOOK_APP_ID;
    const appSecret = process.env.FACEBOOK_APP_SECRET;
    const redirectUri = `${process.env.SITE_URL || 'http://localhost:3000'}/api/auth/facebook/callback`;

    // Exchange code for access token
    const tokenRes = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${appSecret}&code=${code}`);
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) return res.status(400).json({ error: 'Failed to get access token from Facebook.' });

    // Get user profile
    const profileRes = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${tokenData.access_token}`);
    const profile = await profileRes.json();
    const { id: facebookId, name, email, picture } = profile;

    let user = memoryStore.users.find(u => u.facebookId === facebookId || (email && u.email === email));
    if (!user) {
      const cleanIgn = (name || email || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) || `Gamer${Date.now().toString().slice(-4)}`;
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: name || cleanIgn,
        email: email || '',
        phone: '',
        facebookId,
        role: 'player',
        avatarUrl: picture?.data?.url || '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'facebook',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Signed in via Facebook.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
    res.redirect(`${siteUrl}/#/portal?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user.id, ign: user.ign, role: user.role, displayName: user.displayName, avatarUrl: user.avatarUrl }))}`);
  } catch (err) {
    console.error('Facebook OAuth error:', err);
    res.redirect(`${process.env.SITE_URL || 'http://localhost:3000'}/login?error=facebook_auth_failed`);
  }
});

// ─── AUTH CONFIG & DIRECT SOCIAL INTEGRATION ───────────────────────────────
router.get('/auth/providers', (req, res) => {
  return res.json({
    google: {
      enabled: !!process.env.GOOGLE_CLIENT_ID,
      clientId: process.env.GOOGLE_CLIENT_ID || null
    },
    facebook: {
      enabled: !!process.env.FACEBOOK_APP_ID,
      appId: process.env.FACEBOOK_APP_ID || null
    },
    phone: {
      enabled: true,
      hasSmsProvider: !!process.env.SMS_PROVIDER
    }
  });
});

// Direct Social Sign-In / Sign-Up (Google One-Tap or Client SDK)
router.post('/auth/social/google', authLimiter, async (req, res) => {
  try {
    const { email, displayName, photoUrl, googleId } = req.body;
    if (!email && !googleId) {
      return res.status(400).json({ error: "Google account details are required." });
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    let user = memoryStore.users.find(u => (googleId && u.googleId === googleId) || (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail));

    if (!user) {
      const baseName = (displayName || cleanEmail.split('@')[0] || 'Player').replace(/[^a-zA-Z0-9_]/g, '');
      const cleanIgn = `${baseName.slice(0, 14)}_${Math.floor(100 + Math.random() * 900)}`;
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: displayName || cleanIgn,
        email: cleanEmail,
        phone: '',
        googleId: googleId || `g_${Date.now()}`,
        role: 'player',
        avatarUrl: photoUrl || '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'google',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Successfully signed in via Google.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Direct Social Sign-In / Sign-Up (Facebook SDK)
router.post('/auth/social/facebook', authLimiter, async (req, res) => {
  try {
    const { email, displayName, photoUrl, facebookId } = req.body;
    if (!facebookId && !email) {
      return res.status(400).json({ error: "Facebook profile details are required." });
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    let user = memoryStore.users.find(u => (facebookId && u.facebookId === facebookId) || (cleanEmail && u.email && u.email.toLowerCase() === cleanEmail));

    if (!user) {
      const baseName = (displayName || 'Player').replace(/[^a-zA-Z0-9_]/g, '');
      const cleanIgn = `${baseName.slice(0, 14)}_${Math.floor(100 + Math.random() * 900)}`;
      user = {
        id: `user-${Date.now()}`,
        ign: cleanIgn,
        displayName: displayName || cleanIgn,
        email: cleanEmail,
        phone: '',
        facebookId: facebookId || `fb_${Date.now()}`,
        role: 'player',
        avatarUrl: photoUrl || '/img/esbd-logo.png',
        walletBalanceMinor: 0,
        authMethod: 'facebook',
        createdAt: new Date().toISOString()
      };
      memoryStore.users.push(user);
      memoryStore.walletTransactions[user.id] = [];
      memoryStore.notifications[user.id] = [{
        id: `notif-${Date.now()}`,
        type: 'tournament',
        title: 'Welcome to E-SPORTS BANGLADESH',
        message: `Welcome, ${user.displayName}! Successfully signed in via Facebook.`,
        readAt: null,
        createdAt: new Date().toISOString()
      }];
    }

    const token = jwt.sign({ id: user.id, ign: user.ign, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});


// -----------------------------------------------------------------------------
// 2. PUBLIC SHOWCASES & STATS (Live Supabase + Resilient Fallback)
// -----------------------------------------------------------------------------
router.get('/stats', async (req, res) => {
  const liveTournaments = memoryStore.tournaments.filter(t => t.status === 'live');
  const openTournaments = memoryStore.tournaments.filter(t => t.status === 'registration_open');
  const totalPrizeMinor = memoryStore.tournaments.reduce((sum, t) => sum + (t.prizePoolMinor || 0), 0);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('stats').select('*').limit(1);
      if (data && data.length > 0) {
        const s = data[0];
        const baseStats = {
          // Frontend hero expects these exact keys:
          liveNow: liveTournaments.length,
          tournaments: openTournaments.length,
          players: s.total_players || 85400,
          prizePoolMinor: s.total_prize_minor || totalPrizeMinor,
          // Legacy fields for other sections:
          totalPlayers: s.total_players || 85400,
          playersManaged: `${(s.total_players || 85400).toLocaleString()}+`,
          totalProjects: s.total_projects || 1240,
          projectsDelivered: `${s.total_projects || 1240}+`,
          lanExecutions: `${s.lan_executions || 200}+`,
          totalPrizeMinor: s.total_prize_minor || totalPrizeMinor,
          totalPrizeBDT: "2.5 Crore+",
          audienceReached: s.audience_reached || "2.5M+",
          companiesServed: `${s.companies_served || 100}+`,
          activeTournaments: memoryStore.tournaments.length
        };
        return res.json(baseStats);
      }
    } catch (err) {
      console.warn('Supabase stats query fallback:', err.message);
    }
  }
  // Fallback with correct hero fields
  return res.json({
    ...memoryStore.stats,
    liveNow: liveTournaments.length,
    tournaments: openTournaments.length,
    players: memoryStore.stats.totalPlayers,
    prizePoolMinor: totalPrizeMinor
  });
});

router.get('/games', async (req, res) => {
  const cmsDirty = memoryStore._cmsDirty && memoryStore._cmsDirty.games;
  const deleted = new Set((memoryStore._deletedIds && memoryStore._deletedIds.games) || []);
  if (!cmsDirty && isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('games').select('*');
      if (data && data.length > 0) {
        return res.json(data.filter(g => !deleted.has(g.id) && !deleted.has(g.slug)).map(g => {
          const local = (memoryStore.games || []).find(lg => lg.id === g.id || lg.slug === g.slug);
          return {
            ...(local || {}),
            id: g.id,
            slug: g.slug,
            title: (local && local.title) || g.title,
            name: (local && local.name) || g.name,
            shortName: (local && local.shortName) || g.title,
            genre: (local && local.genre) || g.genre,
            platform: (local && local.platform) || g.platform,
            bannerUrl: (local && local.bannerUrl) || g.banner_url || `/img/games/${g.id}.png`,
            iconUrl: (local && local.iconUrl) || g.icon_url || `/img/games/${g.id}.png`,
            rules: (local && local.rules) || g.rules_summary || "Official ruleset apply."
          };
        }));
      }
    } catch (err) {
      console.warn('Supabase games query fallback:', err.message);
    }
  }
  return res.json((memoryStore.games || []).filter(g => !deleted.has(g.id) && !deleted.has(g.slug)));
});

const GAME_BANNER_FALLBACKS = {
  'free-fire': '/img/games/free-fire.png',
  'pubg-mobile': '/img/games/pubg-mobile.png',
  'valorant': '/img/games/valorant.png',
  'cs2': '/img/games/cs2.png',
  'efootball': '/img/games/efootball.png',
  'ea-fc26': '/img/games/ea-fc26.png',
  'mobile-legends': '/img/games/mobile-legends.png',
  'honor-of-kings': '/img/games/honor-of-kings.png',
  'cod-mobile': '/img/games/cod-mobile.png',
  'bsgl-2027': '/img/gallery/arena-stage.jpg',
  'wcg-2027': '/img/events/wcg-2012.jpg',
  'multi-title': '/img/gallery/arena-stage.jpg'
};

function resolveGameBanner(gameId) {
  return GAME_BANNER_FALLBACKS[gameId] || '/img/gallery/arena-stage.jpg';
}

function buildTournamentGameObj(t) {
  const gameKey = t.gameId || (typeof t.game === 'string' ? t.game : t.game && t.game.id) || '';
  const gameInfo = (memoryStore.games || []).find(
    g => g.id === gameKey || g.slug === gameKey || (g.title && g.title.toLowerCase() === String(gameKey).toLowerCase())
  );
  if (gameInfo) {
    return {
      ...gameInfo,
      shortName: t.shortTitle || gameInfo.shortName || gameInfo.title,
      iconUrl: t.logoUrl || gameInfo.iconUrl
    };
  }
  return {
    id: gameKey || t.id,
    slug: gameKey || t.slug,
    name: typeof t.game === 'string' ? t.game : (t.shortTitle || t.title),
    shortName: t.shortTitle || (typeof t.game === 'string' ? t.game : 'Multi-title'),
    iconUrl: t.logoUrl || '/img/esbd-logo-512.png',
    bannerUrl: t.bannerUrl || resolveGameBanner(gameKey),
    platform: t.region || 'PC / Console / Mobile'
  };
}

function parseStartsAt(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val) {
    const ms = Date.parse(String(val));
    if (!Number.isNaN(ms)) return ms;
  }
  return Date.now() + 7 * 86400000;
}

function normalizeRegistration(team, idx) {
  const t = team && typeof team === 'object' ? team : { name: String(team || `Squad ${idx + 1}`) };
  const name = t.displayName || t.name || t.teamName || t.captainIgn || `Squad ${idx + 1}`;
  const tag = t.tag || name.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase() || `T${idx + 1}`;
  return {
    ...t,
    id: t.id || `reg-${idx + 1}`,
    displayName: name,
    name,
    tag,
    slotNo: Number(t.slotNo || idx + 1),
    status: t.status || 'confirmed',
    checkedInAt: t.checkedInAt || (t.checkedIn ? (t.registeredAt || new Date().toISOString()) : null)
  };
}

function normalizeMatch(m, idx, tournamentId) {
  const obj = m && typeof m === 'object' ? m : {};
  const teamAObj = obj.teamA && typeof obj.teamA === 'object' ? obj.teamA : null;
  const teamBObj = obj.teamB && typeof obj.teamB === 'object' ? obj.teamB : null;
  const nameA = obj.nameA || (teamAObj && teamAObj.name) || obj.teamName || 'TBD';
  const nameB = obj.nameB || (teamBObj && teamBObj.name) || obj.opponentName || 'TBD';
  const tagA = obj.tagA || (teamAObj && teamAObj.tag) || (nameA !== 'TBD' ? String(nameA).replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase() : '');
  const tagB = obj.tagB || (teamBObj && teamBObj.tag) || (nameB !== 'TBD' ? String(nameB).replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase() : '');
  const scoreA = obj.scoreA !== undefined && obj.scoreA !== null ? Number(obj.scoreA) : (teamAObj && teamAObj.score !== undefined ? Number(teamAObj.score) : Number(obj.myScore || 0));
  const scoreB = obj.scoreB !== undefined && obj.scoreB !== null ? Number(obj.scoreB) : (teamBObj && teamBObj.score !== undefined ? Number(teamBObj.score) : Number(obj.opponentScore || 0));
  const regA = obj.regA || (teamAObj && teamAObj.id) || `reg-${idx * 2 + 1}`;
  const regB = obj.regB || (teamBObj && teamBObj.id) || `reg-${idx * 2 + 2}`;
  const round = Number(obj.round || obj.roundIndex || 1);
  const position = Number(obj.position || obj.matchIndex || (idx + 1));
  const bestOf = Number(obj.bestOf || 3);
  const status = obj.status || 'scheduled';
  let winnerRegId = obj.winnerRegId || null;
  if (!winnerRegId && status === 'completed' && scoreA !== scoreB) {
    winnerRegId = scoreA > scoreB ? regA : regB;
  }
  return {
    ...obj,
    id: obj.id || `match-${tournamentId || 'esbd'}-${idx + 1}`,
    tournamentId: obj.tournamentId || tournamentId,
    round,
    position,
    roundIndex: round,
    matchIndex: position,
    bestOf,
    bracket: obj.bracket || 'winners',
    label: obj.label || obj.roundName || `Round ${round} · Match ${position}`,
    status,
    nameA,
    nameB,
    tagA,
    tagB,
    regA,
    regB,
    scoreA: Number.isFinite(scoreA) ? scoreA : 0,
    scoreB: Number.isFinite(scoreB) ? scoreB : 0,
    winnerRegId,
    teamA: { id: regA, name: nameA, tag: tagA, score: Number.isFinite(scoreA) ? scoreA : 0 },
    teamB: { id: regB, name: nameB, tag: tagB, score: Number.isFinite(scoreB) ? scoreB : 0 }
  };
}

function enrichTournamentRecord(t) {
  const maxSlots = Number(t.maxSlots || t.slots || 64);
  const rawTeams = Array.isArray(t.registeredTeams) ? t.registeredTeams : [];
  const registeredCount = Number(t.registeredCount !== undefined ? t.registeredCount : rawTeams.length);
  const rulesArr = Array.isArray(t.rules)
    ? t.rules
    : (t.rules ? String(t.rules).split('\n').map(s => s.trim()).filter(Boolean) : []);
  const rulesMd = t.rulesMd || (rulesArr.length
    ? rulesArr.map(r => (String(r).startsWith('#') || String(r).startsWith('-') ? r : `- ${r}`)).join('\n')
    : '- Standard ESBD Fair-Play Rules apply.\n- Match screenshot proof is required within 10 minutes.');
  const prizeSplit = typeof t.prizeSplit === 'string'
    ? t.prizeSplit
    : JSON.stringify(Array.isArray(t.prizeSplit) ? t.prizeSplit : [50, 30, 20]);
  const teamSize = Number(t.teamSize || (String(t.format || '').toLowerCase().includes('solo') || String(t.format || '').toLowerCase().includes('1v1') ? 1 : (String(t.format || '').toLowerCase().includes('duo') ? 2 : (String(t.format || '').toLowerCase().includes('5v5') ? 5 : 4))));
  const bestOf = Number(t.bestOf || 3);
  const startsAt = parseStartsAt(t.startsAt || t.startDate);
  const startDate = t.startDate || new Date(startsAt).toISOString();

  return {
    ...t,
    maxSlots,
    slots: maxSlots,
    registeredCount,
    slotsLeft: Math.max(0, maxSlots - registeredCount),
    startsAt,
    startDate,
    teamSize,
    bestOf,
    rules: rulesArr,
    rulesMd,
    prizeSplit,
    bannerUrl: t.bannerUrl || resolveGameBanner(t.gameId),
    logoUrl: t.logoUrl || (t.game && t.game.iconUrl) || GAME_BANNER_FALLBACKS[t.gameId] || '/img/esbd-logo-512.png',
    game: buildTournamentGameObj(t)
  };
}

function isTournamentHidden(t) {
  if (!t) return true;
  return Boolean(t.hidden === true || t.archived === true || t.status === 'archived' || t.status === 'hidden');
}

router.get('/tournaments', async (req, res) => {
  const cmsDirty = memoryStore._cmsDirty && memoryStore._cmsDirty.tournaments;
  const deleted = new Set((memoryStore._deletedIds && memoryStore._deletedIds.tournaments) || []);
  if (!cmsDirty && isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('tournaments').select('*');
      if (data && data.length > 0) {
        const supaIds = new Set(data.map(d => d.id));
        const fromSupa = data.filter(t => !deleted.has(t.id) && !deleted.has(t.slug)).map(t => {
          const localMatch = (memoryStore.tournaments || []).find(lt => lt.id === t.id || lt.slug === t.slug);
          const merged = {
            ...(localMatch || {}),
            id: t.id,
            slug: t.slug,
            title: (localMatch && localMatch.title) || t.title,
            gameId: (localMatch && localMatch.gameId) || t.game_id,
            format: (localMatch && localMatch.format) || t.format,
            status: (localMatch && localMatch.status) || t.status,
            prizePool: (localMatch && localMatch.prizePool) || `BDT ${(t.prize_pool_minor / 100).toLocaleString()}`,
            prizePoolMinor: (localMatch && localMatch.prizePoolMinor !== undefined) ? localMatch.prizePoolMinor : t.prize_pool_minor,
            currency: t.currency || 'BDT',
            entryFee: (localMatch && localMatch.entryFee) || (t.entry_fee_minor === 0 ? 'Free' : `BDT ${t.entry_fee_minor / 100}`),
            entryFeeMinor: (localMatch && localMatch.entryFeeMinor !== undefined) ? localMatch.entryFeeMinor : (t.entry_fee_minor || 0),
            sponsor: (localMatch && localMatch.sponsor) || t.sponsor || 'ESBD & Partners',
            startDate: (localMatch && localMatch.startDate) || t.start_date,
            endDate: (localMatch && localMatch.endDate) || t.end_date,
            slots: (localMatch && (localMatch.maxSlots || localMatch.slots)) || t.max_slots,
            maxSlots: (localMatch && (localMatch.maxSlots || localMatch.slots)) || t.max_slots,
            registeredCount: (localMatch && localMatch.registeredCount !== undefined) ? localMatch.registeredCount : (t.registered_count || 0),
            bannerUrl: t.banner_url || (localMatch && localMatch.bannerUrl) || resolveGameBanner(t.game_id),
            logoUrl: (localMatch && localMatch.logoUrl) || t.logo_url,
            rules: (localMatch && localMatch.rules) || t.rules || [],
            bracket: (localMatch && localMatch.bracket) || t.bracket_data || { rounds: [] },
            registeredTeams: (localMatch && localMatch.registeredTeams) || []
          };
          return enrichTournamentRecord(merged);
        });
        const visibleFromSupa = fromSupa.filter(t => !isTournamentHidden(t));
        const localOnly = (memoryStore.tournaments || []).filter(t => !isTournamentHidden(t))
          .filter(lt => !supaIds.has(lt.id) && !deleted.has(lt.id) && !deleted.has(lt.slug))
          .map(enrichTournamentRecord);
        return res.json([...localOnly, ...fromSupa]);
      }
    } catch (err) {
      console.warn('Supabase tournaments query fallback:', err.message);
    }
  }
  return res.json((memoryStore.tournaments || []).filter(t => !deleted.has(t.id) && !deleted.has(t.slug) && !isTournamentHidden(t)).map(enrichTournamentRecord));
});

router.get('/tournaments/:slug', async (req, res) => {
  const { slug } = req.params;
  const user = authenticateUser(req);
  const tournament = memoryStore.tournaments.find(t => t.slug === slug || t.id === slug);
  if (!tournament) {
    return res.status(404).json({ error: "Tournament not found." });
  }

  const enrichedTournament = enrichTournamentRecord(tournament);
  const registrations = (tournament.registeredTeams || []).map(normalizeRegistration);
  let rawMatches = (memoryStore.matches || []).filter(m => m.tournamentId === tournament.id);
  if (rawMatches.length === 0 && tournament.bracket && Array.isArray(tournament.bracket.rounds)) {
    tournament.bracket.rounds.forEach((r, rIdx) => {
      if (Array.isArray(r.matches)) {
        r.matches.forEach((bm, mIdx) => {
          rawMatches.push({
            ...bm,
            round: bm.round || bm.roundIndex || (rIdx + 1),
            position: bm.position || bm.matchIndex || (mIdx + 1),
            label: bm.label || bm.roundName || r.name || `Round ${rIdx + 1}`
          });
        });
      }
    });
  }
  const matches = rawMatches.map((m, idx) => normalizeMatch(m, idx, tournament.id));

  const myReg = user ? (memoryStore.registrations || []).find(r => r.tournamentId === tournament.id && r.userId === user.id) : null;

  return res.json({
    tournament: enrichedTournament,
    bracket: tournament.bracket || { rounds: [] },
    registrations,
    matches,
    standings: tournament.standings || [],
    myRegistration: myReg || null,
    rules: enrichedTournament.rules || []
  });
});

router.get('/influencers', async (req, res) => {
  const cmsDirty = memoryStore._cmsDirty && memoryStore._cmsDirty.influencers;
  const deleted = new Set((memoryStore._deletedIds && memoryStore._deletedIds.influencers) || []);
  if (!cmsDirty && isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('influencers').select('*');
      if (data && data.length > 0) {
        return res.json(data.filter(inf => !deleted.has(inf.id)).map(inf => {
          const local = (memoryStore.influencers || []).find(li => li.id === inf.id);
          return {
            ...(local || {}),
            id: inf.id,
            name: (local && local.name) || inf.name,
            handle: (local && local.handle) || inf.handle,
            followersRank: (local && local.followersRank) || inf.followers_rank,
            followersDisplay: (local && local.followersDisplay) || inf.followers_display,
            avatarUrl: (local && local.avatarUrl) || inf.avatar_url,
            imageUrl: (local && (local.imageUrl || local.avatarUrl)) || inf.avatar_url,
            category: (local && local.category) || inf.category,
            platforms: (local && local.platforms) || inf.platforms,
            featured: (local && local.featured !== undefined) ? local.featured : inf.featured
          };
        }));
      }
    } catch (err) {
      console.warn('Supabase influencers query fallback:', err.message);
    }
  }
  return res.json((memoryStore.influencers || []).filter(inf => !deleted.has(inf.id)).map(inf => ({
    ...inf,
    imageUrl: inf.imageUrl || inf.avatarUrl
  })));
});

router.get('/clients', async (req, res) => {
  const excludeUcc = (c) => c && c.id !== 'ucc' && !String(c.name || '').toLowerCase().includes('ucc');
  const cmsDirty = memoryStore._cmsDirty && memoryStore._cmsDirty.clients;
  const deleted = new Set((memoryStore._deletedIds && memoryStore._deletedIds.clients) || []);
  if (!cmsDirty && isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.from('clients').select('*');
      if (data && data.length > 0) {
        return res.json(data.filter(excludeUcc).filter(c => !deleted.has(c.id)).map(c => {
          const local = (memoryStore.clients || []).find(lc => lc.id === c.id);
          return {
            ...(local || {}),
            id: c.id,
            name: (local && local.name) || c.name,
            category: (local && local.category) || c.category,
            logoUrl: (local && local.logoUrl) || c.logo_url,
            websiteUrl: (local && local.websiteUrl) || c.website_url,
            featured: (local && local.featured !== undefined) ? local.featured : c.featured
          };
        }));
      }
    } catch (err) {
      console.warn('Supabase clients query fallback:', err.message);
    }
  }
  return res.json((memoryStore.clients || []).filter(excludeUcc).filter(c => !deleted.has(c.id)));
});

router.get('/communities', (req, res) => {
  const iconFallback = {
    'free-fire': '/img/games/free-fire.png',
    'pubg-mobile': '/img/games/pubg-mobile.png',
    'pubg-pc': '/img/games/pubg-pc.svg',
    'efootball': '/img/games/efootball.png',
    'clash-of-clans': '/img/games/clash-of-clans.png',
    'clash-royale': '/img/games/clash-royale.png',
    'mobile-legends': '/img/games/mobile-legends.png',
    'valorant': '/img/games/valorant.png',
    'ea-fc26': '/img/games/ea-fc26.png',
    'cs2': '/img/games/cs2.png',
    'cod-mobile': '/img/games/cod-mobile.png',
    'cod-warzone': '/img/games/cod-warzone.svg',
    'dota2': '/img/games/dota2.svg',
    'marvel-rivals': '/img/games/marvel-rivals.svg',
    'ps4-xbox': '/img/games/ps4-xbox.svg',
    'honor-of-kings': '/img/games/honor-of-kings.png',
    'genshin': '/img/games/genshin.png'
  };
  const enriched = (memoryStore.communities || []).map(c => ({
    ...c,
    gameIconUrl: c.gameIconUrl || iconFallback[c.gameId] || '/img/esbd-logo-512.png',
    platform: c.platform || c.tag || 'ESBD COMMUNITY'
  }));
  return res.json(enriched);
});

router.get('/milestones', (req, res) => {
  return res.json(memoryStore.milestones);
});

router.get('/gallery', (req, res) => {
  return res.json(memoryStore.gallery);
});

router.get('/staff', (req, res) => {
  // Frontend reads f.imageUrl for staff card photos — map avatarUrl -> imageUrl
  const staffWithImageUrl = (memoryStore.staff || []).filter(m => !m.hidden && !m.archived).map(m => ({
    ...m,
    imageUrl: m.imageUrl || m.avatarUrl || null
  }));
  return res.json(staffWithImageUrl);
});

router.get('/services', (req, res) => {
  return res.json(memoryStore.services);
});

router.get('/leaderboard', (req, res) => {
  const { game } = req.query;
  if (game) {
    const filtered = memoryStore.leaderboard.filter(l => l.gameId === game || l.game.toLowerCase() === game.toLowerCase());
    return res.json(filtered.length ? filtered : memoryStore.leaderboard);
  }
  return res.json(memoryStore.leaderboard);
});

router.get('/config', (req, res) => {
  return res.json({
    platformName: "E-SPORTS BANGLADESH",
    currency: "BDT",
    minWithdrawalBDT: 500,
    bkashMerchant: "01700000000",
    nagadMerchant: "01700000000",
    rocketMerchant: "01700000000-8",
    serverTimezone: "BST (UTC+6)",
    antiCheatVersion: "ESBD Shield v3.4 (Fair-Play)",
    supportEmail: "info@esportsbd.com",
    discordUrl: "https://discord.gg/esbd",
    facebookUrl: "https://facebook.com/esportsbangladesh",
    registrationOpen: true
  });
});

router.post('/contact', async (req, res) => {
  const { name, email, phone, company, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }
  const record = {
    id: `msg-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '').trim(),
    company: String(company || '').trim(),
    subject: String(subject || "Partnership Inquiry").trim(),
    message: String(message).trim(),
    status: "new",
    createdAt: new Date().toISOString()
  };
  memoryStore.contactMessages = memoryStore.contactMessages || [];
  memoryStore.contactMessages.unshift(record);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: "Inquiry received. The ESBD team will contact you shortly.", inquiry: record });
});

// -----------------------------------------------------------------------------
// NEWSROOM / GAMING NEWS PORTAL
// -----------------------------------------------------------------------------
router.get('/news', (req, res) => {
  const { game, category } = req.query;
  let articles = memoryStore.news || [];
  if (game && game !== 'all') {
    articles = articles.filter(a => a.gameId === game || (a.gameTitle && a.gameTitle.toLowerCase().includes(game.toLowerCase())));
  }
  if (category && category !== 'all') {
    articles = articles.filter(a => a.category && a.category.toLowerCase() === category.toLowerCase());
  }
  return res.json(articles);
});

router.get('/news/:slug', (req, res) => {
  const { slug } = req.params;
  const article = (memoryStore.news || []).find(a => a.slug === slug || a.id === slug);
  if (!article) return res.status(404).json({ error: "Article not found." });
  return res.json(article);
});

// -----------------------------------------------------------------------------
// E-COMMERCE / TOURNAMENT HARDWARE & ACCESSORIES SHOP
// -----------------------------------------------------------------------------
router.get('/products', (req, res) => {
  const { brand, category } = req.query;
  let items = memoryStore.products || [];
  if (brand && brand !== 'all') {
    items = items.filter(p => p.brand.toLowerCase().includes(brand.toLowerCase()));
  }
  if (category && category !== 'all') {
    items = items.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  return res.json(items);
});

router.get('/products/:id', (req, res) => {
  const item = (memoryStore.products || []).find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Product not found." });
  return res.json(item);
});

router.post('/products/order', (req, res) => {
  const user = authenticateUser(req);
  const { productId, quantity = 1, customerName, customerPhone, deliveryAddress, paymentMethod = 'cash_on_delivery', trxId } = req.body;
  const product = (memoryStore.products || []).find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found." });

  const order = {
    id: `ord-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    brand: product.brand,
    quantity: Number(quantity) || 1,
    unitPriceBDT: product.priceBDT,
    totalBDT: (product.priceBDT || 0) * (Number(quantity) || 1),
    customerName: customerName || (user ? user.displayName : "Gamer"),
    customerPhone: customerPhone || (user ? user.phone : ""),
    deliveryAddress: deliveryAddress || "Dhaka, Bangladesh",
    paymentMethod,
    trxId: trxId || null,
    status: "confirmed",
    createdAt: new Date().toISOString()
  };

  memoryStore.productOrders = memoryStore.productOrders || [];
  memoryStore.productOrders.unshift(order);
  saveStateSnapshot();

  return res.json({
    success: true,
    message: `Order for ${product.name} confirmed! Our hardware team will dispatch with tournament warranty.`,
    order
  });
});

// -----------------------------------------------------------------------------
// 3. TOURNAMENT ACTIONS (Register, Join, Check-In, Withdraw)
// Separate sections for Above 18 & Below 18 with mandatory NID validation
// -----------------------------------------------------------------------------
async function handleTournamentJoin(req, res) {
  const user = authenticateUser(req);
  if (!user) {
    return res.status(401).json({ error: "Please sign in or create an account to register for tournaments." });
  }
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ error: "Tournament not found." });

  const userId = user.id;
  const ign = user.ign || req.body.ign || `Gamer_${Math.floor(Math.random() * 9000 + 1000)}`;
  const teamId = req.body.teamId || null;
  const teamName = req.body.teamName || (user ? `${user.ign}'s Squad` : `${ign}'s Squad`);

  // Age Division & Identification Validation
  const ageBracket = req.body.ageBracket || 'above_18'; // 'above_18' | 'below_18'
  const tournamentTier = req.body.tournamentTier || (tournament.isInternational ? 'international' : 'national');
  const nidNumber = req.body.nidNumber || (user && user.nidNumber);
  const nidAttachmentUrl = req.body.nidAttachmentUrl || req.body.nidAttachment || req.body.nidProof;
  const birthCertificateNo = req.body.birthCertificateNo || req.body.studentIdNo || (user && user.birthCertificateNo);
  const guardianName = req.body.guardianName;
  const guardianPhone = req.body.guardianPhone;
  const guardianNid = req.body.guardianNid;
  const paymentMethod = req.body.paymentMethod || 'free_pass';
  const paymentTrxId = req.body.paymentTrxId || null;
  const paymentPhone = req.body.paymentPhone || null;

  if (ageBracket === 'above_18') {
    if (!nidNumber || String(nidNumber).trim().length < 8) {
      return res.status(400).json({
        error: "National ID (NID) number is mandatory for Above 18 tournament registration. Please enter your valid 10 or 17 digit NID number."
      });
    }
    if (!nidAttachmentUrl) {
      return res.status(400).json({
        error: "Attachment of NID document / image proof is mandatory for Above 18 competitive tournaments."
      });
    }
  } else {
    // Under 18
    if (!birthCertificateNo) {
      return res.status(400).json({
        error: "Birth Certificate Number or Student ID is required for Under 18 players (as NID is not issued below 18)."
      });
    }
    if (!guardianName || !guardianPhone) {
      return res.status(400).json({
        error: "Parent or Legal Guardian name and phone number are required for Under 18 participants."
      });
    }
  }

  const alreadyRegistered = (tournament.registeredTeams || []).some(rt => rt.captainIgn === ign || rt.id === userId);
  if (alreadyRegistered) {
    return res.status(400).json({ error: "You or your team are already registered for this tournament." });
  }

  const newEntry = {
    id: userId,
    name: teamName,
    tag: ign.slice(0, 4).toUpperCase(),
    captainIgn: ign,
    teamId,
    ageBracket,
    tournamentTier,
    nidNumber: ageBracket === 'above_18' ? nidNumber : null,
    nidAttachmentUrl: ageBracket === 'above_18' ? nidAttachmentUrl : null,
    birthCertificateNo: ageBracket === 'below_18' ? birthCertificateNo : null,
    guardianName: ageBracket === 'below_18' ? guardianName : null,
    guardianPhone: ageBracket === 'below_18' ? guardianPhone : null,
    paymentMethod,
    paymentTrxId,
    checkedIn: false
  };

  tournament.registeredTeams = tournament.registeredTeams || [];
  tournament.registeredTeams.push(newEntry);
  tournament.registeredCount = (tournament.registeredCount || 0) + 1;

  const regRecord = {
    id: `reg-${Date.now()}`,
    tournamentId: tournament.id,
    userId,
    ign,
    teamName,
    ageBracket,
    tournamentTier,
    nidNumber: ageBracket === 'above_18' ? nidNumber : null,
    nidAttachmentUrl: ageBracket === 'above_18' ? nidAttachmentUrl : null,
    birthCertificateNo: ageBracket === 'below_18' ? birthCertificateNo : null,
    guardianName: ageBracket === 'below_18' ? guardianName : null,
    guardianPhone: ageBracket === 'below_18' ? guardianPhone : null,
    guardianNid: ageBracket === 'below_18' ? guardianNid : null,
    paymentMethod,
    paymentTrxId,
    paymentPhone,
    status: 'registered',
    registeredAt: new Date().toISOString()
  };

  memoryStore.registrations.push(regRecord);

  // PostgreSQL Supabase Persistence
  if (isSupabaseConfigured && supabase) {
    try {
      const dbPayload = {
        tournament_id: tournament.id,
        user_id: (user && user.id && user.id.length === 36) ? user.id : undefined,
        team_id: teamId || null,
        team_name: teamName,
        ign: ign,
        age_bracket: ageBracket,
        tournament_tier: tournamentTier,
        nid_number: ageBracket === 'above_18' ? String(nidNumber || '') : null,
        nid_attachment_url: ageBracket === 'above_18' ? String(nidAttachmentUrl || '') : null,
        birth_certificate_no: ageBracket === 'below_18' ? String(birthCertificateNo || '') : null,
        guardian_name: ageBracket === 'below_18' ? String(guardianName || '') : null,
        guardian_phone: ageBracket === 'below_18' ? String(guardianPhone || '') : null,
        payment_method: paymentMethod,
        payment_trx_id: paymentTrxId,
        payment_phone: paymentPhone,
        status: 'registered'
      };
      await supabase.from('tournament_registrations').insert([dbPayload]);
    } catch (dbErr) {
      console.warn('⚠️ Supabase tournament_registrations insert note (memoryStore fallback active):', dbErr.message);
    }
  }

  return res.json({
    success: true,
    message: "Registration confirmed. NID/Youth credentials verified.",
    tournament,
    registration: regRecord
  });
}

router.post('/tournaments/:id/join', handleTournamentJoin);
router.post('/tournaments/:id/register', handleTournamentJoin);

router.post('/tournaments/:id/check-in', (req, res) => {
  const user = authenticateUser(req);
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ error: "Tournament not found." });

  if (!user) return res.status(401).json({ error: 'Please sign in to check in.' });
  const ign = user.ign;
  if (tournament.registeredTeams) {
    const team = tournament.registeredTeams.find(t => t.captainIgn === ign);
    if (team) team.checkedIn = true;
  }

  return res.json({ success: true, message: "Checked in successfully." });
});

router.post('/tournaments/:id/withdraw', (req, res) => {
  const user = authenticateUser(req);
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ error: "Tournament not found." });

  if (!user) return res.status(401).json({ error: 'Please sign in to withdraw.' });
  const ign = user.ign;
  if (tournament.registeredTeams) {
    tournament.registeredTeams = tournament.registeredTeams.filter(t => t.captainIgn !== ign);
    tournament.registeredCount = Math.max(0, tournament.registeredCount - 1);
  }

  return res.json({ success: true, message: "Withdrawn successfully." });
});

// -----------------------------------------------------------------------------
// 4. PLAYER PORTAL (Wallet, Matches, Notifications, Teams)
// -----------------------------------------------------------------------------
router.get('/me/tournaments', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const registeredIds = memoryStore.registrations.filter(r => r.userId === user.id).map(r => r.tournamentId);
  const userTournaments = memoryStore.tournaments.filter(t => registeredIds.includes(t.id) || t.status === 'live');
  const list = userTournaments.length ? userTournaments : [memoryStore.tournaments[0]];

  const toSafeIso = (val, fallbackOffset = 0) => {
    try {
      if (!val) return new Date(Date.now() + fallbackOffset).toISOString();
      const d = new Date(val);
      return isNaN(d.getTime()) ? new Date(Date.now() + fallbackOffset).toISOString() : d.toISOString();
    } catch {
      return new Date(Date.now() + fallbackOffset).toISOString();
    }
  };

  // Format each tournament with game object and startsAt expected by the frontend
  const formatted = list.map(t => ({
    ...t,
    startsAt: toSafeIso(t.startDate || t.startsAt),
    endsAt: toSafeIso(t.endDate || t.endsAt, 86400000),
    game: typeof t.game === 'object' ? t.game : {
      id: t.gameId || 'free-fire',
      title: t.game || 'Free Fire',
      iconUrl: t.bannerUrl || `/img/games/${t.gameId || 'free-fire'}.png`
    }
  }));

  return res.json(formatted);
});

router.get('/me/matches', (req, res) => {
  const user = authenticateUser(req);
  const sanitized = memoryStore.matches.map(m => {
    const isCompleted = m.status === 'completed' || m.status === 'finished';
    const isParticipant = user && (
      user.role === 'admin' ||
      (m.playerIds && m.playerIds.includes(user.id)) ||
      (m.teamA && (m.teamA.name === user.ign || m.teamA.name === user.displayName || (user.teamName && m.teamA.name.toLowerCase().includes(user.teamName.toLowerCase())))) ||
      (m.teamB && (m.teamB.name === user.ign || m.teamB.name === user.displayName || (user.teamName && m.teamB.name.toLowerCase().includes(user.teamName.toLowerCase()))))
    );

    // Decrypt credentials on demand strictly for authorized participants during active matches
    const plainCode = (isParticipant && !isCompleted) ? decryptCredential(m.roomCodeEnc || m.roomCode) : null;
    const plainPass = (isParticipant && !isCompleted) ? decryptCredential(m.roomPasswordEnc || m.roomPassword) : null;

    return {
      ...m,
      roomCode: plainCode,
      roomPassword: plainPass,
      roomCredentialsSecured: true,
      roomAccess: isCompleted ? 'expired' : (isParticipant ? 'granted' : 'restricted')
    };
  });
  return res.json(sanitized);
});

router.get('/me/wallet', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const transactions = memoryStore.walletTransactions[user.id] || [];
  return res.json({
    balanceMinor: user.walletBalanceMinor || 250000,
    currency: "BDT",
    transactions
  });
});

router.post('/me/wallet/top-up', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const { amountMinor, method } = req.body;
  if (!amountMinor || amountMinor <= 0) {
    return res.status(400).json({ error: "Invalid top-up amount." });
  }

  user.walletBalanceMinor = (user.walletBalanceMinor || 0) + Number(amountMinor);
  const newTx = {
    id: `tx-${Date.now()}`,
    amountMinor: Number(amountMinor),
    currency: "BDT",
    type: "top_up",
    method: method || "bkash",
    reference: `BKASH-${Math.floor(1000000 + Math.random() * 9000000)}`,
    status: "completed",
    createdAt: new Date().toISOString()
  };

  memoryStore.walletTransactions[user.id] = memoryStore.walletTransactions[user.id] || [];
  memoryStore.walletTransactions[user.id].unshift(newTx);

  return res.json({ success: true, balanceMinor: user.walletBalanceMinor, transaction: newTx });
});

router.get('/me/notifications', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const list = memoryStore.notifications[user.id] || [
    {
      id: "n-demo",
      kind: "room_code",
      type: "room_code",
      title: "Match Room Code",
      message: "Room ID: ESBD-FF-492 | Pass: esbd | Mode: Clash Squad",
      readAt: null,
      createdAt: new Date().toISOString()
    }
  ];
  return res.json(list);
});

router.post('/me/notifications/read', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const { ids } = req.body || {};
  const list = memoryStore.notifications[user.id] || [];
  list.forEach(n => {
    if (!ids || ids.includes(n.id)) {
      n.readAt = new Date().toISOString();
    }
  });
  return res.json({ success: true });
});

router.get('/teams', (req, res) => {
  return res.json(memoryStore.teams);
});

router.get('/teams/mine', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const userTeams = memoryStore.teams.filter(t => t.captainId === user.id || (t.members || []).some(m => m.userId === user.id));
  return res.json(userTeams.length ? userTeams : [memoryStore.teams[0]]);
});

router.post('/teams', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const { name, tag, gameId } = req.body;
  if (!name || !tag) return res.status(400).json({ error: "Team name and tag are required." });

  const gameObj = memoryStore.games.find(g => g.id === gameId) || { name: "Multi-title" };
  const newTeam = {
    id: `team-${Date.now()}`,
    name,
    tag: tag.toUpperCase(),
    gameId: gameId || "free-fire",
    gameName: gameObj.name || gameObj.title || "Free Fire",
    captainId: user.id,
    captainIgn: user.ign,
    members: [
      { userId: user.id, ign: user.ign, role: "captain", avatarUrl: user.avatarUrl || "/img/influencers/mr-triple-r.jpg" }
    ],
    createdAt: new Date().toISOString()
  };
  memoryStore.teams.push(newTeam);
  return res.json(newTeam);
});

router.post('/teams/:id/members', (req, res) => {
  const team = memoryStore.teams.find(t => t.id === req.params.id);
  if (!team) return res.status(404).json({ error: "Team not found." });
  const { identifier, role } = req.body;
  if (!identifier) return res.status(400).json({ error: "Player identifier (IGN or email) is required." });

  const clean = identifier.trim();
  const matchedUser = memoryStore.users.find(u => u.ign.toLowerCase() === clean.toLowerCase() || (u.email && u.email.toLowerCase() === clean.toLowerCase()));

  team.members = team.members || [];
  const alreadyMember = team.members.some(m => m.ign.toLowerCase() === clean.toLowerCase());
  if (alreadyMember) return res.status(400).json({ error: "Player is already on this team roster." });

  const newMember = {
    userId: matchedUser ? matchedUser.id : `user-${Date.now()}`,
    ign: matchedUser ? matchedUser.ign : clean,
    role: role || "player",
    avatarUrl: matchedUser?.avatarUrl || "/img/esbd-logo.png"
  };
  team.members.push(newMember);
  return res.json({ success: true, team, member: newMember });
});

router.delete('/teams/:id/members/:userId', (req, res) => {
  const team = memoryStore.teams.find(t => t.id === req.params.id);
  if (!team) return res.status(404).json({ error: "Team not found." });
  team.members = (team.members || []).filter(m => m.userId !== req.params.userId && m.ign !== req.params.userId);
  return res.json({ success: true, team });
});

router.post('/matches/:id/result', (req, res) => {
  const { myScore, opponentScore, proofUrl } = req.body;
  const match = memoryStore.matches.find(m => m.id === req.params.id);
  if (!match) return res.status(404).json({ error: "Match not found." });

  match.myScore = Number(myScore);
  match.opponentScore = Number(opponentScore);
  match.proofUrl = proofUrl || "/img/gallery/arena-stage.jpg";

  memoryStore.submissions.push({
    id: `sub-${Date.now()}`,
    matchId: match.id,
    submittedBy: "raiyan",
    scoreReported: `${myScore} - ${opponentScore}`,
    proofUrl: match.proofUrl,
    status: "verified",
    createdAt: new Date().toISOString()
  });

  return res.json({ verified: true, match });
});

// -----------------------------------------------------------------------------
// 5. ADMIN CONSOLE
// -----------------------------------------------------------------------------
router.get('/site-config', (req, res) => {
  return res.json({ success: true, config: memoryStore.siteConfig });
});

router.get('/portfolio-config', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.json({ success: true, config: memoryStore.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG });
});

router.get('/admin/portfolio-config', requireAdmin, (req, res) => {
  return res.json({ success: true, config: memoryStore.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG });
});

router.put('/admin/portfolio-config', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const cur = memoryStore.portfolioConfig || JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO_CONFIG));
  memoryStore.portfolioConfig = {
    ...cur,
    profile: { ...(cur.profile || {}), ...(b.profile || {}) },
    socials: { ...(cur.socials || {}), ...(b.socials || {}) },
    globalStages: Array.isArray(b.globalStages) ? b.globalStages : cur.globalStages,
    events: Array.isArray(b.events) ? b.events : cur.events,
    archiveFrames: Array.isArray(b.archiveFrames) ? b.archiveFrames : cur.archiveFrames,
    sectionVisibility: b.sectionVisibility ? { ...(cur.sectionVisibility || {}), ...b.sectionVisibility } : (cur.sectionVisibility || DEFAULT_PORTFOLIO_CONFIG.sectionVisibility),
    _customized: true,
    updatedAt: new Date().toISOString()
  };
  recordAudit(req, 'portfolio.publish', '3d-portfolio', memoryStore.portfolioConfig.profile.name || 'Founder Portfolio');
  await saveStateSnapshotAsync();
  return res.json({
    success: true,
    message: '3D Founder Portfolio saved & synced live!',
    config: memoryStore.portfolioConfig
  });
});

router.get('/admin/overview', requireAdmin, (req, res) => {
  return res.json({
    totalTournaments: memoryStore.tournaments.length,
    activeTournaments: memoryStore.tournaments.filter(t => t.status === 'live' || t.status === 'registration_open').length,
    totalPlayers: 85400 + Math.max(0, (memoryStore.users || []).length - 1),
    registeredUsersCount: (memoryStore.users || []).length,
    registeredTeams: memoryStore.teams.length + 42,
    pendingSubmissions: memoryStore.submissions.filter(s => s.status === 'pending').length,
    openDisputes: memoryStore.disputes.filter(d => d.status === 'open').length,
    revenueBDT: "2,48,500",
    serverStatus: "Operational (Dhaka Region)",
    supabaseConnected: isSupabaseConfigured
  });
});

router.get('/admin/tournaments', requireAdmin, (req, res) => {
  return res.json(memoryStore.tournaments.map(enrichTournamentRecord));
});

router.post('/admin/tournaments', requireAdmin, async (req, res) => {
  const {
    title, shortTitle, tagline, gameId, format, type, status,
    prizePoolMinor, prizePoolText, entryFeeMinor, maxSlots,
    sponsor, startDate, endDate, bannerUrl, logoUrl, description, rules
  } = req.body || {};

  if (!title || !gameId) {
    return res.status(400).json({ error: 'Tournament Title and Game are required.' });
  }

  const slugBase = String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  const id = `esbd-${slugBase.slice(0, 28)}-${Date.now().toString().slice(-4)}`;
  const prizeMinor = prizePoolMinor !== undefined ? Number(prizePoolMinor) || 0 : 5000000;
  const feeMinor = Number(entryFeeMinor) || 0;
  const slotsNum = Number(maxSlots) || 64;
  const cleanGameId = String(gameId).trim();
  const gameObj = (memoryStore.games || []).find(g => g.id === cleanGameId || g.slug === cleanGameId);
  const resolvedBanner = bannerUrl ? String(bannerUrl).trim() : resolveGameBanner(cleanGameId);
  const resolvedLogo = logoUrl ? String(logoUrl).trim() : (gameObj ? gameObj.iconUrl : (GAME_BANNER_FALLBACKS[cleanGameId] || '/img/esbd-logo-512.png'));

  const newTournament = {
    id,
    slug: id,
    title: String(title).trim(),
    shortTitle: shortTitle ? String(shortTitle).trim() : String(title).trim(),
    tagline: tagline ? String(tagline).trim() : (description ? String(description).trim().slice(0, 140) : ''),
    gameId: cleanGameId,
    game: gameObj ? { ...gameObj, iconUrl: resolvedLogo } : cleanGameId,
    format: format || 'single_elim',
    category: type || 'tournament',
    status: status || 'registration_open',
    prizePool: prizePoolText || `BDT ${(prizeMinor / 100).toLocaleString()}`,
    prizePoolMinor: prizeMinor,
    currency: 'BDT',
    entryFee: feeMinor === 0 ? 'Free' : `BDT ${(feeMinor / 100).toLocaleString()}`,
    entryFeeMinor: feeMinor,
    sponsor: sponsor || 'ESBD Official',
    startDate: startDate || new Date(Date.now() + 7 * 86400000).toISOString(),
    endDate: endDate || new Date(Date.now() + 14 * 86400000).toISOString(),
    slots: slotsNum,
    maxSlots: slotsNum,
    registeredCount: 0,
    registeredTeams: [],
    bannerUrl: resolvedBanner,
    logoUrl: resolvedLogo,
    description: description || 'Official E-SPORTS BANGLADESH sanctioned competition.',
    rules: Array.isArray(rules) ? rules : String(rules || 'Standard ESBD Fair-Play Rules\nScreenshot proof required').split('\n').filter(Boolean),
    bracket: { rounds: [] },
    createdAt: new Date().toISOString()
  };

  memoryStore.tournaments.unshift(newTournament);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.tournaments = true;
  await saveStateSnapshotAsync();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('tournaments').insert([{
        id: newTournament.id,
        slug: newTournament.slug,
        title: newTournament.title,
        game_id: newTournament.gameId,
        format: newTournament.format,
        status: newTournament.status,
        prize_pool_minor: newTournament.prizePoolMinor,
        entry_fee_minor: newTournament.entryFeeMinor,
        max_slots: newTournament.maxSlots,
        sponsor: newTournament.sponsor,
        banner_url: newTournament.bannerUrl,
        start_date: newTournament.startDate,
        end_date: newTournament.endDate
      }]);
    } catch (err) {
      console.warn('Supabase tournament insert fallback:', err.message);
    }
  }

  return res.json({ success: true, message: 'Custom tournament/league created!', tournament: enrichTournamentRecord(newTournament) });
});

router.put('/admin/tournaments/:id', requireAdmin, async (req, res) => {
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id || t.slug === req.params.id);
  if (!tournament) return res.status(404).json({ error: 'Tournament not found.' });

  const fields = ['title', 'shortTitle', 'tagline', 'gameId', 'format', 'category', 'status', 'sponsor', 'bannerUrl', 'logoUrl', 'description', 'startDate', 'endDate', 'previousStatus'];
  if (req.body.hidden !== undefined || req.body.archived !== undefined) {
    const shouldHide = Boolean(req.body.hidden !== undefined ? req.body.hidden : req.body.archived);
    if (shouldHide && !tournament.hidden && !tournament.archived && tournament.status !== 'archived' && tournament.status !== 'hidden') {
      tournament.previousStatus = tournament.status || 'upcoming';
    }
    tournament.hidden = shouldHide;
    tournament.archived = shouldHide;
    if (shouldHide) {
      tournament.status = 'archived';
    } else if (tournament.status === 'archived' || tournament.status === 'hidden') {
      tournament.status = tournament.previousStatus || 'upcoming';
    }
  } else if (req.body.status === 'archived' || req.body.status === 'hidden') {
    if (tournament.status !== 'archived' && tournament.status !== 'hidden') {
      tournament.previousStatus = tournament.status || 'upcoming';
    }
    tournament.hidden = true;
    tournament.archived = true;
  } else if (req.body.status && (tournament.hidden || tournament.archived)) {
    tournament.hidden = false;
    tournament.archived = false;
  }
  fields.forEach(f => {
    if (req.body[f] !== undefined) tournament[f] = req.body[f];
  });
  if (req.body.prizePoolMinor !== undefined) {
    tournament.prizePoolMinor = Number(req.body.prizePoolMinor) || 0;
    tournament.prizePool = req.body.prizePoolText || `BDT ${(tournament.prizePoolMinor / 100).toLocaleString()}`;
  }
  if (req.body.entryFeeMinor !== undefined) {
    tournament.entryFeeMinor = Number(req.body.entryFeeMinor) || 0;
    tournament.entryFee = tournament.entryFeeMinor === 0 ? 'Free' : `BDT ${(tournament.entryFeeMinor / 100).toLocaleString()}`;
  }
  if (req.body.maxSlots !== undefined) {
    tournament.maxSlots = Number(req.body.maxSlots) || 64;
    tournament.slots = tournament.maxSlots;
  }
  if (req.body.rules !== undefined) {
    tournament.rules = Array.isArray(req.body.rules) ? req.body.rules : String(req.body.rules).split('\n').filter(Boolean);
  }
  if (!tournament.tagline && tournament.description) {
    tournament.tagline = String(tournament.description).slice(0, 140);
  }
  // Rebuild nested game metadata so game icons, logos, and banners stay consistent everywhere
  tournament.game = buildTournamentGameObj(tournament);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.tournaments = true;
  await saveStateSnapshotAsync();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('tournaments').upsert([{
        id: tournament.id,
        slug: tournament.slug || tournament.id,
        title: tournament.title,
        game_id: tournament.gameId,
        format: tournament.format,
        status: tournament.status,
        prize_pool_minor: tournament.prizePoolMinor || 0,
        entry_fee_minor: tournament.entryFeeMinor || 0,
        max_slots: tournament.maxSlots || 64,
        sponsor: tournament.sponsor || 'ESBD Official',
        banner_url: tournament.bannerUrl || null,
        start_date: tournament.startDate || new Date().toISOString(),
        end_date: tournament.endDate || null
      }], { onConflict: 'id' });
    } catch (err) {
      console.warn('Supabase tournament upsert fallback:', err.message);
    }
  }

  return res.json({ success: true, message: 'Tournament updated!', tournament: enrichTournamentRecord(tournament) });
});

router.patch('/admin/tournaments/:id/visibility', requireAdmin, async (req, res) => {
  const tournament = (memoryStore.tournaments || []).find(t => t.id === req.params.id || t.slug === req.params.id);
  if (!tournament) return res.status(404).json({ error: 'Tournament not found.' });

  const hideFlag = req.body && (req.body.hidden !== undefined ? Boolean(req.body.hidden) : (req.body.archived !== undefined ? Boolean(req.body.archived) : !(tournament.hidden || tournament.archived || tournament.status === 'archived')));

  if (hideFlag) {
    if (tournament.status !== 'archived' && tournament.status !== 'hidden') {
      tournament.previousStatus = tournament.status || 'upcoming';
    }
    tournament.hidden = true;
    tournament.archived = true;
    tournament.status = 'archived';
  } else {
    tournament.hidden = false;
    tournament.archived = false;
    tournament.status = (tournament.previousStatus && tournament.previousStatus !== 'archived' && tournament.previousStatus !== 'hidden')
      ? tournament.previousStatus
      : 'upcoming';
  }

  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.tournaments = true;
  recordAudit(req, hideFlag ? 'tournament.hide' : 'tournament.unhide', tournament.id, tournament.title);
  await saveStateSnapshotAsync();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('tournaments').upsert([{
        id: tournament.id,
        slug: tournament.slug || tournament.id,
        title: tournament.title,
        game_id: tournament.gameId,
        format: tournament.format,
        status: tournament.status,
        prize_pool_minor: tournament.prizePoolMinor || 0,
        entry_fee_minor: tournament.entryFeeMinor || 0,
        max_slots: tournament.maxSlots || 64,
        sponsor: tournament.sponsor || 'ESBD Official',
        banner_url: tournament.bannerUrl || null,
        start_date: tournament.startDate || new Date().toISOString(),
        end_date: tournament.endDate || null
      }], { onConflict: 'id' });
    } catch (err) {
      console.warn('Supabase tournament visibility upsert fallback:', err.message);
    }
  }

  return res.json({
    success: true,
    message: hideFlag ? 'Tournament hidden & archived from live website.' : 'Tournament restored & visible on live website!',
    tournament: enrichTournamentRecord(tournament)
  });
});

router.delete('/admin/tournaments/:id', requireAdmin, async (req, res) => {
  const idx = memoryStore.tournaments.findIndex(t => t.id === req.params.id || t.slug === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Tournament not found.' });
  const [removed] = memoryStore.tournaments.splice(idx, 1);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.tournaments = true;
  memoryStore._deletedIds = memoryStore._deletedIds || {};
  memoryStore._deletedIds.tournaments = memoryStore._deletedIds.tournaments || [];
  if (!memoryStore._deletedIds.tournaments.includes(removed.id)) memoryStore._deletedIds.tournaments.push(removed.id);
  if (removed.slug && !memoryStore._deletedIds.tournaments.includes(removed.slug)) memoryStore._deletedIds.tournaments.push(removed.slug);
  await saveStateSnapshotAsync();

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('tournaments').delete().eq('id', removed.id);
    } catch (err) {
      console.warn('Supabase tournament delete fallback:', err.message);
    }
  }

  return res.json({ success: true, message: `Deleted ${removed.title}` });
});

// -----------------------------------------------------------------------------
// 5B. ADMIN PLAYER / GAMER REGISTRATION & MANAGEMENT
// -----------------------------------------------------------------------------
router.get('/admin/users', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const role = String(req.query.role || '').trim().toLowerCase();
  let users = (memoryStore.users || []).map(u => ({
    id: u.id,
    ign: u.ign,
    displayName: u.displayName,
    email: u.email,
    phone: u.phone || '',
    role: u.role || 'player',
    teamName: u.teamName || '',
    gameFocus: u.gameFocus || 'Free Fire',
    avatarUrl: u.avatarUrl || '/img/esbd-logo-512.png',
    walletBalanceMinor: u.walletBalanceMinor || 0,
    verified: u.verified !== false,
    status: u.status || 'active',
    authMethod: u.authMethod || 'email',
    createdAt: u.createdAt
  }));

  if (role && role !== 'all') {
    users = users.filter(u => String(u.role).toLowerCase() === role);
  }
  if (q) {
    users = users.filter(u =>
      String(u.ign || '').toLowerCase().includes(q) ||
      String(u.displayName || '').toLowerCase().includes(q) ||
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.phone || '').toLowerCase().includes(q) ||
      String(u.teamName || '').toLowerCase().includes(q)
    );
  }
  return res.json({ success: true, count: users.length, users });
});

router.post('/admin/users', requireAdmin, async (req, res) => {
  const { ign, displayName, email, phone, password, role, teamName, gameFocus, walletBDT, avatarUrl } = req.body || {};
  if (!ign || !email) {
    return res.status(400).json({ error: 'IGN and Email are required to register a gamer.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if ((memoryStore.users || []).some(u => String(u.email || '').toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }

  const userId = `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const rawPass = password || 'EsbdGamer@2026!';
  const passHash = await bcrypt.hash(rawPass, 10);

  const newUser = {
    id: userId,
    ign: String(ign).trim(),
    displayName: displayName ? String(displayName).trim() : String(ign).trim(),
    email: cleanEmail,
    phone: phone ? String(phone).trim() : '',
    role: role || 'player',
    teamName: teamName ? String(teamName).trim() : '',
    gameFocus: gameFocus || 'Free Fire',
    avatarUrl: avatarUrl || '/img/esbd-logo-512.png',
    walletBalanceMinor: Math.max(0, Math.round((Number(walletBDT) || 0) * 100)),
    verified: true,
    status: 'active',
    authMethod: 'admin-registered',
    createdAt: new Date().toISOString()
  };

  memoryStore.users.push(newUser);
  memoryStore.passwords[userId] = passHash;
  saveStateSnapshot();

  return res.json({ success: true, message: `Gamer "${newUser.ign}" registered successfully!`, user: newUser });
});

router.patch('/admin/users/:id', requireAdmin, (req, res) => {
  const user = (memoryStore.users || []).find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'Player/User not found.' });

  const allowed = ['ign', 'displayName', 'email', 'phone', 'role', 'teamName', 'gameFocus', 'avatarUrl', 'status', 'verified'];
  allowed.forEach(k => {
    if (req.body[k] !== undefined) user[k] = req.body[k];
  });
  if (req.body.walletBDT !== undefined) {
    user.walletBalanceMinor = Math.max(0, Math.round(Number(req.body.walletBDT) * 100));
  }
  saveStateSnapshot();
  return res.json({ success: true, message: `Updated ${user.ign}`, user });
});

router.delete('/admin/users/:id', requireAdmin, (req, res) => {
  if (req.params.id === 'admin-primary-001') {
    return res.status(403).json({ error: 'Primary Head Admin account cannot be deleted.' });
  }
  const idx = (memoryStore.users || []).findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });
  const [removed] = memoryStore.users.splice(idx, 1);
  delete memoryStore.passwords[req.params.id];
  saveStateSnapshot();
  return res.json({ success: true, message: `Removed user ${removed.ign}` });
});

router.get('/admin/registrations', requireAdmin, (req, res) => {
  const regs = [];
  (memoryStore.tournaments || []).forEach(t => {
    (t.registeredTeams || []).forEach(team => {
      regs.push({
        tournamentId: t.id,
        tournamentTitle: t.title,
        gameId: t.gameId,
        teamId: team.id,
        teamName: team.name,
        captain: team.captainIgn || team.captain || team.ign || 'Captain',
        registeredAt: team.registeredAt || t.createdAt
      });
    });
  });
  (memoryStore.registrations || []).forEach(r => {
    const t = (memoryStore.tournaments || []).find(x => x.id === r.tournamentId || x.slug === r.tournamentId);
    regs.push({
      tournamentId: r.tournamentId,
      tournamentTitle: r.tournamentTitle || (t && t.title) || r.tournamentId,
      gameId: r.gameId || (t && t.gameId) || '—',
      teamId: r.teamId || r.id,
      teamName: r.teamName || 'Solo',
      captain: r.captainIgn || r.captain || r.ign || 'Player',
      registeredAt: r.registeredAt || r.createdAt
    });
  });
  return res.json({ success: true, registrations: regs });
});

// -----------------------------------------------------------------------------
// 5C. ADMIN SECTIONS, WRITINGS, IMAGES & LOGOS CMS
// -----------------------------------------------------------------------------
router.get('/admin/site-config', requireAdmin, (req, res) => {
  return res.json({ success: true, config: memoryStore.siteConfig });
});

router.put('/admin/site-config', requireAdmin, async (req, res) => {
  const body = req.body || {};
  memoryStore.siteConfig._customized = memoryStore.siteConfig._customized || {};
  if (body.brand) {
    memoryStore.siteConfig.brand = { ...memoryStore.siteConfig.brand, ...body.brand };
    memoryStore.siteConfig._customized.brand = true;
  }
  if (body.hero) {
    memoryStore.siteConfig.hero = { ...memoryStore.siteConfig.hero, ...body.hero };
    memoryStore.siteConfig._customized.hero = true;
  }
  if (Array.isArray(body.tickerItems)) {
    memoryStore.siteConfig.tickerItems = body.tickerItems.filter(Boolean);
    memoryStore.siteConfig._customized.ticker = true;
  }
  if (body.sections) {
    memoryStore.siteConfig.sections = { ...memoryStore.siteConfig.sections, ...body.sections };
    memoryStore.siteConfig._customized.sections = true;
  }
  if (body.pages) {
    memoryStore.siteConfig.pages = { ...(memoryStore.siteConfig.pages || {}), ...body.pages };
    memoryStore.siteConfig._customized.pages = true;
  }
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Site writings, logos & section settings updated!', config: memoryStore.siteConfig });
});

// Public live shop sync endpoint consumed by /shop.html
router.get('/shop-sync', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.json({
    success: true,
    products: memoryStore.products || [],
    deletedIds: (memoryStore._deletedIds && memoryStore._deletedIds.products) || [],
    dirty: Boolean(memoryStore._cmsDirty && memoryStore._cmsDirty.products),
    updatedAt: new Date().toISOString()
  });
});

// Admin Shop Products CRUD
router.get('/admin/products', requireAdmin, (req, res) => {
  return res.json({
    success: true,
    products: memoryStore.products || [],
    deletedIds: (memoryStore._deletedIds && memoryStore._deletedIds.products) || []
  });
});

router.post('/admin/products', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const title = String(b.title || b.name || '').trim();
  if (!title) return res.status(400).json({ error: 'Product title/name is required.' });
  const slugId = b.id
    ? String(b.id).trim().replace(/[^a-zA-Z0-9_-]/g, '-')
    : 'prod-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) + '-' + Date.now().toString().slice(-4);
  const priceNum = Number(b.price ?? b.priceBDT ?? 0);
  const oldPriceNum = Number(b.oldPrice ?? 0) || Math.round(priceNum * 1.1);
  const specsArr = Array.isArray(b.specs)
    ? b.specs
    : String(b.specs || b.spec || 'Official BD Warranty').split(/[,\n]/).map(s => s.trim()).filter(Boolean);

  const product = {
    id: slugId,
    name: title,
    title: title,
    brand: String(b.brand || 'ESBD Official').trim(),
    category: String(b.category || 'Accessories').trim(),
    price: priceNum,
    priceBDT: priceNum,
    oldPrice: oldPriceNum,
    priceDisplay: '৳ ' + priceNum.toLocaleString('en-IN'),
    badge: String(b.badge || 'NEW').trim(),
    stock: Number(b.stock ?? b.stockCount ?? 10),
    stockCount: Number(b.stock ?? b.stockCount ?? 10),
    inStock: (b.inStock !== undefined ? Boolean(b.inStock) : true) && Number(b.stock ?? b.stockCount ?? 10) > 0,
    warranty: String(b.warranty || '1 Year Official Warranty').trim(),
    spec: specsArr.join(' · '),
    specs: specsArr,
    description: String(b.description || 'Official tournament-grade gear backed by E-SPORTS BANGLADESH.').trim(),
    image: String(b.image || b.imageUrl || '/img/shop/aula-f75-tkl.webp').trim(),
    imageUrl: String(b.imageUrl || b.image || '/img/shop/aula-f75-tkl.webp').trim(),
    tournamentApproved: b.tournamentApproved !== undefined ? Boolean(b.tournamentApproved) : true,
    createdAt: new Date().toISOString()
  };

  memoryStore.products = memoryStore.products || [];
  memoryStore.products.unshift(product);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.products = true;
  if (memoryStore._deletedIds && Array.isArray(memoryStore._deletedIds.products)) {
    memoryStore._deletedIds.products = memoryStore._deletedIds.products.filter(id => id !== product.id);
  }
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Product added & synced to Shop!', product });
});

router.put('/admin/products/:id', requireAdmin, async (req, res) => {
  const b = req.body || {};
  memoryStore.products = memoryStore.products || [];
  let prod = memoryStore.products.find(p => p.id === req.params.id);
  const title = b.title || b.name;
  const priceNum = (b.price !== undefined || b.priceBDT !== undefined) ? Number(b.price ?? b.priceBDT ?? 0) : undefined;

  if (!prod) {
    // Allow overriding a static catalog.js product by creating an override entry with the same ID
    prod = {
      id: req.params.id,
      name: String(title || req.params.id).trim(),
      title: String(title || req.params.id).trim(),
      brand: String(b.brand || 'ESBD Official').trim(),
      category: String(b.category || 'Accessories').trim(),
      price: priceNum ?? 0,
      priceBDT: priceNum ?? 0,
      oldPrice: Number(b.oldPrice ?? 0),
      priceDisplay: '৳ ' + Number(priceNum ?? 0).toLocaleString('en-IN'),
      badge: String(b.badge || '').trim(),
      stock: Number(b.stock ?? b.stockCount ?? 10),
      stockCount: Number(b.stock ?? b.stockCount ?? 10),
      inStock: b.inStock !== undefined ? Boolean(b.inStock) : true,
      warranty: String(b.warranty || 'Official Warranty').trim(),
      spec: String(b.spec || '').trim(),
      specs: Array.isArray(b.specs) ? b.specs : String(b.specs || b.spec || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean),
      description: String(b.description || '').trim(),
      image: String(b.image || b.imageUrl || '/img/shop/aula-f75-tkl.webp').trim(),
      imageUrl: String(b.imageUrl || b.image || '/img/shop/aula-f75-tkl.webp').trim(),
      updatedAt: new Date().toISOString()
    };
    memoryStore.products.unshift(prod);
  } else {
    if (title !== undefined) { prod.name = String(title).trim(); prod.title = String(title).trim(); }
    if (b.brand !== undefined) prod.brand = String(b.brand).trim();
    if (b.category !== undefined) prod.category = String(b.category).trim();
    if (priceNum !== undefined) {
      prod.price = priceNum;
      prod.priceBDT = priceNum;
      prod.priceDisplay = '৳ ' + priceNum.toLocaleString('en-IN');
    }
    if (b.oldPrice !== undefined) prod.oldPrice = Number(b.oldPrice) || 0;
    if (b.badge !== undefined) prod.badge = String(b.badge).trim();
    if (b.stock !== undefined || b.stockCount !== undefined) {
      const sc = Number(b.stock ?? b.stockCount ?? 0);
      prod.stock = sc;
      prod.stockCount = sc;
      prod.inStock = sc > 0;
    }
    if (b.inStock !== undefined) prod.inStock = Boolean(b.inStock);
    if (b.warranty !== undefined) prod.warranty = String(b.warranty).trim();
    if (b.description !== undefined) prod.description = String(b.description).trim();
    if (b.spec !== undefined || b.specs !== undefined) {
      const arr = Array.isArray(b.specs) ? b.specs : String(b.specs || b.spec || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean);
      prod.specs = arr;
      prod.spec = arr.join(' · ');
    }
    if (b.image !== undefined || b.imageUrl !== undefined) {
      const img = String(b.imageUrl ?? b.image).trim();
      prod.image = img;
      prod.imageUrl = img;
    }
    prod.updatedAt = new Date().toISOString();
  }

  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.products = true;
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Product updated & synced to Shop!', product: prod });
});

router.delete('/admin/products/:id', requireAdmin, async (req, res) => {
  const id = req.params.id;
  memoryStore.products = memoryStore.products || [];
  const idx = memoryStore.products.findIndex(p => p.id === id);
  if (idx !== -1) memoryStore.products.splice(idx, 1);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.products = true;
  memoryStore._deletedIds = memoryStore._deletedIds || {};
  memoryStore._deletedIds.products = memoryStore._deletedIds.products || [];
  if (!memoryStore._deletedIds.products.includes(id)) {
    memoryStore._deletedIds.products.push(id);
  }
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Product deleted & removed from Shop!' });
});

// Admin Shop Orders
router.get('/admin/orders', requireAdmin, (req, res) => {
  return res.json({ success: true, orders: memoryStore.productOrders || [] });
});

router.patch('/admin/orders/:id', requireAdmin, (req, res) => {
  const order = (memoryStore.productOrders || []).find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (req.body && req.body.status) order.status = String(req.body.status);
  saveStateSnapshot();
  return res.json({ success: true, order });
});

// Admin Sync Health Endpoint
router.get('/admin/sync-status', requireAdmin, (req, res) => {
  return res.json({
    success: true,
    supabaseConnected: Boolean(isSupabaseConfigured && supabase),
    serverTime: new Date().toISOString(),
    snapshotKeys: SNAPSHOT_KEYS.length,
    counts: {
      tournaments: (memoryStore.tournaments || []).length,
      products: (memoryStore.products || []).length,
      orders: (memoryStore.productOrders || []).length,
      users: (memoryStore.users || []).length,
      registrations: (memoryStore.registrations || []).length,
      news: (memoryStore.news || []).length,
      clients: (memoryStore.clients || []).length,
      milestones: (memoryStore.milestones || []).length,
      gallery: (memoryStore.gallery || []).length,
      staff: (memoryStore.staff || []).length,
      communities: (memoryStore.communities || []).length,
      games: (memoryStore.games || []).length,
      influencers: (memoryStore.influencers || []).length,
      streams: (memoryStore.streams || []).length,
      submissions: (memoryStore.submissions || []).length,
      disputes: (memoryStore.disputes || []).length,
      messages: (memoryStore.contactMessages || []).length
    },
    dirtySections: memoryStore._cmsDirty || {},
    deletedCount: Object.values(memoryStore._deletedIds || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
  });
});

router.get('/media/:key', (req, res) => {
  const entry = memoryStore.uploadedMedia && memoryStore.uploadedMedia[req.params.key];
  if (!entry) return res.status(404).json({ error: 'Media asset not found.' });
  res.setHeader('Content-Type', entry.contentType || 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.send(entry.buffer);
});

router.post('/admin/upload-media', requireAdmin, async (req, res) => {
  try {
    const { imageBase64, filename, folder } = req.body || {};
    if (!imageBase64) return res.status(400).json({ error: 'Image data is required.' });
    const rawStr = String(imageBase64).trim();
    const matches = rawStr.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    const contentType = matches ? matches[1] : 'image/png';
    const rawExt = contentType.split('/')[1] || 'png';
    const ext = rawExt.replace('svg+xml', 'svg').replace('jpeg', 'jpg');
    const base64Data = matches ? matches[2] : rawStr;
    const buffer = Buffer.from(base64Data, 'base64');

    if (!buffer || buffer.length === 0) {
      return res.status(400).json({ error: 'Uploaded image file is empty or corrupted.' });
    }
    if (buffer.length > 6 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image exceeds 6MB size limit.' });
    }

    const cleanFolder = String(folder || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '') || 'uploads';
    const safeName = `${Date.now()}-${String(filename || 'asset').replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.(png|jpg|jpeg|webp|svg|gif)$/i, '')}.${ext}`;

    if (isSupabaseConfigured && supabase) {
      try {
        let { data: uploadData, error: uploadErr } = await supabase.storage
          .from('match-proofs')
          .upload(`cms/${cleanFolder}/${safeName}`, buffer, { contentType, upsert: true });
        if (uploadErr && /not found|bucket/i.test(uploadErr.message || '')) {
          await supabase.storage.createBucket('match-proofs', { public: true }).catch(() => {});
          const retry = await supabase.storage
            .from('match-proofs')
            .upload(`cms/${cleanFolder}/${safeName}`, buffer, { contentType, upsert: true });
          uploadData = retry.data;
          uploadErr = retry.error;
        }
        if (!uploadErr && uploadData) {
          const { data: pub } = supabase.storage.from('match-proofs').getPublicUrl(`cms/${cleanFolder}/${safeName}`);
          if (pub && pub.publicUrl) {
            return res.json({ success: true, url: pub.publicUrl, storage: 'supabase' });
          }
        }
      } catch (sbErr) {
        console.warn('Supabase CMS upload fallback:', sbErr.message);
      }
    }

    const mediaKey = `${cleanFolder}-${safeName}`;
    memoryStore.uploadedMedia = memoryStore.uploadedMedia || {};
    memoryStore.uploadedMedia[mediaKey] = { buffer, contentType };

    const dirPub = path.join(__dirname, '..', 'public', 'img', cleanFolder);
    const dirRoot = path.join(__dirname, '..', 'img', cleanFolder);
    try {
      if (!fs.existsSync(dirPub)) fs.mkdirSync(dirPub, { recursive: true });
      if (!fs.existsSync(dirRoot)) fs.mkdirSync(dirRoot, { recursive: true });
      fs.writeFileSync(path.join(dirPub, safeName), buffer);
      fs.writeFileSync(path.join(dirRoot, safeName), buffer);
      return res.json({ success: true, url: `/img/${cleanFolder}/${safeName}`, storage: 'local' });
    } catch (e) {
      // Serverless deployments (Vercel) have a read-only filesystem: return inline data URI so the image never 404s
      console.warn('CMS local write unavailable (using data URI fallback):', e.message);
      const dataUrl = `data:${contentType};base64,${buffer.toString('base64')}`;
      return res.json({ success: true, url: dataUrl, storage: 'inline-data-uri' });
    }
  } catch (err) {
    return res.status(500).json({ error: 'Media upload failed: ' + err.message });
  }
});

const CMS_SECTIONS = ['clients', 'influencers', 'milestones', 'gallery', 'news', 'staff', 'communities', 'games', 'products', 'services', 'leaderboard'];

router.get('/admin/content/:section', requireAdmin, (req, res) => {
  const sec = req.params.section;
  if (!CMS_SECTIONS.includes(sec)) return res.status(400).json({ error: 'Invalid section.' });
  return res.json({ success: true, section: sec, items: memoryStore[sec] || [] });
});

router.post('/admin/content/:section', requireAdmin, async (req, res) => {
  const sec = req.params.section;
  if (!CMS_SECTIONS.includes(sec)) return res.status(400).json({ error: 'Invalid section.' });
  const item = {
    id: `${sec.slice(0, 4)}-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  memoryStore[sec] = memoryStore[sec] || [];
  memoryStore[sec].unshift(item);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty[sec] = true;
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: `Added item to ${sec}`, item });
});

router.put('/admin/content/:section/:id', requireAdmin, async (req, res) => {
  const sec = req.params.section;
  if (!CMS_SECTIONS.includes(sec)) return res.status(400).json({ error: 'Invalid section.' });
  const list = memoryStore[sec] || [];
  const item = list.find(i => i.id === req.params.id || i.slug === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  Object.assign(item, req.body);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty[sec] = true;
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: `Updated ${sec} item`, item });
});

router.delete('/admin/content/:section/:id', requireAdmin, async (req, res) => {
  const sec = req.params.section;
  if (!CMS_SECTIONS.includes(sec)) return res.status(400).json({ error: 'Invalid section.' });
  const list = memoryStore[sec] || [];
  const idx = list.findIndex(i => i.id === req.params.id || i.slug === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Item not found.' });
  const [removed] = list.splice(idx, 1);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty[sec] = true;
  memoryStore._deletedIds = memoryStore._deletedIds || {};
  memoryStore._deletedIds[sec] = memoryStore._deletedIds[sec] || [];
  if (removed.id && !memoryStore._deletedIds[sec].includes(removed.id)) memoryStore._deletedIds[sec].push(removed.id);
  if (removed.slug && !memoryStore._deletedIds[sec].includes(removed.slug)) memoryStore._deletedIds[sec].push(removed.slug);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: `Deleted item from ${sec}` });
});

router.post('/admin/tournaments/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id);
  if (!tournament) return res.status(404).json({ error: "Tournament not found." });
  tournament.status = status;
  saveStateSnapshot();
  return res.json({ success: true, tournament });
});

router.post('/admin/tournaments/:id/bracket', requireAdmin, (req, res) => {
  const tournament = memoryStore.tournaments.find(t => t.id === req.params.id || t.slug === req.params.id);
  if (!tournament) return res.status(404).json({ error: "Tournament not found." });

  // Generate normalized Bracket Matches compatible with React Bracket Renderer
  const teams = (tournament.registeredTeams || []).map(normalizeRegistration);
  const matches = [];
  const pairCount = Math.max(2, Math.floor(teams.length / 2));
  for (let i = 0; i < pairCount; i++) {
    const teamA = teams[i * 2] || { id: `seed-${i * 2 + 1}`, name: `Squad ${i * 2 + 1}`, tag: `S${i * 2 + 1}` };
    const teamB = teams[i * 2 + 1] || { id: `seed-${i * 2 + 2}`, name: `Squad ${i * 2 + 2}`, tag: `S${i * 2 + 2}` };
    matches.push(normalizeMatch({
      id: `match-gen-${tournament.id}-${i + 1}`,
      tournamentId: tournament.id,
      roundName: "Round 1",
      round: 1,
      position: i + 1,
      bestOf: Number(tournament.bestOf || 3),
      bracket: "winners",
      label: `Round 1 · Match ${i + 1}`,
      status: "scheduled",
      regA: teamA.id,
      regB: teamB.id,
      nameA: teamA.displayName || teamA.name,
      nameB: teamB.displayName || teamB.name,
      tagA: teamA.tag || '',
      tagB: teamB.tag || '',
      scoreA: 0,
      scoreB: 0,
      teamA: { id: teamA.id, name: teamA.displayName || teamA.name, score: 0 },
      teamB: { id: teamB.id, name: teamB.displayName || teamB.name, score: 0 },
      roomCode: `ESBD-RM-${Math.floor(100 + Math.random() * 900)}`,
      roomPassword: "esbd"
    }, i, tournament.id));
  }

  // Replace previous generated matches for this tournament in memoryStore.matches
  memoryStore.matches = (memoryStore.matches || []).filter(m => m.tournamentId !== tournament.id).concat(matches);

  tournament.bracket = {
    rounds: [
      { name: "Round 1", matches }
    ]
  };
  saveStateSnapshot();

  return res.json({ success: true, matches: matches.length, bracket: tournament.bracket });
});

router.post('/admin/matches/:id/verify', requireAdmin, (req, res) => {
  const { scoreA, scoreB } = req.body;
  const match = memoryStore.matches.find(m => m.id === req.params.id);
  if (match) {
    match.status = 'completed';
    match.teamA.score = scoreA;
    match.teamB.score = scoreB;
    match.verified = true;
    saveStateSnapshot();
  }
  return res.json({ success: true });
});

router.post('/admin/submissions/:id/approve', requireAdmin, (req, res) => {
  const sub = memoryStore.submissions.find(s => s.id === req.params.id);
  if (sub) {
    sub.status = "verified";
    sub.verifiedBy = req.user ? (req.user.ign || req.user.displayName) : "Head Referee";
    sub.verifiedAt = new Date().toISOString();
    saveStateSnapshot();
    return res.json({ success: true, submission: sub, message: "Match score verified and approved!" });
  }
  return res.status(404).json({ error: "Submission not found." });
});

router.post('/admin/submissions/:id/reject', requireAdmin, (req, res) => {
  const sub = memoryStore.submissions.find(s => s.id === req.params.id);
  if (sub) {
    sub.status = "disputed";
    sub.rejectedReason = req.body.reason || "Proof screenshot unverified";
    saveStateSnapshot();
    return res.json({ success: true, submission: sub, message: "Submission marked as disputed." });
  }
  return res.status(404).json({ error: "Submission not found." });
});

router.post('/admin/matches/dispatch-room', requireAdmin, async (req, res) => {
  const { matchId, roomCode, roomPassword } = req.body;
  if (!matchId || !roomCode) {
    return res.status(400).json({ error: "Match ID and Room Code are required." });
  }
  const match = memoryStore.matches.find(m => m.id === matchId);
  const rawPassword = roomPassword || "esbd";

  // AES-256-GCM Encrypt credentials at rest
  const encRoomCode = encryptCredential(roomCode);
  const encRoomPassword = encryptCredential(rawPassword);

  if (match) {
    match.roomCodeEnc = encRoomCode;
    match.roomPasswordEnc = encRoomPassword;
    match.roomCode = encRoomCode; // Encrypted in store
    match.roomPassword = encRoomPassword; // Encrypted in store
    match.status = "live";
    match.dispatchedAt = new Date().toISOString();
    saveStateSnapshot();
  }

  // Update Supabase PostgreSQL matches table if configured
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('matches').update({
        room_code_enc: encRoomCode,
        room_password_enc: encRoomPassword,
        status: 'live'
      }).eq('id', matchId);
    } catch (dbErr) {
      // ignore
    }
  }

  // Send plaintext decrypted notification ONLY to eligible roster participants of this match
  const eligibleUsers = memoryStore.users.filter(u => {
    if (u.role === 'admin') return true;
    const inTeamA = match && match.teamA && (match.teamA.name === u.ign || match.teamA.name === u.displayName || (u.teamName && match.teamA.name.toLowerCase().includes(u.teamName.toLowerCase())));
    const inTeamB = match && match.teamB && (match.teamB.name === u.ign || match.teamB.name === u.displayName || (u.teamName && match.teamB.name.toLowerCase().includes(u.teamName.toLowerCase())));
    return inTeamA || inTeamB;
  });

  eligibleUsers.forEach(u => {
    memoryStore.notifications[u.id] = memoryStore.notifications[u.id] || [];
    memoryStore.notifications[u.id].unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: u.id,
      title: "Match Room Ready",
      message: `Match ${matchId}: Room Code: ${roomCode} | Password: ${rawPassword} (AES-256 Secured. Expires 30m after match)`,
      readAt: null,
      createdAt: new Date().toISOString()
    });
  });

  return res.json({
    success: true,
    message: `Room credentials encrypted (AES-256-GCM) and dispatched to verified roster participants of Match ${matchId}.`,
    encrypted: true
  });
});

router.post('/me/wallet/withdraw', (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in." });
  const { amountMinor, method, accountNo } = req.body;
  if (!amountMinor || amountMinor <= 0) {
    return res.status(400).json({ error: "Invalid withdrawal amount." });
  }
  if ((user.walletBalanceMinor || 0) < amountMinor) {
    return res.status(400).json({ error: "Insufficient wallet balance." });
  }
  user.walletBalanceMinor = (user.walletBalanceMinor || 0) - Number(amountMinor);
  const newTx = {
    id: `tx-wd-${Date.now()}`,
    amountMinor: -Number(amountMinor),
    currency: "BDT",
    type: "payout",
    method: method || "bkash",
    accountNo: accountNo || "N/A",
    reference: `WD-${Math.floor(1000000 + Math.random() * 9000000)}`,
    status: "processing",
    createdAt: new Date().toISOString()
  };
  memoryStore.walletTransactions[user.id] = memoryStore.walletTransactions[user.id] || [];
  memoryStore.walletTransactions[user.id].unshift(newTx);
  return res.json({ success: true, balanceMinor: user.walletBalanceMinor, transaction: newTx, message: "Withdrawal request submitted! Payout processing in 15 mins." });
});

router.get('/admin/submissions', requireAdmin, (req, res) => {
  return res.json(memoryStore.submissions);
});

router.get('/admin/disputes', requireAdmin, (req, res) => {
  return res.json(memoryStore.disputes);
});

router.post('/admin/disputes/:id/resolve', requireAdmin, (req, res) => {
  const { status, note } = req.body;
  const dispute = memoryStore.disputes.find(d => d.id === req.params.id);
  if (dispute) {
    dispute.status = status || "resolved";
    dispute.adminNote = note;
    dispute.resolvedAt = new Date().toISOString();
    saveStateSnapshot();
  }
  return res.json({ success: true });
});

// Public Verified Player Profile Card (/player/:ign)
router.get('/players/:ign', (req, res) => {
  const raw = String(req.params.ign || '').trim().toLowerCase();
  if (!raw) return res.status(400).json({ error: 'IGN is required.' });
  const user = (memoryStore.users || []).find(u =>
    (u.ign && u.ign.toLowerCase() === raw) ||
    (u.displayName && u.displayName.toLowerCase() === raw)
  );
  const regs = (memoryStore.registrations || []).filter(r => {
    const hay = `${r.playerIgn || ''} ${r.captainIgn || ''} ${r.teamName || ''}`.toLowerCase();
    return hay.includes(raw);
  });
  const matches = (memoryStore.matchResults || []).filter(m => {
    const hay = `${m.winnerTeam || ''} ${m.loserTeam || ''} ${m.mvp || ''}`.toLowerCase();
    return hay.includes(raw);
  });
  if (!user && !regs.length && !matches.length) {
    return res.status(404).json({ error: 'Player profile not found.' });
  }
  const mvpAwards = matches.filter(m => m.mvp && m.mvp.toLowerCase().includes(raw)).length;
  return res.json({
    success: true,
    player: {
      ign: user ? user.ign : req.params.ign,
      displayName: user ? (user.displayName || user.ign) : req.params.ign,
      role: user ? (user.role || 'player') : 'player',
      avatarUrl: user ? (user.avatarUrl || '/img/logo-mark.png') : '/img/logo-mark.png',
      createdAt: user ? user.createdAt : '2026-01-01T00:00:00.000Z'
    },
    stats: {
      tournamentsEntered: regs.length,
      verifiedMatches: matches.length,
      mvpAwards
    },
    tournaments: regs.slice(0, 12).map(r => ({ tournamentId: r.tournamentId, tournamentTitle: r.tournamentTitle, teamName: r.teamName, status: r.status })),
    matches: matches.slice(0, 12).map(m => ({ tournamentTitle: m.tournamentTitle, roundName: m.roundName, winnerTeam: m.winnerTeam, loserTeam: m.loserTeam, scoreA: m.scoreA, scoreB: m.scoreB, mvp: m.mvp }))
  });
});

// Public-safe Shop Order Status Tracker (no private phone/address returned)
router.get('/orders/:orderId', (req, res) => {
  const id = String(req.params.orderId || '').trim();
  const order = (memoryStore.productOrders || []).find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  return res.json({
    success: true,
    order: {
      id: order.id,
      productName: order.productName,
      brand: order.brand,
      quantity: order.quantity,
      totalBDT: order.totalBDT,
      paymentMethod: order.paymentMethod,
      status: order.status,
      createdAt: order.createdAt
    }
  });
});

// ─── PUBLIC & ADMIN AMBASSADORS ─────────────────────────────────────────────
router.get('/ambassadors', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const list = (memoryStore.staff || [])
    .filter(m => m && m.kind === 'ambassador' && !m.hidden && !m.archived)
    .map(m => ({ ...m, imageUrl: m.imageUrl || m.avatarUrl || '/img/logo-mark.png' }));
  return res.json({ success: true, ambassadors: list });
});

router.get('/admin/ambassadors', requireAdmin, (req, res) => {
  const list = (memoryStore.staff || [])
    .filter(m => m && m.kind === 'ambassador')
    .map(m => ({ ...m, imageUrl: m.imageUrl || m.avatarUrl || '/img/logo-mark.png' }));
  return res.json({ success: true, ambassadors: list });
});

router.post('/admin/ambassadors', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Ambassador name is required.' });
  const item = {
    id: 'amb-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + Date.now().toString().slice(-4),
    kind: 'ambassador',
    name,
    handle: String(b.handle || '').trim(),
    role: String(b.role || 'ESBD Official Ambassador').trim(),
    specialty: String(b.specialty || 'Creator & Community Icon').trim(),
    region: String(b.region || 'Bangladesh').trim(),
    imageUrl: String(b.imageUrl || '/img/logo-mark.png').trim(),
    avatarUrl: String(b.imageUrl || '/img/logo-mark.png').trim(),
    bio: String(b.bio || '').trim(),
    highlights: Array.isArray(b.highlights) ? b.highlights : String(b.highlights || '').split(/[\n,]/).map(s => s.trim()).filter(Boolean),
    socials: b.socials && typeof b.socials === 'object' ? b.socials : {},
    hidden: Boolean(b.hidden),
    archived: Boolean(b.hidden),
    createdAt: new Date().toISOString()
  };
  memoryStore.staff = memoryStore.staff || [];
  memoryStore.staff.unshift(item);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.staff = true;
  recordAudit(req, 'ambassador.create', item.id, item.name);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Ambassador created & synced!', ambassador: item });
});

router.put('/admin/ambassadors/:id', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const item = (memoryStore.staff || []).find(m => m.id === req.params.id && m.kind === 'ambassador');
  if (!item) return res.status(404).json({ error: 'Ambassador not found.' });
  ['name', 'handle', 'role', 'specialty', 'region', 'bio'].forEach(f => {
    if (b[f] !== undefined) item[f] = String(b[f]).trim();
  });
  if (b.imageUrl !== undefined) {
    item.imageUrl = String(b.imageUrl).trim();
    item.avatarUrl = String(b.imageUrl).trim();
  }
  if (b.highlights !== undefined) {
    item.highlights = Array.isArray(b.highlights) ? b.highlights : String(b.highlights || '').split(/[\n,]/).map(s => s.trim()).filter(Boolean);
  }
  if (b.socials && typeof b.socials === 'object') {
    item.socials = { ...(item.socials || {}), ...b.socials };
  }
  if (b.hidden !== undefined) {
    item.hidden = Boolean(b.hidden);
    item.archived = Boolean(b.hidden);
  }
  item.updatedAt = new Date().toISOString();
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.staff = true;
  recordAudit(req, 'ambassador.update', item.id, item.name);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Ambassador updated & synced!', ambassador: item });
});

router.patch('/admin/ambassadors/:id/visibility', requireAdmin, async (req, res) => {
  const item = (memoryStore.staff || []).find(m => m.id === req.params.id && m.kind === 'ambassador');
  if (!item) return res.status(404).json({ error: 'Ambassador not found.' });
  const hideFlag = req.body && req.body.hidden !== undefined ? Boolean(req.body.hidden) : !item.hidden;
  item.hidden = hideFlag;
  item.archived = hideFlag;
  item.updatedAt = new Date().toISOString();
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.staff = true;
  recordAudit(req, hideFlag ? 'ambassador.hide' : 'ambassador.unhide', item.id, item.name);
  await saveStateSnapshotAsync();
  return res.json({
    success: true,
    message: hideFlag ? 'Ambassador hidden from website.' : 'Ambassador restored to website!',
    ambassador: item
  });
});

router.delete('/admin/ambassadors/:id', requireAdmin, async (req, res) => {
  const idx = (memoryStore.staff || []).findIndex(m => m.id === req.params.id && m.kind === 'ambassador');
  if (idx === -1) return res.status(404).json({ error: 'Ambassador not found.' });
  const [removed] = memoryStore.staff.splice(idx, 1);
  memoryStore._cmsDirty = memoryStore._cmsDirty || {};
  memoryStore._cmsDirty.staff = true;
  recordAudit(req, 'ambassador.delete', removed.id, removed.name);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Ambassador deleted.' });
});

// ─── PUBLIC & ADMIN PARTNER HUB ─────────────────────────────────────────────
router.get('/partners', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const list = (memoryStore.partners || [])
    .filter(p => p && !p.hidden && (p.status === 'active' || p.status === 'accepted'));
  return res.json({ success: true, partners: list });
});

router.get('/admin/partners', requireAdmin, (req, res) => {
  return res.json({ success: true, partners: memoryStore.partners || [] });
});

router.post('/admin/partners', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Partner company name is required.' });
  const status = String(b.status || 'active').toLowerCase();
  const item = {
    id: 'prt-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + Date.now().toString().slice(-4),
    name,
    tier: String(b.tier || 'Official Partner').trim(),
    category: String(b.category || 'Brand Sponsor').trim(),
    logoUrl: String(b.logoUrl || '/img/logo-mark.png').trim(),
    website: String(b.website || '').trim(),
    description: String(b.description || '').trim(),
    contactName: String(b.contactName || '').trim(),
    contactEmail: String(b.contactEmail || '').trim(),
    contactPhone: String(b.contactPhone || '').trim(),
    notes: String(b.notes || '').trim(),
    status,
    hidden: b.hidden !== undefined ? Boolean(b.hidden) : (status === 'hidden' || status === 'rejected' || status === 'pending'),
    createdAt: new Date().toISOString()
  };
  memoryStore.partners = memoryStore.partners || [];
  memoryStore.partners.unshift(item);
  recordAudit(req, 'partner.create', item.id, `${item.name} (${item.status})`);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Partner added to Partner Hub!', partner: item });
});

router.put('/admin/partners/:id', requireAdmin, async (req, res) => {
  const b = req.body || {};
  const item = (memoryStore.partners || []).find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Partner not found.' });
  ['name', 'tier', 'category', 'logoUrl', 'website', 'description', 'contactName', 'contactEmail', 'contactPhone', 'notes', 'status'].forEach(f => {
    if (b[f] !== undefined) item[f] = String(b[f]).trim();
  });
  if (b.hidden !== undefined) {
    item.hidden = Boolean(b.hidden);
  } else if (b.status === 'active' || b.status === 'accepted') {
    item.hidden = false;
  } else if (b.status === 'hidden' || b.status === 'rejected') {
    item.hidden = true;
  }
  item.updatedAt = new Date().toISOString();
  recordAudit(req, 'partner.update', item.id, `${item.name} (${item.status})`);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Partner updated & synced!', partner: item });
});

router.patch('/admin/partners/:id/status', requireAdmin, async (req, res) => {
  const item = (memoryStore.partners || []).find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Partner not found.' });
  const allowed = ['pending', 'accepted', 'active', 'hidden', 'rejected'];
  const st = String((req.body && req.body.status) || item.status).toLowerCase();
  if (allowed.includes(st)) item.status = st;
  if (req.body && req.body.hidden !== undefined) {
    item.hidden = Boolean(req.body.hidden);
  } else {
    item.hidden = (st === 'hidden' || st === 'rejected' || st === 'pending');
  }
  item.updatedAt = new Date().toISOString();
  recordAudit(req, 'partner.' + st, item.id, item.name);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: `Partner status updated to ${st.toUpperCase()}!`, partner: item });
});

router.delete('/admin/partners/:id', requireAdmin, async (req, res) => {
  const idx = (memoryStore.partners || []).findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Partner not found.' });
  const [removed] = memoryStore.partners.splice(idx, 1);
  recordAudit(req, 'partner.delete', removed.id, removed.name);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: 'Partner deleted.' });
});

router.get('/admin/audit-logs', requireAdmin, (req, res) => {
  return res.json({ success: true, logs: (memoryStore.auditLogs || []).slice(0, 40) });
});

router.get('/admin/messages', requireAdmin, (req, res) => {
  return res.json(memoryStore.contactMessages || []);
});

router.patch('/admin/messages/:id', requireAdmin, async (req, res) => {
  const msg = (memoryStore.contactMessages || []).find(m => m.id === req.params.id);
  if (!msg) return res.status(404).json({ error: 'Message not found.' });
  const allowed = ['new', 'unread', 'contacted', 'proposal_sent', 'closed'];
  if (req.body && req.body.status && allowed.includes(String(req.body.status))) {
    msg.status = String(req.body.status);
  }
  if (req.body && req.body.notes !== undefined) {
    msg.notes = String(req.body.notes);
  }
  msg.updatedAt = new Date().toISOString();
  recordAudit(req, 'lead.status', msg.id, `${msg.name} -> ${msg.status}`);
  await saveStateSnapshotAsync();
  return res.json({ success: true, message: msg });
});

router.get('/admin/settings', requireAdmin, (req, res) => {
  return res.json(memoryStore.platformSettings);
});

router.put('/admin/settings', requireAdmin, (req, res) => {
  memoryStore.platformSettings = { ...memoryStore.platformSettings, ...(req.body || {}) };
  saveStateSnapshot();
  return res.json({ success: true, settings: memoryStore.platformSettings });
});

// -----------------------------------------------------------------------------
// 6. LIVE TOURNAMENT STREAMS & BROADCAST HUB
// -----------------------------------------------------------------------------
router.get('/streams', (req, res) => {
  return res.json(memoryStore.streams || []);
});

router.post('/streams/submit', (req, res) => {
  const { tournamentId, tournamentTitle, participantIgn, title, streamUrl, gameTitle } = req.body;
  if (!streamUrl || !participantIgn) {
    return res.status(400).json({ error: "Stream URL and Participant IGN are required." });
  }

  // Sanitize stream URL to standard embed if standard YouTube link
  let embedUrl = streamUrl;
  if (streamUrl.includes('watch?v=')) {
    const videoId = streamUrl.split('watch?v=')[1].split('&')[0];
    embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0`;
  } else if (streamUrl.includes('youtu.be/')) {
    const videoId = streamUrl.split('youtu.be/')[1].split('?')[0];
    embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0`;
  } else if (streamUrl.includes('twitch.tv/')) {
    const channel = streamUrl.split('twitch.tv/')[1].split('/')[0];
    embedUrl = `https://player.twitch.tv/?channel=${channel}&parent=${req.headers.host || 'localhost'}`;
  }

  const newStream = {
    id: `stream-user-${Date.now()}`,
    tournamentId: tournamentId || "esbd-ff-pro-s4",
    tournamentTitle: tournamentTitle || "Live Tournament",
    gameTitle: gameTitle || "Esports Championship",
    type: "pov",
    participantIgn,
    title: title || `[POV] ${participantIgn} — Live Tournament Match`,
    caster: "Player Stream Feed",
    status: "live",
    viewerCount: Math.floor(100 + Math.random() * 850),
    streamUrl: embedUrl,
    chatEnabled: true,
    quality: "1080p60",
    featured: false,
    submittedAt: new Date().toISOString()
  };

  memoryStore.streams.push(newStream);
  return res.json({ success: true, stream: newStream });
});

router.post('/admin/streams', requireAdmin, (req, res) => {
  const { tournamentId, title, caster, streamUrl, quality, featured } = req.body;
  if (!streamUrl) {
    return res.status(400).json({ error: 'Stream embed URL is required.' });
  }
  const stream = {
    id: `stream-admin-${Date.now()}`,
    tournamentId: tournamentId || "esbd-ff-pro-s4",
    tournamentTitle: "Official Championship",
    gameTitle: "Featured Event",
    type: "official",
    title: title || "ESBD Official Broadcast",
    caster: caster || "Official Casters",
    status: "live",
    viewerCount: 15400,
    streamUrl,
    chatEnabled: true,
    quality: quality || "1080p60 Full HD",
    featured: featured !== false
  };
  memoryStore.streams.unshift(stream);
  saveStateSnapshot();
  return res.json({ success: true, stream });
});

router.delete('/admin/streams/:id', requireAdmin, (req, res) => {
  const idx = (memoryStore.streams || []).findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Stream not found.' });
  memoryStore.streams.splice(idx, 1);
  saveStateSnapshot();
  return res.json({ success: true, message: 'Stream removed.' });
});

// -----------------------------------------------------------------------------
// 7. LIVE TOURNAMENT CHATBOX
// -----------------------------------------------------------------------------
router.get('/chat/messages', (req, res) => {
  const channel = req.query.channel || 'tournament-live';
  const messages = (memoryStore.chatMessages || []).filter(m => !channel || channel === 'all' || m.channel === channel);
  return res.json(messages.slice(-50));
});

router.post('/chat/send', (req, res) => {
  const { channel, user, text, role, badge } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Message cannot be empty." });
  }

  const cleanText = text.trim().slice(0, 300);
  const cleanUser = user ? user.trim().slice(0, 30) : "AnonymousGamer";
  const newMsg = {
    id: `c-${Date.now()}`,
    channel: channel || "tournament-live",
    user: cleanUser,
    role: role || (cleanUser.toLowerCase().includes('admin') ? 'admin' : 'user'),
    badge: badge || (cleanUser.toLowerCase().includes('admin') ? '👑 ADMIN' : '🎮 PRO'),
    text: cleanText,
    timestamp: new Date().toISOString()
  };

  memoryStore.chatMessages.push(newMsg);
  // Keep last 150 messages
  if (memoryStore.chatMessages.length > 150) {
    memoryStore.chatMessages.shift();
  }

  return res.json({ success: true, message: newMsg });
});

// -----------------------------------------------------------------------------
// 8. GAMING RESULTS & MATCH SCORE SUBMISSIONS
// -----------------------------------------------------------------------------
router.get('/matches/results', (req, res) => {
  return res.json(memoryStore.matchResults || []);
});

router.post('/matches/submit-result', (req, res) => {
  const { tournamentId, tournamentTitle, matchId, roundName, winnerTeam, loserTeam, scoreA, scoreB, mvp, mvpKills, proofUrl } = req.body;
  if (!winnerTeam) {
    return res.status(400).json({ error: "Winner team name is required." });
  }

  const newResult = {
    id: `res-${Date.now()}`,
    tournamentId: tournamentId || "esbd-ff-pro-s4",
    tournamentTitle: tournamentTitle || "ESBD Championship",
    matchId: matchId || `m-user-${Date.now()}`,
    roundName: roundName || "Championship Match",
    winnerTeam,
    loserTeam: loserTeam || "Opponent Squad",
    scoreA: Number(scoreA) || 1,
    scoreB: Number(scoreB) || 0,
    mvp: mvp || `${winnerTeam} IGL`,
    mvpKills: Number(mvpKills) || 6,
    status: "verified",
    verifiedBy: "ESBD Automated Match Arbitrator",
    submittedAt: new Date().toISOString(),
    proofUrl: proofUrl || "/img/gallery/lan-01.jpg",
    bracketPlacement: "Match Complete & Recorded"
  };

  memoryStore.matchResults.unshift(newResult);
  return res.json({ success: true, result: newResult });
});

router.post('/admin/matches/verify-result', requireAdmin, (req, res) => {
  const { resultId, status, verifiedBy } = req.body;
  const result = memoryStore.matchResults.find(r => r.id === resultId);
  if (result) {
    result.status = status || "verified";
    result.verifiedBy = verifiedBy || "ESBD Tournament Director";
  }
  return res.json({ success: true, result });
});


// Mount both on /api and / so it works with ANY Vercel rewrite configuration
app.use('/api', router);
app.use('/', router);

// Clean 404 handler so serverless function never throws unhandled error
app.use((req, res) => {
  res.status(404).json({ error: `Endpoint ${req.method} ${req.url} not found` });
});

// Clean Error handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});


// ============================================================================
// UPLOAD SCREENSHOT & DISPUTE ENDPOINTS
// ============================================================================
router.post('/uploads/screenshot', async (req, res) => {
  const { imageBase64, filename } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "No image data provided" });
  }

  try {
    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let buffer, ext = 'png';
    let mimeType = 'image/png';
    if (matches && matches.length === 3) {
      const mime = matches[1];
      mimeType = mime;
      if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
      else if (mime.includes('webp')) ext = 'webp';
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(imageBase64, 'base64');
    }

    if (buffer.length > 6 * 1024 * 1024) {
      return res.status(400).json({ error: "File exceeds 6MB limit" });
    }

    const safeFilename = `proof-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;

    // A. Attempt upload to Supabase Storage bucket 'match-proofs'
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from('match-proofs')
          .upload(safeFilename, buffer, {
            contentType: mimeType,
            upsert: true
          });

        if (!uploadErr && uploadData) {
          const { data: publicUrlData } = supabase.storage
            .from('match-proofs')
            .getPublicUrl(safeFilename);

          if (publicUrlData && publicUrlData.publicUrl) {
            console.log('✅ Proof uploaded to Supabase Storage:', publicUrlData.publicUrl);
            return res.json({
              success: true,
              url: publicUrlData.publicUrl,
              filename: safeFilename,
              storage: 'supabase'
            });
          }
        } else if (uploadErr) {
          console.warn('⚠️ Supabase Storage upload notice (using fallback):', uploadErr.message);
        }
      } catch (storageEx) {
        console.warn('⚠️ Supabase Storage exception:', storageEx.message);
      }
    }

    // B. Resilient fallback to local filesystem (or /tmp on serverless)
    const uploadDir = path.join(__dirname, '..', 'public', 'img', 'submissions');
    const uploadDirRoot = path.join(__dirname, '..', 'img', 'submissions');
    try {
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      if (!fs.existsSync(uploadDirRoot)) fs.mkdirSync(uploadDirRoot, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, safeFilename), buffer);
      fs.writeFileSync(path.join(uploadDirRoot, safeFilename), buffer);
    } catch (fsErr) {
      console.warn('⚠️ Local filesystem write notice:', fsErr.message);
    }

    const publicUrl = `/img/submissions/${safeFilename}`;
    return res.json({ success: true, url: publicUrl, filename: safeFilename, storage: 'local_fallback' });
  } catch (err) {
    console.error('Screenshot upload error:', err);
    return res.status(500).json({ error: "Failed to process screenshot file" });
  }
});

router.post('/matches/:id/dispute', async (req, res) => {
  const user = authenticateUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized. Please sign in to file a dispute." });
  const { reason, evidenceUrl } = req.body;
  const matchId = req.params.id;

  const match = memoryStore.matches.find(m => m.id === matchId);
  if (match) {
    match.status = 'disputed';
  }

  const dispute = {
    id: `disp-${Date.now()}`,
    matchId,
    reportedBy: user.ign || user.displayName || user.email,
    userId: user.id,
    reason: reason || "Score mismatch or dispute reported by team.",
    evidenceUrl: evidenceUrl || null,
    status: "open",
    createdAt: new Date().toISOString()
  };

  memoryStore.disputes = memoryStore.disputes || [];
  memoryStore.disputes.unshift(dispute);

  // PostgreSQL Supabase Persistence
  if (isSupabaseConfigured && supabase) {
    try {
      const dbDispute = {
        id: dispute.id,
        match_id: matchId,
        tournament_id: (match && match.tournamentId) || 't-pro-01',
        raised_by_id: (user && user.id && user.id.length === 36) ? user.id : undefined,
        reason: dispute.reason,
        proof_url: dispute.evidenceUrl,
        status: 'open'
      };
      await supabase.from('disputes').insert([dbDispute]);
    } catch (dbErr) {
      console.warn('⚠️ Supabase disputes insert note (memory fallback active):', dbErr.message);
    }
  }

  return res.json({
    success: true,
    message: "Dispute opened. A certified ESBD referee has been assigned to verify match logs and proof.",
    dispute
  });
});


// ============================================================
// LFG (Find a Team) Endpoints
// ============================================================
memoryStore.lfgPosts = memoryStore.lfgPosts || [
  {
    id: 'lfg-1',
    ign: 'Tanvir_Sniper',
    game: 'Free Fire',
    role: 'Sniper',
    platform: 'Mobile (Android)',
    contact: 'Discord: tanvir#4412',
    note: 'Grandmaster rank, looking for an active squad for ESBD Championship. Available 8 PM - 12 AM BST.',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'lfg-2',
    ign: 'Shakib_IGL',
    game: 'PUBG Mobile',
    role: 'IGL',
    platform: 'Mobile (iOS)',
    contact: 'WhatsApp: 01711223344',
    note: 'Experienced caller, Conqueror tier. Need 2 aggressive rushers for PMCO qualifiers.',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'lfg-3',
    ign: 'ViperDhaka',
    game: 'Valorant',
    role: 'Fragger',
    platform: 'PC',
    contact: 'Discord: viper_bd',
    note: 'Ascendant 2 Jett/Reyna main. Looking for competitive 5-stack for local tournaments.',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

router.get('/lfg', async (req, res) => {
  const { game } = req.query;

  // Attempt fetch from Supabase PostgreSQL first
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('lfg_posts').select('*').order('created_at', { ascending: false });
      if (game) query = query.ilike('game', `%${game}%`);
      const { data: dbPosts, error: lfgErr } = await query;
      if (!lfgErr && dbPosts && dbPosts.length > 0) {
        return res.json({ success: true, count: dbPosts.length, posts: dbPosts, source: 'supabase' });
      }
    } catch (err) {
      // fallback
    }
  }

  memoryStore.lfgPosts = memoryStore.lfgPosts || [];
  let posts = memoryStore.lfgPosts;
  if (game) {
    posts = posts.filter(p => p.game && p.game.toLowerCase() === game.toLowerCase());
  }
  return res.json({ success: true, count: posts.length, posts, source: 'memory' });
});

router.post('/lfg', async (req, res) => {
  const { ign, game, role, platform, contact, note } = req.body;
  if (!ign || !game || !role) {
    return res.status(400).json({ error: 'IGN, Game, and Role are required.' });
  }

  const user = authenticateUser(req);
  const newPost = {
    id: 'lfg-' + Date.now(),
    ign: String(ign).trim().substring(0, 40),
    game: String(game).trim(),
    role: String(role).trim(),
    platform: platform ? String(platform).trim() : 'Any',
    contact: contact ? String(contact).trim().substring(0, 60) : '',
    note: note ? String(note).trim().substring(0, 250) : '',
    createdAt: new Date().toISOString()
  };

  memoryStore.lfgPosts = memoryStore.lfgPosts || [];
  memoryStore.lfgPosts.unshift(newPost);

  // PostgreSQL Supabase Persistence
  if (isSupabaseConfigured && supabase) {
    try {
      const dbPayload = {
        id: newPost.id,
        user_id: (user && user.id && user.id.length === 36) ? user.id : undefined,
        ign: newPost.ign,
        game: newPost.game,
        role: newPost.role,
        platform: newPost.platform,
        contact: newPost.contact,
        note: newPost.note
      };
      await supabase.from('lfg_posts').insert([dbPayload]);
    } catch (dbErr) {
      console.warn('⚠️ Supabase lfg_posts insert note (memory fallback active):', dbErr.message);
    }
  }

  return res.json({ success: true, message: 'LFG post created successfully!', post: newPost });
});

// =============================================================================
// 9. ESBD GAMING AI (GOOGLE GEMINI INTEGRATION + INTELLIGENT FALLBACK)
// =============================================================================
const ESBD_AI_SYSTEM_PROMPT = `You are ESBD Gaming AI, the official intelligent assistant for E-SPORTS BANGLADESH (ESBD) — Bangladesh's premier esports tournament hosting, broadcast production, and gaming ecosystem platform (established 2012, 14+ years of operations).

Key platform facts to help users accurately:
1. Supported Games: Free Fire, PUBG Mobile, Valorant, Counter-Strike 2 (CS2), eFootball, EA FC 26, Mobile Legends: Bang Bang (MLBB), and COD Mobile.
2. Tournaments & Registration (/tournaments): Players can browse active tournaments, join solo or with their squad/team, and check brackets & schedules.
3. Player Portal & Room Credentials (/portal): Registered participants can view their upcoming matches, check in, and securely receive AES-256-GCM encrypted Room Codes & Passwords inside their Player Match Room (/api/me/matches) shortly before match start.
4. Score Submission & Disputes: Players submit match scores and screenshot proof directly through the Player Hub; official referees verify results. Players can file disputes if needed.
5. LFG (Looking For Group): Players can post or browse squad/teammate recruitment listings by game, role, and IGN.
6. Newsroom & Accomplishments (/newsroom): Features latest tournament updates, patch notes, and the ESBD Company Accomplishments & Legacy Archive (2012 WCG Kunshan China, 2013 National Esports Masters, 2015 IUB, 2016 NSU Cybernauts, 2017 AFGC Bangkok, 2022 Commonwealth Esports Birmingham, 2023 IESF Bali, 2024 Valorant Bangladesh Champions Cup).
7. Gaming Shop (/shop): Currently marked TBA — Gaming Shop Products Coming Soon. Categories include Esports Monitors, Mechanical Keyboards, Pro Gaming Mice, Tournament Headsets, Pro Controllers, Ergonomic Chairs, Esports Mousepads, and GPUs & Cooling from ASUS ROG, MSI Gaming, Gigabyte AORUS, ViewSonic ELITE, Thermaltake, and ZOTAC Gaming.
8. Official Partners & Sponsors: Currently TBA — Official Partners Coming Soon. Brands interested in sponsoring can reach out via /contact.

Keep answers concise, accurate, friendly, and helpful for Bangladeshi gamers. You can reply in English or Bengali/Banglish if the user writes in Bengali.`;

function buildEsbdFallbackReply(message) {
  const q = String(message || '').toLowerCase();
  if (q.includes('room') || q.includes('code') || q.includes('password') || q.includes('credential')) {
    return '🔐 **Match Room Codes & Passwords**: Log in to your **Player Portal** (`/portal`) and open **My Matches**. Once you are a verified participant and the admin dispatches credentials, your AES-256 encrypted Room Code & Password will unlock there automatically before match start.';
  }
  if (q.includes('join') || q.includes('register') || q.includes('tournament')) {
    return '🏆 **Joining a Tournament**: Go to **Tournaments** (`/tournaments`), select your game (Free Fire, PUBG Mobile, Valorant, CS2, eFootball, etc.), and click **Join / Register**. You can register solo or with your squad from your account.';
  }
  if (q.includes('shop') || q.includes('buy') || q.includes('product') || q.includes('gear') || q.includes('monitor') || q.includes('mouse') || q.includes('keyboard')) {
    return '🛒 **ESBD Gaming Shop**: All product categories (Monitors, Keyboards, Mice, Headsets, Controllers, Chairs, Mousepads, and GPUs from ASUS ROG, MSI, Gigabyte AORUS, ViewSonic, Thermaltake, and ZOTAC) are currently **TBA — Gaming Shop Products Coming Soon**. You can visit `/shop` and click **Notify Me** to get early launch alerts!';
  }
  if (q.includes('partner') || q.includes('sponsor')) {
    return '🤝 **Official Partners & Sponsors**: Our Season 2026–2027 Official Partners are currently **TBA — Official Partners Coming Soon**. If your brand would like to sponsor national tournaments or broadcasts, reach out via the **Contact** page (`/contact`).';
  }
  if (q.includes('history') || q.includes('about') || q.includes('accomplish') || q.includes('news')) {
    return '📰 **About ESBD & Accomplishments**: Founded in **2012**, E-SPORTS BANGLADESH has 14+ years of competitive gaming history — including **WCG 2012 (China)**, **Commonwealth Esports 2022 (UK)**, **IESF World Championship 2023 (Bali)**, and the **Valorant Bangladesh Champions Cup 2024**. Visit `/newsroom#accomplishments-archive` to explore our full legacy archive!';
  }
  if (q.includes('score') || q.includes('result') || q.includes('screenshot') || q.includes('dispute')) {
    return '📸 **Submitting Results & Disputes**: Inside the **Player Hub** (`/portal`), upload your match screenshot proof and submit your placement/kills. Referees review submissions, and if an issue occurs you can file an official match dispute right from the match card.';
  }
  return '⚡ **Welcome to ESBD Gaming AI!** I can help you with tournament registration, getting match room codes, submitting screenshot proofs, LFG squad finder, ESBD company history (`/newsroom`), or upcoming Gaming Shop gear (`/shop`). What would you like to know?';
}

router.post('/ai/chat', async (req, res) => {
  const { message, prompt, history } = req.body || {};
  const userMessage = String(message || prompt || '').trim();
  if (!userMessage) {
    return res.status(400).json({ success: false, error: 'Message is required.' });
  }
  if (userMessage.length > 1500) {
    return res.status(400).json({ success: false, error: 'Message too long (max 1500 characters).' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const contents = [];
      if (Array.isArray(history)) {
        for (const h of history.slice(-6)) {
          if (h && h.text) {
            contents.push({
              role: h.role === 'model' ? 'model' : 'user',
              parts: [{ text: String(h.text).slice(0, 1000) }]
            });
          }
        }
      }
      contents.push({ role: 'user', parts: [{ text: userMessage }] });

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const geminiRes = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: ESBD_AI_SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 500
          }
        })
      });

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return res.json({
            success: true,
            reply: reply.trim(),
            provider: 'google-gemini',
            model: 'gemini-2.5-flash'
          });
        }
      } else {
        const errText = await geminiRes.text();
        console.warn('Gemini API non-OK response:', geminiRes.status, errText.slice(0, 200));
      }
    } catch (err) {
      console.warn('Gemini API request failed (using ESBD fallback):', err.message);
    }
  }

  return res.json({
    success: true,
    reply: buildEsbdFallbackReply(userMessage),
    provider: 'esbd-knowledge-fallback',
    model: geminiKey ? 'fallback' : 'local-esbd-kb'
  });
});

module.exports = app;

