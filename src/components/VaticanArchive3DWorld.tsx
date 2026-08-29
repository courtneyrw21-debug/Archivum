import React, { useRef, useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { triggerPortalTransition } from './PortalVortexOverlay';
import {
  playPortalWarpSound,
  toggleVaticanAtmosphereSound,
  playLadderSlideSound,
  playLadderClimbSound,
  playBookPullSound,
  playLanternToggleSound
} from '../utils/portalAudio';
import {
  Volume2,
  VolumeX,
  Compass,
  BookOpen,
  X,
  Shield,
  Zap,
  ChevronRight,
  Search,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Move,
  Layers,
  Sparkles as SparklesIcon,
  Eye,
  Sliders,
  Check,
  Flame,
  Sun,
  Lightbulb,
  SlidersHorizontal,
  Code,
  Download,
  Copy,
  ExternalLink,
  FileCode,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { STANDALONE_3D_LIBRARY_HTML_CODE } from '../data/standalone3DLibraryHtml';
import {
  makeWoodTexture,
  makeMarbleTexture,
  makeMarbleBumpTexture,
  makePageTexture,
  makeCloudTexture,
  makeMusicNoteTexture,
  makeAngelWingFeatherTexture,
  makeAngelWingNormalMap,
  makeAngelWingRoughnessMap,
  makeHyperRealisticAngelicSkinTexture,
  makeHyperRealisticAncientGoldTexture
} from '../utils/proceduralTextures';

// ============================================================================
// DATA TYPES & SCHEMAS FOR VR LIBRARY & WOODEN BOOKSHELVES
// ============================================================================

export type BookshelfWing = 'north' | 'west' | 'east' | 'south';
export type LibraryRoomId = 'center' | 'north' | 'east' | 'south' | 'west' | 'upper';

export interface RoomDefinition {
  id: LibraryRoomId;
  name: string;
  latinName: string;
  subtitle: string;
  scriptureVerse: string;
  position: [number, number, number];
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  themeColor: string;
  glassColorA: string;
  glassColorB: string;
}

export interface SacredRuneGateway {
  id: string;
  rune: string;
  runeName: string;
  worldName: string;
  viewTarget: 'castle-vr' | 'codex-museum' | 'codex-ar' | 'enoch-exhibition' | 'enochian-archive' | 'workspace';
  meaning: string;
  color: string;
  position: [number, number, number];
}

export const SACRED_RUNE_GATEWAYS: SacredRuneGateway[] = [
  {
    id: 'rune-sanctuary',
    rune: 'ᚱ',
    runeName: 'Raidho',
    worldName: 'Sanctuary VR',
    viewTarget: 'castle-vr',
    meaning: 'Sacred Sanctuary Ruins 3D',
    color: '#fbbf24',
    position: [-5.2, 1.3, -5.2]
  },
  {
    id: 'rune-codex-museum',
    rune: 'ᛟ',
    runeName: 'Othala',
    worldName: 'Codex Museum',
    viewTarget: 'codex-museum',
    meaning: '6 Sacred Chambers Exhibition',
    color: '#f59e0b',
    position: [5.2, 1.3, -5.2]
  },
  {
    id: 'rune-spatial-ar',
    rune: 'ᛉ',
    runeName: 'Algiz',
    worldName: 'Spatial AR',
    viewTarget: 'codex-ar',
    meaning: 'Holographic Codex Projection',
    color: '#38bdf8',
    position: [-5.2, 1.3, 5.2]
  },
  {
    id: 'rune-truth-map',
    rune: 'ᛋ',
    runeName: 'Sowilo',
    worldName: 'Truth Map',
    viewTarget: 'enoch-exhibition',
    meaning: 'Celestial Star Map Museum',
    color: '#fb7185',
    position: [5.2, 1.3, 5.2]
  },
  {
    id: 'rune-qabalah-vault',
    rune: 'ᚦ',
    runeName: 'Thurisaz',
    worldName: 'Qabalah Vault',
    viewTarget: 'enochian-archive',
    meaning: 'Angelic Tree of Life & 3D Keys',
    color: '#c084fc',
    position: [0, 1.3, -6.8]
  },
  {
    id: 'rune-scriptorium',
    rune: 'ᚠ',
    runeName: 'Fehu',
    worldName: 'Scriptorium',
    viewTarget: 'workspace',
    meaning: 'Paleography Lab & Scriptorium',
    color: '#34d399',
    position: [0, 1.3, 6.8]
  }
];

export interface LibraryBookItem {
  id: string;
  shelfWing: BookshelfWing;
  shelfTier: 1 | 2 | 3; // 1 = Floor / Lower Shelf (y ~ 1.2m), 2 = Mid Shelf (y ~ 3.4m), 3 = High Balcony (y ~ 5.8m)
  offsetFactor: number; // -1 to 1 along horizontal shelf rail
  title: string;
  latinTitle: string;
  shelfmark: string;
  date: string;
  bindingColor: string;
  accentColor: string;
  language: string;
  classification: string;
  summary: string;
  fullExcerpt: string;
  warpDestination?: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace';
  warpLabel?: string;
  thumbnail: string;
}

export interface VaticanArchiveStation {
  id: string;
  latinTitle: string;
  englishTitle: string;
  shelfmark: string;
  classification: string;
  wing: 'secretum' | 'watchers' | 'qumran' | 'hermetic' | 'astronomical' | 'gnostic';
  position: [number, number, number];
  rotationY: number;
  bannerColor: string;
  accentColor: string;
  era: string;
  historicalContext: string;
  secretumDossier: string;
  latinInscriptio: string;
  exhibitedArtifacts: string[];
  warpDestination?: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace';
  warpLabel?: string;
  thumbnail: string;
}

// 20 Rare Manuscript Codices Distributed Across 4 Bookshelf Wings and 3 Height Tiers
export const LIBRARY_BOOKS: LibraryBookItem[] = [
  // --- NORTH WING: Archivum Secretum Pontificium & Templar Decrees ---
  {
    id: 'book-reg-vat-48',
    shelfWing: 'north',
    shelfTier: 1,
    offsetFactor: -0.65,
    title: 'Regestum Vaticanum 48 • Papal Bullarium of Paul V',
    latinTitle: 'Regesta Vaticana • Constitutio Secreti MDCXII',
    shelfmark: 'Arch. Secr. Vat., Reg. Vat. 48 / Arm. I',
    date: '1612 CE • Rome, Vatican Hill',
    bindingColor: '#991b1b', // Carmine Red
    accentColor: '#fef08a',
    language: 'Latin / Chancery Script',
    classification: 'Classis I • Secretum Pontificium',
    summary: 'The foundational sovereign charter of Pope Paul V Borghese sealing the Apostolic Secret Archive and establishing 85 km of underground shelving.',
    fullExcerpt: '“Ad perpetuam rei memoriam. Paulus Papa V. Cum in Archivio Secretissimo omnia diplomata, bullae, instrumenta et tractatus pacis recondantur, mandamus ut nullus sine nostro mandato speciali ingrediatur...”',
    warpDestination: 'workspace',
    warpLabel: 'Transcribe in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-chinon-parchment',
    shelfWing: 'north',
    shelfTier: 2,
    offsetFactor: -0.15,
    title: 'The Chinon Parchment of 1308 • Templar Inquest',
    latinTitle: 'Processus Contra Templarios in Castro Chinonis',
    shelfmark: 'Arch. Secr. Vat., Arm. D 217',
    date: 'August 17–20, 1308 • Poitiers & Chinon',
    bindingColor: '#78350f', // Dark Walnut
    accentColor: '#fbbf24',
    language: 'Late Medieval Latin & Provençal',
    classification: 'Classis I • Inquisitio Templariorum',
    summary: 'Pope Clement V’s private absolution of Grand Master Jacques de Molay and Templar leadership, misfiled in 1628 and rediscovered in the Secretum in 2001.',
    fullExcerpt: '“In nomine Domini. Amen. Nos Berengarius tituli Sanctorum Nerei et Achillei... absoluimus eos a sententia excommunicationis qua innodati erant, restituentes eos unitati ecclesiae...”',
    warpDestination: 'workspace',
    warpLabel: 'Inspect Parchment Seals in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-inter-caetera',
    shelfWing: 'north',
    shelfTier: 2,
    offsetFactor: 0.45,
    title: 'Bull Inter Caetera of 1493 • New World Partition',
    latinTitle: 'Bulla Papalis Alexandri VI • De Terris Incognitis',
    shelfmark: 'Arch. Secr. Vat., Reg. Vat. 777, fol. 102r',
    date: 'May 4, 1493 • Alexander VI',
    bindingColor: '#1e3a5f', // Royal Blue
    accentColor: '#93c5fd',
    language: 'Latin / Humanistic Cursive',
    classification: 'Classis I • Geographia & Diplomata',
    summary: 'The landmark papal bull dividing the Atlantic navigation meridian 100 leagues west of Cape Verde between Castilian and Portuguese maritime explorations.',
    fullExcerpt: '“Alexander episcopus, servus servorum Dei... omnes insulas et terras firmas inventas et inveniendas versus occidentem et meridiem, fabricando et constituendo unam lineam a polo Arctico ad polum Antarcticum...”',
    warpDestination: 'codex-museum',
    warpLabel: 'View in 3D Codex Museum',
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-liber-censuum',
    shelfWing: 'north',
    shelfTier: 3,
    offsetFactor: -0.5,
    title: 'Liber Censuum Sanctae Romanae Ecclesiae (1192)',
    latinTitle: 'Liber Censuum • Cardinal Cencius Camerarius',
    shelfmark: 'Bibl. Apost. Vat., Vat. lat. 8486',
    date: '1192 CE • Papal Chancery',
    bindingColor: '#451a03', // Deep Antique Leather
    accentColor: '#d4af37',
    language: 'Latin / Carolingian Minuscule',
    classification: 'Classis I • Patrimonium Petri',
    summary: 'Elevated High-Shelf Codex: A complete financial register and territorial map of Christendom compiled by Cencio Savelli (later Pope Honorius III).',
    fullExcerpt: '“Hic continetur ordo et modus censuum quos ecclesia Romana per universum orbem annuatim percipere consuevit...”',
    warpDestination: 'workspace',
    warpLabel: 'Examine in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-bruno-inquisition',
    shelfWing: 'north',
    shelfTier: 3,
    offsetFactor: 0.35,
    title: 'Inquisitorial Dossier of Giordano Bruno (1592–1600)',
    latinTitle: 'Sommario del Processo di Giordano Bruno',
    shelfmark: 'Arch. Secr. Vat., Misc. Arm. X, 204',
    date: '1592–1600 • Holy Office Rome',
    bindingColor: '#3f1515', // Dark Crimson
    accentColor: '#f87171',
    language: 'Italian & Latin',
    classification: 'Classis I • Sacra Congregatio Sancti Officii',
    summary: 'Elevated High-Shelf Codex: Summaries of the 8-year theological trial regarding infinite cosmos, plural inhabited worlds, and solar cosmology.',
    fullExcerpt: '“Frater Jordanus Nolanus tenet et asserit infinitum esse universum et mundos innumerabiles, et terram moveri motu circulari circa solem...”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Explore Cosmological Trial in Truth Map',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-jasher-upright',
    shelfWing: 'north',
    shelfTier: 1,
    offsetFactor: 0.15,
    title: 'Sefer HaYashar • The Book of the Upright (Lost Scripture)',
    latinTitle: 'Liber Iusti • Sefer HaYashar Antiquum',
    shelfmark: 'Arch. Secr. Vat., Hebr. Arm. III / Vat. ebr. 412',
    date: 'Ancient Hebrew Orality • 12th c. Rabbinic Codex',
    bindingColor: '#854d0e', // Ancient Bronze Leather
    accentColor: '#fbbf24',
    language: 'Biblical Hebrew & Aramaic Glosses',
    classification: 'Classis I • Apocrypha Hebraica & Lost Chronicles',
    summary: 'Referenced explicitly in Joshua 10:13 and 2 Samuel 1:18, preserving pre-Flood patriarchal chronicles, the celestial secrets of Enoch’s ascension, and the generation of the Tower of Babel.',
    fullExcerpt: '“הֲלֹא הִיא כְתוּבָה עַל סֵפֶר הַיָּשָׁר: וַיַּעֲמֹד הַשֶּׁמֶשׁ בַּחֲצִי הַשָּׁמַיִם וְלֹא אָץ לָבוֹא כְּיוֹם תָּמִים... (Is it not written in the Book of Jasher: And the sun stood still in the midst of heaven and hasted not to go down about a whole day...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View in Sacred Lost Books Archive',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80'
  },

  // --- WEST WING: Enochic Canon, Angelology & Dee Hermetica ---
  {
    id: 'book-enoch-ethiopian',
    shelfWing: 'west',
    shelfTier: 1,
    offsetFactor: -0.6,
    title: '1 Enoch • The Book of the Watchers (Vat. aethiop. 7)',
    latinTitle: 'Liber Henoch Aethiopice • Mashafa Henok',
    shelfmark: 'Bibl. Apost. Vat., Vat. aethiop. MS 7',
    date: '15th Century • Ge’ez Ethiopic Vellum',
    bindingColor: '#881337', // Crimson Velvet
    accentColor: '#fb7185',
    language: 'Ge’ez (Classical Ethiopic)',
    classification: 'Classis II • Apocalyptica Semitica',
    summary: 'The primary unabridged copy of 1 Enoch containing the descent of the 200 Watchers on Mount Hermon, heavenly journeys, and solar gate revolutions.',
    fullExcerpt: '“ቃለ፡ በረከት፡ ዘሄኖክ፡ ዘከመ፡ ባረከ፡ ኅሩያነ፡ ወጻድቃነ... ወነሥአ፡ ምሳሌሁ፡ ወይቤ፡ ሄኖክ፡ ብእሲ፡ ጻድቅ፡ ዘእምኀበ፡ እግዚአብሔር፡ አዕይንቲሁ...” (1 Enoch 1:1–2)',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Launch Enoch Truth Map Exhibition',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-dee-sloane',
    shelfWing: 'west',
    shelfTier: 2,
    offsetFactor: -0.1,
    title: 'Dr. John Dee • Mystical Heptarchia & Angelic Calls',
    latinTitle: 'Mysteriorum Libri Quinque • Dee & Kelley',
    shelfmark: 'Bibl. Apost. Vat., Facsimile MS Sloane 3188',
    date: '1582–1589 • Mortlake & Prague',
    bindingColor: '#581c87', // Royal Purple
    accentColor: '#c084fc',
    language: 'Enochian & Latin',
    classification: 'Classis IV • Magia Angelica & Hermetica',
    summary: 'The recorded scrying diaries of John Dee and Edward Kelley transcribing the 48 Angelic Claves, the Great Table of Watchtowers, and Sigillum Dei.',
    fullExcerpt: '“MADRIAX DS PSF LIL CHIS MICAOLZ SAANIR CAOSGO... (O ye heavens which dwell in the First Aire, ye are mighty in the parts of the Earth!)”',
    warpDestination: 'enochian-archive',
    warpLabel: 'Open Enochian & Qabalah Archive',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-sefer-raziel',
    shelfWing: 'west',
    shelfTier: 2,
    offsetFactor: 0.5,
    title: 'Liber Razielis Archangeli • The Book of Angelic Secrets',
    latinTitle: 'Liber Razielis • Alfonsine Translation',
    shelfmark: 'Bibl. Apost. Vat., Vat. lat. 4082, fol. 1r–128v',
    date: 'c. 1260 CE • Toledo & Rome',
    bindingColor: '#134e4a', // Emerald Teal
    accentColor: '#5eead4',
    language: 'Latin / Hebrew Cryptography',
    classification: 'Classis IV • Kabbalah & Angelologia',
    summary: 'The Latin translation commissioned by King Alfonso X containing angelological talismans, astrological hours, and holy divine names given to Adam.',
    fullExcerpt: '“In nomine Domini sancti et magni. Incipit liber celestis secretorum qui vocatur Raziel, quem tradidit Adam postquam eiectus fuit de paradiso...”',
    warpDestination: 'enochian-archive',
    warpLabel: 'Explore Tree of Life & 781 Seals',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-key-of-solomon',
    shelfWing: 'west',
    shelfTier: 3,
    offsetFactor: -0.4,
    title: 'Clavicula Salomonis • Key of Solomon Pentacles',
    latinTitle: 'Clavicula Salomonis Regis Hebraeorum',
    shelfmark: 'Bibl. Apost. Vat., Vat. lat. 3848',
    date: '14th–15th Century • Italian Renaissance',
    bindingColor: '#1e1b4b', // Midnight Indigo
    accentColor: '#a5b4fc',
    language: 'Latin & Hebrew Seals',
    classification: 'Classis IV • Geometria Sacra',
    summary: 'Elevated High-Shelf Codex: Illuminated planetary pentacles, sacred consecrated circles, and angels of the seven spherical heavens.',
    fullExcerpt: '“Salomon filius David rex Israel dixit: O fili mi Roboam, audi verba patris tui et intellige scientiam meam quam accepi ab angelo Raziele...”',
    warpDestination: 'codex-museum',
    warpLabel: 'Inspect in 3D Codex Museum',
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-giants-manichaean',
    shelfWing: 'west',
    shelfTier: 3,
    offsetFactor: 0.4,
    title: 'The Book of the Giants (Turfan & Qumran Fragments)',
    latinTitle: 'Liber Gigantum • Fragmenta Manichaica',
    shelfmark: 'Bibl. Apost. Vat., Pap. Vat. Syr. / 4Q530',
    date: '3rd Century BCE – 4th Century CE',
    bindingColor: '#365314', // Forest Olive
    accentColor: '#bef264',
    language: 'Aramaic, Syriac & Middle Persian',
    classification: 'Classis II • Apocrypha Semitica & Lost Books',
    summary: 'Elevated High-Shelf Codex: The harrowing prophetic dreams of Ohya, Hahya, and Mahway, offspring of the Watchers, before the Great Deluge.',
    fullExcerpt: '“Then Ohya spoke to Hahya his brother: ‘In my dream I saw the gardeners of heaven watering a garden... and they cut down the great trees save three branches...’”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View Giants Lore in Sacred Archive',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-2-enoch-secrets',
    shelfWing: 'west',
    shelfTier: 1,
    offsetFactor: 0.2,
    title: '2 Enoch • The Secrets of Enoch (Slavonic Apocalypse)',
    latinTitle: 'Liber Henoch Secundus • Secreta Henoch',
    shelfmark: 'Bibl. Apost. Vat., Vat. slav. 19, fol. 1r–42v',
    date: 'Late 1st c. CE Semitic Archetype • 14th c. Old Church Slavonic',
    bindingColor: '#0f766e', // Deep Cyan Pine
    accentColor: '#5eead4',
    language: 'Old Church Slavonic & Greek Archetype',
    classification: 'Classis II • Apocalyptica Slavonica & Lost Books',
    summary: 'The dramatic ascension of Enoch through the 10 Spheres of Heaven, the cosmic storehouses of snow and dew, the face of the Divine Throne, and the angelic transmutation of Enoch into radiant light.',
    fullExcerpt: '“И взяша мя два мужа крилата... и вознесоша мя на первое небо... (And two winged men took me and bore me up to the first heaven... and showed me the great sea larger than the earth...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Explore 2 Enoch in Sacred Archive',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-3-enoch-metatron',
    shelfWing: 'west',
    shelfTier: 2,
    offsetFactor: -0.65,
    title: '3 Enoch • Hebrew Book of Enoch (Sefer Hekhalot)',
    latinTitle: 'Liber Henoch Tertius • Sefer Hekhalot & Metatron',
    shelfmark: 'Arch. Secr. Vat., Vat. ebr. 228 / Arm. VII',
    date: 'c. 5th–6th Century CE • Babylonian Academy & Rome',
    bindingColor: '#4c1d95', // Royal Indigo
    accentColor: '#c084fc',
    language: 'Mishnaic & Rabbinic Hebrew',
    classification: 'Classis IV • Mystica Merkabah & Lost Books',
    summary: 'Rabbi Ishmael’s ascent to the Seventh Heavenly Palace and his dialogue with Enoch transfigured into Metatron, the Prince of the Divine Presence crowned with 72 wings and 365,000 eyes.',
    fullExcerpt: '“אמר רבי ישמעאל: כשעליתי למרום להביט בצפיית המרכבה... יצא מטטרון שר הפנים ואמר לי: כנס בשלום... (Rabbi Ishmael said: When I ascended on high to behold the vision of the Chariot... Metatron Prince of the Countenance came forth...)”',
    warpDestination: 'enochian-archive',
    warpLabel: 'Open Enochian & Metatron Archive',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },

  // --- EAST WING: Dead Sea Scrolls & Qumran Cave 4 ---
  {
    id: 'book-4q201-enoch',
    shelfWing: 'east',
    shelfTier: 1,
    offsetFactor: -0.55,
    title: '4Q201 (4QEnᵃ ar) • Aramaic 1 Enoch Vellum',
    latinTitle: 'Volumen Maris Mortui 4Q201 • Aramaice',
    shelfmark: 'Arch. Orient. Vat. / 4Q201 (4QEnᵃ ar)',
    date: 'c. 200–150 BCE • Qumran Cave 4',
    bindingColor: '#713f12', // Desert Ochre
    accentColor: '#fde047',
    language: 'Imperial Aramaic / Jewish Script',
    classification: 'Classis III • Textus Qumranenses',
    summary: 'The earliest surviving manuscript of the Book of Enoch in its original Semitic tongue, excavated from Cave 4 in the Judean wilderness.',
    fullExcerpt: '“[די אנון מאתן... ואשתבעו] כלהון כחדא ואיחרימו בהר חרמון... (Those who were two hundred... and they all swore together and bound themselves by curses on Mount Hermon...)”',
    warpDestination: 'workspace',
    warpLabel: 'Decipher in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-1qs-community-rule',
    shelfWing: 'east',
    shelfTier: 2,
    offsetFactor: -0.05,
    title: '1QS • Community Rule & Treatise on the Two Spirits',
    latinTitle: 'Regula Communitatis • Serekh ha-Yahad',
    shelfmark: 'Bibl. Apost. Vat., Facsimile 1QS Cave 1',
    date: 'c. 100–75 BCE • Qumran Monastery',
    bindingColor: '#1c1917', // Black Basalt
    accentColor: '#38bdf8',
    language: 'Late Biblical Hebrew',
    classification: 'Classis III • Regula Essena',
    summary: 'The monastic constitution of the Essenes detailing the cosmic battle between the Prince of Light and the Angel of Darkness.',
    fullExcerpt: '“מאל הדעות כול הויה ונהיה... והוא ברא אנוש לממשלת תבל וישם לו שתי רוחות להתהלך בם עד מועד פקודתו... (From the God of knowledge comes all that is and was...)”',
    warpDestination: 'workspace',
    warpLabel: 'Read Rule in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-4q204-giants',
    shelfWing: 'east',
    shelfTier: 2,
    offsetFactor: 0.45,
    title: '4Q204 (4QEnᶜ ar) • Astronomical & Watcher Fragments',
    latinTitle: 'Volumen 4Q204 • Fragmenta Astronomica',
    shelfmark: 'Arch. Orient. Vat. / 4Q204',
    date: 'c. 100–50 BCE • Qumran Cave 4',
    bindingColor: '#831843', // Deep Rose
    accentColor: '#f472b6',
    language: 'Aramaic',
    classification: 'Classis III • Textus Qumranenses',
    summary: 'Vellum fragments preserving the heavenly ascent of Enoch, the seven holy mountains of gemstones, and Uriel’s celestial course calculations.',
    fullExcerpt: '“חזית בהזוי חזיא די לא הוה כותה... ואחזיא לי אוריאל מלאכא קדישא שמשא וסהרא וחשבון יומיהון... (I saw in a vision which had never been like it...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View in Truth Map Digital Exhibition',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-11q10-job',
    shelfWing: 'east',
    shelfTier: 3,
    offsetFactor: -0.4,
    title: '11Q10 • The Aramaic Targum of Job',
    latinTitle: 'Targum Iob Aramaice • Cave 11 Vellum',
    shelfmark: 'Arch. Orient. Vat., 11Q10',
    date: 'c. 50 BCE • Qumran Cave 11',
    bindingColor: '#292524', // Charcoal
    accentColor: '#a8a29e',
    language: 'Aramaic',
    classification: 'Classis III • Targumim',
    summary: 'Elevated High-Shelf Codex: The earliest discovered Targum in existence, demonstrating Second Temple Aramaic biblical commentary.',
    fullExcerpt: '“ויען יי ית איוב מן עעלעלא ואמר: מן דין דמחשך מלין בלא מנדע? (Then the Lord answered Job out of the whirlwind and said...)”',
    warpDestination: 'workspace',
    warpLabel: 'Analyze in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-4q246-son-of-god',
    shelfWing: 'east',
    shelfTier: 3,
    offsetFactor: 0.35,
    title: '4Q246 • The Son of God Aramaic Apocalypse',
    latinTitle: 'Apocalypsis Aramaica • 4Q246',
    shelfmark: 'Arch. Orient. Vat., 4Q246',
    date: 'c. 50 BCE • Qumran Cave 4',
    bindingColor: '#701a75', // Byzantine Purple
    accentColor: '#e879f9',
    language: 'Aramaic',
    classification: 'Classis III • Apocalyptica',
    summary: 'Elevated High-Shelf Codex: A prophetic vision describing a coming ruler proclaimed as the Son of God and Son of the Most High.',
    fullExcerpt: '“ברה די אל יתאמר ובר עליון יקרונה... מלכותה מלכות עלם תהוא וכול ארחאתה בקשוט... (He shall be called Son of God, and they shall call him Son of the Most High...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Explore in Truth Map Exhibition',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-testament-patriarchs',
    shelfWing: 'east',
    shelfTier: 1,
    offsetFactor: 0.25,
    title: 'Testament of the Twelve Patriarchs (Greek & Aramaic Levi)',
    latinTitle: 'Testamenta Duodecim Patriarcharum • Codex Graecus',
    shelfmark: 'Bibl. Apost. Vat., Vat. gr. 752 / 4Q213',
    date: '2nd c. BCE Hebrew/Aramaic • 10th c. Byzantine Vellum',
    bindingColor: '#0369a1', // Mediterranean Sapphire
    accentColor: '#38bdf8',
    language: 'Koine Greek & Qumran Aramaic (4Q213)',
    classification: 'Classis III • Pseudepigrapha & Lost Books',
    summary: 'The ethical testaments, deathbed prophecies, and messianic expectations of the 12 sons of Jacob, containing Levi’s vision of the Seven Heavens and Judah’s star prophecy.',
    fullExcerpt: '“Ἄκουε, Λευΐ, περὶ τῶν οὐρανῶν καὶ τῶν μυστηρίων τοῦ Ὑψίστου... καὶ εἶδον τοὺς ἑπτὰ οὐρανοὺς ἀνεῳγμένους... (Hear, Levi, concerning the heavens and the mysteries of the Most High... and I saw the seven heavens opened...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'View in Sacred Lost Books Archive',
    thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80'
  },

  // --- SOUTH WING: Specola Vaticana Astronomy & Gnostic Papyri ---
  {
    id: 'book-astronomical-enoch',
    shelfWing: 'south',
    shelfTier: 1,
    offsetFactor: -0.6,
    title: 'The Astronomical Book • 1 Enoch 72–82 & Solar Portals',
    latinTitle: 'Liber Caelestis • De Cursibus Luminarium',
    shelfmark: 'Bibl. Apost. Vat., Vat. aethiop. 48, fol. 64r',
    date: '3rd Century BCE – 15th Century Canon',
    bindingColor: '#b45309', // Saffron Amber
    accentColor: '#fde047',
    language: 'Ge’ez & Greek Fragments',
    classification: 'Classis V • Cosmologia & Computus',
    summary: 'Archangel Uriel’s revelations to Enoch regarding the 6 eastern and 6 western gates of heaven and the strictly regulated 364-day solar year.',
    fullExcerpt: '“ወአርአየኒ፡ ኡርኤል፡ መልአክ፡ ቅዱስ፡ ዘውእቱ፡ መልአከ፡ ብርሃናት... ኵሎ፡ ሥርዓተ፡ ፀሐይ፡ ወወርኅ... (And Uriel the holy angel showed me all the laws of the sun and moon...)”',
    warpDestination: 'codex-museum',
    warpLabel: 'Open Celestial Star Map',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-apocalypse-abraham',
    shelfWing: 'south',
    shelfTier: 1,
    offsetFactor: 0.1,
    title: 'Apocalypse of Abraham • The Throne & Merkabah Chariot',
    latinTitle: 'Apocalypsis Abrahae • Visio Merkabah',
    shelfmark: 'Bibl. Apost. Vat., Vat. slav. 12, fol. 68r–104v',
    date: 'Late 1st c. CE Semitic Archetype • 14th c. Slavonic Codex',
    bindingColor: '#831843', // Deep Porphyry Rose
    accentColor: '#f472b6',
    language: 'Old Church Slavonic & Semitic Original',
    classification: 'Classis VI • Apocalyptica Antiqua & Lost Books',
    summary: 'Archangel Yahoel guiding Abraham on an eagle’s wings to the celestial realms, beholding the burning sapphire throne, living Ophanim wheels, and the cosmic panorama of human history.',
    fullExcerpt: '“И рече ми ангел: Аз есмь Иаоил... взлез на криле орли и вознесу тя на небо... (And the angel said unto me: I am Yahoel... mount on the wings of the eagle and I will bear thee up into heaven...)”',
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Explore Abraham Vision in Sacred Archive',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-nhc-thomas-john',
    shelfWing: 'south',
    shelfTier: 2,
    offsetFactor: -0.1,
    title: 'Nag Hammadi Codex II • Gospel of Thomas & Apocryphon of John',
    latinTitle: 'Codex Chenoboskion II • Papyri Coptici',
    shelfmark: 'Bibl. Apost. Vat., P. Vat. Copt. 1 / NHC II',
    date: 'c. 340 CE • Jabal al-Tarif, Upper Egypt',
    bindingColor: '#064e3b', // Deep Malachite
    accentColor: '#34d399',
    language: 'Sahidic Coptic / Uncial Script',
    classification: 'Classis VI • Gnosis & Papyrologia',
    summary: 'Leather-bound papyrus codex preserved in a sealed clay jar, containing 114 secret sayings of Jesus and the revelation of divine luminous Aeons.',
    fullExcerpt: '“ⲛⲁⲓ ⲛⲉ ⲛ̇ϣⲁϫⲉ ⲉⲑⲏⲡ ⲉⲛⲧⲁ ⲓ̇ⲏ̅ⲥ̅ ⲉⲧⲟⲛϩ ϫⲟⲟⲩ... ⲡⲉϫⲁϥ ϫⲉ ⲡⲉⲧⲛⲁϩⲉ ⲉⲧϩⲉⲣⲙⲏⲛⲉⲓⲁ ⲛ̇ⲛⲉⲓ̇ϣⲁϫⲉ ϥⲛⲁϫⲓϯⲡⲉ ⲁⲛ ⲙ̇ⲡⲙⲟⲩ...” (Thomas Logion 1)',
    warpDestination: 'castle-vr',
    warpLabel: 'Enter 3D VR Sanctuary',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-gregorian-calendar-1582',
    shelfWing: 'south',
    shelfTier: 2,
    offsetFactor: 0.45,
    title: '1582 Gregorian Calendar Reform • Clavius & Lilius',
    latinTitle: 'Compendium Novi Calculi Restitutionis Kalendarii',
    shelfmark: 'Bibl. Apost. Vat., Vat. lat. 12140',
    date: '1582 CE • Gregory XIII & Specola Vaticana',
    bindingColor: '#1e3a8a', // Deep Navy
    accentColor: '#60a5fa',
    language: 'Latin / Astronomical Mathematics',
    classification: 'Classis V • Computus Paschalis',
    summary: 'The mathematical manuscripts of Christopher Clavius and Luigi Lilio recalculating the equinox, removing 10 lost days, and setting leap cycles.',
    fullExcerpt: '“Inter gravissimas pastoralis officii nostri curas illud postremum non est ut ea quae a sacro Tridentino concilio sanctae sedi apostolicae reservata sunt...” (Inter Gravissimas)',
    warpDestination: 'codex-museum',
    warpLabel: 'Inspect in 3D Codex Museum',
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-pistis-sophia',
    shelfWing: 'south',
    shelfTier: 3,
    offsetFactor: -0.4,
    title: 'Pistis Sophia • The Descent of Wisdom (Codex Askewianus)',
    latinTitle: 'Pistis Sophia • Opus Gnosticum Coptice',
    shelfmark: 'Bibl. Apost. Vat., Facsimile MS Askew',
    date: 'c. 300–350 CE • Egypt',
    bindingColor: '#4c0519', // Burgundy Wine
    accentColor: '#fda4af',
    language: 'Sahidic Coptic with Greek Loanwords',
    classification: 'Classis VI • Gnosis Christiana',
    summary: 'Elevated High-Shelf Codex: The celestial ascent of the resurrected Christ through the 13 Aeons and the repentance songs of fallen Sophia.',
    fullExcerpt: '“ⲁⲥϣⲱⲡⲉ ⲇⲉ ⲛ̇ⲧⲉⲣⲉ ⲓ̇ⲏ̅ⲥ̅ ⲧⲱⲟⲩⲛ ⲉⲃⲟⲗ ϩⲛ̇ ⲛⲉⲧⲙⲟⲟⲩⲧ... ⲁ ⲧⲉϥⲙⲏⲧⲥ̇ⲛⲟⲟⲩⲥ ⲙ̇ⲙⲁⲑⲏⲧⲏⲥ ⲉⲓ̇ ⲉⲣⲟϥ ⲉϩⲣⲁⲓ̇ ⲉϫⲛ̇ ⲡⲧⲟⲟⲩ ⲛ̇ⲛⲓ̇ϫⲟⲉⲓ̇ⲧ...”',
    warpDestination: 'castle-vr',
    warpLabel: 'Warp to 3D VR Sanctuary',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'book-astrolabe-tractatus',
    shelfWing: 'south',
    shelfTier: 3,
    offsetFactor: 0.4,
    title: 'Tractatus de Sphaera et Astrolabio (Astr. Vat. 12)',
    latinTitle: 'Tractatus Astrolabii • Specola Vaticana',
    shelfmark: 'Bibl. Apost. Vat., Borg. Mus. / Astr. Vat. 12',
    date: '15th Century • Vatican Observatory',
    bindingColor: '#854d0e', // Bronzed Leather
    accentColor: '#fde68a',
    language: 'Latin with Arabic Star Names',
    classification: 'Classis V • Instrumenta Caelestia',
    summary: 'Elevated High-Shelf Codex: Illuminated astrolabe projections, azimuth altitude curves, and star catalog with 48 Ptolemaic & Enochic constellations.',
    fullExcerpt: '“Astrolabium est nomen graecum, quod dicitur acceptio stellarum... per ipsum scitur hora diei et noctis et cursus planetarum in zodiaco...”',
    warpDestination: 'codex-museum',
    warpLabel: 'Explore Celestial Star Map',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  }
];

// Existing Reliquary Stations Preserved for Full Feature Parity
export const VATICAN_ARCHIVE_STATIONS: VaticanArchiveStation[] = [
  {
    id: 'station-secretum-bull',
    latinTitle: 'Archivum Secretum Apostolicum Pontificium',
    englishTitle: 'The Papal Secretum Vault & Decree of 1612',
    shelfmark: 'Arch. Secr. Vat., Arm. I-XVIII / Reg. Vat. 48',
    classification: 'Classis I • Secretum Pontificium',
    wing: 'secretum',
    position: [0, 0, -10],
    rotationY: 0,
    bannerColor: '#d4af37',
    accentColor: '#fbbf24',
    era: 'Pope Paul V (1612) • 85 km of Secret Shelving',
    latinInscriptio: '“Veritas de terra orta est, et iustitia de caelo prospexit.” (Psalm 85:11)',
    historicalContext:
      'Founded in 1612 by Pope Paul V Borghese, the Archivum Secretum Vaticanum was designed as the sovereign repository of human history, ecclesiastical diplomacy, suppressed apostolic writings, and millennia-old prophetic scrolls separated from the public Vatican Library.',
    secretumDossier:
      'Within the fortified Bunker beneath the Cortile del Belvedere lie 85 linear kilometers of underground shelving. Here, under sovereign papal seal, are preserved the records of the Knights Templar trial (Chinon Parchment), Giordano Bruno’s inquisitorial dossiers, the 1582 Gregorian calendar reform calculations, and ancient Semitic & Ge’ez codex accessions including 1 Enoch and Jubilees.',
    exhibitedArtifacts: [
      'Chinon Parchment (Papal Absolution of the Templars, 1308)',
      'Papal Bull Regnans in Excelsis of Pius V (1570)',
      '1612 Iron Key of the Secretum Armarium',
      'Illuminated Papal Register of Innocent III'
    ],
    warpDestination: 'workspace',
    warpLabel: 'Inspect Codex Archives in Paleography Workspace',
    thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'station-watchers-reliquary',
    latinTitle: 'Reliquiae Custodum et Liber Henoch',
    englishTitle: 'The Watchers Reliquary & 1 Enoch Codices',
    shelfmark: 'Bibl. Apost. Vat., Vat. aethiop. MS 7 & 48',
    classification: 'Classis II • Apocalyptica Semitica',
    wing: 'watchers',
    position: [-8, 0, -4],
    rotationY: Math.PI / 4,
    bannerColor: '#f43f5e',
    accentColor: '#fb7185',
    era: '3rd c. BCE – 15th c. Ge’ez Ethiopic Canon',
    latinInscriptio: '“Et descenderunt in monte Hermon... et iuraverunt omnes.” (1 Enoch 6:5)',
    historicalContext:
      'Preserved in full only within the Ge’ez biblical canon of the Ethiopian Orthodox Tewahedo Church and later integrated into Vatican oriental manuscript collections, the Book of the Watchers details the descent of the 200 angelic chiefs on Mount Hermon and the revelation of celestial sciences.',
    secretumDossier:
      'Vatican Ethiopian manuscripts (Vat. aethiop. 7 and Borgia aethiop. 2) contain illuminated texts of Henok, Kebra Nagast, and the Apocalypse of Paul. This station examines the theological tension between Second Temple Enochic demonology and the canonical synthesis formulated during the Council of Trent.',
    exhibitedArtifacts: [
      'Vat. aethiop. MS 7 (15th Century Ge’ez Enoch Vellum)',
      'Mount Hermon Inscription Rubbing (CIG 4543)',
      'Bronze Astrolabe of Angelic Watcher Spheres',
      '1 Enoch 8:1–3 Metallurgy and Astronomical Secrets Codex'
    ],
    warpDestination: 'enoch-exhibition',
    warpLabel: 'Enter Truth Map Digital Exhibition',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'station-qumran-scrolls',
    latinTitle: 'Volumina Maris Mortui et 4Q201',
    englishTitle: 'The Dead Sea Scrolls & Qumran Cave 4 Jar',
    shelfmark: 'Arch. Orient. Vat. / 4QEnᵃ–g ar (4Q201–212)',
    classification: 'Classis III • Textus Qumranenses',
    wing: 'qumran',
    position: [8, 0, -4],
    rotationY: -Math.PI / 4,
    bannerColor: '#38bdf8',
    accentColor: '#7dd3fc',
    era: 'c. 250–50 BCE • Judean Desert Limestone Caves',
    latinInscriptio: '“Lumen in tenebris lucet, et tenebrae eam non comprehenderunt.”',
    historicalContext:
      'In 1947, Bedouin shepherds discovered ancient earthenware jars in the cliff caves of Qumran overlooking the Dead Sea. Among thousands of parchment fragments were eleven distinct Aramaic copies of 1 Enoch, proving that the book was revered in the original language centuries before the Common Era.',
    secretumDossier:
      'Vatican orientalists and Pontifical Biblical Institute scholars participated in the paleographic decipherment of 4Q201 (4QEnᵃ ar) and 4Q204 (4QEnᶜ ar). The scrolls reveal Enochic calendar disputes (the 364-day solar year) that defined the Essene monastic community of the Judean wilderness.',
    exhibitedArtifacts: [
      'Reconstructed Earthenware Storage Jar of Cave 4',
      '4Q201 Aramaic Vellum Fragment Facsimile',
      'The 364-Day Essene Solar Calendar Liturgical Wheel',
      'Scribal Bone Stylus & Oak Gall Inkpot'
    ],
    warpDestination: 'workspace',
    warpLabel: 'Transcribe 4Q201 in Paleography Studio',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'station-dee-angelic',
    latinTitle: 'Sigillum Dei Aemeth et Claves Angelicae',
    englishTitle: 'Dr. John Dee’s Enochian Watchtowers & 1582 Keys',
    shelfmark: 'Bibl. Apost. Vat., MS Sloane 3188 Facsimile / Borg. lat.',
    classification: 'Classis IV • Philosophia Hermetica & Magia Angelica',
    wing: 'hermetic',
    position: [-8, 0, 6],
    rotationY: (3 * Math.PI) / 4,
    bannerColor: '#a855f7',
    accentColor: '#c084fc',
    era: '1582–1589 • Mortlake, London & Holy Roman Empire',
    latinInscriptio: '“Qui respicit terram et facit eam tremere.” (Sigillum Dei)',
    historicalContext:
      'Dr. John Dee, court astrologer to Queen Elizabeth I, and the scryer Edward Kelley conducted scrying sessions between 1582 and 1589, recording what they claimed to be the primordial Angelic Language spoken by Adam and written by Enoch before the Deluge.',
    secretumDossier:
      'The Vatican Library holds extensive Renaissance correspondence and inquisitorial dossiers regarding Dee’s journeys through Bohemia and Prague under Emperor Rudolf II. The 48 Enochian Calls and the Great Table of the Watchtowers integrate high Renaissance mathematics, sacred geometry, and angelic invocation.',
    exhibitedArtifacts: [
      'Wax Sigillum Dei Aemeth Talisman (9-inch Pentacle)',
      'Obsidian Scrying Mirror of Dr. John Dee',
      'The 4 Great Watchtowers of the Universe Chart',
      'Golden Talisman of the Heptarchia Mystica'
    ],
    warpDestination: 'enochian-archive',
    warpLabel: 'Explore Enochian & Qabalah Archive',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'station-astronomical-borgia',
    latinTitle: 'Sphaera Armillaris et Caeleste Liber Henoch',
    englishTitle: 'The Astronomical Book & Renaissance Armillary Spheres',
    shelfmark: 'Bibl. Apost. Vat., Borg. Mus. / Astr. Vat. 12',
    classification: 'Classis V • Cosmologia & Computus Paschalis',
    wing: 'astronomical',
    position: [8, 0, 6],
    rotationY: (-3 * Math.PI) / 4,
    bannerColor: '#f59e0b',
    accentColor: '#fbbf24',
    era: 'Renaissance Astrolabes & 1 Enoch 72–82',
    latinInscriptio: '“Et ostendit mihi Uriel angelus omnes cursus luminarium.” (1 Enoch 72:1)',
    historicalContext:
      'The Astronomical Book (1 Enoch 72–82), dictated to Enoch by Archangel Uriel, provides an intricate description of the 6 eastern and 6 western gates of heaven, the monthly solar illumination gates, and the varying lengths of day and night across the four seasons.',
    secretumDossier:
      'Vatican astronomers at the Specola Vaticana (Vatican Observatory) have long studied how pre-Hellenistic Enochian astronomy preserved archaic Babylonian and Levantine cosmological coordinate models that harmonized solar, lunar, and intercalary planetary motions.',
    exhibitedArtifacts: [
      'Gilded Brass 16th-Century Vatican Armillary Sphere',
      'Solar Gate Dial of Archangel Uriel',
      'Zodiacal Star Chart with 12 Heavenly Portals',
      'Planetary Equatorium for Calculating Holy Seasons'
    ],
    warpDestination: 'codex-museum',
    warpLabel: 'Warp to 3D Codex Museum Gallery',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'station-gnostic-papyrus',
    latinTitle: 'Papyri Chenoboskion et Codices Coptici',
    englishTitle: 'The Nag Hammadi Coptic Papyri & Secret Revelation of John',
    shelfmark: 'Bibl. Apost. Vat., P. Vat. Copt. 1–13 / NHC II',
    classification: 'Classis VI • Papyrologia & Gnosis Christiana',
    wing: 'gnostic',
    position: [0, 0, 10],
    rotationY: Math.PI,
    bannerColor: '#10b981',
    accentColor: '#34d399',
    era: '4th Century CE • Upper Egypt Cartonnage Bindings',
    latinInscriptio: '“Cognoscetis veritatem, et veritas liberabit vos.” (John 8:32)',
    historicalContext:
      'Discovered in 1945 sealed in a red earthenware jar beneath the cliffs of Jabal al-Tarif near Nag Hammadi, thirteen leather-bound papyrus codices preserved lost early Christian and Gnostic texts including the Gospel of Thomas, Apocryphon of John, and Gospel of Philip.',
    secretumDossier:
      'The Vatican Department of Papyrology preserves related Coptic biblical papyri from the Pachomian monastic federations. These texts share profound literary links with Enochic angelology, describing the luminous celestial realms (Aeons) and the primordial fall of wisdom (Sophia).',
    exhibitedArtifacts: [
      'Leather-Bound Papyrus Codex Binding with Thongs',
      'Gospel of Thomas Incipit Papyrus Leaf',
      'Coptic Uncial Script Reed Pen and Ink Slab',
      'Sophia & the Luminous Barbelo Cosmological Diptych'
    ],
    warpDestination: 'castle-vr',
    warpLabel: 'Enter 3D Scottish VR Sanctuary',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80'
  }
];

// Helper: Wing coordinates & rotations in the 3D space
export const WING_CONFIGS: Record<
  BookshelfWing,
  {
    name: string;
    latinName: string;
    position: [number, number, number];
    rotationY: number;
    ladderRailZ: number;
    color: string;
  }
> = {
  north: {
    name: 'North Wing: Pontifical Secretum & Bullae',
    latinName: 'Armaria Septentrionalia • Secretum Apostolicum',
    position: [0, 0, -13],
    rotationY: 0,
    ladderRailZ: -12.4,
    color: '#d4af37'
  },
  west: {
    name: 'West Wing: Enochic Canon & Angelology',
    latinName: 'Armaria Occidentalia • Apocalyptica & Hermetica',
    position: [-13, 0, 0],
    rotationY: Math.PI / 2,
    ladderRailZ: -12.4,
    color: '#fb7185'
  },
  east: {
    name: 'East Wing: Dead Sea Scrolls & Qumran',
    latinName: 'Armaria Orientalia • Volumina Qumranensia',
    position: [13, 0, 0],
    rotationY: -Math.PI / 2,
    ladderRailZ: -12.4,
    color: '#38bdf8'
  },
  south: {
    name: 'South Wing: Specola Astronomy & Gnostica',
    latinName: 'Armaria Meridionalia • Specola & Papyrologia',
    position: [0, 0, 13],
    rotationY: Math.PI,
    ladderRailZ: -12.4,
    color: '#34d399'
  }
};

// Sacred Architectural Rooms of Scripture & Ancient Manuscripts
export const SACRED_ROOMS: Record<LibraryRoomId, RoomDefinition> = {
  center: {
    id: 'center',
    name: 'Central Rotunda of the Word',
    latinName: 'Rotunda Verbi Divini',
    subtitle: 'Soli Deo Gloria • Oculus & Central Sanctuary',
    scriptureVerse: '“In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.” — John 1:1',
    position: [0, 0, 0],
    cameraPos: [0, 5.2, 13.5],
    lookAt: [0, 3.2, 0],
    themeColor: '#d4af37',
    glassColorA: '#fef08a',
    glassColorB: '#eab308'
  },
  north: {
    id: 'north',
    name: 'Hall of the Torah & Prophets',
    latinName: 'Aula Prophetarum & Lex Antiqua',
    subtitle: 'Papal Secretum, Genesis & Archaic Revelations',
    scriptureVerse: '“In the beginning, God created the heavens and the earth.” — Genesis 1:1',
    position: [0, 0, -13],
    cameraPos: [0, 4.4, -6.0],
    lookAt: [0, 3.8, -13],
    themeColor: '#3b82f6',
    glassColorA: '#2563eb',
    glassColorB: '#1d4ed8'
  },
  east: {
    id: 'east',
    name: 'Hall of the Gospels',
    latinName: 'Aula Quattuor Evangeliorum',
    subtitle: 'Qumran Volumina, Dead Sea Scrolls & Messianic Codices',
    scriptureVerse: '“And the Word was made flesh, and dwelt among us, full of grace and truth.” — John 1:14',
    position: [13, 0, 0],
    cameraPos: [6.0, 4.4, 0],
    lookAt: [13, 3.8, 0],
    themeColor: '#ef4444',
    glassColorA: '#dc2626',
    glassColorB: '#991b1b'
  },
  south: {
    id: 'south',
    name: 'Hall of the Epistles',
    latinName: 'Aula Epistolarum & Papyrologia',
    subtitle: 'Specola Astronomy, Coptic Papyri & Apostolic Decrees',
    scriptureVerse: '“And now abideth faith, hope, charity, these three; but the greatest of these is charity.” — 1 Corinthians 13:13',
    position: [0, 0, 13],
    cameraPos: [0, 4.4, 6.0],
    lookAt: [0, 3.8, 13],
    themeColor: '#10b981',
    glassColorA: '#059669',
    glassColorB: '#047857'
  },
  west: {
    id: 'west',
    name: 'Hall of the Psalms & Wisdom',
    latinName: 'Aula Psalmorum & Sapientiae',
    subtitle: 'Enochic Canon, Angelology & Heavenly Portals',
    scriptureVerse: '“Thy word is a lamp unto my feet, and a light unto my path.” — Psalm 119:105',
    position: [-13, 0, 0],
    cameraPos: [-6.0, 4.4, 0],
    lookAt: [-13, 3.8, 0],
    themeColor: '#a855f7',
    glassColorA: '#9333ea',
    glassColorB: '#7e22ce'
  },
  upper: {
    id: 'upper',
    name: 'Upper Chamber of Hymns',
    latinName: 'Camera Superior Hymnorum',
    subtitle: 'Angel Fountain, Cascading Waters & Celestial Harmonies',
    scriptureVerse: '“Praise ye him, all his angels: praise ye him, all his hosts.” — Psalm 148:2',
    position: [0, 42, 0],
    cameraPos: [0, 46.5, 20],
    lookAt: [0, 45, 0],
    themeColor: '#38bdf8',
    glassColorA: '#7dd3fc',
    glassColorB: '#0284c7'
  }
};

// ============================================================================
// 3D WOODEN BOOKSHELF WITH MOVABLE WOODEN ROLLING LADDER & PICKABLE BOOKS
// ============================================================================

// 1. Interactive 3D Leather & Gold Codex on Shelf with Real-Time Search Highlighting
const ShelfBookItem: React.FC<{
  book: LibraryBookItem;
  isSelected: boolean;
  isHighlighted?: boolean;
  hasActiveSearch?: boolean;
  onSelect: (b: LibraryBookItem) => void;
}> = ({ book, isSelected, isHighlighted = false, hasActiveSearch = false, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Group>(null);
  const textRef = useRef<THREE.Group>(null);

  // Height y based on shelfTier: Tier 1 = 1.2m, Tier 2 = 3.4m, Tier 3 = 5.8m
  const tierY = book.shelfTier === 1 ? 1.25 : book.shelfTier === 2 ? 3.45 : 5.85;
  const bookX = book.offsetFactor * 3.4;

  useFrame(({ clock }, delta) => {
    if (meshRef.current) {
      const pulseZ = isHighlighted ? Math.sin(clock.getElapsedTime() * 4) * 0.08 : 0;
      const targetZ = (hovered || isSelected ? 0.42 : isHighlighted ? 0.46 : 0.05) + pulseZ;
      meshRef.current.position.z = THREE.MathUtils.damp(meshRef.current.position.z, targetZ, 8, delta);
    }
    if (textRef.current && (isHighlighted || isSelected)) {
      textRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2) * 0.06;
    }
  });

  const shouldDim = hasActiveSearch && !isHighlighted;

  return (
    <group
      ref={meshRef}
      position={[bookX, tierY, 0.05]}
      onClick={(e) => {
        e.stopPropagation();
        playBookPullSound();
        onSelect(book);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Leather Book Spine & Cover */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.96, 0.65]} />
        <meshStandardMaterial
          color={
            isHighlighted
              ? '#fbbf24'
              : hovered || isSelected
              ? book.accentColor
              : shouldDim
              ? '#221914'
              : book.bindingColor
          }
          roughness={shouldDim ? 0.85 : hovered || isHighlighted ? 0.35 : 0.55}
          metalness={isHighlighted ? 0.6 : hovered ? 0.4 : shouldDim ? 0.05 : 0.15}
          emissive={isHighlighted ? new THREE.Color(book.accentColor) : new THREE.Color(0x000000)}
          emissiveIntensity={isHighlighted ? 0.7 : 0}
        />
      </mesh>

      {/* Gold Leaf Title Tooling on Spine */}
      <mesh position={[0, 0, 0.33]}>
        <boxGeometry args={[0.26, 0.8, 0.01]} />
        <meshStandardMaterial
          color={isHighlighted ? '#ffffff' : '#d4af37'}
          metalness={0.95}
          roughness={0.15}
          emissive={isHighlighted ? new THREE.Color('#fbbf24') : new THREE.Color(0x000000)}
          emissiveIntensity={isHighlighted ? 0.8 : 0}
        />
      </mesh>

      {/* Aged Vellum Pages Edge */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[0.28, 0.88, 0.55]} />
        <meshStandardMaterial
          color={shouldDim ? '#716b64' : '#fef3c7'}
          roughness={0.9}
        />
      </mesh>

      {/* Floating 3D Shelfmark & Title Plaque when Highlighted or Selected */}
      {(isHighlighted || isSelected) && (
        <group ref={textRef} position={[0, 0.85, 0.12]}>
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[2.4, 0.46]} />
            <meshBasicMaterial
              color={isHighlighted ? '#18120c' : '#0c0a09'}
              transparent
              opacity={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0, -0.012]}>
            <planeGeometry args={[2.46, 0.52]} />
            <meshBasicMaterial
              color={isHighlighted ? '#fbbf24' : '#d4af37'}
              wireframe
            />
          </mesh>
          <Text
            position={[0, 0.08, 0.02]}
            fontSize={0.12}
            color={isHighlighted ? '#fef08a' : '#ffffff'}
            anchorX="center"
            anchorY="middle"
            maxWidth={2.2}
            textAlign="center"
            font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
          >
            {book.title.length > 30 ? book.title.slice(0, 28) + '…' : book.title}
          </Text>
          <Text
            position={[0, -0.09, 0.02]}
            fontSize={0.08}
            color={isHighlighted ? '#38bdf8' : '#a8a29e'}
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
          >
            {book.shelfmark}
          </Text>
        </group>
      )}

      {/* Selection / Highlight Beacon Aura */}
      {(hovered || isSelected || isHighlighted) && (
        <pointLight
          position={[0, 0.2, 0.55]}
          color={isHighlighted ? '#fbbf24' : book.accentColor}
          intensity={isHighlighted ? 6.5 : 3.5}
          distance={isHighlighted ? 4.5 : 2.5}
        />
      )}

      {/* Sparkles on Highlighted Books */}
      {isHighlighted && (
        <Sparkles
          count={16}
          scale={[0.8, 1.2, 0.8]}
          size={3.2}
          speed={1.4}
          color={book.accentColor}
        />
      )}
    </group>
  );
};

