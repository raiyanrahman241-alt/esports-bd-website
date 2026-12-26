// Default High-Fidelity Data for E-SPORTS BANGLADESH
// Serves as seed data and instant zero-config fallback

const games = [
  {
    id: "free-fire",
    slug: "free-fire",
    title: "Free Fire",
    name: "Garena Free Fire",
    shortName: "Free Fire",
    genre: "Battle Royale",
    platform: "Mobile",
    bannerUrl: "/img/games/free-fire.png",
    iconUrl: "/img/games/free-fire.png",
    activeTournamentsCount: 2,
    rules: "4v4 Clash Squad or 48-Player BR. Mobile only (no emulators)."
  },
  {
    id: "pubg-mobile",
    slug: "pubg-mobile",
    title: "PUBG Mobile",
    name: "PUBG Mobile",
    shortName: "PUBG Mobile",
    genre: "Battle Royale",
    platform: "Mobile",
    bannerUrl: "/img/games/pubg-mobile.png",
    iconUrl: "/img/games/pubg-mobile.png",
    activeTournamentsCount: 2,
    rules: "Squad TPP. Erangel, Miramar & Sanhok rotations."
  },
  {
    id: "valorant",
    slug: "valorant",
    title: "Valorant",
    name: "Valorant",
    shortName: "Valorant",
    genre: "Tactical FPS",
    platform: "PC",
    bannerUrl: "/img/games/valorant.png",
    iconUrl: "/img/games/valorant.png",
    activeTournamentsCount: 1,
    rules: "5v5 Tournament Mode, Vanguard Anti-Cheat required."
  },
  {
    id: "cs2",
    slug: "cs2",
    title: "CS2",
    name: "Counter-Strike 2",
    shortName: "CS2",
    genre: "Tactical FPS",
    platform: "PC",
    bannerUrl: "/img/games/cs2.png",
    iconUrl: "/img/games/cs2.png",
    activeTournamentsCount: 1,
    rules: "5v5 Competitive MR12 with overtime."
  },
  {
    id: "efootball",
    slug: "efootball",
    title: "eFootball",
    name: "eFootball 2026",
    shortName: "eFootball",
    genre: "Sports Simulation",
    platform: "Cross-Platform",
    bannerUrl: "/img/games/efootball.png",
    iconUrl: "/img/games/efootball.png",
    activeTournamentsCount: 1,
    rules: "1v1 Exhibition, standard 10-minute match length."
  },
  {
    id: "mobile-legends",
    slug: "mobile-legends",
    title: "Mobile Legends",
    name: "Mobile Legends: Bang Bang",
    shortName: "MLBB",
    genre: "MOBA",
    platform: "Mobile",
    bannerUrl: "/img/games/mobile-legends.png",
    iconUrl: "/img/games/mobile-legends.png",
    activeTournamentsCount: 1,
    rules: "5v5 Custom Draft Pick."
  },
  {
    id: "honor-of-kings",
    slug: "honor-of-kings",
    title: "Honor of Kings",
    name: "Honor of Kings",
    shortName: "HOK",
    genre: "MOBA",
    platform: "Mobile",
    bannerUrl: "/img/games/honor-of-kings.png",
    iconUrl: "/img/games/honor-of-kings.png",
    activeTournamentsCount: 1,
    rules: "5v5 Standard Tournament Draft."
  },
  {
    id: "cod-mobile",
    slug: "cod-mobile",
    title: "Call of Duty: Mobile",
    name: "Call of Duty: Mobile",
    shortName: "CODM",
    genre: "FPS",
    platform: "Mobile",
    bannerUrl: "/img/games/cod-mobile.png",
    iconUrl: "/img/games/cod-mobile.png",
    activeTournamentsCount: 0,
    rules: "5v5 Search & Destroy + Hardpoint ruleset."
  }
];

