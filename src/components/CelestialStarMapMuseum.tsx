import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Compass,
  Zap,
  Globe,
  Eye,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Layers,
  Search,
  Navigation,
  BookOpen,
  ChevronRight,
  RotateCw,
  Sliders,
  X,
  Flame,
  Info,
  Star,
  Shield,
  ExternalLink,
  Moon,
  GripVertical,
  Move,
  Radio,
  Satellite,
  Activity,
  LocateFixed,
  Orbit,
  Terminal
} from 'lucide-react';
import { triggerPortalTransition } from './PortalVortexOverlay';
import { playPortalWarpSound } from '../utils/portalAudio';
import {
  getRealtimeNasaTelemetry,
  NasaCelestialTelemetry,
  getWatcherSatelliteTracking,
  WatcherSatelliteTracking,
  WATCHER_SATELLITE_REGISTRY
} from '../utils/nasaCelestialTelemetry';
import { WatcherSatelliteDashboard } from './WatcherSatelliteDashboard';
import { WatcherTelemetryStreamConsole } from './WatcherTelemetryStreamConsole';

export interface WatcherStarBeacon {
  id: string;
  title: string;
  watcherLeader: string;
  hebrewAramaic: string;
  geezName: string;
  enochChapter: string;
  historicalContext: string;
  forbiddenSecrets: string[];
  scripturalPassage: string;
  topPercent: number; // 0 - 100% in viewport
  leftPercent: number; // 0 - 100% in viewport
  parallaxFactor: number;
  coreColor: string;
  haloColor: string;
  tooltipAlignment: 'center' | 'left' | 'right';
  warpDestination?: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace';
  warpLabel?: string;
}

export const WATCHER_STAR_BEACONS: WatcherStarBeacon[] = [
  {
    id: 'watcher-star-hermon',
    title: 'The Watchers & The Hermon Oath',
    watcherLeader: 'Shemyaza & The 200 Angelic Chiefs',
    hebrewAramaic: 'שמיחזא ועירין (Irin / Grigori)',
    geezName: 'ትጉሃን፡ (Teguha’an)',
    enochChapter: '1 Enoch 6:1–8 & Jubilees 4:15',
    scripturalPassage: '“And they were in all two hundred; who descended in the days of Jared on the summit of Mount Hermon, and they called it Mount Hermon, because they had sworn and bound themselves by mutual curses upon it.”',
    forbiddenSecrets: [
      'The Mutual Oath of Mount Hermon (meaning ‘The Curse’ / ‘Sanctuary’)',
      'Angelic descent in the days of Jared (Father of Enoch)',
      'Shemyaza as chief of the twenty decarchs',
      'The descent of the Sons of God (Genesis 6:1–4)'
    ],
    historicalContext: 'In Second Temple Enochic theology, the Watchers (Greek: Egregoroi; Aramaic: ‘Irin) were high angelic guardians who abandoned their celestial stations. This narrative provided early Judaism with an etiology of earthly evil and technological hubris, as evidenced across Qumran fragments.',
    topPercent: 20,
    leftPercent: 16,
    parallaxFactor: 0.22,
    coreColor: '#f43f5e',
    haloColor: 'rgba(244, 63, 94, 0.85)',
    tooltipAlignment: 'left',
    warpDestination: 'workspace',
    warpLabel: 'Inspect 4Q201 Aramaic Scroll'
  },
  {
    id: 'watcher-star-azazel',
    title: 'Azazel & The Metallurgy of War',
    watcherLeader: 'Azazel (Asa’el / Azaz’el)',
    hebrewAramaic: 'עזאזל',
    geezName: 'አዛዝኤል፡',
    enochChapter: '1 Enoch 8:1–3 & 10:4–8',
    scripturalPassage: '“Azazel taught men to make swords, knives, shields, and breastplates, and made known to them the metals of the earth and the art of working them, and bracelets, ornaments, and antimony for beautifying the eyelids.”',
    forbiddenSecrets: [
      'Forging of lethal iron blades, swords & armor',
      'Extraction and metallurgy of earth’s hidden ores',
      'Antimony eye-paint & cosmetics of allure',
      'Precious gemstones, alchemy & coloring tinctures'
    ],
    historicalContext: 'Azazel represents the illicit revelation of warcraft and deceptive beauty. In 1 Enoch 10:4–8, Archangel Raphael binds Azazel beneath jagged stones in the desert of Dudael—establishing the ancient scriptural foundation for the Yom Kippur Scapegoat ritual of Leviticus 16.',
    topPercent: 26,
    leftPercent: 82,
    parallaxFactor: 0.35,
    coreColor: '#f59e0b',
    haloColor: 'rgba(245, 158, 11, 0.9)',
    tooltipAlignment: 'right',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View Exhibition Secrets'
  },
  {
    id: 'watcher-star-kokabiel',
    title: 'Kokabiel & The Astral Mysteries',
    watcherLeader: 'Kokabiel, Baraqiel, Ezeqiel & Shamsiel',
    hebrewAramaic: 'כוכבאל וברקאל',
    geezName: 'ኮከብኤል፡ ወበርቅኤል፡',
    enochChapter: '1 Enoch 8:3 & 82:9–20',
    scripturalPassage: '“Kokabiel taught the constellations, Ezeqiel the knowledge of the clouds, Araqiel the signs of the earth, Shamsiel the signs of the sun, and Sariel the course of the moon.”',
    forbiddenSecrets: [
      'Constellation mapping & celestial star paths',
      'Astrological portents & zodiacal horoscopes',
      'Atmospheric cloud sciences & lightning omens',
      'Solar circuits vs. 14-phase lunar calculation'
    ],
    historicalContext: 'Kokabiel (‘Star of God’) disclosed stellar navigation and astrology to mortals. In contrast to illicit astrology, the Astronomical Book (1 Enoch 72–82) presents Archangel Uriel providing Enoch with the authorized 364-day solar calendar that structured the Qumran Essene liturgical cycle.',
    topPercent: 74,
    leftPercent: 22,
    parallaxFactor: 0.18,
    coreColor: '#38bdf8',
    haloColor: 'rgba(56, 189, 248, 0.9)',
    tooltipAlignment: 'left',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Codex Star Gallery'
  },
  {
    id: 'watcher-star-qumran',
    title: 'Qumran 4Q201–4Q212 Dead Sea Scrolls',
    watcherLeader: 'The Essene Scribes of Qumran Cave 4',
    hebrewAramaic: 'מגילות מדבר יהודה - 4QEn',
    geezName: 'መጽሐፈ፡ ሄኖክ፡ (ግዕዝ)',
    enochChapter: 'Dead Sea Scrolls Cave 4 (3rd–2nd c. BCE)',
    scripturalPassage: '“Fragments of eleven Aramaic scrolls of 1 Enoch discovered in Cave 4 at Qumran proved that the Book of Enoch was composed in Semitic tongues centuries prior to the New Testament.”',
    forbiddenSecrets: [
      '4Q201 (4QEnᵃ ar): Oldest physical Enoch manuscript',
      'Aramaic palaeography matching the Ge’ez Ethiopic text',
      'Demonstrates extensive 1 Enoch authority at Qumran',
      'Preservation in the Ethiopian Orthodox Tewahedo Canon'
    ],
    historicalContext: 'Before the 1947 Qumran discoveries, 1 Enoch was known to modern scholarship only through the complete Ge’ez Ethiopic manuscripts brought to Europe by James Bruce in 1773. The Aramaic scrolls established that Enochic apocalyptic literature was a cornerstone of Second Temple Judaism.',
    topPercent: 70,
    leftPercent: 80,
    parallaxFactor: 0.28,
    coreColor: '#a855f7',
    haloColor: 'rgba(168, 85, 247, 0.85)',
    tooltipAlignment: 'right',
    warpDestination: 'workspace',
    warpLabel: 'Open Paleography Workbench'
  },
  {
    id: 'watcher-star-dee',
    title: 'Dr. John Dee & Edward Kelley’s 1582 Enochian Keys',
    watcherLeader: 'Dr. John Dee & Archangel Nalvage',
    hebrewAramaic: 'שפת המላכים (Angelic Tongue)',
    geezName: 'ልሳነ፡ መላእክት፡',
    enochChapter: 'British Library Sloane MS 3188 & 3191',
    scripturalPassage: '“The Angel Nalvage declared: ‘This language isn’t learned by letters, but is that wherein God spoke and created all things, which Adam spoke before his fall and Enoch wrote in books of wisdom.’”',
    forbiddenSecrets: [
      'The 48 Angelic Claves (Keys) of the 30 Aethyrs',
      'Sigillum Dei Aemeth & Holy Table of Practice',
      'Great Table of the Watchtowers (East, West, North, South)',
      'The 21-character Enochian celestial alphabet'
    ],
    historicalContext: 'Between 1582 and 1589, Queen Elizabeth I’s royal astrologer Dr. John Dee and scryer Edward Kelley recorded the celestial Enochian language and the 4 Great Watchtowers in Mortlake, London, establishing the foundation of Elizabethan Renaissance occult philosophy.',
    topPercent: 86,
    leftPercent: 50,
    parallaxFactor: 0.38,
    coreColor: '#ffd700',
    haloColor: 'rgba(255, 215, 0, 0.95)',
    tooltipAlignment: 'center',
    warpDestination: 'enochian-archive',
    warpLabel: 'Warp to Enochian Magic Archive'
  }
];

export interface CelestialNode {
  id: string;
  name: string;
  hebrewName?: string;
  geezName?: string;
  category: 'gate' | 'constellation' | 'archangel' | 'luminary' | 'mountain';
  x: number; // Normalized coordinate in cosmic space (-1000 to 1000)
  y: number;
  radius: number;
  color: string;
  glowColor: string;
  enochChapter: string;
  passage: string;
  geezVerse: string;
  astronomicalLore: string;
  warpDestination?: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace';
  warpLabel?: string;
  zodiacSign?: string;
  solarMonth?: string;
}

