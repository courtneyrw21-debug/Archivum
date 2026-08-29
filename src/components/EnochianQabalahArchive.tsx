import React, { useState, useMemo, useCallback } from 'react';
import { triggerPortalTransition } from './PortalVortexOverlay';
import {
  Sparkles,
  BookOpen,
  Volume2,
  VolumeX,
  Scroll,
  Search,
  ChevronRight,
  Shield,
  Layers,
  Compass,
  Star,
  Eye,
  Check,
  Share2,
  Maximize2,
  Calculator,
  Compass as CompassIcon,
  Flame,
  Sun,
  Moon,
  Feather,
  Globe,
  Award
} from 'lucide-react';

export interface Sephirah {
  id: number;
  name: string;
  hebrew: string;
  meaning: string;
  divineName: string;
  archangel: string;
  choir: string;
  planet: string;
  pillar: 'Middle' | 'Mercy' | 'Severity';
  world: string;
  color: string;
  description: string;
}

export const SEPHIROTH_DATA: Sephirah[] = [
  {
    id: 1,
    name: 'Kether',
    hebrew: 'כתר',
    meaning: 'The Crown',
    divineName: 'Eheieh (אהיה - I Am That I Am)',
    archangel: 'Metatron (מטטרון - Prince of the Countenance)',
    choir: 'Chaioth Ha-Qadesh (Holy Living Creatures)',
    planet: 'Primum Mobile / First Swirlings / Neptune',
    pillar: 'Middle',
    world: 'Atziluth',
    color: '#FFFFFF',
    description: 'The primordial source, pure transcendent unity, infinite divine light before differentiation.'
  },
  {
    id: 2,
    name: 'Chokmah',
    hebrew: 'חכמה',
    meaning: 'Wisdom',
    divineName: 'Yah (יה - The Lord)',
    archangel: 'Raziel (רזיאל - Herald of Deity / Keeper of Secrets)',
    choir: 'Auphanim (Wheels / Revolving Forces)',
    planet: 'Zodiac / Fixed Stars / Uranus',
    pillar: 'Mercy',
    world: 'Atziluth',
    color: '#93C5FD',
    description: 'The dynamic creative impulse, masculine divine wisdom, active cosmic seed of light.'
  },
  {
    id: 3,
    name: 'Binah',
    hebrew: 'בינה',
    meaning: 'Understanding',
    divineName: 'YHVH Elohim (יהוה אלהים)',
    archangel: 'Tzaphkiel (צפקיאל - Contemplation of God / Angel of Saturn / Caseil)',
    choir: 'Aralim (Thrones / Mighty Ones)',
    planet: 'Saturn (Shabbathai) / Black Sea',
    pillar: 'Severity',
    world: 'Briah',
    color: '#475569',
    description: 'The Great Mother (Aima), supernal understanding, formative cosmic womb, time, structure, and silent depth.'
  },
  {
    id: 4,
    name: 'Chesed',
    hebrew: 'חסד',
    meaning: 'Mercy / Lovingkindness',
    divineName: 'El (אל - The Mighty One)',
    archangel: 'Tzadkiel (צדקיאל - Righteousness of God)',
    choir: 'Chaschmalim (Brilliant / Shining Ones)',
    planet: 'Jupiter (Tzedek)',
    pillar: 'Mercy',
    world: 'Briah',
    color: '#3B82F6',
    description: 'Boundless benevolence, preservation, expansive grace, spiritual prosperity, and magnanimity.'
  },
  {
    id: 5,
    name: 'Geburah',
    hebrew: 'גבורה',
    meaning: 'Severity / Strength',
    divineName: 'Elohim Gibor (אלהים גבור - God of Battles)',
    archangel: 'Khamael (כמאל - Severity of God)',
    choir: 'Seraphim (Fiery Serpents)',
    planet: 'Mars (Madim)',
    pillar: 'Severity',
    world: 'Briah',
    color: '#EF4444',
    description: 'Cosmic judgment, discrimination, purification, elimination of the superfluous, courage, and divine justice.'
  },
  {
    id: 6,
    name: 'Tiphareth',
    hebrew: 'תפארת',
    meaning: 'Beauty / Harmony',
    divineName: 'YHVH Eloah va-Daath (יהוה אלוה ודעת)',
    archangel: 'Raphael (רפאל - Divine Healer) / Michael',
    choir: 'Malachim (Kings / Messengers)',
    planet: 'Sun (Shemesh) / Solar Center',
    pillar: 'Middle',
    world: 'Yetzirah',
    color: '#F59E0B',
    description: 'Center of the Tree of Life, Christ-consciousness, solar illumination, perfect balance between Mercy and Severity.'
  },
  {
    id: 7,
    name: 'Netzach',
    hebrew: 'נצח',
    meaning: 'Victory / Endurance',
    divineName: 'YHVH Tzabaoth (יהוה צבאות - Lord of Hosts)',
    archangel: 'Haniel (האניאל - Grace of God)',
    choir: 'Elohim (Gods / Divine Powers)',
    planet: 'Venus (Nogah)',
    pillar: 'Mercy',
    world: 'Yetzirah',
    color: '#10B981',
    description: 'Emotional vitality, artistic inspiration, natural cycles, instinctive drive, and victorious devotion.'
  },
  {
    id: 8,
    name: 'Hod',
    hebrew: 'הוד',
    meaning: 'Splendor / Glory',
    divineName: 'Elohim Tzabaoth (אלהים צבאות)',
    archangel: 'Michael (מיכאל - Like unto God) / Raphael',
    choir: 'Beni Elohim (Sons of the Gods)',
    planet: 'Mercury (Kokhav)',
    pillar: 'Severity',
    world: 'Yetzirah',
    color: '#F97316',
    description: 'Intellectual intellect, magical formulas, language, logic, hermetic communication, and sacred geometry.'
  },
  {
    id: 9,
    name: 'Yesod',
    hebrew: 'יסוד',
    meaning: 'Foundation',
    divineName: 'Shaddai El Chai (שדי אל חי - Almighty Living God)',
    archangel: 'Gabriel (גבריאל - Strength of God)',
    choir: 'Kerubim (The Strong / Guardians)',
    planet: 'Moon (Levanah) / Astral Plane',
    pillar: 'Middle',
    world: 'Yetzirah',
    color: '#8B5CF6',
    description: 'The subtle astral matrix, etheric reservoir of dreams, sub-conscious transmission into physical crystallization.'
  },
  {
    id: 10,
    name: 'Malkuth',
    hebrew: 'מלכות',
    meaning: 'The Kingdom',
    divineName: 'Adonai Ha-Aretz (אדני הארץ - Lord of the Earth)',
    archangel: 'Sandalphon (סנדלפון - Co-Brother / Prayer Angel)',
    choir: 'Ishim (Flames / Souls of Just Men)',
    planet: 'Four Elements / Earth / Physical Cosmos',
    pillar: 'Middle',
    world: 'Assiah',
    color: '#D97706',
    description: 'Physical manifestation, the material realm, the bride of creation, temple of the Shekinah in matter.'
  }
];