// 2. Beautiful Movable Wooden Rolling Ladder
const MovableWoodenRollingLadder: React.FC<{
  offset: number; // horizontal slide position (-3.2 to 3.2)
  currentRung: number; // 0 to 6 rungs
  isMounted: boolean;
  onMountToggle: () => void;
}> = ({ offset, currentRung, isMounted }) => {
  const ladderGroupRef = useRef<THREE.Group>(null);
  const targetX = useRef(offset);
  targetX.current = offset;

  useFrame((_, delta) => {
    if (ladderGroupRef.current) {
      ladderGroupRef.current.position.x = THREE.MathUtils.damp(
        ladderGroupRef.current.position.x,
        targetX.current,
        10,
        delta
      );
    }
  });

  const ladderHeight = 6.8;
  const ladderWidth = 1.1;
  const rungCount = 12;

  return (
    <group ref={ladderGroupRef} position={[offset, 0, 0.65]}>
      {/* 1. Top Brass Hook & Wheel Assemblies (Gripping Horizontal Rail) */}
      <group position={[0, ladderHeight, 0]}>
        {/* Left Brass Wheel */}
        <mesh position={[-ladderWidth / 2, 0.15, -0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Right Brass Wheel */}
        <mesh position={[ladderWidth / 2, 0.15, -0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Brass Hanging Brackets */}
        <mesh position={[-ladderWidth / 2, 0, -0.08]} castShadow>
          <boxGeometry args={[0.08, 0.35, 0.25]} />
          <meshStandardMaterial color="#c59b27" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[ladderWidth / 2, 0, -0.08]} castShadow>
          <boxGeometry args={[0.08, 0.35, 0.25]} />
          <meshStandardMaterial color="#c59b27" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* 2. Main Slanted Wooden Stiles (Rich Polished Walnut Wood) */}
      {/* Slanted ladder angle (~8 degrees) */}
      <group position={[0, ladderHeight / 2, 0.4]} rotation={[-0.14, 0, 0]}>
        {/* Left Walnut Stile */}
        <mesh position={[-ladderWidth / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, ladderHeight * 1.02, 0.18]} />
          <meshStandardMaterial color="#382115" roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Right Walnut Stile */}
        <mesh position={[ladderWidth / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, ladderHeight * 1.02, 0.18]} />
          <meshStandardMaterial color="#382115" roughness={0.6} metalness={0.1} />
        </mesh>

        {/* 12 Turned Wooden Rungs with Brass Trim */}
        {Array.from({ length: rungCount }).map((_, rIdx) => {
          const rungY = -ladderHeight / 2 + 0.4 + (rIdx * (ladderHeight - 0.8)) / (rungCount - 1);
          const isCurrentActiveRung = Math.round((currentRung / 6) * (rungCount - 1)) === rIdx && isMounted;

          return (
            <group key={rIdx} position={[0, rungY, 0]}>
              {/* Wooden Rung Cylinder */}
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
                <cylinderGeometry args={[0.038, 0.038, ladderWidth - 0.08, 12]} />
                <meshStandardMaterial
                  color={isCurrentActiveRung ? '#d97706' : '#452617'}
                  roughness={0.5}
                  metalness={0.1}
                />
              </mesh>
              {/* Brass Ferrules on joints */}
              <mesh position={[-ladderWidth / 2 + 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
                <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[ladderWidth / 2 - 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
                <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}

        {/* Upper Scholar Standing Platform at Tier 3 */}
        <mesh position={[0, ladderHeight / 2 - 0.9, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[ladderWidth - 0.05, 0.08, 0.45]} />
          <meshStandardMaterial color="#2d170b" roughness={0.5} />
        </mesh>
      </group>

      {/* 3. Bottom Floor Rolling Brass Castors */}
      <group position={[0, 0.12, 0.9]}>
        <mesh position={[-ladderWidth / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[ladderWidth / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      {/* Ladder Indicator Glow when Active / Mounted */}
      {isMounted && (
        <pointLight position={[0, 2 + currentRung * 0.7, 0.5]} color="#fde047" intensity={2.5} distance={4} />
      )}
    </group>
  );
};

// 3. Grand Multi-Tiered Wooden Bookshelf Wing Assembly with Real-Time Highlighting
const GrandWoodenBookshelfWing: React.FC<{
  wingKey: BookshelfWing;
  books: LibraryBookItem[];
  ladderOffset: number;
  ladderRung: number;
  isLadderActive: boolean;
  selectedBook: LibraryBookItem | null;
  highlightedBookIds: Set<string>;
  hasActiveSearch: boolean;
  onSelectBook: (book: LibraryBookItem) => void;
  onToggleLadderMount: () => void;
}> = ({
  wingKey,
  books,
  ladderOffset,
  ladderRung,
  isLadderActive,
  selectedBook,
  highlightedBookIds,
  hasActiveSearch,
  onSelectBook,
  onToggleLadderMount
}) => {
  const config = WING_CONFIGS[wingKey];
  const matchingBooksCount = books.filter((b) => highlightedBookIds.has(b.id)).length;
  const isWingHighlighted = hasActiveSearch && matchingBooksCount > 0;
  const isWingDimmed = hasActiveSearch && matchingBooksCount === 0;

  return (
    <group position={config.position} rotation={[0, config.rotationY, 0]}>
      {/* 1. Walnut Backing Wall & Upright Dividers */}
      <mesh position={[0, 4.5, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 9.0, 0.4]} />
        <meshStandardMaterial
          color={isWingHighlighted ? '#281a10' : isWingDimmed ? '#110b07' : '#1a110b'}
          roughness={0.8}
        />
      </mesh>

      {/* 2. Carved Fluted Wooden Side Pilasters with Highlighting */}
      <mesh position={[-4.5, 4.5, 0]} castShadow>
        <boxGeometry args={[0.6, 9.0, 0.8]} />
        <meshStandardMaterial
          color={isWingHighlighted ? '#452617' : isWingDimmed ? '#180e08' : '#2d1a10'}
          roughness={0.6}
          emissive={isWingHighlighted ? new THREE.Color('#b45309') : new THREE.Color(0x000000)}
          emissiveIntensity={isWingHighlighted ? 0.35 : 0}
        />
      </mesh>
      <mesh position={[4.5, 4.5, 0]} castShadow>
        <boxGeometry args={[0.6, 9.0, 0.8]} />
        <meshStandardMaterial
          color={isWingHighlighted ? '#452617' : isWingDimmed ? '#180e08' : '#2d1a10'}
          roughness={0.6}
          emissive={isWingHighlighted ? new THREE.Color('#b45309') : new THREE.Color(0x000000)}
          emissiveIntensity={isWingHighlighted ? 0.35 : 0}
        />
      </mesh>

      {/* 3. Three Grand Shelf Tiers (Tier 1 @ 0.7m, Tier 2 @ 2.9m, Tier 3 @ 5.3m, Upper Balcony @ 7.7m) */}
      {[0.7, 2.9, 5.3, 7.7].map((y, sIdx) => (
        <group key={sIdx} position={[0, y, 0]}>
          {/* Heavy Oak Shelf Plank */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[8.6, 0.18, 0.85]} />
            <meshStandardMaterial
              color={isWingHighlighted ? '#4d2b17' : isWingDimmed ? '#24140b' : '#382115'}
              roughness={0.5}
            />
          </mesh>
          {/* Gilded Brass Edge Trim */}
          <mesh position={[0, 0, 0.43]}>
            <boxGeometry args={[8.6, 0.06, 0.02]} />
            <meshStandardMaterial
              color={isWingHighlighted ? '#fef08a' : '#d4af37'}
              metalness={0.9}
              roughness={0.2}
              emissive={isWingHighlighted ? new THREE.Color('#fbbf24') : new THREE.Color(0x000000)}
              emissiveIntensity={isWingHighlighted ? 0.4 : 0}
            />
          </mesh>
          {/* Ambient Books Filler Rows (Background volumes) */}
          <mesh position={[0, 0.48, -0.05]} castShadow>
            <boxGeometry args={[8.2, 0.82, 0.6]} />
            <meshStandardMaterial
              color={
                isWingDimmed
                  ? '#120b0c'
                  : isWingHighlighted
                  ? sIdx % 2 === 0
                    ? '#522026'
                    : '#1e3455'
                  : sIdx % 2 === 0
                  ? '#38161a'
                  : '#14233a'
              }
              roughness={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* 4. Heavy Bronze Guide Rail for Wooden Rolling Ladder (at height y = 6.8m) */}
      <group position={[0, 6.8, 0.45]}>
        {/* Solid Bronze Track Rod */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 8.8, 16]} />
          <meshStandardMaterial
            color={isWingHighlighted ? '#fef08a' : '#d4af37'}
            metalness={0.95}
            roughness={0.15}
            emissive={isWingHighlighted ? new THREE.Color('#f59e0b') : new THREE.Color(0x000000)}
            emissiveIntensity={isWingHighlighted ? 0.6 : 0}
          />
        </mesh>
        {/* Wall Stanchion Brackets */}
        {[-3.8, -1.9, 0, 1.9, 3.8].map((x, bIdx) => (
          <mesh key={bIdx} position={[x, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 0.4, 12]} />
            <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* 5. Gilded Vatican Pediment Crest on Top */}
      <group position={[0, 9.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[9.2, 0.6, 0.9]} />
          <meshStandardMaterial
            color={isWingHighlighted ? '#fde047' : '#d4af37'}
            metalness={0.85}
            roughness={0.2}
            emissive={isWingHighlighted ? new THREE.Color('#d97706') : new THREE.Color(0x000000)}
            emissiveIntensity={isWingHighlighted ? 0.5 : 0}
          />
        </mesh>
        <Text
          position={[0, 0, 0.48]}
          fontSize={0.28}
          color={isWingHighlighted ? '#451a03' : '#1a110b'}
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          {config.latinName.toUpperCase()}
        </Text>

        {/* 3D Floating Wing Match Banner if active search has matches here */}
        {isWingHighlighted && (
          <group position={[0, 0.85, 0.3]}>
            <mesh position={[0, 0, -0.02]}>
              <planeGeometry args={[5.2, 0.55]} />
              <meshBasicMaterial color="#0c0a09" transparent opacity={0.92} />
            </mesh>
            <mesh position={[0, 0, -0.025]}>
              <planeGeometry args={[5.28, 0.62]} />
              <meshBasicMaterial color="#fbbf24" wireframe />
            </mesh>
            <Text
              position={[0, 0, 0.02]}
              fontSize={0.2}
              color="#fbbf24"
              anchorX="center"
              anchorY="middle"
              font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
            >
              {`✦ ${matchingBooksCount} MATCHING SCROLL${matchingBooksCount > 1 ? 'S' : ''} ON THIS BOOKSHELF ✦`}
            </Text>
          </group>
        )}
      </group>

      {/* Spotlight and Beacon if wing contains search matches */}
      {isWingHighlighted && (
        <>
          <pointLight position={[0, 6, 2.5]} color="#fbbf24" intensity={6.0} distance={10} />
          <spotLight
            position={[0, 11, 4]}
            target-position={[0, 4, 0]}
            angle={0.6}
            penumbra={0.7}
            intensity={4.5}
            color="#fef08a"
          />
        </>
      )}

      {/* 6. Interactive Pickable Manuscripts on Shelves */}
      {books.map((book) => (
        <ShelfBookItem
          key={book.id}
          book={book}
          isSelected={selectedBook?.id === book.id}
          isHighlighted={highlightedBookIds.has(book.id)}
          hasActiveSearch={hasActiveSearch}
          onSelect={onSelectBook}
        />
      ))}

      {/* 7. Movable Wooden Rolling Ladder for this Wing */}
      <MovableWoodenRollingLadder
        offset={ladderOffset}
        currentRung={ladderRung}
        isMounted={isLadderActive}
        onMountToggle={onToggleLadderMount}
      />
    </group>
  );
};

// Stained Glass Arch Cathedral Window with Cross Mullions & Ambient Backlight
const StainedGlassArchWindow: React.FC<{
  position: [number, number, number];
  rotationY: number;
  colorA: string;
  colorB: string;
  label: string;
}> = ({ position, rotationY, colorA, colorB, label }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Outer Dark Walnut Arch Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.2, 7.2, 0.35]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.7} />
      </mesh>

      {/* Arched Top Header */}
      <mesh position={[0, 3.6, 0]} castShadow>
        <cylinderGeometry args={[2.1, 2.1, 0.36, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.7} />
      </mesh>

      {/* Inner Stained Glass Plane with Physical Glow */}
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[3.6, 6.4]} />
        <meshPhysicalMaterial
          color={colorA}
          transparent
          opacity={0.65}
          roughness={0.15}
          transmission={0.4}
          emissive={colorB}
          emissiveIntensity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical & Horizontal Cross Mullions */}
      <mesh position={[0, 0, 0.1]}>
        <boxGeometry args={[0.16, 6.4, 0.12]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6, 0.1]}>
        <boxGeometry args={[3.6, 0.16, 0.12]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.8} />
      </mesh>
      <mesh position={[0, -1.6, 0.1]}>
        <boxGeometry args={[3.6, 0.12, 0.12]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.8} />
      </mesh>

      {/* Gilded Inner Arch Trim */}
      <mesh position={[0, 3.2, 0.12]}>
        <torusGeometry args={[1.8, 0.06, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Radiant Stained Glass Colored Spot Beam */}
      <spotLight
        position={[0, 2, -1.5]}
        target-position={[0, -2, 6]}
        color={colorA}
        intensity={4.5}
        distance={24}
        angle={0.75}
        penumbra={0.85}
      />
      <pointLight position={[0, 0, 0.5]} color={colorA} intensity={2.0} distance={10} />
    </group>
  );
};

// Gilded Arch Doorway with Twin Pillars & Radiant Golden Cross Finial
const ArchDoorwayWithCross: React.FC<{
  position: [number, number, number];
  rotationY: number;
  title: string;
  latinTitle: string;
}> = ({ position, rotationY, title, latinTitle }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Twin Dark Wood Pillars */}
      <mesh position={[-2.4, 2.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.45, 5.6, 16]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.65} />
      </mesh>
      <mesh position={[2.4, 2.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.45, 5.6, 16]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.65} />
      </mesh>

      {/* Gold Corinthian Capital Crowns */}
      <mesh position={[-2.4, 5.7, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.38, 0.4, 16]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[2.4, 5.7, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.38, 0.4, 16]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Semicircular Torus Arch */}
      <mesh position={[0, 5.7, 0]} castShadow>
        <torusGeometry args={[2.4, 0.32, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.65} />
      </mesh>

      {/* Gilded Inner Arch Rib */}
      <mesh position={[0, 5.7, 0.12]}>
        <torusGeometry args={[2.4, 0.08, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Radiant Golden Cross Atop Arch Crest */}
      <group position={[0, 8.4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.18, 1.2, 0.18]} />
          <meshStandardMaterial
            color="#f0cf7c"
            metalness={0.9}
            roughness={0.2}
            emissive="#5a3d10"
            emissiveIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.75, 0.18, 0.18]} />
          <meshStandardMaterial
            color="#f0cf7c"
            metalness={0.9}
            roughness={0.2}
            emissive="#5a3d10"
            emissiveIntensity={0.5}
          />
        </mesh>
        <pointLight position={[0, 0.3, 0.2]} color="#ffd700" intensity={1.8} distance={6} />
      </group>

      {/* 3D Gilded Plaque with Hall Inscription */}
      <group position={[0, 6.4, 0.35]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[4.2, 0.85]} />
          <meshStandardMaterial color="#1a110b" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.025]}>
          <planeGeometry args={[4.28, 0.93]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <Text
          position={[0, 0.12, 0.03]}
          fontSize={0.22}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          {latinTitle.toUpperCase()}
        </Text>
        <Text
          position={[0, -0.16, 0.03]}
          fontSize={0.14}
          color="#d4af37"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          {title}
        </Text>
      </group>
    </group>
  );
};

// ============================================================================
// GLOWING FLOOR-MARKER ICONS & TELEPORT DESTINATIONS
// ============================================================================

export type FloorMarkerIconType = 'torah' | 'gospels' | 'epistles' | 'wisdom' | 'rotunda' | 'codex';

// 1. Distinct 3D Illuminated Icon Glyphs for Each Library Hall
const FloorMarkerGlyph: React.FC<{
  iconType: FloorMarkerIconType;
  themeColor: string;
  glowColor: string;
  hovered: boolean;
}> = ({ iconType, themeColor, glowColor, hovered }) => {
  const glyphRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (glyphRef.current) {
      const t = clock.getElapsedTime();
      // Gentle floating levitation & smooth rotation
      glyphRef.current.position.y = 0.16 + Math.sin(t * 2.2) * 0.03 + (hovered ? 0.08 : 0);
      glyphRef.current.rotation.y = t * (hovered ? 0.9 : 0.35);
    }
  });

  return (
    <group ref={glyphRef}>
      {/* --- 1. TORAH & PROPHETS: Sacred Twin Scrolls & Golden Seal --- */}
      {iconType === 'torah' && (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Twin Parchment Scroll Cylinders */}
          {[-0.26, 0.26].map((x, idx) => (
            <group key={idx} position={[x, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.065, 0.065, 0.72, 16]} />
                <meshStandardMaterial color="#fef3c7" roughness={0.7} />
              </mesh>
              {/* Gold Roller Knobs */}
              {[0.4, -0.4].map((y, yIdx) => (
                <mesh key={yIdx} position={[0, y, 0]}>
                  <cylinderGeometry args={[0.09, 0.05, 0.08, 12]} />
                  <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Parchment Bridge Leaf */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.46, 0.018, 0.6]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive={glowColor}
              emissiveIntensity={hovered ? 0.45 : 0.2}
              roughness={0.65}
            />
          </mesh>
          {/* Central Golden Star / Seal */}
          <mesh position={[0, 0.02, 0]}>
            <torusGeometry args={[0.13, 0.025, 8, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* --- 2. GOSPELS: Illuminated Evangelist Cross with Radiant Halo --- */}
      {iconType === 'gospels' && (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Vertical Cross Stem */}
          <mesh castShadow>
            <boxGeometry args={[0.13, 0.88, 0.08]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive={glowColor}
              emissiveIntensity={hovered ? 0.8 : 0.4}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          {/* Horizontal Cross Arm */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[0.62, 0.13, 0.08]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive={glowColor}
              emissiveIntensity={hovered ? 0.8 : 0.4}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          {/* Radiant Intersecting Halo */}
          <mesh position={[0, 0.15, 0]}>
            <torusGeometry args={[0.22, 0.025, 8, 24]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* 4 Quadrant Cabochon Rubies */}
          {[
            [-0.18, 0.32, 0],
            [0.18, 0.32, 0],
            [-0.18, -0.02, 0],
            [0.18, -0.02, 0]
          ].map((pos, idx) => (
            <mesh key={idx} position={[pos[0], pos[1], 0]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          ))}
        </group>
      )}

      {/* --- 3. EPISTLES: Apostolic Letter Leaf & Golden Quill Pen --- */}
      {iconType === 'epistles' && (
        <group scale={[0.85, 0.85, 0.85]}>
          {/* Slanted Parchment Leaf */}
          <mesh position={[0, 0, 0]} rotation={[-0.2, 0, 0.1]}>
            <boxGeometry args={[0.58, 0.02, 0.76]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive={glowColor}
              emissiveIntensity={hovered ? 0.45 : 0.2}
              roughness={0.7}
            />
          </mesh>
          {/* Golden Feather Quill Pen */}
          <mesh position={[0.08, 0.12, -0.02]} rotation={[0.4, 0.2, -0.75]}>
            <coneGeometry args={[0.035, 0.75, 12]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Papal Emerald Wax Seal */}
          <mesh position={[-0.14, 0.04, 0.22]}>
            <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#059669"
              emissiveIntensity={0.6}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}

      {/* --- 4. WISDOM & PSALMS: 8-Pointed Celestial Star & Amethyst Core --- */}
      {iconType === 'wisdom' && (
        <group scale={[0.85, 0.85, 0.85]}>
          {/* Primary Square Star Plaque */}
          <mesh>
            <boxGeometry args={[0.55, 0.03, 0.55]} />
            <meshStandardMaterial color="#3b1d54" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Secondary Rotated Square Star Plaque */}
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.55, 0.032, 0.55]} />
            <meshStandardMaterial color="#3b1d54" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Gilded Inner Star Border */}
          <mesh position={[0, 0.02, 0]}>
            <torusGeometry args={[0.38, 0.022, 8, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Radiant Amethyst Core Gemstone */}
          <mesh position={[0, 0.06, 0]}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color="#c084fc"
              emissive="#9333ea"
              emissiveIntensity={hovered ? 1.0 : 0.6}
              roughness={0.15}
            />
          </mesh>
        </group>
      )}

      {/* --- 5. CENTRAL ROTUNDA / RETURN SANCTUARY: Oculus & Chi-Rho Sunburst --- */}
      {iconType === 'rotunda' && (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Outer Sunburst Ring */}
          <mesh>
            <torusGeometry args={[0.42, 0.03, 8, 32]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Inner Oculus Ring */}
          <mesh>
            <torusGeometry args={[0.22, 0.025, 8, 24]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* 4 Cardinal Divine Ray Spokes */}
          {[0, Math.PI / 2].map((ang, idx) => (
            <mesh key={idx} rotation={[0, ang, 0]}>
              <boxGeometry args={[0.88, 0.02, 0.04]} />
              <meshStandardMaterial color="#fef08a" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          {/* Central Luminous Golden Core */}
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial
              color="#ffd700"
              emissive="#f59e0b"
              emissiveIntensity={hovered ? 1.2 : 0.7}
            />
          </mesh>
        </group>
      )}

      {/* --- 6. SCRIPTORIUM CODEX: Miniature Open Codex Lectern --- */}
      {iconType === 'codex' && (
        <group scale={[0.85, 0.85, 0.85]}>
          <mesh position={[0, 0, 0]} rotation={[-0.3, 0, 0]}>
            <boxGeometry args={[0.54, 0.035, 0.4]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.01, 0]} rotation={[-0.3, 0, 0]}>
            <boxGeometry args={[0.58, 0.02, 0.44]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-0.3, 0, 0]}>
            <boxGeometry args={[0.02, 0.04, 0.38]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// 2. Interactive Glowing Floor Marker Icon with Medallion, Light Column & Teleport Action
export const GlowingFloorMarkerIcon: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  label: string;
  latinLabel?: string;
  targetRoom: LibraryRoomId;
  iconType: FloorMarkerIconType;
  themeColor?: string;
  glowColor?: string;
  isReturnMarker?: boolean;
  onEnter: (room: LibraryRoomId) => void;
}> = ({
  position,
  rotationY = 0,
  label,
  latinLabel,
  targetRoom,
  iconType,
  themeColor = '#d4af37',
  glowColor = '#fbbf24',
  isReturnMarker = false,
  onEnter
}) => {
  const [hovered, setHovered] = useState<boolean>(false);
  const baseRingRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (baseRingRef.current) {
      const pulse = 1.0 + Math.sin(t * 2.5) * 0.04 + (hovered ? 0.08 : 0);
      baseRingRef.current.scale.set(pulse, pulse, pulse);
    }
    if (beaconRef.current) {
      beaconRef.current.intensity = (hovered ? 4.8 : 2.2) + Math.sin(t * 3.0) * 0.4;
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    playPortalWarpSound('teleport');
    onEnter(targetRoom);
  };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 1. Outer Dark Walnut & Bronze Floor Medallion Rim */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[1.52, 1.62, 0.035, 32]} />
        <meshStandardMaterial color="#1a110b" roughness={0.8} />
      </mesh>

      {/* 2. Concentric Gilded Inlaid Outer Ring */}
      <mesh position={[0, 0.032, 0]}>
        <torusGeometry args={[1.48, 0.03, 12, 48]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 3. 8 Cardinal Boss Studs / Compass Ticks around Rim */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const ang = (i / 8) * Math.PI * 2;
        const bx = Math.cos(ang) * 1.48;
        const bz = Math.sin(ang) * 1.48;
        return (
          <mesh key={i} position={[bx, 0.045, bz]}>
            <cylinderGeometry args={[0.035, 0.045, 0.03, 8]} />
            <meshStandardMaterial color="#fef08a" metalness={0.9} roughness={0.2} />
          </mesh>
        );
      })}

      {/* 4. Floor Portal Runic Ring */}
      <mesh
        ref={baseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <ringGeometry args={[1.18, 1.34, 48]} />
        <meshStandardMaterial
          color={hovered ? '#fef08a' : themeColor}
          metalness={0.9}
          roughness={0.2}
          emissive={hovered ? glowColor : themeColor}
          emissiveIntensity={hovered ? 1.2 : 0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 5. Translucent Glowing Floor Disc Base with Radial Radiance */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.028, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <circleGeometry args={[1.16, 36]} />
        <meshStandardMaterial
          color={themeColor}
          emissive={glowColor}
          emissiveIntensity={hovered ? 0.9 : 0.35}
          transparent
          opacity={hovered ? 0.92 : 0.68}
          roughness={0.3}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 6. Distinct 3D Illuminated Icon Glyph Floating in Center */}
      <FloorMarkerGlyph
        iconType={iconType}
        themeColor={themeColor}
        glowColor={glowColor}
        hovered={hovered}
      />

      {/* 7. Subtle Upward Light Column / Divine Beacon Beam */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.8, 1.1, 2.2, 24, 1, true]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={hovered ? 0.22 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 8. Localized Floating Sparkle Motes */}
      <Sparkles
        count={hovered ? 24 : 12}
        scale={[1.5, 1.6, 1.5]}
        size={hovered ? 3.6 : 2.4}
        speed={hovered ? 1.4 : 0.8}
        color={glowColor}
        opacity={hovered ? 0.95 : 0.65}
      />

      {/* 9. Upward Beacon Light with Dynamic Glow */}
      <pointLight
        ref={beaconRef}
        position={[0, 0.6, 0]}
        color={glowColor}
        intensity={hovered ? 4.8 : 2.2}
        distance={7.5}
      />

      {/* 10. Floating 3D Teleport Header & Latin Label Plaque */}
      <group position={[0, 1.65, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[3.0, 0.6]} />
          <meshBasicMaterial color="#0c0a09" transparent opacity={0.92} />
        </mesh>
        <mesh position={[0, 0, -0.025]}>
          <planeGeometry args={[3.08, 0.68]} />
          <meshBasicMaterial color={hovered ? '#fef08a' : themeColor} wireframe />
        </mesh>

        {/* Latin Subtitle */}
        {latinLabel && (
          <Text
            position={[0, 0.14, 0.02]}
            fontSize={0.11}
            color={hovered ? '#fef08a' : '#d4af37'}
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
          >
            {latinLabel.toUpperCase()}
          </Text>
        )}

        {/* Main English Teleport Destination Prompt */}
        <Text
          position={[0, latinLabel ? -0.08 : 0, 0.02]}
          fontSize={0.14}
          color={hovered ? '#fffbeb' : '#fde68a'}
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          {hovered
            ? isReturnMarker
              ? '✦ RETURN TO ROTUNDA ✦'
              : `✦ TELEPORT TO ${label.toUpperCase()} ✦`
            : label}
        </Text>
      </group>
    </group>
  );
};

// Scriptorium Manuscript Stand with Slanted Reading Podium & Dual Lit Candles
const ScriptoriumManuscriptStand: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  label?: string;
}> = ({ position, rotationY = 0, label }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Octagonal Walnut Base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.6, 0.16, 8]} />
        <meshStandardMaterial color="#2d1a10" roughness={0.6} />
      </mesh>

      {/* Turned Center Pole with Gold Ring */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.1, 12]} />
        <meshStandardMaterial color="#3d2314" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <torusGeometry args={[0.1, 0.02, 8, 16]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Slanted Reading Podium */}
      <mesh position={[0, 1.28, 0.1]} rotation={[-0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.08, 0.85]} />
        <meshStandardMaterial color="#452617" roughness={0.55} />
      </mesh>

      {/* Open Parchment Manuscript Leaves */}
      <mesh position={[0, 1.33, 0.14]} rotation={[-0.42, 0, 0]}>
        <planeGeometry args={[0.95, 0.7]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.34, 0.14]} rotation={[-0.42, 0, 0]}>
        <boxGeometry args={[0.02, 0.68, 0.02]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>

      {/* Dual Brass Candlesticks with Flickering Flames */}
      {[-0.65, 0.65].map((x, idx) => (
        <group key={idx} position={[x, 0.15, 0.15]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.04, 0.055, 0.32, 10]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <coneGeometry args={[0.03, 0.1, 10]} />
            <meshBasicMaterial color="#ffedd5" />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color="#ff9f38" transparent opacity={0.6} />
          </mesh>
          <pointLight position={[0, 0.25, 0]} color="#fbbf24" intensity={1.8} distance={5} />
        </group>
      ))}

      {label && (
        <Text
          position={[0, 0.95, 0.42]}
          fontSize={0.11}
          color="#d4af37"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          {label}
        </Text>
      )}
    </group>
  );
};

// ============================================================================
// ANIMATED KOI POND, SWIMMING KOI FISH, & CELESTIAL UPPER CHAMBER OF HYMNS
// ============================================================================

const SwimmingKoiFish: React.FC<{
  radius?: number;
  speed?: number;
  phaseOffset?: number;
  baseColor?: string;
  spotColor?: string;
  name?: string;
}> = ({
  radius = 5.5,
  speed = 0.35,
  phaseOffset = 0,
  baseColor = '#e05a1e',
  spotColor = '#ffffff',
  name = 'koi'
}) => {
  const fishGroupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const finLeftRef = useRef<THREE.Mesh>(null);
  const finRightRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!fishGroupRef.current) return;
    const t = clock.getElapsedTime() * speed + phaseOffset;

    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const y = 0.08 + Math.sin(t * 3.0) * 0.03;

    fishGroupRef.current.position.set(x, y, z);
    fishGroupRef.current.rotation.y = -t + Math.PI / 2;

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 4.5 + phaseOffset * 2) * 0.38;
    }
    if (finLeftRef.current) {
      finLeftRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 3.5) * 0.25;
    }
    if (finRightRef.current) {
      finRightRef.current.rotation.z = -Math.sin(clock.getElapsedTime() * 3.5) * 0.25;
    }
  });

  return (
    <group ref={fishGroupRef} name={name}>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.13, 0.55, 12]} />
        <meshStandardMaterial color={baseColor} roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.07, 0.2, 12]} />
        <meshStandardMaterial color={spotColor} roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.1, 0.02]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.015, 0.08, 0.24]} />
        <meshStandardMaterial color={baseColor} transparent opacity={0.85} />
      </mesh>
      <mesh ref={finLeftRef} position={[-0.12, -0.02, 0.14]} rotation={[0, 0.3, -0.3]}>
        <boxGeometry args={[0.16, 0.01, 0.08]} />
        <meshStandardMaterial color={spotColor} transparent opacity={0.75} />
      </mesh>
      <mesh ref={finRightRef} position={[0.12, -0.02, 0.14]} rotation={[0, -0.3, 0.3]}>
        <boxGeometry args={[0.16, 0.01, 0.08]} />
        <meshStandardMaterial color={spotColor} transparent opacity={0.75} />
      </mesh>
      <group ref={tailRef} position={[0, 0, -0.28]}>
        <mesh position={[0, 0, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.08, 0.26, 8]} />
          <meshStandardMaterial color={baseColor} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[0.015, 0.18, 0.18]} />
          <meshStandardMaterial color={spotColor} transparent opacity={0.8} />
        </mesh>
      </group>
    </group>
  );
};