export const CELESTIAL_NODES: CelestialNode[] = [
  // ================= 12 HEAVENLY GATES (ENOCH 72-82) =================
  {
    id: 'gate-1-nisan',
    name: 'First Portal of Heaven (Gate of Nisan)',
    hebrewName: 'שער ראשון - ניסן',
    geezName: 'ኆኅት፡ ቀዳማዊ፡',
    category: 'gate',
    x: 450,
    y: 0,
    radius: 18,
    color: '#ffd700',
    glowColor: 'rgba(255, 215, 0, 0.8)',
    enochChapter: '1 Enoch 72:6–11',
    passage: '“And first there goes forth the great luminary, named the Sun, and his circumference is like the circumference of the heaven, and he is quite filled with illuminating and heating fire. The chariot in which he ascends the wind drives, and the sun goes down from the heaven and returns through the north in order to reach the east.”',
    geezVerse: 'ወይወጽእ፡ ብርሃን፡ ዐቢይ፡ ዘስሙ፡ ፀሐይ፡',
    astronomicalLore: 'The Spring Equinox Portal: Here day and night become exactly equal (9 parts light, 9 parts darkness). Governs the first month of the 364-day sacred solar year.',
    zodiacSign: 'Aries (The Ram)',
    solarMonth: 'Month 1 (Nisan)',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Codex Museum Pro'
  },
  {
    id: 'gate-2-iyyar',
    name: 'Second Portal of Heaven (Gate of Iyyar)',
    hebrewName: 'שער שני - אייר',
    geezName: 'ኆኅት፡ ካልዕ፡',
    category: 'gate',
    x: 390,
    y: 225,
    radius: 16,
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.8)',
    enochChapter: '1 Enoch 72:12–14',
    passage: '“And the sun rises in that second portal, and sets in the second portal in the west, and returns and comes to the third portal one and thirty mornings.”',
    geezVerse: 'ወይሠርቅ፡ ፀሐይ፡ በውስተ፡ ካልዕ፡ ኆኅት፡',
    astronomicalLore: 'The Portal of the Radiant Bull: Light increases to 10 parts, while night diminishes to 8 parts as the solar chariot ascends toward the northern zenith.',
    zodiacSign: 'Taurus (The Bull)',
    solarMonth: 'Month 2 (Iyyar)',
    warpDestination: 'enochian-archive',
    warpLabel: 'Warp to Enochian Archive'
  },
  {
    id: 'gate-3-sivan',
    name: 'Third Portal of Heaven (Gate of Sivan)',
    hebrewName: 'שער שלישי - סיוון',
    geezName: 'ኆኅት፡ ሣልስ፡',
    category: 'gate',
    x: 225,
    y: 390,
    radius: 16,
    color: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.8)',
    enochChapter: '1 Enoch 72:15–18',
    passage: '“And in this third portal the day becomes longer than the night, and the day becomes ten parts and the night eight parts.”',
    geezVerse: 'ወበውስተ፡ ዝንቱ፡ ሣልስ፡ ኆኅት፡ ይነውሕ፡ ዕለት፡',
    astronomicalLore: 'The Portal of Twin Luminaries: The sun shines through the celestial windows with immense heat, prefiguring the summer solstice revelation on Mt. Sinai.',
    zodiacSign: 'Gemini (The Twins)',
    solarMonth: 'Month 3 (Sivan)',
    warpDestination: 'workspace',
    warpLabel: 'Warp to Paleography Workspace'
  },
  {
    id: 'gate-4-tammuz',
    name: 'Fourth Portal of Heaven (Summer Solstice Gate)',
    hebrewName: 'שער רביעי - תמוז',
    geezName: 'ኆኅት፡ ራብዕ፡',
    category: 'gate',
    x: 0,
    y: 450,
    radius: 22,
    color: '#f97316',
    glowColor: 'rgba(249, 115, 22, 0.9)',
    enochChapter: '1 Enoch 72:19–25',
    passage: '“And on that day the day is longer than the night, and the day becomes double the night: and the day becomes twelve parts, and the night is shortened and becomes six parts.”',
    geezVerse: 'ወይከውን፡ ዕለት፡ ዕፁፈ፡ ለሌሊት፡',
    astronomicalLore: 'The Zenith of the Solar Chariot: Maximum summer daylight in the Northern Hemisphere (12 parts day vs. 6 parts night). Peak radiance of Archangel Uriel’s solar governance.',
    zodiacSign: 'Cancer (The Crab)',
    solarMonth: 'Month 4 (Tammuz)',
    warpDestination: 'castle-vr',
    warpLabel: 'Warp to Scottish VR Castle'
  },
  {
    id: 'gate-5-av',
    name: 'Fifth Portal of Heaven (Gate of Av)',
    hebrewName: 'שער חמישי - אב',
    geezName: 'ኆኅት፡ ኃምስ፡',
    category: 'gate',
    x: -225,
    y: 390,
    radius: 16,
    color: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.8)',
    enochChapter: '1 Enoch 72:26–28',
    passage: '“And the sun rises from that fourth portal, and sets in the fourth, and returns and comes to the fifth portal of the east five and thirty mornings, and rises from it and sets in the fifth portal.”',
    geezVerse: 'ወይወጽእ፡ ፀሐይ፡ እምውስተ፡ ኆኅት፡ ኃምስ፡',
    astronomicalLore: 'The Portal of Flaming Regulus: Daylight begins its gradual descent from 11 parts to 7 parts as cosmic fire cleanses the heavenly spheres.',
    zodiacSign: 'Leo (The Lion)',
    solarMonth: 'Month 5 (Av)',
    warpDestination: 'codex-ar',
    warpLabel: 'Warp to Codex AR Portal'
  },
  {
    id: 'gate-6-elul',
    name: 'Sixth Portal of Heaven (Gate of Elul)',
    hebrewName: 'שער שישי - אלול',
    geezName: 'ኆኅት፡ ሳድስ፡',
    category: 'gate',
    x: -390,
    y: 225,
    radius: 16,
    color: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 0.8)',
    enochChapter: '1 Enoch 72:29–32',
    passage: '“And on that day the day becomes equal to the night, and the night becomes nine parts and the day nine parts.”',
    geezVerse: 'ወበይእቲ፡ ዕለት፡ ይከውን፡ ዕለት፡ ማዕከለ፡ ሌሊት፡',
    astronomicalLore: 'The Portal of the Scribe’s Ear of Corn: Preparatory gate of repentance and heavenly balance before the Great Seventh Month.',
    zodiacSign: 'Virgo (The Virgin)',
    solarMonth: 'Month 6 (Elul)',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View Truth Map Exhibition'
  },
  {
    id: 'gate-7-tishrei',
    name: 'Seventh Portal of Heaven (Autumnal Equinox Gate)',
    hebrewName: 'שער שביעי - תשרי',
    geezName: 'ኆኅት፡ ሳብዕ፡',
    category: 'gate',
    x: -450,
    y: 0,
    radius: 20,
    color: '#d4af37',
    glowColor: 'rgba(212, 175, 55, 0.85)',
    enochChapter: '1 Enoch 72:33–37',
    passage: '“And on that day the sun rises from that portal and sets in the west, and returns to the east and rises in the third portal one and thirty mornings, and sets in the west in that portal.”',
    geezVerse: 'ወበይእቲ፡ ዕለት፡ ይሠርቅ፡ ፀሐይ፡ እምውስተ፡ ሳብዕ፡ ኆኅት፡',
    astronomicalLore: 'The Autumn Equinox: Scales of Divine Judgment. Day and night stand in perfect symmetry (9 parts and 9 parts). The Great Day of Atonement portal.',
    zodiacSign: 'Libra (The Scales)',
    solarMonth: 'Month 7 (Tishrei)',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Medieval Hall'
  },
  {
    id: 'gate-8-cheshvan',
    name: 'Eighth Portal of Heaven (Gate of Cheshvan)',
    hebrewName: 'שער שמיני - חשוון',
    geezName: 'ኆኅት፡ ሳምን፡',
    category: 'gate',
    x: -390,
    y: -225,
    radius: 15,
    color: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.8)',
    enochChapter: '1 Enoch 73:1–8',
    passage: '“And after this law I saw another law dealing with the smaller luminary, which is named the Moon. And her circumference is like the circumference of the heaven, and her chariot in which she rides is driven by the wind.”',
    geezVerse: 'ወእምድኅረ፡ ዝንቱ፡ ርኢኩ፡ ሕገ፡ ካልአ፡ በእንተ፡ ወርኅ፡',
    astronomicalLore: 'The Portal of Waters & Flood Memory: Night grows longer than day (10 parts night vs. 8 parts day). Gates of celestial rains and dew opened by angel Uriel.',
    zodiacSign: 'Scorpio (The Scorpion)',
    solarMonth: 'Month 8 (Cheshvan)',
    warpDestination: 'enochian-archive',
    warpLabel: 'Warp to Qabalah Watchtowers'
  },
  {
    id: 'gate-9-kislev',
    name: 'Ninth Portal of Heaven (Gate of Kislev)',
    hebrewName: 'שער תשיעי - כסלו',
    geezName: 'ኆኅት፡ ተስዕ፡',
    category: 'gate',
    x: -225,
    y: -390,
    radius: 15,
    color: '#8b5cf6',
    glowColor: 'rgba(139, 92, 246, 0.8)',
    enochChapter: '1 Enoch 74:1–16',
    passage: '“And I saw another course, a law for her, how according to that law she performs her monthly revolution.”',
    geezVerse: 'ወርኢኩ፡ ካልአ፡ ሑረተ፡ ሕገ፡ በእንቲአሃ፡',
    astronomicalLore: 'The Portal of the Celestial Archer: Deepening darkness (11 parts night vs. 7 parts day). The heavenly bow (Keshet) appears in the clouds as an eternal covenant.',
    zodiacSign: 'Sagittarius (The Archer)',
    solarMonth: 'Month 9 (Kislev)',
    warpDestination: 'workspace',
    warpLabel: 'Warp to Enoch Manuscript Viewer'
  },
  {
    id: 'gate-10-tevet',
    name: 'Tenth Portal of Heaven (Winter Solstice Gate)',
    hebrewName: 'שער עשירי - טבת',
    geezName: 'ኆኅት፡ ዐሥር፡',
    category: 'gate',
    x: 0,
    y: -450,
    radius: 22,
    color: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.9)',
    enochChapter: '1 Enoch 75:1–9',
    passage: '“And the leaders of the heads of the thousands, who are placed over the whole creation and over all the stars, have also to do with the four intercalary days, being not separated from their office, according to the reckoning of the year.”',
    geezVerse: 'ወመራሕያነ፡ ርእሶሙ፡ ለአእላፍ፡ እለ፡ ተሠይሙ፡ ዲበ፡ ኵሉ፡ ፍጥረት፡',
    astronomicalLore: 'The Winter Solstice: Longest night of the cosmos (12 parts night vs. 6 parts day). The sun hits its southern extreme and miraculously reverses course back toward the north.',
    zodiacSign: 'Capricorn (The Sea-Goat)',
    solarMonth: 'Month 10 (Tevet)',
    warpDestination: 'castle-vr',
    warpLabel: 'Warp to VR Text Pillar Room'
  },
  {
    id: 'gate-11-shevat',
    name: 'Eleventh Portal of Heaven (Gate of Shevat)',
    hebrewName: 'שער אחד עשר - שבט',
    geezName: 'ኆኅት፡ ዐሠርቱ፡ ወአሐዱ፡',
    category: 'gate',
    x: 225,
    y: -390,
    radius: 16,
    color: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.8)',
    enochChapter: '1 Enoch 76:1–14',
    passage: '“And at the ends of the earth I saw twelve portals open to all the quarters of the heaven, from which the winds go forth and blow over the earth.”',
    geezVerse: 'ወበአጽናፈ፡ ምድር፡ ርኢኩ፡ ዐሠርተ፡ ወክልኤተ፡ ኆኅታተ፡ ርኁዋተ፡',
    astronomicalLore: 'The Portal of Cosmic Rains & Sap of Trees: Light reawakens (8 parts day, 10 parts night). The 12 winds blow through the celestial apertures to nurture creation.',
    zodiacSign: 'Aquarius (The Water Bearer)',
    solarMonth: 'Month 11 (Shevat)',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Renaissance Gallery'
  },
  {
    id: 'gate-12-adar',
    name: 'Twelfth Portal of Heaven (Gate of Adar)',
    hebrewName: 'שער שנים עשר - אדר',
    geezName: 'ኆኅት፡ ዐሠርቱ፡ ወክልኤቱ፡',
    category: 'gate',
    x: 390,
    y: -225,
    radius: 16,
    color: '#eab308',
    glowColor: 'rgba(234, 179, 8, 0.8)',
    enochChapter: '1 Enoch 82:4–20',
    passage: '“Blessed are all the righteous, blessed are all those who walk in the way of righteousness and sin not as the sinners, in the reckoning of all their days in which the sun traverses the heaven, entering into and departing from the portals for thirty days with the heads over thousands of the order of the stars.”',
    geezVerse: 'ብፁዓን፡ ኵሎሙ፡ ጻድቃን፡ እለ፡ የሐውሩ፡ በፍኖተ፡ ጽድቅ፡',
    astronomicalLore: 'The Completion of the Solar Cycle: Final portal completing the 364-day circuit with the 4 quarterly seasonal intercalation days (Tekufot).',
    zodiacSign: 'Pisces (The Fishes)',
    solarMonth: 'Month 12 (Adar)',
    warpDestination: 'codex-ar',
    warpLabel: 'Warp to Codex AR World'
  },

  // ================= SACRED CONSTELLATIONS & LUMINARY STATIONS =================
  {
    id: 'constellation-orion',
    name: 'Orion / Kesil (The Heavenly Giant)',
    hebrewName: 'כסיל',
    geezName: 'ከሲል፡',
    category: 'constellation',
    x: 180,
    y: 120,
    radius: 20,
    color: '#60a5fa',
    glowColor: 'rgba(96, 165, 250, 0.9)',
    enochChapter: '1 Enoch 82:11–13 & Job 9:9',
    passage: '“These are the names of the leaders who divide the four parts of the year: Melkiel, Helemmelek, Meleyal, and Narel. And the names of them that lead them: Adnarel, Iyasusael, and Iylumiel.”',
    geezVerse: 'እሉ፡ እሙንቱ፡ አስማቲሆሙ፡ ለመራሕያን፡',
    astronomicalLore: 'The mighty celestial warrior constellation guiding the winter sky. In Enochian cosmology, its stars represent the bound angels of judgment and the watchers of the southern sky.',
    warpDestination: 'castle-vr',
    warpLabel: 'Enter VR Castle Star Chamber'
  },
  {
    id: 'constellation-pleiades',
    name: 'Pleiades / Kimah (The Seven Stars)',
    hebrewName: 'כימה',
    geezName: 'ኪማ፡',
    category: 'constellation',
    x: 280,
    y: 160,
    radius: 17,
    color: '#e0e7ff',
    glowColor: 'rgba(224, 231, 255, 0.95)',
    enochChapter: '1 Enoch 18:13–16',
    passage: '“I saw there seven stars like great burning mountains, and to me, when I inquired regarding them, the angel said: ‘This place is the end of heaven and earth: this has become a prison for the stars and the host of heaven.’”',
    geezVerse: 'ወርኢኩ፡ በህየ፡ ሰብዐተ፡ ከዋክብተ፡ ከመ፡ አድባር፡ ዐበይት፡ እለ፡ ይነድዱ፡',
    astronomicalLore: 'The Seven Sacred Luminaries in Taurus. In Enoch 18, their cyclical precision is the cosmic test of angelic obedience against transgression.',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Grok’s Curiosities'
  },
  {
    id: 'chariot-sun-uriel',
    name: 'The Great Solar Chariot of Uriel',
    hebrewName: 'מרכבת השמש ואוריאל',
    geezName: 'ሠረገላሁ፡ ለፀሐይ፡',
    category: 'luminary',
    x: 0,
    y: 0,
    radius: 28,
    color: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.95)',
    enochChapter: '1 Enoch 72:1–5 & 75:3',
    passage: '“Uriel, the holy angel who is over all the luminaries, showed me their positions, their rules, and their operations through the gates of heaven. The sun is driven by the breath of winds in his chariot through the ether of the sky.”',
    geezVerse: 'ዑራኤል፡ መልአክ፡ ቅዱስ፡ ዘዲበ፡ ኵሉ፡ ብርሃናት፡',
    astronomicalLore: 'The cosmic center of the Astronomical Book. Archangel Uriel commands the 364 daily solar circuits, illuminating the upper cosmos with unquenchable heavenly fire.',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Open Truth Map Exhibition'
  },
  {
    id: 'chariot-moon',
    name: 'The Silver Chariot of the Moon',
    hebrewName: 'מרכבת הירח',
    geezName: 'ሠረገላሁ፡ ለወርኅ፡',
    category: 'luminary',
    x: -140,
    y: -80,
    radius: 20,
    color: '#cbd5e1',
    glowColor: 'rgba(203, 213, 225, 0.9)',
    enochChapter: '1 Enoch 73:4–8 & 78:1–17',
    passage: '“She has fourteen portions of light, and she wanes and waxes in the gates of heaven, receiving light from the solar chariot according to exact divine proportion.”',
    geezVerse: 'ወቦታ፡ ዐሠርቱ፡ ወአርባዕቱ፡ ክፍለ፡ ብርሃን፡',
    astronomicalLore: 'Calculates the 29.5-day synodic lunar cycle and its intricate 14-phase division, harmonized with the 364-day solar covenant year.',
    warpDestination: 'enochian-archive',
    warpLabel: 'Warp to Shem HaMephorash'
  },
  {
    id: 'archangel-michael',
    name: 'Archangel Michael (Prince of the Stars of Light)',
    hebrewName: 'מיכאל',
    geezName: 'ሚካኤል፡',
    category: 'archangel',
    x: 0,
    y: 220,
    radius: 19,
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.9)',
    enochChapter: '1 Enoch 20:5 & 71:3',
    passage: '“Michael, one of the holy angels, who is set over the best part of mankind and over chaos.”',
    geezVerse: 'ሚካኤል፡ አሐዱ፡ እምቅዱሳን፡ መላእክት፡ ዘተሠይመ፡ ዲበ፡ ኄር፡ ሕዝብ፡',
    astronomicalLore: 'Commander of the heavenly armies and protector of righteous scribes. Rules the eastern solar quadrants and the celestial throne room.',
    warpDestination: 'castle-vr',
    warpLabel: 'Warp to Great Castle Hall'
  },
  {
    id: 'archangel-gabriel',
    name: 'Archangel Gabriel (Ruler of the Northern Portals)',
    hebrewName: 'גבריאל',
    geezName: 'ገብርኤል፡',
    category: 'archangel',
    x: -220,
    y: 0,
    radius: 19,
    color: '#c084fc',
    glowColor: 'rgba(192, 132, 252, 0.9)',
    enochChapter: '1 Enoch 20:7 & 40:9',
    passage: '“Gabriel, one of the holy angels, who is over Paradise and the serpents and the Cherubim.”',
    geezVerse: 'ገብርኤል፡ ዘዲበ፡ ገነት፡ ወአርዌ፡ ወኪሩቤል፡',
    astronomicalLore: 'The Angel of Annunciation and Cosmic Mysteries. Guardian of the Garden of Righteousness and the secret tree of wisdom.',
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to Holy Land Wing'
  },
  {
    id: 'mount-hermon',
    name: 'Mount Hermon (Descent of the 200 Watchers)',
    hebrewName: 'הר חרמון',
    geezName: 'ደብረ፡ አርሞን፡',
    category: 'mountain',
    x: 150,
    y: -220,
    radius: 18,
    color: '#f43f5e',
    glowColor: 'rgba(244, 63, 94, 0.9)',
    enochChapter: '1 Enoch 6:1–6',
    passage: '“And they were in all two hundred; who descended in the days of Jared on the summit of Mount Hermon, and they called it Mount Hermon, because they had sworn and bound themselves by mutual imprecations upon it.”',
    geezVerse: 'ወወረዱ፡ ውስተ፡ አርሞን፡ ደብር፡',
    astronomicalLore: 'The legendary terrestrial coordinates where angelic watchers descended to reveal astrology, astronomy, root-cutting, and metalworking to humanity.',
    warpDestination: 'workspace',
    warpLabel: 'View 4Q201 Aramaic Scroll'
  }
];