const tournaments = [
  {
    id: "bsgl-2027",
    slug: "bsgl-2027",
    title: "Bangladesh Super Gaming League 2027 (BSGL)",
    shortTitle: "BSGL 2027 · 8 Titles",
    tagline: "8 esports titles · National online qualifiers, regional competitions, LAN playoffs and grand finals.",
    game: "Multi-Title (8 Titles)",
    gameId: "bsgl-2027",
    format: "group_playoff",
    status: "registration_open",
    prizePool: "BDT 25,00,000",
    prizePoolMinor: 250000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "Multi-Brand Sponsorship Opportunities",
    startDate: "2027-02-15T10:00:00.000Z",
    endDate: "2027-06-30T18:00:00.000Z",
    slots: 512,
    maxSlots: 512,
    registeredCount: 318,
    teamSize: 5,
    region: "Nationwide · Bangladesh",
    checkInMinutes: 30,
    bannerUrl: "/img/gallery/arena-stage.jpg",
    logoUrl: "/img/tournaments/bsgl-2027.svg",
    isMajor2027: true,
    seasonTag: "2027 MAJOR CIRCUIT",
    titles: ["Free Fire", "PUBG Mobile", "VALORANT", "CS2", "EA SPORTS FC", "KONAMI eFootball", "Mobile Legends", "Honor of Kings"],
    highlights: [
      "8 esports titles across PC, Mobile & Console",
      "National online qualifiers open across all 8 divisions of Bangladesh",
      "Regional competitions feeding divisional champions into Pro Brackets",
      "LAN playoffs and grand finals on main arena stage in Dhaka",
      "Multi-brand sponsorship opportunities & hardware partner activations"
    ],
    rules: [
      "8 official esports titles featured across PC, Mobile & Console divisions.",
      "Phase 1: National online qualifiers open to verified ESBD Bangladeshi rosters.",
      "Phase 2: Regional competitions crowning divisional seeds across Bangladesh.",
      "Phase 3: Live LAN playoffs and grand finals in Dhaka with full stage broadcast.",
      "Multi-brand sponsorship integrations and partner activations across every split."
    ],
    registeredTeams: [
      { id: "bsgl-t1", name: "Dhaka Dominators", tag: "DHK", captainIgn: "DHK_Kuro", checkedIn: true },
      { id: "bsgl-t2", name: "Chattogram Vipers", tag: "CTG", captainIgn: "CTG_Raze", checkedIn: true }
    ],
    bracket: {
      rounds: [
        {
          name: "National Online Qualifiers",
          matches: [
            { id: "m-bsgl-01", status: "scheduled", teamA: { name: "Dhaka Seed #1", score: 0 }, teamB: { name: "Chattogram Seed #1", score: 0 } }
          ]
        },
        {
          name: "LAN Playoffs & Grand Finals",
          matches: [
            { id: "m-bsgl-gf", status: "scheduled", teamA: { name: "Regional Winner A", score: 0 }, teamB: { name: "Regional Winner B", score: 0 } }
          ]
        }
      ]
    }
  },
  {
    id: "wcg-national-showdown-bd-2027",
    slug: "wcg-national-showdown-2027",
    title: "WCG National Showdown Bangladesh 2027",
    shortTitle: "WCG Bangladesh 2027",
    tagline: "Official WCG Bangladesh event concept · National gaming & creator competition with Team Bangladesh selection pathway.",
    game: "WCG Multi-Title & Creators",
    gameId: "wcg-2027",
    format: "group_playoff",
    status: "registration_open",
    prizePool: "BDT 15,00,000",
    prizePoolMinor: 150000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "WCG × ESBD Bangladesh",
    startDate: "2027-04-10T10:00:00.000Z",
    endDate: "2027-07-20T18:00:00.000Z",
    slots: 256,
    maxSlots: 256,
    registeredCount: 164,
    teamSize: 5,
    region: "National & International Pathway",
    checkInMinutes: 30,
    bannerUrl: "/img/events/wcg-2012.jpg",
    logoUrl: "/img/tournaments/wcg-bd-2027.svg",
    isMajor2027: true,
    seasonTag: "OFFICIAL WCG CONCEPT",
    titles: ["Pro National Circuit", "Creator Rumble", "International Qualifier"],
    highlights: [
      "Official WCG Bangladesh event concept executed by ESBD",
      "National gaming and creator competition uniting pros & top streamers",
      "Team Bangladesh selection/representation, subject to WCG format",
      "International exposure on the global World Cyber Games festival circuit",
      "Live multi-platform broadcast and brand activations"
    ],
    rules: [
      "Official World Cyber Games (WCG) Bangladesh National Showdown event concept.",
      "Combined national competitive brackets and Creator Showdown divisions.",
      "Team Bangladesh selection and international representation, subject to official WCG 2027 format.",
      "Global broadcast distribution with live studio desk, creator co-streams & brand activations."
    ],
    registeredTeams: [],
    bracket: {
      rounds: [
        {
          name: "National Showdown & Creator Rumble",
          matches: [
            { id: "m-wcg-01", status: "scheduled", teamA: { name: "National Roster A", score: 0 }, teamB: { name: "Creator All-Stars", score: 0 } }
          ]
        }
      ]
    }
  },
  {
    id: "valorant-cup-bangladesh-s2",
    slug: "valorant-cup-bangladesh-s2",
    title: "VALORANT Cup Bangladesh — Season 2",
    shortTitle: "VALORANT Cup S2",
    tagline: "National VALORANT competition · Open qualifiers, professional team playoffs & LAN grand finals.",
    game: "Valorant",
    gameId: "valorant",
    format: "double_elim",
    status: "registration_open",
    prizePool: "BDT 8,00,000",
    prizePoolMinor: 80000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "Publisher & Gaming Brand Partnerships",
    startDate: "2027-03-05T12:00:00.000Z",
    endDate: "2027-04-28T20:00:00.000Z",
    slots: 128,
    maxSlots: 128,
    registeredCount: 84,
    teamSize: 5,
    region: "Bangladesh · Riot Vanguard",
    checkInMinutes: 30,
    bannerUrl: "/img/events/valorant-cup-2024.jpg",
    logoUrl: "/img/tournaments/valorant-cup-s2.svg",
    isMajor2027: true,
    seasonTag: "SEASON 2 NATIONAL CUP",
    titles: ["5v5 Competitive", "Riot Vanguard", "LAN Grand Finals"],
    highlights: [
      "National VALORANT competition across Bangladesh",
      "Open qualifiers giving amateur & collegiate squads a direct shot",
      "Professional team playoffs in double-elimination BO3 series",
      "LAN grand finals staged live in Dhaka with BO5 championship showmatch",
      "Publisher and gaming brand partnerships across broadcast & arena"
    ],
    rules: [
      "National VALORANT 5v5 competition open to verified Bangladeshi teams.",
      "Phase 1: Open qualifiers feeding top rosters into the main bracket.",
      "Phase 2: Professional team playoffs (Double Elimination BO3).",
      "Phase 3: Live LAN grand finals in Dhaka with full stage production.",
      "Publisher-aligned rulebook with mandatory Riot Vanguard anti-cheat."
    ],
    registeredTeams: [
      { id: "vc2-t1", name: "Velocity Gaming BD", tag: "VLY", captainIgn: "Velocity_Aces", checkedIn: true },
      { id: "vc2-t2", name: "Fatal Strike", tag: "FS", captainIgn: "Fatal_Kyro", checkedIn: true }
    ],
    bracket: {
      rounds: [
        {
          name: "Pro Team Playoffs",
          matches: [
            { id: "m-vc2-01", status: "scheduled", teamA: { name: "Velocity Gaming BD", score: 0 }, teamB: { name: "Fatal Strike", score: 0 } }
          ]
        }
      ]
    }
  },
  {
    id: "afgc-bangladesh-2027",
    slug: "afgc-bangladesh-2027",
    title: "Asian Football Gaming Championship Bangladesh 2027 (AFGC)",
    shortTitle: "AFGC Bangladesh 2027",
    tagline: "EA SPORTS FC & KONAMI eFootball · PC, console & mobile national qualifiers with Asian-level pathway.",
    game: "EA SPORTS FC & eFootball",
    gameId: "efootball",
    format: "group_playoff",
    status: "registration_open",
    prizePool: "BDT 6,00,000",
    prizePoolMinor: 60000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "AFGC Continental Circuit",
    startDate: "2027-05-01T11:00:00.000Z",
    endDate: "2027-08-15T19:00:00.000Z",
    slots: 256,
    maxSlots: 256,
    registeredCount: 142,
    teamSize: 1,
    region: "Bangladesh → Asia Finals",
    checkInMinutes: 20,
    bannerUrl: "/img/events/afgc-2017.jpg",
    logoUrl: "/img/tournaments/afgc-bd-2027.svg",
    isMajor2027: true,
    seasonTag: "ASIAN QUALIFIER 2027",
    titles: ["EA SPORTS FC", "KONAMI eFootball", "PC · Console · Mobile"],
    highlights: [
      "EA SPORTS FC competition featuring 1v1 national title brackets",
      "KONAMI eFootball competition across console & mobile divisions",
      "PC, console and mobile opportunities under one unified football roof",
      "National qualifiers crowning official Bangladesh representatives",
      "Asian-level competitive pathway into AFGC continental showdowns"
    ],
    rules: [
      "Official EA SPORTS FC and KONAMI eFootball competitive tracks.",
      "Open PC, Console (PS5/Xbox), and Mobile competition divisions.",
      "National qualifiers across Bangladesh leading into National Finals.",
      "Champions advance along the Asian Football Gaming Championship (AFGC) pathway."
    ],
    registeredTeams: [],
    bracket: {
      rounds: [
        {
          name: "National Qualifiers (FC & eFootball)",
          matches: [
            { id: "m-afgc-01", status: "scheduled", teamA: { name: "EA FC Winner BD", score: 0 }, teamB: { name: "eFootball Winner BD", score: 0 } }
          ]
        }
      ]
    }
  },
  {
    id: "esbd-ff-pro-s4",
    slug: "free-fire-pro-league-s4",
    title: "ESBD Free Fire Pro League: Season 4",
    game: "Free Fire",
    gameId: "free-fire",
    format: "Battle Royale (Squad)",
    status: "live",
    prizePool: "BDT 1,50,000",
    prizePoolMinor: 15000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "ASUS ROG & UCC",
    startDate: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(),
    slots: 48,
    registeredCount: 48,
    bannerUrl: "/img/games/free-fire.png",
    rules: [
      "Must be a resident of Bangladesh.",
      "Mobile devices only. Tablets and emulators strictly forbidden.",
      "Custom room credentials delivered 15 minutes before lobby launch in Player Portal.",
      "All squad captains must join official ESBD Discord check-in channel."
    ],
    registeredTeams: [
      { id: "t1", name: "RedX Esports", tag: "REDX", captainIgn: "RedX_Vampire", checkedIn: true },
      { id: "t2", name: "Team Legion BD", tag: "LGN", captainIgn: "Legion_Ghost", checkedIn: true },
      { id: "t3", name: "Apex Predators", tag: "APX", captainIgn: "Apex_Sniper", checkedIn: true },
      { id: "t4", name: "Delta Force BD", tag: "DF", captainIgn: "Delta_Ruler", checkedIn: false }
    ],
    bracket: {
      rounds: [
        {
          name: "Semifinals",
          matches: [
            {
              id: "m-ff-01",
              status: "live",
              teamA: { name: "RedX Esports", score: 1 },
              teamB: { name: "Team Legion BD", score: 0 },
              roomCode: "ESBD-FF-492",
              roomPassword: "esbd"
            },
            {
              id: "m-ff-02",
              status: "scheduled",
              teamA: { name: "Apex Predators", score: 0 },
              teamB: { name: "Delta Force BD", score: 0 },
              roomCode: "ESBD-FF-493",
              roomPassword: "esbd"
            }
          ]
        },
        {
          name: "Grand Finals",
          matches: [
            {
              id: "m-ff-finals",
              status: "scheduled",
              teamA: { name: "TBD", score: 0 },
              teamB: { name: "TBD", score: 0 }
            }
          ]
        }
      ]
    }
  },
  {
    id: "esbd-val-inv-2026",
    slug: "valorant-champions-invitational",
    title: "Valorant Bangladesh Champions Invitational",
    game: "Valorant",
    gameId: "valorant",
    format: "Single Elimination (BO3)",
    status: "registration_open",
    prizePool: "BDT 2,50,000",
    prizePoolMinor: 25000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "Gigabyte AORUS & MSI",
    startDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString(),
    slots: 32,
    registeredCount: 28,
    bannerUrl: "/img/games/valorant.png",
    rules: [
      "Riot Vanguard must be active with no third-party overlays.",
      "Best of 3 series from Quarterfinals onwards.",
      "Map vetoes conducted on ESBD Match Console."
    ],
    registeredTeams: [
      { id: "tv1", name: "Velocity Gaming BD", tag: "VLY", captainIgn: "Velocity_Aces", checkedIn: false },
      { id: "tv2", name: "Fatal Strike", tag: "FS", captainIgn: "Fatal_Kyro", checkedIn: false }
    ],
    bracket: {
      rounds: [
        {
          name: "Quarterfinals",
          matches: [
            {
              id: "m-val-01",
              status: "scheduled",
              teamA: { name: "Velocity Gaming BD", score: 0 },
              teamB: { name: "Fatal Strike", score: 0 }
            }
          ]
        }
      ]
    }
  },
  {
    id: "esbd-pubgm-cup",
    slug: "pubg-mobile-national-cup",
    title: "PUBG Mobile National Showdown 2026",
    game: "PUBG Mobile",
    gameId: "pubg-mobile",
    format: "Battle Royale (Squad)",
    status: "registration_open",
    prizePool: "BDT 2,00,000",
    prizePoolMinor: 20000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "ViewSonic & ZOTAC",
    startDate: new Date(Date.now() + 9 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    slots: 64,
    registeredCount: 52,
    bannerUrl: "/img/games/pubg-mobile.png",
    rules: [
      "Official 10-point scoring matrix + 1 point per kill.",
      "Strict zero-tolerance on device bypassers or rooted ROMs."
    ],
    registeredTeams: []
  },
  {
    id: "esbd-cs2-masters",
    slug: "cs2-dhaka-masters-lan",
    title: "CS2 Dhaka Masters LAN Season 2",
    game: "CS2",
    gameId: "cs2",
    format: "Double Elimination",
    status: "registration_open",
    prizePool: "BDT 1,80,000",
    prizePoolMinor: 18000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "Thermaltake BD",
    startDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 18 * 24 * 3600 * 1000).toISOString(),
    slots: 16,
    registeredCount: 12,
    bannerUrl: "/img/games/cs2.png",
    rules: [
      "128-Tick tournament servers with VAC & custom server anti-cheat.",
      "LAN finals held in Dhaka."
    ],
    registeredTeams: []
  },
  {
    id: "esbd-efootball-cup",
    slug: "efootball-bangladesh-cup",
    title: "eFootball Bangladesh Open Championship",
    game: "eFootball",
    gameId: "efootball",
    format: "Single Elimination",
    status: "completed",
    prizePool: "BDT 80,000",
    prizePoolMinor: 8000000,
    currency: "BDT",
    entryFee: "Free",
    entryFeeMinor: 0,
    sponsor: "ESBD Official",
    startDate: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    slots: 64,
    registeredCount: 64,
    bannerUrl: "/img/games/efootball.png",
    rules: [
      "10-minute exhibition match. Extra time + penalties if tied."
    ],
    registeredTeams: []
  }
];

