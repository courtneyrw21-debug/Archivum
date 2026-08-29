import { SeekerClearanceRole, SeekerClearanceId } from '../types';

export const SEEKER_CLEARANCE_ROLES: Record<SeekerClearanceId, SeekerClearanceRole> = {
  'apostolic-archivist': {
    id: 'apostolic-archivist',
    title: 'Apostolic Archivist',
    latinTitle: 'Archivarius Apostolicus',
    sealEmoji: '🛡️',
    order: 'Holy See Pontifical Secretum',
    clearanceLevel: 'Pontifical Class V',
    description:
      'Sovereign custodian of the 85-kilometer underground Vatican Secret Archives, custodian of Papal Bulls, ancient apostolic codices, and rare Greek/Latin uncials.',
    privileges: [
      'Unrestricted entry into the 5 Sacred Vatican Library Rooms',
      'First-person rolling ladder climbing to high-tier codex shelves',
      'Bilingual Latin/Greek/Hebrew transcription uncial access',
      'Gregorian Cathedral Acoustic Modulation & Resonance'
    ],
    themeColor: '#d4af37'
  },
  'enochian-initiate': {
    id: 'enochian-initiate',
    title: 'Enochian Initiate',
    latinTitle: 'Initiatus Enochianus',
    sealEmoji: '📜',
    order: 'Seventh Patriarch Celestial Order',
    clearanceLevel: 'Metatronic Class VII',
    description:
      'Visionary researcher of 1 Enoch, 2 Enoch (Secrets), 3 Enoch (Hebrew Book of Enoch), Mount Hermon Watcher oaths, and the 364-day solar calendar.',
    privileges: [
      'Access to the Truth Map Digital Exhibition & Ge’ez codices',
      'Decarch Watcher Beacons & Forbidden Angelic metallurgy secrets',
      'Heavenly Portals & Angel of the Presence astronomical coordinates',
      'Direct synchronization with Qumran Cave 4 Aramaic fragments'
    ],
    themeColor: '#f59e0b'
  },
  'qabalah-scholar': {
    id: 'qabalah-scholar',
    title: 'Qabalah & Shem HaMephorash Master',
    latinTitle: 'Magister Qabalisticus',
    sealEmoji: '✡️',
    order: 'Merkabah & Sepher Yetzirah Circle',
    clearanceLevel: 'Supernal Briatic Class IV',
    description:
      'Deep practitioner of the Tree of Life (Etz Chaim), 10 Sephirot, 22 Hebrew Letter Paths, and the 72 Angels of the Exodus 14:19-21 Divided Name.',
    privileges: [
      'Interactive Tree of Life 32 Paths of Wisdom explorer',
      '72 Shem HaMephorash Angel Invocation & Psalm matcher',
      'Real-time Gematria cipher engine with Mispar Hechrei calculations',
      'John Dee & Edward Kelley Enochian Tablet Watchtowers'
    ],
    themeColor: '#a855f7'
  },
  'qumran-paleographer': {
    id: 'qumran-paleographer',
    title: 'Qumran Essene Paleographer',
    latinTitle: 'Paleographus Qumranicus',
    sealEmoji: '🏺',
    order: 'Wadi Qumran Cave Scribe Guild',
    clearanceLevel: 'Essene Epigraphic Class III',
    description:
      'Specialist in second-temple Dead Sea Scrolls, carbonized papyri restoration, Hasmonean Hebrew scripts, and 940nm multispectral infrared analysis.',
    privileges: [
      'Infrared 940nm & UV Multispectral imaging filters',
      'Line-by-line paleo-Aramaic OCR verification & phonetic speech synthesis',
      'Biblical and non-canonical cross-textual concordance',
      'Research Dossier BibTeX / Markdown scholarly export'
    ],
    themeColor: '#3b82f6'
  },
  'specola-astronomer': {
    id: 'specola-astronomer',
    title: 'Specola Vaticana Astronomer',
    latinTitle: 'Astronomus Specolae',
    sealEmoji: '🔭',
    order: 'Vatican Observatory & Celestial Archive',
    clearanceLevel: 'Cosmological Class II',
    description:
      'Astrophysicist and celestial cartographer mapping the astronomical gates of heaven, solar solstices, lunar cycles, and ancient stargazing instruments.',
    privileges: [
      'Celestial Star Map Museum 3D Parallax & Constellation View',
      '12 Gates of Heaven & Solstitial Portal calculations',
      'Specola dome telescope simulation & star tracking',
      'Synchronized celestial sound frequency tuning'
    ],
    themeColor: '#06b6d4'
  },
  'scottish-hermit': {
    id: 'scottish-hermit',
    title: 'Highland Sanctuary Custodian',
    latinTitle: 'Custos Castri Sancti',
    sealEmoji: '🏰',
    order: 'Ancient Celtic Hermitage',
    clearanceLevel: 'Contemplative Solitude Class I',
    description:
      'Solitary scholar dwelling within the atmospheric stone cloisters of the Scottish Castle sanctuary, studying sacred texts beside glowing braziers.',
    privileges: [
      '3D / VR Scottish Castle Ruin immersion & firelight shaders',
      'Floating Sacred Text Pillars with spatial orientation',
      'Ambient rain, thunder, and wind acoustic tuning',
      'Uninterrupted meditative contemplation space'
    ],
    themeColor: '#10b981'
  }
};