// Constellation Line Links connecting sacred star coordinates
export const CONSTELLATION_LINKS = [
  { from: 'chariot-sun-uriel', to: 'gate-1-nisan', color: 'rgba(255, 215, 0, 0.4)' },
  { from: 'chariot-sun-uriel', to: 'gate-4-tammuz', color: 'rgba(249, 115, 22, 0.4)' },
  { from: 'chariot-sun-uriel', to: 'gate-7-tishrei', color: 'rgba(212, 175, 55, 0.4)' },
  { from: 'chariot-sun-uriel', to: 'gate-10-tevet', color: 'rgba(59, 130, 246, 0.4)' },
  { from: 'gate-1-nisan', to: 'gate-2-iyyar' },
  { from: 'gate-2-iyyar', to: 'gate-3-sivan' },
  { from: 'gate-3-sivan', to: 'gate-4-tammuz' },
  { from: 'gate-4-tammuz', to: 'gate-5-av' },
  { from: 'gate-5-av', to: 'gate-6-elul' },
  { from: 'gate-6-elul', to: 'gate-7-tishrei' },
  { from: 'gate-7-tishrei', to: 'gate-8-cheshvan' },
  { from: 'gate-8-cheshvan', to: 'gate-9-kislev' },
  { from: 'gate-9-kislev', to: 'gate-10-tevet' },
  { from: 'gate-10-tevet', to: 'gate-11-shevat' },
  { from: 'gate-11-shevat', to: 'gate-12-adar' },
  { from: 'gate-12-adar', to: 'gate-1-nisan' },
  { from: 'constellation-orion', to: 'constellation-pleiades', color: 'rgba(96, 165, 250, 0.5)' },
  { from: 'constellation-orion', to: 'gate-1-nisan' },
  { from: 'constellation-pleiades', to: 'gate-2-iyyar' },
  { from: 'archangel-michael', to: 'gate-4-tammuz' },
  { from: 'archangel-gabriel', to: 'gate-7-tishrei' },
  { from: 'mount-hermon', to: 'gate-10-tevet' }
];

