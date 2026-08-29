import React, { useState, useMemo, useEffect } from 'react';
import { CelestialStarMapMuseum } from './CelestialStarMapMuseum';
import {
  Sparkles,
  BookOpen,
  Volume2,
  VolumeX,
  X,
  Scroll,
  Search,
  ChevronRight,
  Flame,
  Share2,
  Check,
  Maximize2,
  Compass,
  Zap,
  Globe,
  Sun,
  Moon,
  Shield,
  Eye,
  Key,
  Layers,
  Star,
  Feather,
  Crown,
  Radio,
  SlidersHorizontal,
  FolderLock,
  ArrowUpRight,
  FileCode,
  Download,
  Copy,
  ExternalLink,
  Code,
  Box
} from 'lucide-react';
import { STANDALONE_3D_LIBRARY_HTML_CODE } from '../data/standalone3DLibraryHtml';

export type NodeCategory = 'all' | 'lost-books' | 'codices' | 'gates' | 'pentateuch' | 'angels' | 'mysteries';

export interface EnochExhibit {
  id: string;
  title: string;
  subtitle: string;
  category: 'maps' | 'watchers' | 'manuscripts' | 'lineage' | 'exile';
  imageUrl: string;
  localImgFallback?: string;
  caption: string;
  chapterRef: string;
  geezText: string;
  aramaicRef: string;
  englishPassage: string;
  historicalContext: string;
  theologicalSignificance: string;
  keySymbols: string[];
  accentColor: string;
}

export interface ManuscriptLore {
  title: string;
  content: string;
  author?: string;
  thumbnail?: string;
}

export interface InformationNode {
  id: string;
  title: string;
  subtitle: string;
  category: 'lost-books' | 'codices' | 'gates' | 'pentateuch' | 'angels' | 'mysteries';
  categoryLabel: string;
  iconName: string;
  imageUrl: string;
  caption: string;
  chapterRef: string;
  geezText?: string;
  aramaicRef?: string;
  englishPassage: string;
  historicalContext: string;
  theologicalSignificance: string;
  keySymbols: string[];
  accentColor: string;
  coordinates?: string;
}

