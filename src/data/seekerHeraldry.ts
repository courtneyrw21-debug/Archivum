import { HeraldryBadge, ScholarlyRank, SeekerProgressionStats } from '../types';

export const SCHOLARLY_RANKS: ScholarlyRank[] = [
  {
    level: 1,
    title: 'Novice Scribe',
    latinTitle: 'Tiro Scriptor',
    requiredXp: 0,
    order: 'Order of the White Parchment',
    sealEmoji: '📜',
    themeColor: '#78716c',
    perkDescription: 'Access to foundational Dead Sea Scroll transcriptions & Vatican archival floorplans.'
  },
  {
    level: 2,
    title: 'Epigraphic Lector',
    latinTitle: 'Lector Epigraphicus',
    requiredXp: 150,
    order: 'Society of Qumran Scholars',
    sealEmoji: '🏺',
    themeColor: '#3b82f6',
    perkDescription: 'Enhanced multispectral infrared filter rendering & phonetic uncial audio playback.'
  },
  {
    level: 3,
    title: 'Codex Archivist',
    latinTitle: 'Archivarius Codicum',
    requiredXp: 400,
    order: 'Secretum Apostolicum Guild',
    sealEmoji: '🛡️',
    themeColor: '#10b981',
    perkDescription: 'Unlocks rapid dimensional hall traversal & high-tier rolling ladder ascension.'
  },
  {
    level: 4,
    title: 'Master Hermeneut',
    latinTitle: 'Magister Hermeneuticus',
    requiredXp: 800,
    order: 'Patriarchal Merkabah Council',
    sealEmoji: '✡️',
    themeColor: '#a855f7',
    perkDescription: 'Access to 32 Paths of Wisdom Tree of Life ciphers & 72 Angelic invocations.'
  },
  {
    level: 5,
    title: 'Grand Celestial Custodian',
    latinTitle: 'Custos Caelestis Maximus',
    requiredXp: 1400,
    order: 'Specola Vaticana Astronomers',
    sealEmoji: '🔭',
    themeColor: '#06b6d4',
    perkDescription: 'Full 12 Solstitial celestial portal coordinates & VR sacred text sanctum attunement.'
  },
  {
    level: 6,
    title: 'Supreme Pontifical Archivist',
    latinTitle: 'Summus Archivarius Pontificius',
    requiredXp: 2200,
    order: 'Holy See Sovereign Papal Vault',
    sealEmoji: '👑',
    themeColor: '#d4af37',
    perkDescription: 'Golden Archival Sovereign Seal, custom heraldry embossing, and eternal dossier preservation.'
  }
];

