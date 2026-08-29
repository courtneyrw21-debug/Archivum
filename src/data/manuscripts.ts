import { Manuscript, VoiceOption } from '../types';
import enochAngelicVisionImg from '../assets/images/enoch_angelic_vision_1787852472062.jpg';
import isaiahDesertHighwayImg from '../assets/images/isaiah_desert_highway_1787852491172.jpg';
import hebrewsDivineRadianceImg from '../assets/images/hebrews_divine_radiance_1787852511158.jpg';
import thomasLivingLightImg from '../assets/images/thomas_living_light_1787852530272.jpg';
import sinaiticusSacredScrollImg from '../assets/images/sinaiticus_sacred_scroll_1787852546697.jpg';
import enochianAngelVellumImg from '../assets/images/enochian_angel_vellum_1787748014969.jpg';
import deadSeaScrollFragImg from '../assets/images/dead_sea_scroll_fragment_1787747993988.jpg';

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'user-my-voice',
    name: '✨ My Voice (Personal & Microphone Studio)',
    gender: 'Custom',
    type: 'Personal',
    languageCode: 'en-US',
    description: 'Your personalized voice profile with custom pitch, timbre, and recorded microphone readings.'
  },
  {
    id: 'en-US-Wavenet-D',
    name: 'en-US-Wavenet-D (Male Academic)',
    gender: 'Male',
    type: 'WaveNet',
    languageCode: 'en-US',
    description: 'Deep, clear resonance ideal for historical narrations and archival transcripts.'
  },
  {
    id: 'en-US-Journey-F',
    name: 'en-US-Journey-F (Female Narrative)',
    gender: 'Female',
    type: 'Journey',
    languageCode: 'en-US',
    description: 'Naturalistic conversational cadence optimized for multimodal audio playback.'
  },
  {
    id: 'en-US-Neural2-A',
    name: 'en-US-Neural2-A (Male Analytical)',
    gender: 'Male',
    type: 'Neural2',
    languageCode: 'en-US',
    description: 'Crisp articulation suited for paleographical line-by-line reading.'
  },
  {
    id: 'en-US-Studio-O',
    name: 'en-US-Studio-O (Female Studio HD)',
    gender: 'Female',
    type: 'Studio',
    languageCode: 'en-US',
    description: 'High-fidelity lossless studio voice for visually impaired accessibility.'
  }
];