export const INFORMATION_NODES: InformationNode[] = [
  // 1. SACRED CODICES
  {
    id: 'node-jonah-to-qumran',
    title: 'From Jonah to Qumran',
    subtitle: 'Preservation in Earthenware Caves',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Scroll',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    caption: 'Exile, Diaspora, and the Survival of Sacred Texts in Dead Sea Jars',
    chapterRef: 'Dead Sea Scrolls 4Q201-4Q212',
    geezText: 'ወተረክበ፡ በመጻሕፍተ፡ በረድኤተ፡ እግዚአብሔር፡ ወተሠወረ፡ በውስተ፡ በዓት፡',
    aramaicRef: '4QEnᵃ (4Q201) Col. I-VI',
    englishPassage:
      '“During centuries of foreign domination, scribes carried sacred leather scrolls into the remote limestone cliffs of Qumran, sealing them in earthenware jars to preserve cosmic wisdom for the final generation.”',
    historicalContext:
      'Eleven distinct Aramaic Enoch manuscripts in Qumran Cave 4 proved definitively that 1 Enoch was widely read, revered, and copied in second-temple Judea alongside the Torah and Prophets.',
    theologicalSignificance:
      'Demonstrates the continuity of visionary literature across periods of national catastrophe, bridging the prophetic era with the apocalyptic worldview.',
    keySymbols: ['Qumran Jars', 'Limestone Caves', 'Hasmonean Script', 'Preserved Parchment'],
    accentColor: '#d4af37',
    coordinates: 'Qumran Cave 4 • 31.722° N, 35.459° E'
  },
  {
    id: 'node-book-of-jubilees',
    title: 'Book of Jubilees',
    subtitle: 'The 364-Day Solar Covenant',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Sun',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    caption: 'Different-Canon, Sacred Time, Heavenly History',
    chapterRef: 'Jubilees 4:17-24 & 1 Enoch 72-82',
    geezText: 'ወሄኖክ፡ ቀዳሚ፡ ዘተምህረ፡ ጽሕፈተ፡ ወጥበበ፡ ወተረክበ፡ ምስለ፡ መላእክት፡',
    aramaicRef: '4Q216-4Q228 (4QJubᵃ⁻ʰ)',
    englishPassage:
      '“Enoch was the first among men born upon earth who learned writing, knowledge, and wisdom, and who wrote down in a book the signs of heaven according to the order of their months.”',
    historicalContext:
      'Jubilees relies heavily on Enoch’s Astronomical Book, establishing a strictly solar liturgical year of 52 weeks (364 days) against lunar Hellenistic calendars.',
    theologicalSignificance:
      'Frames time itself as an unalterable divine architecture woven into creation before the foundation of the world.',
    keySymbols: ['364-Day Solar Cycle', 'Angel of Presence', '52 Sabbath Weeks', 'Heavenly Tablets'],
    accentColor: '#eab308',
    coordinates: 'Celestial Prime Meridian'
  },
  {
    id: 'node-exile-memory',
    title: 'Exile, Memory & Nile Papyrus',
    subtitle: 'Elephantine Island & Tobit',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Feather',
    imageUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80',
    caption: 'Jonah, Tobit, Elephantine & Qumran',
    chapterRef: 'Papyrus Cowley 30 & Tobit 14:4-7',
    geezText: 'ተዘከሩ፡ መሐላሁ፡ ለዕሩይ፡ ወሕዝበ፡ ኀበ፡ አሕዛብ፡ ዘተዘርዉ፡',
    aramaicRef: 'Aramaic Papyri of Elephantine',
    englishPassage:
      '“Remember the ancient words spoken to the fathers before the dispersion. For even in distant lands of exile, the voice of the holy watchers echoed across the waters of the Nile.”',
    historicalContext:
      'Documents from the Jewish military colony at Elephantine in Upper Egypt demonstrate a vibrant Aramaic-speaking diaspora preserving archaic sacred traditions alongside Qumran scribal circles.',
    theologicalSignificance:
      'God’s covenant and cosmic revelations are not confined to a single sanctuary building, but dwell wherever the sacred word is preserved and lived.',
    keySymbols: ['Nile Papyrus', 'Aramaic Cursive', 'Scattered Remnant', 'Ark of Memory'],
    accentColor: '#38bdf8',
    coordinates: 'Elephantine Island • 24.086° N, 32.887° E'
  },
  {
    id: 'node-great-lineage',
    title: 'The Great Lineage',
    subtitle: 'From Adam to Jesus via Enoch',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Crown',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Seventh from Adam and the Prophetic Chain',
    chapterRef: 'Genesis 5:21-24 & Jude 1:14-15',
    geezText: 'ሄኖክ፡ ሳድስ፡ እምአዳም፡ ወተነበየ፡ በእንተ፡ እሉ፡ ኵሎሙ፡',
    aramaicRef: 'Genesis Apocryphon (1Q20) Col. II-V',
    englishPassage:
      '“Enoch, the seventh from Adam, prophesied about them: ‘See, the Lord is coming with thousands upon thousands of His holy ones to judge everyone and to establish truth.’”',
    historicalContext:
      'The New Testament Epistle of Jude directly quotes 1 Enoch 1:9 as authentic prophecy, verifying the profound authority Enoch held in early Christian and Second Temple circles.',
    theologicalSignificance:
      'Enoch stands at the midpoint of primordial history as the archetype of bodily ascension and visionary priesthood.',
    keySymbols: ['Seventh Generation', 'Tree of Patriarchs', 'Methuselah', 'Prophetic Chain'],
    accentColor: '#f59e0b',
    coordinates: 'Genealogical Meridian'
  },
  {
    id: 'node-truth-map-watchers',
    title: 'Descent on Mount Hermon',
    subtitle: 'The 200 Watchers (Grigori)',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Shield',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Origin of Cosmic Conflict and Forbidden Arts',
    chapterRef: '1 Enoch 6:1 - 11:2',
    geezText: 'ወወረዱ፡ ውስተ፡ አርሞን፡ ደብር፡ በእንተዝ፡ ተሰምየ፡ ስሙ፡ አርሞን፡ እስመ፡ ተመሐሉ፡ በህየ፡',
    aramaicRef: '4QEnᵃ (4Q201) Col. III',
    englishPassage:
      '“And they were in all two hundred; who descended in the days of Jared on the summit of Mount Hermon, binding themselves by mutual oaths to reveal forbidden knowledge.”',
    historicalContext:
      'The Book of the Watchers (3rd century BCE) explains the origin of moral evil through angelic transgression rather than solely the Edenic fall.',
    theologicalSignificance:
      'Reveals the cosmic dimension of spiritual warfare and the ultimate justice of the divine throne against corruption.',
    keySymbols: ['Mount Hermon', '200 Grigori / Watchers', 'Azazel & Shemihaza', 'Chains of Darkness'],
    accentColor: '#8b5cf6',
    coordinates: 'Mount Hermon Peak • 33.416° N, 35.857° E'
  },
  {
    id: 'node-carried-through-fire',
    title: 'Carried Through Fire',
    subtitle: 'Lake Tana Monastic Treasuries',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Flame',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    caption: 'Preserved in Classical Ge’ez in the Ethiopian Highlands',
    chapterRef: 'EMML 2080 & Bodleian Bruce MS 74',
    geezText: 'ዘኢተቃጸለ፡ በእሳት፡ ወኢማሰነ፡ በውስተ፡ ምድር፡ ዘተዓቀበ፡ በኢትዮጵያ፡',
    aramaicRef: 'Bodleian Bruce MS 74 / EMML',
    englishPassage:
      '“Though empires turned scrolls into ashes and kingdoms fell to iron swords, the sacred books were carried south along the Red Sea into the Ethiopian highlands, guarded on the island monasteries of Lake Tana.”',
    historicalContext:
      'While 1 Enoch was largely lost to the Western European world for over a thousand years, it was completely preserved in Classical Ge’ez as an integral canonical book of the Ethiopian Orthodox Tewahedo Church.',
    theologicalSignificance:
      'Affirms that divine wisdom is preserved across diverse nations and languages through dedicated spiritual custodianship.',
    keySymbols: ['Monastic Treasuries', 'Lake Tana', 'Ge’ez Fidel Script', 'Illuminated Parchment'],
    accentColor: '#ef4444',
    coordinates: 'Lake Tana Monasteries • 12.000° N, 37.333° E'
  },
  {
    id: 'node-great-divide',
    title: 'The Great Divide & 7 Summits',
    subtitle: 'Alabaster & Lapis Lazuli Peaks',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Layers',
    imageUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?auto=format&fit=crop&w=1200&q=80',
    caption: 'Heaven, Fall, and Earth – Creation to Redemption',
    chapterRef: '1 Enoch 17:1 - 25:7',
    geezText: 'ወርኢኩ፡ አዕማደ፡ ሰማይ፡ ወርኢኩ፡ ማእከለ፡ ሰማይ፡ ወምድር፡ ምውቃቀ፡ ዐቢየ፡',
    aramaicRef: '4QEnᵇ (4Q202) Col. II',
    englishPassage:
      '“And they brought me to the place of darkness, and to a mountain whose summit reached to heaven. Beyond the pillars of heaven stood the seven summits of precious alabaster and lapis lazuli, reserved for the throne of God.”',
    historicalContext:
      'Enoch is guided by the Archangel Uriel through the cosmic geography of the universe, mapping the boundaries between creation, chaos, paradise, and judgment.',
    theologicalSignificance:
      'Provides a comprehensive moral and spatial map of the universe where every action is weighed against cosmic order.',
    keySymbols: ['Seven Mountains', 'Pillars of Heaven', 'Abyss of Stars', 'Tree of Life'],
    accentColor: '#10b981',
    coordinates: 'Cosmic Mountain Axis'
  },
  {
    id: 'node-maps-of-heaven',
    title: 'The Maps of Heaven',
    subtitle: 'The 12 Celestial Portals',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Compass',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    caption: 'Shown to Enoch by Archangel Uriel',
    chapterRef: '1 Enoch 72:1 - 82:20',
    geezText: 'መጽሐፈ፡ ኍልቈ፡ ብርሃናተ፡ ሰማይ፡ ዘአርአየኒ፡ ዑራኤል፡ መልአክ፡ ቅዱስ፡',
    aramaicRef: '4Q208-4Q211 (4QEnastrᵃ⁻ᵈ)',
    englishPassage:
      '“The book of the courses of the luminaries of the heaven, the relations of each, according to their classes, their dominion and their seasons, which Uriel, the holy angel who is their guide, showed unto me.”',
    historicalContext:
      'The Astronomical Book contains the oldest surviving Jewish scientific and calendar system, calculating exact solar solstices and lunar phases without Babylonian intercalations.',
    theologicalSignificance:
      'Luminaries follow strict divine obedience, providing humanity with a visual testimony of celestial order against moral chaos.',
    keySymbols: ['Twelve Heavenly Portals', 'Solar Chariot', 'Lunar Phases', 'Uriel’s Compass'],
    accentColor: '#06b6d4',
    coordinates: 'Equinoctial Colure'
  },
  {
    id: 'node-heavenly-realms',
    title: 'Heavenly Realms & Seraphim',
    subtitle: 'The Four Presences around the Throne',
    category: 'codices',
    categoryLabel: 'Sacred Codex',
    iconName: 'Eye',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    caption: 'Ophanim Wheels and the Lord of Spirits',
    chapterRef: '1 Enoch 40:1-10 & 71:1-17',
    geezText: 'ሚካኤል፡ ወገብርኤል፡ ወሩፋኤል፡ ወፋኑኤል፡ እለ፡ ይቀውሙ፡ ቅድመ፡ እግዚአ፡ አርዋሕ፡',
    aramaicRef: '4QEnᶜ (4Q204) Col. V',
    englishPassage:
      '“And around the throne were Seraphim, Cherubim, and Ophanim: and these are they who sleep not and guard the throne of His glory. And I saw four presences: Michael, Raphael, Gabriel, and Phanuel.”',
    historicalContext:
      'Enoch provides the most detailed angelology of the ancient world, naming the specific functions of the archangels and their intercession on behalf of humanity.',
    theologicalSignificance:
      'Establishes that the celestial world is inhabited by conscious ministering spirits engaged in prayer, justice, and cosmic maintenance.',
    keySymbols: ['Ophanim Wheels', 'Four Archangels', 'Flaming Seraphim', 'Lord of Spirits'],
    accentColor: '#ec4899',
    coordinates: 'Throne of Lapis Lazuli'
  },

  // 2. THE FIVE PENTATEUCH BOOKS OF ENOCH
  {
    id: 'node-book-watchers',
    title: 'I. Book of the Watchers',
    subtitle: 'Chapters 1–36 • 3rd Century BCE',
    category: 'pentateuch',
    categoryLabel: 'Enochian Pentateuch',
    iconName: 'Shield',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    caption: 'Descent on Mount Hermon, angelic transgression, and heavenly ascent',
    chapterRef: '1 Enoch 1–36',
    englishPassage:
      '“Holy Great One will come forth from His dwelling, and the eternal God will tread upon the earth, even on Mount Sinai, and appear from His camp in the strength of His heavenly might.”',
    historicalContext: 'Oldest known layer of 1 Enoch, found in multiple Aramaic copies at Qumran (4Q201-4Q206).',
    theologicalSignificance: 'Frames evil as systemic cosmic infection resolved by divine judgment.',
    keySymbols: ['Mount Hermon', 'Shemihaza', 'Azazel', 'Ascension of Enoch'],
    accentColor: '#8b5cf6'
  },
  {
    id: 'node-book-parables',
    title: 'II. The Book of Parables',
    subtitle: 'Chapters 37–71 • 1st Century BCE',
    category: 'pentateuch',
    categoryLabel: 'Enochian Pentateuch',
    iconName: 'Crown',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Pre-Existent Son of Man and the Ancient of Days',
    chapterRef: '1 Enoch 37–71',
    englishPassage:
      '“And there I saw One who had a head of days, and His head was white like wool, and with Him was another being whose countenance had the appearance of a man, full of grace like one of the holy angels.”',
    historicalContext: 'Contains the famous "Son of Man" messianic prophecies heavily referenced in the Gospels.',
    theologicalSignificance: 'Establishes high heavenly Christology and cosmic vindication for the persecuted.',
    keySymbols: ['Son of Man', 'Ancient of Days', 'Elect One', 'Throne of Glory'],
    accentColor: '#f59e0b'
  },
  {
    id: 'node-book-astronomical',
    title: 'III. The Astronomical Book',
    subtitle: 'Chapters 72–82 • 4th–3rd Century BCE',
    category: 'pentateuch',
    categoryLabel: 'Enochian Pentateuch',
    iconName: 'Compass',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    caption: 'The 364-Day Solar Clockwork & Uriel’s Portals',
    chapterRef: '1 Enoch 72–82',
    englishPassage:
      '“The sun rises in the first portal of the east, and sets in the sixth portal of the west. And according to the order of its course, it changes not one day throughout all centuries.”',
    historicalContext: 'Discovered in 4Q208–4Q211, predating the Hellenistic lunar calendar reforms.',
    theologicalSignificance: 'Integrates cosmic mathematics with the sacred rhythm of creation.',
    keySymbols: ['12 Portals', 'Solar Chariot', '364 Days', 'Archangel Uriel'],
    accentColor: '#06b6d4'
  },
  {
    id: 'node-book-dream-visions',
    title: 'IV. Book of Dream Visions',
    subtitle: 'Chapters 83–90 • c. 165 BCE',
    category: 'pentateuch',
    categoryLabel: 'Enochian Pentateuch',
    iconName: 'Scroll',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Animal Apocalypse and Symbolic World History',
    chapterRef: '1 Enoch 83–90',
    englishPassage:
      '“And I saw till a great sword was given to the sheep, and the sheep proceeded against all the beasts of the field to slay them, and all the beasts and birds fled before their face.”',
    historicalContext: 'An allegorical history from Adam (white bull) to the Maccabean warriors (horned lambs).',
    theologicalSignificance: 'Reveals God’s providential guidance through times of extreme geopolitical trial.',
    keySymbols: ['White Bull', 'Horned Lamb', 'Seventy Shepherds', 'New Jerusalem'],
    accentColor: '#10b981'
  },
  {
    id: 'node-book-epistle',
    title: 'V. Epistle & Apocalypse of Weeks',
    subtitle: 'Chapters 91–108 • 2nd Century BCE',
    category: 'pentateuch',
    categoryLabel: 'Enochian Pentateuch',
    iconName: 'Feather',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    caption: 'Ten Cosmic Epochs and Exhortation to the Righteous',
    chapterRef: '1 Enoch 91–108',
    englishPassage:
      '“In the seventh week an apostate generation will arise... and at its close the righteous will be chosen to receive sevenfold instruction concerning all creation.”',
    historicalContext: 'Structured into ten distinct historical weeks, culminating in universal righteousness.',
    theologicalSignificance: 'Provides moral fortitude and reassurance of eternal renewal to faithful communities.',
    keySymbols: ['Ten Weeks', 'Wisdom Plant', 'Sevenfold Secret', 'New Heaven'],
    accentColor: '#d4af37'
  },

  // 3. CELESTIAL GATES & ZODIAC
  {
    id: 'node-gate-nisan',
    title: 'Gate I • Nisan (Spring Equinox)',
    subtitle: 'Solar Chariot Prime Gateway • Aries',
    category: 'gates',
    categoryLabel: 'Celestial Gate',
    iconName: 'Sun',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    caption: 'First of the Eastern Portals through which the Sun emerges in equal light',
    chapterRef: '1 Enoch 72:6-12',
    englishPassage:
      '“The sun rises from that first portal through which it ascends in the beginning of the year, dividing the day and night into nine equal parts.”',
    historicalContext: 'Marks the biblical New Year and the awakening of vegetation across the fertile crescent.',
    theologicalSignificance: 'Symbolizes primordial dawn and renewal of the sacred covenant.',
    keySymbols: ['Vernal Equinox', 'Solar Chariot', 'Portal 1', 'Eastern Gate'],
    accentColor: '#f59e0b',
    coordinates: 'RA 00h 00m • Dec +00° 00\''
  },
  {
    id: 'node-gate-tammuz',
    title: 'Gate IV • Tammuz (Summer Solstice)',
    subtitle: 'Zenith of Solar Light • Cancer / Leo',
    category: 'gates',
    categoryLabel: 'Celestial Gate',
    iconName: 'Sun',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Northernmost Ascent where day reaches twelve parts and night six',
    chapterRef: '1 Enoch 72:13-18',
    englishPassage:
      '“And the sun ascends to the fourth portal in the zenith of summer, when the day is double the night in brilliance and strength.”',
    historicalContext: 'Calculated with precision in the Astronomical Book without intercalary lunar offsets.',
    theologicalSignificance: 'Represents the peak of illumination and spiritual clarity.',
    keySymbols: ['Solstice Gate', 'Twelvefold Day', 'Uriel’s Meridian', 'Portal 4'],
    accentColor: '#ef4444',
    coordinates: 'RA 06h 00m • Dec +23° 27\''
  },
  {
    id: 'node-gate-tishrei',
    title: 'Gate III • Tishrei (Autumn Equinox)',
    subtitle: 'The Great Ingathering • Libra',
    category: 'gates',
    categoryLabel: 'Celestial Gate',
    iconName: 'Moon',
    imageUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?auto=format&fit=crop&w=1200&q=80',
    caption: 'Balancing the Cosmic Scales before the Winter Winds',
    chapterRef: '1 Enoch 72:19-24',
    englishPassage:
      '“In the seventh month the sun enters the third portal, setting its course to bring the harvest and the weighing of all souls in equilibrium.”',
    historicalContext: 'Corresponds to Yom Kippur, Feast of Tabernacles, and cosmic judgment.',
    theologicalSignificance: 'The divine scales where moral deeds and celestial motions correspond.',
    keySymbols: ['Scales of Justice', 'Equinox Portal', 'Autumn Winds', 'Portal 3'],
    accentColor: '#8b5cf6',
    coordinates: 'RA 12h 00m • Dec +00° 00\''
  },
  {
    id: 'node-gate-tevet',
    title: 'Gate VI • Tevet (Winter Solstice)',
    subtitle: 'Nadir of Darkness & Rebirth • Capricorn',
    category: 'gates',
    categoryLabel: 'Celestial Gate',
    iconName: 'Star',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    caption: 'Southernmost Gate where the light turns back toward eternal spring',
    chapterRef: '1 Enoch 72:25-32',
    englishPassage:
      '“Then the sun departs to the sixth portal in the south, where the nights are long, until the turning of the wheels awakens the return of light.”',
    historicalContext: 'Observed as the turning point of the solar year by Dead Sea sectarians.',
    theologicalSignificance: 'Assurance that light is reborn from the deepest night.',
    keySymbols: ['Winter Portal', 'Turning of Wheels', 'Deepest Night', 'Portal 6'],
    accentColor: '#06b6d4',
    coordinates: 'RA 18h 00m • Dec -23° 27\''
  },

  // 4. ARCHANGELIC GUARDIANS
  {
    id: 'node-angel-michael',
    title: 'Archangel Michael',
    subtitle: 'Prince of Israel & Cosmic Commander',
    category: 'angels',
    categoryLabel: 'Angelic Guardian',
    iconName: 'Shield',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    caption: 'Guardian of the Righteous and Binder of Fallen Spirits',
    chapterRef: '1 Enoch 9:1, 10:11, 20:5',
    englishPassage:
      '“And the Lord said to Michael: Go, bind Semjaza and his associates who defiled themselves, that peace and justice may flourish upon the earth.”',
    historicalContext: 'Leader of the angelic host in Jewish, Christian, and Islamic traditions.',
    theologicalSignificance: 'Ultimate triumph of righteousness over moral corruption.',
    keySymbols: ['Sword of Light', 'Scales of Truth', 'Right Hand of God', 'Sapphire Shield'],
    accentColor: '#f59e0b'
  },
  {
    id: 'node-angel-uriel',
    title: 'Archangel Uriel',
    subtitle: 'Angel of Light & Celestial Cosmographer',
    category: 'angels',
    categoryLabel: 'Angelic Guardian',
    iconName: 'Compass',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    caption: 'Guide of the Luminaries, Solstices, and Enoch’s Visions',
    chapterRef: '1 Enoch 19:1, 20:2, 72:1',
    englishPassage:
      '“Uriel, one of the holy angels who is over the world and over Tartarus, showed me all the secrets of the sun, the moon, and the stars.”',
    historicalContext: 'Teacher of mathematics, celestial mechanics, and divine wisdom to Enoch.',
    theologicalSignificance: 'Illumination of the intellect to comprehend divine order.',
    keySymbols: ['Solar Disk', 'Lapis Compass', 'Astrolabe of Fire', 'Open Book of Stars'],
    accentColor: '#eab308'
  },
  {
    id: 'node-angel-raphael',
    title: 'Archangel Raphael',
    subtitle: 'Healer of Earth & Binder of Azazel',
    category: 'angels',
    categoryLabel: 'Angelic Guardian',
    iconName: 'Sparkles',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    caption: 'Over all the diseases and wounds of the sons of men',
    chapterRef: '1 Enoch 10:4, 20:3, 40:9',
    englishPassage:
      '“And the second is Raphael, who is set over all the diseases and wounds of the children of men, healing the earth that was corrupted.”',
    historicalContext: 'Central healer in the Book of Tobit and Enochic angelology.',
    theologicalSignificance: 'Restoration of physical and spiritual wholeness to creation.',
    keySymbols: ['Healing Flask', 'Staff of Life', 'Emerald Light', 'Dudael Chains'],
    accentColor: '#10b981'
  },
  {
    id: 'node-angel-metatron',
    title: 'Metatron (Enoch Transformed)',
    subtitle: 'Prince of the Countenance & Lesser YHVH',
    category: 'angels',
    categoryLabel: 'Angelic Guardian',
    iconName: 'Crown',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Supreme Heavenly Scribe and Merkabah Guide (3 Enoch)',
    chapterRef: '3 Enoch 4:1-10 & Genesis 5:24',
    englishPassage:
      '“Enoch walked with God: and he was not, for God took him. And his flesh was turned into flame, his veins into fire, his eyelashes into flashes of lightning.”',
    historicalContext: 'Highest angelic figure in Merkabah and Hekhalot mystical literature.',
    theologicalSignificance: 'Human potential elevated to cosmic divine participation.',
    keySymbols: ['Metatron’s Cube', '72 Wings of Fire', 'Crown of 1,000 Rays', 'Celestial Quill'],
    accentColor: '#06b6d4'
  },

  // 5. SACRED ARCHIVE • THE LOST BOOKS HAVE BEEN WAITING
  {
    id: 'node-lost-book-of-giants',
    title: 'The Book of Giants',
    subtitle: 'Qumran Cave 4 (4Q203, 4Q530-532)',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Flame',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Visions of Ohyah, Hahyah, and the Mission of Mahway',
    chapterRef: '4Q203 & 4Q530-532',
    geezText: 'ወይቤ፡ ኦሕያ፡ ለሕህያ፡ እኁሁ፡ ርኢኩ፡ ሎሚ፡ ሕልመ፡ ዘያደነግጽ፡',
    aramaicRef: '4QEnGiantsᵃ (4Q203) Frag. 7-8',
    englishPassage:
      '“The giants Ohyah and Hahyah awoke from terrifying visions of a great tablet submerged in water, whose letters were washed away leaving only three names. Mahway flew across the cosmic abyss to seek Enoch in the ends of the heavens for an interpretation.”',
    historicalContext:
      'Composed in Aramaic in the 2nd century BCE and widely circulated among the Dead Sea scrolls and later preserved in fragments in Manichaean Sogdian and Middle Persian texts across the Silk Road.',
    theologicalSignificance:
      'Illustrates the psychological reckoning of fallen beings and the cosmic certainty that corrupt powers cannot escape divine adjudication.',
    keySymbols: ['Submerged Tablet', 'Ohyah & Hahyah', 'Wings of Mahway', 'Cosmic Desert'],
    accentColor: '#f97316',
    coordinates: 'Qumran Cliffside Cave 4 • 31.722° N, 35.459° E'
  },
  {
    id: 'node-lost-2-enoch',
    title: '2 Enoch • The Secrets of Enoch',
    subtitle: 'The Ten Heavens & 360 Sacred Books',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Eye',
    imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    caption: 'Ascending to Aravoth and the Scribing of Primordial Creation',
    chapterRef: '2 Enoch (Slavonic) 22-25',
    geezText: 'ወተከሥተ፡ ኆኅተ፡ ሰማይ፡ ወርኢኩ፡ ብርሃነ፡ ዘኢይትነገር፡',
    aramaicRef: 'Slavonic Enoch Recension A & B',
    englishPassage:
      '“The Lord said to Vretil: Bring forth the reed of quick writing, and hand it to Enoch, and read to him from the books of heavenly secrets. And Enoch sat for thirty days and thirty nights, writing down all the 360 books of creation.”',
    historicalContext:
      'Dating to the 1st century CE before the destruction of the Second Temple, preserved in Old Church Slavonic manuscripts, containing the earliest description of the Tenth Heaven.',
    theologicalSignificance:
      'Maps the ascension of mortal humanity into the unapproachable brilliance of the divine throne.',
    keySymbols: ['Archangel Pravuil / Vretil', 'Ten Heavens', '360 Books', 'Adoil & Arkhas'],
    accentColor: '#38bdf8',
    coordinates: 'Tenth Heaven (Aravoth)'
  },
  {
    id: 'node-lost-3-enoch',
    title: '3 Enoch • Hebrew Book of Enoch',
    subtitle: 'Sefer Hekhalot & The Transfiguration',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Crown',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
    caption: 'Rabbi Ishmael Ascends to the Throne of the Merkabah',
    chapterRef: '3 Enoch (Sefer Hekhalot) 1–48',
    geezText: 'ወተወልጠ፡ ሥጋሁ፡ ለእሳት፡ ወአዕጽምቱ፡ ለነበልባል፡',
    aramaicRef: 'Ms. Vatican 228 / Oxford Opp. 598',
    englishPassage:
      '“Rabbi Ishmael said: When I ascended on high to behold the vision of the Merkabah, the Holy One sent Metatron, Prince of the Countenance, saying: I took Enoch son of Jared from the corrupt earth and appointed him ruler over all the ministering princes in the highest heavens.”',
    historicalContext:
      'The pinnacle text of the early Hekhalot (Palaces) Merkabah mystical movement, detailing the celestial thrones and the divine names inscribed upon the crown of Metatron.',
    theologicalSignificance:
      'Demonstrates the supreme mystical transformation of human nature into a fiery celestial witness.',
    keySymbols: ['Merkabah Throne', '72 Wings of Flame', 'Crown of Tetragrammaton', 'Hekhalot Palaces'],
    accentColor: '#06b6d4',
    coordinates: 'Seventh Palace (Hekhalot)'
  },
  {
    id: 'node-lost-book-of-jasher',
    title: 'The Book of Jasher',
    subtitle: 'Sefer HaYashar • The Upright Scroll',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Scroll',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    caption: 'The Lost Chronicle Cited in Joshua & 2 Samuel',
    chapterRef: 'Joshua 10:13 & 2 Samuel 1:18',
    geezText: 'መጽሐፈ፡ የሻር፡ ዘተጸሕፈ፡ በውስተ፡ ታሪክ፡',
    aramaicRef: 'Biblical Citations & Midrashic Corpus',
    englishPassage:
      '“Is this not written in the Book of Jasher? The sun stood still in the midst of heaven and hasted not to go down about a whole day, and the faithful kings of old walked in righteousness with the watchers.”',
    historicalContext:
      'Cited directly as an authoritative ancient chronicle in the Hebrew Bible (Joshua 10:13 and 2 Samuel 1:18), containing ancient pre-flood patriarchal narratives and celestial calendars.',
    theologicalSignificance:
      'Validates the ancient oral and written memory preserved alongside canonical scriptures across thousands of years.',
    keySymbols: ['Sun Standing Still', 'Ancient Kings', 'Patriarchal Chronicle', 'Upright Scroll'],
    accentColor: '#eab308',
    coordinates: 'Valley of Aijalon • 31.850° N, 35.016° E'
  },
  {
    id: 'node-lost-testament-twelve',
    title: 'Testament of the Twelve Patriarchs',
    subtitle: 'Visions of the Heavenly Heights',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Shield',
    imageUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80',
    caption: 'Prophetic Legacies and Celestial Portals of Patriarch Levi',
    chapterRef: 'Testament of Levi 2-5',
    geezText: 'ወርኢኩ፡ ሰማያተ፡ ተከሥቱ፡ ወመልአከ፡ እግዚአብሔር፡ ይቤለኒ፡ ቦእ፡',
    aramaicRef: '4Q213-214 (Aramaic Levi Document)',
    englishPassage:
      '“And the heavens were opened unto me, and I saw the holy mountain, and I was in it. And the angel of the Lord said unto me: Levi, enter and behold the secrets of the highest heavens and the eternal priesthood.”',
    historicalContext:
      'Fragments found in Qumran Cave 1 and 4 in ancient Aramaic (Aramaic Levi Document), providing deep visionary insights into angelic liturgies.',
    theologicalSignificance:
      'Bridges the moral teachings of the patriarchs with cosmic apocalyptic revelations.',
    keySymbols: ['Priesthood of Light', 'Seven Heavens', 'Holy Mountain', 'Testament Scroll'],
    accentColor: '#a855f7',
    coordinates: 'Mount of Ascension'
  },
  {
    id: 'node-lost-apocalypse-abraham',
    title: 'The Apocalypse of Abraham',
    subtitle: 'The Chariot & Archangel Iaoel',
    category: 'lost-books',
    categoryLabel: 'Sacred Lost Book',
    iconName: 'Sparkles',
    imageUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?auto=format&fit=crop&w=1200&q=80',
    caption: 'Ascending on the Wings of the Celestial Dove',
    chapterRef: 'Apocalypse of Abraham 9–18',
    geezText: 'ወተነሣእኩ፡ ምስለ፡ ኢያኦኤል፡ መልአክ፡ ዘይመርሕ፡',
    aramaicRef: 'Slavonic Paleia Chronographica',
    englishPassage:
      '“And the angel Iaoel, whose name is in the power of the ineffable Name, took me by my right hand and set me on my feet and led me to the edge of the flaming furnace, ascending on the wings of the celestial dove into the highest ether.”',
    historicalContext:
      'Composed in the late 1st or early 2nd century CE after the destruction of the Temple, preserving ancient Jewish mystical ascent traditions.',
    theologicalSignificance:
      'Affirms that in times when earthly sanctuaries fall, the true heavenly sanctuary remains indestructible and accessible through spiritual purity.',
    keySymbols: ['Archangel Iaoel', 'Flaming Chariot', 'Song of Cherubim', 'Celestial Dove'],
    accentColor: '#ec4899',
    coordinates: 'Furnace of Ur • 30.962° N, 46.104° E'
  }
];

