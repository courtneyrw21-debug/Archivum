export interface ManuscriptIllumination {
  id: string;
  manuscriptId: string;
  lineIndex?: number;
  title: string;
  translatedExcerpt: string;
  imageUrl: string;
  artStyle: string;
  artCaption: string;
  iconographyTheme?: string;
  promptUsed?: string;
  isAiGenerated?: boolean;
  timestamp?: number;
}

export type InkBlotColor =
  | 'iron-gall'
  | 'sanguine'
  | 'lapis'
  | 'gold-leaf'
  | 'verdigris'
  | 'sepia'
  | 'archivist-cyan'
  | 'celestial-violet';

export type InkBlotCategory =
  | 'Paleography'
  | 'Theology'
  | 'Provenance'
  | 'Codicology'
  | 'Enochian'
  | 'Qabalah'
  | 'Vatican Vault'
  | 'Astronomy'
  | 'General';

export interface ManuscriptInkBlotMarker {
  id: string;
  manuscriptId: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  color: InkBlotColor;
  title: string;
  note: string;
  lineIndex?: number | null;
  category: InkBlotCategory | string;
  tags: string[];
  timestamp: number;
  authorTitle?: string;
  isSavedToJournal?: boolean;
  // Archivist Public Scholar Attributes
  isArchivistPublic?: boolean;
  scholarAlias?: string;
  institutionBadge?: string;
  peerEndorsements?: number;
  archivistVerified?: boolean;
  citationRef?: string;
}

export interface Manuscript {
  id: string;
  shelfmark: string;
  title: string;
  repository: string;
  repositoryUrl: string;
  date: string;
  origin: string;
  language: string;
  scriptType: string;
  ocrAccuracy: number;
  description: string;
  originalText: string[];
  englishTranslation: string[];
  audioNarration: string;
  spectralImage: string; // descriptive style/svg or canvas render
  dimensions: string;
  material: string;
  curatorNotes: string;
  bibCitation: string;
  illuminations?: ManuscriptIllumination[];
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Neural' | 'Custom';
  type: 'WaveNet' | 'Neural2' | 'Journey' | 'Studio' | 'Personal';
  languageCode: string;
  description: string;
}

export interface UserVoiceProfile {
  id: string;
  name: string;
  isMyVoiceActive: boolean;
  systemVoiceURI?: string;
  pitch: number;
  speed: number;
  vocalStyle: 'natural' | 'reverberant' | 'whisper' | 'solemn';
  childName?: string;
  bedtimeGreeting?: string;
  recordedSampleUrl?: string;
  lastUpdated?: number;
}

export interface VoiceRecordingItem {
  id: string;
  manuscriptId: string;
  lineIndex: number | null;
  audioBlobUrl: string;
  timestamp: number;
  durationSeconds: number;
  title: string;
  childName?: string;
  dedicationNote?: string;
  isBedtimeStory?: boolean;
}

export type ViewMode = 'natural' | 'multispectral' | 'infrared' | 'inverted';

export type SeekerClearanceId =
  | 'apostolic-archivist'
  | 'enochian-initiate'
  | 'qabalah-scholar'
  | 'qumran-paleographer'
  | 'specola-astronomer'
  | 'scottish-hermit';

export interface SeekerClearanceRole {
  id: SeekerClearanceId;
  title: string;
  latinTitle: string;
  sealEmoji: string;
  order: string;
  clearanceLevel: string;
  description: string;
  privileges: string[];
  themeColor: string;
}

export interface SeekerJournalEntry {
  id: string;
  timestamp: number;
  dateStr: string;
  title: string;
  category: InkBlotCategory | 'Paleography' | 'Theology' | 'Provenance' | 'Codicology' | 'Enochian' | 'Qabalah' | 'Vatican Vault' | 'Astronomy' | 'General' | string;
  content: string;
  referencedItem?: string;
  tags: string[];
}

export type AppViewType =
  | 'vatican-archive'
  | 'enoch-exhibition'
  | 'castle-vr'
  | 'codex-ar'
  | 'codex-museum'
  | 'enochian-archive'
  | 'manuscript-map'
  | 'rotunda'
  | 'workspace';

export interface SeekerBookmark {
  id: string;
  title: string;
  subtitle: string;
  category: 'manuscript' | 'exhibit' | 'angel' | 'sephirah' | 'vatican-room' | 'celestial';
  view: AppViewType;
  referenceId: string;
  timestamp: number;
  isFavorite?: boolean;
  tags?: string[];
  notes?: string;
  priority?: number;
}

export type HeraldryBadgeCategory = 'scriptorium' | 'cartography' | 'codicology' | 'paleography' | 'mastery';
export type HeraldryBadgeRarity = 'canon' | 'venerable' | 'pontifical' | 'supernal' | 'relic';
export type HeraldryShieldShape = 'heater' | 'cartouche' | 'vesica' | 'escutcheon' | 'roundel';

export interface HeraldryBadgeRequirement {
  description: string;
  metric:
    | 'journal_count'
    | 'journal_categories'
    | 'bookmarks_count'
    | 'bookmark_categories'
    | 'views_visited'
    | 'halls_visited'
    | 'tts_listened'
    | 'spectral_used'
    | 'enoch_explored'
    | 'qabalah_explored'
    | 'castle_explored'
    | 'ar_explored'
    | 'vatican_explored'
    | 'total_badges';
  target: number;
}

export interface HeraldryBadge {
  id: string;
  title: string;
  latinTitle: string;
  motto: string;
  category: HeraldryBadgeCategory;
  rarity: HeraldryBadgeRarity;
  shieldShape: HeraldryShieldShape;
  sealIcon: string;
  description: string;
  historicalLore: string;
  order: string;
  xpValue: number;
  themeColor: string;
  glowColor: string;
  requirement: HeraldryBadgeRequirement;
}

export interface SeekerProgressionStats {
  viewsVisited: string[];
  hallsVisited: string[];
  journalCount: number;
  journalCategories: string[];
  bookmarksCount: number;
  bookmarkCategories: string[];
  ttsListenedCount: number;
  spectralModesUsed: string[];
  dossierExportedCount: number;
  pinnedBadgeId?: string;
  unlockedBadgeIds: string[];
  totalXp: number;
}

export interface ScholarlyRank {
  level: number;
  title: string;
  latinTitle: string;
  requiredXp: number;
  order: string;
  sealEmoji: string;
  themeColor: string;
  perkDescription: string;
}