export const MANUSCRIPTS: Manuscript[] = [
  {
    id: '1qisa-a',
    shelfmark: '1QIsa-a (Col. XL)',
    title: 'The Great Isaiah Scroll (Col. 40:1-8)',
    repository: 'Leon Levy Digital Library',
    repositoryUrl: 'https://www.deadseascrolls.org.il/about-the-project/the-digital-library',
    date: 'c. 125 BCE',
    origin: 'Qumran Cave 1, Judean Desert',
    language: 'Biblical Hebrew',
    scriptType: 'Hasmonean Formal Scribal Bookhand',
    ocrAccuracy: 96.4,
    description: 'Discovered in 1947 in Qumran Cave 1, this intact 24-foot leather scroll preserves almost the entire Book of Isaiah, predating the Masoretic text by over a millennium.',
    originalText: [
      'נַחֲמוּ נַחֲמוּ עַמִּי יֹאמַר אֱלֹהֵיכֶם׃',
      'דַּבְּרוּ עַל־לֵב יְרוּשָׁלִַם וְקִרְאוּ אֵלֶיהָ כִּי מָלְאָה צְבָאָהּ',
      'כִּי נִרְצָה עֲוֺנָהּ כִּי לָקְחָה מִיַּד יְהוָה כִּפְלַיִם בְּכָל־חַטֹּאתֶיהָ׃',
      'קוֹל קוֹרֵא בַּמִּדְבָּר פַּנּוּ דֶּרֶךְ יְהוָה יַשְּׁרוּ בָּעֲרָבָה מְסִלָּה לֵאלֹהֵינוּ׃',
      'כָּל־גֶּיא יִנָּשֵׂא וְכָל־הַר וְגִבְעָה יִשְׁפָּלוּ וְהָיָה הֶעָקֹב לְמִישׁוֹר וְהָרְכָסִים לְבִקְעָה׃',
      'וְנִגְלָה כְּבוֹד יְהוָה וְרָאוּ כָל־בָּשָׂר יַחְדָּו כִּי פִּי יְהוָה דִּבֵּר׃'
    ],
    englishTranslation: [
      'Comfort, O comfort My people, says your God.',
      'Speak tenderly to Jerusalem, and proclaim to her that her hard service has ended,',
      'that her iniquity is pardoned, that she has received double from the Lord’s hand for all her sins.',
      'A voice cries out: "In the wilderness clear the way of the Lord; make straight in the desert a highway for our God."',
      'Every valley shall be lifted up, and every mountain and hill made low; the rough ground shall become level, and the rugged places a plain.',
      'And the glory of the Lord shall be revealed, and all flesh shall see it together, for the mouth of the Lord has spoken.'
    ],
    audioNarration: 'Primary manuscript 1QIsa-a, Column 40, verse 1 through 6. The scribe employed late second-century BCE Hasmonean formal bookhand on prepared animal parchment. Text transcription begins: "Comfort, O comfort my people, says your God. Speak tenderly to Jerusalem, and cry to her that her warfare is accomplished..."',
    spectralImage: 'parchment-hebrew',
    dimensions: '734 cm × 26 cm (Complete scroll)',
    material: 'Tanned animal hide parchment (17 sheets sewed with linen thread)',
    curatorNotes: 'Multispectral imaging by IAA reveals iron-gall ink absorption patterns and carbon-based sub-layers beneath surface wear.',
    bibCitation: 'Israel Antiquities Authority (IAA). Dead Sea Scrolls 1QIsa-a. Leon Levy Digital Library Ref. 15483-22.',
    illuminations: [
      {
        id: 'illum-isaiah-1',
        manuscriptId: '1qisa-a',
        lineIndex: 3,
        title: 'Highway in the Wilderness & Valley of Glory',
        translatedExcerpt: 'A voice cries out: "In the wilderness clear the way of the Lord; make straight in the desert a highway for our God. Every valley shall be lifted up..."',
        imageUrl: isaiahDesertHighwayImg,
        artStyle: 'Illuminated Gold-Leaf Medieval Vellum & Judean Desert Twilight',
        artCaption: 'Luminous highway slicing across deep canyon ravines with celestial twilight illumination, gold-leaf stars, and majestic mountain peaks bowing in reverence.',
        iconographyTheme: 'Prophetic Wilderness & Divine Revelation',
        promptUsed: 'A majestic oil painting in classical illuminated manuscript style depicting Isaiah 40: A luminous desert highway cutting through deep canyon valleys, with rolling mountains bending and golden celestial light illuminating the wilderness under a twilight sky with gold leaf stars.'
      },
      {
        id: 'illum-isaiah-2',
        manuscriptId: '1qisa-a',
        lineIndex: 0,
        title: 'Qumran Cave Discovery & Consolation Scroll',
        translatedExcerpt: 'Comfort, O comfort My people, says your God. Speak tenderly to Jerusalem...',
        imageUrl: deadSeaScrollFragImg,
        artStyle: 'Dead Sea Scrolls Paleographical Archetype',
        artCaption: 'Ancient tanned animal hide scroll fragment displaying Hasmonean Hebrew calligraphic bookhand under museum archival lighting.',
        iconographyTheme: 'Archeological Witness & Covenantal Comfort'
      }
    ]
  },
  {
    id: 'p46-chesty-beatty',
    shelfmark: 'Papyrus 46 (P46, Folio 21r)',
    title: 'Chester Beatty II / Michigan P. 6238 (Hebrews 1:1-4)',
    repository: 'CSNTM Digital Collection',
    repositoryUrl: 'https://www.csntm.org/',
    date: 'c. 175–225 CE',
    origin: 'Fayum / Aphroditopolis, Egypt',
    language: 'Koine Greek',
    scriptType: 'Early Christian Alexandrian Uncial',
    ocrAccuracy: 94.2,
    description: 'One of the earliest extant Greek New Testament manuscripts containing the major Pauline epistles, digitized in high-resolution multi-angle photography by the CSNTM.',
    originalText: [
      'ΠΟΛΥΜΕΡΩϹ ΚΑΙ ΠΟΛΥΤΡΟΠΩϹ ΠΑΛΑΙ Ο ΘΕΟϹ ΛΑΛΗϹΑϹ',
      'ΤΟΙϹ ΠΑΤΡΑϹΙΝ ΕΝ ΤΟΙϹ ΠΡΟΦΗΤΑΙϹ ΕΠ ΕϹΧΑΤΟΥ ΤΩΝ',
      'ΗΜΕΡΩΝ ΤΟΥΤΩΝ ΕΛΑΛΗϹΕΝ ΗΜΙΝ ΕΝ ΥΙΩ ΟΝ ΕΘΗΚΕ',
      'ΚΛΗΡΟΝΟΜΟΝ ΠΑΝΤΩΝ ΔΙ ΟΥ ΚΑΙ ΕΠΟΙΗϹΕΝ ΤΟΥϹ ΑΙΩΝΑϹ',
      'ΟϹ ΩΝ ΑΠΑΥΓΑϹΜΑ ΤΗϹ ΔΟΞΗϹ ΚΑΙ ΧΑΡΑΚΤΗΡ ΤΗϹ ΥΠΟϹΤΑϹΕΩϹ'
    ],
    englishTranslation: [
      'In many and various ways God spoke of old to our fathers by the prophets,',
      'but in these last days He has spoken to us by His Son, whom He appointed',
      'the heir of all things, through whom also He created the worlds.',
      'He is the radiance of His glory and the exact imprint of His nature,',
      'upholding the universe by the word of His power.'
    ],
    audioNarration: 'CSNTM Digital Collection Papyrus 46, Folio 21 recto. Features early continuous script without word spacing (scriptio continua) with nomina sacra abbreviations for God, Father, and Son. Reading: "In many portions and many manners of old, God having spoken to the fathers in the prophets..."',
    spectralImage: 'papyrus-greek',
    dimensions: '28 cm × 16 cm (Single leaf)',
    material: 'Egyptian Cyperus papyrus reed fibres (crossed horizontal & vertical layers)',
    curatorNotes: 'Ultra-violet reflectance confirms no underlying palimpsest layer; distinctive horizontal papyrus striations clearly visible.',
    bibCitation: 'Center for the Study of New Testament Manuscripts (CSNTM). P46, Chester Beatty Papyrus II. Digital Archive 1931-2024.',
    illuminations: [
      {
        id: 'illum-hebrews-1',
        manuscriptId: 'p46-chesty-beatty',
        lineIndex: 3,
        title: 'Radiance of Glory & Cosmic Creation',
        translatedExcerpt: 'He is the radiance of His glory and the exact imprint of His nature, upholding the universe by the word of His power.',
        imageUrl: hebrewsDivineRadianceImg,
        artStyle: 'Alexandrian Early Christian Iconography & Cosmic Gold Gilding',
        artCaption: 'Celestial concentric orbs of creation glowing with radiant divine emanations, surrounded by ancient prophetic scrolls and lapis lazuli constellations.',
        iconographyTheme: 'Cosmic Christology & Unceasing Sustenance',
        promptUsed: 'Illuminated ancient codex miniature painting representing Hebrews 1: The radiant glory of creation, cosmic celestial spheres, divine light emanating across stars and ancient prophetic scrolls, Byzantine and Alexandrian early Christian iconographic art style with deep ultramarine and gold leaf gilding.'
      }
    ]
  },
  {
    id: 'nag-hammadi-ii',
    shelfmark: 'Nag Hammadi Codex II (NHC II, p. 32)',
    title: 'Gospel of Thomas & Apocryphon of John',
    repository: 'Claremont Colleges Digital Library',
    repositoryUrl: 'https://ccdl.claremont.edu/',
    date: 'c. 340–380 CE',
    origin: 'Nag Hammadi (Upper Egypt, Jabal al-Tarif)',
    language: 'Sahidic Coptic (with Greek loanwords)',
    scriptType: 'Late Antique Monastic Coptic Majuscule',
    ocrAccuracy: 91.8,
    description: 'Preserved in leather-bound papyrus codices discovered in 1945, catalogued and digitized in part through the Institute for Antiquity and Christianity at Claremont.',
    originalText: [
      'ⲚⲀⲒ ⲚⲈ ⲚϢⲀϪⲈ ⲈⲐⲎⲠ ⲈⲚⲦⲀ ⲒⲎⲤ ⲈⲦⲞⲚϨ ϪⲞⲞⲨ',
      'ⲀⲨⲰ ⲀϤⲤϨⲀⲒⲤⲞⲨ ⲚϬⲒ ⲆⲒⲆⲨⲘⲞⲤ ⲒⲞⲨⲆⲀⲤ ⲐⲰⲘⲀⲤ',
      'ⲀⲨⲰ ⲠⲈϪⲀϤ ϪⲈ ⲠⲈⲦⲚⲀϨⲈ ⲈⲦⲈⲢⲘⲎⲚⲒⲀ ⲚⲚⲈⲒϢⲀϪⲈ',
      'ϤⲚⲀϪⲒϮⲠⲈ ⲀⲚ ⲘⲠⲘⲞⲨ.'
    ],
    englishTranslation: [
      'These are the hidden words that the living Jesus spoke,',
      'and Didymos Judas Thomas wrote them down.',
      'And he said, "Whoever discovers the interpretation of these sayings',
      'will not taste death."'
    ],
    audioNarration: 'Claremont Colleges Digital Library, Nag Hammadi Codex II, page 32. Sahidic Coptic dialect text written with reed calamus. Transcription: "These are the secret sayings which the living Jesus spoke and Didymos Judas Thomas wrote down..."',
    spectralImage: 'papyrus-coptic',
    dimensions: '25.4 cm × 14.5 cm',
    material: 'Papyrus codex sheets bound with goat-skin leather cover',
    curatorNotes: 'Photographed during the UNESCO/Claremont International Committee for the Nag Hammadi Codices expeditions (James M. Robinson archive).',
    bibCitation: 'Claremont Colleges Digital Library (CCDL). Nag Hammadi Archive. Institute for Antiquity and Christianity.',
    illuminations: [
      {
        id: 'illum-thomas-1',
        manuscriptId: 'nag-hammadi-ii',
        lineIndex: 0,
        title: 'Hidden Words & Monastic Papyrus Vision',
        translatedExcerpt: 'These are the hidden words that the living Jesus spoke... Whoever discovers the interpretation of these sayings will not taste death.',
        imageUrl: thomasLivingLightImg,
        artStyle: 'Coptic Monastic Desert Fresco & Egyptian Terracotta Ochre',
        artCaption: 'Desert monks gathering around radiant golden papyrus scrolls under star-filled Egyptian night skies, illuminated by sacred spiritual discernment.',
        iconographyTheme: 'Hidden Wisdom & Eternal Life',
        promptUsed: 'Early Christian Coptic illuminated manuscript painting representing the Gospel of Thomas: Desert monks and mystic scholars in Upper Egypt studying glowing papyrus codices under desert starlight with radiant golden mystical light illuminating ancient papyrus pages, rich Egyptian ochre and terracotta and gold tones.'
      }
    ]
  },
  {
    id: 'codex-sinaiticus',
    shelfmark: 'Codex Sinaiticus (Add MS 43725, f. 250r)',
    title: 'Codex Sinaiticus (Matthew 1 / Greek Uncial)',
    repository: 'Wikipedia Biblical Manuscript Portal',
    repositoryUrl: 'https://en.wikipedia.org/wiki/Biblical_manuscript',
    date: 'c. 330–360 CE',
    origin: 'Monastery of St. Catherine, Mount Sinai',
    language: 'Koine Greek (Septuagint & NT)',
    scriptType: '4-Column Monumental Greek Uncial',
    ocrAccuracy: 98.1,
    description: 'One of the four great uncial codices containing the oldest complete copy of the Christian New Testament, preserved on fine vellum.',
    originalText: [
      'ΒΙΒΛΟϹ ΓΕΝΕϹΕΩϹ ΙΗϹΟΥ ΧΡΙϹΤΟΥ ΥΙΟΥ ΔΑΥΙΔ ΥΙΟΥ ΑΒΡΑΑΜ',
      'ΑΒΡΑΑΜ ΕΓΕΝΝΗϹΕΝ ΤΟΝ ΙϹΑΑΚ ΙϹΑΑΚ ΔΕ ΕΓΕΝΝΗϹΕΝ ΤΟΝ ΙΑΚΩΒ',
      'ΙΑΚΩΒ ΔΕ ΕΓΕΝΝΗϹΕΝ ΤΟΝ ΙΟΥΔΑΝ ΚΑΙ ΤΟΥϹ ΑΔΕΛΦΟΥϹ ΑΥΤΟΥ',
      'ΙΟΥΔΑϹ ΔΕ ΕΓΕΝΝΗϹΕΝ ΤΟΝ ΦΑΡΕϹ ΚΑΙ ΤΟΝ ΖΑΡΑ ΕΚ ΤΗϹ ΘΑΜΑΡ'
    ],
    englishTranslation: [
      'The book of the genealogy of Jesus Christ, the son of David, the son of Abraham.',
      'Abraham was the father of Isaac, and Isaac the father of Jacob,',
      'and Jacob the father of Judah and his brothers,',
      'and Judah the father of Perez and Zerah by Tamar.'
    ],
    audioNarration: 'Codex Sinaiticus, British Library folio 250 recto. Monumental uncial bookhand arranged in four columns per page. Line 1: "The book of the genealogy of Jesus Christ, son of David, son of Abraham..."',
    spectralImage: 'vellum-sinaiticus',
    dimensions: '38 cm × 34.5 cm (Large format folio)',
    material: 'Selected calf/sheep vellum parchment prepared with pumice stone',
    curatorNotes: 'Collaborative digitization between British Library, Leipzig University Library, St Catherine’s Monastery, and National Library of Russia.',
    bibCitation: 'Codex Sinaiticus Project & Wikipedia Biblical Manuscript Portal. British Library Add MS 43725.',
    illuminations: [
      {
        id: 'illum-sinaiticus-1',
        manuscriptId: 'codex-sinaiticus',
        lineIndex: 0,
        title: 'Mount Sinai Scriptorium at Dawn',
        translatedExcerpt: 'The book of the genealogy of Jesus Christ, the son of David, the son of Abraham.',
        imageUrl: sinaiticusSacredScrollImg,
        artStyle: 'Late Antique Imperial Monastery Scriptorium',
        artCaption: 'Four-column monumental vellum codex resting on a walnut lectern inside St. Catherine’s monastery as golden dawn sunlight filters through monastic stone arches.',
        iconographyTheme: 'Generations of Promise & Monumental Scripture',
        promptUsed: 'Late antique scriptorium in Mount Sinai monastery at dawn with an open illuminated four-column vellum codex on a carved wooden lectern, golden morning sun rays pouring through monastery arches onto ancient Greek uncial script, solemn and scholarly aesthetic.'
      }
    ]
  },
  {
    id: 'book-of-enoch-4q201',
    shelfmark: '4QEnoch-a (4Q201 / Ethiopic MS 48)',
    title: 'The Book of Enoch: The Book of the Watchers',
    repository: 'Leon Levy Dead Sea Scrolls / Bodleian Library',
    repositoryUrl: 'https://www.deadseascrolls.org.il/',
    date: 'c. 200 BCE – 150 BCE (Aramaic) / 4th-15th c. CE (Ge’ez)',
    origin: 'Qumran Cave 4 (Judean Desert) & Lake Tana (Ethiopia)',
    language: 'Jewish Aramaic & Classical Ge’ez (Ethiopic)',
    scriptType: 'Late Hasmonean Cursive Aramaic & Royal Ge’ez Fidel',
    ocrAccuracy: 95.8,
    description: 'Fragments from 11 Aramaic manuscripts discovered in Qumran Cave 4 prove the ancient pre-Christian antiquity of 1 Enoch, which was preserved in complete form exclusively in the Ethiopian Orthodox Tewahedo Church canon.',
    originalText: [
      'ቃል፡ በረከት፡ ዘሄኖክ፡ ዘከመ፡ ባረከ፡ ኅሩያነ፡ ወጻድቃነ፡ እለ፡ ሀለዉ፡ ይኩኑ፡ በመዓልተ፡ ምንዳቤ፡',
      'ወአንሥአ፡ ምሳሌሁ፡ ወይቤ፡ ሄኖክ፡ ብእሲ፡ ጻድቅ፡ ዘእምኀበ፡ እግዚአብሔር፡ አዕይንቲሁ፡ ተከሥተ፡',
      'ወርእየ፡ ራእየ፡ ቅዱስ፡ ዘበሰማያት፡ ዘአርአዩኒ፡ መላእክት፡ ወሰማዕኩ፡ እምኀቤሆሙ፡ ኵሎ፡',
      'ወአእመርኩ፡ አነ፡ ወእኔጽር፡ ኢኮነ፡ ለዝንቱ፡ ትውልድ፡ አላ፡ ለትውልድ፡ ርሑቅ፡ ዘይመጽእ፡',
      'በእንተ፡ ኅሩያን፡ እነብብ፡ ወበእንቲአሆሙ፡ አወጽእ፡ ምሳሌየ፡'
    ],
    englishTranslation: [
      'The word of the blessing of Enoch, wherewith he blessed the elect and righteous, who will be living in the day of tribulation.',
      'And he took up his parable and said: "Enoch, a righteous man whose eyes were opened by God,',
      'who saw the vision of the Holy One in the heavens, which the angels showed me, and from them I heard everything,',
      'and I understood as I saw, but not for this generation, but for a remote generation which is to come.',
      'Concerning the elect I said, and took up my parable concerning them: The Holy Great One will come forth from His dwelling."'
    ],
    audioNarration: 'The Book of Enoch, Chapter 1, verses 1 through 3. Preserved in Aramaic at Qumran in 4Q201 and complete in Classical Ge’ez. "The word of the blessing of Enoch, wherewith he blessed the elect and righteous who will live in the day of tribulation..."',
    spectralImage: 'enoch-aramaic-geez',
    dimensions: '29.5 cm × 21.2 cm (Codex folio)',
    material: 'Vellum parchment leaves bound with cedar wood boards and embossed leather',
    curatorNotes: 'Qumran Cave 4 fragments (4Q201-4Q212) cross-referenced with Bodleian Bruce MS 74 (1773) and EMML 2080 microfilms.',
    bibCitation: 'Dead Sea Scrolls Qumran Cave 4 (4Q201) & Ethiopian Manuscript Microfilm Library (EMML 2080 / 1 Enoch).',
    illuminations: [
      {
        id: 'illum-enoch-1',
        manuscriptId: 'book-of-enoch-4q201',
        lineIndex: 2,
        title: 'Celestial Vision of the Holy One & Angels',
        translatedExcerpt: 'Enoch, a righteous man whose eyes were opened by God, who saw the vision of the Holy One in the heavens, which the angels showed me...',
        imageUrl: enochAngelicVisionImg,
        artStyle: 'Ethiopian Imperial Gilded Vellum & Byzantine Seraphim',
        artCaption: 'Enoch atop Mount Hermon gazing into the opened celestial spheres as radiant multi-winged seraphim and archangels manifest with golden halos and heavenly scrolls.',
        iconographyTheme: 'Angelic Revelation & Apocalyptic Ascendance',
        promptUsed: 'Sacred illuminated manuscript painting of Enoch\'s celestial vision: \'Enoch, a righteous man whose eyes were opened by God, who saw the vision of the Holy One in the heavens shown by the angels.\' Enoch standing atop Mount Hermon overlooking star-filled celestial heavens with radiant seraphim and archangels with golden wings, ancient Ethiopian and Byzantine illuminated manuscript styling with gold leaf leafing and lapis lazuli blue hues.'
      },
      {
        id: 'illum-enoch-2',
        manuscriptId: 'book-of-enoch-4q201',
        lineIndex: 4,
        title: 'Archangelic Heraldry & Celestial Script',
        translatedExcerpt: 'Concerning the elect I said, and took up my parable concerning them: The Holy Great One will come forth from His dwelling.',
        imageUrl: enochianAngelVellumImg,
        artStyle: 'Enochian High Scriptorium Parchment',
        artCaption: 'Golden winged angel bearing the seal of Michael and celestial angelic Fidel glyphs over antique aged vellum.',
        iconographyTheme: 'Eschatological Parable & Celestial Seal'
      }
    ]
  }
];