export interface EnochianLetter {
  letter: string;
  name: string;
  meaning: string;
  gem: string;
  phonetic: string;
  elementOrPlanet: string;
}

export const ENOCHIAN_ALPHABET: EnochianLetter[] = [
  { letter: 'A', name: 'Un', meaning: 'Lord / King', gem: '1', phonetic: 'oo / ah', elementOrPlanet: 'Air / Spirit' },
  { letter: 'B', name: 'Pa', meaning: 'To Keep', gem: '2', phonetic: 'b', elementOrPlanet: 'Mercury' },
  { letter: 'C / K', name: 'Veh', meaning: 'In / With', gem: '3', phonetic: 'k / s', elementOrPlanet: 'Moon' },
  { letter: 'D', name: 'Gal', meaning: 'He / Him', gem: '4', phonetic: 'd', elementOrPlanet: 'Jupiter' },
  { letter: 'E', name: 'Graph', meaning: 'None / First', gem: '5', phonetic: 'eh / ay', elementOrPlanet: 'Virgo' },
  { letter: 'F', name: 'Orth', meaning: 'Of / For', gem: '6', phonetic: 'f / v', elementOrPlanet: 'Aquarius' },
  { letter: 'G', name: 'Ged', meaning: 'Thou', gem: '7', phonetic: 'g (hard) / j', elementOrPlanet: 'Venus' },
  { letter: 'H', name: 'Na', meaning: 'Fire / Holy', gem: '8', phonetic: 'h', elementOrPlanet: 'Aries' },
  { letter: 'I / Y', name: 'Gon', meaning: 'In God', gem: '9', phonetic: 'ee / y', elementOrPlanet: 'Sagittarius' },
  { letter: 'L', name: 'Ur', meaning: 'Work / Act', gem: '30', phonetic: 'l', elementOrPlanet: 'Cancer' },
  { letter: 'M', name: 'Tal', meaning: 'My / Mine', gem: '40', phonetic: 'm', elementOrPlanet: 'Water' },
  { letter: 'N', name: 'Drux', meaning: 'Angel', gem: '50', phonetic: 'n', elementOrPlanet: 'Scorpio' },
  { letter: 'O', name: 'Med', meaning: 'Thy / Thine', gem: '60', phonetic: 'oh', elementOrPlanet: 'Libra' },
  { letter: 'P', name: 'Mals', meaning: 'Iniquity', gem: '70', phonetic: 'p', elementOrPlanet: 'Leo' },
  { letter: 'Q', name: 'Ger', meaning: 'Our', gem: '80', phonetic: 'kw / k', elementOrPlanet: 'Gemini' },
  { letter: 'R', name: 'Don', meaning: 'Their', gem: '90', phonetic: 'r', elementOrPlanet: 'Sun' },
  { letter: 'S', name: 'Fam', meaning: 'Two', gem: '100', phonetic: 's / z', elementOrPlanet: 'Fire' },
  { letter: 'T', name: 'Gisg', meaning: 'Three', gem: '200', phonetic: 't', elementOrPlanet: 'Pisces' },
  { letter: 'U / V', name: 'Van', meaning: 'One', gem: '300', phonetic: 'oo / v', elementOrPlanet: 'Taurus' },
  { letter: 'X', name: 'Pal', meaning: 'All', gem: '400', phonetic: 'ks / z', elementOrPlanet: 'Earth' },
  { letter: 'Z', name: 'Ceph', meaning: 'Mother', gem: '500', phonetic: 'z', elementOrPlanet: 'Mars' }
];

export const WATCHTOWERS_DATA = [
  {
    element: 'Air',
    direction: 'East',
    color: '#FACC15',
    supremeName: 'ORO IBAH AOZPI',
    seniors: ['HABIORO', 'AAOZAIF', 'AVTOTAR', 'HIPOTGA', 'AバAOAN', 'SAOINGA'],
    tabletOfUnion: 'EXARP (Air of Spirit)',
    governingSpirit: 'Battasv (Angel of Air)',
    description: 'The Eastern Watchtower represents intellect, breathing of spirit, cosmic dawn, and angelic swiftness.'
  },
  {
    element: 'Water',
    direction: 'West',
    color: '#38BDF8',
    supremeName: 'EMPEH ARSEL GAIOL',
    seniors: ['SOAIZNT', 'ALHCTGA', 'LAOAXRP', 'SLGAIOL', 'SAIINOV', 'SONDNZN'],
    tabletOfUnion: 'HCOMA (Water of Spirit)',
    governingSpirit: 'Algar (Angel of Water)',
    description: 'The Western Watchtower represents intuitive depths, sacred tears, reflective astral mirror, and purification.'
  },
  {
    element: 'Earth',
    direction: 'North',
    color: '#4ADE80',
    supremeName: 'EMOR DIAL HECTEGA',
    seniors: ['LAIDROM', 'AKZINOR', 'LZINOPO', 'ALHKTGA', 'AHMLLKV', 'ACZINOR'],
    tabletOfUnion: 'NANTA (Earth of Spirit)',
    governingSpirit: 'Dial (Angel of Earth)',
    description: 'The Northern Watchtower represents physical stability, mineral sanctuaries, ancient stones, and sacred lineage.'
  },
  {
    element: 'Fire',
    direction: 'South',
    color: '#F87171',
    supremeName: 'OIP TEAA PDOCE',
    seniors: ['EDLPRNAA', 'AAETPIO', 'ADOEOET', 'ALNDVOD', 'AAPDOCE', 'ARINNAP'],
    tabletOfUnion: 'BITOM (Fire of Spirit)',
    governingSpirit: 'Prn (Angel of Fire)',
    description: 'The Southern Watchtower represents divine will, consuming spiritual fire, illumination, and righteous judgment.'
  }
];