export const HERALDRY_BADGES: HeraldryBadge[] = [
  // ==========================================
  // 1. SCRIPTORIUM & JOURNALING BADGES
  // ==========================================
  {
    id: 'badge-scribe-initiate',
    title: 'Scribe of the First Ink',
    latinTitle: 'Scriptor Tiro',
    motto: 'Verbum scriptum manet',
    category: 'scriptorium',
    rarity: 'canon',
    shieldShape: 'heater',
    sealIcon: 'quill-ink',
    description: 'Inscribed your initial paleographical or theological reflection in the Seeker Dossier.',
    historicalLore:
      'In monastic scriptoriums of Monte Cassino and Saint Gall, a novitiate monk’s first leaf was consecrated with a special invocation to preserve sacred memory against the erosion of centuries.',
    order: 'Order of Saint Columba Scribes',
    xpValue: 100,
    themeColor: '#f59e0b',
    glowColor: '#fbbf24',
    requirement: {
      description: 'Record at least 1 journal entry in your Dossier',
      metric: 'journal_count',
      target: 1
    }
  },
  {
    id: 'badge-essene-chronicler',
    title: 'Essene Scroll Chronicler',
    latinTitle: 'Chronista Qumranicus',
    motto: 'In deserto parate viam',
    category: 'scriptorium',
    rarity: 'venerable',
    shieldShape: 'cartouche',
    sealIcon: 'qumran-jar',
    description: 'Compiled 3 or more detailed research entries analyzing ancient texts and scroll fragments.',
    historicalLore:
      'The Essene community at Wadi Qumran safeguarded holy leather scrolls inside terracotta jars concealed in limestone cliffs overlooking the Dead Sea prior to the Roman siege of 68 CE.',
    order: 'Sons of Light Epigraphic Circle',
    xpValue: 200,
    themeColor: '#3b82f6',
    glowColor: '#60a5fa',
    requirement: {
      description: 'Record 3 or more research journal entries',
      metric: 'journal_count',
      target: 3
    }
  },
  {
    id: 'badge-master-commentator',
    title: 'Doctor of the Sacred Gloss',
    latinTitle: 'Doctor Hermeneuticus',
    motto: 'Littera gesta docet, quid credas allegoria',
    category: 'scriptorium',
    rarity: 'pontifical',
    shieldShape: 'escutcheon',
    sealIcon: 'open-codex-lions',
    description: 'Documented 5 or more comprehensive entries spanning diverse paleographical categories.',
    historicalLore:
      'Master glossators of medieval cathedral schools annotated biblical margins with quadrivium theological commentary, harmonizing literal, allegorical, tropological, and anagogical senses.',
    order: 'Cathedral Hermeneutic College',
    xpValue: 350,
    themeColor: '#10b981',
    glowColor: '#34d399',
    requirement: {
      description: 'Record 5 or more research entries with tagged findings',
      metric: 'journal_count',
      target: 5
    }
  },
  {
    id: 'badge-grand-annuary',
    title: 'Archivist of the Great Annals',
    latinTitle: 'Magister Annalium',
    motto: 'Lux in tenebris lucet',
    category: 'scriptorium',
    rarity: 'supernal',
    shieldShape: 'vesica',
    sealIcon: 'double-eagle-seal',
    description: 'Mastered the scriptorium with 6+ scholarly entries or exported an archival research dossier.',
    historicalLore:
      'The Magister Annalium was entrusted with compiling the sovereign chronicles of the Apostolic Camera, sealing finished folios with red beeswax and golden cords.',
    order: 'Archivum Secretum Apostolicum',
    xpValue: 500,
    themeColor: '#d4af37',
    glowColor: '#fde047',
    requirement: {
      description: 'Record 6+ journal entries across multiple categories',
      metric: 'journal_count',
      target: 6
    }
  },

  // ==========================================
  // 2. CARTOGRAPHY & LIBRARY NAVIGATION BADGES
  // ==========================================
  {
    id: 'badge-vatican-pilgrim',
    title: 'Pilgrim of the Papal Vault',
    latinTitle: 'Peregrinus Vaticanus',
    motto: 'Claves Regni Caelorum',
    category: 'cartography',
    rarity: 'canon',
    shieldShape: 'heater',
    sealIcon: 'crossed-keys',
    description: 'Explored the Grand 3D Vatican Secret Archive with its marble vaulted rotunda and rolling ladders.',
    historicalLore:
      'Established under Pope Paul V in 1612, the Archivum Secretum preserves over 85 linear kilometers of uncial documents behind the Cortile del Belvedere.',
    order: 'Pontifical Vault Custodians',
    xpValue: 120,
    themeColor: '#d4af37',
    glowColor: '#fbbf24',
    requirement: {
      description: 'Enter and navigate the 3D Vatican Grand Library Archive',
      metric: 'vatican_explored',
      target: 1
    }
  },
  {
    id: 'badge-rotunda-teleporter',
    title: 'Warden of the Cardinal Halls',
    latinTitle: 'Custos Rotundae',
    motto: 'Quattuor Cardines Mundi',
    category: 'cartography',
    rarity: 'venerable',
    shieldShape: 'roundel',
    sealIcon: 'cardinal-compass',
    description: 'Warped across cardinal halls using the glowing runic floor markers and illuminated glyphs.',
    historicalLore:
      'The cardinal alignment of ancient basilica libraries echoed the four rivers of Paradise and the four Evangelists: Matthew (Man), Mark (Lion), Luke (Ox), and John (Eagle).',
    order: 'Guild of Basilica Cartographers',
    xpValue: 220,
    themeColor: '#6366f1',
    glowColor: '#818cf8',
    requirement: {
      description: 'Traverse 3 or more distinct 3D library wings via portal markers',
      metric: 'halls_visited',
      target: 3
    }
  },
  {
    id: 'badge-enoch-cosmographer',
    title: 'Enochian Star Cosmographer',
    latinTitle: 'Cosmographus Enochianus',
    motto: 'Vidi portas caeli apertas',
    category: 'cartography',
    rarity: 'pontifical',
    shieldShape: 'vesica',
    sealIcon: 'celestial-astrolabe',
    description: 'Delved into the Truth Map Exhibition and celestial astronomical gates of 1 Enoch.',
    historicalLore:
      'According to the Astronomical Book of Enoch (1 Enoch 72-82), the archangel Uriel revealed to the patriarch the 12 celestial portals of the sun, moon, and planetary circuits.',
    order: 'Order of the Seventh Patriarch',
    xpValue: 300,
    themeColor: '#f59e0b',
    glowColor: '#fde047',
    requirement: {
      description: 'Visit the Book of Enoch Truth Map & Celestial Star Exhibition',
      metric: 'enoch_explored',
      target: 1
    }
  },
  {
    id: 'badge-castle-hermit',
    title: 'Adept of the Highland Cloister',
    latinTitle: 'Eremita Castelli',
    motto: 'Silentium in arce sancta',
    category: 'cartography',
    rarity: 'venerable',
    shieldShape: 'heater',
    sealIcon: 'castle-tower-flame',
    description: 'Entered the atmospheric Scottish Castle VR Sanctuary with firelight and sacred text pillars.',
    historicalLore:
      'Celtic Christian anchorites sought remote highland crags and ruined stone keeps for contemplative lectio divina, finding transcendence amid howling gales and brazier embers.',
    order: 'Highland Sanctuary Hermitage',
    xpValue: 200,
    themeColor: '#10b981',
    glowColor: '#34d399',
    requirement: {
      description: 'Step inside the 3D / VR Scottish Castle Sanctuary',
      metric: 'castle_explored',
      target: 1
    }
  },
  {
    id: 'badge-qabalah-initiate',
    title: 'Initiate of the 32 Paths',
    latinTitle: 'Mystes Qabalisticus',
    motto: 'Etz Chaim hi lamachazikim bah',
    category: 'cartography',
    rarity: 'pontifical',
    shieldShape: 'cartouche',
    sealIcon: 'tree-of-life-sephirot',
    description: 'Traversed the Enochian & Qabalah Archive, exploring the 10 Sephirot and 72 Angelic names.',
    historicalLore:
      'The 32 Paths of Wisdom (Sepher Yetzirah) map the emanation of divine light from Kether to Malkuth through 22 sacred Hebrew letter channels and the Shem HaMephorash divided name.',
    order: 'Merkabah Mystical Brotherhood',
    xpValue: 350,
    themeColor: '#a855f7',
    glowColor: '#c084fc',
    requirement: {
      description: 'Explore the Tree of Life & Shem HaMephorash Archive',
      metric: 'qabalah_explored',
      target: 1
    }
  },
  {
    id: 'badge-ar-architect',
    title: 'Master of Spatial Codex Holography',
    latinTitle: 'Architectus Spatialis',
    motto: 'Imago mundi in lumine',
    category: 'cartography',
    rarity: 'supernal',
    shieldShape: 'escutcheon',
    sealIcon: 'spatial-hypercube',
    description: 'Projected sacred codices into physical reality via Codex AR or Codex Museum Pro.',
    historicalLore:
      'Renaissance polymaths like Athanasius Kircher envisioned optical lanterns capable of casting sacred uncial manuscripts directly into spatial architectural dimensions.',
    order: 'Specola Optica & AR Guild',
    xpValue: 300,
    themeColor: '#06b6d4',
    glowColor: '#22d3ee',
    requirement: {
      description: 'Launch Codex AR or Codex Museum Pro dimensional environments',
      metric: 'ar_explored',
      target: 1
    }
  },

  // ==========================================
  // 3. CURATORIAL & BOOKMARKING BADGES
  // ==========================================
  {
    id: 'badge-first-bookmark',
    title: 'Guardian of the Sacred Ribbon',
    latinTitle: 'Custos Codicis',
    motto: 'Signa et custodi',
    category: 'codicology',
    rarity: 'canon',
    shieldShape: 'heater',
    sealIcon: 'wax-seal-ribbon',
    description: 'Saved your first manuscript or exhibition hall bookmark to the Seeker Sanctum.',
    historicalLore:
      'Illuminated silk ribbon markers with embroidered gold crosses were stitched into medieval liturgical sacramentaries to instantly return celebrants to sacred canons.',
    order: 'Guild of Monastic Rubricators',
    xpValue: 100,
    themeColor: '#ef4444',
    glowColor: '#f87171',
    requirement: {
      description: 'Save at least 1 bookmark in your Sanctum',
      metric: 'bookmarks_count',
      target: 1
    }
  },
  {
    id: 'badge-thesaurus-sacer',
    title: 'Curator of the Holy Treasury',
    latinTitle: 'Thesaurarius Sacer',
    motto: 'Ubi thesaurus tuus, ibi et cor tuum',
    category: 'codicology',
    rarity: 'venerable',
    shieldShape: 'cartouche',
    sealIcon: 'treasure-chest-pearls',
    description: 'Pinned 3 or more sacred codices, celestial stars, or library chambers in your collection.',
    historicalLore:
      'The Papal Thesaurarius maintained the inventory of gem-encrusted evangelistaria, silver book shrines (cumdachs), and apostolic seals.',
    order: 'Vatican Curatorial Treasury',
    xpValue: 250,
    themeColor: '#d4af37',
    glowColor: '#fde047',
    requirement: {
      description: 'Save 3 or more bookmarks across the repository',
      metric: 'bookmarks_count',
      target: 3
    }
  },
  {
    id: 'badge-arch-bibliothecary',
    title: 'Arch-Bibliothecary of the Holy See',
    latinTitle: 'Bibliothecarius Maximus',
    motto: 'Omnia monumenta veritatis',
    category: 'codicology',
    rarity: 'pontifical',
    shieldShape: 'vesica',
    sealIcon: 'gothic-cathedral-shelves',
    description: 'Curated bookmarks across 3 distinct dimensional views (manuscripts, exhibits, 3D halls).',
    historicalLore:
      'The Cardinal Bibliothecarius held lifelong charge of classification systems, shelfmark cataloging, and preservation of rare incunabula and uncial rolls.',
    order: 'Bibliotheca Apostolica Vaticana',
    xpValue: 400,
    themeColor: '#3b82f6',
    glowColor: '#60a5fa',
    requirement: {
      description: 'Save bookmarks across at least 3 distinct views/categories',
      metric: 'bookmark_categories',
      target: 3
    }
  },

  // ==========================================
  // 4. PALEOGRAPHY & SENSORY ATTUNEMENT BADGES
  // ==========================================
  {
    id: 'badge-vox-antiqua',
    title: 'Master of the Liturgical Chant',
    latinTitle: 'Vox Antiqua Sacra',
    motto: 'Qui cantat bis orat',
    category: 'paleography',
    rarity: 'canon',
    shieldShape: 'heater',
    sealIcon: 'golden-harp-trumpet',
    description: 'Listened to ancient text pronunciation via Neural Speech Synthesis and Liturgical TTS.',
    historicalLore:
      'Early Christian texts were composed for communal oral cantillation; cantors utilized neumatic notation to preserve the sacred phonetic cadences of Greek and Aramaic.',
    order: 'Schola Cantorum Vaticana',
    xpValue: 120,
    themeColor: '#ec4899',
    glowColor: '#f472b6',
    requirement: {
      description: 'Play TTS recitation on 2 or more manuscript lines',
      metric: 'tts_listened',
      target: 2
    }
  },
  {
    id: 'badge-oculus-spectralis',
    title: 'Seer of the Multispectral Prism',
    latinTitle: 'Oculus Spectralis',
    motto: 'Videmus nunc per speculum in aenigmate',
    category: 'paleography',
    rarity: 'venerable',
    shieldShape: 'escutcheon',
    sealIcon: 'all-seeing-prism-eye',
    description: 'Examined codex layers under Infrared 940nm or Ultraviolet multispectral modes.',
    historicalLore:
      'Palimpsest recovery technology utilizes narrow-band wavelength reflectance to unveil erased, carbonized, or washed-away subtext invisible to the naked eye.',
    order: 'Paleographical Imaging Society',
    xpValue: 200,
    themeColor: '#8b5cf6',
    glowColor: '#a78bfa',
    requirement: {
      description: 'Toggle between multispectral, infrared, or inverted modes in the Workspace',
      metric: 'spectral_used',
      target: 2
    }
  },

  // ==========================================
  // 5. SUPREME MASTERY RELIC BADGE
  // ==========================================
  {
    id: 'badge-summus-archivarius',
    title: 'Supreme Sovereign of the Sacred Archive',
    latinTitle: 'Summus Archivarius Pontificius',
    motto: 'Custos Verbi Aeterni et Veritatis',
    category: 'mastery',
    rarity: 'relic',
    shieldShape: 'escutcheon',
    sealIcon: 'pontifical-tiara-sunburst',
    description: 'Attained supreme scholarly mastery by unlocking 8 or more heraldic honors.',
    historicalLore:
      'The highest honor bestowed by the Sovereign Archivum Apostolicum, conferring perpetual authority to seal research bullae and preserve the universal heritage of sacred scripture.',
    order: 'Supreme Pontifical Secretum Circle',
    xpValue: 750,
    themeColor: '#ffd700',
    glowColor: '#fef08a',
    requirement: {
      description: 'Unlock at least 8 unique heraldry badges across all disciplines',
      metric: 'total_badges',
      target: 8
    }
  }
];