const stats = {
  totalPlayers: 85400,
  playersManaged: "85,000+",
  totalProjects: 1240,
  projectsDelivered: "1200+",
  lanExecutions: "200+",
  totalPrizeMinor: 2500000000,
  totalPrizeBDT: "2.5 Crore+",
  audienceReached: "2.5M+",
  companiesServed: "100+",
  activeTournaments: 4
};

const influencers = [
  {
    id: "mr-triple-r",
    name: "MrTripleR",
    handle: "@mrtripler",
    followersRank: 5800000,
    followersDisplay: "5.8M",
    avatarUrl: "/img/influencers/mr-triple-r.jpg",
    category: "mega",
    platforms: ["YouTube", "Facebook"],
    featured: true
  },
  {
    id: "itz-kabbo",
    name: "Itz Kabbo",
    handle: "@itzkabbo",
    followersRank: 4200000,
    followersDisplay: "4.2M",
    avatarUrl: "/img/influencers/itz-kabbo.jpg",
    category: "mega",
    platforms: ["YouTube", "Facebook", "Instagram"],
    featured: true
  },
  {
    id: "gaming-with-talha",
    name: "Gaming With Talha",
    handle: "@gamingwithtalha",
    followersRank: 2900000,
    followersDisplay: "2.9M",
    avatarUrl: "/img/influencers/gaming-with-talha.jpg",
    category: "macro",
    platforms: ["YouTube", "Facebook"],
    featured: true
  },
  {
    id: "gaming-with-zihad",
    name: "Gaming with Zihad",
    handle: "@gamingwithzihad",
    followersRank: 2400000,
    followersDisplay: "2.4M",
    avatarUrl: "/img/influencers/gaming-with-zihad.jpg",
    category: "macro",
    platforms: ["YouTube", "Facebook"],
    featured: true
  },
  {
    id: "roasted-gaming",
    name: "Roasted Gaming BD",
    handle: "@roastedgamingbd",
    followersRank: 1800000,
    followersDisplay: "1.8M",
    avatarUrl: "/img/influencers/roasted-gaming.jpg",
    category: "macro",
    platforms: ["YouTube"],
    featured: true
  },
  {
    id: "timeburnergg",
    name: "TimeBurner GG",
    handle: "@timeburnergg",
    followersRank: 950000,
    followersDisplay: "950K",
    avatarUrl: "/img/influencers/timeburnergg.jpg",
    category: "macro",
    platforms: ["YouTube", "Twitch"],
    featured: false
  },
  {
    id: "sinister-plays",
    name: "Sinister Plays",
    handle: "@sinisterplays",
    followersRank: 680000,
    followersDisplay: "680K",
    avatarUrl: "/img/influencers/sinister-plays.jpg",
    category: "macro",
    platforms: ["YouTube"],
    featured: false
  },
  {
    id: "arpon-plays-yt",
    name: "Arpon Plays",
    handle: "@arponplays",
    followersRank: 430000,
    followersDisplay: "430K",
    avatarUrl: "/img/influencers/arpon-plays-yt.jpg",
    category: "rising",
    platforms: ["YouTube"],
    featured: false
  },
  {
    id: "rzjax-gaming",
    name: "Rzjax Gaming",
    handle: "@rzjaxgaming",
    followersRank: 320000,
    followersDisplay: "320K",
    avatarUrl: "/img/influencers/rzjax-gaming.jpg",
    category: "rising",
    platforms: ["YouTube"],
    featured: false
  },
  {
    id: "apollo-gaming",
    name: "Apollo Gaming",
    handle: "@apollogaming",
    followersRank: 280000,
    followersDisplay: "280K",
    avatarUrl: "/img/influencers/apollo-gaming.jpg",
    category: "rising",
    platforms: ["YouTube"],
    featured: false
  }
];

const clients = [
  { id: "asus", name: "ASUS Republic of Gamers", category: "Hardware & Peripherals", logoUrl: "/img/clients/asus.png", websiteUrl: "https://rog.asus.com" },
  { id: "gigabyte", name: "Gigabyte AORUS", category: "Motherboards & GPUs", logoUrl: "/img/clients/gigabyte.png", websiteUrl: "https://www.aorus.com" },
  { id: "msi", name: "MSI Gaming", category: "Laptops & Monitors", logoUrl: "/img/clients/msi.png", websiteUrl: "https://www.msi.com" },
  { id: "thermaltake", name: "Thermaltake", category: "Cases & Liquid Cooling", logoUrl: "/img/clients/thermaltake.png", websiteUrl: "https://www.thermaltake.com" },
  { id: "viewsonic", name: "ViewSonic Gaming", category: "High-Refresh Displays", logoUrl: "/img/clients/viewsonic.png", websiteUrl: "https://www.viewsonic.com" },
  { id: "zotac", name: "ZOTAC Gaming", category: "GeForce Graphics", logoUrl: "/img/clients/zotac.png", websiteUrl: "https://www.zotac.com" }
];