export const THIRTY_AETHYRS_SAMPLE = [
  { num: 1, name: 'LIL', title: 'The First Aethyr', governors: ['Occodon', 'Pascomb', 'Valgars'], nature: 'Pure Light / Highest Heaven' },
  { num: 2, name: 'ARN', title: 'The Second Aethyr', governors: ['Doagnis', 'Pacasna', 'Dialiva'], nature: 'Divine Judgment & Mercy' },
  { num: 3, name: 'ZOM', title: 'The Third Aethyr', governors: ['Samapha', 'Virooli', 'Andispi'], nature: 'Magical Vision of Understanding' },
  { num: 4, name: 'PAZ', title: 'The Fourth Aethyr', governors: ['Thotanp', 'Aubence', 'Lexarph'], nature: 'Waters of Life & Joy' },
  { num: 5, name: 'LIT', title: 'The Fifth Aethyr', governors: ['Comanan', 'Tabitomp', 'Molpand'], nature: 'Supreme Harmony & Wisdom' },
  { num: 7, name: 'DEO', title: 'The Seventh Aethyr', governors: ['Opuniel', 'Tastiso', 'Gedons'], nature: 'The Garden of the Stars' },
  { num: 10, name: 'ZAX', title: 'The Tenth Aethyr', governors: ['Lexarph', 'Comanan', 'Tabitomp'], nature: 'The Abyss / Choronzon (The Great Threshold)' },
  { num: 18, name: 'ZEN', title: 'The Eighteenth Aethyr', governors: ['Chirisp', 'Tastiso', 'Nocamal'], nature: 'The Vault of Earth' },
  { num: 24, name: 'NIA', title: 'The Twenty-Fourth Aethyr', governors: ['Orcanir', 'Chirisp', 'Virooli'], nature: 'Movement & Passage' },
  { num: 30, name: 'TEX', title: 'The Thirtieth Aethyr', governors: ['Taoagla', 'Gemnimb', 'Docepax', 'Advorpt'], nature: 'The Four-Fold Gate to Earthly Manifestation' }
];

export const ARCHIVE_HIERARCHY = [
  {
    section: '1. Foundations',
    subtitle: 'The Universal Cosmic Blueprint',
    topics: [
      '10 Sephiroth (Kether to Malkuth) & emanational mechanics',
      '22 Paths of the Tree of Life & Hebrew Alphabet attributions',
      'Three Pillars: Mercy (Wisdom), Severity (Understanding), Equilibrium (Crown to Kingdom)',
      'Four Worlds: Atziluth (Archetypal), Briah (Archangelic), Yetzirah (Angelic), Assiah (Material)'
    ]
  },
  {
    section: '2. Sacred Instruments',
    subtitle: 'John Dee & Edward Kelley’s Scrying Tools',
    topics: [
      'Sigillum Dei Aemeth (The Great Seal of God’s Truth)',
      'Holy Table (Tabula Sancta) with 12 Enochian Letters & 7 Ensigns',
      'The Shew-Stone (Aztec Obsidian Mirror & Golden Scrying Crystal)',
      'The Ring of PELE & Golden Talisman of Protection'
    ]
  },
  {
    section: '3. Heptarchia Mystica',
    subtitle: 'The Sevenfold Planetary Governance',
    topics: [
      'Seven Planetary Kings & Princes (Karmara, Hagonel, Bornogo, Befafes, Babalel, Blumaza, Bnaspol)',
      'Days of the Week, Planetary Hours, and Table of Planetary Spirits',
      '49 Angelic Daughters and Sons of Light'
    ]
  },
  {
    section: '4. The Great Table & 4 Watchtowers',
    subtitle: 'The Elemental Quadrants of Creation',
    topics: [
      'Four Elemental Tablets: Air (East), Water (West), Earth (North), Fire (South)',
      'Tablet of Union: EXARP, HCOMA, NANTA, BITOM (The Spirit Matrix)',
      'Anatomy of Watchtowers: Supreme Names, 24 Seniors, Kerubic Angels, Calvary Crosses'
    ]
  },
  {
    section: '5. The 48 Angelical Calls (Keys)',
    subtitle: 'Vibratory Invocations of the Heavens',
    topics: [
      'Calls 1 & 2: Primordial Spirit Invocation & Sustenance',
      'Calls 3 to 18: Elemental & Sub-Angle Watchtower Openings',
      'Calls 19 to 48: The Thirty Aethyrs (LIL to TEX)'
    ]
  },
  {
    section: '6. The Thirty Aethyrs & 91 Governors',
    subtitle: 'Visions of the Heavenly Spheres',
    topics: [
      'Reverse ascent from 30 TEX (Earth Gate) to 1 LIL (Highest Unity)',
      'The 91 Governors of the Earth and their geopolitical & cosmic domains',
      'Liber Scientiae, Auxilii, et Victoriae Terrestris'
    ]
  },
  {
    section: '7. Golden Dawn & Neo-Enochian Synthesis',
    subtitle: 'Ceremonial Integration & Comparison',
    topics: [
      'Original Dee/Kelley Records vs. Golden Dawn Neo-Enochian System',
      'Opening by Watchtower ritual mechanics & elemental pyramid system',
      'Enochian Chess (4-Player Elemental Divination)',
      'Outer & Inner Order Grade structure correspondences'
    ]
  },
  {
    section: '8. Practical & Ethical Framework',
    subtitle: 'Spiritual Discernment & Daily Practice',
    topics: [
      'Protective banishings and balancing Mercy with Severity',
      'Spiritual integrity, clarity of intention, and grounding in daily life',
      'Contemplative scrying, sound synthesis, and mental temple discipline'
    ]
  }
];

interface EnochianQabalahArchiveProps {
  onBackToExhibition?: () => void;
  onLaunchVR?: () => void;
}

