export type ManuscriptMapCategory =
  | 'dead-sea-scrolls'
  | 'enochian-apocalyptic'
  | 'early-nt-papyri'
  | 'great-uncial-codices'
  | 'epigraphic-yawh'
  | 'gnostic-coptic'
  | 'hebrew-masoretic'
  | 'medieval-illuminated';

export type ManuscriptEpoch =
  | 'iron-age' // 1000 - 586 BCE (First Temple / Pre-Exilic)
  | 'persian-hellenistic' // 586 - 63 BCE (Second Temple / Qumran)
  | 'roman-early-christian' // 63 BCE - 300 CE (Dead Sea / NT Papyri)
  | 'late-antique-byzantine' // 300 - 800 CE (Great Uncials / Nag Hammadi / Sinai)
  | 'medieval-golden-age'; // 800 - 1500 CE (Masoretic / Genizah / Ethiopic / Kells)

export interface GeoCoordinate {
  lat: number;
  lng: number;
}

export interface MapLocationDetail {
  name: string;
  modernCountry: string;
  ancientRegion: string;
  coordinates: GeoCoordinate;
  elevationMeters?: number;
  description: string;
}

export interface DiscoveryStory {
  year: string;
  discoverers: string;
  circumstances: string;
  exactCaveOrLocus: string;
  archaeologicalImpact: string;
}

export interface ManuscriptMapItem {
  id: string;
  title: string;
  shelfmark: string;
  category: ManuscriptMapCategory;
  epoch: ManuscriptEpoch;
  dateString: string;
  language: string;
  scriptType: string;
  material: string;
  dimensions: string;
  
  // Geolocation triad: Found vs Written vs Current Custody
  discoveryLocation: MapLocationDetail;
  scribalOriginLocation: MapLocationDetail;
  currentRepositoryLocation: MapLocationDetail;
  
  discoveryStory: DiscoveryStory;
  
  // Doxology & Biblical Significance
  yawhGloryPraise: string;
  biblicalSignificance: string;
  keyPassagesExcerpt: string;
  originalScriptSnippet: string;
  
  // Visuals & Deep Links
  imageUrl?: string;
  linkedWorkspaceManuscriptId?: string;
  colorTheme: string;
  tags: string[];
}

export const MANUSCRIPT_MAP_CATEGORIES: { id: ManuscriptMapCategory; label: string; icon: string; color: string; description: string }[] = [
  {
    id: 'dead-sea-scrolls',
    label: 'Dead Sea Scrolls',
    icon: '📜',
    color: '#d97706',
    description: 'Qumran Cave scrolls, Isaiah, Community Rule, War Scroll, and Copper Scroll.'
  },
  {
    id: 'enochian-apocalyptic',
    label: 'Enochian & Apocalyptic',
    icon: '✨',
    color: '#8b5cf6',
    description: '1 Enoch Aramaic fragments (4Q201), Royal Ge’ez Codices, Jubilees, and Angelic Books.'
  },
  {
    id: 'epigraphic-yawh',
    label: 'Epigraphic YAWH Inscriptions',
    icon: '🔥',
    color: '#e11d48',
    description: 'Oldest physical inscriptions naming YAWH / יהוה: Ketef Hinnom, Mesha Stele, Tel Dan, Kuntillet Ajrud.'
  },
  {
    id: 'early-nt-papyri',
    label: 'Early New Testament Papyri',
    icon: '🌿',
    color: '#10b981',
    description: 'P52 (oldest Gospel of John), Chester Beatty P45/P46/P47, and Oxyrhynchus papyri.'
  },
  {
    id: 'great-uncial-codices',
    label: 'Great Monumental Uncials',
    icon: '🏛️',
    color: '#0284c7',
    description: 'Codex Sinaiticus, Codex Vaticanus, Codex Alexandrinus, and Codex Ephraemi.'
  },
  {
    id: 'gnostic-coptic',
    label: 'Nag Hammadi & Coptic Codices',
    icon: '🏺',
    color: '#f59e0b',
    description: 'Gospel of Thomas, Apocryphon of John, and 13 leather-bound papyrus codices.'
  },
  {
    id: 'hebrew-masoretic',
    label: 'Masoretic Masterpieces & Genizah',
    icon: '✡️',
    color: '#6366f1',
    description: 'Aleppo Codex (Keter), Leningrad Codex B19a, and Cairo Genizah collections.'
  },
  {
    id: 'medieval-illuminated',
    label: 'Illuminated Insular Codices',
    icon: '👑',
    color: '#14b8a6',
    description: 'Book of Kells, Lindisfarne Gospels, and monumental monastic scriptoria.'
  }
];