const communities = [
  { id: "ff-bangladesh", name: "FreeFire Community of Bangladesh (3M+ Ecosystem)", gameId: "free-fire", gameSlug: "free-fire", gameIconUrl: "/img/games/free-fire.png", platform: "Garena Free Fire · 2026 Verified Reach", membersRank: 3000000, members: "3M+", tag: "OFFICIAL GROUP", link: "https://www.facebook.com/share/1CdTQ492wf/?mibextid=wwXIfr" },
  { id: "pubgm-bd", name: "PUBG Mobile Official Community Bangladesh", gameId: "pubg-mobile", gameSlug: "pubg-mobile", gameIconUrl: "/img/games/pubg-mobile.png", platform: "PUBG Mobile · 2026 Official Hub", membersRank: 1000000, members: "1M+", tag: "OFFICIAL HUB", link: "https://facebook.com/groups/esbd" },
  { id: "efootball-bd", name: "eFootball Community Bangladesh", gameId: "efootball", gameSlug: "efootball", gameIconUrl: "/img/games/efootball.png", platform: "KONAMI eFootball · 2026 FB Alliance", membersRank: 500000, members: "500K+", tag: "FB ALLIANCE", link: "https://www.facebook.com/share/1ADc4dixxz/?mibextid=wwXIfr" },
  { id: "coc-bd", name: "Clash of Clan Community of Bangladesh", gameId: "clash-of-clans", gameSlug: "clash-of-clans", gameIconUrl: "/img/games/clash-of-clans.png", platform: "Clash of Clans · 2026 Community", membersRank: 300000, members: "300K+", tag: "COMMUNITY", link: "https://facebook.com/groups/esbd" },
  { id: "hok-bd", name: "Honor of Kings Community Bangladesh", gameId: "honor-of-kings", gameSlug: "honor-of-kings", gameIconUrl: "/img/games/honor-of-kings.png", platform: "Honor of Kings · 2026 MOBA Hub", membersRank: 200000, members: "200K+", tag: "OFFICIAL HUB", link: "https://facebook.com/groups/esbd" },
  { id: "mlbb-bd", name: "Mobile Legends Bang Bang community Bangladesh", gameId: "mobile-legends", gameSlug: "mobile-legends", gameIconUrl: "/img/games/mobile-legends.png", platform: "Mobile Legends · 2026 Arena Hub", membersRank: 200000, members: "200K+", tag: "ARENA HUB", link: "https://facebook.com/groups/esbd" },
  { id: "valorant-bd-100k", name: "Valorant Community of Bangladesh", gameId: "valorant", gameSlug: "valorant", gameIconUrl: "/img/games/valorant.png", platform: "Valorant · 2026 Verified Discord", membersRank: 100000, members: "100K+", tag: "VERIFIED DISCORD", link: "https://www.facebook.com/share/1FUN76A1si/?mibextid=wwXIfr" },
  { id: "valorant-bd-65k", name: "Valorant Community Bangladesh", gameId: "valorant", gameSlug: "valorant", gameIconUrl: "/img/games/valorant.png", platform: "Valorant · 2026 Tournament Hub", membersRank: 65000, members: "65K+", tag: "TOURNAMENT HUB", link: "https://discord.gg/esbd" },
  { id: "fifa-bd", name: "FIFA / EA FC Players of Bangladesh", gameId: "ea-fc26", gameSlug: "efootball", gameIconUrl: "/img/games/ea-fc26.png", platform: "EA Sports FC 26 · Console League", membersRank: 26000, members: "26K+", tag: "CONSOLE LEAGUE", link: "https://www.facebook.com/share/1ADc4dixxz/?mibextid=wwXIfr" },
  { id: "codm-bd", name: "Call of Duty: Mobile Bangladesh", gameId: "cod-mobile", gameSlug: "cod-mobile", gameIconUrl: "/img/games/cod-mobile.png", platform: "COD Mobile · 2026 Official Hub", membersRank: 20000, members: "20K+", tag: "MOBILE FPS", link: "https://facebook.com/groups/esbd" },
  { id: "pubg-pc-bd", name: "PUBG Battlegrounds Community Bangladesh", gameId: "pubg-pc", gameSlug: "pubg-mobile", gameIconUrl: "/img/games/pubg-pc.svg", platform: "PUBG: Battlegrounds · PC Squad", membersRank: 20000, members: "20K+", tag: "PC SQUAD", link: "https://facebook.com/groups/esbd" },
  { id: "marvel-rivals-bd", name: "Marvel Rivals Community Bangladesh", gameId: "marvel-rivals", gameIconUrl: "/img/games/marvel-rivals.svg", platform: "Marvel Rivals · Hero Shooter", membersRank: 20000, members: "20K+", tag: "HERO SHOOTER", link: "https://facebook.com/groups/esbd" },
  { id: "dota-bd", name: "DOTA Bangladesh", gameId: "dota2", gameIconUrl: "/img/games/dota2.svg", platform: "DOTA · MOBA Guild", membersRank: 20000, members: "20K+", tag: "MOBA GUILD", link: "https://facebook.com/groups/esbd" },
  { id: "dota2-bd", name: "DOTA 2 Community of Bangladesh", gameId: "dota2", gameIconUrl: "/img/games/dota2.svg", platform: "DOTA 2 · Steam Hub", membersRank: 15000, members: "15K+", tag: "STEAM HUB", link: "https://facebook.com/groups/esbd" },
  { id: "csgo-bd", name: "CS2 / CS-GO Community Bangladesh", gameId: "cs2", gameSlug: "cs2", gameIconUrl: "/img/games/cs2.png", platform: "Counter-Strike 2 · Tactical FPS", membersRank: 11000, members: "11K+", tag: "TACTICAL FPS", link: "https://facebook.com/groups/esbd" },
  { id: "ps4-xbox-bd", name: "PS4 & Xbox Community Bangladesh", gameId: "ps4-xbox", gameIconUrl: "/img/games/ps4-xbox.svg", platform: "PS4 & Xbox · Cross-Platform", membersRank: 15000, members: "15K+", tag: "CROSS-PLATFORM", link: "https://facebook.com/groups/esbd" },
  { id: "fifa-ps-bd", name: "FIFA PlayStation Community (Bangladesh)", gameId: "ea-fc26", gameSlug: "efootball", gameIconUrl: "/img/games/ea-fc26.png", platform: "EA Sports FC / FIFA · PlayStation", membersRank: 10000, members: "10K+", tag: "PLAYSTATION", link: "https://facebook.com/groups/esbd" },
  { id: "cod-wz-bd", name: "Call of Duty War Zone Bangladesh", gameId: "cod-warzone", gameSlug: "cod-mobile", gameIconUrl: "/img/games/cod-warzone.svg", platform: "Call of Duty: Warzone · Warzone Hub", membersRank: 3000, members: "3K+", tag: "WARZONE HUB", link: "https://facebook.com/groups/esbd" },
  { id: "ea-fifa-bd", name: "EA Sports FIFA Bangladesh", gameId: "ea-fc26", gameSlug: "efootball", gameIconUrl: "/img/games/ea-fc26.png", platform: "EA Sports FC / FIFA · Pro Players", membersRank: 2000, members: "2K+", tag: "PRO PLAYERS", link: "https://facebook.com/groups/esbd" },
  { id: "fifa-pro-clubs-bd", name: "FIFA PRO CLUBS (BANGLADESH)", gameId: "ea-fc26", gameSlug: "efootball", gameIconUrl: "/img/games/ea-fc26.png", platform: "EA Sports FC / FIFA · 11v11 Clubs", membersRank: 2000, members: "2K+", tag: "11v11 CLUBS", link: "https://facebook.com/groups/esbd" },
  { id: "afgc-bd", name: "Asian Football Gaming Championship - AFGC Bangladesh", gameId: "efootball", gameSlug: "efootball", gameIconUrl: "/img/games/efootball.png", platform: "eFootball · Global Qualifier", membersRank: 1000, members: "1K+", tag: "GLOBAL QUALIFIER", link: "https://www.facebook.com/share/1CdTQ492wf/?mibextid=wwXIfr" }
];