const RotundaKoiPond: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* Sunken Pond Basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <ringGeometry args={[3.2, 8.0, 48]} />
        <meshStandardMaterial color="#0b1717" roughness={0.8} />
      </mesh>
      {/* Translucent Animated Water Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <ringGeometry args={[3.2, 8.0, 64]} />
        <meshStandardMaterial
          color="#0f3d3e"
          transparent
          opacity={0.82}
          roughness={0.06}
          metalness={0.25}
        />
      </mesh>
      {/* Inner & Outer Stone Retaining Rims */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
        <ringGeometry args={[3.1, 3.25, 48]} />
        <meshStandardMaterial color="#2d1b10" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
        <ringGeometry args={[7.95, 8.1, 48]} />
        <meshStandardMaterial color="#2d1b10" roughness={0.7} />
      </mesh>

      {/* 2 Animated Swimming Koi Fish */}
      <SwimmingKoiFish
        radius={5.6}
        speed={0.32}
        phaseOffset={0}
        baseColor="#e05a1e"
        spotColor="#ffffff"
        name="koi-kohaku-gold"
      />
      <SwimmingKoiFish
        radius={4.8}
        speed={0.28}
        phaseOffset={Math.PI}
        baseColor="#f5f5f0"
        spotColor="#d4af37"
        name="koi-tancho-white"
      />

      {/* 4 Arched Stone Bridges Crossing the Pond */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.22, 5.55]} receiveShadow castShadow>
            <boxGeometry args={[1.5, 0.14, 4.9]} />
            <meshStandardMaterial color="#3a2415" roughness={0.65} metalness={0.1} />
          </mesh>
          <mesh position={[-0.8, 0.5, 5.55]} castShadow>
            <boxGeometry args={[0.1, 0.45, 4.9]} />
            <meshStandardMaterial color="#4a301c" roughness={0.6} />
          </mesh>
          <mesh position={[0.8, 0.5, 5.55]} castShadow>
            <boxGeometry args={[0.1, 0.45, 4.9]} />
            <meshStandardMaterial color="#4a301c" roughness={0.6} />
          </mesh>
          <mesh position={[-0.8, 0.74, 5.55]}>
            <cylinderGeometry args={[0.03, 0.03, 4.9, 8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0.8, 0.74, 5.55]}>
            <cylinderGeometry args={[0.03, 0.03, 4.9, 8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-0.8, 0.05, 5.55]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.35, 8]} />
            <meshStandardMaterial color="#2a180e" roughness={0.7} />
          </mesh>
          <mesh position={[0.8, 0.05, 5.55]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.35, 8]} />
            <meshStandardMaterial color="#2a180e" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const UpperChamberOfHymns3D: React.FC<{ isCurrentRoom?: boolean }> = () => {
  const angelStatueRef = useRef<THREE.Group>(null);
  const notesGroupRef = useRef<THREE.Group>(null);

  const featherTex = useMemo(() => makeAngelWingFeatherTexture(512, 1024), []);
  const featherNorm = useMemo(() => makeAngelWingNormalMap(256, 512), []);
  const featherRough = useMemo(() => makeAngelWingRoughnessMap(256, 512), []);
  const skinTex = useMemo(() => makeHyperRealisticAngelicSkinTexture(512, 512), []);
  const goldTex = useMemo(() => makeHyperRealisticAncientGoldTexture(512, 512), []);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (angelStatueRef.current) {
      angelStatueRef.current.rotation.y = time * 0.12;
    }
    if (notesGroupRef.current) {
      notesGroupRef.current.rotation.y = -time * 0.08;
    }
  });

  return (
    <group position={[0, 42, 0]}>
      {/* Sky Blue Vaulted Celestial Hall Dome */}
      <mesh receiveShadow>
        <sphereGeometry args={[22, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#1e3a5f"
          roughness={0.75}
          side={THREE.BackSide}
          emissive="#0d213a"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Celestial Hall Floor with Marble Inlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[22, 48]} />
        <meshStandardMaterial color="#2a3d54" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Golden Balcony Balustrade Perimeter */}
      <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[20.8, 21.2, 48]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 12 Marble Columns with Gilded Capitals */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const angle = (i / 12) * Math.PI * 2;
        const px = Math.cos(angle) * 19.5;
        const pz = Math.sin(angle) * 19.5;
        return (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 5.5, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.46, 11, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
            </mesh>
            <mesh position={[0, 11.2, 0]} castShadow>
              <cylinderGeometry args={[0.6, 0.42, 0.5, 16]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* Angel Fountain at Chamber Center */}
      <group position={[0, 0, 0]}>
        {/* Tier 1 Pool Basin */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.2, 4.6, 0.8, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.82, 0]}>
          <circleGeometry args={[4.0, 32]} />
          <meshStandardMaterial color="#0284c7" transparent opacity={0.8} roughness={0.1} />
        </mesh>

        {/* Tier 2 Fountain Pedestal */}
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[1.2, 1.6, 1.2, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.1, 0]} castShadow>
          <cylinderGeometry args={[2.4, 1.8, 0.5, 20]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Gracefully Spinning Hyper-Realistic Angel Statue with Celestial Harp */}
        <group ref={angelStatueRef} position={[0, 2.5, 0]}>
          {/* Luminous Draped Chiton Robe in Carrara Alabaster */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.65, 2.4, 24]} />
            <meshStandardMaterial
              map={skinTex}
              color="#ffffff"
              emissive="#fef08a"
              emissiveIntensity={0.2}
              roughness={0.32}
              metalness={0.15}
            />
          </mesh>

          {/* Sculpted Head in Translucent Ivory Alabaster */}
          <mesh position={[0, 2.55, 0]} castShadow>
            <sphereGeometry args={[0.26, 24, 24]} />
            <meshStandardMaterial
              map={skinTex}
              roughness={0.25}
              metalness={0.1}
              emissive="#fef08a"
              emissiveIntensity={0.25}
            />
          </mesh>

          {/* Hammered Repoussé Gold Halo */}
          <mesh position={[0, 2.9, 0]} rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.42, 0.04, 16, 36]} />
            <meshStandardMaterial
              map={goldTex}
              color="#fef08a"
              emissive="#fbbf24"
              emissiveIntensity={1.2}
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>

          {/* Hyper-Realistic Layered Feather Flight Wings (Left & Right) */}
          <group position={[-0.2, 2.3, -0.2]} rotation={[0.2, 0.35, -0.3]}>
            <mesh castShadow>
              <planeGeometry args={[1.5, 2.2, 8, 16]} />
              <meshStandardMaterial
                map={featherTex}
                normalMap={featherNorm}
                roughnessMap={featherRough}
                color="#ffffff"
                emissive="#fef08a"
                emissiveIntensity={0.4}
                side={THREE.DoubleSide}
                transparent
                roughness={0.35}
              />
            </mesh>
          </group>

          <group position={[0.2, 2.3, -0.2]} rotation={[0.2, -0.35, 0.3]} scale={[-1, 1, 1]}>
            <mesh castShadow>
              <planeGeometry args={[1.5, 2.2, 8, 16]} />
              <meshStandardMaterial
                map={featherTex}
                normalMap={featherNorm}
                roughnessMap={featherRough}
                color="#ffffff"
                emissive="#fef08a"
                emissiveIntensity={0.4}
                side={THREE.DoubleSide}
                transparent
                roughness={0.35}
              />
            </mesh>
          </group>

          {/* Golden Celestial Harp / Lyre */}
          <group position={[0.2, 1.8, 0.35]} rotation={[0, -0.3, 0.2]}>
            <mesh castShadow>
              <torusGeometry args={[0.35, 0.03, 12, 24, Math.PI * 1.2]} />
              <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[0, -0.3, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
              <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
          <pointLight position={[0, 2.9, 0]} color="#fef08a" intensity={3.5} distance={18} />
        </group>
      </group>

      {/* Cascading Translucent Water Beam flowing downwards */}
      <mesh position={[0, -21, 0]}>
        <cylinderGeometry args={[0.35, 0.8, 42, 16]} />
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={0.45}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>

      {/* Swirling Celestial Music Notes */}
      <group ref={notesGroupRef}>
        {['\u266A', '\u266B', '\u266C', '\u2669'].map((glyph, gIdx) => (
          <group key={gIdx}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((nIdx) => {
              const angle = ((gIdx * 8 + nIdx) / 32) * Math.PI * 2;
              const radius = 6.5 + (nIdx % 4) * 2.5;
              const y = 3.5 + Math.sin(angle * 3) * 2.5 + (nIdx % 3) * 1.5;
              const nx = Math.cos(angle) * radius;
              const nz = Math.sin(angle) * radius;
              return (
                <Text
                  key={nIdx}
                  position={[nx, y, nz]}
                  fontSize={0.8}
                  color="#fef08a"
                  anchorX="center"
                  anchorY="middle"
                >
                  {glyph}
                </Text>
              );
            })}
          </group>
        ))}
      </group>

      {/* Celestial Sparkles */}
      <Sparkles count={120} scale={[28, 12, 28]} size={4} speed={0.4} color="#7dd3fc" />
    </group>
  );
};