interface CelestialStarMapMuseumProps {
  onWarpView?: (view: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace', title?: string) => void;
  isInteractiveMode?: boolean;
  onToggleInteractiveMode?: (mode: boolean) => void;
  children?: React.ReactNode;
}

export function CelestialStarMapMuseum({
  onWarpView,
  isInteractiveMode: externalIsInteractive,
  onToggleInteractiveMode,
  children
}: CelestialStarMapMuseumProps) {
  const [internalInteractive, setInternalInteractive] = useState<boolean>(false);
  const isInteractive = externalIsInteractive !== undefined ? externalIsInteractive : internalInteractive;

  const [selectedNode, setSelectedNode] = useState<CelestialNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<CelestialNode | null>(null);
  const [showConstellationLines, setShowConstellationLines] = useState<boolean>(true);
  const [showAstrolabeRings, setShowAstrolabeRings] = useState<boolean>(true);
  const [showCyberGrid, setShowCyberGrid] = useState<boolean>(true);
  const [isAudioHumActive, setIsAudioHumActive] = useState<boolean>(false);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [speechActive, setSpeechActive] = useState<boolean>(false);
  const [travelSpeedMode, setTravelSpeedMode] = useState<'cruise' | 'warp' | 'hyper'>('cruise');
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showWatcherStars, setShowWatcherStars] = useState<boolean>(true);
  const [hoveredWatcher, setHoveredWatcher] = useState<WatcherStarBeacon | null>(null);
  const [selectedWatcher, setSelectedWatcher] = useState<WatcherStarBeacon | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Movable Modal Position States & Active Tab ('lore' | 'nasa' | 'stream' | 'satellite')
  const [nodeModalPos, setNodeModalPos] = useState<{ x: number; y: number } | null>(null);
  const [watcherModalPos, setWatcherModalPos] = useState<{ x: number; y: number } | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'lore' | 'nasa' | 'stream' | 'satellite'>('lore');
  const [showSatelliteTrackerModal, setShowSatelliteTrackerModal] = useState<boolean>(false);
  const [telemetryTick, setTelemetryTick] = useState<number>(0);
  const isDraggingModalRef = useRef<'node' | 'watcher' | null>(null);
  const dragOffsetRef = useRef<{ offsetX: number; offsetY: number }>({ offsetX: 0, offsetY: 0 });

  // 1-second live ephemeris clock tick
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute live NASA telemetry for active selected items
  const liveNodeTelemetry = useMemo(() => {
    if (!selectedNode) return null;
    return getRealtimeNasaTelemetry(selectedNode.id, selectedNode.name);
  }, [selectedNode, telemetryTick]);

  const liveWatcherTelemetry = useMemo(() => {
    if (!selectedWatcher) return null;
    return getRealtimeNasaTelemetry(selectedWatcher.id, selectedWatcher.title);
  }, [selectedWatcher, telemetryTick]);

  const liveWatcherSatellite = useMemo(() => {
    if (!selectedWatcher) return null;
    return getWatcherSatelliteTracking(selectedWatcher.id);
  }, [selectedWatcher, telemetryTick]);

  // Window drag event listeners for moving Angel / Celestial info across the canvas
  useEffect(() => {
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingModalRef.current) return;
      const clientX = 'touches' in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

      const modalWidth = 440;
      const modalHeight = 440;
      const maxX = Math.max(10, window.innerWidth - modalWidth - 10);
      const maxY = Math.max(10, window.innerHeight - modalHeight - 10);

      const newX = Math.min(Math.max(10, clientX - dragOffsetRef.current.offsetX), maxX);
      const newY = Math.min(Math.max(10, clientY - dragOffsetRef.current.offsetY), maxY);

      if (isDraggingModalRef.current === 'node') {
        setNodeModalPos({ x: newX, y: newY });
      } else if (isDraggingModalRef.current === 'watcher') {
        setWatcherModalPos({ x: newX, y: newY });
      }
    };

    const handlePointerUp = () => {
      isDraggingModalRef.current = null;
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, []);