const milestones = [
  { id: "wcg-2012", year: "2012", title: "World Cyber Games (WCG) Bangladesh Representation", location: "Kunshan, China", category: "Global Stage", blurb: "Organized national qualifiers and represented Bangladesh at the pinnacle of global competitive gaming in Kunshan, China.", description: "Organized and represented Bangladesh at the pinnacle of global competitive gaming in Kunshan, China.", imageUrl: "/img/events/wcg-2012.jpg" },
  { id: "esports-masters-2013", year: "2013", title: "National Esports Masters Arena", location: "Dhaka, Bangladesh", category: "National LAN", blurb: "Country-wide multi-title championship uniting Bangladesh's top competitive PC gaming clans in Dhaka.", description: "Country-wide multi-title championship uniting top PC gaming clans in Dhaka.", imageUrl: "/img/events/esports-masters-2013.jpg" },
  { id: "iub-intra-2015", year: "2015", title: "IUB Intra University Esports Championship", location: "Independent University, Dhaka", category: "Collegiate", blurb: "First sanctioned collegiate esports championship in Bangladesh backed by official hardware sponsors.", description: "First sanctioned collegiate championship with official hardware sponsors.", imageUrl: "/img/events/iub-intra-2015.jpg" },
  { id: "nsu-cybernauts-2016", year: "2016", title: "NSU Cybernauts Inter-University LAN", location: "North South University, Dhaka", category: "Collegiate", blurb: "Record-breaking campus LAN championship with 1,200+ student competitors and national broadcast coverage.", description: "Record-breaking campus LAN with 1,200+ competitors and national media coverage.", imageUrl: "/img/events/nsu-cybernauts-2016.jpg" },
  { id: "afgc-2017", year: "2017", title: "Asian Football Gaming Championship Qualifier", location: "Dhaka → Bangkok Finals", category: "International", blurb: "Hosted official national qualifiers and sent the Bangladesh champion to compete at the AFGC Finals in Bangkok.", description: "Sent the Bangladesh national champion to represent in the AFGC Finals in Bangkok.", imageUrl: "/img/events/afgc-2017-work.jpg" },
  { id: "commonwealth-2022", year: "2022", title: "Commonwealth Esports Championship Representation", location: "Birmingham, United Kingdom", category: "Global Stage", blurb: "Selected, trained, and fielded Team Bangladesh at the historic Commonwealth Esports Championships in Birmingham.", description: "Selected and fielded team Bangladesh at the Commonwealth Esports Championships in Birmingham.", imageUrl: "/img/events/commonwealth-2022.jpg" },
  { id: "bali-2023", year: "2023", title: "IESF World Esports Championship Bali", location: "Bali, Indonesia", category: "World Stage", blurb: "Official Bangladesh national delegation in Bali for the global IESF World Esports Championship showdown.", description: "Official Bangladesh delegation in Bali for the global IESF showdown.", imageUrl: "/img/events/bali-2023.jpg" },
  { id: "valorant-cup-2024", year: "2024", title: "Valorant Bangladesh Champions Cup", location: "Dhaka Main Stage", category: "Arena LAN", blurb: "Sold-out LAN stage with 500,000 BDT prize pool, live broadcasted to 250K+ concurrent viewers.", description: "Sold-out LAN stage with 500,000 BDT prize pool, live broadcasted to 250K concurrents.", imageUrl: "/img/events/valorant-cup-2024.jpg" }
];

const gallery = [
  { id: "gal-1", caption: "Championship Stage & LED Visuals", title: "Championship Stage & LED Visuals", tag: "Stage · Valorant Champions Cup", category: "Stage", imageUrl: "/img/gallery/arena-stage.jpg", eventName: "Valorant Champions Cup" },
  { id: "gal-2", caption: "Live Crowd & Audience Waves", title: "Live Crowd & Audience Waves", tag: "Crowd · Esports Masters Finals", category: "Crowd", imageUrl: "/img/gallery/crowd.jpg", eventName: "Esports Masters Finals" },
  { id: "gal-3", caption: "Grand Trophy & Medal Ceremony", title: "Grand Trophy & Medal Ceremony", tag: "Awards · National Championship", category: "Awards", imageUrl: "/img/gallery/award.jpg", eventName: "National Championship" },
  { id: "gal-4", caption: "50-Seat High-Performance LAN Hall", title: "50-Seat High-Performance LAN Hall", tag: "LAN Hall · NSU Cybernauts", category: "LAN Hall", imageUrl: "/img/gallery/lan-hall.jpg", eventName: "NSU Cybernauts" },
  { id: "gal-5", caption: "Broadcast Booth & Caster Setup", title: "Broadcast Booth & Caster Setup", tag: "Production · ESBD Live Studio", category: "Production", imageUrl: "/img/gallery/led-booth.jpg", eventName: "ESBD Live Studio" },
  { id: "gal-6", caption: "Team Bangladesh at World Finals", title: "Team Bangladesh at World Finals", tag: "World Stage · IESF Bali", category: "National Team", imageUrl: "/img/gallery/team-bali.jpg", eventName: "IESF World Championship Bali" },
  { id: "gal-7", caption: "National Stadium & Partner Flags", title: "National Stadium & Partner Flags", tag: "Arena · National Finals", category: "Arena", imageUrl: "/img/gallery/stadium-flags.jpg", eventName: "National Finals" },
  { id: "gal-8", caption: "CS2 Tactical LAN Match Grid", title: "CS2 Tactical LAN Match Grid", tag: "CS2 · Masters Arena", category: "FPS LAN", imageUrl: "/img/gallery/cs2-grid.jpg", eventName: "CS2 Masters" },
  { id: "gal-9", caption: "PUBG Mobile Pro Lobby Stage", title: "PUBG Mobile Pro Lobby Stage", tag: "PUBGM · National Qualifiers", category: "Mobile Esports", imageUrl: "/img/gallery/pubg-grid.jpg", eventName: "PUBG Mobile Championship" },
  { id: "gal-10", caption: "On-Ground Brand Activation Booth", title: "On-Ground Brand Activation Booth", tag: "Activation · Campus Tour", category: "Activation", imageUrl: "/img/gallery/activation.jpg", eventName: "Campus Activation" },
  { id: "gal-11", caption: "Esports Industry & Community Forum", title: "Esports Industry & Community Forum", tag: "Summit · Dhaka Forum", category: "Forum", imageUrl: "/img/gallery/forum.jpg", eventName: "ESBD Industry Forum" },
  { id: "gal-12", caption: "Dedicated High-FPS Training Lab", title: "Dedicated High-FPS Training Lab", tag: "Bootcamp · Pro LAN Lab", category: "Training Lab", imageUrl: "/img/gallery/lan-lab.jpg", eventName: "ESBD Pro Lab" },
  { id: "gal-13", caption: "TVLC Grand Championship Stage", title: "TVLC Grand Championship Stage", tag: "Broadcast · TVLC Finals", category: "Stage", imageUrl: "/img/gallery/tvlc-stage.jpg", eventName: "TVLC Championship" }
];

const staff = [
  // LEADERSHIP / OUR TEAM (CEO & FOUNDER + AMBASSADORS)
  {
    id: "sumit-s-ron",
    name: "SUMIT SAHA RON",
    displayName: "SUMIT S RON",
    role: "CEO & FOUNDER",
    secondaryRole: "Country Head — Let's Game Now (LGN) Bangladesh",
    tagline: "The Architect of Bangladesh's Esports Ecosystem",
    kind: "team",
    tier: "founder",
    avatarUrl: "/img/team/sumit-s-ron-circle.jpg",
    imageUrl: "/img/team/sumit-s-ron-circle.jpg",
    portfolioImageUrl: "/img/team/sumit-s-ron.jpg",
    location: "Dhaka, Bangladesh",
    email: "sumit@e-sportsbd.com",
    phone: "+880 1892 575999",
    activeSince: "2009 (ESBD Founded 2012)",
    socials: {
      facebook: "https://www.facebook.com/THe.Ro9/",
      facebookGroup: "https://www.facebook.com/share/1FUN76A1si/?mibextid=wwXIfr",
      instagram: "https://www.instagram.com/sumit_s_ron?lqvp=dHF3cDlpY2R2dHI5",
      linkedin: "https://www.linkedin.com/in/sumitsron/"
    },
    bio: "Sumit isn't just a former champion—he's a builder. A former professional FIFA player active since 2009 and CEO & Founder of E-SPORTS BANGLADESH since 2012, he brings the mindset of a top athlete into running 100+ high-impact tournaments, shaping campus & creator communities, and positioning Bangladesh shoulder-to-shoulder with Asia's leading esports hubs.",
    highlights: [
      "CEO & Founder of E-SPORTS BANGLADESH (Since 2012) & Country Head at Let's Game Now (LGN) Bangladesh",
      "Official Delegate & Coach for Team Bangladesh — Commonwealth Esports Championship, Birmingham, UK (2022)",
      "1st Asian Speaker & Bangladesh Representative — Esports Summit Atlanta, USA (2023) with NASEF, DreamHack & Lenovo",
      "World Cyber Games (WCG) collaborator since 2012 — WCG Creator Rumble & South Asia 2026 initiatives",
      "Delivered 100+ Major LAN & Online Tournaments: DWGC 2017 (1,000+ LAN gamers), Valorant Cup BD, National Telco Warfare 2024, AFGC, NSU Cybernauts",
      "International LGN execution: Virtual Bundesliga India (2019), eISL Season 3 Grand Finals Mumbai, Acer Gaming League (5 seasons), Bengal Gaming League, Flipkart Pro Gaming (1.47M YT views)"
    ],
    stats: [
      { label: "Active Since", value: "2009" },
      { label: "Major Tournaments", value: "100+" },
      { label: "Global Stages", value: "18+ Countries" },
      { label: "Campus Hubs", value: "11+ Universities" }
    ]
  },
  // ESBD TEAM AMBASSADORS
  {
    id: "md-shoikot-islam",
    name: "MD. SHOIKOT ISLAM",
    role: "ESBD Ambassador",
    handle: "ITZ KABBO",
    specialty: "Free Fire Icon · 4.2M+ Reach",
    kind: "ambassador",
    tier: "ambassador",
    avatarUrl: "/img/team/md-shoikot-islam.jpg",
    imageUrl: "/img/team/md-shoikot-islam.jpg",
    bio: "Official ESBD Team Ambassador & premier Free Fire creator uniting millions across Bangladesh's battle royale communities, headline LAN watch-parties, and national qualifiers."
  },
  {
    id: "noyon-hossain",
    name: "NOYON HOSSAIN",
    role: "ESBD Ambassador",
    handle: "APOLLO GAMING",
    specialty: "Grassroots & Youth Competitive",
    kind: "ambassador",
    tier: "ambassador",
    avatarUrl: "/img/team/noyon-hossain.jpg",
    imageUrl: "/img/team/noyon-hossain.jpg",
    bio: "Official ESBD Team Ambassador representing Apollo Gaming, driving grassroots community tournaments, collegiate qualifiers, and next-gen Bangladeshi player development."
  },
  {
    id: "md-rayhan",
    name: "MD. RAYHAN",
    role: "ESBD Ambassador",
    handle: "HEADSHOT KING",
    specialty: "FPS Marksman & Broadcast Analyst",
    kind: "ambassador",
    tier: "ambassador",
    avatarUrl: "/img/team/md-rayhan.jpg",
    imageUrl: "/img/team/md-rayhan.jpg",
    bio: "Official ESBD Team Ambassador, celebrated as Headshot King for competitive sharpshooting, mechanical skill showcases, and live championship broadcast analysis."
  },
  {
    id: "md-tanvir-ahmed",
    name: "MD. TANVIR AHMED",
    role: "ESBD Ambassador",
    handle: "TIMEBURNERGG",
    specialty: "Pro Roster Mentor · 950K+ Reach",
    kind: "ambassador",
    tier: "ambassador",
    avatarUrl: "/img/team/md-tanvir-ahmed.jpg",
    imageUrl: "/img/team/md-tanvir-ahmed.jpg",
    bio: "Official ESBD Team Ambassador & veteran creator TimeBurnerGG, mentoring emerging competitive rosters, university esports clubs, and national LAN champions."
  }
];

