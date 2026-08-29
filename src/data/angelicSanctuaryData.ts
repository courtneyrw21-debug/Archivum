import fragileCodexImg from '../assets/images/fragile_ancient_codex_1787747982547.jpg';
import deadSeaScrollImg from '../assets/images/dead_sea_scroll_fragment_1787747993988.jpg';
import enochianAngelImg from '../assets/images/enochian_angel_vellum_1787748014969.jpg';

export interface AngelicGuide {
  id: string;
  name: string;
  hebrewName: string;
  title: string;
  role: string;
  celestialDomain: string;
  voiceWhisper: string;
  position: [number, number, number];
  waypoint: [number, number, number];
  color: string;
  auraColor: string;
  haloGlow: string;
  symbol: string;
  sacredCodex: string;
  manuscriptsRepresented: string[];
}

export interface AlphabeticalShelfSection {
  id: string;
  letterRange: string;
  title: string;
  subtitle: string;
  manuscriptCount: number;
  featuredCodices: string[];
  position: [number, number, number];
  rotationY: number;
  color: string;
  summary: string;
}

export interface FragileManuscriptFacsimile {
  id: string;
  title: string;
  shelfmark: string;
  letterIndex: string;
  repository: string;
  date: string;
  origin: string;
  language: string;
  scriptType: string;
  material?: string;
  fragilityRating: string;
  highResImage: string;
  description: string;
  originalScriptLines: string[];
  translationLines: string[];
  multispectralAnalysis: {
    naturalLight: string;
    ultravioletFluorescence: string;
    infraredReflectance: string;
    hyperechogenicAcousticMap: string;
  };
  hyperechogenicityMetrics: {
    mineralDensityScore: string;
    goldLeafAdhesion: string;
    ironGallFadingAbsorption: string;
    vellumPoreMicroStructure: string;
  };
}