// Central Rotunda of the Word Architecture with Divine Oculus, Colonnade & Radiant Cross
const CentralRotundaColonnade: React.FC = () => {
  return (
    <group>
      {/* Sunken Koi Pond with Swimming Koi Fish & 4 Arched Bridges */}
      <RotundaKoiPond />

      {/* 8 Roman Colonnade Pillars with Gold Capitals */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2;
        const px = Math.cos(angle) * 9.2;
        const pz = Math.sin(angle) * 9.2;
        return (
          <group key={i} position={[px, 0, pz]}>
            <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.52, 9.0, 16]} />
              <meshStandardMaterial color="#2a1a10" roughness={0.7} metalness={0.1} />
            </mesh>
            {/* Base Molding */}
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.65, 0.72, 0.5, 16]} />
              <meshStandardMaterial color="#1a110b" roughness={0.8} />
            </mesh>
            {/* Gold Corinthian Capital Crown */}
            <mesh position={[0, 9.2, 0]} castShadow>
              <cylinderGeometry args={[0.7, 0.48, 0.45, 16]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );
      })}

      {/* Inscription Ring on Floor: "IN PRINCIPIO ERAT VERBUM" */}
      <group position={[0, 0.02, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.7, 2.95, 48]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[8.8, 9.15, 64]} />
          <meshStandardMaterial color="#c59b27" metalness={0.85} roughness={0.25} />
        </mesh>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, 5.6]}
          fontSize={0.42}
          color="#d4af37"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          IN PRINCIPIO ERAT VERBUM
        </Text>
        <Text
          rotation={[-Math.PI / 2, 0, Math.PI]}
          position={[0, 0.01, -5.6]}
          fontSize={0.42}
          color="#d4af37"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/cinzel/v22/8vIJ7ww63mVu7gt79H7U.woff"
        >
          ET VERBUM ERAT APUD DEUM
        </Text>
      </group>

      {/* Central Pedestal of the Word & Radiant Crucifix */}
      <group position={[0, 0, 0]}>
        {/* Octagonal Walnut Base */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.6, 1.9, 1.0, 8]} />
          <meshStandardMaterial color="#2d1a10" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[1.7, 1.7, 0.06, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Radiant Golden Cross Above Pedestal */}
        <group position={[0, 5.6, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 2.6, 0.26]} />
            <meshStandardMaterial
              color="#f0cf7c"
              metalness={0.92}
              roughness={0.2}
              emissive="#5a3d10"
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[1.6, 0.26, 0.26]} />
            <meshStandardMaterial
              color="#f0cf7c"
              metalness={0.92}
              roughness={0.2}
              emissive="#5a3d10"
              emissiveIntensity={0.65}
            />
          </mesh>
          <pointLight position={[0, 0.7, 0.4]} color="#ffe6a3" intensity={2.5} distance={14} />
        </group>

        {/* Central Manuscript Stand & Illuminated Leaves */}
        <ScriptoriumManuscriptStand position={[0, 1.0, 0]} label="THE GREAT CODEX OF SCRIPTURE" />
      </group>

      {/* Scholar Walnut Reading Benches */}
      {[
        [-4.2, 0, 4.2],
        [4.2, 0, 4.2],
        [-4.2, 0, -4.2],
        [4.2, 0, -4.2]
      ].map((pos, idx) => (
        <mesh key={idx} position={[pos[0], 0.25, pos[2]]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.5, 0.7]} />
          <meshStandardMaterial color="#3a2212" roughness={0.6} />
        </mesh>
      ))}

      {/* Grand Dome with Radiant Oculus Light at y=17m */}
      <group position={[0, 9.8, 0]}>
        <mesh receiveShadow>
          <sphereGeometry args={[12.5, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#3a2214"
            roughness={0.7}
            side={THREE.BackSide}
            emissive="#2a1c08"
            emissiveIntensity={0.25}
          />
        </mesh>

        {/* Luminous Oculus Ring */}
        <mesh position={[0, 6.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6, 2.1, 32]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 6.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.6, 32]} />
          <meshBasicMaterial color="#fffbeb" transparent opacity={0.8} />
        </mesh>

        {/* God Ray Light Shaft from Oculus */}
        <pointLight position={[0, 7.0, 0]} color="#fff0c4" intensity={3.5} distance={40} decay={1.8} />
        <spotLight
          position={[0, 8.0, 0]}
          target-position={[0, 0, 0]}
          color="#ffd98a"
          intensity={4.5}
          angle={0.6}
          penumbra={0.75}
        />
      </group>
    </group>
  );
};