const services = [
  {
    id: "ops",
    number: "01",
    title: "Tournament Operations & League Execution",
    description: "Turnkey tournament hosting for brands, publishers, and collegiate leagues with refereeing, server automation, and rule enforcement.",
    features: ["Automated Brackets & Anti-Cheat", "LAN & Online Hybrid Tournaments", "Real-Time Room Management", "Player Check-in & Disputes"]
  },
  {
    id: "broadcast",
    number: "02",
    title: "Broadcast Production & Live Stage Direction",
    description: "Broadcast-grade multi-stream production in 4K with AR graphics, dynamic replay systems, casters, and stadium LED video feeds.",
    features: ["Custom 3D Virtual Studios", "Caster & Analyst Desks", "Simulcast to YT, FB & Twitch", "Spectator HUD Customization"]
  },
  {
    id: "influencer",
    number: "03",
    title: "Influencer Marketing & Creator Networks",
    description: "Direct access to 50M+ combined gaming audience across Bangladesh through verified creator collaborations and live appearances.",
    features: ["Creator Roster Activation", "Sponsored Showmatches & Streams", "Live Event Meet & Greets", "ROI & Engagement Analytics"]
  },
  {
    id: "activations",
    number: "04",
    title: "Brand Activations & Expo Stadium Booths",
    description: "High-impact experiential marketing booths, experience zones, and campus tours designed to put products directly in gamers hands.",
    features: ["Interactive Gaming Pods", "Cosplay Competitions & Swag", "On-Ground Product Launches", "Lead & User Acquisition"]
  }
];

const leaderboard = [
  {
    userId: "u-lb-1",
    rank: 1,
    game: "Free Fire",
    gameId: "free-fire",
    teamName: "RedX Esports",
    ign: "RedX_Vampire",
    displayName: "Tanvir Vampire",
    city: "Dhaka",
    points: 2850,
    wins: 42,
    titles: 4,
    played: 50,
    matchesPlayed: 50,
    earningsBDT: "4,50,000",
    earningsMinor: 45000000,
    avatarUrl: "/img/influencers/mr-triple-r.jpg",
    badge: "Champion"
  },
  {
    userId: "u-lb-2",
    rank: 2,
    game: "Free Fire",
    gameId: "free-fire",
    teamName: "Team Legion BD",
    ign: "Legion_Ghost",
    displayName: "Rashed Ghost",
    city: "Chittagong",
    points: 2620,
    wins: 38,
    titles: 3,
    played: 50,
    matchesPlayed: 50,
    earningsBDT: "3,20,000",
    earningsMinor: 32000000,
    avatarUrl: "/img/influencers/itz-kabbo.jpg",
    badge: "Elite"
  },
  {
    userId: "u-lb-3",
    rank: 3,
    game: "Free Fire",
    gameId: "free-fire",
    teamName: "Apex Predators",
    ign: "Apex_Sniper",
    displayName: "Shohel Sniper",
    city: "Sylhet",
    points: 2410,
    wins: 34,
    titles: 2,
    played: 48,
    matchesPlayed: 48,
    earningsBDT: "2,40,000",
    earningsMinor: 24000000,
    avatarUrl: "/img/influencers/gaming-with-talha.jpg",
    badge: "Pro"
  },
  {
    userId: "u-lb-4",
    rank: 4,
    game: "Valorant",
    gameId: "valorant",
    teamName: "Velocity Gaming BD",
    ign: "Velocity_Aces",
    displayName: "Aces Rahman",
    city: "Dhaka",
    points: 2350,
    wins: 29,
    titles: 3,
    played: 35,
    matchesPlayed: 35,
    earningsBDT: "3,00,000",
    earningsMinor: 30000000,
    avatarUrl: "/img/influencers/gaming-with-zihad.jpg",
    badge: "Radiant"
  },
  {
    userId: "u-lb-5",
    rank: 5,
    game: "Valorant",
    gameId: "valorant",
    teamName: "Fatal Strike",
    ign: "Fatal_Kyro",
    displayName: "Kyro Ahmed",
    city: "Rajshahi",
    points: 2180,
    wins: 26,
    titles: 2,
    played: 35,
    matchesPlayed: 35,
    earningsBDT: "2,00,000",
    earningsMinor: 20000000,
    avatarUrl: "/img/influencers/roasted-gaming.jpg",
    badge: "Immortal"
  },
  {
    userId: "u-lb-6",
    rank: 6,
    game: "PUBG Mobile",
    gameId: "pubg-mobile",
    teamName: "A1 Esports BD",
    ign: "A1_Raider",
    displayName: "Raider Khan",
    city: "Dhaka",
    points: 2740,
    wins: 39,
    titles: 4,
    played: 45,
    matchesPlayed: 45,
    earningsBDT: "3,80,000",
    earningsMinor: 38000000,
    avatarUrl: "/img/influencers/sinister-plays.jpg",
    badge: "Conqueror"
  },
  {
    userId: "u-lb-7",
    rank: 7,
    game: "CS2",
    gameId: "cs2",
    teamName: "Dhaka Knights",
    ign: "DK_Headshot",
    displayName: "Headshot Hasan",
    city: "Khulna",
    points: 1980,
    wins: 24,
    titles: 2,
    played: 30,
    matchesPlayed: 30,
    earningsBDT: "1,80,000",
    earningsMinor: 18000000,
    avatarUrl: "/img/influencers/timeburnergg.jpg",
    badge: "Global"
  }
];