export const ANGELIC_GUIDES: AngelicGuide[] = [
  {
    id: 'archangel-michael',
    name: 'Archangel Michael',
    hebrewName: 'מִיכָאֵל (Mīḵāʾēl)',
    title: 'Archistrategos • Guardian of the 40,000 Codices',
    role: 'Guardian of Light & Supreme Protector of Fragile Manuscripts',
    celestialDomain: 'Solar Empyrean • Flame of Righteous Wisdom',
    voiceWhisper:
      '“Stand in holy awe, O Seeker of Truth. Across these blackened Greek pillars and Golden Calcutta marble lie forty thousand sacred manuscripts written in indelible spirit. Fix your gaze upon my flame to cross the celestial threshold.”',
    position: [0, 1.2, -16],
    waypoint: [0, 4.5, -12],
    color: '#f59e0b',
    auraColor: '#fbbf24',
    haloGlow: '#fef08a',
    symbol: '⚔️ ☀️',
    sacredCodex: 'The Great Isaiah Scroll & Apocalypse of Abraham',
    manuscriptsRepresented: ['1QIsa-a', 'Apocalypse of Abraham', 'Codex Sinaiticus', 'War Scroll 1QM']
  },
  {
    id: 'archangel-gabriel',
    name: 'Archangel Gabriel',
    hebrewName: 'גַּבְרִיאֵל (Gaḇrīʾēl)',
    title: 'Herald of Divine Revelations & Alexandrian Uncials',
    role: 'Messenger of the Sacred Word & Interpreter of Ancient Prophecy',
    celestialDomain: 'Lunar Waters • Divine Annunciation & Wisdom',
    voiceWhisper:
      '“I am Gabriel, who stands in the presence of the Infinite. The ink on these fragile papyri breathes with the breath of the Aeons. Gaze upon my cyan aura to navigate the Gospels of the Early Church.”',
    position: [-13, 1.2, -7],
    waypoint: [-9.5, 4.5, -7],
    color: '#06b6d4',
    auraColor: '#38bdf8',
    haloGlow: '#bae6fd',
    symbol: '🎺 🕊️',
    sacredCodex: 'Gospel of Mary (Berlin 8502) & Chester Beatty P46',
    manuscriptsRepresented: ['Gospel of Mary', 'Chester Beatty P46', 'Codex Alexandrinus', 'Papyrus 66']
  },
  {
    id: 'archangel-metatron',
    name: 'Archangel Metatron',
    hebrewName: 'מֶטָטְרוֹן (Meṭaṭrōn)',
    title: 'The Divine Scribe & Prince of the Heavenly Presence',
    role: 'Chancellor of the 40,000 Catalogued Manuscripts & Cosmic Matrix',
    celestialDomain: 'Kether Crown • Metatron’s Cube & Sacred Geometry',
    voiceWhisper:
      '“I hold the cosmic stylus that inscribed the celestial merkabah. Forty thousand rolls of parchment are indexed alphabetically from Alpha to Omega. Look into my violet crown to attune to the Enochian corpus.”',
    position: [13, 1.2, -7],
    waypoint: [9.5, 4.5, -7],
    color: '#a855f7',
    auraColor: '#c084fc',
    haloGlow: '#f3e8ff',
    symbol: '✡️ 📜',
    sacredCodex: '3 Enoch (Sefer Hekhalot) & Metatron’s Cube Matrix',
    manuscriptsRepresented: ['3 Enoch Hebrew', 'Metatron Cube Codex', 'Sefer Raziel HaMalakh', 'Nag Hammadi Codex II']
  },
  {
    id: 'archangel-uriel',
    name: 'Archangel Uriel',
    hebrewName: 'אוּרִיאֵל (ʾŪrīʾēl)',
    title: 'Flame of God & Illuminator of the Book of Enoch',
    role: 'Archon of Astronomy, Seasons & the 364 Celestial Gates',
    celestialDomain: 'Elemental Earth & Fiery Nether-Realms of Light',
    voiceWhisper:
      '“I guided the prophet Enoch through the seven heavens and showed him the courses of the stars, the portals of the wind, and the fallen Watchers on Mount Hermon. Fix your gaze to enter the Watchtower.”',
    position: [0, 1.2, 16],
    waypoint: [0, 4.5, 12],
    color: '#10b981',
    auraColor: '#34d399',
    haloGlow: '#d1fae5',
    symbol: '🔥 🌌',
    sacredCodex: '1 Enoch Ethiopic Manuscript 48 & Astronomical Book',
    manuscriptsRepresented: ['1 Enoch Ge’ez', 'Book of Giants 4Q530', 'Astronomical Enoch', 'Genesis Apocryphon']
  },
  {
    id: 'archangel-raphael',
    name: 'Archangel Raphael',
    hebrewName: 'רְפָאֵל (Rəfāʾēl)',
    title: 'Divine Physician & Custodian of the Dead Sea Healing Scrolls',
    role: 'Healer of Wounded Parchments & Balancier of the Soul',
    celestialDomain: 'Air & Sun • Emerald Rays of Restoration',
    voiceWhisper:
      '“Through the sacred balsam and holy oils, the most fragile fragments of Qumran survive the centuries. Let your spirit be renewed by the healing wisdom preserved on ancient leather.”',
    position: [-13, 1.2, 7],
    waypoint: [-9.5, 4.5, 7],
    color: '#14b8a6',
    auraColor: '#2dd4bf',
    haloGlow: '#ccfbf1',
    symbol: '⚕️ 🌿',
    sacredCodex: 'Community Rule 1QS & Copper Scroll 3Q15',
    manuscriptsRepresented: ['Community Rule 1QS', 'Copper Scroll 3Q15', 'Apocryphon of Ezekiel', 'Book of Tobit']
  },
  {
    id: 'archangel-raziel',
    name: 'Archangel Raziel',
    hebrewName: 'רָזִיאֵל (Rāzīʾēl)',
    title: 'Keeper of Secret Wisdom & Angelic Qabalah',
    role: 'Guardian of the 1,500 Mystical Keys Given to Adam',
    celestialDomain: 'Chokmah Wisdom • Rainbow Flash & Starry Veil',
    voiceWhisper:
      '“Every letter carved into the black pillars vibrates with primeval creation. In Sefer Raziel lies the key to the seventy names of God and the angelic hierarchies. Teleport hither to uncover esoteric mystery.”',
    position: [13, 1.2, 7],
    waypoint: [9.5, 4.5, 7],
    color: '#f43f5e',
    auraColor: '#fb7185',
    haloGlow: '#ffe4e6',
    symbol: '🔮 ✨',
    sacredCodex: 'Sefer Raziel HaMalakh & Sefer Yetzirah',
    manuscriptsRepresented: ['Sefer Raziel', 'Sefer Yetzirah', 'Zohar Mantua 1558', 'Bahir Illumination']
  },
  {
    id: 'archangel-sandalphon',
    name: 'Archangel Sandalphon',
    hebrewName: 'סַנְדַלְפוֹן (Sandalp̄ōn)',
    title: 'Master of Heavenly Song & Weaver of Prayer Garlands',
    role: 'Twin of Metatron & Conductor of the Celestial Spheres',
    celestialDomain: 'Malkuth Realm • Acoustic Resonance & Sacred Chants',
    voiceWhisper:
      '“The acoustic waves of prayer rise like golden incenses. As ultrasound echoes reveal the inner marrow of stone, the sacred song unveils the hidden layers of ancient texts.”',
    position: [-6, 1.2, 0],
    waypoint: [-4, 4.5, 0],
    color: '#ec4899',
    auraColor: '#f472b6',
    haloGlow: '#fce7f3',
    symbol: '🎶 👑',
    sacredCodex: 'Dead Sea Psalms Scroll 11QPs-a & Hodayot Hymns',
    manuscriptsRepresented: ['Psalms Scroll 11QPs-a', 'Thanksgiving Hymns 1QH', 'Odes of Solomon', 'Coptic Hymnbook']
  },
  {
    id: 'archangel-jophiel',
    name: 'Archangel Jophiel',
    hebrewName: 'יוֹפִיאֵל (Yōfīʾēl)',
    title: 'Angel of Divine Beauty & Golden Calcutta Inlays',
    role: 'Illuminator of Scribes & Purveyor of Sacred Artistry',
    celestialDomain: 'Tiphereth Harmony • Golden Calcutta Marble & Sunbeams',
    voiceWhisper:
      '“Behold the harmony of Golden Calcutta marble veined with sunlit gold, framed by damaged Greek pillars of antiquity. Truth and Beauty are one in the 40,000 manuscripts of the Archivum.”',
    position: [6, 1.2, 0],
    waypoint: [4, 4.5, 0],
    color: '#eab308',
    auraColor: '#fde047',
    haloGlow: '#fef9c3',
    symbol: '🎨 ☀️',
    sacredCodex: 'Golden Rossano Gospels & Lindisfarne Gospels',
    manuscriptsRepresented: ['Codex Purpureus Rossanensis', 'Lindisfarne Gospels', 'Book of Kells', 'Vienna Dioscurides']
  }
];