// 3.8. 3D Glowing Sacred Rune Monolith for VR/AR World Gateways
const SacredRuneMonolith3D: React.FC<{
  gateway: SacredRuneGateway;
  onWarp: (dest: string, label: string) => void;
}> = ({ gateway, onWarp }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y =
        gateway.position[1] + Math.sin(state.clock.getElapsedTime() * 1.6 + gateway.position[0]) * 0.12;
      meshRef.current.rotation.y += 0.008;
    }
  });

  return (
    <group
      ref={meshRef}
      position={gateway.position}
      onClick={(e) => {
        e.stopPropagation();
        playPortalWarpSound('warp');
        triggerPortalTransition({
          title: `${gateway.rune} • Entering ${gateway.worldName}`,
          subtitle: gateway.meaning,
          color: gateway.color
        });
        onWarp(gateway.viewTarget, gateway.worldName);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stone Pillar Monolith */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.34, 1.3, 6]} />
        <meshStandardMaterial
          color={hovered ? '#443018' : '#23180f'}
          roughness={0.7}
          metalness={0.2}
        />
      </mesh>

      {/* Floating Rune Sphere Core */}
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial
          color={gateway.color}
          emissive={gateway.color}
          emissiveIntensity={hovered ? 2.5 : 1.4}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Ancient Rune Glyph */}
      <Text
        position={[0, 0.85, 0.22]}
        fontSize={0.34}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {gateway.rune}
      </Text>

      {/* Hover World Label */}
      {hovered && (
        <Text
          position={[0, 1.35, 0]}
          fontSize={0.22}
          color={gateway.color}
          anchorX="center"
          anchorY="middle"
        >
          {gateway.worldName}
        </Text>
      )}

      {/* Point Light Glow */}
      <pointLight color={gateway.color} intensity={hovered ? 3.0 : 1.4} distance={6} />
    </group>
  );
};