const news = [
  {
    id: "news-ffws-2026",
    slug: "ffws-2026-bangladesh-qualifiers",
    title: "FFWS 2026 Bangladesh National Qualifiers: 48 Elite Squads Set to Battle for Regional Slot",
    gameId: "free-fire",
    gameTitle: "Free Fire",
    category: "Championship",
    author: "ESBD Editorial Staff",
    readTime: "3 min read",
    publishedAt: "2026-09-28T18:00:00.000Z",
    summary: "The roadmap to the Free Fire World Series kicks off in Dhaka with 48 registered squads competing across online group stages and a sold-out LAN grand final.",
    imageUrl: "/img/games/free-fire.png",
    featured: true,
    content: "E-SPORTS BANGLADESH today officially unveiled the operational blueprint for the FFWS 2026 Bangladesh Qualifiers. Over 48 squads, verified through competitive ID checks and automated anti-cheat screenings, will lock horns over four weekends of non-stop Battle Royale action. Top performers advance directly to the South Asian Regional Finals. All matches will be broadcasted live in 1080p60 on ESBD YouTube and Facebook channels."
  },
  {
    id: "news-pmgc-2026",
    slug: "pmgc-south-asia-bangladesh-roster",
    title: "PMGC South Asia Prelims: Bangladesh National Contenders Confirm Active Starting Roster",
    gameId: "pubg-mobile",
    gameTitle: "PUBG Mobile",
    category: "Roster News",
    author: "Gazi Rahman",
    readTime: "4 min read",
    publishedAt: "2026-09-27T14:30:00.000Z",
    summary: "Leading PUBG Mobile organizations in Bangladesh finalize their tactical rosters ahead of the high-stakes South Asia Prelims hosted under ESBD officiating.",
    imageUrl: "/img/games/pubg-mobile.png",
    featured: true,
    content: "With the international competitive window fast approaching, Bangladesh's top 16 PUBG Mobile teams have locked their official starting lineups. ESBD tournament referees have validated player credentials, ensuring zero emulator infringements and compliance with PMGC standard operating rules. Erangel and Miramar rotations will determine the top two teams representing Bangladesh internationally."
  },
  {
    id: "news-valorant-cup",
    slug: "valorant-champions-cup-bangladesh-2026",
    title: "Valorant Champions Cup 2026: 500,000 BDT Prize Pool Announced with Vanguard LAN Setup",
    gameId: "valorant",
    gameTitle: "Valorant",
    category: "Tournament Alert",
    author: "Sumit S Ron",
    readTime: "3 min read",
    publishedAt: "2026-09-26T12:00:00.000Z",
    summary: "Registration opens for the 500,000 BDT Valorant Champions Cup, featuring dedicated high-tick tournament servers and official Riot Vanguard hardware validation.",
    imageUrl: "/img/games/valorant.png",
    featured: true,
    content: "Tactical FPS enthusiasts have a new benchmark to aim for as ESBD announces the Valorant Champions Cup 2026. Armed with a 500,000 BDT prize pool, the competition welcomes teams from universities, amateur leagues, and pro clans. The LAN playoffs will take place on dedicated 128-tick tournament clients powered by ASUS ROG and ZOTAC Gaming rigs."
  },
  {
    id: "news-cs2-major",
    slug: "esbd-cs2-autumn-major-lan",
    title: "ESBD CS2 Autumn Major LAN: 120-FPS Arena Matchups & Server Specs Detailed",
    gameId: "cs2",
    gameTitle: "CS2",
    category: "LAN Event",
    author: "Md. Mahdiul Alam",
    readTime: "2 min read",
    publishedAt: "2026-09-25T16:00:00.000Z",
    summary: "Dhaka's premier Counter-Strike 2 clans prepare for an intensive MR12 bracket executed inside the ESBD 50-Seat High-Performance LAN Hall.",
    imageUrl: "/img/games/cs2.png",
    featured: false,
    content: "The ESBD CS2 Autumn Major returns to Dhaka's premier LAN stadium. Featuring strict sub-tick consistency, high-refresh 240Hz ViewSonic ELITE monitors, and soundproof tournament booths, this tournament represents the absolute pinnacle of PC esports production in Bangladesh."
  },
  {
    id: "news-afgc-trials",
    slug: "efootball-afgc-bangkok-trials-commence",
    title: "Asian Football Gaming Championship (AFGC): National Trials Commencing for Bangkok Finals",
    gameId: "efootball",
    gameTitle: "eFootball",
    category: "Global Qualifier",
    author: "Taksib Amin Khan",
    readTime: "3 min read",
    publishedAt: "2026-09-24T11:00:00.000Z",
    summary: "Following Bangladesh's historic AFGC legacy since 2017, ESBD opens nationwide 1v1 console & mobile trials to select the national champion.",
    imageUrl: "/img/events/afgc-2017.jpg",
    featured: false,
    content: "ESBD is proud to reignite the national qualification campaign for the Asian Football Gaming Championship (AFGC). Console and cross-platform competitors will face off in rigorous double-elimination brackets. The champion will receive full flight sponsorships, accommodation, and official jersey kits for the Bangkok Asian showdown."
  },
  {
    id: "news-mlbb-super-league",
    slug: "mlbb-dhaka-super-league-32-clans",
    title: "MLBB Dhaka Super League: 32 Clans Locked for Championship Bracket",
    gameId: "mobile-legends",
    gameTitle: "Mobile Legends",
    category: "MOBA League",
    author: "ESBD Editorial Staff",
    readTime: "2 min read",
    publishedAt: "2026-09-23T19:00:00.000Z",
    summary: "Mobile Legends Bang Bang community in Bangladesh reaches unprecedented heights as 32 verified clans enter the official draft pick playoffs.",
    imageUrl: "/img/games/mobile-legends.png",
    featured: false,
    content: "With over 200,000 active community members in Bangladesh, MLBB continues its explosive ascent. The Dhaka Super League introduces a multi-tier draft format with professional caster analysis and MVP leaderboards on the ESBD portal."
  },
  {
    id: "news-marvel-rivals",
    slug: "marvel-rivals-esbd-invitational",
    title: "Marvel Rivals Competitive Debut in Bangladesh: Closed Stage Invitational Announced",
    gameId: "valorant",
    gameTitle: "Marvel Rivals",
    category: "New Title",
    author: "Sumit S Ron",
    readTime: "3 min read",
    publishedAt: "2026-09-22T15:00:00.000Z",
    summary: "ESBD expands its roster of official tournament titles with the Marvel Rivals Bangladesh Invitational, uniting 20K+ enthusiastic players.",
    imageUrl: "/img/games/valorant.png",
    featured: false,
    content: "In response to phenomenal grassroots demand from 20,000+ local players, ESBD is launching the inaugural Marvel Rivals Community Cup. Hero bans, dynamic environment destruction, and fast-paced 6v6 synergies will be streamed live from the ESBD studio."
  },
  {
    id: "news-hardware-expo",
    slug: "hardware-expo-asus-aorus-partnership",
    title: "ASUS ROG & Gigabyte AORUS Partner with ESBD to Equip Pro Tournament LAN Arenas",
    gameId: "hardware",
    gameTitle: "Hardware & Gear",
    category: "Partnership",
    author: "Taksib Amin Khan",
    readTime: "3 min read",
    publishedAt: "2026-09-21T10:00:00.000Z",
    summary: "Official hardware distributors bring 540Hz displays, RTX 4080 Super rigs, and tournament mechanical keyboards to competitive players in Bangladesh.",
    imageUrl: "/img/clients/asus.png",
    featured: true,
    content: "E-SPORTS BANGLADESH has solidified strategic hardware partnerships with ASUS ROG, Gigabyte AORUS, MSI, Thermaltake, ViewSonic, ZOTAC, and UCC Bangladesh. The deal ensures that all sanctioned national qualifiers and LAN stages feature certified esports-grade peripherals, giving players equal hardware footing."
  }
];