export const ALPHABETICAL_SHELVES: AlphabeticalShelfSection[] = [
  {
    id: 'shelf-a-c',
    letterRange: 'A – C',
    title: 'Alexandrian & Apocryphal Collection',
    subtitle: '5,120 Indexed Codices & Papyri',
    manuscriptCount: 5120,
    featuredCodices: ['Codex Alexandrinus (A 02)', 'Apocalypse of Abraham', 'Aphroditopolis Papyri', 'Apocryphon of John'],
    position: [-13.4, 0, -12],
    rotationY: Math.PI / 2,
    color: '#38bdf8',
    summary: 'Preserves the complete Greek Septuagint and New Testament from 5th-century Alexandria alongside early Gnostic revelations.'
  },
  {
    id: 'shelf-d-f',
    letterRange: 'D – F',
    title: 'Dead Sea Scrolls & Damascus Documents',
    subtitle: '4,890 Leather & Papyrus Scrolls',
    manuscriptCount: 4890,
    featuredCodices: ['Dead Sea Community Rule (1QS)', 'Damascus Document (CD)', 'Dialogue of the Savior', 'Florilegium 4Q174'],
    position: [-13.4, 0, -2],
    rotationY: Math.PI / 2,
    color: '#f59e0b',
    summary: 'The sectarian library of the Essene community at Qumran, documenting covenant theology, ritual purity, and eschatology.'
  },
  {
    id: 'shelf-g-i',
    letterRange: 'G – I',
    title: 'Gospels, Gnostic & Isaiah Manuscripts',
    subtitle: '5,640 Sacred Rolls & Tablets',
    manuscriptCount: 5640,
    featuredCodices: ['The Great Isaiah Scroll (1QIsa-a)', 'Gospel of Mary (Berlin 8502)', 'Gospel of Thomas (NHC II)', 'Gospel of Philip'],
    position: [-13.4, 0, 8],
    rotationY: Math.PI / 2,
    color: '#ec4899',
    summary: 'Earliest continuous witnesses to prophetic Hebrew scripture alongside the 2nd-century Coptic Christian secret gospels.'
  },
  {
    id: 'shelf-j-l',
    letterRange: 'J – L',
    title: 'Jubilees, Leviticus & Lucian Uncials',
    subtitle: '4,750 Liturgical Vellum Volumes',
    manuscriptCount: 4750,
    featuredCodices: ['Book of Jubilees (Ge’ez & Qumran)', 'Leviticus Greek Papyrus', 'Codex Claromontanus (D 06)', 'Letter of Aristeas'],
    position: [-13.4, 0, 18],
    rotationY: Math.PI / 2,
    color: '#10b981',
    summary: 'Scribal calendar tracts, sacred festivals, and legal rulings tracing the temple liturgies and priestly lines.'
  },
  {
    id: 'shelf-m-o',
    letterRange: 'M – O',
    title: 'Metatron, Nag Hammadi & Origin Codices',
    subtitle: '5,310 Coptic & Greek Codices',
    manuscriptCount: 5310,
    featuredCodices: ['Metatron 3 Enoch Hebrew', 'On the Origin of the World (NHC II,5)', 'Hypostasis of the Archons', 'Odes of Solomon'],
    position: [13.4, 0, -12],
    rotationY: -Math.PI / 2,
    color: '#a855f7',
    summary: 'Found buried in clay jars near Nag Hammadi in 1945, presenting the cosmic cosmogonies of Sophia, the Demiurge, and the Aeons.'
  },
  {
    id: 'shelf-p-r',
    letterRange: 'P – R',
    title: 'Pauline Papyri, Psalms & Raziel Scrolls',
    subtitle: '4,960 Illuminated Lambskin Rolls',
    manuscriptCount: 4960,
    featuredCodices: ['Papyrus 46 (Chester Beatty II)', 'Psalms Scroll (11QPs-a)', 'Sefer Raziel HaMalakh', 'Prayer of the Apostle Paul'],
    position: [13.4, 0, -2],
    rotationY: -Math.PI / 2,
    color: '#f43f5e',
    summary: 'The earliest extant collection of Saint Paul’s letters, the Messianic psalms of David, and the angelology of Sefer Raziel.'
  },
  {
    id: 'shelf-s-u',
    letterRange: 'S – U',
    title: 'Sinaiticus, Temple & Uriel Star Charts',
    subtitle: '5,080 Majestic Uncial Volumes',
    manuscriptCount: 5080,
    featuredCodices: ['Codex Sinaiticus (א 01)', 'Temple Scroll (11Q19)', 'Thunder Perfect Mind', 'Uriel Astronomical Ge’ez'],
    position: [13.4, 0, 8],
    rotationY: -Math.PI / 2,
    color: '#06b6d4',
    summary: 'Monolithic 4th-century parchment Bible from Mount Sinai and the architectural blueprint for the New Jerusalem Temple.'
  },
  {
    id: 'shelf-v-z',
    letterRange: 'V – Z',
    title: 'Vatican B, Wisdom & Zohar Masterpieces',
    subtitle: '4,250 Golden Calcutta & Vellum Folios',
    manuscriptCount: 4250,
    featuredCodices: ['Codex Vaticanus (B 03)', 'Wisdom of Solomon', 'Zohar (Book of Radiance)', 'Zadokite Fragments'],
    position: [13.4, 0, 18],
    rotationY: -Math.PI / 2,
    color: '#eab308',
    summary: 'The crown jewels of the Vatican Apostolic Library and medieval Qabalistic illuminations detailing the Tree of Life.'
  }
];