export const EnochianQabalahArchive: React.FC<EnochianQabalahArchiveProps> = ({
  onBackToExhibition,
  onLaunchVR
}) => {
  const [activeTab, setActiveTab] = useState<
    'tree' | 'angels' | 'enochian' | 'caseil781' | 'goldendawn' | 'ritual' | 'hierarchy'
  >('tree');

  const [selectedSephirah, setSelectedSephirah] = useState<Sephirah>(SEPHIROTH_DATA[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [gematriaInput, setGematriaInput] = useState<string>('תשועה');
  const [selectedCallNum, setSelectedCallNum] = useState<number>(1);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // Text to Speech
  const speakText = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.93;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const copyToClipboard = (content: string, label: string) => {
    navigator.clipboard.writeText(content);
    setCopiedNotification(label);
    setTimeout(() => setCopiedNotification(null), 2500);
  };

  // Hebrew Gematria Calculator Map
  const HEBREW_GEMATRIA_MAP: Record<string, number> = {
    'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9,
    'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50,
    'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200,
    'ש': 300, 'ת': 400
  };

  const calculatedGematria = useMemo(() => {
    let sum = 0;
    for (const char of gematriaInput) {
      if (HEBREW_GEMATRIA_MAP[char]) {
        sum += HEBREW_GEMATRIA_MAP[char];
      }
    }
    // Calculate digital root
    let root = sum;
    while (root > 9) {
      root = root
        .toString()
        .split('')
        .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    }
    return { sum, root };
  }, [gematriaInput]);

  const handleTabSwitch = (tabId: typeof activeTab, tabLabel: string) => {
    triggerPortalTransition({
      title: tabLabel,
      subtitle: 'Enochian & Qabalah Sacred Archive',
      color: '#d4af37'
    });
    setActiveTab(tabId);
  };

  return (
    <div
      id="enochian-qabalah-archive-root"
      className="w-full h-full min-h-0 overflow-y-auto bg-[#0c0a09] text-stone-200 flex flex-col font-sans selection:bg-amber-900 selection:text-amber-100"
    >
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-30 bg-[#14100c]/95 backdrop-blur-md border-b border-[#d4af37]/30 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-stone-950 shadow-md ring-1 ring-[#d4af37]/40">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-amber-100 tracking-wide">
                Consolidated Enochian &amp; Qabalah Archive
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[#d4af37] text-[10px] font-mono font-bold uppercase border border-amber-500/30">
                Foundations to Watchtowers
              </span>
            </div>
            <p className="text-stone-400 text-xs hidden sm:block">
              Comprehensive Reference: Tree of Life, Angelology, Dee/Kelley Enochian System, 781 &amp; Caseil, Golden Dawn Rituals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {onBackToExhibition && (
            <button
              onClick={onBackToExhibition}
              id="archive-back-to-exhibition-btn"
              className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              ← Back to Exhibition
            </button>
          )}

          {onLaunchVR && (
            <button
              onClick={onLaunchVR}
              id="archive-launch-vr-btn"
              className="px-3 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-600/50 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Scottish VR</span>
            </button>
          )}
        </div>
      </header>

      {/* Segmented Navigation Tab Bar */}
      <div className="bg-[#18130e] border-b border-stone-800 px-4 sm:px-8 py-2.5 overflow-x-auto scrollbar-thin">
        <div className="flex items-center gap-2 max-w-7xl mx-auto min-w-max">
          {[
            { id: 'tree', label: '1. Qabalistic Tree of Life', icon: Layers },
            { id: 'angels', label: '2. Qabalistic Angels & Shem', icon: Star },
            { id: 'enochian', label: '3. Enochian Core Magic', icon: Compass },
            { id: 'caseil781', label: '4. Number 781 & Caseil', icon: Shield },
            { id: 'goldendawn', label: '5. Golden Dawn Contributions', icon: Award },
            { id: 'ritual', label: '6. Watchtower Ritual Material', icon: Flame },
            { id: 'hierarchy', label: '7. Full Archive Hierarchy', icon: BookOpen }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabSwitch(tab.id as any, tab.label)}
                id={`archive-tab-${tab.id}`}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#d4af37] text-stone-950 font-bold shadow-md shadow-amber-900/30 scale-[1.02]'
                    : 'text-stone-300 hover:text-amber-200 hover:bg-stone-800/80 border border-stone-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-stone-950' : 'text-[#d4af37]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-8">
        
        {/* ========================================================================= */}
        {/* TAB 1: QABALISTIC TREE OF LIFE */}
        {/* ========================================================================= */}
        {activeTab === 'tree' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header Description */}
            <div className="bg-gradient-to-r from-stone-900 via-[#1a140e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                    The Qabalistic Tree of Life (Otz Chiim)
                  </h2>
                  <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                    The Tree of Life is the primordial glyph of emanation, tracing the flow of infinite divine light (Ain Soph Aur) down through 10 Sephiroth and 22 connecting Paths across the Four Worlds of existence.
                  </p>
                </div>

                <button
                  onClick={() =>
                    speakText(
                      'The Qabalistic Tree of Life contains ten Sephiroth and twenty-two connecting Paths. It is structured across three cosmic pillars: Mercy on the right, Severity on the left, and the Middle Pillar of equilibrium.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-700 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Listen</span>
                </button>
              </div>

              {/* Three Pillars Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="p-4 rounded-xl bg-black/50 border-l-4 border-slate-400 border-y border-r border-stone-800">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-bold">Left Pillar (Black)</span>
                  <h3 className="font-serif text-base font-bold text-slate-200 mt-1">Pillar of Severity (Boaz)</h3>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    Binah (3), Geburah (5), Hod (8). Represents form, restriction, contraction, justice, discernment, and cosmic boundary.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/50 border-l-4 border-amber-400 border-y border-r border-stone-800">
                  <span className="text-[11px] font-mono text-amber-400 uppercase tracking-wider font-bold">Middle Pillar (Gold)</span>
                  <h3 className="font-serif text-base font-bold text-amber-200 mt-1">Pillar of Equilibrium (Mildness)</h3>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    Kether (1), Daath (Invisible), Tiphareth (6), Yesod (9), Malkuth (10). The straight ascending ray of direct divine communion.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/50 border-l-4 border-blue-400 border-y border-r border-stone-800">
                  <span className="text-[11px] font-mono text-blue-400 uppercase tracking-wider font-bold">Right Pillar (White)</span>
                  <h3 className="font-serif text-base font-bold text-blue-200 mt-1">Pillar of Mercy (Jachin)</h3>
                  <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                    Chokmah (2), Chesed (4), Netzach (7). Represents dynamic energy, boundless creative expansion, grace, and vital impulse.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Tree of Life Explorer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: 10 Sephiroth Interactive List */}
              <div className="lg:col-span-5 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-[#d4af37] font-bold">
                    The 10 Emanations (Sephiroth)
                  </h3>
                  <span className="text-xs text-stone-400">Click to inspect</span>
                </div>

                <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin">
                  {SEPHIROTH_DATA.map((s) => {
                    const isSelected = selectedSephirah.id === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSelectedSephirah(s)}
                        id={`sephirah-btn-${s.id}`}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-amber-950/70 border-[#d4af37] text-amber-100 shadow-md ring-1 ring-[#d4af37]/40'
                            : 'bg-stone-900/60 hover:bg-stone-800/80 border-stone-800 text-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-serif shadow-sm shrink-0 border"
                            style={{
                              backgroundColor: `${s.color}22`,
                              borderColor: s.color,
                              color: s.color
                            }}
                          >
                            {s.id}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-serif font-bold text-sm">{s.name}</span>
                              <span className="text-xs font-mono text-stone-400 font-normal">({s.hebrew})</span>
                            </div>
                            <span className="text-[11px] text-stone-400 block truncate">{s.meaning}</span>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/50 border border-stone-800 text-stone-400">
                          {s.pillar}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Detailed Sephirah Dossier */}
              <div className="lg:col-span-7 bg-[#14110d] rounded-2xl border border-[#d4af37]/40 p-6 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-800">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#d4af37] mb-1">
                        <span>SEPHIRAH {selectedSephirah.id} OF 10</span>
                        <span>•</span>
                        <span>WORLD OF {selectedSephirah.world.toUpperCase()}</span>
                      </div>
                      <h3 className="font-serif text-3xl font-bold text-amber-100 flex items-center gap-3">
                        <span>{selectedSephirah.name}</span>
                        <span className="text-xl font-normal text-amber-400">({selectedSephirah.hebrew})</span>
                      </h3>
                      <p className="text-sm text-stone-400 italic mt-0.5">
                        “{selectedSephirah.meaning}” — {selectedSephirah.pillar} Pillar of the Tree
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        speakText(
                          `${selectedSephirah.name}, meaning ${selectedSephirah.meaning}. Divine Name: ${selectedSephirah.divineName}. Archangel: ${selectedSephirah.archangel}. Planet: ${selectedSephirah.planet}. ${selectedSephirah.description}`
                        )
                      }
                      className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-amber-300 border border-stone-700 cursor-pointer"
                      title="Listen to Sephirah Lore"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-stone-200 text-sm leading-relaxed my-5 p-4 rounded-xl bg-black/40 border border-stone-800/80">
                    {selectedSephirah.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800">
                      <span className="text-[10px] font-mono uppercase text-amber-400 block mb-1">Divine Name (Atziluth)</span>
                      <strong className="text-xs text-stone-200 font-mono block">{selectedSephirah.divineName}</strong>
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800">
                      <span className="text-[10px] font-mono uppercase text-amber-400 block mb-1">Ruling Archangel (Briah)</span>
                      <strong className="text-xs text-stone-200 font-mono block">{selectedSephirah.archangel}</strong>
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800">
                      <span className="text-[10px] font-mono uppercase text-amber-400 block mb-1">Angelic Choir (Yetzirah)</span>
                      <strong className="text-xs text-stone-200 font-mono block">{selectedSephirah.choir}</strong>
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/40 border border-stone-800">
                      <span className="text-[10px] font-mono uppercase text-amber-400 block mb-1">Planetary Mundane Chakra</span>
                      <strong className="text-xs text-stone-200 font-mono block">{selectedSephirah.planet}</strong>
                    </div>
                  </div>
                </div>

                {/* Four Worlds Table */}
                <div className="mt-6 pt-4 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
                  <span>Four Worlds: <strong>Atziluth</strong> (Archetypal) → <strong>Briah</strong> (Creative) → <strong>Yetzirah</strong> (Formative) → <strong>Assiah</strong> (Material)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: QABALISTIC ANGELS & SHEM HAMEPHORASH */}
        {/* ========================================================================= */}
        {activeTab === 'angels' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#18130e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                Qabalistic Angelic Hierarchy &amp; The 72-Fold Name
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                Angels in Qabalah operate as conscious conduits of divine providence, organized into Ten Angelic Choirs governing the celestial spheres, and the 72 Angels of the Shem HaMephorash derived from Exodus 14:19–21.
              </p>
            </div>

            {/* Ten Choirs Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#14110d] p-5 rounded-2xl border border-stone-800 space-y-4">
                <h3 className="font-serif text-lg font-bold text-amber-200 flex items-center gap-2 border-b border-stone-800 pb-2">
                  <Star className="w-4 h-4 text-[#d4af37]" />
                  <span>The Ten Angelic Choirs</span>
                </h3>
                <div className="space-y-2 text-xs">
                  {[
                    { choir: '1. Chaioth Ha-Qadesh', trans: 'Holy Living Creatures', seph: 'Kether', role: 'Sustain the primordial flame of life' },
                    { choir: '2. Auphanim', trans: 'Wheels of Heaven', seph: 'Chokmah', role: 'Drive cosmic revolution & planetary orbits' },
                    { choir: '3. Aralim', trans: 'Thrones / Mighty Ones', seph: 'Binah', role: 'Hold cosmic memory, time & boundary' },
                    { choir: '4. Chaschmalim', trans: 'Brilliant / Shining Ones', seph: 'Chesed', role: 'Pour forth divine benevolence & grace' },
                    { choir: '5. Seraphim', trans: 'Fiery Burning Serpents', seph: 'Geburah', role: 'Purge corruption with divine justice' },
                    { choir: '6. Malachim', trans: 'Kings / Royal Messengers', seph: 'Tiphareth', role: 'Channel solar beauty & Christic balance' },
                    { choir: '7. Elohim', trans: 'God-like Living Powers', seph: 'Netzach', role: 'Rule natural instincts, growth & victory' },
                    { choir: '8. Beni Elohim', trans: 'Sons of God', seph: 'Hod', role: 'Govern magical science, speech & intellect' },
                    { choir: '9. Kerubim', trans: 'The Strong / Guardians', seph: 'Yesod', role: 'Weave the astral foundation into physical form' },
                    { choir: '10. Ishim', trans: 'Men of Fire / Perfected Souls', seph: 'Malkuth', role: 'Illuminate physical humanity in Assiah' }
                  ].map((c) => (
                    <div key={c.choir} className="p-2.5 rounded-lg bg-black/40 border border-stone-800 flex items-start justify-between gap-3">
                      <div>
                        <strong className="text-amber-200 block">{c.choir}</strong>
                        <span className="text-stone-400 text-[11px]">{c.trans} — {c.role}</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-900 text-[#d4af37] shrink-0">
                        {c.seph}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* The 72 Angels of Shem HaMephorash Summary */}
              <div className="bg-[#14110d] p-5 rounded-2xl border border-stone-800 space-y-4">
                <h3 className="font-serif text-lg font-bold text-amber-200 flex items-center gap-2 border-b border-stone-800 pb-2">
                  <Scroll className="w-4 h-4 text-[#d4af37]" />
                  <span>The 72 Angels (Shem HaMephorash)</span>
                </h3>

                <div className="text-xs text-stone-300 space-y-3 leading-relaxed">
                  <p>
                    Derived by Kabbalists from <strong>Exodus 14:19, 20, and 21</strong>, each verse containing exactly <strong>72 Hebrew letters</strong>.
                  </p>
                  <div className="p-3 bg-black/60 rounded-xl border border-amber-500/20 font-mono text-[11px] text-amber-300">
                    Verse 19 (Right to Left) + Verse 20 (Left to Right) + Verse 21 (Right to Left) = 72 Three-Letter Divine Names + Divine Suffixes (-EL / -YAH).
                  </div>

                  <h4 className="font-bold text-amber-200 text-xs uppercase tracking-wider pt-2">
                    Key Shem Angels &amp; Domains
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>1. Vehuiah (והויה)</strong>
                      <span className="block text-stone-400">Subtle Will &amp; Illumination</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>2. Jeliel (יליאל)</strong>
                      <span className="block text-stone-400">Peace &amp; Marital Fidelity</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>3. Sitael (סיטאל)</strong>
                      <span className="block text-stone-400">Overcoming Adversity</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>4. Elemiah (עלמיאל)</strong>
                      <span className="block text-stone-400">Protection in Voyages</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>5. Mahasiah (מהשיה)</strong>
                      <span className="block text-stone-400">Healing &amp; High Sciences</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>6. Lelahel (ללהאל)</strong>
                      <span className="block text-stone-400">Love &amp; Artistic Inspiration</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>7. Achaiah (אכאיה)</strong>
                      <span className="block text-stone-400">Patience &amp; Secrets of Nature</span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-stone-800">
                      <strong>8. Cahetel (כהתאל)</strong>
                      <span className="block text-stone-400">Agricultural Blessings</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-400 italic pt-1">
                    Each pair of Shem angels rules over a 5-degree quinance of the Zodiac, mapping the 360-degree celestial sphere into 72 divine stations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ENOCHIAN MAGIC CORE SYSTEM */}
        {/* ========================================================================= */}
        {activeTab === 'enochian' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#1a140e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                Enochian Magic – The Core System of Dee &amp; Kelley
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                Received between 1582 and 1587 by Queen Elizabeth I's court philosopher Dr. John Dee and scryer Edward Kelley. The system encompasses an angelic tongue, the Sigillum Dei Aemeth, the Holy Table, Heptarchia Mystica, the Great Table with 4 Watchtowers, and 48 Angelical Calls across 30 Aethyrs.
              </p>
            </div>

            {/* 21-Letter Alphabet Chart */}
            <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                <div>
                  <h3 className="font-serif text-lg font-bold text-amber-200">
                    The 21-Letter Enochian Alphabet
                  </h3>
                  <p className="text-xs text-stone-400">
                    The celestial script delivered by the Archangel Ave to Edward Kelley.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#d4af37] px-2 py-1 bg-black/60 rounded border border-amber-500/20">
                  21 Holy Characters
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2.5">
                {ENOCHIAN_ALPHABET.map((l) => (
                  <div
                    key={l.name}
                    className="p-3 rounded-xl bg-black/50 border border-stone-800 hover:border-[#d4af37]/60 transition-colors text-center"
                  >
                    <span className="font-serif text-2xl text-amber-300 font-bold block">{l.letter}</span>
                    <strong className="text-xs text-stone-200 block mt-1">{l.name}</strong>
                    <span className="text-[10px] text-stone-400 block font-mono">“{l.meaning}”</span>
                    <span className="text-[9px] text-[#d4af37] block mt-1 font-mono">Val: {l.gem} • {l.phonetic}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* The Four Watchtowers Matrix */}
            <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="font-serif text-lg font-bold text-amber-200 flex items-center gap-2">
                <CompassIcon className="w-4 h-4 text-[#d4af37]" />
                <span>The Four Elemental Watchtowers &amp; Tablet of Union</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {WATCHTOWERS_DATA.map((w) => (
                  <div
                    key={w.element}
                    className="p-4 rounded-xl bg-black/40 border border-stone-800 space-y-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-sm" style={{ color: w.color }}>
                          {w.direction} ({w.element})
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black border border-stone-700 text-stone-300">
                          {w.tabletOfUnion.split(' ')[0]}
                        </span>
                      </div>

                      <div className="mt-2 pt-2 border-t border-stone-800 text-xs">
                        <span className="text-[10px] font-mono text-stone-400 block">Supreme God-Name:</span>
                        <strong className="font-mono text-amber-200 text-xs block">{w.supremeName}</strong>
                      </div>

                      <p className="text-[11px] text-stone-300 mt-2 leading-relaxed">
                        {w.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-800 text-[10px] font-mono text-stone-400">
                      Seniors: {w.seniors.slice(0, 3).join(', ')}...
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Thirty Aethyrs Directory Preview */}
            <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                <h3 className="font-serif text-lg font-bold text-amber-200">
                  The Thirty Aethyrs (LIL to TEX) &amp; 91 Governors
                </h3>
                <span className="text-xs text-stone-400">30 Aethyrs (Descending from Highest Light)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                {THIRTY_AETHYRS_SAMPLE.map((a) => (
                  <div key={a.name} className="p-3 rounded-xl bg-black/40 border border-stone-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-amber-300 font-mono text-sm">{a.num}. {a.name}</strong>
                    </div>
                    <p className="text-stone-300 text-[11px] font-medium">{a.nature}</p>
                    <span className="text-[10px] text-stone-400 font-mono block">Govs: {a.governors.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: NUMBER 781 & ARCHANGEL CASEIL (CASSIEL) */}
        {/* ========================================================================= */}
        {activeTab === 'caseil781' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#1c140e] to-stone-900 p-6 sm:p-8 rounded-2xl border border-[#d4af37]/40 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-[#d4af37] font-mono text-xs font-bold border border-amber-500/30">
                    Deep Numerical &amp; Angelic Treatise
                  </span>
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#d4af37] mt-2 mb-3">
                    The Mystical Number 781 &amp; Archangel Caseil (Cassiel)
                  </h2>
                  <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-3xl">
                    Archangel Caseil (Cassiel / Cafziel / כסיאל) is the Angel of Saturn (Shabbathai), bound to the supernal sphere of Binah (Understanding). Number 781 embodies sacred deliverance (Teshuah) through patience, discipline, and eternal cosmic law.
                  </p>
                </div>

                <button
                  onClick={() =>
                    speakText(
                      'The number 781 factors into 11 times 71, with a digital root of 7. In Hebrew Gematria, 781 equals Teshuah, meaning salvation and divine deliverance. Archangel Caseil, angel of Saturn and Binah, teaches spiritual endurance, silence, and steadfast contemplation.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-700 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Listen</span>
                </button>
              </div>
            </div>

            {/* Numerical Breakdown & Gematria Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#14110d] border border-stone-800 space-y-3">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] tracking-widest font-bold">1. Prime Factors</span>
                <h3 className="font-serif text-2xl font-bold text-amber-100">11 × 71 = 781</h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  <strong>11</strong> represents the magical number of transformation and hidden knowledge (Daath / Magick). <strong>71</strong> corresponds to the visionary depth of Binah and the council of elders. Their product anchors supernal fortitude.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#14110d] border border-stone-800 space-y-3">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] tracking-widest font-bold">2. Digital Root</span>
                <h3 className="font-serif text-2xl font-bold text-amber-100">7 + 8 + 1 = 16 → 7</h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  The digital root resolves directly to <strong>7 (The Sacred Heptad)</strong>, signifying the Seventh Day Sabbath rest, the seven planetary angels of the Heptarchia, and the completion of divine work in Saturnian stillness.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#14110d] border border-stone-800 space-y-3">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] tracking-widest font-bold">3. Gematria of Teshuah</span>
                <h3 className="font-serif text-2xl font-bold text-amber-100">תשועה = 781</h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Tav (400) + Shin (300) + Vav (6) + Ayin (70) + Heh (5) = <strong>781</strong>. Translated as <em>Salvation, Victory, Deliverance</em> through divine justice and endurance under trials.
                </p>
              </div>
            </div>

            {/* Archangel Caseil Dossier */}
            <div className="bg-[#14110d] p-6 sm:p-8 rounded-2xl border border-[#d4af37]/30 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-stone-800">
                <Shield className="w-6 h-6 text-[#d4af37]" />
                <div>
                  <h3 className="font-serif text-xl font-bold text-amber-100">
                    Archangel Caseil (Cassiel / Cafziel – קפציאל / כסיאל)
                  </h3>
                  <p className="text-xs text-stone-400">
                    Angel of Solitude, Tears, Time, and Unbending Preservation
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-stone-300 leading-relaxed">
                <div className="space-y-3">
                  <h4 className="font-bold text-amber-300 text-sm">Sphere &amp; Cosmic Office</h4>
                  <p>
                    In ancient angelic lore and the Sigillum Dei Aemeth, <strong>Caseil</strong> stands as the guardian of the Saturnian sphere (Shabbathai). Unlike swift martial or solar angels, Caseil represents the weight of eternity, the guardian of the threshold, and the silent watcher of tears shed in sincerity.
                  </p>
                  <p>
                    He is invoked when a seeker requires <strong>supreme patience, boundaries against chaos, discipline in solitary study, and deliverance (Teshuah = 781)</strong> from generational distress.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-bold text-amber-300 text-sm">Contemplative Practice</h4>
                  <ul className="space-y-2 list-disc pl-4 text-stone-300">
                    <li><strong>Hour of Invocation:</strong> Saturday (Saturn’s Day) during silent twilight.</li>
                    <li><strong>Symbols:</strong> The Hourglass, Lead, Obsidian Stone, Cypress, Dark Veil.</li>
                    <li><strong>Virtue:</strong> Fortitude, patience, contemplative silence, and deep reverence for divine decree.</li>
                    <li><strong>Meditation Key:</strong> Stillness of the mind, observing thoughts pass like clouds without attachment.</li>
                  </ul>
                </div>
              </div>

              {/* Interactive Gematria Calculator */}
              <div className="p-4 rounded-xl bg-black/60 border border-stone-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-sm text-amber-200 flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#d4af37]" />
                    <span>Hebrew Gematria Verification Box</span>
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">Enter Hebrew letters</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={gematriaInput}
                    onChange={(e) => setGematriaInput(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-amber-200 font-mono text-sm focus:outline-none focus:border-[#d4af37]"
                    placeholder="Enter Hebrew (e.g. תשועה)"
                  />
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded bg-amber-950/70 border border-amber-700 text-amber-200">
                      Value: <strong>{calculatedGematria.sum}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-stone-900 border border-stone-700 text-stone-300">
                      Digital Root: <strong>{calculatedGematria.root}</strong>
                    </span>
                    {calculatedGematria.sum === 781 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
                        ✦ Matches 781 (Teshuah / Salvation)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: GOLDEN DAWN CONTRIBUTIONS */}
        {/* ========================================================================= */}
        {activeTab === 'goldendawn' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#1a140e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                Golden Dawn Contributions &amp; Neo-Enochian System
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                In the late 19th century, the Hermetic Order of the Golden Dawn (Mathers, Westcott, Woodman) integrated Dee’s raw angelic conversations into a structured ceremonial system, establishing the Opening by Watchtower, pyramid truncated squares, and Enochian Chess.
              </p>
            </div>

            {/* Comparison Matrix: Dee Original vs Golden Dawn */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
                <h3 className="font-serif text-lg font-bold text-amber-200 pb-2 border-b border-stone-800">
                  Original Dee &amp; Kelley System (1582–1587)
                </h3>
                <ul className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Christian Esoteric Framework:</strong> Rooted in apocalyptic piety, biblical prophecy, and angelic conversations in Latin &amp; English.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Direct Scrying:</strong> Conducted via shew-stone and holy table; angels dictated tables letter-by-letter in retrograde.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Heptarchic Focus:</strong> Central emphasis on the Sevenfold Planetary Kings (Heptarchia Mystica) and geographical rulers of the Earth.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
                <h3 className="font-serif text-lg font-bold text-amber-200 pb-2 border-b border-stone-800">
                  Golden Dawn “Neo-Enochian” System (1888+)
                </h3>
                <ul className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Pyramid Square System:</strong> Transformed 2D letter cells into 3D truncated pyramids with elemental side colors and Egyptian godforms.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Grade Structure:</strong> Embedded Watchtower tablets into the Outer Order (Zelator Earth, Theoricus Air, Practicus Water, Philosophus Fire).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">✦</span>
                    <span><strong>Enochian Chess:</strong> 4-player elemental chess board used for complex divination and tactical astral projection.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Pyramid System & Enochian Chess Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-black/40 border border-stone-800 space-y-2.5 text-xs">
                <h4 className="font-serif font-bold text-sm text-amber-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#d4af37]" />
                  <span>The Truncated Pyramid System</span>
                </h4>
                <p className="text-stone-300 leading-relaxed">
                  Each letter square of the Great Table is conceived as a 4-sided pyramid with a truncated flat apex. The base represents the primary element; the sides represent astrological and planetary attributions; and the apex holds the Enochian letter in angelic gold.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-black/40 border border-stone-800 space-y-2.5 text-xs">
                <h4 className="font-serif font-bold text-sm text-amber-300 flex items-center gap-2">
                  <Feather className="w-4 h-4 text-[#d4af37]" />
                  <span>Enochian Chess (Rosicrucian Game)</span>
                </h4>
                <p className="text-stone-300 leading-relaxed">
                  A ceremonial four-player game played upon an 8×8 board formed from the Watchtowers. Pieces represent elemental kings, knights, and pawns, used both as a meditative oracle and as a training tool for astral movement.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: WATCHTOWER RITUAL MATERIAL */}
        {/* ========================================================================= */}
        {activeTab === 'ritual' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#1c140e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                    Ritual Material – Opening by Watchtower
                  </h2>
                  <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                    Both the traditional ceremonial invocation and the visualization-adapted astral temple version, complete with divine names, Senior calls, and step-by-step practitioner outlines.
                  </p>
                </div>

                <button
                  onClick={() =>
                    speakText(
                      'Opening by Watchtower. Phase One: Lesser Banishing Ritual of the Pentagram and Hexagram. Phase Two: Invocation of the Quarters: East ORO IBAH AOZPI, South OIP TEAA PDOCE, West EMPEH ARSEL GAIOL, North EMOR DIAL HECTEGA. Phase Three: Tablet of Union and Spirit equilibrium.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-900 text-amber-200 border border-amber-700 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Listen to Ritual Outline</span>
                </button>
              </div>
            </div>

            {/* Ritual Step-by-Step Flow */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#14110d] border border-stone-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] font-bold">Phase 1: Purification</span>
                <h4 className="font-serif font-bold text-sm text-amber-200">Banishings &amp; Center</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Perform the Lesser Banishing Ritual of the Pentagram (LBRP) and Hexagram (LBRH). Establish the sacred circle and center the mind upon Kether.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#14110d] border border-stone-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] font-bold">Phase 2: Quarters</span>
                <h4 className="font-serif font-bold text-sm text-amber-200">Opening the 4 Watchtowers</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Move East (Air: ORO IBAH AOZPI), South (Fire: OIP TEAA PDOCE), West (Water: EMPEH ARSEL GAIOL), North (Earth: EMOR DIAL HECTEGA) vibrating supreme names.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#14110d] border border-stone-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#d4af37] font-bold">Phase 3: Union &amp; Close</span>
                <h4 className="font-serif font-bold text-sm text-amber-200">Tablet of Union &amp; License</h4>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Vibrate the Spirit names: EXARP, HCOMA, NANTA, BITOM. Conduct quiet contemplation. Close with formal License to Depart and Banishing.
                </p>
              </div>
            </div>

            {/* Traditional Words & Visualization Dual Column */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Traditional Ceremonial Text */}
              <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                  <h3 className="font-serif text-base font-bold text-amber-200">
                    Traditional Ceremonial Wording
                  </h3>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        'East: In the Name and Spirit of ORO IBAH AOZPI, I invoke the Powers of Air!\nSouth: In the Name and Spirit of OIP TEAA PDOCE, I invoke the Powers of Fire!\nWest: In the Name and Spirit of EMPEH ARSEL GAIOL, I invoke the Powers of Water!\nNorth: In the Name and Spirit of EMOR DIAL HECTEGA, I invoke the Powers of Earth!\nSpirit: EXARP, HCOMA, NANTA, BITOM.',
                        'Traditional Wording'
                      )
                    }
                    className="text-xs text-stone-400 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>Copy Text</span>
                  </button>
                </div>

                <div className="space-y-3 font-mono text-xs text-stone-300 bg-black/50 p-4 rounded-xl border border-stone-800 leading-relaxed">
                  <p className="text-yellow-400 font-bold">
                    [EAST – AIR]: “In the Name and Spirit of ORO IBAH AOZPI, see the radiant gates of the East swing wide! Holy Seniors HABIORO and AAOZAIF, bring forth clear vision.”
                  </p>
                  <p className="text-red-400 font-bold">
                    [SOUTH – FIRE]: “In the Name and Spirit of OIP TEAA PDOCE, burn away all dross and fear! Holy Seniors EDLPRNAA and AAETPIO, awaken the divine will.”
                  </p>
                  <p className="text-blue-400 font-bold">
                    [WEST – WATER]: “In the Name and Spirit of EMPEH ARSEL GAIOL, unveil the waters of life! Holy Seniors SOAIZNT and ALHCTGA, reflect divine peace.”
                  </p>
                  <p className="text-emerald-400 font-bold">
                    [NORTH – EARTH]: “In the Name and Spirit of EMOR DIAL HECTEGA, anchor the sacred temple! Holy Seniors LAIDROM and AKZINOR, establish eternal foundation.”
                  </p>
                </div>
              </div>

              {/* Visualization-Adapted Astral Version */}
              <div className="bg-[#14110d] p-6 rounded-2xl border border-stone-800 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-800">
                  <h3 className="font-serif text-base font-bold text-amber-200">
                    Visualization-Adapted Astral Version
                  </h3>
                  <span className="text-xs text-[#d4af37] font-mono">For Mental Temple</span>
                </div>

                <div className="space-y-3 text-xs text-stone-300 leading-relaxed">
                  <p>
                    <strong>1. Grounding &amp; Pillar of Light:</strong> Close your eyes. Breathe deeply. Visualize a brilliant shaft of diamond light descending from Kether through your crown to your feet.
                  </p>
                  <p>
                    <strong>2. Astral Quarters:</strong> Project four golden pyramids at the four horizons of your mind. In the East, see golden dawn clouds. In the South, a roaring celestial hearth. In the West, a crystal blue sea. In the North, dark mountains crowned with stars.
                  </p>
                  <p>
                    <strong>3. Silent Invocation:</strong> Silently vibrate the god-names within your heart. Feel their distinct elemental resonance vibrating through your subtle nervous system without strain.
                  </p>
                  <p>
                    <strong>4. Peaceful Release:</strong> Thank the angelic guardians, breathe the light back into your solar center (Tiphareth), and ground fully in physical reality.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: FULL ARCHIVE HIERARCHY */}
        {/* ========================================================================= */}
        {activeTab === 'hierarchy' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-stone-900 via-[#18130e] to-stone-900 p-6 rounded-2xl border border-[#d4af37]/30 shadow-lg">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37] mb-2">
                Hierarchical Archive Structure &amp; Master Index
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed max-w-3xl">
                A complete library architecture organizing all Qabalistic and Enochian topics from primordial metaphysical foundations down to practical ethical frameworks and interactive tools.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ARCHIVE_HIERARCHY.map((h) => (
                <div
                  key={h.section}
                  className="bg-[#14110d] p-5 rounded-2xl border border-stone-800 space-y-3 hover:border-[#d4af37]/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-amber-200">
                      {h.section}
                    </h3>
                    <span className="text-[10px] font-mono text-stone-400">Section Module</span>
                  </div>
                  <span className="text-xs text-[#d4af37] font-medium block">{h.subtitle}</span>

                  <ul className="space-y-1.5 text-xs text-stone-300 pl-4 list-disc marker:text-[#d4af37]">
                    {h.topics.map((t, idx) => (
                      <li key={idx} className="leading-relaxed">{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Copy Notification Toast */}
      {copiedNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 border border-[#d4af37] px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold text-amber-200 animate-in fade-in slide-in-from-bottom-3">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Copied {copiedNotification} to clipboard</span>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-black/90 border-t border-stone-800/80 py-8 px-4 sm:px-8 text-center text-xs text-stone-500">
        <p className="font-serif text-stone-300 font-semibold mb-1">
          Consolidated Enochian &amp; Qabalah Archive
        </p>
        <p>
          Formulated for sincere spiritual exploration, historical accuracy, and mystical contemplation.
        </p>
      </footer>
    </div>
  );
};