// Helper: Calculate progression and badges
export function calculateSeekerProgress(
  stats: SeekerProgressionStats,
  currentBadges: HeraldryBadge[] = HERALDRY_BADGES
): {
  unlockedBadges: HeraldryBadge[];
  lockedBadges: HeraldryBadge[];
  totalXp: number;
  currentRank: ScholarlyRank;
  nextRank: ScholarlyRank | null;
  rankProgressPercent: number;
  newlyUnlockedBadgeIds: string[];
} {
  const unlockedBadges: HeraldryBadge[] = [];
  const lockedBadges: HeraldryBadge[] = [];
  const newlyUnlockedBadgeIds: string[] = [];

  currentBadges.forEach((badge) => {
    let isUnlocked = stats.unlockedBadgeIds?.includes(badge.id);

    if (!isUnlocked) {
      // Evaluate requirement
      const req = badge.requirement;
      switch (req.metric) {
        case 'journal_count':
          isUnlocked = stats.journalCount >= req.target;
          break;
        case 'journal_categories':
          isUnlocked = (stats.journalCategories?.length || 0) >= req.target;
          break;
        case 'bookmarks_count':
          isUnlocked = stats.bookmarksCount >= req.target;
          break;
        case 'bookmark_categories':
          isUnlocked = (stats.bookmarkCategories?.length || 0) >= req.target;
          break;
        case 'views_visited':
          isUnlocked = (stats.viewsVisited?.length || 0) >= req.target;
          break;
        case 'halls_visited':
          isUnlocked = (stats.hallsVisited?.length || 0) >= req.target;
          break;
        case 'tts_listened':
          isUnlocked = (stats.ttsListenedCount || 0) >= req.target;
          break;
        case 'spectral_used':
          isUnlocked = (stats.spectralModesUsed?.length || 0) >= req.target;
          break;
        case 'vatican_explored':
          isUnlocked = stats.viewsVisited?.includes('vatican-archive') || false;
          break;
        case 'enoch_explored':
          isUnlocked = stats.viewsVisited?.includes('enoch-exhibition') || false;
          break;
        case 'castle_explored':
          isUnlocked = stats.viewsVisited?.includes('castle-vr') || false;
          break;
        case 'qabalah_explored':
          isUnlocked = stats.viewsVisited?.includes('enochian-archive') || false;
          break;
        case 'ar_explored':
          isUnlocked =
            stats.viewsVisited?.includes('codex-ar') ||
            stats.viewsVisited?.includes('codex-museum') ||
            false;
          break;
        case 'total_badges':
          // will evaluate in second pass
          break;
      }

      if (isUnlocked && req.metric !== 'total_badges') {
        newlyUnlockedBadgeIds.push(badge.id);
      }
    }

    if (isUnlocked) {
      unlockedBadges.push(badge);
    } else {
      lockedBadges.push(badge);
    }
  });

  // Second pass for total_badges requirement
  const nonMetaCount = unlockedBadges.length;
  currentBadges.forEach((badge) => {
    if (badge.requirement.metric === 'total_badges') {
      const isUnlocked =
        stats.unlockedBadgeIds?.includes(badge.id) || nonMetaCount >= badge.requirement.target;
      if (isUnlocked) {
        if (!unlockedBadges.some((b) => b.id === badge.id)) {
          unlockedBadges.push(badge);
          newlyUnlockedBadgeIds.push(badge.id);
          // Remove from locked
          const lIdx = lockedBadges.findIndex((b) => b.id === badge.id);
          if (lIdx !== -1) lockedBadges.splice(lIdx, 1);
        }
      }
    }
  });

  // Calculate Total XP
  const totalXp = unlockedBadges.reduce((acc, b) => acc + b.xpValue, 0);

  // Find Current & Next Rank
  let currentRank = SCHOLARLY_RANKS[0];
  let nextRank: ScholarlyRank | null = SCHOLARLY_RANKS[1];

  for (let i = SCHOLARLY_RANKS.length - 1; i >= 0; i--) {
    if (totalXp >= SCHOLARLY_RANKS[i].requiredXp) {
      currentRank = SCHOLARLY_RANKS[i];
      nextRank = i < SCHOLARLY_RANKS.length - 1 ? SCHOLARLY_RANKS[i + 1] : null;
      break;
    }
  }

  let rankProgressPercent = 100;
  if (nextRank) {
    const currentBase = currentRank.requiredXp;
    const nextTarget = nextRank.requiredXp;
    rankProgressPercent = Math.min(
      100,
      Math.max(0, Math.round(((totalXp - currentBase) / (nextTarget - currentBase)) * 100))
    );
  }

  return {
    unlockedBadges,
    lockedBadges,
    totalXp,
    currentRank,
    nextRank,
    rankProgressPercent,
    newlyUnlockedBadgeIds
  };
}