// 4. Grand Barrel-Vaulted Central Hall Architecture with Stone Inlays & Chandeliers
const GrandVaticanHallGeometry: React.FC<{
  onEnterRoom: (room: LibraryRoomId) => void;
  currentRoom?: LibraryRoomId;
  onWarpWorld?: (dest: string, label: string) => void;
}> = ({ onEnterRoom, currentRoom = 'center', onWarpWorld }) => {
  return (
    <group>
      {/* Italian Checkerboard Marble Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 44, 32, 32]} />
        <meshStandardMaterial color="#171514" roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Central Rotunda of the Word Architecture */}
      <CentralRotundaColonnade />

      {/* 3D Sacred Rune Monoliths in Central Rotunda for Direct VR/AR World Travel */}
      {currentRoom === 'center' &&
        onWarpWorld &&
        SACRED_RUNE_GATEWAYS.map((gw) => (
          <SacredRuneMonolith3D key={gw.id} gateway={gw} onWarp={onWarpWorld} />
        ))}

      {/* Soaring Upper Chamber of Hymns with Angel Fountain at Y=42m */}
      <UpperChamberOfHymns3D isCurrentRoom={currentRoom === 'upper'} />

      {/* 4 Stained Glass Arch Cathedral Windows Behind Bookshelf Wings */}
      <StainedGlassArchWindow
        position={[0, 6.0, -18.5]}
        rotationY={0}
        colorA="#3b82f6"
        colorB="#1d4ed8"
        label="Torah & Prophets"
      />
      <StainedGlassArchWindow
        position={[18.5, 6.0, 0]}
        rotationY={-Math.PI / 2}
        colorA="#ef4444"
        colorB="#991b1b"
        label="Gospels"
      />
      <StainedGlassArchWindow
        position={[0, 6.0, 18.5]}
        rotationY={Math.PI}
        colorA="#10b981"
        colorB="#047857"
        label="Epistles"
      />
      <StainedGlassArchWindow
        position={[-18.5, 6.0, 0]}
        rotationY={Math.PI / 2}
        colorA="#a855f7"
        colorB="#7e22ce"
        label="Psalms & Wisdom"
      />

      {/* 4 Gilded Arch Doorways with Crosses at Wing Thresholds */}
      <ArchDoorwayWithCross
        position={[0, 0, -8.8]}
        rotationY={0}
        title="Hall of the Torah & Prophets"
        latinTitle="Aula Prophetarum"
      />
      <ArchDoorwayWithCross
        position={[8.8, 0, 0]}
        rotationY={-Math.PI / 2}
        title="Hall of the Gospels"
        latinTitle="Aula Evangeliorum"
      />
      <ArchDoorwayWithCross
        position={[0, 0, 8.8]}
        rotationY={Math.PI}
        title="Hall of the Epistles"
        latinTitle="Aula Epistolarum"
      />
      <ArchDoorwayWithCross
        position={[-8.8, 0, 0]}
        rotationY={Math.PI / 2}
        title="Hall of the Psalms & Wisdom"
        latinTitle="Aula Psalmorum"
      />

      {/* ==================================================================== */}
      {/* SUBTLE, GLOWING FLOOR-MARKER ICONS & TELEPORT DESTINATIONS           */}
      {/* ==================================================================== */}

      {/* --- A. CENTRAL ROTUNDA: Cardinal Wing Teleport Floor Markers --- */}
      {/* North: Hall of the Torah & Prophets */}
      <GlowingFloorMarkerIcon
        position={[0, 0, -7.5]}
        rotationY={0}
        label="Hall of Torah & Prophets"
        latinLabel="Aula Prophetarum"
        targetRoom="north"
        iconType="torah"
        themeColor="#3b82f6"
        glowColor="#60a5fa"
        onEnter={onEnterRoom}
      />

      {/* East: Hall of the Gospels */}
      <GlowingFloorMarkerIcon
        position={[7.5, 0, 0]}
        rotationY={-Math.PI / 2}
        label="Hall of the Gospels"
        latinLabel="Aula Evangeliorum"
        targetRoom="east"
        iconType="gospels"
        themeColor="#ef4444"
        glowColor="#f87171"
        onEnter={onEnterRoom}
      />

      {/* South: Hall of the Epistles */}
      <GlowingFloorMarkerIcon
        position={[0, 0, 7.5]}
        rotationY={Math.PI}
        label="Hall of the Epistles"
        latinLabel="Aula Epistolarum"
        targetRoom="south"
        iconType="epistles"
        themeColor="#10b981"
        glowColor="#34d399"
        onEnter={onEnterRoom}
      />

      {/* West: Hall of Psalms & Wisdom */}
      <GlowingFloorMarkerIcon
        position={[-7.5, 0, 0]}
        rotationY={Math.PI / 2}
        label="Hall of Psalms & Wisdom"
        latinLabel="Aula Psalmorum"
        targetRoom="west"
        iconType="wisdom"
        themeColor="#a855f7"
        glowColor="#c084fc"
        onEnter={onEnterRoom}
      />

      {/* Central Sanctuary Pedestal Teleport Floor Marker */}
      <GlowingFloorMarkerIcon
        position={[0, 0, 3.2]}
        rotationY={0}
        label="Central Rotunda Sanctuary"
        latinLabel="Rotunda Verbi Divini"
        targetRoom="center"
        iconType="rotunda"
        themeColor="#d4af37"
        glowColor="#fbbf24"
        onEnter={onEnterRoom}
      />

      {/* Upper Chamber of Hymns Teleport Floor Marker */}
      <GlowingFloorMarkerIcon
        position={[0, 0, 0]}
        rotationY={0}
        label="Ascend to Upper Chamber of Hymns"
        latinLabel="Camera Superior Hymnorum"
        targetRoom="upper"
        iconType="rotunda"
        themeColor="#38bdf8"
        glowColor="#7dd3fc"
        onEnter={onEnterRoom}
      />

      {/* --- B. NORTH HALL: Return to Rotunda & Wing Teleport Markers --- */}
      {/* Return to Central Rotunda Marker */}
      <GlowingFloorMarkerIcon
        position={[0, 0, -8.6]}
        rotationY={Math.PI}
        label="Return to Central Rotunda"
        latinLabel="Regressus ad Rotundam"
        targetRoom="center"
        iconType="rotunda"
        isReturnMarker={true}
        themeColor="#d4af37"
        glowColor="#fbbf24"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from North Hall to East (Gospels) */}
      <GlowingFloorMarkerIcon
        position={[3.4, 0, -11.0]}
        rotationY={-Math.PI * 0.75}
        label="Shortcut to Gospels Hall"
        latinLabel="Transitus ad Evangelia"
        targetRoom="east"
        iconType="gospels"
        themeColor="#ef4444"
        glowColor="#f87171"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from North Hall to West (Wisdom) */}
      <GlowingFloorMarkerIcon
        position={[-3.4, 0, -11.0]}
        rotationY={Math.PI * 0.75}
        label="Shortcut to Wisdom Hall"
        latinLabel="Transitus ad Sapientiam"
        targetRoom="west"
        iconType="wisdom"
        themeColor="#a855f7"
        glowColor="#c084fc"
        onEnter={onEnterRoom}
      />

      {/* --- C. EAST HALL: Return to Rotunda & Wing Teleport Markers --- */}
      {/* Return to Central Rotunda Marker */}
      <GlowingFloorMarkerIcon
        position={[8.6, 0, 0]}
        rotationY={Math.PI / 2}
        label="Return to Central Rotunda"
        latinLabel="Regressus ad Rotundam"
        targetRoom="center"
        iconType="rotunda"
        isReturnMarker={true}
        themeColor="#d4af37"
        glowColor="#fbbf24"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from East Hall to North (Torah) */}
      <GlowingFloorMarkerIcon
        position={[11.0, 0, -3.4]}
        rotationY={-Math.PI * 0.25}
        label="Shortcut to Torah Hall"
        latinLabel="Transitus ad Prophetas"
        targetRoom="north"
        iconType="torah"
        themeColor="#3b82f6"
        glowColor="#60a5fa"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from East Hall to South (Epistles) */}
      <GlowingFloorMarkerIcon
        position={[11.0, 0, 3.4]}
        rotationY={-Math.PI * 0.75}
        label="Shortcut to Epistles Hall"
        latinLabel="Transitus ad Epistolas"
        targetRoom="south"
        iconType="epistles"
        themeColor="#10b981"
        glowColor="#34d399"
        onEnter={onEnterRoom}
      />

      {/* --- D. SOUTH HALL: Return to Rotunda & Wing Teleport Markers --- */}
      {/* Return to Central Rotunda Marker */}
      <GlowingFloorMarkerIcon
        position={[0, 0, 8.6]}
        rotationY={0}
        label="Return to Central Rotunda"
        latinLabel="Regressus ad Rotundam"
        targetRoom="center"
        iconType="rotunda"
        isReturnMarker={true}
        themeColor="#d4af37"
        glowColor="#fbbf24"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from South Hall to East (Gospels) */}
      <GlowingFloorMarkerIcon
        position={[3.4, 0, 11.0]}
        rotationY={-Math.PI * 0.25}
        label="Shortcut to Gospels Hall"
        latinLabel="Transitus ad Evangelia"
        targetRoom="east"
        iconType="gospels"
        themeColor="#ef4444"
        glowColor="#f87171"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from South Hall to West (Wisdom) */}
      <GlowingFloorMarkerIcon
        position={[-3.4, 0, 11.0]}
        rotationY={Math.PI * 0.25}
        label="Shortcut to Wisdom Hall"
        latinLabel="Transitus ad Sapientiam"
        targetRoom="west"
        iconType="wisdom"
        themeColor="#a855f7"
        glowColor="#c084fc"
        onEnter={onEnterRoom}
      />

      {/* --- E. WEST HALL: Return to Rotunda & Wing Teleport Markers --- */}
      {/* Return to Central Rotunda Marker */}
      <GlowingFloorMarkerIcon
        position={[-8.6, 0, 0]}
        rotationY={-Math.PI / 2}
        label="Return to Central Rotunda"
        latinLabel="Regressus ad Rotundam"
        targetRoom="center"
        iconType="rotunda"
        isReturnMarker={true}
        themeColor="#d4af37"
        glowColor="#fbbf24"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from West Hall to North (Torah) */}
      <GlowingFloorMarkerIcon
        position={[-11.0, 0, -3.4]}
        rotationY={Math.PI * 0.25}
        label="Shortcut to Torah Hall"
        latinLabel="Transitus ad Prophetas"
        targetRoom="north"
        iconType="torah"
        themeColor="#3b82f6"
        glowColor="#60a5fa"
        onEnter={onEnterRoom}
      />
      {/* Shortcut from West Hall to South (Epistles) */}
      <GlowingFloorMarkerIcon
        position={[-11.0, 0, 3.4]}
        rotationY={Math.PI * 0.75}
        label="Shortcut to Epistles Hall"
        latinLabel="Transitus ad Epistolas"
        targetRoom="south"
        iconType="epistles"
        themeColor="#10b981"
        glowColor="#34d399"
        onEnter={onEnterRoom}
      />

      {/* Scriptorium Manuscript Stands in Cardinal Alcoves */}
      <ScriptoriumManuscriptStand position={[0, 0, -11.5]} rotationY={0} label="Genesis Codex" />
      <ScriptoriumManuscriptStand position={[11.5, 0, 0]} rotationY={-Math.PI / 2} label="Gospel Codex" />
      <ScriptoriumManuscriptStand position={[0, 0, 11.5]} rotationY={Math.PI} label="Epistle Codex" />
      <ScriptoriumManuscriptStand position={[-11.5, 0, 0]} rotationY={Math.PI / 2} label="Psalter Codex" />

      {/* Grand Barrel-Vaulted Ceiling */}
      <mesh position={[0, 11.5, 0]} receiveShadow>
        <cylinderGeometry args={[16, 16, 40, 24, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#2a201a" roughness={0.85} side={THREE.BackSide} />
      </mesh>

      {/* Gilded Rib Moldings along Vault */}
      {[-14, -7, 0, 7, 14].map((z, idx) => (
        <group key={idx} position={[0, 11.5, z]}>
          <mesh>
            <torusGeometry args={[15.9, 0.16, 12, 32, Math.PI]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Ambient Vault Chandelier Lights */}
      <pointLight position={[0, 9, -6]} color="#ffddaa" intensity={2.5} distance={20} />
      <pointLight position={[0, 9, 6]} color="#ffddaa" intensity={2.5} distance={20} />
      <pointLight position={[0, 8, 0]} color="#d4af37" intensity={3.5} distance={22} />
    </group>
  );
};

// 5. Camera Control Rig supporting Room Transitions, First-Person Ladder Climbing & Orbit Modes
const LibraryCameraRig: React.FC<{
  currentRoom: LibraryRoomId;
  activeWing: BookshelfWing;
  ladderOffset: number;
  ladderRung: number;
  isMountedOnLadder: boolean;
  cameraMode: 'ladder-fp' | 'orbit' | 'lectern';
  controlsRef: React.RefObject<any>;
}> = ({ currentRoom, activeWing, ladderOffset, ladderRung, isMountedOnLadder, cameraMode, controlsRef }) => {
  const { camera } = useThree();
  const lastRoomRef = useRef<LibraryRoomId>(currentRoom);

  useFrame((_, delta) => {
    if (cameraMode === 'ladder-fp' && isMountedOnLadder) {
      // Disable orbit controls while mounted on ladder
      if (controlsRef.current) {
        controlsRef.current.enabled = false;
      }

      const wing = WING_CONFIGS[activeWing];
      const rungHeight = 1.6 + ladderRung * 0.75; // climbs from 1.6m (floor) to 6.1m (high balcony)

      // Calculate world coordinates of the ladder perch
      const rot = wing.rotationY;
      const lx = ladderOffset * Math.cos(rot);
      const lz = ladderOffset * Math.sin(rot);

      const targetCamX = wing.position[0] + lx - Math.sin(rot) * 2.2;
      const targetCamY = rungHeight;
      const targetCamZ = wing.position[2] + lz - Math.cos(rot) * 2.2;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 6, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 6, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 6, delta);

      // Look at the bookshelf directly in front of the ladder
      const lookTargetX = wing.position[0] + lx;
      const lookTargetY = rungHeight;
      const lookTargetZ = wing.position[2] + lz;

      camera.lookAt(lookTargetX, lookTargetY, lookTargetZ);
    } else {
      if (controlsRef.current) {
        controlsRef.current.enabled = true;
      }

      // Smoothly guide camera towards the active room when room changes
      if (lastRoomRef.current !== currentRoom) {
        const roomDef = SACRED_ROOMS[currentRoom];
        if (roomDef) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, roomDef.cameraPos[0], 4, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, roomDef.cameraPos[1], 4, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, roomDef.cameraPos[2], 4, delta);

          if (controlsRef.current) {
            controlsRef.current.target.x = THREE.MathUtils.damp(
              controlsRef.current.target.x,
              roomDef.lookAt[0],
              4,
              delta
            );
            controlsRef.current.target.y = THREE.MathUtils.damp(
              controlsRef.current.target.y,
              roomDef.lookAt[1],
              4,
              delta
            );
            controlsRef.current.target.z = THREE.MathUtils.damp(
              controlsRef.current.target.z,
              roomDef.lookAt[2],
              4,
              delta
            );
            controlsRef.current.update();
          }

          // Check if converged closely enough
          const dist = camera.position.distanceTo(new THREE.Vector3(...roomDef.cameraPos));
          if (dist < 0.4) {
            lastRoomRef.current = currentRoom;
          }
        }
      }
    }
  });

  return null;
};