const products = [
  {
    id: "prod-rog-pg248qp",
    name: "ASUS ROG Swift Pro PG248QP 540Hz Gaming Display",
    brand: "ASUS ROG",
    brandLogo: "/img/clients/asus.png",
    category: "Monitors",
    categoryName: "Displays & Monitors",
    priceBDT: 115000,
    priceDisplay: "৳ 1,15,000",
    tournamentApproved: true,
    tournamentRole: "Official LAN Stage Display",
    specs: ["540Hz (OC) Esports-TN Panel", "0.2ms Response Time", "NVIDIA G-SYNC & Reflex Analyzer", "Ultra-Slim Ergonomic Stand"],
    description: "The official stage display for ESBD CS2 and Valorant National Championships. Engineered for zero motion blur and lightning-fast pixel transitions.",
    inStock: true,
    stockCount: 14,
    imageUrl: "/img/shop/prod-rog-pg248qp.png"
  },
  {
    id: "prod-rog-azoth",
    name: "ASUS ROG Azoth Wireless 75% Custom Gaming Keyboard",
    brand: "ASUS ROG",
    brandLogo: "/img/clients/asus.png",
    category: "Keyboards",
    categoryName: "Keyboards & Switches",
    priceBDT: 29500,
    priceDisplay: "৳ 29,500",
    tournamentApproved: true,
    tournamentRole: "Official Tournament Mechanical Keyboard",
    specs: ["Silicone Gasket Mount & 3 Dampening Layers", "ROG NX Pre-lubed Mechanical Switches", "OLED Smart Display & 3-Way Knob", "Tri-Mode 2.4GHz SpeedNova Wireless"],
    description: "Tournament-certified mechanical keyboard offering unmatched acoustic feedback, rapid response times, and customizable OLED status display.",
    inStock: true,
    stockCount: 22,
    imageUrl: "/img/shop/prod-rog-azoth.webp"
  },
  {
    id: "prod-rog-harpe-ace",
    name: "ASUS ROG Harpe Ace Aim Lab Edition Ultralight Mouse",
    brand: "ASUS ROG",
    brandLogo: "/img/clients/asus.png",
    category: "Mice",
    categoryName: "Gaming Mice & Mats",
    priceBDT: 16500,
    priceDisplay: "৳ 16,500",
    tournamentApproved: true,
    tournamentRole: "Official Pro FPS Mouse",
    specs: ["54-Gram Ultra-Lightweight Factor", "AimPoint 36,000 DPI Optical Sensor", "SpeedNova Zero-Latency Wireless", "Aim Lab Settings Optimizer"],
    description: "Developed alongside esports professionals to provide pixel-precise tracking for tactical shooters and battle royale champions.",
    inStock: true,
    stockCount: 35,
    imageUrl: "/img/shop/prod-rog-harpe-ace.webp"
  },
  {
    id: "prod-aorus-rtx4080s",
    name: "Gigabyte AORUS GeForce RTX 4080 SUPER Master 16G",
    brand: "Gigabyte AORUS",
    brandLogo: "/img/clients/gigabyte.png",
    category: "Rigs",
    categoryName: "Components & Rigs",
    priceBDT: 168000,
    priceDisplay: "৳ 1,68,000",
    tournamentApproved: true,
    tournamentRole: "Official Tournament Rig GPU",
    specs: ["16GB GDDR6X 256-bit Memory", "WINDFORCE Bionic Shark Fans", "LCD Edge View Real-Time Monitor", "Dual BIOS Extreme Cooling"],
    description: "Powers the primary broadcast rigs and spectator observation cameras at ESBD LAN arenas, guaranteeing consistent 360+ FPS.",
    inStock: true,
    stockCount: 8,
    imageUrl: "/img/shop/gigabyte-aorus-4080s.webp"
  },
  {
    id: "prod-msi-raider-ge78",
    name: "MSI Raider GE78 HX 14V Tournament Esports Laptop",
    brand: "MSI Gaming",
    brandLogo: "/img/clients/msi.png",
    category: "Rigs",
    categoryName: "Components & Rigs",
    priceBDT: 345000,
    priceDisplay: "৳ 3,45,000",
    tournamentApproved: true,
    tournamentRole: "Official Caster & Analyst Rig",
    specs: ["Intel Core i9-14900HX Processor", "NVIDIA GeForce RTX 4090 16GB", "17-Inch QHD+ 240Hz 100% DCI-P3", "Cooler Boost 5 Vapor Chamber"],
    description: "The mobile powerhouse utilized by ESBD live casters, match observers, and travelling national team players.",
    inStock: true,
    stockCount: 5,
    imageUrl: "/img/shop/prod-msi-raider-ge78.webp"
  },
  {
    id: "prod-viewsonic-xg270",
    name: "ViewSonic ELITE XG270 240Hz 1ms Fast IPS Monitor",
    brand: "ViewSonic Gaming",
    brandLogo: "/img/clients/viewsonic.png",
    category: "Monitors",
    categoryName: "Displays & Monitors",
    priceBDT: 48500,
    priceDisplay: "৳ 48,500",
    tournamentApproved: true,
    tournamentRole: "Collegiate & Arena LAN Display",
    specs: ["27-inch 1080p Fast IPS Display", "240Hz Refresh Rate with PureXP Blur Reduction", "G-Sync Compatible Certified", "Integrated Mouse Bungee & Headphone Hook"],
    description: "High-refresh workhorse of Bangladesh's collegiate esports tournaments, offering vibrant colors and zero ghosting.",
    inStock: true,
    stockCount: 20,
    imageUrl: "/img/shop/prod-viewsonic-xg270.png"
  },
  {
    id: "prod-thermaltake-argent",
    name: "Thermaltake Argent E700 Real Leather Ergonomic Chair",
    brand: "Thermaltake",
    brandLogo: "/img/clients/thermaltake.png",
    category: "Chairs",
    categoryName: "Ergonomics & Chairs",
    priceBDT: 145000,
    priceDisplay: "৳ 1,45,000",
    tournamentApproved: true,
    tournamentRole: "Official Main Stage Gaming Chair",
    specs: ["Designed by Studio F. A. Porsche", "Genuine Perforated Real Leather", "Side Racing Handles for Height/Tilt", "Class 4 Heavy-Duty Gas Spring"],
    description: "The official throne gracing the Grand Final main stages of ESBD championships, providing unparalleled lumbar support during marathon series.",
    inStock: true,
    stockCount: 12,
    imageUrl: "/img/shop/thermaltake-chair.jpg"
  },
  {
    id: "prod-thermaltake-ram",
    name: "Thermaltake TOUGHRAM RGB D5 32GB (2x16GB) 6000MHz",
    brand: "Thermaltake",
    brandLogo: "/img/clients/thermaltake.png",
    category: "Rigs",
    categoryName: "Components & Rigs",
    priceBDT: 18500,
    priceDisplay: "৳ 18,500",
    tournamentApproved: true,
    tournamentRole: "Tournament Server Memory",
    specs: ["6000MHz High-Speed DDR5", "Intel XMP 3.0 & AMD EXPO Ready", "10 Super-Bright Addressable LEDs", "Tight Latency Timings"],
    description: "High-stability memory chosen for low-latency tournament server nodes and production workstations.",
    inStock: true,
    stockCount: 30,
    imageUrl: "/img/shop/prod-thermaltake-ram.jpg"
  },
  {
    id: "prod-zotac-4070ti",
    name: "ZOTAC Gaming GeForce RTX 4070 Ti SUPER Trinity Black",
    brand: "ZOTAC Gaming",
    brandLogo: "/img/clients/zotac.png",
    category: "Rigs",
    categoryName: "Components & Rigs",
    priceBDT: 118000,
    priceDisplay: "৳ 1,18,000",
    tournamentApproved: true,
    tournamentRole: "Arena Pods Official GPU",
    specs: ["16GB GDDR6X 256-bit", "IceStorm 2.0 Advanced Cooling", "FREEZE Fan Stop & Active Fan Control", "SPECTRA 2.0 RGB Lighting"],
    description: "Equips the 50-seat high-performance LAN hall, ensuring seamless 1440p high-refresh tournament performance across every title.",
    inStock: true,
    stockCount: 16,
    imageUrl: "/img/shop/prod-zotac-4070ti.webp"
  },
  {
    id: "prod-ucc-clan-bundle",
    name: "UCC Bangladesh Official Esports Clan Battle Station Bundle",
    brand: "UCC Bangladesh",
    brandLogo: "/img/clients/ucc.png",
    category: "Bundles",
    categoryName: "Official Bundles",
    priceBDT: 72000,
    priceDisplay: "৳ 72,000",
    tournamentApproved: true,
    tournamentRole: "Official Esports Club Startup Kit",
    specs: ["240Hz Gaming Display Included", "Optical Tournament Mouse & Mech Keyboard", "Noise-Cancelling Studio Headset", "Heavy-Duty Cordura Desk Pad"],
    description: "Complete hardware bundle offered by UCC Bangladesh exclusively for registered ESBD teams, gaming cafes, and university clubs.",
    inStock: true,
    stockCount: 18,
    imageUrl: "/assets/shop/studio-gear.jpg"
  }
];

module.exports = {
  games,
  tournaments,
  stats,
  influencers,
  clients,
  communities,
  milestones,
  gallery,
  staff,
  services,
  leaderboard,
  news,
  products
};