export function getBadgeProgressMetricCurrent(
  badge: HeraldryBadge,
  stats: SeekerProgressionStats
): number {
  const req = badge.requirement;
  switch (req.metric) {
    case 'journal_count':
      return stats.journalCount || 0;
    case 'journal_categories':
      return stats.journalCategories?.length || 0;
    case 'bookmarks_count':
      return stats.bookmarksCount || 0;
    case 'bookmark_categories':
      return stats.bookmarkCategories?.length || 0;
    case 'views_visited':
      return stats.viewsVisited?.length || 0;
    case 'halls_visited':
      return stats.hallsVisited?.length || 0;
    case 'tts_listened':
      return stats.ttsListenedCount || 0;
    case 'spectral_used':
      return stats.spectralModesUsed?.length || 0;
    case 'vatican_explored':
      return stats.viewsVisited?.includes('vatican-archive') ? 1 : 0;
    case 'enoch_explored':
      return stats.viewsVisited?.includes('enoch-exhibition') ? 1 : 0;
    case 'castle_explored':
      return stats.viewsVisited?.includes('castle-vr') ? 1 : 0;
    case 'qabalah_explored':
      return stats.viewsVisited?.includes('enochian-archive') ? 1 : 0;
    case 'ar_explored':
      return stats.viewsVisited?.includes('codex-ar') || stats.viewsVisited?.includes('codex-museum')
        ? 1
        : 0;
    case 'total_badges':
      return stats.unlockedBadgeIds?.length || 0;
    default:
      return 0;
  }
}