// 6. Interactive Virtual Cursor Lantern with Atmospheric Dynamic Illumination & Sway Physics
const VirtualCursorLantern: React.FC<{
  enabled: boolean;
  intensity: number;
  colorMode: 'candle' | 'alchemical' | 'aether';
  flicker: boolean;
}> = ({ enabled, intensity, colorMode, flicker }) => {
  const { camera, pointer, raycaster, scene } = useThree();
  const lanternGroupRef = useRef<THREE.Group>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const flameMeshRef = useRef<THREE.Mesh>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);

  // Dynamic Lantern Light Spectrum
  const lanternColor = useMemo(() => {
    switch (colorMode) {
      case 'alchemical':
        return '#ffd700'; // Radiant Alchemical Gold
      case 'aether':
        return '#60a5fa'; // Mystic Blue Aether
      case 'candle':
      default:
        return '#ff9f38'; // Authentic Warm Amber Oil Lamp
    }
  }, [colorMode]);

  const targetPos = useRef(new THREE.Vector3(0, 4, 6));
  const prevPos = useRef(new THREE.Vector3(0, 4, 6));

  useFrame(({ clock }, delta) => {
    if (!lanternGroupRef.current) return;

    if (!enabled) {
      lanternGroupRef.current.visible = false;
      return;
    }
    lanternGroupRef.current.visible = true;

    // 1. Raycast from camera through 2D pointer coordinates (-1 to 1)
    raycaster.setFromCamera(pointer, camera);
    const ray = raycaster.ray;

    // Check intersection with scene geometry (shelves, floor, walls)
    const intersects = raycaster.intersectObjects(scene.children, true);
    const validHit = intersects.find(
      (hit) =>
        hit.object !== lanternGroupRef.current &&
        !hit.object.name.includes('lantern') &&
        hit.distance > 1.2 &&
        hit.distance < 32
    );

    if (validHit) {
      // Offset slightly away from the hit surface towards camera
      const hitPoint = validHit.point;
      const normal = validHit.face ? validHit.face.normal : new THREE.Vector3(0, 0, 1);
      const offset = normal.clone().multiplyScalar(0.75);
      targetPos.current.copy(hitPoint).add(offset);
      targetPos.current.y = Math.max(0.65, targetPos.current.y);
    } else {
      // Project along view ray at default distance ~5.5m
      const defaultDist = 5.5;
      targetPos.current.copy(ray.origin).add(ray.direction.clone().multiplyScalar(defaultDist));
      targetPos.current.y = Math.max(0.65, targetPos.current.y);
    }

    // 2. Smooth physical damping towards target position
    const lerpRate = 9.5;
    lanternGroupRef.current.position.x = THREE.MathUtils.damp(
      lanternGroupRef.current.position.x,
      targetPos.current.x,
      lerpRate,
      delta
    );
    lanternGroupRef.current.position.y = THREE.MathUtils.damp(
      lanternGroupRef.current.position.y,
      targetPos.current.y,
      lerpRate,
      delta
    );
    lanternGroupRef.current.position.z = THREE.MathUtils.damp(
      lanternGroupRef.current.position.z,
      targetPos.current.z,
      lerpRate,
      delta
    );

    // 3. Hanging Lantern Inertia & Organic Sway Physics
    const dt = delta || 0.016;
    const dx = (lanternGroupRef.current.position.x - prevPos.current.x) / dt;
    const dz = (lanternGroupRef.current.position.z - prevPos.current.z) / dt;
    prevPos.current.copy(lanternGroupRef.current.position);

    const targetTiltX = THREE.MathUtils.clamp(-dz * 0.05, -0.45, 0.45);
    const targetTiltZ = THREE.MathUtils.clamp(dx * 0.05, -0.45, 0.45);

    const time = clock.getElapsedTime();
    const idleSwayX = Math.sin(time * 2.2) * 0.04;
    const idleSwayZ = Math.cos(time * 1.7) * 0.04;

    lanternGroupRef.current.rotation.x = THREE.MathUtils.damp(
      lanternGroupRef.current.rotation.x,
      targetTiltX + idleSwayX,
      6,
      delta
    );
    lanternGroupRef.current.rotation.z = THREE.MathUtils.damp(
      lanternGroupRef.current.rotation.z,
      targetTiltZ + idleSwayZ,
      6,
      delta
    );
    lanternGroupRef.current.rotation.y = Math.sin(time * 0.8) * 0.15;

    // 4. Natural Flame Flicker & Illuminance Modulation
    const flickerNoise = flicker
      ? Math.sin(time * 24.0) * 0.08 + Math.sin(time * 43.0) * 0.05 + Math.cos(time * 15.0) * 0.03
      : 0;

    const basePointIntensity = 9.0 * intensity;
    if (pointLightRef.current) {
      pointLightRef.current.intensity = Math.max(0.5, basePointIntensity * (1 + flickerNoise));
    }
    if (spotLightRef.current) {
      spotLightRef.current.intensity = Math.max(0.5, 6.5 * intensity * (1 + flickerNoise * 0.5));
    }

    // 5. Pulsing Flame and Halo Core
    if (flameMeshRef.current) {
      const flameScale = 1.0 + Math.sin(time * 16.0) * 0.12;
      flameMeshRef.current.scale.set(flameScale, flameScale * 1.25, flameScale);
    }
    if (glowMeshRef.current) {
      const glowScale = 1.0 + Math.sin(time * 8.0) * 0.08;
      glowMeshRef.current.scale.set(glowScale, glowScale, glowScale);
    }
  });

  return (
    <group ref={lanternGroupRef} name="vr-virtual-lantern-group" position={[0, 4.5, 8]}>
      {/* Iron Chain & Hanging Brass Suspension Ring */}
      <group position={[0, 0.45, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.08, 0.015, 12, 24]} />
          <meshStandardMaterial color="#2d1c10" metalness={0.9} roughness={0.3} />
        </mesh>
        {[0.12, 0.22, 0.32].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0]} rotation={[0, idx % 2 === 0 ? 0 : Math.PI / 2, 0]}>
            <torusGeometry args={[0.045, 0.01, 8, 16]} />
            <meshStandardMaterial color="#1a110b" metalness={0.85} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Ornate Domed Brass Lantern Cap & Pierced Smoke Vent */}
      <group position={[0, 0.3, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.04, 0.22, 0.16, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>

      {/* 4 Carved Filigree Brass Protective Struts */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => {
        const px = Math.cos(angle) * 0.21;
        const pz = Math.sin(angle) * 0.21;
        return (
          <mesh key={idx} position={[px, 0.05, pz]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.42, 8]} />
            <meshStandardMaterial color="#b45309" metalness={0.9} roughness={0.25} />
          </mesh>
        );
      })}

      {/* Translucent Amber Glass Enclosure */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.38, 24]} />
        <meshStandardMaterial
          color={lanternColor}
          transparent
          opacity={0.36}
          roughness={0.1}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Solid Brass Octagonal Base with Oil Font */}
      <group position={[0, -0.16, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.24, 0.09, 8]} />
          <meshStandardMaterial color="#b45309" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.06, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.2, 0.04, 16]} />
          <meshStandardMaterial color="#78350f" metalness={0.8} roughness={0.4} />
        </mesh>
      </group>

      {/* Inner Glowing Candle / Oil Wick */}
      <group position={[0, -0.03, 0]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.7} />
        </mesh>
        {/* Flickering Tear-drop Flame */}
        <mesh ref={flameMeshRef} position={[0, 0.09, 0]}>
          <coneGeometry args={[0.035, 0.1, 16]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
        {/* Soft Glowing Aura Core */}
        <mesh ref={glowMeshRef} position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color={lanternColor} transparent opacity={0.65} />
        </mesh>
      </group>

      {/* Dynamic Golden Omnidirectional Point Light */}
      <pointLight
        ref={pointLightRef}
        position={[0, 0.08, 0]}
        color={lanternColor}
        intensity={9.0 * intensity}
        distance={18}
        decay={1.8}
        castShadow
        shadow-bias={-0.001}
      />

      {/* Forward Spot Beam to Cast Focused Light onto Shelves & Dark Alcoves */}
      <spotLight
        ref={spotLightRef}
        position={[0, 0.1, 0.2]}
        target-position={[0, -0.5, 4]}
        color={lanternColor}
        intensity={6.5 * intensity}
        distance={22}
        angle={0.85}
        penumbra={0.75}
      />

      {/* Orbiting Golden Embers and Motes */}
      <Sparkles
        count={16}
        scale={[0.7, 0.7, 0.7]}
        size={2.8}
        speed={1.5}
        color={lanternColor}
        opacity={0.8}
      />
    </group>
  );
};

// ============================================================================
// MAIN COMPONENT: VaticanArchive3DWorld with Wooden Bookshelves & Ladders
// ============================================================================