export const ENOCH_EXHIBITS: EnochExhibit[] = INFORMATION_NODES.filter((n) => n.category === 'codices').map((n) => ({
  id: n.id.replace('node-', ''),
  title: n.title,
  subtitle: n.subtitle,
  category: 'manuscripts',
  imageUrl: n.imageUrl,
  caption: n.caption,
  chapterRef: n.chapterRef,
  geezText: n.geezText || 'ወተረክበ፡ በመጻሕፍተ፡ በረድኤተ፡ እግዚአብሔር፡',
  aramaicRef: n.aramaicRef || '4QEnᵃ (4Q201)',
  englishPassage: n.englishPassage,
  historicalContext: n.historicalContext,
  theologicalSignificance: n.theologicalSignificance,
  keySymbols: n.keySymbols,
  accentColor: n.accentColor
}));

export const MANUSCRIPT_LORE: ManuscriptLore[] = INFORMATION_NODES.slice(0, 9).map((n) => ({
  title: n.title,
  content: n.englishPassage,
  author: n.chapterRef,
  thumbnail: n.imageUrl
}));

// ============================================================================
// STARLIGHT CRYPTOGRAM METADATA & FORENSICS (SEEKER PROGRESSION SYSTEM)
// ============================================================================

export interface StarlightManuscriptOverlay {
  id: string;
  nodeId?: string;
  title: string;
  subtitle: string;
  constellation: string;
  celestialCoordinates: string;
  solarGate: string;
  spectralWavelength: string;
  radiocarbonDating: string;
  materialComposition: string;
  palimpsestAnalysis: string;
  angelicGematria: {
    sacredWord: string;
    hebrewGeez: string;
    numericalValue: number;
    celestialGate: string;
    esotericMeaning: string;
  };
  secretScribeSeal: string;
  historicalForensics: string;
  xpReward: number;
  iconGlyph: string;
  accentColor: string;
}