export const FRAGILE_MANUSCRIPT_FACSIMILES: FragileManuscriptFacsimile[] = [
  {
    id: 'facsimile-1qisa-a',
    title: 'The Great Isaiah Scroll (1QIsa-a, Column XL)',
    shelfmark: 'Leon Levy Library • Cave 1 Scroll No. 1',
    letterIndex: 'I',
    repository: 'The Israel Museum • Shrine of the Book (Jerusalem)',
    date: 'c. 125 BCE (Hasmonean Era)',
    origin: 'Qumran Cave 1, Dead Sea, Judean Desert',
    language: 'Biblical Hebrew',
    scriptType: 'Hasmonean Formal Scribal Bookhand',
    fragilityRating: 'Class V • Hyper-Fragile Tanned Animal Hide',
    highResImage: deadSeaScrollImg,
    description:
      'Unearthed in 1947 in an unbroken earthenware jar, this 24-foot intact leather scroll is the oldest complete copy of any biblical book. The dark animal hide displays natural fissures, drying seams stitched with linen thread, and pristine black iron-gall ink strokes.',
    originalScriptLines: [
      'נַחֲמוּ נַחֲמוּ עַמִּי יֹאמַר אֱלֹהֵיכֶם׃',
      'דַּבְּרוּ עַל־לֵב יְרוּשָׁלִַם וְקִרְאוּ אֵלֶיהָ כִּי מָלְאָה צְבָאָהּ',
      'כִּי נִרְצָה עֲוֺנָהּ כִּי לָקְחָה מִיַּד יְהוָה כִּפְלַיִם בְּכָל־חַטֹּאתֶיהָ׃',
      'קוֹל קוֹרֵא בַּמִּדְבָּר פַּנּוּ דֶּרֶךְ יְהוָה יַשְּׁרוּ בָּעֲרָבָה מְסִלָּה לֵאלֹהֵינוּ׃'
    ],
    translationLines: [
      '“Comfort, O comfort my people, says your God.',
      'Speak tenderly to Jerusalem, and proclaim to her that her warfare is accomplished,',
      'that her iniquity is pardoned, that she has received double from the Lord’s hand for all her sins.',
      'A voice cries out: In the wilderness prepare the way of the Lord; make straight in the desert a highway for our God.”'
    ],
    multispectralAnalysis: {
      naturalLight: 'Visible 400-700nm wavelength: Deep umber leather tanning with historic surface patina.',
      ultravioletFluorescence: 'UV 365nm: Reveals organic collagen cross-linking and scribal corrections between lines 3 and 4.',
      infraredReflectance: 'IR 940nm: Pierces through oxidized surface grease to render carbon ink strokes at 99.4% contrast.',
      hyperechogenicAcousticMap: 'Acoustic density reflects high mineral density at parchment seam joints (Hyperechogenicity 98.2%).'
    },
    hyperechogenicityMetrics: {
      mineralDensityScore: '98.6% (Ultrasound high backscatter)',
      goldLeafAdhesion: 'N/A (Scribal Carbon Ink on Raw Hide)',
      ironGallFadingAbsorption: '0.12 optical density loss over 2,150 years',
      vellumPoreMicroStructure: 'Tight ovine epidermal follicle matrix'
    }
  },
  {
    id: 'facsimile-enochian-angel',
    title: 'Book of Enoch • The Angelic Chariot (1 Enoch 48:1-7)',
    shelfmark: 'MS Ethiopic 48 • Enochian Celestial Vellum',
    letterIndex: 'E',
    repository: 'Bibliothèque Nationale de France / Archivum Secretum Vaticanum',
    date: 'c. 4th Century CE (Ge’ez Recension)',
    origin: 'Lake Tana Monastic Scriptorium, Ethiopia',
    language: 'Classical Ge’ez (Ethiopic)',
    scriptType: 'Monumental Ethiopic Calligraphic Uncial with Gold Leaf Gilding',
    fragilityRating: 'Class IV • Gilded Lambskin Vellum with Micro-Cracking',
    highResImage: enochianAngelImg,
    description:
      'Preserves Enoch’s vision of the Son of Man, the Watchers, and the archangelic thrones. Features authentic 24-karat gold leaf halo gilding, natural egg tempera vermilion rubrics, and micro-fractured parchment fibers showing extreme ancient craftsmanship.',
    originalScriptLines: [
      'ወበውእቱ፡ መካን፡ ርኢኩ፡ ዘምዕራቅ፡ ዘጽድቅ፡ ዘኢይነጽፍ፡',
      'ወዓውዶ፡ ብዙኃት፡ ዓይናተ፡ ጥበብ፡ ወኵሎሙ፡ ጽሙአን፡ ሰተዩ፡ እምኔሆሙ፡',
      'ወመልኡ፡ ጥበበ፡ ወማኅደሪሆሙ፡ ምስለ፡ ጻድቃን፡ ወቅዱሳን፡ ወኅሩያን፡',
      'ወበውእቱ፡ ሰዓት፡ ተሰምየ፡ ውእቱ፡ ወልደ፡ እጓለ፡ እመሕያው፡ በቅድመ፡ እግዚአ፡ መንፈሳት፡'
    ],
    translationLines: [
      '“And in that place I saw the fountain of righteousness which was inexhaustible;',
      'and around it were many fountains of wisdom; and all the thirsty drank of them,',
      'and were filled with wisdom, and had their dwellings with the righteous and holy and elect.',
      'And at that hour that Son of Man was named in the presence of the Lord of Spirits, and his name before the Head of Days.”'
    ],
    multispectralAnalysis: {
      naturalLight: 'Warm cream lambskin vellum with luminous gold-leaf angel illustration and star constellations.',
      ultravioletFluorescence: 'UV reveals trace gum-arabic binder under gold leaf and cinnabar pigments.',
      infraredReflectance: 'Under-drawing charcoal sketch of the Archangel’s wings visible beneath the gold gilding.',
      hyperechogenicAcousticMap: 'Heavy gold leaf foil generates maximum acoustic echo reflection (Hyperechogenicity 99.8%).'
    },
    hyperechogenicityMetrics: {
      mineralDensityScore: '99.8% (Gold leaf high acoustic reflectance)',
      goldLeafAdhesion: '94.3% intact after 1,600 years',
      ironGallFadingAbsorption: '0.08 optical density loss',
      vellumPoreMicroStructure: 'Specially scraped calfskin vellum (uterine parchment)'
    }
  },
  {
    id: 'facsimile-gnostic-codex',
    title: 'Apocryphon of John & Gospel of Mary (Berlin Codex 8502)',
    shelfmark: 'Codex Berolinensis Gnosticus 8502, Page 12',
    letterIndex: 'M',
    repository: 'Ägyptisches Museum Berlin & Nag Hammadi Collection',
    date: 'c. 350–400 CE',
    origin: 'Akhmim / Upper Egypt',
    language: 'Sahidic Coptic & Koine Greek',
    scriptType: 'Late Antique Egyptian Uncial on Fibrous Papyrus',
    fragilityRating: 'Class V • Extremely Fragile Cyperus Papyrus Layers',
    highResImage: fragileCodexImg,
    description:
      'Discovered in a niche in a Christian burial mound near Akhmim, this papyrus codex details Mary Magdalene’s direct esoteric teachings received from the Risen Christ, discussing the soul’s ascent through the seven planetary powers.',
    originalScriptLines: [
      'ⲡⲉϫⲉ ⲙⲁⲣⲓϩⲁⲙ ϫⲉ ⲡϫⲟⲉⲓⲥ ⲁⲓⲛⲁⲩ ⲉⲣⲟⲕ ⲙⲡⲟⲟⲩ ϩⲛ ⲟⲩⲟⲣⲁⲙⲁ',
      'ⲁϥⲟⲩⲱϣⲃ ⲉϥϫⲱ ⲙⲙⲟⲥ ϫⲉ ⲛⲁⲓⲁⲧⲉ ⲛⲧⲟ ϫⲉ ⲙⲡⲉ ⲡⲟⲩϩⲏⲧ ⲕⲓⲙ',
      'ⲡⲙⲁ ⲅⲁⲣ ⲉⲧⲉⲣⲉ ⲡⲛⲟⲩⲥ ⲙⲙⲟϥ ⲡⲙⲁ ⲉⲧⲙⲙⲁⲩ ⲡⲉ ⲡⲁϩⲟ',
      'ⲁⲓϫⲟⲟⲥ ⲛⲁϥ ϫⲉ ⲡϫⲟⲉⲓⲥ ⲧⲉⲛⲟⲩ ⲡⲉⲧⲛⲁⲩ ⲉⲡϩⲟⲣⲁⲙⲁ ⲉϥⲛⲁⲩ ϩⲛ ⲧⲉⲯⲩⲭⲏ ⲏ ϩⲙ ⲡⲉⲡⲛⲉⲩⲙⲁ'
    ],
    translationLines: [
      '“Mary said: ‘Lord, I saw you today in a vision.’',
      'He answered and said: ‘Blessed are you that you did not waver at the sight of Me.',
      'For where the mind is, there is the treasure.’',
      'I said to Him: ‘Lord, now does he who sees the vision see it through the soul or through the spirit?’”'
    ],
    multispectralAnalysis: {
      naturalLight: 'Dark honey-brown papyrus strips crossed at right angles with visible fiber grain and fractured edges.',
      ultravioletFluorescence: 'UV captures organic soot particles and plant resin seals on page margin.',
      infraredReflectance: 'Separates carbon lampblack ink from the lignin cellular background with absolute clarity.',
      hyperechogenicAcousticMap: 'Ultrasound reflects density differential between vertical and horizontal papyrus layers.'
    },
    hyperechogenicityMetrics: {
      mineralDensityScore: '92.4% (Organic plant fiber resonance)',
      goldLeafAdhesion: 'N/A (Lampblack ink with gum tragacanth binder)',
      ironGallFadingAbsorption: '0.04 degradation (Carbon ink is chemically inert)',
      vellumPoreMicroStructure: 'Layered Cyperus papyrus stem pith vascular bundles'
    }
  }
];