interface VaticanArchive3DWorldProps {
  onClose?: () => void;
  onWarpView?: (
    view: 'enoch-exhibition' | 'castle-vr' | 'codex-museum' | 'enochian-archive' | 'codex-ar' | 'workspace',
    customTitle?: string
  ) => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const VaticanArchive3DWorld: React.FC<VaticanArchive3DWorldProps> = ({
  onClose,
  onWarpView
}) => {
  // Sacred Room Navigation State (Central Rotunda + 4 Cardinal Halls)
  const [currentRoom, setCurrentRoom] = useState<LibraryRoomId>('center');

  // Ladder States across 4 Wings
  const [activeWing, setActiveWing] = useState<BookshelfWing>('north');
  const [ladderOffsets, setLadderOffsets] = useState<Record<BookshelfWing, number>>({
    north: 0,
    west: 0,
    east: 0,
    south: 0
  });
  const [ladderRungs, setLadderRungs] = useState<Record<BookshelfWing, number>>({
    north: 0, // 0 = floor (tier 1), 3 = mid (tier 2), 6 = high balcony (tier 3)
    west: 0,
    east: 0,
    south: 0
  });
  const [isMountedOnLadder, setIsMountedOnLadder] = useState<boolean>(false);
  const [cameraMode, setCameraMode] = useState<'orbit' | 'ladder-fp'>('orbit');

  // Navigate between Sacred Rooms with acoustic sound & camera repositioning
  const handleGoToRoom = useCallback((roomId: LibraryRoomId) => {
    setCurrentRoom(roomId);
    playLadderSlideSound();
    if (roomId === 'north' || roomId === 'west' || roomId === 'east' || roomId === 'south') {
      setActiveWing(roomId);
    }
  }, []);

  // Selection & Search Filter States
  const [selectedBook, setSelectedBook] = useState<LibraryBookItem | null>(LIBRARY_BOOKS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showSearchDropdown, setShowSearchDropdown] = useState<boolean>(false);
  const [showCatalogDrawer, setShowCatalogDrawer] = useState<boolean>(false);
  const [showReadingCarrel, setShowReadingCarrel] = useState<boolean>(false);
  const [showLadderControls, setShowLadderControls] = useState<boolean>(false);

  // Audio States
  const [isAudioChantActive, setIsAudioChantActive] = useState<boolean>(false);
  const [isSpeechNarrating, setIsSpeechNarrating] = useState<boolean>(false);

  // Virtual Cursor Lantern States
  const [isLanternActive, setIsLanternActive] = useState<boolean>(true);
  const [lanternIntensity, setLanternIntensity] = useState<number>(1.8);
  const [lanternColorMode, setLanternColorMode] = useState<'candle' | 'alchemical' | 'aether'>('candle');
  const [lanternFlicker, setLanternFlicker] = useState<boolean>(true);
  const [showLanternSettings, setShowLanternSettings] = useState<boolean>(false);

  // Standalone Three.js 3D HTML Exporter & Modal State
  const [showStandaloneModal, setShowStandaloneModal] = useState<boolean>(false);
  const [hasCopiedHtml, setHasCopiedHtml] = useState<boolean>(false);
  const [showEmbeddedStandalone, setShowEmbeddedStandalone] = useState<boolean>(false);

  // Fullscreen Mode State
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fullscreen Toggle Handler (Browser API + In-App Full Viewport Fallback)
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

  // Sync fullscreen change events (e.g. user presses Esc in native fullscreen)
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  const handleCopyHtmlCode = useCallback(() => {
    navigator.clipboard.writeText(STANDALONE_3D_LIBRARY_HTML_CODE);
    setHasCopiedHtml(true);
    setTimeout(() => setHasCopiedHtml(false), 3000);
  }, []);

  const handleDownloadHtmlFile = useCallback(() => {
    const blob = new Blob([STANDALONE_3D_LIBRARY_HTML_CODE], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ancient-library-3d.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const controlsRef = useRef<any>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Toggle Virtual Lantern with tactile sound
  const handleToggleLantern = useCallback(() => {
    setIsLanternActive((prev) => {
      const next = !prev;
      playLanternToggleSound(next);
      return next;
    });
  }, []);

  // Real-time filtered books matching search and category
  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LIBRARY_BOOKS.filter((b) => {
      // Category filter check
      if (activeCategory === 'enoch' && !b.classification.toLowerCase().includes('enoch') && !b.title.toLowerCase().includes('enoch')) {
        return false;
      }
      if (activeCategory === 'vatican' && !b.classification.toLowerCase().includes('papal') && !b.classification.toLowerCase().includes('vatican') && !b.title.toLowerCase().includes('secretum')) {
        return false;
      }
      if (activeCategory === 'qumran' && !b.classification.toLowerCase().includes('dead sea') && !b.classification.toLowerCase().includes('qumran') && !b.title.toLowerCase().includes('dead sea')) {
        return false;
      }
      if (activeCategory === 'astronomy' && !b.classification.toLowerCase().includes('astronom') && !b.title.toLowerCase().includes('astronomi')) {
        return false;
      }
      if (activeCategory === 'gnostic' && !b.classification.toLowerCase().includes('gnostic') && !b.classification.toLowerCase().includes('coptic') && !b.title.toLowerCase().includes('nag hammadi')) {
        return false;
      }
      if (activeCategory === 'tier3' && b.shelfTier !== 3) {
        return false;
      }

      // Text query match
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.latinTitle.toLowerCase().includes(q) ||
        b.language.toLowerCase().includes(q) ||
        b.classification.toLowerCase().includes(q) ||
        b.shelfmark.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.fullExcerpt.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const hasActiveSearch = searchQuery.trim().length > 0 || activeCategory !== 'all';
  const highlightedBookIds = useMemo(() => new Set(filteredBooks.map((b) => b.id)), [filteredBooks]);

  // Track which wings contain matching highlighted books
  const matchingWingsSummary = useMemo(() => {
    const counts: Record<BookshelfWing, number> = { north: 0, west: 0, east: 0, south: 0 };
    filteredBooks.forEach((b) => {
      counts[b.shelfWing] = (counts[b.shelfWing] || 0) + 1;
    });
    return counts;
  }, [filteredBooks]);

  // Handle Ladder Movement: Slide Left / Right
  const handleSlideLadder = useCallback(
    (direction: 'left' | 'right') => {
      playLadderSlideSound();
      setLadderOffsets((prev) => {
        const current = prev[activeWing];
        const step = 0.7;
        const next = direction === 'left' ? Math.max(-2.8, current - step) : Math.min(2.8, current + step);
        return { ...prev, [activeWing]: next };
      });
    },
    [activeWing]
  );

  // Handle Ladder Climbing: Climb Up / Down
  const handleClimbLadder = useCallback(
    (direction: 'up' | 'down') => {
      playLadderClimbSound();
      setLadderRungs((prev) => {
        const current = prev[activeWing];
        const next = direction === 'up' ? Math.min(6, current + 1) : Math.max(0, current - 1);
        return { ...prev, [activeWing]: next };
      });
    },
    [activeWing]
  );

  // Toggle Ladder Mounting (Enter / Exit First-Person Ladder Climb Mode)
  const handleToggleMountLadder = useCallback(() => {
    playLadderClimbSound();
    setIsMountedOnLadder((prev) => {
      const next = !prev;
      setCameraMode(next ? 'ladder-fp' : 'orbit');
      return next;
    });
  }, []);

  // Jump to specific book on bookshelf
  const handleSelectBook = useCallback(
    (book: LibraryBookItem) => {
      setSelectedBook(book);
      setShowReadingCarrel(true);
      setActiveWing(book.shelfWing);

      // Slide ladder near this book
      const targetOffset = book.offsetFactor * 3.4;
      setLadderOffsets((prev) => ({ ...prev, [book.shelfWing]: targetOffset }));

      // Set ladder climb height according to shelf tier
      const targetRung = book.shelfTier === 1 ? 0 : book.shelfTier === 2 ? 3 : 6;
      setLadderRungs((prev) => ({ ...prev, [book.shelfWing]: targetRung }));

      // Center orbit target if in orbit mode
      if (controlsRef.current && cameraMode === 'orbit') {
        const wing = WING_CONFIGS[book.shelfWing];
        const lx = targetOffset * Math.cos(wing.rotationY);
        const lz = targetOffset * Math.sin(wing.rotationY);
        controlsRef.current.target.set(
          wing.position[0] + lx,
          book.shelfTier === 1 ? 1.4 : book.shelfTier === 2 ? 3.5 : 5.9,
          wing.position[2] + lz
        );
      }
    },
    [cameraMode]
  );

  // Keyboard navigation for ladder and library
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleSlideLadder('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleSlideLadder('right');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        handleClimbLadder('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleClimbLadder('down');
      } else if (e.key === ' ' || e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMountLadder();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        handleToggleLantern();
      } else if (e.key === '1') {
        setActiveWing('north');
      } else if (e.key === '2') {
        setActiveWing('west');
      } else if (e.key === '3') {
        setActiveWing('east');
      } else if (e.key === '4') {
        setActiveWing('south');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSlideLadder, handleClimbLadder, handleToggleMountLadder, handleToggleLantern]);

  // Gregorian audio toggle
  const handleToggleChant = () => {
    const nextState = !isAudioChantActive;
    setIsAudioChantActive(nextState);
    toggleVaticanAtmosphereSound(nextState, 0.22);
    playPortalWarpSound('activate');
  };

  // Text to speech reading of manuscript
  const handleNarrateManuscript = (book: LibraryBookItem) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (isSpeechNarrating) {
      setIsSpeechNarrating(false);
      return;
    }

    const textToSpeak = `${book.title}. Shelfmark: ${book.shelfmark}. Classification: ${book.classification}. ${book.summary}. Original Text Excerpt: ${book.fullExcerpt}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.9;
    utterance.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(
      (v) =>
        v.lang.includes('it-IT') ||
        v.lang.includes('en-GB') ||
        v.name.includes('Daniel') ||
        v.name.includes('Natural')
    );
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsSpeechNarrating(true);
    utterance.onend = () => setIsSpeechNarrating(false);
    utterance.onerror = () => setIsSpeechNarrating(false);

    window.speechSynthesis.speak(utterance);
  };

  // Clean up speech and audio on unmount
  useEffect(() => {
    return () => {
      toggleVaticanAtmosphereSound(false);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="vatican-archive-3d-stage"
      className={`relative w-full h-full min-h-0 max-h-full flex-1 bg-[#f8fafc] overflow-hidden text-stone-900 font-sans select-none ${
        isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : ''
      }`}
    >
      {/* 1. Minimalist Architectural Header */}
      <header className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 p-2 sm:px-4 sm:py-2.5 rounded-2xl bg-stone-950/80 backdrop-blur-xl border border-stone-800/60 shadow-lg text-stone-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-stone-900 border border-stone-700 flex items-center justify-center text-amber-400 font-serif font-bold text-sm">
            ☩
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-serif font-bold text-stone-200 tracking-widest uppercase">
              ARCHIVUM APOSTOLICUM
            </span>
            <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full bg-stone-900 border border-stone-700 text-amber-300">
              {SACRED_ROOMS[currentRoom].name}
            </span>
          </div>
        </div>

        {/* Minimal Tool Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Virtual Lantern Quick Toggle & Options */}
          <div className="relative">
            <button
              onClick={handleToggleLantern}
              id="vr-lantern-toggle-btn"
              className={`p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                isLanternActive
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-xs'
                  : 'bg-stone-900 text-stone-400 border-stone-800 hover:text-stone-200'
              }`}
              title="Lantern Illuminator (Shortcut: L)"
            >
              <Flame className={`w-4 h-4 ${isLanternActive ? 'text-amber-400 animate-pulse' : 'text-stone-400'}`} />
            </button>
          </div>

          {/* Card Catalog / Search Drawer Toggle */}
          <button
            onClick={() => setShowCatalogDrawer(!showCatalogDrawer)}
            className={`p-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
              showCatalogDrawer
                ? 'bg-amber-400 text-stone-950 border-amber-400 shadow-xs font-bold'
                : 'bg-stone-900 text-stone-300 border-stone-800 hover:text-white hover:bg-stone-800'
            }`}
            title="Index Armariorum & Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Gregorian Cathedral Acoustics */}
          <button
            onClick={handleToggleChant}
            id="vatican-chant-sound-btn"
            className={`p-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
              isAudioChantActive
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-xs'
                : 'bg-stone-900 text-stone-400 border-stone-800 hover:text-stone-200'
            }`}
            title="Monastic Cathedral Acoustics"
          >
            {isAudioChantActive ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Standalone 3D VR HTML Export */}
          <button
            onClick={() => setShowStandaloneModal(true)}
            id="btn-standalone-3d-export"
            className="p-2 rounded-xl text-xs font-medium bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 transition-all cursor-pointer"
            title="Standalone 3D Code Exporter"
          >
            <FileCode className="w-4 h-4" />
          </button>

          {/* Ladder Controls Panel Toggle */}
          <button
            onClick={() => setShowLadderControls(!showLadderControls)}
            className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              showLadderControls || isMountedOnLadder
                ? 'bg-amber-400 text-stone-950 border-amber-400 shadow-xs'
                : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title="Toggle Rolling Ladder Controls"
          >
            <Move className="w-4 h-4" />
          </button>

          {/* Fullscreen Mode Toggle */}
          <button
            onClick={handleToggleFullscreen}
            id="vatican-fullscreen-toggle-btn"
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isFullscreen
                ? 'bg-amber-400 text-stone-950 border-amber-400 shadow-xs'
                : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800'
            }`}
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen (F)'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors cursor-pointer"
              title="Return"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* 2. Three.js Interactive 3D Canvas Stage */}
      <Canvas
        shadows
        camera={{ position: [0, 4.5, 12], fov: 52 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.9} color="#ffffff" />

          {/* Grand Vault Hall Architecture with Sacred Rooms, Glowing Floor Markers & Portals */}
          <GrandVaticanHallGeometry onEnterRoom={handleGoToRoom} currentRoom={currentRoom} onWarpWorld={onWarpView} />

          {/* 4 Multi-Tiered Bookshelf Wings with Movable Wooden Rolling Ladders */}
          {(['north', 'west', 'east', 'south'] as BookshelfWing[]).map((wKey) => (
            <GrandWoodenBookshelfWing
              key={wKey}
              wingKey={wKey}
              books={LIBRARY_BOOKS.filter((b) => b.shelfWing === wKey)}
              ladderOffset={ladderOffsets[wKey]}
              ladderRung={ladderRungs[wKey]}
              isLadderActive={isMountedOnLadder && activeWing === wKey}
              selectedBook={selectedBook}
              highlightedBookIds={highlightedBookIds}
              hasActiveSearch={hasActiveSearch}
              onSelectBook={handleSelectBook}
              onToggleLadderMount={() => {
                setActiveWing(wKey);
                handleToggleMountLadder();
              }}
            />
          ))}

          {/* Camera Rig Handling Room Navigation, First-Person Ladder Climbing & Orbiting */}
          <LibraryCameraRig
            currentRoom={currentRoom}
            activeWing={activeWing}
            ladderOffset={ladderOffsets[activeWing]}
            ladderRung={ladderRungs[activeWing]}
            isMountedOnLadder={isMountedOnLadder}
            cameraMode={cameraMode}
            controlsRef={controlsRef}
          />

          {/* Dynamic 3D Virtual Cursor Lantern with Real-Time Bookshelf Illumination */}
          <VirtualCursorLantern
            enabled={isLanternActive}
            intensity={lanternIntensity}
            colorMode={lanternColorMode}
            flicker={lanternFlicker}
          />

          {/* Soft White Marble Dust Motes */}
          <Sparkles count={120} scale={22} size={3} speed={0.3} color="#cbd5e1" opacity={0.6} />

          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            maxPolarAngle={Math.PI / 2 - 0.05}
            minDistance={2}
            maxDistance={28}
            autoRotate={false}
          />
        </Suspense>
      </Canvas>

      {/* 3. Collapsible Floating Wooden Ladder Controller (Bottom Right) */}
      {showLadderControls && (
        <div
          id="wooden-ladder-control-panel"
          className="absolute bottom-24 right-4 z-30 p-3 sm:p-4 rounded-2xl bg-stone-950/90 backdrop-blur-2xl border border-stone-800/80 shadow-2xl text-stone-100 max-w-[280px] animate-fade-in"
        >
          {/* Title */}
          <div className="flex items-center justify-between border-b border-stone-800 pb-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-serif font-bold text-xs text-stone-200">
                Rolling Ladder
              </span>
            </div>
            <span className="text-[10px] font-mono text-amber-300 bg-stone-900 px-2 py-0.5 rounded border border-stone-800">
              {activeWing.toUpperCase()}
            </span>
          </div>

          {/* 4-Way D-Pad Controls for Sliding & Climbing */}
          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            <div />
            {/* Climb Up */}
            <button
              onClick={() => handleClimbLadder('up')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 transition-all active:scale-95 cursor-pointer"
              title="Climb Up (W / Up)"
            >
              <ArrowUp className="w-4 h-4 text-amber-300" />
            </button>
            <div />

            {/* Slide Left */}
            <button
              onClick={() => handleSlideLadder('left')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 transition-all active:scale-95 cursor-pointer"
              title="Slide Left (A / Left)"
            >
              <ArrowLeft className="w-4 h-4 text-amber-300" />
            </button>

            {/* Mount/Dismount Center Action */}
            <button
              onClick={handleToggleMountLadder}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                isMountedOnLadder
                  ? 'bg-amber-400 text-stone-950 font-bold border-amber-400'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700'
              }`}
              title="Mount or Dismount (Space)"
            >
              <Move className="w-4 h-4" />
            </button>

            {/* Slide Right */}
            <button
              onClick={() => handleSlideLadder('right')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 transition-all active:scale-95 cursor-pointer"
              title="Slide Right (D / Right)"
            >
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>

            <div />
            {/* Climb Down */}
            <button
              onClick={() => handleClimbLadder('down')}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 transition-all active:scale-95 cursor-pointer"
              title="Descend (S / Down)"
            >
              <ArrowDown className="w-4 h-4 text-amber-300" />
            </button>
            <div />
          </div>

          {/* Quick Bookshelf Wing Selector */}
          <div className="grid grid-cols-4 gap-1 pt-2 border-t border-stone-800 text-[10px] font-mono">
            {(['north', 'west', 'east', 'south'] as BookshelfWing[]).map((wKey, idx) => (
              <button
                key={wKey}
                onClick={() => {
                  setActiveWing(wKey);
                  playLadderSlideSound();
                }}
                className={`py-1 rounded-lg text-center transition-all cursor-pointer border ${
                  activeWing === wKey
                    ? 'bg-amber-400 text-stone-950 font-bold border-amber-400 shadow-xs'
                    : 'bg-stone-900 text-stone-400 hover:text-white border-stone-800 hover:bg-stone-800'
                }`}
              >
                {idx + 1}:{wKey.charAt(0).toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Scholar's Reading Carrel / Lectern Modal (Left Drawer) */}
      {selectedBook && showReadingCarrel && (
        <aside
          id="library-reading-carrel"
          className="absolute bottom-24 left-4 right-4 sm:right-auto sm:w-[420px] max-h-[64vh] z-30 overflow-y-auto p-4 rounded-2xl bg-stone-950/95 backdrop-blur-2xl border border-stone-800 shadow-2xl text-stone-100 animate-fade-in"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-2.5 mb-2.5">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedBook.accentColor }}
                />
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                  {selectedBook.classification}
                </span>
                <span className="text-[9px] font-mono text-stone-400 bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800">
                  Tier {selectedBook.shelfTier} Shelf
                </span>
              </div>
              <h3 className="font-serif text-base font-bold text-stone-100 mt-1 leading-snug">
                {selectedBook.title}
              </h3>
              <p className="text-[11px] font-serif text-amber-200/80 italic mt-0.5">
                {selectedBook.latinTitle}
              </p>
            </div>

            <button
              onClick={() => setShowReadingCarrel(false)}
              className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Original Text Excerpt Blockquote */}
          <blockquote className="text-xs text-stone-300 font-serif italic mb-3 bg-stone-900/60 p-2.5 rounded-xl border border-stone-800 leading-relaxed">
            {selectedBook.fullExcerpt}
          </blockquote>

          {/* Action Navigation Controls */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-800">
            <button
              onClick={() => handleNarrateManuscript(selectedBook)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isSpeechNarrating
                  ? 'bg-rose-900/40 text-rose-300 border border-rose-700'
                  : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isSpeechNarrating ? 'Stop' : 'Narration'}</span>
            </button>

            {selectedBook.warpDestination && onWarpView && (
              <button
                onClick={() => {
                  playPortalWarpSound('warp');
                  triggerPortalTransition({
                    title: `Traversing to ${selectedBook.title}`,
                    subtitle: selectedBook.classification,
                    color: selectedBook.accentColor
                  });
                  onWarpView(selectedBook.warpDestination, selectedBook.warpLabel);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-md transition-all hover:scale-105 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{selectedBook.warpLabel || 'Open Codex'}</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* 5. Card Catalog Search Drawer (Right Slide-Over) */}
      {showCatalogDrawer && (
        <aside
          id="library-catalog-drawer"
          className="absolute top-16 right-3 w-80 sm:w-96 max-h-[75vh] z-30 p-4 rounded-2xl bg-stone-950/95 backdrop-blur-2xl border border-stone-800 shadow-2xl text-stone-100 flex flex-col gap-3 animate-fade-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-stone-800">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <h3 className="font-serif font-bold text-sm text-stone-100">
                Index Armariorum &amp; Catalog
              </h3>
            </div>
            <button
              onClick={() => setShowCatalogDrawer(false)}
              className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search codices, shelfmarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Search Results List */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[48vh]">
            {filteredBooks.map((book) => {
              const isCurr = selectedBook?.id === book.id;
              return (
                <button
                  key={book.id}
                  onClick={() => {
                    handleSelectBook(book);
                    setShowReadingCarrel(true);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer border ${
                    isCurr
                      ? 'bg-amber-400/20 text-white border-amber-400/60 shadow-xs'
                      : 'bg-stone-900/60 hover:bg-stone-800 border-stone-800 text-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-0.5">
                    <span className={isCurr ? 'text-amber-300' : 'text-stone-400'}>{book.shelfWing.toUpperCase()} • TIER {book.shelfTier}</span>
                    <span className={isCurr ? 'text-amber-300' : 'text-stone-400'}>{book.language.split(' ')[0]}</span>
                  </div>
                  <h4 className={`text-xs font-semibold truncate ${isCurr ? 'text-amber-300' : 'text-stone-200'}`}>{book.title}</h4>
                  <p className="text-[10px] truncate mt-0.5 text-stone-400">{book.shelfmark}</p>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* 6. Sacred Rune Portals to VR / AR Worlds & Minimalist Room Glyph Bar (Bottom Center) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-auto">
        {/* Subtle Room Glyphs Bar */}
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-950/80 backdrop-blur-xl border border-stone-800/70 shadow-lg text-xs">
          {(['center', 'north', 'east', 'south', 'west', 'upper'] as LibraryRoomId[]).map((roomId) => {
            const isAct = currentRoom === roomId;
            const icons: Record<LibraryRoomId, string> = {
              center: '🏛️',
              north: '📜',
              east: '✝️',
              south: '🕊️',
              west: '📖',
              upper: '🎵'
            };
            return (
              <button
                key={roomId}
                onClick={() => handleGoToRoom(roomId)}
                title={SACRED_ROOMS[roomId].name}
                className={`px-2 py-0.5 rounded-full text-xs transition-all cursor-pointer ${
                  isAct
                    ? 'bg-amber-400 text-stone-950 font-bold scale-110 shadow-xs'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`}
              >
                {icons[roomId]}
              </button>
            );
          })}
        </div>

        {/* Sacred Rune Gateways for VR & AR Worlds Navigation */}
        <nav
          aria-label="Ancient Rune Portals to VR and AR Worlds"
          className="flex items-center gap-1.5 sm:gap-2.5 px-3.5 py-1.5 rounded-2xl bg-stone-950/90 backdrop-blur-2xl border border-stone-800/80 shadow-2xl"
        >
          {SACRED_RUNE_GATEWAYS.map((gw) => (
            <button
              key={gw.id}
              onClick={() => {
                playPortalWarpSound('warp');
                triggerPortalTransition({
                  title: `${gw.rune} • ${gw.worldName}`,
                  subtitle: gw.meaning,
                  color: gw.color
                });
                if (onWarpView) onWarpView(gw.viewTarget, gw.worldName);
              }}
              className="group relative flex flex-col items-center justify-center px-2.5 py-1 rounded-xl text-amber-200 hover:text-amber-100 hover:bg-stone-900 transition-all cursor-pointer hover:scale-105 active:scale-95"
              title={`${gw.rune} ${gw.runeName} → ${gw.worldName} (${gw.meaning})`}
            >
              <span className="text-xl sm:text-2xl font-serif text-amber-300 group-hover:text-amber-100 transition-colors drop-shadow-[0_0_10px_rgba(245,158,11,0.6)]">
                {gw.rune}
              </span>
              <span className="text-[9px] font-mono text-stone-400 group-hover:text-amber-300 tracking-wider">
                {gw.worldName}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* 9. Standalone Three.js 3D Library Code Exporter & Preview Modal */}
      {showStandaloneModal && (
        <div
          id="modal-standalone-3d-library"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xl animate-fade-in"
          onClick={() => {
            setShowStandaloneModal(false);
            setShowEmbeddedStandalone(false);
          }}
        >
          <div
            className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-stone-950/95 border border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.25)] overflow-hidden text-stone-100 backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Holographic Glowing Header */}
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-amber-500/20 bg-gradient-to-r from-amber-950/60 via-stone-900/80 to-stone-950/80">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                  <FileCode className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
                    <span>3D Grand Library of Ancient Manuscripts</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 border border-amber-400/40 text-amber-300">
                      Standalone Single-File WebGL
                    </span>
                  </h3>
                  <p className="text-xs text-amber-200/70 font-serif mt-0.5">
                    "Ad Majorem Dei Gloriam" • Zero External Assets • Three.js Architectural Recreation
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowStandaloneModal(false);
                  setShowEmbeddedStandalone(false);
                }}
                className="p-2 rounded-xl text-stone-400 hover:text-amber-200 hover:bg-stone-900 border border-transparent hover:border-amber-500/30 transition-all cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-stone-300">
              {/* Architecture Features Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-stone-900/80 border border-amber-500/20 flex flex-col gap-1 hover:border-amber-500/40 transition-colors">
                  <div className="font-serif font-bold text-amber-300 flex items-center gap-2 text-xs">
                    <span>🏛️</span>
                    <span>Central Rotunda &amp; Oculus Light Beam</span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Towering domed rotunda with gold oculus shaft, volumetric dust motes, marble arcades, and central angelic fountain.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-900/80 border border-amber-500/20 flex flex-col gap-1 hover:border-amber-500/40 transition-colors">
                  <div className="font-serif font-bold text-amber-300 flex items-center gap-2 text-xs">
                    <span>📚</span>
                    <span>4 Outer Cardinal Manuscript Halls</span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Torah &amp; Prophets, Four Gospels, Apostolic Epistles, and Psalms &amp; Wisdom halls with carved bookcases and stained-glass lancets.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-900/80 border border-amber-500/20 flex flex-col gap-1 hover:border-amber-500/40 transition-colors">
                  <div className="font-serif font-bold text-amber-300 flex items-center gap-2 text-xs">
                    <span>🐟</span>
                    <span>Live Swimming Koi Pond &amp; Angelic Harp</span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Animated Koi fish with real-time swimming physics, curving marble bridges, and a central rotating golden harp archangel statue.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-900/80 border border-amber-500/20 flex flex-col gap-1 hover:border-amber-500/40 transition-colors">
                  <div className="font-serif font-bold text-amber-300 flex items-center gap-2 text-xs">
                    <span>☁️</span>
                    <span>Upper Hymn Chamber &amp; Ethereal Chimes</span>
                  </div>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    Drifting volumetric cloud canopy, orbiting golden music notes, cascading water cylinder, and Web Audio harmonic chimes.
                  </p>
                </div>
              </div>

              {/* Embedded Live Preview toggle */}
              {showEmbeddedStandalone ? (
                <div className="w-full h-96 rounded-2xl overflow-hidden border border-amber-500/40 relative shadow-[0_0_30px_rgba(245,158,11,0.2)] bg-black">
                  <iframe
                    src="/ancient-library-3d.html"
                    title="Standalone 3D Library Preview"
                    className="w-full h-full border-0"
                  />
                </div>
              ) : null}

              {/* Code Snippet Box with Holographic Frame */}
              <div className="relative rounded-2xl bg-black/90 border border-amber-500/30 p-4 font-mono text-[11px] text-amber-200/90 shadow-inner">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-amber-500/20 text-stone-400">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400">
                    HTML5 / WebGL / Three.js Single-File Architecture
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    {Math.round(STANDALONE_3D_LIBRARY_HTML_CODE.length / 1024)} KB • 0 External Dependencies
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto font-mono text-[11px] leading-relaxed text-stone-300 pr-2">
                  <pre className="whitespace-pre-wrap">{STANDALONE_3D_LIBRARY_HTML_CODE.slice(0, 750)}
... [Remaining {STANDALONE_3D_LIBRARY_HTML_CODE.split('\n').length - 20} lines of pure standalone Three.js WebGL code] ...</pre>
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 border-t border-amber-500/20 bg-stone-900/90">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowEmbeddedStandalone(!showEmbeddedStandalone)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer hover:border-amber-400"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>{showEmbeddedStandalone ? 'Hide Live Preview' : 'Show Live 3D Preview'}</span>
                </button>
                <a
                  href="/ancient-library-3d.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 text-xs font-semibold border border-amber-500/30 transition-all hover:border-amber-400 shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>Open Fullscreen Tab</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyHtmlCode}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    hasCopiedHtml
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                      : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                  }`}
                >
                  {hasCopiedHtml ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{hasCopiedHtml ? 'HTML Copied to Clipboard!' : 'Copy Standalone HTML'}</span>
                </button>

                <button
                  onClick={handleDownloadHtmlFile}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Download .html</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