export const STARLIGHT_OVERLAYS: StarlightManuscriptOverlay[] = [
  {
    id: 'starlight-qumran-cave4',
    nodeId: 'node-jonah-to-qumran',
    title: '4Q201 Aramaic Palimpsest & Mineral Ink Radiometry',
    subtitle: 'Undertext Inscription Deciphered via Multispectral Ultraviolet Fluorescence',
    constellation: 'Taurus • Pleiades Cluster',
    celestialCoordinates: 'RA 03h 47m / Dec +24° 07′ • 31.722° N, 35.459° E',
    solarGate: 'Gate 2 (Spring Vernal Meridian)',
    spectralWavelength: '365nm UV & 940nm Infrared Luminescence',
    radiocarbonDating: '194–148 BCE (95.4% confidence interval, AMS Radiocarbon)',
    materialComposition: 'Prepared Mountain Ibex Vellum, Carbon Lampblack & Oak-Gall Tannin',
    palimpsestAnalysis:
      'Multispectral UV photography exposes an erased Paleo-Hebrew tetragrammaton glyph inscribed beneath line 4 of 4QEnᵃ. The underlying hand matches 3rd-century BCE scribal ligatures from the Ketef Hinnom amulets.',
    angelicGematria: {
      sacredWord: 'URIEL',
      hebrewGeez: 'אוּרִיאֵל / ዑራኤል',
      numericalValue: 248,
      celestialGate: 'Gate of Northern Solar Radiance (1 Enoch 72)',
      esotericMeaning: 'Light of the Ineffable Throne • Guide of the Heavenly Sun-Gates'
    },
    secretScribeSeal: 'Sigillum Scriptoris Qumranici • Cave 4 Jar Index #7',
    historicalForensics:
      'The earthenware storage jar was hermetically sealed with beeswax and Dead Sea bitumen, preserving delicate leather against millennia of limestone cave humidity.',
    xpReward: 45,
    iconGlyph: '✦',
    accentColor: '#d4af37'
  },
  {
    id: 'starlight-hermon-summit',
    nodeId: 'node-lost-book-of-giants',
    title: 'Watcher Descent Zenith & Mount Hermon Basalt Stele',
    subtitle: 'The 364-Day Solar Covenant & Angelic Oath Inscription (CIG 4543)',
    constellation: 'Orion • Alnitak, Alnilam & Mintaka',
    celestialCoordinates: 'RA 05h 35m / Dec -05° 23′ • 33.416° N, 35.856° E',
    solarGate: 'Gate 4 (Solstitial Peak Zenith)',
    spectralWavelength: '450nm Blue Grazing Light + 3D Micro-Photogrammetry',
    radiocarbonDating: 'Early Hellenistic Horizon • Pre-Roman Basalt Stratum',
    materialComposition: 'Crystalline Olivine Basalt with Inlaid Gilded Red Cinnabar',
    palimpsestAnalysis:
      '3D surface normal mapping of the summit inscription demonstrates that Greek inscription CIG 4543 was chiseled directly over an earlier Northwest Semitic inscription invoking the Watchers (Irin Qaddishin).',
    angelicGematria: {
      sacredWord: 'SHEMIHAZA',
      hebrewGeez: 'שַׁמְחֲזַאי / ሰምያዛ',
      numericalValue: 367,
      celestialGate: 'Zenith of the 200 Watchers (1 Enoch 6)',
      esotericMeaning: 'He Who Beholds the Divine Name • Chief of the Fallen Stars'
    },
    secretScribeSeal: 'Epigraph of the Holy Watchers • Mount Hermon Sanctuary',
    historicalForensics:
      'Located 2,814 meters above sea level at Qasr Antar, the highest ancient temple in the ancient world, aligned directly with the winter solstice sunrise.',
    xpReward: 50,
    iconGlyph: '⚡',
    accentColor: '#f97316'
  },
  {
    id: 'starlight-aravoth-10th',
    nodeId: 'node-lost-2-enoch',
    title: '10th Heaven (Aravoth) Reed of Quick Writing',
    subtitle: 'Archangel Pravuil’s 360 Sacred Primordial Codices',
    constellation: 'Cygnus • Deneb & Northern Cross',
    celestialCoordinates: 'RA 20h 42m / Dec +45° 16′ • Zenith of Aravoth',
    solarGate: 'Gate of Supreme Light (Tenth Heaven)',
    spectralWavelength: '530nm Raman Laser Spectroscopy',
    radiocarbonDating: '1st Century CE Primordial Apocalyptic Stratum',
    materialComposition: 'Transmuted Lapis Lazuli Pigment & Celestial Gold Ink',
    palimpsestAnalysis:
      'Slavonic recension A & B marginalia reveal ancient cryptographic number-letter substitutions used by late Second Temple mystical scribes recording the 360 books of cosmic origins.',
    angelicGematria: {
      sacredWord: 'PRAVUIL / VRETIL',
      hebrewGeez: 'פְּרָבוּאֵል / ፕራቩኤል',
      numericalValue: 269,
      celestialGate: 'Chamber of the Divine Books (2 Enoch 22)',
      esotericMeaning: 'Scribe of the Living Wisdom • Bearer of the Incorruptible Reed'
    },
    secretScribeSeal: 'Calamus Scriptoris Caelestis • Archangelical Reed Mark',
    historicalForensics:
      'Preserved through the Old Church Slavonic manuscript tradition in Kiev and Hilandar Monastery, directly transcribing lost Greek and Hebrew originals.',
    xpReward: 60,
    iconGlyph: '📜',
    accentColor: '#38bdf8'
  },
  {
    id: 'starlight-merkabah-throne',
    nodeId: 'node-lost-3-enoch',
    title: 'Metatron 72-Wings Fire Chariot Cryptogram',
    subtitle: 'The 70 Divine Secret Names Woven into the Merkabah Throne',
    constellation: 'Ursa Major • Pointer Stars to Polaris',
    celestialCoordinates: 'RA 11h 03m / Dec +61° 45′ • 7th Hekhalot Palace',
    solarGate: 'Gate of the Chariot Wheels (Ophanim)',
    spectralWavelength: '780nm Near-Infrared Fourier Transform Spectroscopy',
    radiocarbonDating: 'Rabbinic Merkabah Horizon • Ms. Vatican 228 Base',
    materialComposition: 'Parchment with Real Crushed Ruby Powder & Oak Gall Ink',
    palimpsestAnalysis:
      'The 7th Palace folios contain concentric micrographic circular diagrams encrypting the 72 letters of the expanded Name of God, arranged as the spokes of the Merkabah wheels.',
    angelicGematria: {
      sacredWord: 'METATRON',
      hebrewGeez: 'מֶטָטְרוֹן / ሚጣጥሮን',
      numericalValue: 314,
      celestialGate: 'The Throne of the Great Glory (3 Enoch 48)',
      esotericMeaning: 'Equal in Gematria to Shaddai (שַׁדַּי = 314) • Prince of the Countenance'
    },
    secretScribeSeal: 'Sigillum Merkabah • Seal of the 7th Heavenly Palace',
    historicalForensics:
      'Copied by esoteric circles of Ashkenazi Hasidei in the 12th century from ancient Babylonian Geonic manuscripts preserved in the Vatican Library.',
    xpReward: 75,
    iconGlyph: '👑',
    accentColor: '#06b6d4'
  },
  {
    id: 'starlight-solar-364',
    nodeId: 'node-book-of-jubilees',
    title: 'The 364-Day Solar Wheel & 12 Heavenly Portals',
    subtitle: 'The 52-Week Liturgical Covenant of Enoch (1 Enoch 72–82)',
    constellation: 'Draco • Ecliptic Pole Celestial Core',
    celestialCoordinates: 'RA 18h 00m / Dec +66° 33′ • Polar North Axis',
    solarGate: 'Equinoctial Alignment of the 4 Intercalary Days',
    spectralWavelength: 'Thermal Infrared Radiometry',
    radiocarbonDating: '2nd Century BCE Essene Calendar Matrix',
    materialComposition: 'Lambskin Scroll Treated with Dead Sea Mineral Salts',
    palimpsestAnalysis:
      'Tablets from 4Q208 and 4Q209 Astronomical Enoch reveal that the solar year of 364 days produces precisely 52 weeks, ensuring no Sabbath or festival ever falls on a profane day.',
    angelicGematria: {
      sacredWord: 'TEQUFAH',
      hebrewGeez: 'תְּקוּפָה / ተክፋት',
      numericalValue: 591,
      celestialGate: 'Fourth Portal of Rising Dawn (1 Enoch 72:6)',
      esotericMeaning: 'The Solar Revolution • The Unshakable Heavenly Order'
    },
    secretScribeSeal: 'Orbis Astronomicus Henoch • 364-Day Chronograph',
    historicalForensics:
      'Adopted by the Qumran community in staunch resistance to the lunar Seleucid Greek calendar, proving Enochic science was considered divinely revealed dogma.',
    xpReward: 50,
    iconGlyph: '☀️',
    accentColor: '#eab308'
  },
  {
    id: 'starlight-giants-tablet',
    nodeId: 'node-lost-book-of-jasher',
    title: 'The Submerged Tablet of Ohyah & Mahway’s Journey',
    subtitle: 'Manichaean Sogdian & Qumran Cave 4 Enochic Fragments',
    constellation: 'Cassiopeia • Celestial Queen of Heaven',
    celestialCoordinates: 'RA 00h 56m / Dec +60° 43′ • Cosmic Abyss Boundary',
    solarGate: 'Gate of Judgment across the Western Sea',
    spectralWavelength: 'Fiber-Optic Microscopic Reflectance',
    radiocarbonDating: '150 BCE – 100 CE Central Asian & Judean Synchronism',
    materialComposition: 'Silk Road Mulberry Paper & Judean Leather Vellum',
    palimpsestAnalysis:
      'A Sogdian translation from the Turfan Oasis directly mirrors the Aramaic fragments of 4Q530, confirming that the Book of Giants traveled over 5,000 miles across the Silk Road.',
    angelicGematria: {
      sacredWord: 'MAHWAY',
      hebrewGeez: 'מַהֲוַי / ማህዋይ',
      numericalValue: 61,
      celestialGate: 'Abyss of the Distant Heavens (4Q530)',
      esotericMeaning: 'The Winged Messenger of the Fallen • Seeker of Enoch'
    },
    secretScribeSeal: 'Tabula Ohyae • Fragment of Cave 4 Qumran',
    historicalForensics:
      'Discovered in fragmentary state in 1952, restoring the lost mythological dimension of pre-flood civilization and moral retribution.',
    xpReward: 55,
    iconGlyph: '🔥',
    accentColor: '#f43f5e'
  },
  {
    id: 'starlight-nag-hammadi',
    nodeId: 'node-lost-apocalypse-abraham',
    title: 'Pistis Sophia & The 13th Aeon Treasury of Light',
    subtitle: 'Sahidic Coptic Cryptogram & The Repentance Hymns (Codex Askewianus)',
    constellation: 'Andromeda • Spiral Celestial Horizon',
    celestialCoordinates: 'RA 00h 42m / Dec +41° 16′ • Upper Nile Valley Cleft',
    solarGate: 'The Gate of the Ineffable Treasury of Light',
    spectralWavelength: 'Synchrotron Radiation X-Ray Fluorescence',
    radiocarbonDating: 'c. 320–350 CE • Late Antique Upper Egypt',
    materialComposition: 'Papyrus Codex with Oak-Gall Ink and Gilded Highlights',
    palimpsestAnalysis:
      'X-ray fluorescence reveals iron-gall ink density differences across folio 142, indicating that the 13 songs of Sophia were copied by two distinct scribal hands with differing Coptic dialectal idioms.',
    angelicGematria: {
      sacredWord: 'SOPHIA',
      hebrewGeez: 'ⲤⲞⲪⲒⲀ / חָכְמָה / ጥበብ',
      numericalValue: 73,
      celestialGate: 'The 13th Aeon of Light (Pistis Sophia 1)',
      esotericMeaning: 'Primordial Wisdom • The Fallen and Restored Light'
    },
    secretScribeSeal: 'Sigillum Gnosticum • Codex Askewianus British Library MS Add 5114',
    historicalForensics:
      'Acquired in 1785 by Dr. Anthony Askew in London and later identified as one of the most complete surviving Gnostic codices in the world.',
    xpReward: 65,
    iconGlyph: '✨',
    accentColor: '#ec4899'
  }
];