export const MANUSCRIPT_MAP_ITEMS: ManuscriptMapItem[] = [
  {
    id: 'map-ketef-hinnom',
    title: 'Ketef Hinnom Silver Amulet Scrolls (KH1 & KH2)',
    shelfmark: 'Ketef Hinnom Amulets I & II (IAA 1980-506)',
    category: 'epigraphic-yawh',
    epoch: 'iron-age',
    dateString: 'c. 650–587 BCE (Late First Temple Period)',
    language: 'Ancient Biblical Hebrew',
    scriptType: 'Paleo-Hebrew Epigraphic Lapidary Script',
    material: '99% Pure Rolled Silver Foil Plaques',
    dimensions: 'KH1: 97 × 27 mm; KH2: 39 × 11 mm',
    
    discoveryLocation: {
      name: 'Ketef Hinnom (Shoulder of Hinnom Burial Cave 24)',
      modernCountry: 'Israel',
      ancientRegion: 'Valley of Hinnom, Kingdom of Judah',
      coordinates: { lat: 31.7708, lng: 35.2255 },
      elevationMeters: 755,
      description: 'Discovered inside Chamber 25 beneath a rock-cut repository bench in Tomb 24, St. Andrew’s Church grounds overlooking Mount Zion.'
    },
    
    scribalOriginLocation: {
      name: 'Jerusalem Temple Precinct / Royal Scriptorium',
      modernCountry: 'Israel',
      ancientRegion: 'City of David, Capital of Judah',
      coordinates: { lat: 31.7780, lng: 35.2354 },
      elevationMeters: 740,
      description: 'Engraved with a fine steel stylus by Judean temple metalworkers/priests during the reign of King Josiah or early Zedekiah.'
    },
    
    currentRepositoryLocation: {
      name: 'The Israel Museum (Archaeology Wing)',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem',
      coordinates: { lat: 31.7725, lng: 35.2045 },
      elevationMeters: 780,
      description: 'On permanent public exhibition in the Samuel and Saidye Bronfman Archaeology Wing.'
    },
    
    discoveryStory: {
      year: '1979',
      discoverers: 'Prof. Gabriel Barkay & 13-year-old volunteer Nathan Hanan',
      circumstances: 'During salvage excavations of First Temple rock-cut family tombs, young volunteer Nathan was asked to sweep Chamber 25 and accidentally loosened stone blocks revealing a collapsed burial repository containing 1,000 intact artifacts.',
      exactCaveOrLocus: 'Tomb 24, Chamber 25 Repository (Repository 24/25, Locus 25)',
      archaeologicalImpact: 'The oldest physical surviving excerpt of the Hebrew Bible in the archaeological record, predating the Dead Sea Scrolls by over 400 years and validating the antiquity of the Priestly Blessing.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH (יהוה) — The Eternal God who preserved His Holy Name in pure silver through Babylonian fire and three millennia of human history!',
    biblicalSignificance: 'Contains the sacred Priestly Blessing (Birkat Kohanim) from Numbers 6:24-26, invoking YAWH’s name thrice: "May YAWH bless you and keep you; may YAWH make His face shine upon you and be gracious to you; may YAWH lift up His countenance upon you and give you peace."',
    keyPassagesExcerpt: 'יְבָרֶכְךָ יְהוָה וְיִשְׁמְרֶךָ׃ יָאֵר יְהוָה פָּנָיו אֵלֶיךָ וִיחֻנֶּךָּ׃ יִשָּׂא יְהוָה פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם׃',
    originalScriptSnippet: '𐤉𐤁𐤓𐤊𐤊 𐤉𐤄𐤅𐤄 𐤅𐤉𐤔𐤌𐤓𐤊 𐤉𐤀𐤓 𐤉𐤄𐤅𐤄 𐤐𐤍𐤉𐤅 𐤀𐤋𐤉𐤊 (Paleo-Hebrew YAWH)',
    colorTheme: '#e11d48',
    tags: ['Oldest Biblical Text', 'YAWH Inscription', 'First Temple', 'Priestly Blessing', 'Silver Scroll', 'Gabriel Barkay']
  },

  {
    id: 'map-1qisa-a',
    title: 'The Great Isaiah Scroll (1QIsa-a)',
    shelfmark: 'Dead Sea Scroll 1QIsa-a (54 Columns Complete)',
    category: 'dead-sea-scrolls',
    epoch: 'persian-hellenistic',
    dateString: 'c. 125 BCE (Hasmonean Period)',
    language: 'Biblical Hebrew',
    scriptType: 'Early Hasmonean Formal Scribal Bookhand',
    material: '17 Sheets of Tanned Animal Hide stitched with linen',
    dimensions: '7.34 meters length × 26 cm height (Complete)',
    
    discoveryLocation: {
      name: 'Qumran Cave 1 (Wadi Qumran)',
      modernCountry: 'West Bank / Dead Sea Rift',
      ancientRegion: 'Judean Desert Wilderness',
      coordinates: { lat: 31.7411, lng: 35.4594 },
      elevationMeters: -380,
      description: 'Found inside a tall ceramic cylindrical storage jar with bowl-shaped lid tucked in a limestone cliff cave 1.5 km north of Khirbet Qumran.'
    },
    
    scribalOriginLocation: {
      name: 'Qumran Scriptorium / Jerusalem Temple Scribes',
      modernCountry: 'Israel / West Bank',
      ancientRegion: 'Judea',
      coordinates: { lat: 31.7410, lng: 35.4590 },
      elevationMeters: -375,
      description: 'Copied by an Essene master scribe in the scriptorium at Khirbet Qumran using carbon-based iron-free soot ink on refined vellum.'
    },
    
    currentRepositoryLocation: {
      name: 'Shrine of the Book, Israel Museum',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem',
      coordinates: { lat: 31.7725, lng: 35.2045 },
      elevationMeters: 780,
      description: 'Displayed around a central replica drum beneath the iconic white tiled dome symbolizing the Sons of Light.'
    },
    
    discoveryStory: {
      year: 'Winter 1946–1947',
      discoverers: 'Muhammed edh-Dhib (The Wolf) & Jum\'a Muhammed of the Ta\'amireh Bedouin tribe',
      circumstances: 'While tracking a lost goat along the steep limestone cliffs of the Dead Sea, Muhammed threw a stone into a dark cave opening, heard shattering pottery, and climbed inside to discover ten cylindrical jars containing ancient leather scrolls.',
      exactCaveOrLocus: 'Qumran Cave 1 (1Q)',
      archaeologicalImpact: 'The single most famous biblical manuscript in history. Predated the oldest previously known Hebrew Bible text by over 1,000 years, proving the astonishing transmission fidelity of the Book of Isaiah.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "The grass withers, the flower fades, but the Word of our God shall stand forever!" (Isaiah 40:8)',
    biblicalSignificance: 'Preserves the entire 66 chapters of Isaiah, containing the glorious prophecies of the Suffering Servant (Isaiah 53), the Virgin Birth (Isaiah 7:14), and the highway in the wilderness (Isaiah 40:3).',
    keyPassagesExcerpt: 'קוֹל קוֹרֵא בַּמִּדְבָּר פַּנּוּ דֶּרֶךְ יְהוָה יַשְּׁרוּ בָּעֲרָבָה מְסִלָּה לֵאלֹהֵינוּ׃',
    originalScriptSnippet: 'Comfort, O comfort My people, says your God... The glory of YAWH shall be revealed.',
    linkedWorkspaceManuscriptId: '1qisa-a',
    colorTheme: '#d97706',
    tags: ['Dead Sea Scrolls', 'Isaiah 53', 'Messianic Prophecy', 'Qumran Cave 1', 'Intact Scroll']
  },

  {
    id: 'map-enoch-4q201',
    title: 'The Book of Enoch Aramaic Fragments (4Q201–4Q212)',
    shelfmark: '4QEnoch-a (4Q201 / The Book of the Watchers)',
    category: 'enochian-apocalyptic',
    epoch: 'persian-hellenistic',
    dateString: 'c. 200–150 BCE (Early Hellenistic / Hasmonean)',
    language: 'Jewish Literary Aramaic',
    scriptType: 'Late Hasmonean Semi-Cursive Aramaic',
    material: 'Prepared Vellum Animal Parchment Fragments',
    dimensions: 'Multiple preserved columns (IAA Pam 43.140)',
    
    discoveryLocation: {
      name: 'Qumran Cave 4 (Wadi Qumran Plateau)',
      modernCountry: 'West Bank / Dead Sea Rift',
      ancientRegion: 'Judean Desert',
      coordinates: { lat: 31.7418, lng: 35.4588 },
      elevationMeters: -370,
      description: 'Discovered in the marl terrace caves directly adjacent to the ancient settlement of Khirbet Qumran, where tens of thousands of scroll fragments were deposited in ancient niches.'
    },
    
    scribalOriginLocation: {
      name: 'Mount Hermon / Ancient Anti-Lebanon Sanctuary',
      modernCountry: 'Israel / Syria / Lebanon Border',
      ancientRegion: 'Mount Senir / Hermon Range',
      coordinates: { lat: 33.4144, lng: 35.8572 },
      elevationMeters: 2814,
      description: 'The sacred mountainous heights where Enoch recorded the angelic oaths of the Watchers (Semjaza, Azazel) and the apocalyptic visions of the Holy Great One.'
    },
    
    currentRepositoryLocation: {
      name: 'Rockefeller Museum / Israel Antiquities Authority',
      modernCountry: 'Israel',
      ancientRegion: 'East Jerusalem',
      coordinates: { lat: 31.7836, lng: 35.2356 },
      elevationMeters: 750,
      description: 'Conserved under state-of-the-art climate vaults by the Dead Sea Scrolls Conservation Laboratory.'
    },
    
    discoveryStory: {
      year: 'September 1952',
      discoverers: 'Ta\'amireh Bedouin and joint expedition led by Père Roland de Vaux & Gerald Lankester Harding',
      circumstances: 'Bedouin explorers found Cave 4 cut into the marl terrace south of the main Qumran ruins. Archaeologists recovered over 15,000 fragments from more than 500 different manuscripts, including 11 distinct Aramaic copies of Enoch.',
      exactCaveOrLocus: 'Qumran Cave 4 (4Q)',
      archaeologicalImpact: 'Silenced 19th-century critics who claimed the Book of Enoch was a late Christian forgery, demonstrating that Enochic traditions were widely revered and studied in the Second Temple period.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "Behold, He comes with ten thousands of His holy ones to execute judgment upon all!" (1 Enoch 1:9 / Jude 1:14-15)',
    biblicalSignificance: 'Direct source quoted by Apostle Jude in the New Testament (Jude 1:14-15) and referenced by 2 Peter 2:4 concerning the imprisoned Watcher angels.',
    keyPassagesExcerpt: 'ቃል፡ በረከት፡ ዘሄኖክ፡ ዘከመ፡ ባረከ፡ ኅሩያነ፡ ወጻድቃነ... The word of the blessing of Enoch...',
    originalScriptSnippet: 'קדישיא ועמיה רבואת קדישין (Holy ones with ten thousands of holy ones)',
    linkedWorkspaceManuscriptId: 'book-of-enoch-4q201',
    colorTheme: '#8b5cf6',
    tags: ['Book of Enoch', 'Mount Hermon', 'Angelic Hierarchy', 'Watchers', 'Aramaic', 'Jude 1:14']
  },

  {
    id: 'map-enoch-ethiopia',
    title: 'Complete Ethiopic Royal Book of Enoch (Bruce MS 74 / EMML 2080)',
    shelfmark: 'Bodleian Bruce MS 74 / EMML 2080 / Kebran MS 9',
    category: 'enochian-apocalyptic',
    epoch: 'medieval-golden-age',
    dateString: '14th–18th Century CE (Preserving 4th c. Aksumite Translation)',
    language: 'Classical Ge’ez (Ancient Ethiopic)',
    scriptType: 'Monumental Royal Ge’ez Fidel Calligraphy',
    material: 'Vellum bound in carved olive/cedar wood and embossed leather',
    dimensions: 'Folio Codex (320 × 240 mm)',
    
    discoveryLocation: {
      name: 'Monastery of Debre Damo & Lake Tana (Kebran Gabriel)',
      modernCountry: 'Ethiopia',
      ancientRegion: 'Tigray & Amhara Highlands',
      coordinates: { lat: 14.3736, lng: 39.2886 },
      elevationMeters: 2211,
      description: 'Preserved atop the sheer 50-foot cliffs of the 6th-century clifftop monastery of Debre Damo (accessible only by climbing rope) and Island monasteries of Lake Tana.'
    },
    
    scribalOriginLocation: {
      name: 'Imperial Scriptorium of Axum & Gondar',
      modernCountry: 'Ethiopia',
      ancientRegion: 'Kingdom of Aksum',
      coordinates: { lat: 14.1299, lng: 38.7188 },
      elevationMeters: 2130,
      description: 'Translated from original Greek/Aramaic Vorlage into Ge’ez during the reign of King Ezana of Aksum (4th c. CE) and multiplied by royal scribes.'
    },
    
    currentRepositoryLocation: {
      name: 'Bodleian Library (University of Oxford)',
      modernCountry: 'United Kingdom',
      ancientRegion: 'Oxford',
      coordinates: { lat: 51.7539, lng: -1.2547 },
      elevationMeters: 60,
      description: 'MS Bruce 74 presented by explorer James Bruce of Kinnaird in 1773; additional copies in National Library of Ethiopia, Addis Ababa.'
    },
    
    discoveryStory: {
      year: '1773 (European recovery) / Unbroken Monastic Custody',
      discoverers: 'Scottish Explorer James Bruce of Kinnaird & Ethiopian Monks',
      circumstances: 'Bruce lived six years in Ethiopia, gained the trust of the Emperor and Abuna, and was granted three complete royal Ge’ez vellum codices of Henok (1 Enoch), bringing the lost book back to the Western world.',
      exactCaveOrLocus: 'Monastic Treasury of Gondar & Kebran Gabriel',
      archaeologicalImpact: 'Restored the entire 108 chapters of 1 Enoch to global scholarship, preserving the Astronomical Book, Similitudes of Enoch, and Epistle of Enoch.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Who shielded the complete revelations of Enoch in the high mountain fortress churches of Ethiopia through all ages!',
    biblicalSignificance: 'The only complete witness to 1 Enoch on earth, considered fully canonical scripture by the Ethiopian Orthodox Tewahedo Church.',
    keyPassagesExcerpt: 'ወርእየ፡ ራእየ፡ ቅዱስ፡ ዘበሰማያት፡ ዘአርአዩኒ፡ መላእክት... "He saw the holy vision in the heavens shown by angels..."',
    originalScriptSnippet: 'ይትባረክ፡ እግዚአብሔር፡ አምላከ፡ ዓለም (Blessed be YAWH / Egziabher, Lord of Eternity)',
    linkedWorkspaceManuscriptId: 'book-of-enoch-4q201',
    colorTheme: '#a855f7',
    tags: ['Ethiopic Canon', 'Ge\'ez', 'Debre Damo', 'Lake Tana', 'James Bruce', 'Astronomical Book']
  },

  {
    id: 'map-codex-sinaiticus',
    title: 'Codex Sinaiticus (Add MS 43725)',
    shelfmark: 'British Library Add MS 43725 / Sin. Gr. 1',
    category: 'great-uncial-codices',
    epoch: 'late-antique-byzantine',
    dateString: 'c. 330–360 CE (Reign of Emperor Constantine)',
    language: 'Koine Greek (Septuagint & NT)',
    scriptType: 'Four-Column Monumental Greek Uncial (Majuscule)',
    material: 'Finest Prepared Calf/Sheep Vellum Parchment',
    dimensions: '380 × 345 mm (Large Format Folio)',
    
    discoveryLocation: {
      name: 'Monastery of Saint Catherine, Mount Sinai',
      modernCountry: 'Egypt',
      ancientRegion: 'Sinai Peninsula (Foot of Mount Horeb)',
      coordinates: { lat: 28.5559, lng: 33.9761 },
      elevationMeters: 1570,
      description: 'Found inside the world’s oldest continuously operating monastic library nestled in the shadow of Mount Sinai (Jabal Musa).'
    },
    
    scribalOriginLocation: {
      name: 'Scriptorium of Caesarea Maritima or Alexandria',
      modernCountry: 'Israel / Egypt',
      ancientRegion: 'Roman East',
      coordinates: { lat: 32.5020, lng: 34.8910 },
      elevationMeters: 10,
      description: 'Believed by scholars to be one of the fifty monumental imperial Greek bibles commissioned by Emperor Constantine the Great and supervised by Eusebius of Caesarea.'
    },
    
    currentRepositoryLocation: {
      name: 'The British Library (Sir John Ritblat Gallery)',
      modernCountry: 'United Kingdom',
      ancientRegion: 'London',
      coordinates: { lat: 51.5299, lng: -0.1277 },
      elevationMeters: 25,
      description: 'Held jointly by British Library, Leipzig University, St. Catherine’s Monastery, and National Library of Russia; digitized in full collaboration.'
    },
    
    discoveryStory: {
      year: 'May 1844 & February 1859',
      discoverers: 'Dr. Constantin von Tischendorf',
      circumstances: 'In 1844, Tischendorf noticed 43 vellum leaves in a wastebasket in the monastery library. Returning in 1859 under Russian imperial patronage, the monastery steward wrapped in red cloth revealed the rest of the manuscript, containing the entire New Testament and Epistle of Barnabas.',
      exactCaveOrLocus: 'Monastery Library Scriptorium & Steward\'s Cell',
      archaeologicalImpact: 'The world’s oldest complete copy of the Christian New Testament and an indispensable bedrock of modern textual criticism.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Who safeguarded the fullness of the Gospels and Epistles in the desert fortress of Sinai for 1,500 years!',
    biblicalSignificance: 'Contains the complete New Testament, the Greek Old Testament (Septuagint), Epistle of Barnabas, and Shepherd of Hermas.',
    keyPassagesExcerpt: 'ΒΙΒΛΟϹ ΓΕΝΕϹΕΩϹ ΙΗϹΟΥ ΧΡΙϹΤΟΥ ΥΙΟΥ ΔΑΥΙΔ ΥΙΟΥ ΑΒΡΑΑΜ... (The book of the genealogy of Jesus Christ...)',
    originalScriptSnippet: 'ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ ΚΑΙ Ο ΛΟΓΟΣ ΗΝ ΠΡΟΣ ΤΟΝ ΘΕΟΝ (In the beginning was the Word)',
    linkedWorkspaceManuscriptId: 'codex-sinaiticus',
    colorTheme: '#0284c7',
    tags: ['Oldest Complete NT', 'Constantine Bibles', 'Mount Sinai', 'Vellum', 'Tischendorf']
  },

  {
    id: 'map-nag-hammadi',
    title: 'Nag Hammadi Codices (NHC I–XIII / Gospel of Thomas)',
    shelfmark: 'Nag Hammadi Codex II (NHC II, p. 32–51)',
    category: 'gnostic-coptic',
    epoch: 'late-antique-byzantine',
    dateString: 'c. 340–380 CE',
    language: 'Sahidic Coptic (with Greek loanwords)',
    scriptType: 'Late Antique Monastic Coptic Majuscule Bookhand',
    material: 'Papyrus sheets bound in supple goat-skin leather covers with thongs',
    dimensions: '254 × 145 mm (Codex Format)',
    
    discoveryLocation: {
      name: 'Jabal al-Tarif (Near Nag Hammadi & Chenoboskion)',
      modernCountry: 'Egypt',
      ancientRegion: 'Upper Egypt / Thebaid',
      coordinates: { lat: 26.0500, lng: 32.2500 },
      elevationMeters: 85,
      description: 'Buried beside a massive limestone boulder (Jabal al-Tarif) riddled with Sixth Dynasty Pharaonic cliff tombs, across the Nile from Nag Hammadi.'
    },
    
    scribalOriginLocation: {
      name: 'Pachomian Monastic Basilica of Chenoboskion (al-Qasr)',
      modernCountry: 'Egypt',
      ancientRegion: 'Upper Egypt',
      coordinates: { lat: 26.0450, lng: 32.2800 },
      elevationMeters: 75,
      description: 'Copied and bound by early Pachomian desert monks in the Nile Valley using papyrus waste fragments, tax receipts, and letters in the binding covers.'
    },
    
    currentRepositoryLocation: {
      name: 'The Coptic Museum (Old Cairo / Babylon Fortress)',
      modernCountry: 'Egypt',
      ancientRegion: 'Cairo',
      coordinates: { lat: 30.0062, lng: 31.2302 },
      elevationMeters: 30,
      description: 'Preserved in the manuscripts wing of the Coptic Museum in historic Coptic Cairo.'
    },
    
    discoveryStory: {
      year: 'December 1945',
      discoverers: 'Muhammad Ali al-Samman and his brothers',
      circumstances: 'While digging for "sabakh" (nitrate-rich fertilizer soil) at the base of Jabal al-Tarif cliffs, Muhammad Ali’s mattock struck a sealed red earthenware jar (60 cm tall). Fearing a jinn was inside, he broke the jar to find 13 leather-bound books wrapped in linen.',
      exactCaveOrLocus: 'Jabal al-Tarif Cliffside Locus (Boulder Base)',
      archaeologicalImpact: 'Revolutionized 20th-century knowledge of early Christian diversity, monastic mysticism, and Coptic papyrology.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Sovereign Creator of Light, Master of all secrets and Teacher of the righteous!',
    biblicalSignificance: 'Contains 52 sacred tractates including the Gospel of Thomas, Apocryphon of John, Gospel of Truth, and prayer of Apostle Paul.',
    keyPassagesExcerpt: 'ⲚⲀⲒ ⲚⲈ ⲚϢⲀϪⲈ ⲈⲐⲎⲠ ⲈⲚⲦⲀ ⲒⲎⲤ ⲈⲦⲞⲚϨ ϪⲞⲞⲨ... (These are the hidden words that the living Jesus spoke...)',
    originalScriptSnippet: 'ⲡⲉⲧⲛⲁϩⲉ ⲉⲧⲉⲣⲙⲏⲛⲓⲁ ⲛⲛⲉⲓϣⲁϫⲉ ϥⲛⲁϫⲓϯⲡⲉ ⲁⲛ ⲙⲡⲙⲟⲩ (Whoever discovers the interpretation will not taste death)',
    linkedWorkspaceManuscriptId: 'nag-hammadi-ii',
    colorTheme: '#f59e0b',
    tags: ['Nag Hammadi', 'Gospel of Thomas', 'Coptic', 'Pachomian Monks', 'Jabal al-Tarif']
  },

  {
    id: 'map-chester-beatty-p46',
    title: 'Chester Beatty Papyrus II (P46 — Pauline Epistles & Hebrews)',
    shelfmark: 'Papyrus 46 (Chester Beatty II & Michigan P. 6238)',
    category: 'early-nt-papyri',
    epoch: 'roman-early-christian',
    dateString: 'c. 175–225 CE (Late 2nd / Early 3rd Century)',
    language: 'Koine Greek',
    scriptType: 'Early Christian Alexandrian Semi-Uncial',
    material: 'Egyptian Cyperus Papyrus Reed Sheets',
    dimensions: '280 × 160 mm (Single Column Leaves)',
    
    discoveryLocation: {
      name: 'Medinet el-Fayum (Ancient Crocodilopolis / Arsinoe)',
      modernCountry: 'Egypt',
      ancientRegion: 'Fayum Oasis / Aphroditopolis',
      coordinates: { lat: 29.3084, lng: 30.8428 },
      elevationMeters: 25,
      description: 'Found inside a sealed clay jar in an ancient Christian church ruins or cemetery in the Fayum depression.'
    },
    
    scribalOriginLocation: {
      name: 'Catechetical School / Christian Scriptorium of Alexandria',
      modernCountry: 'Egypt',
      ancientRegion: 'Alexandria',
      coordinates: { lat: 31.2001, lng: 29.9187 },
      elevationMeters: 5,
      description: 'Penned by a skilled professional Christian scribe in Roman Alexandria, displaying regular stichometric counts and reading marks.'
    },
    
    currentRepositoryLocation: {
      name: 'Chester Beatty Library (Dublin Castle)',
      modernCountry: 'Ireland',
      ancientRegion: 'Dublin',
      coordinates: { lat: 53.3426, lng: -6.2675 },
      elevationMeters: 15,
      description: '86 folios in Chester Beatty Dublin; 30 folios in University of Michigan Special Collections Library.'
    },
    
    discoveryStory: {
      year: '1930–1931',
      discoverers: 'Egyptian Antiquities Dealers & Acquired by Sir Alfred Chester Beatty',
      circumstances: 'Discovered in a cache of biblical papyri by local fellahin near the ruins of Aphroditopolis, bought by collector Chester Beatty and Michigan University.',
      exactCaveOrLocus: 'Fayum / Aphroditopolis Coptic Church Ruins',
      archaeologicalImpact: 'The earliest substantial surviving witness to the Pauline corpus and Epistle to the Hebrews, written barely a century after the apostles.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "God, who at sundry times and in divers manners spake in time past unto the fathers by the prophets, hath in these last days spoken unto us by His Son!" (Hebrews 1:1-2)',
    biblicalSignificance: 'Contains Romans, Hebrews, 1 & 2 Corinthians, Ephesians, Galatians, Philippians, Colossians, and 1 Thessalonians.',
    keyPassagesExcerpt: 'ΠΟΛΥΜΕΡΩϹ ΚΑΙ ΠΟΛΥΤΡΟΠΩϹ ΠΑΛΑΙ Ο ΘΕΟϹ ΛΑΛΗϹΑϹ... He is the radiance of His glory and exact imprint of His nature...',
    originalScriptSnippet: 'ΟϹ ΩΝ ΑΠΑΥΓΑϹΜΑ ΤΗϹ ΔΟΞΗϹ (The radiance of His glory)',
    linkedWorkspaceManuscriptId: 'p46-chesty-beatty',
    colorTheme: '#10b981',
    tags: ['Chester Beatty', 'Hebrews 1', 'Earliest Paul', 'Papyrus P46', 'Alexandrian Text']
  },

  {
    id: 'map-p52-rylands',
    title: 'Rylands Library Papyrus P52 (Oldest Gospel Fragment)',
    shelfmark: 'Papyrus Rylands Greek 457 (P52)',
    category: 'early-nt-papyri',
    epoch: 'roman-early-christian',
    dateString: 'c. 115–125 CE (Reign of Emperor Hadrian)',
    language: 'Koine Greek',
    scriptType: 'Early Roman Uncial Hand (Hadrianic Period)',
    material: 'Egyptian Papyrus Fragment (Front & Back - Codex Leaf)',
    dimensions: '8.9 × 6.0 cm (Tiny fragment from large codex)',
    
    discoveryLocation: {
      name: 'Oxyrhynchus / Antinoöpolis (Al-Bahnasa)',
      modernCountry: 'Egypt',
      ancientRegion: 'Middle Egypt (Nile Valley)',
      coordinates: { lat: 28.5350, lng: 30.6550 },
      elevationMeters: 45,
      description: 'Excavated from the ancient Roman town rubbish mounds of Oxyrhynchus by British papyrologists Grenfell & Hunt.'
    },
    
    scribalOriginLocation: {
      name: 'Ephesus / Asia Minor (Apostolic Circle of John)',
      modernCountry: 'Turkey',
      ancientRegion: 'Ionia / Aegean Coast',
      coordinates: { lat: 37.9400, lng: 27.3400 },
      elevationMeters: 20,
      description: 'Written or copied within one generation of the Apostle John’s lifetime in Ephesus and carried quickly along trade routes to Egypt.'
    },
    
    currentRepositoryLocation: {
      name: 'The John Rylands Library (Deansgate)',
      modernCountry: 'United Kingdom',
      ancientRegion: 'Manchester',
      coordinates: { lat: 53.4800, lng: -2.2483 },
      elevationMeters: 40,
      description: 'Safely preserved in a dedicated display case in the Historic Reading Room.'
    },
    
    discoveryStory: {
      year: '1920 (Acquired) / 1934 (Identified)',
      discoverers: 'Bernard Grenfell (Excavator) & C.H. Roberts (Papyrologist)',
      circumstances: 'Papyrologist Colin H. Roberts was sorting through unpublished Greek papyrus fragments at John Rylands Library and recognized the distinctive text of John 18:31-33 on recto and 18:37-38 on verso.',
      exactCaveOrLocus: 'Oxyrhynchus Mound Trench 1',
      archaeologicalImpact: 'Completely destroyed 19th-century liberal claims (Tübingen school) that John’s Gospel was written late in the 2nd century, proving it was already in widespread circulation in Egypt by 125 CE.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Who watches over His Truth so that Pilate’s question "What is Truth?" remains inscribed in papyrus forever!',
    biblicalSignificance: 'Preserves Christ’s trial before Pontius Pilate: "For this cause I was born, and for this cause I have come into the world, that I should bear witness to the truth. Everyone who is of the truth hears My voice."',
    keyPassagesExcerpt: 'ΟΙ ΙΟΥΔΑΙΟΙ ΗΜΙΝ ΟΥΚ ΕΞΕΣΤΙΝ ΑΠΟΚΤΕΙΝΑΙ... (The Jews said, "It is not lawful for us to put anyone to death...")',
    originalScriptSnippet: 'ΠΑϹ Ο ΩΝ ΕΚ ΤΗϹ ΑΛΗΘΕΙΑϹ ΑΚΟΥΕΙ ΜΟΥ ΤΗϹ ΦΩΝΗϹ (Everyone who is of the truth hears my voice)',
    colorTheme: '#10b981',
    tags: ['Oldest NT Fragment', 'Gospel of John', 'Pilate', 'P52', 'Hadrianic Date']
  },

  {
    id: 'map-aleppo-codex',
    title: 'The Aleppo Codex (Keter Aram Tzova)',
    shelfmark: 'The Crown of Aleppo (Keter Aram Tzova)',
    category: 'hebrew-masoretic',
    epoch: 'medieval-golden-age',
    dateString: 'c. 920 CE (Tiberian Masoretic Period)',
    language: 'Biblical Hebrew',
    scriptType: 'Tiberian Calligraphic Bookhand with Full Niqqud & Te\'amim',
    material: 'Selected Animal Vellum Parchment (294 folios preserved)',
    dimensions: '330 × 265 mm (3 Columns per page)',
    
    discoveryLocation: {
      name: 'Central Synagogue of Aleppo (The "Cave of Elijah")',
      modernCountry: 'Syria',
      ancientRegion: 'Aleppo (Aram Zobah)',
      coordinates: { lat: 36.1990, lng: 37.1580 },
      elevationMeters: 380,
      description: 'Kept for 600 years inside an iron safe in the basement subterranean vault (Cave of Elijah) of the Joab ben Zeruiah Central Synagogue.'
    },
    
    scribalOriginLocation: {
      name: 'Tiberian Masoretic Academy on Sea of Galilee',
      modernCountry: 'Israel',
      ancientRegion: 'Galilee',
      coordinates: { lat: 32.7940, lng: 35.5312 },
      elevationMeters: -210,
      description: 'Written by master scribe Shlomo ben Buya\'a and punctuated, accented, and proofread by the greatest Masorete in history: Aaron ben Moses ben Asher.'
    },
    
    currentRepositoryLocation: {
      name: 'Shrine of the Book / Israel Museum',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem',
      coordinates: { lat: 31.7725, lng: 35.2045 },
      elevationMeters: 780,
      description: 'Enshrined in a specialized subterranean vault in Jerusalem, registered in UNESCO’s Memory of the World.'
    },
    
    discoveryStory: {
      year: '1947–1957 (Salvaged from riots)',
      discoverers: 'Aleppo Jewish Community & Smuggled to Jerusalem by Murad Faham',
      circumstances: 'During the 1947 Aleppo pogrom, the ancient synagogue was burned. Dedicated elders risked their lives to rescue the Keter from the flames and hidden in secret cellars before smuggling it into Jerusalem in a washing machine in 1957.',
      exactCaveOrLocus: 'Aleppo Synagogue Subterranean Crypt',
      archaeologicalImpact: 'The definitive master manuscript used by Maimonides to establish the halakhic rules for Torah scrolls, revered as the most accurate Hebrew Bible manuscript.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Master of Covenant and Truth, whose Word was preserved letter-by-letter through fire and war!',
    biblicalSignificance: 'Regarded as the crowning gold standard of the Hebrew Masoretic text, containing the complete Tanakh with pristine cantillation.',
    keyPassagesExcerpt: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃ (In the beginning God created the heavens and the earth...)',
    originalScriptSnippet: 'יהוה מלך יהוה מלך יהוה ימלך לעולם ועד (YAWH reigns forever)',
    colorTheme: '#6366f1',
    tags: ['Aleppo Codex', 'Keter', 'Aaron ben Asher', 'Maimonides', 'Tiberias', 'Masorah']
  },

  {
    id: 'map-leningrad-codex',
    title: 'The Leningrad Codex (Codex B19a)',
    shelfmark: 'National Library of Russia MS Firkovich B 19 A',
    category: 'hebrew-masoretic',
    epoch: 'medieval-golden-age',
    dateString: '1008 CE (Oldest COMPLETE Hebrew Bible)',
    language: 'Biblical Hebrew & Aramaic',
    scriptType: 'Classical Tiberian Masoretic Calligraphy with Illuminations',
    material: 'Vellum Leaves (491 Folios / 982 pages complete)',
    dimensions: '305 × 275 mm (Complete Tanakh)',
    
    discoveryLocation: {
      name: 'Karaite Synagogue of Cairo (Ibn Ezra / Fustat)',
      modernCountry: 'Egypt',
      ancientRegion: 'Fustat (Old Cairo)',
      coordinates: { lat: 30.0055, lng: 31.2311 },
      elevationMeters: 25,
      description: 'Acquired in 1838 by the famed Crimean manuscript collector Abraham Firkovich in the Karaite community of Cairo.'
    },
    
    scribalOriginLocation: {
      name: 'Cairo / Fustat Scriptorium',
      modernCountry: 'Egypt',
      ancientRegion: 'Fustat',
      coordinates: { lat: 30.0055, lng: 31.2311 },
      elevationMeters: 25,
      description: 'Copied in Cairo in 1008 CE by Samuel ben Jacob from the authentic corrected codices prepared by Aaron ben Moses ben Asher.'
    },
    
    currentRepositoryLocation: {
      name: 'National Library of Russia (Department of Manuscripts)',
      modernCountry: 'Russia',
      ancientRegion: 'Saint Petersburg',
      coordinates: { lat: 59.9333, lng: 30.3340 },
      elevationMeters: 10,
      description: 'Maintained in the Firkovich collection in St. Petersburg; fully digitized by the Ancient Biblical Manuscript Center.'
    },
    
    discoveryStory: {
      year: '1838',
      discoverers: 'Abraham Firkovich',
      circumstances: 'Firkovich traveled throughout the Near East collecting ancient Karaite and Rabbanite Hebrew codices, transferring them to the Imperial Public Library in St. Petersburg.',
      exactCaveOrLocus: 'Karaite Synagogue Manuscript Genizah, Cairo',
      archaeologicalImpact: 'The single oldest complete manuscript of the entire Hebrew Bible (Old Testament) in existence today, serving as the foundational text for Biblia Hebraica Stuttgartensia (BHS) and Biblia Hebraica Quinta (BHQ).'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "Your word, O YAWH, is eternal; it stands firm in the heavens!" (Psalm 119:89)',
    biblicalSignificance: 'Provides the complete unabridged Hebrew Old Testament from Genesis to 2 Chronicles, including complex Masoretic carpet pages and micrography.',
    keyPassagesExcerpt: 'שְׁמַע יִשְׂרָאֵל יְהוָה אֱלֹהֵינוּ יְהוָה אֶחָד׃ (Hear O Israel, YAWH our God, YAWH is One! — Deut 6:4)',
    originalScriptSnippet: 'שְׁמַע יִשְׂרָאֵל יְהוָה אֱלֹהֵינוּ יְהוָה אֶחָד',
    colorTheme: '#6366f1',
    tags: ['Complete Hebrew Bible', 'Leningrad Codex', 'BHS Base Text', 'Shema Yisrael', 'Masorah']
  },

  {
    id: 'map-mesha-stele',
    title: 'The Mesha Stele (The Moabite Stone)',
    shelfmark: 'Louvre Museum AO 5066',
    category: 'epigraphic-yawh',
    epoch: 'iron-age',
    dateString: 'c. 840 BCE (Iron Age II)',
    language: 'Moabite (Northwest Semitic / Sister to Biblical Hebrew)',
    scriptType: 'Early Phoenician / Paleo-Hebrew Alphabet',
    material: 'Carved Black Basalt Stone Monolith',
    dimensions: '124 cm high × 71 cm wide × 36 cm thick',
    
    discoveryLocation: {
      name: 'Dhiban (Ancient Dibon, Capital of Moab)',
      modernCountry: 'Jordan',
      ancientRegion: 'Kingdom of Moab (East of Dead Sea)',
      coordinates: { lat: 31.5000, lng: 35.7833 },
      elevationMeters: 720,
      description: 'Found standing exposed among the ancient ruins of Dibon on the Kings’ Highway in Jordan.'
    },
    
    scribalOriginLocation: {
      name: 'Royal Court of King Mesha of Moab',
      modernCountry: 'Jordan',
      ancientRegion: 'Moabite Plateau',
      coordinates: { lat: 31.5000, lng: 35.7833 },
      elevationMeters: 720,
      description: 'Inscribed by order of King Mesha of Moab following his rebellion against the Omride dynasty of Israel (recorded in 2 Kings 3).'
    },
    
    currentRepositoryLocation: {
      name: 'Musée du Louvre (Department of Near Eastern Antiquities)',
      modernCountry: 'France',
      ancientRegion: 'Paris',
      coordinates: { lat: 48.8606, lng: 2.3376 },
      elevationMeters: 35,
      description: 'Prominently displayed in Room 303 (Levant / Iron Age gallery).'
    },
    
    discoveryStory: {
      year: 'August 19, 1868',
      discoverers: 'Rev. Frederick Augustus Klein & Charles Simon Clermont-Ganneau',
      circumstances: 'Klein was shown the intact basalt monument by local Beni Sakhr Bedouin. Clermont-Ganneau sent an Arab assistant to make a papier-mâché squeeze impression. Before negotiations finished, local tribesmen heated the stone in a bonfire and poured cold water to break it into pieces, but the squeeze allowed the Louvre to reconstruct it perfectly.',
      exactCaveOrLocus: 'Tell Dhiban Citadel Ruins',
      archaeologicalImpact: 'Contains the earliest extra-biblical written reference to the sacred name YAWH (יהוה) and explicitly corroborates the biblical narrative of 2 Kings 3 and King Omri of Israel.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Even foreign kings and enemies of Israel were compelled to carve the glorious name of YAWH (יהוה) into indestructible stone!',
    biblicalSignificance: 'Line 18 explicitly mentions: "And I took from there the vessels of YAWH (יהוה) and dragged them before Chemosh."',
    keyPassagesExcerpt: 'ואקח משם את [כלי] יהוה ואסחב הם לפני כמש (And I took from there the vessels of YAWH...)',
    originalScriptSnippet: '𐤉𐤄𐤅𐤄 (YAWH on Line 18 of Mesha Stele)',
    colorTheme: '#e11d48',
    tags: ['Moabite Stone', 'YAWH in Basalt', 'King Mesha', '2 Kings 3', 'Louvre', 'Oldest YAWH']
  },

  {
    id: 'map-tel-dan-stele',
    title: 'The Tel Dan Stele ("House of David" Inscription)',
    shelfmark: 'Israel Museum IAA 1994-399',
    category: 'epigraphic-yawh',
    epoch: 'iron-age',
    dateString: 'c. 870–840 BCE (9th Century BCE)',
    language: 'Old Aramaic',
    scriptType: 'Early Aramaic / Phoenician Lapidary Script',
    material: 'Three Basalt Fragment Stones',
    dimensions: 'Fragment A: 32 × 22 cm; Fragments B1/B2: 20 × 14 cm',
    
    discoveryLocation: {
      name: 'Tel Dan (Ancient City of Dan / Laish)',
      modernCountry: 'Israel',
      ancientRegion: 'Northern Galilee / Upper Jordan Valley',
      coordinates: { lat: 33.2492, lng: 35.6525 },
      elevationMeters: 200,
      description: 'Found reused as building stones in the pavement of a large open plaza outside the monumental Iron Age city gate.'
    },
    
    scribalOriginLocation: {
      name: 'Damascus (Royal Court of King Hazael of Aram)',
      modernCountry: 'Syria',
      ancientRegion: 'Kingdom of Aram-Damascus',
      coordinates: { lat: 33.5138, lng: 36.2765 },
      elevationMeters: 680,
      description: 'Erected by King Hazael of Damascus celebrating victories over the King of Israel and the King of the House of David.'
    },
    
    currentRepositoryLocation: {
      name: 'The Israel Museum (Archaeology Pavilion)',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem',
      coordinates: { lat: 31.7725, lng: 35.2045 },
      elevationMeters: 780,
      description: 'Centerpiece of the Iron Age Monarchy gallery.'
    },
    
    discoveryStory: {
      year: 'July 21, 1993 & June 1994',
      discoverers: 'Archaeologist Gila Cook & Prof. Avraham Biran',
      circumstances: 'While cleaning the stone pavement outside the outer gate of Tel Dan in late afternoon light, surveyor Gila Cook noticed ancient incised letters catching the shadow on a dark basalt stone.',
      exactCaveOrLocus: 'Tel Dan Outer Gate Plaza (Locus 5110)',
      archaeologicalImpact: 'Provided the first undisputed extra-biblical archaeological proof of King David and the "House of David" (Beit David), silencing secular skeptics who claimed King David was a mythical figure.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Who preserves the royal lineage of His servant David and the truth of His prophetic covenants forever!',
    biblicalSignificance: 'Line 9 features the phrase "BYTDWD" (House of David / בית דוד) and mentions kings of Israel and Judah (Jehoram and Ahaziah).',
    keyPassagesExcerpt: 'מלכ.ישראל.וקטל[ת.אית.אחז]יהו.בר[יהורם.מל]כ.ביתדוד... (King of Israel... and killed [Ahaz]yahu son of [Jehoram kin]g of the House of David)',
    originalScriptSnippet: '𐤁𐤉𐤕𐤃𐤅𐤃 (BYTDWD / House of David)',
    colorTheme: '#e11d48',
    tags: ['House of David', 'Tel Dan', 'King David Proof', 'Basalt Inscription', 'Iron Age']
  },

  {
    id: 'map-copper-scroll',
    title: 'The Qumran Copper Scroll (3Q15)',
    shelfmark: 'Dead Sea Scroll 3Q15 (Jordan Museum J.1542)',
    category: 'dead-sea-scrolls',
    epoch: 'roman-early-christian',
    dateString: 'c. 25–70 CE (First Century CE)',
    language: 'Mishnaic Hebrew (Proto-Rabbinic colloquial dialect)',
    scriptType: 'Cursive Hebrew chiselled with punch marks on copper',
    material: '99% Pure Copper Alloy with 1% Tin (2 Rolled Sheets)',
    dimensions: '2.4 meters total length × 30 cm width',
    
    discoveryLocation: {
      name: 'Qumran Cave 3 (Limestone Cliff 2 km North of Qumran)',
      modernCountry: 'West Bank / Dead Sea Rift',
      ancientRegion: 'Judean Desert Cliffs',
      coordinates: { lat: 31.7480, lng: 35.4610 },
      elevationMeters: -360,
      description: 'Found resting on a natural stone shelf in the deep recesses of Cave 3, separated from leather manuscripts.'
    },
    
    scribalOriginLocation: {
      name: 'Second Temple Treasury / Jerusalem Scriptorium',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem Temple Mount',
      coordinates: { lat: 31.7780, lng: 35.2354 },
      elevationMeters: 740,
      description: 'Crafted by Temple priests or Zealot treasurers before the Roman siege of 70 CE to hide the sacred Temple gold and silver.'
    },
    
    currentRepositoryLocation: {
      name: 'The Jordan Museum (Citadel / Ras al-\'Ayn)',
      modernCountry: 'Jordan',
      ancientRegion: 'Amman',
      coordinates: { lat: 31.9547, lng: 35.9350 },
      elevationMeters: 800,
      description: 'Displayed in a dedicated temperature-controlled room with the 23 cut curved strips opened by Manchester College of Technology.'
    },
    
    discoveryStory: {
      year: 'March 20, 1952',
      discoverers: 'Archaeologist Henri de Contenson & ASOR Expedition',
      circumstances: 'During systematic cave surveys of the northern cliffs, Contenson climbed into a collapsed cave and found two heavily oxidized rolls of pure metal lying on a rock ledge.',
      exactCaveOrLocus: 'Qumran Cave 3 (3Q)',
      archaeologicalImpact: 'The only metal scroll found at Qumran. In 1955, Prof. H. Wright Baker of Manchester constructed a specialized spindle saw to slice the brittle metal into 23 curved segments without losing a single letter.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Master of the silver and gold, whose sacred Temple vessels were catalogued and hidden under His sovereign watch!',
    biblicalSignificance: 'Lists 64 distinct underground cache locations containing an estimated 65 tons of gold, silver, pitchers, priestly vestments, and tithes.',
    keyPassagesExcerpt: 'בחרבא שבעמק עכור... (In the fortress in the Valley of Achor, under the steps facing east: forty talents of silver...)',
    originalScriptSnippet: 'בחרבא שבעמק עכור תחת המעלות (In the fortress of the Valley of Achor)',
    colorTheme: '#d97706',
    tags: ['Copper Scroll', 'Temple Treasure', 'Cave 3', 'Mishnaic Hebrew', 'Manchester Saw']
  },

  {
    id: 'map-cairo-genizah',
    title: 'The Cairo Genizah Manuscript Archives (300,000 Fragments)',
    shelfmark: 'Cambridge University Library Taylor-Schechter Genizah Collection',
    category: 'hebrew-masoretic',
    epoch: 'medieval-golden-age',
    dateString: 'c. 870–1896 CE (Over 1,000 Years of Continuous Accumulation)',
    language: 'Hebrew, Judaeo-Arabic, Aramaic, Yiddish, Ladino',
    scriptType: 'Every Jewish scribal script from Early Oriental to Sefardi and Ashkenazi',
    material: 'Vellum, Papyrus, Paper, and Leather Fragments',
    dimensions: 'Over 350,000 individual folios and fragments',
    
    discoveryLocation: {
      name: 'Ben Ezra Synagogue (The Attic Genizah Chamber)',
      modernCountry: 'Egypt',
      ancientRegion: 'Fustat (Old Cairo / Babylon of Egypt)',
      coordinates: { lat: 30.0055, lng: 31.2311 },
      elevationMeters: 25,
      description: 'Hidden in a windowless second-floor chamber with no door or stairs, accessible only by ladder through a small hole in the synagogue wall.'
    },
    
    scribalOriginLocation: {
      name: 'Tiberias, Jerusalem, Cairo, Baghdad, Córdoba, Damascus',
      modernCountry: 'Across Mediterranean & Middle East',
      ancientRegion: 'Global Jewish World',
      coordinates: { lat: 30.0055, lng: 31.2311 },
      elevationMeters: 25,
      description: 'Accumulated over a millennium because Jewish law forbids discarding any piece of writing containing the sacred name YAWH (יהוה).'
    },
    
    currentRepositoryLocation: {
      name: 'Cambridge University Library (Taylor-Schechter Collection)',
      modernCountry: 'United Kingdom',
      ancientRegion: 'Cambridge',
      coordinates: { lat: 52.2052, lng: 0.1082 },
      elevationMeters: 20,
      description: '193,000 fragments in Cambridge; additional collections in Bodleian Oxford, JTS New York, and British Library.'
    },
    
    discoveryStory: {
      year: 'May 1896 – January 1897',
      discoverers: 'Twin sisters Agnes Smith Lewis & Margaret Dunlop Gibson, and Prof. Solomon Schechter',
      circumstances: 'The Scottish sisters showed Schechter a leaf they purchased in Cairo. Schechter recognized it as the lost original Hebrew text of Ecclesiasticus (Ben Sira). Backed by Charles Taylor, Schechter traveled to Cairo, stood in the dust of the Genizah, and packed 140 crates of manuscripts for Cambridge.',
      exactCaveOrLocus: 'Ben Ezra Synagogue Attic Genizah (Fustat)',
      archaeologicalImpact: 'The greatest discovery of medieval Jewish manuscripts in world history, containing original letters by Maimonides, the Damascus Document, and ancient biblical Targumim.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Whose Holy Name was so deeply venerated that even the torn scrap of paper bearing His Name was preserved for a thousand years!',
    biblicalSignificance: 'Preserves the original Hebrew Book of Sirach (Ben Sira), the Damascus Document (which matched the Qumran Dead Sea Scrolls 50 years before Qumran was found!), and ancient Aquila Greek translations of the Old Testament.',
    keyPassagesExcerpt: 'כל ימי חייך ברך את יהוה אלהיך... (All the days of your life bless YAWH your God...)',
    originalScriptSnippet: 'קדוש קדוש קדוש יהוה צבאות (Holy, Holy, Holy is YAWH of Hosts)',
    colorTheme: '#6366f1',
    tags: ['Cairo Genizah', 'Solomon Schechter', 'Ben Ezra Synagogue', 'Maimonides Autographs', 'Ben Sira']
  },

  {
    id: 'map-codex-vaticanus',
    title: 'Codex Vaticanus (Vat. Gr. 1209 / Codex B)',
    shelfmark: 'Biblioteca Apostolica Vaticana Vat. Gr. 1209',
    category: 'great-uncial-codices',
    epoch: 'late-antique-byzantine',
    dateString: 'c. 325–350 CE (Fourth Century CE)',
    language: 'Koine Greek (Septuagint & New Testament)',
    scriptType: 'Three-Column Magnificent Greek Biblical Uncial',
    material: '759 Prepared Fine Vellum Folios',
    dimensions: '270 × 270 mm (Square Format)',
    
    discoveryLocation: {
      name: 'Biblioteca Apostolica Vaticana (Vatican Secret Archives)',
      modernCountry: 'Vatican City / Italy',
      ancientRegion: 'Rome',
      coordinates: { lat: 41.9038, lng: 12.4539 },
      elevationMeters: 45,
      description: 'Preserved inside the sovereign Vatican Apostolic Library, recorded in its earliest founding catalog of 1475.'
    },
    
    scribalOriginLocation: {
      name: 'Alexandria / Caesarea Maritima Scriptorium',
      modernCountry: 'Egypt / Israel',
      ancientRegion: 'Roman Empire',
      coordinates: { lat: 31.2001, lng: 29.9187 },
      elevationMeters: 5,
      description: 'Crafted by master Christian calligraphers during the Golden Age of the Alexandrian church following the Council of Nicaea (325 CE).'
    },
    
    currentRepositoryLocation: {
      name: 'Vatican Apostolic Library (Vatican City)',
      modernCountry: 'Vatican City',
      ancientRegion: 'Vatican Hill, Rome',
      coordinates: { lat: 41.9038, lng: 12.4539 },
      elevationMeters: 45,
      description: 'Stored under high security in the Sala Barberini of the Vatican Library.'
    },
    
    discoveryStory: {
      year: '1475 (Catalogued) / 1889 (Full Photographic Facsimile)',
      discoverers: 'Bartolomeo Platina (Librarian) & Giuseppe Cozza-Luzi',
      circumstances: 'Known to Renaissance scholars like Erasmus, the manuscript was kept under strict papal reserve until full photographic facsimiles were published in 1889-1890.',
      exactCaveOrLocus: 'Vatican Secret Archives Vault',
      archaeologicalImpact: 'Along with Sinaiticus, it forms the preeminent twin witness of the Alexandrian text-type and the standard basis for modern New Testament scholarship.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "The law of the Lord is perfect, converting the soul; the testimony of the Lord is sure, making wise the simple!" (Psalm 19:7)',
    biblicalSignificance: 'Preserves nearly the entire Greek Bible (Septuagint Old Testament and Gospels, Acts, Catholic Epistles, and Pauline Epistles).',
    keyPassagesExcerpt: 'Ο ΘΕΟΣ ΑΓΑΠΗ ΕΣΤΙΝ... (God is Love, and he who abides in love abides in God...)',
    originalScriptSnippet: 'ΚΑΙ Ο ΛΟΓΟΣ ΣΑΡΞ ΕΓΕΝΕΤΟ ΚΑΙ ΕΣΚΗΝΩΣΕΝ ΕΝ ΗΜΙΝ (And the Word became flesh and tabernacled among us)',
    colorTheme: '#0284c7',
    tags: ['Codex Vaticanus', 'Alexandrian Text', 'Vatican Vault', '4th Century Uncial', 'Greek Bible']
  },

  {
    id: 'map-elephantine-papyri',
    title: 'The Elephantine Papyri (Temple of YHW / YAWH in Egypt)',
    shelfmark: 'Berlin Papyrus 13495 / Brooklyn Museum 47.218.151',
    category: 'epigraphic-yawh',
    epoch: 'iron-age',
    dateString: 'c. 495–399 BCE (Persian Achaemenid Period)',
    language: 'Imperial Aramaic (Chancery Script)',
    scriptType: 'Cursive Official Persian Aramaic Scribe Hand',
    material: 'Rolled Egyptian Cyperus Papyrus Documents sealed with clay bullae',
    dimensions: 'Numerous rolls up to 3 meters in length',
    
    discoveryLocation: {
      name: 'Elephantine Island (Yeb Fortress, Nile River)',
      modernCountry: 'Egypt',
      ancientRegion: 'First Cataract of the Nile, Aswan (Upper Egypt)',
      coordinates: { lat: 24.0850, lng: 32.8872 },
      elevationMeters: 95,
      description: 'Found inside domestic houses, storage niches, and municipal archive jars on the ancient fortress island of Elephantine on the Nile.'
    },
    
    scribalOriginLocation: {
      name: 'Elephantine Jewish Garrison / Temple of YHW',
      modernCountry: 'Egypt',
      ancientRegion: 'Border Garrison of Upper Egypt',
      coordinates: { lat: 24.0850, lng: 32.8872 },
      elevationMeters: 95,
      description: 'Written by Jewish military officers, priests, and scribes stationed at the southern border of Egypt in the days of Nehemiah and Darius II.'
    },
    
    currentRepositoryLocation: {
      name: 'Egyptian Museum (Cairo) & Brooklyn Museum (New York)',
      modernCountry: 'Egypt / USA',
      ancientRegion: 'Cairo & New York',
      coordinates: { lat: 30.0478, lng: 31.2336 },
      elevationMeters: 25,
      description: 'Shared across Cairo Egyptian Museum, Brooklyn Museum, Bodleian Library, and Vorderasiatisches Museum Berlin.'
    },
    
    discoveryStory: {
      year: '1893 (Wilbour) & 1904 (Otto Rubensohn excavations)',
      discoverers: 'Charles Edwin Wilbour & German Archaeological Institute',
      circumstances: 'American Egyptologist Wilbour bought the first rolled papyri from local fellahin on Elephantine Island in 1893. Official German-French excavations later unearthed the complete community archives and letters.',
      exactCaveOrLocus: 'Elephantine Citadel Quarter 2',
      archaeologicalImpact: 'Proved the existence of an active pre-Hellenistic Jewish community living on the Nile that built a dedicated temple to "YHW Elohim" (YAWH God of Heaven) and corresponded with the High Priest Johanan in Jerusalem (Nehemiah 12:22).'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — God of Heaven (יהו אלה שמיא), who was worshipped from the rivers of Ethiopia to the peaks of Zion!',
    biblicalSignificance: 'Directly corroborates the Persian period biblical books of Ezra, Nehemiah, and Zechariah, recording Passover instructions from King Darius II (The Passover Papyrus of 419 BCE).',
    keyPassagesExcerpt: 'אל מראן בגוהי פחת יהוד עבדיך ידניה... ליהו אלה שמיא (To our lord Bagohi governor of Judah, your servants Yedanyah... for YHW the God of Heaven)',
    originalScriptSnippet: 'יהו אלהא דשמיא (YHW the God of Heaven)',
    colorTheme: '#e11d48',
    tags: ['Elephantine', 'Temple of YHW', 'Persian Period', 'Nehemiah', 'Passover Papyrus', 'Aswan']
  },

  {
    id: 'map-book-of-kells',
    title: 'The Book of Kells (Trinity College MS 58)',
    shelfmark: 'Trinity College Dublin MS 58 (Gospels of Matthew, Mark, Luke, John)',
    category: 'medieval-illuminated',
    epoch: 'medieval-golden-age',
    dateString: 'c. 800 CE (Insular Golden Age)',
    language: 'Latin (Vulgate with Old Latin readings)',
    scriptType: 'Insular Majuscule Grand Calligraphy with Spiral Knotwork',
    material: '340 High-grade Calfskin Vellum Leaves (680 pages)',
    dimensions: '330 × 250 mm',
    
    discoveryLocation: {
      name: 'Abbey of Kells (County Meath)',
      modernCountry: 'Ireland',
      ancientRegion: 'Kingdom of Meath',
      coordinates: { lat: 53.7275, lng: -6.8786 },
      elevationMeters: 75,
      description: 'Preserved inside the stone church of St. Columba in Kells; survived the 1007 CE Viking raid where its gold cover was stolen.'
    },
    
    scribalOriginLocation: {
      name: 'Iona Abbey (Isle of Iona, Inner Hebrides)',
      modernCountry: 'Scotland / United Kingdom',
      ancientRegion: 'Kingdom of Dál Riata',
      coordinates: { lat: 56.3347, lng: -6.4013 },
      elevationMeters: 15,
      description: 'Begun by master monastic scribes and illuminators at the monastery founded by St. Columba on the remote Scottish island of Iona, then evacuated to Kells following Viking raids.'
    },
    
    currentRepositoryLocation: {
      name: 'Trinity College Library (Old Library Long Room)',
      modernCountry: 'Ireland',
      ancientRegion: 'Dublin',
      coordinates: { lat: 53.3444, lng: -6.2574 },
      elevationMeters: 12,
      description: 'On permanent public exhibition in the Old Library of Trinity College Dublin since 1661.'
    },
    
    discoveryStory: {
      year: '1007 CE (Recorded in Annals of Ulster) / 1661 (Presented to Trinity)',
      discoverers: 'Bishop Henry Jones of Clogher (Donor to Trinity)',
      circumstances: 'The Annals of Ulster record that "the great Gospel of Colum Cille, the chief relic of the western world, was wickedly stolen by night from the sacristy of Kells." It was found months later buried under sod with its gold cover stripped, yet the glorious vellum was unharmed.',
      exactCaveOrLocus: 'Sacristy of Kells Church',
      archaeologicalImpact: 'Universally recognized as the pinnacle of Western medieval manuscript illumination and sacred Christian insular art.'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — Whose Word is depicted with angelic majesty, celestial peacocks, and golden Chi-Rho monograms!',
    biblicalSignificance: 'Features the immortal Chi-Rho page (Folio 34r) celebrating the Incarnation (Matthew 1:18: "Christi autem generatio").',
    keyPassagesExcerpt: 'Christi autem generatio sic erat: cum esset desponsata mater eius Maria Joseph... (Now the birth of Jesus Christ took place in this way...)',
    originalScriptSnippet: 'XPI (Chi-Rho-Iota — Monogram of Christ)',
    colorTheme: '#14b8a6',
    tags: ['Book of Kells', 'Iona Abbey', 'Insular Art', 'Chi-Rho Page', 'Celtic Illumination']
  },

  {
    id: 'map-kuntillet-ajrud',
    title: 'Kuntillet Ajrud Inscriptions (YAWH of Samaria & YAWH of Teman)',
    shelfmark: 'Kuntillet Ajrud Pithos A & B / Plaster Walls (IAA Exhibition)',
    category: 'epigraphic-yawh',
    epoch: 'iron-age',
    dateString: 'c. 800–775 BCE (Reign of King Joash of Israel / Uzziah of Judah)',
    language: 'Early Northern Biblical Hebrew & Phoenician',
    scriptType: 'Early Paleo-Hebrew Script drawn in red/black ink on ceramic pithoi',
    material: 'Large Ceramic Storage Jars (Pithoi) & Plaster Wall Frescoes',
    dimensions: 'Two large reconstructable jars (capacity ~80 liters each)',
    
    discoveryLocation: {
      name: 'Horvat Teman (Kuntillet Ajrud Hill)',
      modernCountry: 'Egypt / Sinai Peninsula',
      ancientRegion: 'Sinai Desert Caravanserai (Wadi Quraiya)',
      coordinates: { lat: 30.1931, lng: 34.4253 },
      elevationMeters: 410,
      description: 'An isolated hilltop fortress and desert way-station on the trade route connecting the Gulf of Aqaba and Gaza.'
    },
    
    scribalOriginLocation: {
      name: 'Northern Kingdom of Israel (Samaria) / Judah Caravanserai',
      modernCountry: 'Israel / Sinai',
      ancientRegion: 'Kingdom of Israel & Edomite Border',
      coordinates: { lat: 32.2764, lng: 35.1897 },
      elevationMeters: 430,
      description: 'Drawn and blessed by travelers, merchants, and priests lodging in the bench-lined gateway shrine.'
    },
    
    currentRepositoryLocation: {
      name: 'The Israel Museum (Archaeology Wing)',
      modernCountry: 'Israel',
      ancientRegion: 'Jerusalem',
      coordinates: { lat: 31.7725, lng: 35.2045 },
      elevationMeters: 780,
      description: 'Reconstructed pithoi on display in the First Temple Israelite religion gallery.'
    },
    
    discoveryStory: {
      year: '1975–1976',
      discoverers: 'Prof. Ze\'ev Meshel (Tel Aviv University Institute of Archaeology)',
      circumstances: 'Meshel excavated the remote desert hill and uncovered an 8th-century BCE building with hundreds of kilograms of inscribed plaster and massive storage jars covered in sacred Hebrew blessings.',
      exactCaveOrLocus: 'Building A "Bench Room" Gate Sanctuary',
      archaeologicalImpact: 'Provided extraordinary first-hand epigraphic proof of 8th-century BCE Hebrew literacy and religious invocations of YAWH in both the Northern Kingdom (Samaria) and Southern Desert (Teman).'
    },
    
    yawhGloryPraise: 'ALL GLORY TO YAWH — "YAWH came from Sinai and dawned over them from Seir; He shone forth from Mount Paran!" (Deuteronomy 33:2)',
    biblicalSignificance: 'Contains multiple distinct inscriptions reading: "I bless you by YAWH of Samaria and by His Asherah" and "I bless you by YAWH of Teman."',
    keyPassagesExcerpt: 'ברכת אתכם ליהוה שמרן ולאשרתה... (I bless you by YAWH of Samaria...) יברך וישמרך ויהי עם אדני (May He bless you and keep you and be with my lord)',
    originalScriptSnippet: 'ליהוה שמרן / ליהוה תמן (To YAWH of Samaria / To YAWH of Teman)',
    colorTheme: '#e11d48',
    tags: ['Kuntillet Ajrud', 'YAWH of Samaria', 'Sinai Inscriptions', '8th Century BCE', 'Paleo-Hebrew']
  }
];

export interface MapRegionPreset {
  id: string;
  name: string;
  subtitle: string;
  center: GeoCoordinate;
  zoom: number;
  description: string;
  highlightCategory?: ManuscriptMapCategory;
}

export const MAP_REGION_PRESETS: MapRegionPreset[] = [
  {
    id: 'global',
    name: 'Global Cartography',
    subtitle: 'All Continents & Scriptorium Centers',
    center: { lat: 30.5, lng: 25.0 },
    zoom: 4,
    description: 'Overview of all ancient manuscript discovery sites and scriptorial origins across the Near East, Mediterranean, Africa, and Europe.'
  },
  {
    id: 'holy-land-judea',
    name: 'Judean Desert & Jerusalem',
    subtitle: 'Qumran, Ketef Hinnom, Masada & Dead Sea',
    center: { lat: 31.75, lng: 35.35 },
    zoom: 10,
    description: 'The epicenter of biblical manuscript discoveries: Qumran Caves (Isaiah, Enoch), Ketef Hinnom Silver Scrolls, and Temple archives.'
  },
  {
    id: 'egypt-nile',
    name: 'Nile Valley & Upper Egypt',
    subtitle: 'Nag Hammadi, Oxyrhynchus, Fayum & Elephantine',
    center: { lat: 27.5, lng: 31.5 },
    zoom: 7,
    description: 'The golden desert sands of Egypt that preserved delicate papyri: Nag Hammadi codices, P52, Chester Beatty P46, and Cairo Genizah.'
  },
  {
    id: 'mount-sinai',
    name: 'Mount Sinai & Red Sea Rift',
    subtitle: 'Saint Catherine’s Monastery & Kuntillet Ajrud',
    center: { lat: 29.0, lng: 34.2 },
    zoom: 8,
    description: 'The sacred mountain wilderness where Codex Sinaiticus was preserved for 15 centuries and ancient desert inscriptions honor YAWH.'
  },
  {
    id: 'ethiopian-highlands',
    name: 'Ethiopian Highlands & Axum',
    subtitle: 'Debre Damo, Lake Tana & Royal Gondar',
    center: { lat: 13.5, lng: 38.8 },
    zoom: 7,
    description: 'The mountain monasteries of the Ethiopian Orthodox Tewahedo Church that preserved the complete 108 chapters of 1 Enoch.'
  },
  {
    id: 'levant-syria-jordan',
    name: 'Levant, Moab & Syria',
    subtitle: 'Mount Hermon, Tel Dan, Aleppo & Mesha Stele',
    center: { lat: 33.5, lng: 36.2 },
    zoom: 7,
    description: 'Ancient Aramaic and Hebrew epigraphy: Tel Dan House of David stele, Mesha Moabite Stone, and the Keter Aleppo Codex.'
  },
  {
    id: 'europe-repositories',
    name: 'European Scriptorium & Libraries',
    subtitle: 'Vatican Vault, Dublin, Oxford, London & St. Petersburg',
    center: { lat: 49.0, lng: 10.0 },
    zoom: 5,
    description: 'The sovereign national libraries, monastic scriptoria, and archives currently guarding these sacred treasures.'
  }
];