  const handleStartDragNode = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const modalEl = document.getElementById('celestial-node-detail-modal');
    if (!modalEl) return;
    const rect = modalEl.getBoundingClientRect();
    dragOffsetRef.current = {
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top,
    };
    isDraggingModalRef.current = 'node';
  };

  const handleStartDragWatcher = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const modalEl = document.getElementById('celestial-watcher-detail-modal');
    if (!modalEl) return;
    const rect = modalEl.getBoundingClientRect();
    dragOffsetRef.current = {
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top,
    };
    isDraggingModalRef.current = 'watcher';
  };

  // Fullscreen Toggle Handler (Browser API + In-App Fallback)
  const handleToggleFullscreen = useCallback(() => {
    const elem = containerRef.current;
    if (!elem) return;
    if (!document.fullscreenElement) {
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(() => {
          setIsFullscreen((prev) => !prev);
        });
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {
          setIsFullscreen(false);
        });
      } else {
        setIsFullscreen(false);
      }
    }
  }, []);

  // Sync native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  // Keyboard shortcut for fullscreen (Key: F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleFullscreen]);

  // Viewport Transform State (pan X, pan Y, zoom scale, rotation angle)
  const transformRef = useRef<{
    x: number;
    y: number;
    scale: number;
    angle: number;
    isDragging: boolean;
    startX: number;
    startY: number;
    lastMouseX: number;
    lastMouseY: number;
  }>({
    x: 0,
    y: 0,
    scale: 0.85,
    angle: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
    lastMouseX: 0,
    lastMouseY: 0
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const droneOscRef = useRef<{ osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null>(null);

  // Background random stars generator (350 stars with twinkle speed and spectral colors)
  const cosmicStars = useMemo(() => {
    const stars = [];
    const colors = ['#ffffff', '#ffd700', '#38bdf8', '#c084fc', '#fbcfe8', '#fed7aa'];
    for (let i = 0; i < 420; i++) {
      const distance = Math.random() * 950 + 50;
      const angle = Math.random() * Math.PI * 2;
      stars.push({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: Math.random() * 2 + 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        twinkleSpeed: Math.random() * 0.04 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
    return stars;
  }, []);

  const handleToggleInteractive = (active: boolean) => {
    setInternalInteractive(active);
    if (onToggleInteractiveMode) {
      onToggleInteractiveMode(active);
    }
    if (active) {
      triggerPortalTransition({
        title: 'Entering Celestial Cyber-Space Portal',
        subtitle: 'The Book of Astrological Glory • 12 Heavenly Gates of Enoch',
        color: '#ffd700'
      });
    }
  };

  // Toggle ambient celestial drone
  const toggleAudioHum = () => {
    if (isAudioHumActive) {
      if (droneOscRef.current) {
        droneOscRef.current.gain.gain.exponentialRampToValueAtTime(0.0001, (audioContextRef.current?.currentTime || 0) + 0.5);
        setTimeout(() => {
          droneOscRef.current?.osc1.stop();
          droneOscRef.current?.osc2.stop();
          droneOscRef.current = null;
        }, 500);
      }
      setIsAudioHumActive(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioCtx();
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const now = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(108, now); // Sacred 108Hz harmonic

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(216, now); // 216Hz harmonic

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 1.2);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);

        droneOscRef.current = { osc1, osc2, gain };
        setIsAudioHumActive(true);
      } catch (e) {
        console.warn('Audio Drone could not be started:', e);
      }
    }
  };

  // Speech narration of selected celestial gate / node
  const speakNodePassage = (node: CelestialNode) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (speechActive) {
      setSpeechActive(false);
      return;
    }

    const textToRead = `${node.name}. From the Book of Heavenly Luminaries, ${node.enochChapter}. ${node.passage}. Astronomical lore: ${node.astronomicalLore}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.88;
    utterance.pitch = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const mysticVoice = voices.find(
      (v) => v.lang.includes('en-GB') || v.name.includes('Natural') || v.name.includes('Daniel')
    );
    if (mysticVoice) utterance.voice = mysticVoice;

    utterance.onstart = () => setSpeechActive(true);
    utterance.onend = () => setSpeechActive(false);
    utterance.onerror = () => setSpeechActive(false);

    window.speechSynthesis.speak(utterance);
  };

  // Warp directly to connected view
  const handleWarp = (node: CelestialNode) => {
    if (node.warpDestination && onWarpView) {
      playPortalWarpSound('warp');
      setTravelSpeedMode('hyper');
      triggerPortalTransition({
        title: `Traversing through ${node.name}`,
        subtitle: node.astronomicalLore,
        color: node.color
      });
      setTimeout(() => {
        setTravelSpeedMode('cruise');
      }, 2500);
      onWarpView(node.warpDestination, node.warpLabel);
      setSelectedNode(null);
    }
  };

  // Speech narration of Watcher Star Lore
  const speakWatcherLore = (watcher: WatcherStarBeacon) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (speechActive) {
      setSpeechActive(false);
      return;
    }

    const textToRead = `${watcher.title}. Leader: ${watcher.watcherLeader}. Reference: ${watcher.enochChapter}. ${watcher.scripturalPassage}. Historical context: ${watcher.historicalContext}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.88;
    utterance.pitch = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const mysticVoice = voices.find(
      (v) => v.lang.includes('en-GB') || v.name.includes('Natural') || v.name.includes('Daniel')
    );
    if (mysticVoice) utterance.voice = mysticVoice;

    utterance.onstart = () => setSpeechActive(true);
    utterance.onend = () => setSpeechActive(false);
    utterance.onerror = () => setSpeechActive(false);

    window.speechSynthesis.speak(utterance);
  };

  // Warp directly from Watcher Star Beacon
  const handleWarpWatcher = (watcher: WatcherStarBeacon) => {
    if (watcher.warpDestination && onWarpView) {
      playPortalWarpSound('warp');
      setTravelSpeedMode('hyper');
      triggerPortalTransition({
        title: `Warping to ${watcher.title}`,
        subtitle: watcher.historicalContext,
        color: watcher.coreColor
      });
      setTimeout(() => {
        setTravelSpeedMode('cruise');
      }, 2500);
      onWarpView(watcher.warpDestination, watcher.warpLabel);
      setSelectedWatcher(null);
    }
  };

  // Canvas Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    // Responsive High-DPI Resolution Sync
    const handleResize = () => {
      if (!canvas) return;
      const container = canvas.parentElement || document.getElementById('canvas-holder') || document.body;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = rect.width || window.innerWidth;
      const displayHeight = rect.height || window.innerHeight;

      // Sync internal resolution to match physical pixels
      canvas.width = Math.round(displayWidth * dpr);
      canvas.height = Math.round(displayHeight * dpr);
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const render = () => {
      time += 0.015;
      const dpr = window.devicePixelRatio || 1;
      const totalWidth = canvas.width;
      const totalHeight = canvas.height;
      const width = totalWidth / dpr;
      const height = totalHeight / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      const centerX = width / 2 + transformRef.current.x;
      const centerY = height / 2 + transformRef.current.y;
      const scale = transformRef.current.scale;

      // Auto-rotation if enabled
      if (autoRotate && !transformRef.current.isDragging) {
        transformRef.current.angle += 0.0006;
      }
      const angle = transformRef.current.angle;

      // 1. Deep Cosmic Void Background
      ctx.fillStyle = '#040407';
      ctx.fillRect(0, 0, width, height);

      // 2. Cyber-Space Galactic Center Radial Fog
      const nebulaRadius = Math.max(10, 650 * Math.max(0.1, scale));
      const nebulaGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        nebulaRadius
      );
      nebulaGrad.addColorStop(0, 'rgba(212, 175, 55, 0.12)');
      nebulaGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.07)');
      nebulaGrad.addColorStop(0.7, 'rgba(168, 85, 247, 0.04)');
      nebulaGrad.addColorStop(1, 'transparent');

      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      // 3. Cyber-Space Astrolabe Concentric Orbital Rings (364-Day Calendar Rings)
      if (showAstrolabeRings) {
        const rings = [150, 280, 450, 600, 750];
        rings.forEach((r, i) => {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0, r), 0, Math.PI * 2);
          ctx.strokeStyle = i === 2 ? 'rgba(212, 175, 55, 0.45)' : 'rgba(56, 189, 248, 0.16)';
          ctx.lineWidth = i === 2 ? 1.8 : 0.8;
          if (i % 2 === 1) ctx.setLineDash([6, 6]);
          else ctx.setLineDash([]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Degree tick marks on the 450px gate circle
          if (r === 450) {
            const ticks = 36;
            for (let t = 0; t < ticks; t++) {
              const tickAngle = (t / ticks) * Math.PI * 2;
              const x1 = Math.cos(tickAngle) * 442;
              const y1 = Math.sin(tickAngle) * 442;
              const x2 = Math.cos(tickAngle) * 458;
              const y2 = Math.sin(tickAngle) * 458;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.strokeStyle = t % 3 === 0 ? 'rgba(255, 215, 0, 0.7)' : 'rgba(255, 255, 255, 0.25)';
              ctx.lineWidth = t % 3 === 0 ? 1.5 : 0.75;
              ctx.stroke();
            }
          }
        });

        // Cardinal Cross Coordinates (North, South, East, West Portals)
        ctx.beginPath();
        ctx.moveTo(-780, 0);
        ctx.lineTo(780, 0);
        ctx.moveTo(0, -780);
        ctx.lineTo(0, 780);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 4. Cyber Grid Overlay
      if (showCyberGrid) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 0.5;
        const gridSize = 100;
        const limit = 800;
        for (let gx = -limit; gx <= limit; gx += gridSize) {
          ctx.beginPath();
          ctx.moveTo(gx, -limit);
          ctx.lineTo(gx, limit);
          ctx.stroke();
        }
        for (let gy = -limit; gy <= limit; gy += gridSize) {
          ctx.beginPath();
          ctx.moveTo(-limit, gy);
          ctx.lineTo(limit, gy);
          ctx.stroke();
        }
      }

      // 5. Ambient Twinkling Cosmic Stars
      cosmicStars.forEach((star) => {
        const twinkle = Math.sin(time * star.twinkleSpeed * 10 + star.twinklePhase);
        const alpha = Math.max(0.2, (twinkle + 1) / 2);
        ctx.beginPath();
        ctx.arc(star.x, star.y, Math.max(0.1, star.size), 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 6. Constellation Vector Link Lines
      if (showConstellationLines) {
        CONSTELLATION_LINKS.forEach((link) => {
          const fromNode = CELESTIAL_NODES.find((n) => n.id === link.from);
          const toNode = CELESTIAL_NODES.find((n) => n.id === link.to);
          if (fromNode && toNode) {
            ctx.beginPath();
            ctx.moveTo(fromNode.x, fromNode.y);
            ctx.lineTo(toNode.x, toNode.y);
            ctx.strokeStyle = link.color || 'rgba(56, 189, 248, 0.28)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        });
      }

      // 7. Interactive Celestial Nodes (12 Heavenly Portals, Constellations, Archangels)
      CELESTIAL_NODES.forEach((node) => {
        const isHovered = hoveredNode?.id === node.id;
        const isSelected = selectedNode?.id === node.id;

        // Outer Pulsing Glow Aura
        const glowPulse = Math.sin(time * 3 + node.x) * 4;
        const radius = Math.max(1, (node.radius + (isHovered ? 4 : 0) + (isSelected ? 6 : 0)) * (scale < 0.6 ? 1.3 : 1.0));
        const outerGlowRadius = Math.max(radius * 0.5, radius * 2.8 + glowPulse);

        const radial = ctx.createRadialGradient(
          node.x,
          node.y,
          Math.max(0.1, radius * 0.2),
          node.x,
          node.y,
          outerGlowRadius
        );
        radial.addColorStop(0, node.color);
        radial.addColorStop(0.4, node.glowColor);
        radial.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(node.x, node.y, outerGlowRadius, 0, Math.PI * 2);
        ctx.fillStyle = radial;
        ctx.fill();

        // Node Inner Core
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#ffffff' : node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Rotating Cyber-Space Targeting Reticle on Hover / Selection
        if (isHovered || isSelected) {
          ctx.save();
          ctx.translate(node.x, node.y);
          ctx.rotate(time * 2);

          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.1, radius * 1.8), 0, Math.PI * 1.4);
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.1, radius * 2.2), Math.PI, Math.PI * 2.4);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.restore();
        }

        // Node Label Typography (Anti-rotated so text remains upright)
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(-angle); // Keep labels readable!

        ctx.fillStyle = isSelected ? '#ffd700' : isHovered ? '#ffffff' : 'rgba(241, 245, 249, 0.85)';
        ctx.font = `${node.category === 'gate' ? 'bold 10px' : '9px'} 'Playfair Display', Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(node.name.split(' (')[0], 0, radius + 15);

        if (node.zodiacSign) {
          ctx.fillStyle = 'rgba(212, 175, 55, 0.75)';
          ctx.font = "8px ui-monospace, monospace";
          ctx.fillText(node.zodiacSign, 0, radius + 25);
        }

        ctx.restore();
      });

      ctx.restore(); // inner transform restore
      ctx.restore(); // high-DPI scaling restore

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      cancelAnimationFrame(animationId);
    };
  }, [
    cosmicStars,
    showConstellationLines,
    showAstrolabeRings,
    showCyberGrid,
    autoRotate,
    hoveredNode,
    selectedNode
  ]);

  // Coordinate Conversion helper for Mouse Clicks & Hovers
  const getCosmicCoordinates = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;

    const centerX = canvas.width / 2 + transformRef.current.x;
    const centerY = canvas.height / 2 + transformRef.current.y;
    const scale = transformRef.current.scale;
    const angle = transformRef.current.angle;

    // Inverse Translation
    const dx = (mouseX - centerX) / scale;
    const dy = (mouseY - centerY) / scale;

    // Inverse Rotation
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const cosmicX = dx * cos - dy * sin;
    const cosmicY = dx * sin + dy * cos;

    return { x: cosmicX, y: cosmicY };
  }, []);

  // Mouse Interaction Handlers for Pan, Drag, and Hit Detection
  const handleMouseDown = (e: React.MouseEvent) => {
    transformRef.current.isDragging = true;
    transformRef.current.startX = e.clientX;
    transformRef.current.startY = e.clientY;
    transformRef.current.lastMouseX = transformRef.current.x;
    transformRef.current.lastMouseY = transformRef.current.y;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (transformRef.current.isDragging) {
      const dx = e.clientX - transformRef.current.startX;
      const dy = e.clientY - transformRef.current.startY;
      transformRef.current.x = transformRef.current.lastMouseX + dx;
      transformRef.current.y = transformRef.current.lastMouseY + dy;
      setPanOffset({ x: transformRef.current.x, y: transformRef.current.y });
    } else {
      // Hit detection for hover state
      const { x, y } = getCosmicCoordinates(e.clientX, e.clientY);
      const hit = CELESTIAL_NODES.find((node) => {
        const dist = Math.hypot(node.x - x, node.y - y);
        return dist <= node.radius + 15;
      });
      setHoveredNode(hit || null);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const wasDragging =
      Math.abs(e.clientX - transformRef.current.startX) > 5 ||
      Math.abs(e.clientY - transformRef.current.startY) > 5;

    transformRef.current.isDragging = false;

    if (!wasDragging) {
      // Handle node click selection
      const { x, y } = getCosmicCoordinates(e.clientX, e.clientY);
      const clickedNode = CELESTIAL_NODES.find((node) => {
        const dist = Math.hypot(node.x - x, node.y - y);
        return dist <= node.radius + 18;
      });

      if (clickedNode) {
        setSelectedNode(clickedNode);
        playPortalWarpSound('activate');
      } else {
        setSelectedNode(null);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    transformRef.current.scale = Math.min(Math.max(transformRef.current.scale * zoomFactor, 0.35), 2.5);
  };

  const resetView = () => {
    transformRef.current.x = 0;
    transformRef.current.y = 0;
    transformRef.current.scale = 0.85;
    transformRef.current.angle = 0;
    setPanOffset({ x: 0, y: 0 });
  };

  const filteredNodes = useMemo(() => {
    return CELESTIAL_NODES.filter((node) => {
      const matchesCategory = activeCategoryFilter === 'all' || node.category === activeCategoryFilter;
      const matchesSearch =
        searchFilter.trim() === '' ||
        node.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        node.passage.toLowerCase().includes(searchFilter.toLowerCase()) ||
        node.astronomicalLore.toLowerCase().includes(searchFilter.toLowerCase()) ||
        (node.zodiacSign && node.zodiacSign.toLowerCase().includes(searchFilter.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategoryFilter, searchFilter]);

  return (
    <div
      ref={containerRef}
      id="celestial-star-map-museum-container"
      className={`relative w-full h-full min-h-0 flex-1 overflow-hidden select-none bg-[#040407] ${
        isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : ''
      }`}
    >
      {/* 0. CSS-Based Layered Starfield with Varying Speeds for Deep Space Travel */}
      <div
        id="css-layered-starfield"
        className={`css-starfield-container ${
          travelSpeedMode === 'warp' || travelSpeedMode === 'hyper' ? 'starfield-warp-active' : ''
        }`}
        aria-hidden="true"
      >
        {/* Distant Cosmic Nebula Glow Layer */}
        <div
          className="starfield-layer-nebula"
          style={{
            transform: `translate3d(${panOffset.x * 0.03}px, ${panOffset.y * 0.03}px, 0)`
          }}
        />

        {/* Layer 1: Distant Stars (Slowest Speed: ~110s) */}
        <div
          className="starfield-layer-distant"
          style={{
            transform: `translate3d(${panOffset.x * 0.1}px, ${panOffset.y * 0.1}px, 0)`,
            animationDuration: travelSpeedMode === 'hyper' ? '20s' : travelSpeedMode === 'warp' ? '45s' : '110s'
          }}
        />

        {/* Layer 2: Mid-Distance Stars (Medium Speed: ~45s) */}
        <div
          className="starfield-layer-mid"
          style={{
            transform: `translate3d(${panOffset.x * 0.25}px, ${panOffset.y * 0.25}px, 0)`,
            animationDuration: travelSpeedMode === 'hyper' ? '8s' : travelSpeedMode === 'warp' ? '18s' : '45s'
          }}
        />

        {/* Layer 3: Near Foreground Stars (Fast Speed: ~18s) */}
        <div
          className="starfield-layer-near"
          style={{
            transform: `translate3d(${panOffset.x * 0.5}px, ${panOffset.y * 0.5}px, 0)`,
            animationDuration: travelSpeedMode === 'hyper' ? '3s' : travelSpeedMode === 'warp' ? '7s' : '18s'
          }}
        />

        {/* Layer 4: Deep Space Velocity Streaks during Warp / Hyper-Drive */}
        {(travelSpeedMode === 'warp' || travelSpeedMode === 'hyper') && (
          <div
            className="starfield-travel-streaks"
            style={{
              animationDuration: travelSpeedMode === 'hyper' ? '2.5s' : '5s'
            }}
          />
        )}
      </div>

      {/* Interactive Watcher Pulsing Stars Layer (Enochian Lore Beacons) */}
      {showWatcherStars && (
        <div 
          id="watcher-stars-starfield-layer"
          className="absolute inset-0 pointer-events-none z-20 overflow-visible"
        >
          {WATCHER_STAR_BEACONS.map((watcher) => {
            const posX = `calc(${watcher.leftPercent}% + ${panOffset.x * watcher.parallaxFactor}px)`;
            const posY = `calc(${watcher.topPercent}% + ${panOffset.y * watcher.parallaxFactor}px)`;
            const isHovered = hoveredWatcher?.id === watcher.id;

            return (
              <div
                key={watcher.id}
                id={`watcher-star-${watcher.id}`}
                className={`watcher-interactive-star tooltip-align-${watcher.tooltipAlignment} ${
                  isHovered ? 'tooltip-active' : ''
                }`}
                style={{
                  top: posY,
                  left: posX
                }}
                onMouseEnter={() => {
                  setHoveredWatcher(watcher);
                  playPortalWarpSound('chime');
                }}
                onMouseLeave={() => setHoveredWatcher(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedWatcher(watcher);
                  playPortalWarpSound('activate');
                }}
                role="button"
                tabIndex={0}
                aria-label={`Interactive Watcher Star: ${watcher.title}`}
              >
                {/* Outer Pulsing Corona Rings */}
                <div
                  className="watcher-pulse-ring"
                  style={{ borderColor: watcher.haloColor }}
                />
                <div
                  className="watcher-pulse-ring pulse-secondary"
                  style={{ borderColor: watcher.coreColor }}
                />

                {/* Rotating Angelic/Solar Flare Rays */}
                <div className="watcher-star-rays" />

                {/* Glowing Pulsing Star Core */}
                <div
                  className="watcher-star-core"
                  style={{
                    background: `radial-gradient(circle, #ffffff 28%, ${watcher.coreColor} 70%, ${watcher.haloColor} 100%)`,
                    boxShadow: `0 0 10px #fff, 0 0 20px ${watcher.haloColor}, 0 0 35px ${watcher.coreColor}`
                  }}
                />

                {/* Star Leader Small Label Badge */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded-full bg-black/85 border border-[#d4af37]/40 text-[9px] font-mono text-amber-200 tracking-wider shadow-lg opacity-85 pointer-events-none">
                  {watcher.watcherLeader.split(' ')[0]}
                </div>

                {/* Floating Historical Lore Tooltip Card */}
                <div className="watcher-lore-tooltip font-sans text-left">
                  <div className="flex items-start justify-between gap-2 border-b border-amber-500/20 pb-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full animate-ping"
                          style={{ backgroundColor: watcher.coreColor }}
                        />
                        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                          {watcher.enochChapter}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-amber-100 mt-0.5 leading-snug">
                        {watcher.title}
                      </h4>
                      <p className="text-[10px] text-amber-200/75 font-serif italic">
                        {watcher.geezName} • {watcher.hebrewAramaic}
                      </p>
                    </div>
                    <span className="p-1 rounded-md bg-amber-500/10 text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-400/30" />
                    </span>
                  </div>

                  {/* Scriptural Passage */}
                  <p className="text-[11px] text-slate-300 font-serif italic leading-relaxed mb-2 bg-stone-950/70 p-2 rounded-lg border border-white/5">
                    {watcher.scripturalPassage}
                  </p>

                  {/* Revealed Secrets / Arts */}
                  <div className="mb-2">
                    <span className="text-[9px] font-mono font-bold text-rose-400 uppercase tracking-wider block mb-1">
                      Forbidden Revelations:
                    </span>
                    <ul className="space-y-0.5">
                      {watcher.forbiddenSecrets.slice(0, 3).map((secret, sIdx) => (
                        <li key={sIdx} className="text-[10px] text-slate-300 flex items-start gap-1">
                          <span className="text-amber-400 mt-0.5">•</span>
                          <span>{secret}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Historical Context */}
                  <div className="text-[10px] text-slate-300 leading-snug mb-3 bg-amber-950/20 p-2 rounded-lg border border-amber-500/20">
                    <strong className="text-amber-300 font-sans">Historical Lore: </strong>
                    {watcher.historicalContext}
                  </div>

                  {/* Action Quick Links */}
                  <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-white/10 text-[10px]">
                    <span className="text-slate-400 font-mono text-[9px] flex items-center gap-1">
                      <Info className="w-3 h-3 text-amber-400" />
                      Click star for full dossier
                    </span>
                    {watcher.warpDestination && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWarpWatcher(watcher);
                        }}
                        className="px-2 py-1 rounded bg-[#d4af37] hover:bg-amber-400 text-stone-950 font-bold text-[10px] flex items-center gap-1 transition-transform hover:scale-105 cursor-pointer shadow-md"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Warp</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 1. Canvas Interactive Celestial Cosmic Layer inside Responsive High-Res Container */}
      <div
        id="canvas-holder"
        className="canvas-holder absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-black z-0 pointer-events-auto"
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
          className={`responsive-canvas w-full h-full cursor-grab active:cursor-grabbing ${
            isInteractive ? 'pointer-events-auto' : 'pointer-events-auto'
          }`}
        />
      </div>

      {/* 2. Floating Cyber-Space Ambient HUD & Interactive Mode Controller */}
      <aside 
        aria-label="Celestial Star Map HUD Controls"
        className="absolute top-4 right-4 z-30 flex items-center gap-2 bg-black/75 backdrop-blur-md border border-[#d4af37]/40 rounded-full px-3 py-1.5 shadow-2xl"
      >
        <button
          onClick={() => handleToggleInteractive(!isInteractive)}
          id="toggle-celestial-portal-mode-btn"
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
            isInteractive
              ? 'bg-[#d4af37] text-stone-950 shadow-[0_0_15px_rgba(212,175,55,0.6)]'
              : 'bg-stone-900/90 text-amber-200 hover:bg-stone-800 border border-amber-500/30'
          }`}
          title="Toggle Fullscreen Celestial Star Map Portal Museum"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isInteractive ? 'Exit Cyber-Portal Mode' : 'Explore Celestial Star Map'}</span>
        </button>

        {/* Watcher Stars Quick Toggle */}
        <button
          onClick={() => {
            setShowWatcherStars(!showWatcherStars);
            playPortalWarpSound('chime');
          }}
          id="toggle-watchers-stars-hud-btn"
          className={`px-2.5 py-1 rounded-full text-[11px] font-sans font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1 ${
            showWatcherStars
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.35)]'
              : 'bg-stone-900/90 text-slate-400 hover:text-slate-200 border border-white/10'
          }`}
          title="Toggle Interactive Watchers & Historical Lore Stars in Starfield"
        >
          <Star className={`w-3 h-3 ${showWatcherStars ? 'text-rose-400 fill-rose-400' : 'text-slate-400'}`} />
          <span>{showWatcherStars ? 'Watchers Lore (5)' : 'Show Watchers'}</span>
        </button>

        {/* Deep Space Speed Quick Toggle */}
        <button
          onClick={() => {
            const next = travelSpeedMode === 'cruise' ? 'warp' : travelSpeedMode === 'warp' ? 'hyper' : 'cruise';
            setTravelSpeedMode(next);
            playPortalWarpSound('chime');
          }}
          id="toggle-starfield-speed-btn"
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1 ${
            travelSpeedMode === 'hyper'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.4)]'
              : travelSpeedMode === 'warp'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(56,189,248,0.4)]'
              : 'bg-stone-900/90 text-amber-200/90 hover:bg-stone-800 border border-white/10'
          }`}
          title={`Space Travel Speed: ${travelSpeedMode.toUpperCase()} (Distant: ${travelSpeedMode === 'hyper' ? '20s' : travelSpeedMode === 'warp' ? '45s' : '110s'}, Near: ${travelSpeedMode === 'hyper' ? '3s' : travelSpeedMode === 'warp' ? '7s' : '18s'})`}
        >
          <Zap className="w-3 h-3 text-[#d4af37]" />
          <span>{travelSpeedMode === 'hyper' ? 'HYPER' : travelSpeedMode === 'warp' ? 'WARP' : '1X'}</span>
        </button>

        <button
          onClick={toggleAudioHum}
          id="toggle-celestial-audio-hum-btn"
          className={`p-1.5 rounded-full transition-colors cursor-pointer ${
            isAudioHumActive ? 'bg-amber-500/20 text-[#d4af37] border border-[#d4af37]/50' : 'text-slate-400 hover:text-slate-200'
          }`}
          title={isAudioHumActive ? 'Mute 108Hz Celestial Drone' : 'Enable 108Hz Celestial Drone'}
        >
          {isAudioHumActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={resetView}
          id="reset-celestial-view-btn"
          className="p-1.5 rounded-full text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors cursor-pointer"
          title="Reset Celestial Coordinates & Center Sun"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen Mode Button */}
        <button
          onClick={handleToggleFullscreen}
          id="toggle-celestial-fullscreen-btn"
          className={`p-1.5 rounded-full transition-all cursor-pointer ${
            isFullscreen
              ? 'bg-amber-500/30 text-amber-300 border border-amber-400/60 shadow-[0_0_10px_rgba(212,175,55,0.4)]'
              : 'text-slate-400 hover:text-amber-200 hover:bg-white/10'
          }`}
          title={isFullscreen ? 'Exit Fullscreen (Key: F / Esc)' : 'Enter Fullscreen Starfield (Key: F)'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {/* 3. Fullscreen Cyber-Space Portal Museum Overlay when isInteractive is TRUE */}
      {isInteractive && (
        <div 
          id="celestial-cyberspace-hud"
          className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Top Holographic Navigation Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto bg-black/80 backdrop-blur-xl border border-[#d4af37]/30 rounded-2xl px-4 py-3 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#d4af37]">
                <Compass className="w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-amber-100 tracking-wide">
                    The Book of Astrological Glory
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-[#d4af37] font-mono text-[10px] uppercase font-bold tracking-wider">
                    Enoch 72–82
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono text-[9px] uppercase tracking-wider hidden md:inline">
                    Layered Starfield Engine
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-sans">
                  Interactive Moveable Celestial Portal Museum • Drag, Zoom, and Deep Space Travel
                </p>
              </div>
            </div>

            {/* Layer Toggles & Search */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Deep Space Travel Speed Controller */}
              <div className="flex items-center bg-stone-900/90 border border-white/10 rounded-full p-0.5 text-xs">
                <button
                  onClick={() => setTravelSpeedMode('cruise')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                    travelSpeedMode === 'cruise'
                      ? 'bg-amber-500/20 text-[#d4af37] border border-amber-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Sub-Light Cruise Speed (Distant: 110s, Mid: 45s, Near: 18s)"
                >
                  Cruise (1x)
                </button>
                <button
                  onClick={() => setTravelSpeedMode('warp')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                    travelSpeedMode === 'warp'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Warp Speed Velocity (Distant: 45s, Mid: 18s, Near: 7s)"
                >
                  Warp (3x)
                </button>
                <button
                  onClick={() => setTravelSpeedMode('hyper')}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                    travelSpeedMode === 'hyper'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Hyper-Drive Star Transit (Distant: 20s, Mid: 8s, Near: 3s)"
                >
                  Hyper (8x)
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search Gates, Orion, Uriel..."
                  className="bg-stone-900/90 border border-white/10 rounded-full pl-8 pr-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#d4af37] w-32 sm:w-44"
                />
              </div>

              <button
                onClick={() => setShowSatelliteTrackerModal(true)}
                className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 border border-cyan-400/50 flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(56,189,248,0.3)] cursor-pointer"
                title="Open Real-Time Watcher Satellite Tracking & Radar"
              >
                <Satellite className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                <span>Satellite Radar</span>
              </button>

              <button
                onClick={() => setShowConstellationLines(!showConstellationLines)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  showConstellationLines
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-stone-900 text-slate-400 border-white/10'
                }`}
              >
                Constellations
              </button>

              <button
                onClick={() => setShowAstrolabeRings(!showAstrolabeRings)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  showAstrolabeRings
                    ? 'bg-amber-500/20 text-[#d4af37] border-amber-500/40'
                    : 'bg-stone-900 text-slate-400 border-white/10'
                }`}
              >
                364-Day Rings
              </button>

              <button
                onClick={() => setAutoRotate(!autoRotate)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  autoRotate
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                    : 'bg-stone-900 text-slate-400 border-white/10'
                }`}
              >
                Auto-Drift
              </button>

              <button
                onClick={() => handleToggleInteractive(false)}
                className="p-1.5 rounded-full bg-stone-800 hover:bg-stone-700 text-slate-300 cursor-pointer"
                title="Return to Home View"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Fast-Travel Gate Strip */}
          <div className="pointer-events-auto bg-black/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 sm:p-3 shadow-2xl flex items-center gap-2 overflow-x-auto scrollbar-thin">
            <span className="text-[11px] font-mono font-bold text-[#d4af37] uppercase tracking-wider px-2 whitespace-nowrap">
              Celestial Portals:
            </span>
            {CELESTIAL_NODES.filter((n) => n.category === 'gate').map((gate) => (
              <button
                key={gate.id}
                onClick={() => {
                  setSelectedNode(gate);
                  playPortalWarpSound('activate');
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-sans whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                  selectedNode?.id === gate.id
                    ? 'bg-[#d4af37] text-stone-950 font-bold border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.7)]'
                    : 'bg-stone-900/80 hover:bg-stone-800 text-slate-300 border-white/10'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: gate.color }} />
                <span>{gate.name.split(' (')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Selected Node Holographic Telemetry Modal Drawer (Draggable by Seeker) */}
      {selectedNode && (
        <aside
          id="celestial-node-detail-modal"
          aria-label="Celestial Portal Telemetry Modal"
          style={
            nodeModalPos
              ? { left: `${nodeModalPos.x}px`, top: `${nodeModalPos.y}px`, bottom: 'auto' }
              : undefined
          }
          className={`z-40 max-w-md w-[92vw] sm:w-[440px] text-slate-100 animate-fade-in holographic-telemetry-panel ${
            !nodeModalPos ? 'absolute bottom-6 left-4 sm:left-6' : 'fixed'
          }`}
        >
          {/* Holographic Drag Handle Bar */}
          <div
            onMouseDown={handleStartDragNode}
            onTouchStart={handleStartDragNode}
            className="drag-handle-cursor flex items-center justify-between px-4 py-2 bg-cyan-950/40 border-b border-cyan-500/20 text-cyan-300 select-none group"
            title="Click and drag to move angel info anywhere on screen"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold tracking-wider">
              <GripVertical className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span>✦ SEEKER DRAG • MOVE INFORMATION</span>
            </div>
            <div className="flex items-center gap-1">
              {nodeModalPos && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setNodeModalPos(null);
                  }}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-800/80 hover:bg-stone-700 text-slate-300 hover:text-amber-300 transition-colors"
                  title="Reset to default anchor"
                >
                  <RotateCw className="w-2.5 h-2.5 inline mr-1" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full animate-ping"
                    style={{ backgroundColor: selectedNode.color }}
                  />
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                    {selectedNode.enochChapter}
                  </span>
                  {selectedNode.zodiacSign && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono text-[9px]">
                      {selectedNode.zodiacSign}
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[9px] flex items-center gap-1">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    NASA Linked
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-amber-100 mt-1">
                  {selectedNode.name}
                </h3>
                {selectedNode.geezName && (
                  <p className="text-xs font-serif text-amber-200/80 mt-0.5">
                    Ge’ez: <span className="font-semibold text-[#d4af37]">{selectedNode.geezName}</span>
                    {selectedNode.hebrewName && ` • Hebrew: ${selectedNode.hebrewName}`}
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelectedNode(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-100 cursor-pointer"
                title="Close Info Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Holographic Tab Selector: Lore vs NASA Ephemeris */}
            <div className="flex items-center gap-1 p-1 mb-3 rounded-xl bg-black/50 border border-cyan-500/30 text-xs">
              <button
                onClick={() => setActiveModalTab('lore')}
                className={`flex-1 py-1.5 px-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeModalTab === 'lore'
                    ? 'bg-amber-500/20 text-[#d4af37] border border-amber-500/40 shadow-[0_0_10px_rgba(212,175,55,0.25)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Scripture Lore</span>
              </button>
              <button
                onClick={() => setActiveModalTab('nasa')}
                className={`flex-1 py-1.5 px-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeModalTab === 'nasa'
                    ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(56,189,248,0.35)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Satellite className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
                <span>NASA Live Telemetry</span>
              </button>
            </div>

            {/* Tab 1: Scripture & Historical Lore */}
            {activeModalTab === 'lore' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-200 font-serif italic leading-relaxed bg-black/40 p-3 rounded-xl border border-white/10 shadow-inner">
                  {selectedNode.passage}
                </p>

                <div className="text-[11px] text-amber-200/90 font-sans leading-normal bg-amber-950/20 p-2.5 rounded-xl border border-amber-500/20">
                  <strong className="text-amber-400">Cosmic Significance:</strong> {selectedNode.astronomicalLore}
                </div>
              </div>
            )}

            {/* Tab 2: NASA Real-Time Ephemeris & Live Astronomical Location */}
            {activeModalTab === 'nasa' && liveNodeTelemetry && (
              <div className="space-y-2.5">
                {/* NASA Status Lock Ribbon */}
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>{liveNodeTelemetry.liveStatus}</span>
                  </div>
                  <span className="text-slate-400">{liveNodeTelemetry.epochUtc}</span>
                </div>

                {/* Live Real-Time Coordinates Grid */}
                <div className="grid grid-cols-2 gap-2 bg-black/60 p-3 rounded-xl border border-cyan-500/30">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Right Ascension (RA α):
                    </span>
                    <p className="text-xs font-mono font-bold text-cyan-300">
                      {liveNodeTelemetry.rightAscension}
                    </p>
                    <p className="text-[9px] font-mono text-slate-500">
                      {liveNodeTelemetry.raDegrees.toFixed(3)}° Ecliptic
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Declination (Dec δ):
                    </span>
                    <p className="text-xs font-mono font-bold text-cyan-300">
                      {liveNodeTelemetry.declination}
                    </p>
                    <p className="text-[9px] font-mono text-slate-500">
                      {liveNodeTelemetry.decDegrees.toFixed(3)}° Polar
                    </p>
                  </div>

                  <div className="space-y-0.5 pt-1.5 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Alt / Azimuth:
                    </span>
                    <p className="text-xs font-mono font-semibold text-amber-300">
                      Alt {liveNodeTelemetry.altitude}° • Az {liveNodeTelemetry.azimuth}°
                    </p>
                  </div>

                  <div className="space-y-0.5 pt-1.5 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Distance (JPL Horizon):
                    </span>
                    <p className="text-xs font-mono font-semibold text-amber-200">
                      {liveNodeTelemetry.distanceAuOrLy}
                    </p>
                  </div>
                </div>

                {/* Additional NASA Mission Telemetry Sensors */}
                {Object.keys(liveNodeTelemetry.additionalMetrics).length > 0 && (
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                      Live Mission Sensor Metrics:
                    </span>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                      {Object.entries(liveNodeTelemetry.additionalMetrics).map(([key, val]) => (
                        <div key={key} className="text-[10px] flex flex-col">
                          <span className="text-slate-400 text-[9px] truncate">{key}:</span>
                          <span className="font-mono font-semibold text-slate-200">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="text-[9px] font-mono text-slate-400 flex items-center justify-between px-1">
                  <span>Source: {liveNodeTelemetry.nasaObservationSource}</span>
                  <span className="text-cyan-400 font-bold">Mag {liveNodeTelemetry.apparentMagnitude}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/10">
              <button
                onClick={() => speakNodePassage(selectedNode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  speechActive
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-stone-800 hover:bg-stone-700 text-amber-200 border border-white/10'
                }`}
              >
                {speechActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speechActive ? 'Stop Voice' : 'Listen'}</span>
              </button>

              {selectedNode.warpDestination && (
                <button
                  onClick={() => handleWarp(selectedNode)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 via-amber-600 to-amber-500 hover:from-cyan-500 hover:to-amber-400 text-stone-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{selectedNode.warpLabel || 'Warp to Portal'}</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* 4b. Selected Watcher Star Holographic Telemetry Modal Drawer (Draggable by Seeker) */}
      {selectedWatcher && (
        <aside
          id="celestial-watcher-detail-modal"
          aria-label="Watcher Star Telemetry Modal"
          style={
            watcherModalPos
              ? { left: `${watcherModalPos.x}px`, top: `${watcherModalPos.y}px`, bottom: 'auto' }
              : undefined
          }
          className={`z-40 max-w-md w-[92vw] sm:w-[440px] text-slate-100 animate-fade-in holographic-telemetry-panel ${
            !watcherModalPos ? 'absolute bottom-6 left-4 sm:left-6' : 'fixed'
          }`}
        >
          {/* Holographic Drag Handle Bar */}
          <div
            onMouseDown={handleStartDragWatcher}
            onTouchStart={handleStartDragWatcher}
            className="drag-handle-cursor flex items-center justify-between px-4 py-2 bg-rose-950/50 border-b border-rose-500/20 text-rose-300 select-none group"
            title="Click and drag to move watcher info anywhere on screen"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold tracking-wider">
              <GripVertical className="w-3.5 h-3.5 text-rose-400 group-hover:scale-110 transition-transform" />
              <span>✦ SEEKER DRAG • MOVE WATCHER INFORMATION</span>
            </div>
            <div className="flex items-center gap-1">
              {watcherModalPos && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setWatcherModalPos(null);
                  }}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-800/80 hover:bg-stone-700 text-slate-300 hover:text-rose-300 transition-colors"
                  title="Reset to default anchor"
                >
                  <RotateCw className="w-2.5 h-2.5 inline mr-1" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-rose-500/20 pb-3 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full animate-ping"
                    style={{ backgroundColor: selectedWatcher.coreColor }}
                  />
                  <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider">
                    {selectedWatcher.enochChapter}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[9px]">
                    Watchers Lore
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[9px] flex items-center gap-1">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    NASA Track
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-amber-100 mt-1">
                  {selectedWatcher.title}
                </h3>
                <p className="text-xs font-serif text-amber-200/80 mt-0.5">
                  Leader: <span className="font-semibold text-rose-300">{selectedWatcher.watcherLeader}</span>
                  {selectedWatcher.geezName && ` • Ge’ez: ${selectedWatcher.geezName}`}
                </p>
              </div>

              <button
                onClick={() => setSelectedWatcher(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-100 cursor-pointer"
                aria-label="Close Watcher Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Holographic Tab Selector: Lore vs NASA Ephemeris vs Telemetry Stream vs Satellite Tracking */}
            <div className="flex items-center gap-1 p-1 mb-3 rounded-xl bg-black/50 border border-rose-500/30 text-xs">
              <button
                onClick={() => setActiveModalTab('lore')}
                className={`flex-1 py-1.5 px-1 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeModalTab === 'lore'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span className="hidden sm:inline">Secrets</span>
                <span className="sm:hidden">Lore</span>
              </button>
              <button
                onClick={() => setActiveModalTab('nasa')}
                className={`flex-1 py-1.5 px-1 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeModalTab === 'nasa'
                    ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(56,189,248,0.35)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Activity className="w-3 h-3 text-cyan-300" />
                <span className="hidden sm:inline">Ephemeris</span>
                <span className="sm:hidden">NASA</span>
              </button>
              <button
                onClick={() => setActiveModalTab('stream')}
                className={`flex-1 py-1.5 px-1 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeModalTab === 'stream'
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3 h-3 text-emerald-300 animate-pulse" />
                <span className="hidden sm:inline">Stream</span>
                <span className="sm:hidden">Log</span>
              </button>
              <button
                onClick={() => setActiveModalTab('satellite')}
                className={`flex-1 py-1.5 px-1 rounded-lg font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  activeModalTab === 'satellite'
                    ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Satellite className="w-3 h-3 text-amber-300" />
                <span className="hidden sm:inline">Radar</span>
                <span className="sm:hidden">Sat</span>
              </button>
            </div>

            {/* Tab 1: Scriptural Passage & Forbidden Revelations */}
            {activeModalTab === 'lore' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-200 font-serif italic leading-relaxed bg-black/40 p-3 rounded-xl border border-white/10 shadow-inner">
                  {selectedWatcher.scripturalPassage}
                </p>

                {/* Forbidden Revelations / Arts Taught */}
                <div className="bg-black/60 p-3 rounded-xl border border-rose-500/20">
                  <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                    Forbidden Knowledge & Revelations:
                  </span>
                  <ul className="space-y-1">
                    {selectedWatcher.forbiddenSecrets.map((secret, sIdx) => (
                      <li key={sIdx} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="text-[#d4af37] mt-0.5">✦</span>
                        <span>{secret}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Historical and Theological Context */}
                <div className="text-xs text-slate-300 leading-relaxed bg-amber-950/20 p-2.5 rounded-xl border border-amber-500/20">
                  <strong className="text-amber-300 font-sans block mb-1">Historical Context:</strong>
                  {selectedWatcher.historicalContext}
                </div>
              </div>
            )}

            {/* Tab 2: NASA Real-Time Ephemeris */}
            {activeModalTab === 'nasa' && liveWatcherTelemetry && (
              <div className="space-y-2.5">
                {/* NASA Status Lock Ribbon */}
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>{liveWatcherTelemetry.liveStatus}</span>
                  </div>
                  <span className="text-slate-400">{liveWatcherTelemetry.epochUtc}</span>
                </div>

                {/* Live Real-Time Coordinates Grid */}
                <div className="grid grid-cols-2 gap-2 bg-black/60 p-3 rounded-xl border border-cyan-500/30">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Right Ascension (RA α):
                    </span>
                    <p className="text-xs font-mono font-bold text-cyan-300">
                      {liveWatcherTelemetry.rightAscension}
                    </p>
                    <p className="text-[9px] font-mono text-slate-500">
                      {liveWatcherTelemetry.raDegrees.toFixed(3)}° Ecliptic
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Declination (Dec δ):
                    </span>
                    <p className="text-xs font-mono font-bold text-cyan-300">
                      {liveWatcherTelemetry.declination}
                    </p>
                    <p className="text-[9px] font-mono text-slate-500">
                      {liveWatcherTelemetry.decDegrees.toFixed(3)}° Polar
                    </p>
                  </div>

                  <div className="space-y-0.5 pt-1.5 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Alt / Azimuth:
                    </span>
                    <p className="text-xs font-mono font-semibold text-rose-300">
                      Alt {liveWatcherTelemetry.altitude}° • Az {liveWatcherTelemetry.azimuth}°
                    </p>
                  </div>

                  <div className="space-y-0.5 pt-1.5 border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      Distance (JPL Horizon):
                    </span>
                    <p className="text-xs font-mono font-semibold text-amber-200">
                      {liveWatcherTelemetry.distanceAuOrLy}
                    </p>
                  </div>
                </div>

                {/* Additional NASA Mission Telemetry Sensors */}
                {Object.keys(liveWatcherTelemetry.additionalMetrics).length > 0 && (
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                      Live Deep-Space Telemetry:
                    </span>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                      {Object.entries(liveWatcherTelemetry.additionalMetrics).map(([key, val]) => (
                        <div key={key} className="text-[10px] flex flex-col">
                          <span className="text-slate-400 text-[9px] truncate">{key}:</span>
                          <span className="font-mono font-semibold text-slate-200">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="text-[9px] font-mono text-slate-400 flex items-center justify-between px-1">
                  <span>Source: {liveWatcherTelemetry.nasaObservationSource}</span>
                  <span className="text-rose-400 font-bold">Mag {liveWatcherTelemetry.apparentMagnitude}</span>
                </div>
              </div>
            )}

            {/* Tab 3: Simulated Satellite Tracking & DSN Coherent Telemetry */}
            {activeModalTab === 'satellite' && liveWatcherSatellite && (
              <div className="space-y-2.5 font-mono text-xs">
                {/* Satellite Banner */}
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-cyan-950/50 border border-amber-500/40">
                  <div className="flex items-center justify-between text-[10px] text-amber-300 pb-1 border-b border-amber-500/20 mb-1.5">
                    <span className="font-bold flex items-center gap-1">
                      <Satellite className="w-3 h-3 text-amber-400 animate-pulse" />
                      <span>{liveWatcherSatellite.satelliteName}</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                      NORAD #{liveWatcherSatellite.noradId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">Orbit: <strong className="text-cyan-300">{liveWatcherSatellite.orbitType}</strong></span>
                    <span className="text-slate-300">Period: <strong className="text-amber-200">{liveWatcherSatellite.orbitalPeriodMin} min</strong></span>
                  </div>
                </div>

                {/* Orbital Mechanics & Velocity Vector */}
                <div className="grid grid-cols-2 gap-2 bg-black/60 p-2.5 rounded-xl border border-cyan-500/30 text-[11px]">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 uppercase">Orbital Velocity:</span>
                    <p className="font-bold text-emerald-300">{liveWatcherSatellite.velocityKmS} km/s</p>
                    <p className="text-[9px] text-slate-500">Alt: {liveWatcherSatellite.altitudeKm} km</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 uppercase">Keplerian Vector:</span>
                    <p className="font-bold text-cyan-300">Inc: {liveWatcherSatellite.inclinationDeg}°</p>
                    <p className="text-[9px] text-slate-500">Ecc: {liveWatcherSatellite.eccentricity}</p>
                  </div>

                  <div className="space-y-0.5 pt-1.5 border-t border-white/5 col-span-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">Ground Track Sub-Sat:</span>
                      <span className="text-slate-200 font-bold">
                        {liveWatcherSatellite.subSatLat > 0 ? `${liveWatcherSatellite.subSatLat}°N` : `${Math.abs(liveWatcherSatellite.subSatLat)}°S`},{' '}
                        {liveWatcherSatellite.subSatLon > 0 ? `${liveWatcherSatellite.subSatLon}°E` : `${Math.abs(liveWatcherSatellite.subSatLon)}°W`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* DSN Station Link */}
                <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-[10px] space-y-1">
                  <div className="flex items-center justify-between text-cyan-300 font-bold">
                    <span className="flex items-center gap-1">
                      <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                      <span>{liveWatcherSatellite.dsnStationLock}</span>
                    </span>
                    <span className="text-emerald-400">SNR: {liveWatcherSatellite.snrDb} dB</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400 pt-0.5">
                    <span>Carrier: {liveWatcherSatellite.carrierFreqGhz} GHz</span>
                    <span className="text-rose-400 font-bold">Doppler: {liveWatcherSatellite.dopplerShiftHz} Hz</span>
                  </div>
                </div>

                {/* Quick Link to Streaming Console */}
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <button
                    onClick={() => setActiveModalTab('stream')}
                    className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Terminal className="w-3 h-3 text-emerald-400 animate-pulse" />
                    <span>Open Telemetry Stream Console</span>
                  </button>
                </div>

                {/* Full Radar Dashboard Launch Button */}
                <button
                  onClick={() => setShowSatelliteTrackerModal(true)}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 via-amber-600 to-amber-500 hover:from-cyan-500 hover:to-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(56,189,248,0.3)] cursor-pointer"
                >
                  <Satellite className="w-3.5 h-3.5" />
                  <span>Launch Full Polar Radar Sky-Dome</span>
                </button>
              </div>
            )}

            {/* Tab 4: Live Scrolling Telemetry Console & Signal Latency Stream */}
            {activeModalTab === 'stream' && (
              <div className="space-y-2">
                <WatcherTelemetryStreamConsole
                  watcherId={selectedWatcher.id}
                  compact={true}
                  onOpenFullDashboard={() => setShowSatelliteTrackerModal(true)}
                />
              </div>
            )}

            {/* Action Controls */}
            <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/10">
              <button
                onClick={() => speakWatcherLore(selectedWatcher)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  speechActive
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-stone-800 hover:bg-stone-700 text-amber-200 border border-white/10'
                }`}
              >
                {speechActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speechActive ? 'Stop Voice' : 'Listen to Lore'}</span>
              </button>

              {selectedWatcher.warpDestination && (
                <button
                  onClick={() => handleWarpWatcher(selectedWatcher)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 via-amber-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-stone-950 font-bold text-xs shadow-lg shadow-rose-500/20 transition-all hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{selectedWatcher.warpLabel || 'Warp to Chapter'}</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* 5. Embedded Page Content (When Not in Full Interactive Mode) */}
      {!isInteractive && children && (
        <div className="relative z-10 w-full h-full overflow-y-auto pointer-events-auto">
          {children}
        </div>
      )}

      {/* 6. Fullscreen Watcher Satellite Radar & Telemetry Dashboard Modal */}
      {showSatelliteTrackerModal && (
        <div
          id="modal-watcher-satellite-tracking-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in"
          onClick={() => setShowSatelliteTrackerModal(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[92vh] flex flex-col pointer-events-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <WatcherSatelliteDashboard
              initialWatcherId={selectedWatcher ? selectedWatcher.id : 'watcher-star-hermon'}
              onClose={() => setShowSatelliteTrackerModal(false)}
              onWarpToNode={(targetId) => {
                const sat = WATCHER_SATELLITE_REGISTRY.find((s) => s.id === targetId);
                if (sat && onWarpView) {
                  setShowSatelliteTrackerModal(false);
                  triggerPortalTransition({
                    title: `Warping to ${sat.satelliteName}`,
                    subtitle: `NORAD #${sat.noradId} • ${sat.orbitType}`,
                    color: '#38bdf8'
                  });
                  onWarpView('enochian-archive', sat.satelliteName);
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