// Harmonic Synth Chime for Starlight Interactions
function playStarlightChime(frequency = 528) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Pure celestial chime (Solfeggio 528 Hz or harmonic)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + 0.15);
    osc.frequency.exponentialRampToValueAtTime(frequency * 2, ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.25);
  } catch {}
}

export function BookOfEnochExhibition({
  onLaunchGrandLibrary,
  onLaunchVR,
  onLaunchAR,
  onLaunchMuseum,
  onLaunchArchive,
  onLaunchManuscriptMap,
  onOpenManuscriptWorkspace,
  onSelectEnochManuscript
}: {
  onLaunchGrandLibrary?: () => void;
  onLaunchVR: () => void;
  onLaunchAR?: () => void;
  onLaunchMuseum?: () => void;
  onLaunchArchive?: () => void;
  onLaunchManuscriptMap?: () => void;
  onOpenManuscriptWorkspace: () => void;
  onSelectEnochManuscript: () => void;
}) {
  const [selectedNode, setSelectedNode] = useState<InformationNode | null>(null);
  const [activeCategory, setActiveCategory] = useState<NodeCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isCelestialInteractive, setIsCelestialInteractive] = useState<boolean>(false);
  const [enlargedImage, setEnlargedImage] = useState<{ src: string; title: string; caption: string } | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'script' | 'origins' | 'cosmology'>('script');

  // Starlight Manuscript Meta-Data Overlays & Seeker Progression State
  const [unlockedStarlights, setUnlockedStarlights] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('seeker_unlocked_starlights');
      return saved ? JSON.parse(saved) : ['starlight-qumran-cave4'];
    } catch {
      return ['starlight-qumran-cave4'];
    }
  });
  const [selectedStarlight, setSelectedStarlight] = useState<StarlightManuscriptOverlay | null>(null);
  const [showStarlightMatrix, setShowStarlightMatrix] = useState<boolean>(false);
  const [starlightToast, setStarlightToast] = useState<{ message: string; xp: number } | null>(null);

  // Standalone 3D Grand Library Home Page Integration State
  const [showLive3DIframe, setShowLive3DIframe] = useState<boolean>(true);
  const [hasCopiedStandaloneCode, setHasCopiedStandaloneCode] = useState<boolean>(false);
  const [showSourceCodeModal, setShowSourceCodeModal] = useState<boolean>(false);

  const handleCopyStandaloneHtml = () => {
    navigator.clipboard.writeText(STANDALONE_3D_LIBRARY_HTML_CODE).then(() => {
      setHasCopiedStandaloneCode(true);
      setTimeout(() => setHasCopiedStandaloneCode(false), 3000);
    });
  };

  const handleDownloadStandaloneHtml = () => {
    const blob = new Blob([STANDALONE_3D_LIBRARY_HTML_CODE], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ancient-library-of-manuscripts-3d.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const unlockStarlightSecret = (starlight: StarlightManuscriptOverlay) => {
    playStarlightChime(528);
    const isNew = !unlockedStarlights.includes(starlight.id);

    if (isNew) {
      const nextUnlocked = [...unlockedStarlights, starlight.id];
      setUnlockedStarlights(nextUnlocked);
      try {
        localStorage.setItem('seeker_unlocked_starlights', JSON.stringify(nextUnlocked));

        // Increment Seeker Progression stats
        const currentStatsRaw = localStorage.getItem('seeker_progression_stats');
        let currentStats = currentStatsRaw
          ? JSON.parse(currentStatsRaw)
          : {
              totalXp: 0,
              seekerRank: 'Novice Scribe',
              unlockedCodices: [],
              restoredVerses: [],
              archivalDecipherments: [],
              consecratedRooms: [],
              earnedBadges: []
            };

        currentStats.totalXp = (currentStats.totalXp || 0) + starlight.xpReward;
        if (!currentStats.earnedBadges) currentStats.earnedBadges = [];
        if (!currentStats.earnedBadges.includes('badge-starlight-decoder')) {
          currentStats.earnedBadges.push('badge-starlight-decoder');
        }
        if (nextUnlocked.length >= 7 && !currentStats.earnedBadges.includes('badge-astral-archivist')) {
          currentStats.earnedBadges.push('badge-astral-archivist');
        }

        localStorage.setItem('seeker_progression_stats', JSON.stringify(currentStats));
        window.dispatchEvent(new CustomEvent('seeker-progression-updated', { detail: currentStats }));
      } catch (err) {
        console.error('Failed to persist seeker progression', err);
      }

      setStarlightToast({
        message: `Unlocked Manuscript Overlay: ${starlight.title}`,
        xp: starlight.xpReward
      });
      setTimeout(() => setStarlightToast(null), 4000);
    }

    setSelectedStarlight(starlight);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const filteredNodes = useMemo(() => {
    return INFORMATION_NODES.filter((node) => {
      const matchesCategory = activeCategory === 'all' || node.category === activeCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        node.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.chapterRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.englishPassage.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleCelestialWarp = (
    view: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace'
  ) => {
    setIsCelestialInteractive(false);
    if (view === 'castle-vr') onLaunchVR();
    else if (view === 'codex-museum' && onLaunchMuseum) onLaunchMuseum();
    else if (view === 'enochian-archive' && onLaunchArchive) onLaunchArchive();
    else if (view === 'codex-ar' && onLaunchAR) onLaunchAR();
    else if (view === 'workspace') onOpenManuscriptWorkspace();
  };

  const speakPassage = (node: InformationNode) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${node.title}. ${node.subtitle}. ${node.englishPassage}. Reference: ${node.chapterRef}.`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.88;
    utterance.pitch = 0.85;

    const voices = window.speechSynthesis.getVoices();
    const mysticVoice = voices.find(
      (v) =>
        v.lang.includes('en-GB') ||
        v.name.includes('Natural') ||
        v.name.includes('Daniel') ||
        v.name.includes('Serena')
    );
    if (mysticVoice) utterance.voice = mysticVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const copyCitation = (node: InformationNode) => {
    const citation = `"${node.title}" (${node.subtitle}) - Reference: ${node.chapterRef}. ${node.geezText ? 'Ge\'ez: ' + node.geezText : ''}`;
    navigator.clipboard.writeText(citation).then(() => {
      setCopiedId(node.id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const renderIcon = (iconName: string, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'Sun':
        return <Sun className={className} />;
      case 'Moon':
        return <Moon className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'Eye':
        return <Eye className={className} />;
      case 'Crown':
        return <Crown className={className} />;
      case 'Feather':
        return <Feather className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'Layers':
        return <Layers className={className} />;
      case 'Compass':
        return <Compass className={className} />;
      case 'Sparkles':
        return <Sparkles className={className} />;
      case 'Scroll':
      default:
        return <Scroll className={className} />;
    }
  };

  return (
    <CelestialStarMapMuseum
      isInteractiveMode={isCelestialInteractive}
      onToggleInteractiveMode={setIsCelestialInteractive}
      onWarpView={handleCelestialWarp}
    >
      <div
        id="book-of-enoch-exhibition-container"
        className="w-full h-full bg-[#f8fafc] text-stone-900 font-sans overflow-y-auto scroll-smooth selection:bg-stone-200 selection:text-stone-900"
      >
        {/* ======================= MINIMALIST TOP NAV ======================= */}
        <nav className="sticky top-0 left-0 right-0 bg-white/95 backdrop-blur-md z-40 border-b border-stone-200 px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Clean Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-300 flex items-center justify-center text-stone-700 shadow-2xs">
                <Compass className="w-4 h-4 text-stone-700" />
              </div>
              <div>
                <h1 className="font-serif text-sm sm:text-base font-bold text-stone-900 uppercase tracking-widest leading-none">
                  The Truth Map
                </h1>
                <p className="text-[10px] text-stone-500 font-mono mt-0.5">
                  1 Enoch • Celestial Coordinates
                </p>
              </div>
            </div>

            {/* Quick Action Pills */}
            <div className="flex items-center gap-2">
              {onLaunchGrandLibrary && (
                <button
                  onClick={onLaunchGrandLibrary}
                  id="nav-grand-library-3d-pill"
                  className="px-3.5 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all hover:scale-105 shadow-xs cursor-pointer"
                  title="Enter the 3D Vatican Grand Library"
                >
                  <span>🏛️</span>
                  <span>Grand Library (3D)</span>
                </button>
              )}

              {onLaunchManuscriptMap && (
                <button
                  onClick={onLaunchManuscriptMap}
                  id="nav-manuscript-map-pill"
                  className="px-3.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 border border-amber-600 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  title="Pin-Point Every Manuscript Found on Google Maps"
                >
                  <Globe className="w-3.5 h-3.5 text-stone-950" />
                  <span>Manuscripts Map</span>
                </button>
              )}

              <button
                onClick={() => setIsCelestialInteractive(true)}
                id="nav-celestial-map-pill"
                className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                title="Open Moveable Celestial Star Map"
              >
                <Sparkles className="w-3.5 h-3.5 text-stone-700" />
                <span className="hidden sm:inline">Star Map</span>
              </button>

              {onLaunchArchive && (
                <button
                  onClick={onLaunchArchive}
                  id="nav-qabalah-archive-pill"
                  className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-semibold hidden md:flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Qabalah & Enochian Archive"
                >
                  <BookOpen className="w-3.5 h-3.5 text-stone-700" />
                  <span>Qabalah</span>
                </button>
              )}

              {onLaunchMuseum && (
                <button
                  onClick={onLaunchMuseum}
                  id="nav-museum-pro-pill"
                  className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-semibold hidden md:flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <span>Museum Pro</span>
                </button>
              )}

              <button
                onClick={onLaunchVR}
                id="nav-enter-vr-sanctuary-pill"
                className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Enter 3D Scottish Ruin Sanctuary"
              >
                <Sparkles className="w-3.5 h-3.5 text-stone-700" />
                <span>Sanctuary VR</span>
              </button>
            </div>
          </div>
        </nav>

        {/* ======================= CLEAN OPEN HERO ======================= */}
        <section className="relative px-4 sm:px-8 pt-12 pb-8 max-w-7xl mx-auto flex flex-col items-center text-center">
          {/* Quick Category Indicator Pill */}
          <button
            onClick={() => setIsCelestialInteractive(true)}
            className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-mono tracking-wider transition-all cursor-pointer shadow-2xs"
          >
            <span className="w-2 h-2 rounded-full bg-stone-700 animate-pulse" />
            <span>THE ARCHIVUM APOSTOLICUM MATRIX • PICK &amp; CHOOSE A NODE</span>
            <ChevronRight className="w-3 h-3 text-stone-500" />
          </button>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold text-stone-900 tracking-tight mb-2">
            Explore Sacred Information Nodes
          </h2>

          <p className="text-sm sm:text-base text-stone-600 font-light max-w-2xl mx-auto mb-6 leading-relaxed">
            Freely navigate the ancient visionary universe. Touch or click any node to expand its original script, celestial coordinates, and deep historical paleography.
          </p>

          {/* ======================= INTERACTIVE STARLIGHT METADATA MATRIX (SEEKER PROGRESSION) ======================= */}
          <div className="w-full max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-stone-900 text-stone-100 border border-stone-800 shadow-lg relative overflow-hidden">
            {/* Ambient Background Starlight Glow */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                  <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase font-semibold">
                    Interactive Starlight Palimpsest Matrix
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-[10px] font-mono text-stone-300">
                    Seeker Progression
                  </span>
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-wide flex items-center gap-2">
                  <span>Celestial Manuscript Overlays</span>
                  <span className="text-xs font-mono font-normal text-amber-300">
                    ({unlockedStarlights.length}/{STARLIGHT_OVERLAYS.length} Unlocked)
                  </span>
                </h3>
                <p className="text-xs text-stone-400 mt-0.5 max-w-xl">
                  Click celestial starlight nodes to pierce the vellum underlayer and unlock multispectral radiometry, carbon forensics, and Angelic Gematria.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowStarlightMatrix(!showStarlightMatrix)}
                  id="btn-toggle-starlight-matrix"
                  className="px-3.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{showStarlightMatrix ? 'Hide Sky Grid' : 'Open Starlight Sky'}</span>
                </button>
              </div>
            </div>

            {/* Quick Interactive Starlight Points Bar */}
            <div className="mt-4 pt-3 border-t border-stone-800 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {STARLIGHT_OVERLAYS.map((starlight, sIdx) => {
                const isUnlocked = unlockedStarlights.includes(starlight.id);
                return (
                  <button
                    key={starlight.id}
                    onClick={() => unlockStarlightSecret(starlight)}
                    id={`btn-starlight-node-${starlight.id}`}
                    className={`group/star flex flex-col items-center text-center p-2 rounded-xl border transition-all cursor-pointer ${
                      isUnlocked
                        ? 'bg-stone-800/80 hover:bg-stone-800 border-amber-500/40 text-stone-200 hover:border-amber-400'
                        : 'bg-stone-900/60 hover:bg-stone-800/50 border-stone-800 text-stone-500 hover:text-stone-300'
                    }`}
                    title={isUnlocked ? `${starlight.title} (Unlocked)` : `Click to unlock hidden starlight metadata (+${starlight.xpReward} XP)`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs mb-1 transition-transform group-hover/star:scale-110 ${
                        isUnlocked
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-500/40 shadow-xs'
                          : 'bg-stone-800 text-stone-500 border border-stone-700'
                      }`}
                    >
                      <span>{starlight.iconGlyph}</span>
                    </div>
                    <span className="text-[10px] font-mono truncate w-full font-medium">
                      {starlight.constellation.split('•')[0].trim()}
                    </span>
                    <span className="text-[9px] font-mono text-stone-500">
                      {isUnlocked ? '✦ Unlocked' : `+${starlight.xpReward} XP`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ======================= NODE DISCOVERY FILTER BAR ======================= */}
          <div className="w-full max-w-4xl bg-white p-2 sm:p-2.5 rounded-2xl border border-stone-200 shadow-sm flex flex-wrap items-center justify-between gap-3 mb-4">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `All Nodes (${INFORMATION_NODES.length})`, icon: Layers },
                { id: 'lost-books', label: 'Lost Books (6)', icon: Star },
                { id: 'codices', label: 'Sacred Codices', icon: Scroll },
                { id: 'pentateuch', label: 'The 5 Books', icon: BookOpen },
                { id: 'gates', label: 'Celestial Gates', icon: Compass },
                { id: 'angels', label: 'Archangels', icon: Shield }
              ].map((cat) => {
                const IconComponent = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as NodeCategory)}
                    id={`filter-node-category-${cat.id}`}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-stone-900 text-white font-bold shadow-xs'
                        : 'bg-stone-50 text-stone-700 hover:text-stone-900 hover:bg-stone-100 border border-stone-200'
                    }`}
                  >
                    <IconComponent className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Search */}
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search lost books, angels, portals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ======================= SACRED ARCHIVE: THE LOST BOOKS SHOWCASE ======================= */}
        {(activeCategory === 'all' || activeCategory === 'lost-books') && searchQuery === '' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-8 mb-10">
            <div className="relative overflow-hidden rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-300 text-stone-700 text-[11px] font-mono tracking-widest uppercase mb-3">
                    <Sparkles className="w-3 h-3 text-stone-700" />
                    <span>Sacred Archive</span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 leading-tight mb-2">
                    The Lost Books Have Been Waiting
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
                    Preserved through flood, empire, and exile in the hidden caves of Qumran, the monasteries of Lake Tana, and ancient Aramaic fragments. Select any lost text below to unlock its hidden teachings.
                  </p>
                </div>

                <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => setActiveCategory('lost-books')}
                    id="btn-filter-lost-books"
                    className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>View All 6 Lost Books</span>
                  </button>
                  {onLaunchVR && (
                    <button
                      onClick={onLaunchVR}
                      id="btn-vr-lost-library"
                      className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-stone-700" />
                      <span>Enter VR Lost Sanctuary</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick-Scroll Lost Books Shelf */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6 pt-6 border-t border-stone-200">
                {INFORMATION_NODES.filter((n) => n.category === 'lost-books').slice(0, 6).map((book) => (
                  <div
                    key={book.id}
                    onClick={() => setSelectedNode(book)}
                    className="group/shelf flex items-start gap-3 p-3 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-stone-200 hover:border-stone-400 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-stone-200">
                      <img
                        src={book.imageUrl}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover/shelf:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-serif font-bold text-stone-900 group-hover/shelf:text-stone-700 truncate transition-colors">
                        {book.title}
                      </h4>
                      <p className="text-[11px] text-stone-500 truncate mt-0.5 font-light">
                        {book.subtitle}
                      </p>
                      <span className="text-[10px] text-stone-600 font-mono inline-block mt-1">
                        {book.chapterRef.split('&')[0]} →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ======================= MINIMALIST INFORMATION NODES GRID ======================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredNodes.map((node) => {
              return (
                <div
                  key={node.id}
                  id={`info-node-${node.id}`}
                  onClick={() => setSelectedNode(node)}
                  className="group relative bg-white hover:bg-stone-50 rounded-2xl border border-stone-200 hover:border-stone-400 transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer overflow-hidden flex flex-col justify-between"
                >
                  {/* Top Thumbnail Image Header */}
                  <div className="relative w-full h-36 overflow-hidden bg-stone-100">
                    <img
                      src={node.imageUrl}
                      alt={node.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src =
                          'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />

                    {/* Category Pill */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-md border border-stone-200 text-[10px] font-mono text-stone-800 font-semibold shadow-2xs">
                      {renderIcon(node.iconName, 'w-3 h-3')}
                      <span>{node.categoryLabel}</span>
                    </div>

                    {/* Quick Lightbox Action */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnlargedImage({
                          src: node.imageUrl,
                          title: node.title,
                          caption: node.caption
                        });
                      }}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/80 hover:bg-stone-900 text-stone-700 hover:text-white transition-colors cursor-pointer shadow-2xs"
                      title="Enlarge Image"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Card Content: Pure Iconography & High-Impact Title */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 text-xs text-stone-500 font-mono">
                        <span className="truncate max-w-[200px]">{node.chapterRef.split('&')[0]}</span>
                      </div>

                      <h3 className="font-serif text-base sm:text-lg font-bold text-stone-900 group-hover:text-stone-700 transition-colors leading-snug">
                        {node.title}
                      </h3>

                      <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                        {node.subtitle}
                      </p>
                    </div>

                    {/* Node Action Footer */}
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-700 font-medium">
                      <span className="flex items-center gap-1 group-hover:text-stone-900">
                        <span>Inspect Node</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>

                      {/* Starlight Cryptogram Trigger if associated */}
                      {(() => {
                        const linkedStarlight = STARLIGHT_OVERLAYS.find(
                          (s) => s.nodeId === node.id || s.id.includes(node.id.replace('node-', ''))
                        );
                        if (linkedStarlight) {
                          const isUnlocked = unlockedStarlights.includes(linkedStarlight.id);
                          return (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                unlockStarlightSecret(linkedStarlight);
                              }}
                              id={`starlight-unlock-btn-${node.id}`}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                                isUnlocked
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200'
                                  : 'bg-stone-900 text-amber-300 hover:bg-stone-800 animate-pulse'
                              }`}
                              title={isUnlocked ? 'View unlocked starlight undertext' : `Click to unlock hidden starlight metadata (+${linkedStarlight.xpReward} XP)`}
                            >
                              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                              <span>{isUnlocked ? '✦ Palimpsest' : '✦ Unlock Meta'}</span>
                            </button>
                          );
                        }
                        return node.coordinates ? (
                          <span className="text-[10px] font-mono text-stone-400 hidden sm:inline truncate max-w-[120px]">
                            ✦ {node.coordinates.split('•')[0]}
                          </span>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredNodes.length === 0 && (
            <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
              <Compass className="w-8 h-8 text-stone-400 mx-auto mb-3 animate-spin-slow" />
              <p className="text-sm text-stone-600 font-serif">No information nodes match your search.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 px-4 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold cursor-pointer"
              >
                Reset Discovery Filters
              </button>
            </div>
          )}
        </section>

        {/* ======================= INTERACTIVE DEEP-DIVE MODAL OVERLAY ======================= */}
        {selectedNode && (
          <div
            id="node-deep-dive-overlay"
            className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                setIsSpeaking(false);
                setSelectedNode(null);
              }
            }}
          >
            <div className="bg-white border border-stone-200 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col text-stone-900 animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="p-4 sm:p-6 border-b border-stone-200 flex items-start justify-between gap-4 bg-stone-50 sticky top-0 z-20 backdrop-blur-md">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-stone-100 border border-stone-300 flex items-center justify-center text-stone-700 shrink-0 mt-0.5">
                    {renderIcon(selectedNode.iconName, 'w-5 h-5')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-stone-600 mb-1">
                      <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 text-[10px]">
                        {selectedNode.categoryLabel}
                      </span>
                      <span>•</span>
                      <span className="text-stone-500">{selectedNode.chapterRef}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 leading-tight">
                      {selectedNode.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 font-medium">
                      {selectedNode.subtitle}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (window.speechSynthesis) window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                    setSelectedNode(null);
                  }}
                  id="close-node-overlay-btn"
                  className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 border border-stone-200 transition-colors cursor-pointer shrink-0"
                  title="Close Node"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 space-y-6">
                {/* Hero Visualization Frame */}
                <div className="relative rounded-2xl overflow-hidden border border-stone-200 max-h-64 bg-stone-100">
                  <img
                    src={selectedNode.imageUrl}
                    alt={selectedNode.title}
                    className="w-full h-full object-cover"
                  />

                  {/* Audio Reciter Bar */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 p-2 rounded-xl bg-white/95 backdrop-blur-md border border-stone-200 shadow-sm">
                    <button
                      onClick={() => speakPassage(selectedNode)}
                      id="node-audio-recite-btn"
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-stone-900 text-white animate-pulse'
                          : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300'
                      }`}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Stop Recitation</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-stone-700" />
                          <span>Recite Sacred Translation</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => copyCitation(selectedNode)}
                      id="node-copy-citation-btn"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 text-[11px] text-stone-700 border border-stone-200 transition-colors cursor-pointer"
                      title="Copy Citation"
                    >
                      {copiedId === selectedNode.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3 h-3" />
                          <span className="hidden sm:inline">Citation</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                  {([
                    { id: 'script', label: 'Sacred Passage' },
                    { id: 'origins', label: 'Historical Origins' },
                    { id: 'cosmology', label: 'Cosmic Truth' }
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveModalTab(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-serif font-medium transition-all cursor-pointer ${
                        activeModalTab === tab.id
                          ? 'bg-stone-900 text-white font-bold shadow-xs'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab 1: Sacred Script & Passage */}
                {activeModalTab === 'script' && (
                  <div className="space-y-4">
                    {selectedNode.geezText && (
                      <div className="p-4 rounded-2xl bg-stone-50 border-l-4 border-stone-800 border-y border-r border-stone-200">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-stone-500 block mb-1">
                          Ethiopic Ge’ez Transcription
                        </span>
                        <p className="text-base sm:text-lg font-serif text-stone-900 font-bold leading-relaxed">
                          {selectedNode.geezText}
                        </p>
                      </div>
                    )}

                    <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-stone-500 block mb-1">
                        English Visionary Translation
                      </span>
                      <p className="text-sm text-stone-700 italic leading-relaxed">
                        {selectedNode.englishPassage}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tab 2: Historical & Scribal Origins */}
                {activeModalTab === 'origins' && (
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="text-xs font-serif font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Scroll className="w-3.5 h-3.5 text-stone-700" />
                      <span>Manuscript &amp; Scribal Archaeology</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {selectedNode.historicalContext}
                    </p>
                    {selectedNode.aramaicRef && (
                      <p className="text-[11px] font-mono text-stone-600 pt-2 border-t border-stone-200">
                        ✦ Primary Witness: {selectedNode.aramaicRef}
                      </p>
                    )}
                  </div>
                )}

                {/* Tab 3: Theological & Cosmic Truth */}
                {activeModalTab === 'cosmology' && (
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <h4 className="text-xs font-serif font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-stone-700" />
                      <span>Cosmic Significance &amp; Metaphysics</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {selectedNode.theologicalSignificance}
                    </p>
                  </div>
                )}

                {/* Archetypal Symbols Chips */}
                <div>
                  <h4 className="text-[10px] font-mono uppercase tracking-widest text-stone-500 mb-2">
                    Archetypal Symbols &amp; Keys
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.keySymbols.map((sym) => (
                      <span
                        key={sym}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200 text-stone-700 text-xs font-mono"
                      >
                        ✦ {sym}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-3 rounded-b-3xl">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedNode(null);
                      onLaunchVR();
                    }}
                    id="node-view-vr-btn"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-stone-300" />
                    <span>View in 3D VR</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedNode(null);
                      onSelectEnochManuscript();
                    }}
                    id="node-open-workspace-btn"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-medium transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-stone-700" />
                    <span>Open in Workspace</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    if (window.speechSynthesis) window.speechSynthesis.cancel();
                    setIsSpeaking(false);
                    setSelectedNode(null);
                  }}
                  id="node-done-btn"
                  className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= STARLIGHT CELESTIAL SKY MODAL ======================= */}
        {showStarlightMatrix && (
          <div
            id="starlight-sky-overlay-modal"
            className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowStarlightMatrix(false)}
          >
            <div
              className="w-full max-w-4xl bg-stone-900 border border-stone-800 text-stone-100 rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                      Celestial Starlight Matrix &amp; Palimpsest Overlays
                    </h3>
                    <p className="text-xs text-stone-400">
                      Seeker Progression: {unlockedStarlights.length} of {STARLIGHT_OVERLAYS.length} secret manuscript cryptograms unlocked.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowStarlightMatrix(false)}
                  className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Starlight Overlays Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {STARLIGHT_OVERLAYS.map((starlight) => {
                  const isUnlocked = unlockedStarlights.includes(starlight.id);
                  return (
                    <div
                      key={starlight.id}
                      onClick={() => {
                        setShowStarlightMatrix(false);
                        unlockStarlightSecret(starlight);
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isUnlocked
                          ? 'bg-stone-800/80 hover:bg-stone-800 border-amber-500/40 hover:border-amber-400'
                          : 'bg-stone-950/60 hover:bg-stone-900 border-stone-800 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-amber-400 font-semibold flex items-center gap-1.5">
                          <span>{starlight.iconGlyph}</span>
                          <span>{starlight.constellation}</span>
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                            isUnlocked
                              ? 'bg-amber-400/20 text-amber-300 border border-amber-500/40'
                              : 'bg-stone-800 text-stone-400'
                          }`}
                        >
                          {isUnlocked ? '✦ UNLOCKED' : `+${starlight.xpReward} XP TO UNLOCK`}
                        </span>
                      </div>

                      <h4 className="font-serif text-base font-bold text-white mb-1">
                        {starlight.title}
                      </h4>
                      <p className="text-xs text-stone-400 line-clamp-2 mb-3">
                        {starlight.subtitle}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-800">
                        <span>{starlight.solarGate}</span>
                        <span className="text-amber-400 group-hover:underline">Inspect Overlay →</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================= STARLIGHT MANUSCRIPT META-DATA OVERLAY MODAL ======================= */}
        {selectedStarlight && (
          <div
            id="starlight-metadata-modal"
            className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedStarlight(null)}
          >
            <div
              className="w-full max-w-3xl bg-white text-stone-900 rounded-3xl p-6 sm:p-8 shadow-2xl relative border border-stone-200 max-h-[92vh] overflow-y-auto animate-fade-in"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Badge */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center font-serif font-bold text-lg shadow-xs">
                    {selectedStarlight.iconGlyph}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 font-bold">
                        {selectedStarlight.constellation}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-stone-900 text-amber-300 text-[10px] font-mono font-bold">
                        +{selectedStarlight.xpReward} Seeker XP
                      </span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 mt-0.5">
                      {selectedStarlight.title}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedStarlight(null)}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Subtitle */}
              <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-950 text-xs leading-relaxed mb-6 font-serif">
                “{selectedStarlight.subtitle}”
              </div>

              {/* 4 Core Forensics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="flex items-center gap-2 text-stone-500 text-[11px] font-mono uppercase tracking-wider mb-1">
                    <Compass className="w-3.5 h-3.5 text-stone-700" />
                    <span>Astrometry &amp; Solar Gate</span>
                  </div>
                  <p className="text-xs font-mono text-stone-900 font-medium">
                    {selectedStarlight.celestialCoordinates}
                  </p>
                  <span className="text-[11px] text-stone-500 font-mono mt-0.5 block">
                    {selectedStarlight.solarGate}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="flex items-center gap-2 text-stone-500 text-[11px] font-mono uppercase tracking-wider mb-1">
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    <span>Radiocarbon &amp; Spectroscopy</span>
                  </div>
                  <p className="text-xs font-mono text-stone-900 font-medium">
                    {selectedStarlight.radiocarbonDating}
                  </p>
                  <span className="text-[11px] text-stone-500 font-mono mt-0.5 block">
                    {selectedStarlight.spectralWavelength}
                  </span>
                </div>
              </div>

              {/* Palimpsest Underlayer Decipherment */}
              <div className="mb-6 p-4 rounded-2xl bg-stone-900 text-stone-100 border border-stone-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    <span>Palimpsest Multispectral Undertext</span>
                  </span>
                  <span className="text-[10px] font-mono text-stone-400">
                    Spectral Layer: UV Fluorescence
                  </span>
                </div>
                <p className="text-xs text-stone-200 leading-relaxed font-light">
                  {selectedStarlight.palimpsestAnalysis}
                </p>
              </div>

              {/* Angelic Gematria Table */}
              <div className="mb-6 p-4 rounded-2xl bg-stone-50 border border-stone-200">
                <div className="flex items-center gap-2 text-stone-800 font-serif font-bold text-sm mb-3">
                  <Key className="w-4 h-4 text-stone-700" />
                  <span>Angelic Gematria &amp; Sacred Scribe Keys</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 rounded-xl bg-white border border-stone-200">
                    <span className="text-[10px] font-mono text-stone-500 uppercase">Sacred Word</span>
                    <p className="font-serif font-bold text-stone-900 text-sm mt-0.5">
                      {selectedStarlight.angelicGematria.sacredWord}
                    </p>
                    <span className="text-xs font-serif text-amber-700 block mt-0.5">
                      {selectedStarlight.angelicGematria.hebrewGeez}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-stone-200">
                    <span className="text-[10px] font-mono text-stone-500 uppercase">Numerical Value</span>
                    <p className="font-mono font-bold text-amber-600 text-lg mt-0.5">
                      {selectedStarlight.angelicGematria.numericalValue}
                    </p>
                    <span className="text-[10px] font-mono text-stone-500 block">
                      Gematria Reduction
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-stone-200 sm:col-span-1">
                    <span className="text-[10px] font-mono text-stone-500 uppercase">Celestial Gate</span>
                    <p className="font-serif font-bold text-stone-900 text-xs mt-0.5">
                      {selectedStarlight.angelicGematria.celestialGate}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-stone-600 font-light mt-3 italic text-center">
                  “{selectedStarlight.angelicGematria.esotericMeaning}”
                </p>
              </div>

              {/* Seal and Historical Forensics */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-stone-200 text-xs">
                <div className="text-stone-500 font-mono text-[11px]">
                  <span className="font-bold text-stone-700 block">Scribe Seal:</span>
                  <span>{selectedStarlight.secretScribeSeal}</span>
                </div>

                <button
                  onClick={() => setSelectedStarlight(null)}
                  className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
                >
                  Close Overlay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= STARLIGHT CELESTIAL TOAST NOTIFICATION ======================= */}
        {starlightToast && (
          <div
            id="starlight-toast-banner"
            className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-stone-900 text-white border border-amber-500/50 shadow-2xl flex items-center gap-3 animate-slide-up"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-stone-900 flex items-center justify-center font-bold">
              ✦
            </div>
            <div>
              <div className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-widest">
                Seeker Progression Unlocked (+{starlightToast.xp} XP)
              </div>
              <div className="text-xs font-serif font-semibold text-stone-100">
                {starlightToast.message}
              </div>
            </div>
          </div>
        )}

        {/* ======================= QUICK IMAGE LIGHTBOX ======================= */}
        {enlargedImage && (
          <div
            id="node-image-lightbox"
            className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEnlargedImage(null)}
          >
            <div
              className="max-w-[95%] max-h-[95%] flex flex-col items-center bg-white p-4 rounded-2xl shadow-2xl border border-stone-200"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={enlargedImage.src}
                alt={enlargedImage.title}
                className="max-w-full max-h-[75vh] object-contain rounded-xl"
              />
              <div className="text-center mt-4">
                <h4 className="font-serif text-lg text-stone-900 font-bold">
                  {enlargedImage.title}
                </h4>
                <p className="text-xs text-stone-600 max-w-lg mx-auto mt-1">
                  {enlargedImage.caption}
                </p>
                <button
                  onClick={() => setEnlargedImage(null)}
                  className="mt-4 bg-stone-900 hover:bg-stone-800 text-white border-none px-8 py-2 rounded-full font-bold text-xs cursor-pointer shadow-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= STANDALONE 3D GRAND LIBRARY HOME-PAGE SHOWCASE ======================= */}
        <section
          id="home-standalone-3d-library-section"
          className="relative max-w-7xl mx-auto px-4 sm:px-8 py-12 my-8 rounded-3xl bg-stone-950 text-stone-100 border border-amber-500/40 shadow-[0_0_60px_rgba(245,158,11,0.15)] overflow-hidden"
        >
          {/* Ambient Starlight Background Elements */}
          <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-amber-500/20">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider mb-3">
                <Box className="w-3.5 h-3.5 text-amber-400" />
                <span>Zero External Assets • Single-File WebGL Three.js Engine</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white tracking-tight flex items-center gap-3">
                <span>The Grand 3D Library of Ancient Manuscripts</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 max-w-2xl mt-2 leading-relaxed font-light">
                <span className="text-amber-300 font-serif italic">“Ad Majorem Dei Gloriam”</span> — Experience the open-world 3D architectural recreation featuring the Central Rotunda, Oculus Sunbeam, Angelic Harp Fountain with live swimming Koi, procedural marble arcades, and illuminated manuscript desks.
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="/ancient-library-3d.html"
                target="_blank"
                rel="noopener noreferrer"
                id="btn-standalone-library-fullscreen"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-serif font-bold text-xs flex items-center gap-2 border border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all hover:scale-105 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 text-amber-200" />
                <span>Launch Fullscreen 3D</span>
              </a>

              <button
                onClick={handleCopyStandaloneHtml}
                id="btn-copy-standalone-html-home"
                className={`px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                  hasCopiedStandaloneCode
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                    : 'bg-stone-900 hover:bg-stone-800 text-amber-300 border-amber-500/40 hover:border-amber-400'
                }`}
                title="Copy complete self-contained HTML file to clipboard"
              >
                {hasCopiedStandaloneCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{hasCopiedStandaloneCode ? 'Copied HTML!' : 'Copy Code'}</span>
              </button>

              <button
                onClick={handleDownloadStandaloneHtml}
                id="btn-download-standalone-html-home"
                className="px-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer"
                title="Download single-file ancient-library-of-manuscripts-3d.html"
              >
                <Download className="w-4 h-4 text-stone-400" />
                <span>.html</span>
              </button>

              <button
                onClick={() => setShowSourceCodeModal(true)}
                id="btn-inspect-source-home"
                className="px-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 border border-stone-700 text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Code className="w-4 h-4 text-stone-400" />
                <span>Source</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D Canvas Stage Embed */}
          <div className="relative z-10 my-6">
            <div className="flex items-center justify-between pb-3 text-xs text-stone-400 font-mono">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Interactive Live WebGL Viewport</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLive3DIframe(!showLive3DIframe)}
                  className="text-stone-400 hover:text-amber-300 transition-colors underline cursor-pointer text-xs"
                >
                  {showLive3DIframe ? 'Collapse Viewport' : 'Expand Viewport'}
                </button>
              </div>
            </div>

            {showLive3DIframe && (
              <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-amber-500/40 bg-black shadow-[0_0_40px_rgba(0,0,0,0.8)]">
                <iframe
                  src="/ancient-library-3d.html"
                  title="3D Grand Library Interactive WebGL Stage"
                  className="w-full h-full border-0"
                />
              </div>
            )}
          </div>

          {/* 4 Core Architectural Recreation Modules */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-4">
            <div className="p-4 rounded-2xl bg-stone-900/80 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2.5 text-amber-300 font-serif font-bold text-sm mb-1.5">
                <span className="text-base">🏛️</span>
                <span>Central Oculus &amp; Rotunda</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed font-light">
                Grand 32m dome with skylight sunbeam shaft, procedural Calacatta marble checkered floor, and volumetric atmospheric dust particles.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-900/80 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2.5 text-amber-300 font-serif font-bold text-sm mb-1.5">
                <span className="text-base">🐟</span>
                <span>Koi Pond &amp; Angelic Fountain</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed font-light">
                Curved marble bridge crossing an illuminated pool with swimming Kohaku koi fish, tail-flick physics, and an archangel harp statue.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-900/80 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2.5 text-amber-300 font-serif font-bold text-sm mb-1.5">
                <span className="text-base">📚</span>
                <span>4 Cardinal Manuscript Halls</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed font-light">
                Torah &amp; Prophets, Gospels, Epistles, and Psalms halls flanked by dark oak bookcases, stained glass lancets, and reading desks.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-stone-900/80 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="flex items-center gap-2.5 text-amber-300 font-serif font-bold text-sm mb-1.5">
                <span className="text-base">✨</span>
                <span>Harmonic Audio &amp; Holograms</span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed font-light">
                Built-in Web Audio chime synthesizers, interactive floor runes with instant teleportation, and click-to-read ancient vellum codices.
              </p>
            </div>
          </div>
        </section>

        {/* Source Code Modal */}
        {showSourceCodeModal && (
          <div
            id="modal-source-code-inspector"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
            onClick={() => setShowSourceCodeModal(false)}
          >
            <div
              className="relative w-full max-w-4xl max-h-[85vh] flex flex-col rounded-3xl bg-stone-950 border border-amber-500/40 shadow-2xl overflow-hidden text-stone-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-stone-800 bg-stone-900">
                <div className="flex items-center gap-2.5">
                  <Code className="w-5 h-5 text-amber-400" />
                  <h3 className="font-serif font-bold text-white text-base">
                    Single-File Standalone HTML / Three.js Source Code
                  </h3>
                </div>
                <button
                  onClick={() => setShowSourceCodeModal(false)}
                  className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-black font-mono text-xs text-amber-200/90">
                <pre className="whitespace-pre-wrap">{STANDALONE_3D_LIBRARY_HTML_CODE}</pre>
              </div>

              <div className="flex items-center justify-between p-4 border-t border-stone-800 bg-stone-900">
                <span className="text-xs font-mono text-stone-400">
                  {Math.round(STANDALONE_3D_LIBRARY_HTML_CODE.length / 1024)} KB • Self-contained Single File
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyStandaloneHtml}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy All Code</span>
                  </button>
                  <button
                    onClick={handleDownloadStandaloneHtml}
                    className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================= FOOTER ======================= */}
        <footer className="bg-white text-center py-8 px-4 text-xs text-stone-500 border-t border-stone-200">
          <p className="font-medium text-stone-600">
            Archivum Apostolicum • The Book of Enoch Truth Map
          </p>
        </footer>
      </div>
    </CelestialStarMapMuseum>
  );
}
