import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  X, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2,
  Compass, 
  Sparkles, 
  Layers, 
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Info,
  MapPin,
  Check,
  Radio,
  Headphones,
  Eye,
  ZoomIn,
  ZoomOut,
  Navigation,
  Move
} from 'lucide-react';
import * as THREE from 'three';
import { MuseumFloorPlanOverlay } from './MuseumFloorPlanOverlay';
import { triggerPortalTransition } from './PortalVortexOverlay';

export interface MuseumLoreItem {
  id: number;
  title: string;
  content: string;
  author: string;
  thumbnail: string;
  fallbackThumbnail?: string;
  room: 'medieval' | 'renaissance' | 'modern' | 'grok' | 'holyland' | 'enoch';
  narration: string;
  date?: string;
}

export const CODEX_MUSEUM_LORE: MuseumLoreItem[] = [
  // 1. MEDIEVAL HALL
  {
    id: 0,
    title: "Book of Kells",
    content: "Created around 800 AD in Ireland — the most famous illuminated manuscript in the world, featuring breathtaking Celtic knotwork, iconic Chi-Rho monograms, and vibrant mineral pigments.",
    author: "Monastery of Iona / Kells, Ireland",
    date: "c. 800 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/KellsFol032vChristEnthroned.jpg/500px-KellsFol032vChristEnthroned.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80",
    room: "medieval",
    narration: "The Book of Kells is a masterpiece of Insular illumination, written on vellum by master Celtic scribes with mineral pigments."
  },
  {
    id: 1,
    title: "Lindisfarne Gospels",
    content: "Created around 715–720 AD on Holy Island by Bishop Eadfrith in honor of St. Cuthbert. A spectacular fusion of Anglo-Saxon, Celtic, and Mediterranean artistic traditions.",
    author: "Eadfrith, Bishop of Lindisfarne",
    date: "c. 715–720 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/LindisfarneFol27rIncipitMatt.jpg/500px-LindisfarneFol27rIncipitMatt.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80",
    room: "medieval",
    narration: "The Lindisfarne Gospels blend intricate carpet pages and Latin scripture on the edge of the North Sea."
  },
  {
    id: 2,
    title: "Codex Aureus of St. Emmeram",
    content: "Written entirely in shimmering gold ink upon purple-dyed royal vellum for Holy Roman Emperor Charles the Bald, featuring an ornate jeweled golden treasure binding.",
    author: "Monastery of St. Emmeram, Regensburg",
    date: "c. 870 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Codex_Aureus_St._Emmeram_Cover.jpg/500px-Codex_Aureus_St._Emmeram_Cover.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1532012164546-f432f2e3dd48?auto=format&fit=crop&w=1200&q=80",
    room: "medieval",
    narration: "One of the most luxurious books ever created in the Carolingian Renaissance, reflecting imperial majesty with golden ink and purple vellum."
  },

  // 2. RENAISSANCE GALLERY
  {
    id: 3,
    title: "Hours of Catherine of Cleves",
    content: "A 15th-century Dutch devotional masterpiece containing 157 extraordinary miniature paintings with innovative border illuminations of coins, birdcages, fish, and pretzels.",
    author: "Master of Catherine of Cleves, Utrecht",
    date: "c. 1440 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Catherine_of_Cleves_-_Hours_of_Catherine_of_Cleves_-_Feeding_the_hungry.jpg/500px-Catherine_of_Cleves_-_Hours_of_Catherine_of_Cleves_-_Feeding_the_hungry.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    room: "renaissance",
    narration: "The greatest Dutch illuminated manuscript ever made, combining intimate prayer with vivid everyday realism."
  },
  {
    id: 4,
    title: "Très Riches Heures du Duc de Berry",
    content: "The pinnacle of the International Gothic style created by the Limbourg Brothers, featuring famous astrological zodiac arches, medieval castles, and royal seasonal festivities.",
    author: "Limbourg Brothers for John, Duke of Berry",
    date: "c. 1412–1416 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Les_Tr%C3%A8s_Riches_Heures_du_duc_de_Berry_mai.jpg/500px-Les_Tr%C3%A8s_Riches_Heures_du_duc_de_Berry_mai.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80",
    room: "renaissance",
    narration: "The most famous book of hours in human history, capturing the seasons and royal court life with luminous lapis lazuli pigments."
  },
  {
    id: 5,
    title: "Gutenberg 42-Line Bible",
    content: "The first major book printed in the West using movable metal type, marking the dawn of the Information Age and mass textual dissemination.",
    author: "Johannes Gutenberg, Mainz, Germany",
    date: "c. 1455 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg/500px-Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=80",
    room: "renaissance",
    narration: "Gutenberg's 42-Line Bible transformed human literacy forever, inaugurating the printing press revolution."
  },

  // 3. MODERN CODEX WING
  {
    id: 6,
    title: "Codex Sinaiticus",
    content: "Written in Greek uncial script in the 4th century, it is one of the four great Christian uncial codices and the oldest substantially complete New Testament known.",
    author: "Monastery of Saint Catherine, Mount Sinai",
    date: "4th century AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Codex_Sinaiticus_Matthew_6,4-32.JPG/500px-Codex_Sinaiticus_Matthew_6,4-32.JPG",
    fallbackThumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    room: "modern",
    narration: "Codex Sinaiticus revolutionized modern textual criticism, preserving pristine 4th-century parchment variants at the foot of Mount Sinai."
  },
  {
    id: 7,
    title: "Codex Vaticanus Graecus 1209",
    content: "One of the most valuable manuscripts of the Greek Bible in the world, housed in the Vatican Apostolic Library since at least the 15th century.",
    author: "Alexandrian or Caesarean Scribes",
    date: "c. 300–325 AD",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Codex_Vaticanus_B%2C_2Thess._3%2C11-18%2C_Hebr._1%2C1-2%2C2.jpg/500px-Codex_Vaticanus_B%2C_2Thess._3%2C11-18%2C_Hebr._1%2C1-2%2C2.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
    room: "modern",
    narration: "Codex Vaticanus 1209 is a cornerstone of biblical paleography, preserved for centuries in the sovereign vaults of Rome."
  },

  // 4. GROK'S CABINET OF CURIOSITIES
  {
    id: 8,
    title: "Antikythera Mechanism",
    content: "An ancient Greek mechanical computer used to predict astronomical positions and eclipses for calendrical purposes, featuring over 30 precision bronze gears.",
    author: "Ancient Greece / Rhodes",
    date: "c. 150–100 BCE",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Antikythera_mechanism_fragment.jpg/500px-Antikythera_mechanism_fragment.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    room: "grok",
    narration: "The direct mechanical ancestor of every computing machine on Earth, discovered inside an Aegean shipwreck."
  },
  {
    id: 9,
    title: "Voynich Manuscript",
    content: "An illustrated codex written in an undeciphered cipher script. Carbon dated to the early 15th century, featuring cosmic star charts, unidentified herbs, and balneological diagrams.",
    author: "Unknown Alchemical Scribe",
    date: "Early 15th century",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Voynich_Manuscript_%28page_32r%29.jpg/500px-Voynich_Manuscript_%28page_32r%29.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1200&q=80",
    room: "grok",
    narration: "The ultimate cryptographic and botanical mystery that has resisted decryption from Alan Turing to modern AI."
  },
  {
    id: 10,
    title: "Codex Gigas (Devil's Bible)",
    content: "The largest surviving medieval manuscript in the world, measuring nearly one meter tall. Legend recounts a monk who wrote it in a single night with demonic assistance.",
    author: "Podlažice Benedictine Monastery, Bohemia",
    date: "Early 13th century",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Codex_Gigas_open.jpg/500px-Codex_Gigas_open.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1532012164546-f432f2e3dd48?auto=format&fit=crop&w=1200&q=80",
    room: "grok",
    narration: "A colossal codex containing the complete Latin Bible, encyclopedias, magical spells, and the famous portrait of Lucifer."
  },
  {
    id: 11,
    title: "Ada Lovelace's Algorithm (Note G)",
    content: "Contains 'Note G', the world's first published computer algorithm intended for execution on Charles Babbage's mechanical Analytical Engine.",
    author: "Ada Lovelace, Countess of Lovelace",
    date: "1843",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Ada_Lovelace_portrait.jpg/500px-Ada_Lovelace_portrait.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    room: "grok",
    narration: "The foundational spark of software: Lovelace foresaw that computing engines could compose music, manipulate symbols, and weave algebraic patterns."
  },
  {
    id: 12,
    title: "Newton's Alchemical Papers",
    content: "Sir Isaac Newton's private manuscript notebooks detailing decades of laboratory experiments seeking the Philosopher's Stone, transmutation, and sacred biblical chronology.",
    author: "Sir Isaac Newton, Cambridge",
    date: "Late 17th century",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Newton%27s_notes_on_the_Principia.jpg/500px-Newton%27s_notes_on_the_Principia.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    room: "grok",
    narration: "The intellect that formulated calculus and universal gravitation spent four decades experimenting with the celestial fire of transmutation."
  },

  // 5. HOLY LAND & QUMRAN SANCTUARY
  {
    id: 13,
    title: "Qumran Caves 4Q201 (Book of Enoch)",
    content: "Discovered in the limestone caves overlooking the Dead Sea, preserving the ancient Aramaic fragments of the Book of the Watchers and the celestial solar calendar.",
    author: "Qumran Essene Community, Judaean Desert",
    date: "2nd century BCE",
    thumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    fallbackThumbnail: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80",
    room: "holyland",
    narration: "The pivotal Judaean desert discovery connecting Hebrew prophetic traditions with ancient apocalyptic cosmology."
  },
  {
    id: 14,
    title: "Great Isaiah Scroll (1QIsa-a)",
    content: "The best-preserved biblical scroll found in Cave 1 at Qumran, containing the complete Hebrew text of the Book of Isaiah on seventeen parchment sheets sewn end-to-end.",
    author: "Dead Sea Scrolls Scribes",
    date: "c. 125 BCE",
    thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Great_Isaiah_Scroll_Chapter_53_-_discovery_of_Dead_Sea_Scrolls.jpg/500px-Great_Isaiah_Scroll_Chapter_53_-_discovery_of_Dead_Sea_Scrolls.jpg",
    fallbackThumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80",
    room: "holyland",
    narration: "The complete 24-foot Great Isaiah Scroll, proving the astonishing preservation of biblical texts across two millennia."
  },
  {
    id: 15,
    title: "Sea of Galilee & Mount of Beatitudes",
    content: "The sacred biblical terrain where the Sermon on the Mount echoed across the water, setting forth the eight beatitudes of peace, mercy, and righteousness.",
    author: "Galilee Region, Holy Land",
    date: "1st century",
    thumbnail: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
    fallbackThumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    room: "holyland",
    narration: "Walking the geographic cradle of biblical history where ancient pathways meet timeless scripture."
  },

  // 6. ENOCHIAN STAR VAULT
  {
    id: 16,
    title: "1 Enoch: The Book of the Watchers",
    content: "Chapters 1–36 describing Enoch's cosmic ascent into heaven, the fall of the Watchers led by Shemyaza and Azazel upon Mount Hermon, and the divine throne room.",
    author: "Ancient Enochic Scribes • Ge'ez & Aramaic",
    date: "c. 300–200 BCE",
    thumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    fallbackThumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
    room: "enoch",
    narration: "The Book of the Watchers details the heavenly ascent of Enoch and the celestial judgments revealed by the Archangel Michael."
  },
  {
    id: 17,
    title: "1 Enoch: The Astronomical Book",
    content: "Chapters 72–82 dictated by the Archangel Uriel, setting forth the 364-day solar calendar, the six eastern and western heavenly gates, and the cycles of the moon.",
    author: "Archangel Uriel to Enoch • Qumran 4Q208–4Q211",
    date: "c. 3rd century BCE",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    fallbackThumbnail: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
    room: "enoch",
    narration: "The Astronomical Book maps the solar portals and cosmic gears that govern day, night, and celestial seasons."
  },
  {
    id: 18,
    title: "1 Enoch: The Epistle & Apocalypse of Weeks",
    content: "Chapters 91–108 containing the ten-week historical apocalypse, the celestial balance of righteousness, and Enoch's final testament to his son Methuselah.",
    author: "Patriarch Enoch • Ethiopic Tradition",
    date: "c. 2nd century BCE",
    thumbnail: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    fallbackThumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80",
    room: "enoch",
    narration: "The Apocalypse of Weeks foretells the unfolding of world ages and the eternal triumph of divine wisdom."
  }
];

export const MUSEUM_ROOMS: Record<string, { name: string; accentColor: string; wallColor: number; floorColor: number; description: string }> = {
  medieval: {
    name: "Medieval Great Hall",
    accentColor: "#d4af37",
    wallColor: 0x221f1a,
    floorColor: 0x171512,
    description: "Insular Celtic illuminations, Carolingian purple vellum, and golden monastic scriptoria."
  },
  renaissance: {
    name: "Renaissance Gallery",
    accentColor: "#38bdf8",
    wallColor: 0x1a2634,
    floorColor: 0x111c27,
    description: "Books of Hours, Flemish lapis lazuli pigments, and Gutenberg movable type."
  },
  modern: {
    name: "Modern Codex Wing",
    accentColor: "#00d9ff",
    wallColor: 0x161e2e,
    floorColor: 0x0f1520,
    description: "Major 4th-century uncial codices, textual archaeology, and biblical recovery."
  },
  grok: {
    name: "Grok's Curiosities",
    accentColor: "#a855f7",
    wallColor: 0x171324,
    floorColor: 0x0e0b16,
    description: "The Voynich cipher, the Devil's Bible, ancient computers, and Lovelace's algorithm."
  },
  holyland: {
    name: "Holy Land & Qumran",
    accentColor: "#e67e22",
    wallColor: 0x251c14,
    floorColor: 0x17100b,
    description: "Qumran limestone caves, Dead Sea Scrolls, Great Isaiah Scroll, and Sea of Galilee."
  },
  enoch: {
    name: "Enochian Star Vault",
    accentColor: "#f59e0b",
    wallColor: 0x241d16,
    floorColor: 0x16110c,
    description: "The 364-day Solar Portals, Watcher Hierarchies, and Ethiopic Ge'ez Facsimiles."
  }
};

// Spatial Room Chime Frequencies (Hz) for Harmonic Web Audio Synthesis
export const CHIME_FREQUENCIES_BY_ROOM: Record<string, number[]> = {
  medieval: [523.25, 659.25, 783.99, 1046.50], // C5, E5, G5, C6 (Cathedral Golden Bell)
  renaissance: [587.33, 739.99, 880.00, 1174.66], // D5, F#5, A5, D6 (Lapis Lazuli Shimmer)
  modern: [659.25, 830.61, 987.77, 1318.51], // E5, G#5, B5, E6 (Cyan Crystal Uncial)
  grok: [440.00, 554.37, 659.25, 880.00, 1108.73], // A4, C#5, E5, A5, C#6 (Curiosity Mystery Bell)
  holyland: [432.00, 540.00, 648.00, 864.00], // Sacred 432Hz Pythagorean Series
  enoch: [528.00, 660.00, 792.00, 1056.00] // 528Hz Solfeggio Celestial Transformation
};

interface CodexMuseumProProps {
  onClose: () => void;
  onLaunchAR?: () => void;
}

export function CodexMuseumPro({ onClose, onLaunchAR }: CodexMuseumProProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [currentRoom, setCurrentRoom] = useState<string>('medieval');
  const [isSlideshowOpen, setIsSlideshowOpen] = useState<boolean>(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isVRSupported, setIsVRSupported] = useState<boolean>(false);
  const [isARSupported, setIsARSupported] = useState<boolean>(false);
  const [hoveredArtifact, setHoveredArtifact] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [audioFeedbackActive, setAudioFeedbackActive] = useState<boolean>(false);
  const [isOrbiting, setIsOrbiting] = useState<boolean>(false);
  const [imageZoomActive, setImageZoomActive] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Fullscreen Toggle Handler (Native Fullscreen + In-App Fallback)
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

  // Three.js scene refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const artifactsRef = useRef<Array<{ id: number; mesh: THREE.Group; pedestal: THREE.Mesh; label: THREE.Sprite }>>([]);
  const teleportPadsRef = useRef<Array<{ mesh: THREE.Mesh; label: THREE.Sprite; targetRoom: string }>>([]);

  // Camera Orbit & Navigation State
  const cameraAngleRef = useRef<{ yaw: number; pitch: number; distance: number; targetX: number; targetZ: number }>({
    yaw: 0,
    pitch: 0.12,
    distance: 8.5,
    targetX: 0,
    targetZ: 0
  });
  const isPointerDownRef = useRef<boolean>(false);
  const prevPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hasDraggedRef = useRef<boolean>(false);

  // Web Audio API context ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Lazy initialize / get AudioContext on user interaction
  const getAudioContext = useCallback((): AudioContext | null => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtxClass) {
          audioCtxRef.current = new AudioCtxClass();
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
      return null;
    }
  }, []);

  /**
   * Synthesize Subtle Spatial Audio Feedback ('Chime' & 'Whoosh' Warp Effect)
   */
  const playTeleportSpatialAudio = useCallback((targetRoomKey: string, sourcePos?: { x: number; y: number; z: number }) => {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      setAudioFeedbackActive(true);
      setTimeout(() => setAudioFeedbackActive(false), 1400);

      // Dynamics Compressor
      const masterCompressor = ctx.createDynamicsCompressor();
      masterCompressor.threshold.setValueAtTime(-18, now);
      masterCompressor.knee.setValueAtTime(12, now);
      masterCompressor.ratio.setValueAtTime(4, now);
      masterCompressor.attack.setValueAtTime(0.003, now);
      masterCompressor.release.setValueAtTime(0.25, now);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.7, now);

      masterCompressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Spatial 3D Panner Node
      let spatialNode: AudioNode = masterCompressor;
      if (ctx.createPanner) {
        try {
          const panner = ctx.createPanner();
          panner.panningModel = 'HRTF';
          panner.distanceModel = 'inverse';
          panner.refDistance = 2.0;
          panner.maxDistance = 45;

          const posX = sourcePos?.x ?? 0;
          const posY = sourcePos?.y ?? 1.5;
          const posZ = sourcePos?.z ?? -2.5;

          if (panner.positionX) {
            panner.positionX.setValueAtTime(posX, now);
            panner.positionY.setValueAtTime(posY, now);
            panner.positionZ.setValueAtTime(posZ, now);
          } else {
            panner.setPosition(posX, posY, posZ);
          }

          panner.connect(masterCompressor);
          spatialNode = panner;
        } catch {
          spatialNode = masterCompressor;
        }
      }

      // Cathedral Echo / Delay
      const delayNode = ctx.createDelay();
      delayNode.delayTime.setValueAtTime(0.09, now);
      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.28, now);
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(3400, now);

      delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayFilter.connect(spatialNode);

      // Air Whoosh / Warp Portal Surge
      const bufferLength = Math.floor(ctx.sampleRate * 0.7);
      const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferLength; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLength * 0.5));
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.Q.setValueAtTime(4.0, now);
      noiseFilter.frequency.setValueAtTime(160, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(1700, now + 0.2);
      noiseFilter.frequency.exponentialRampToValueAtTime(120, now + 0.68);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.3, now + 0.15);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(spatialNode);

      noiseSource.start(now);
      noiseSource.stop(now + 0.7);

      // Resonant Harmonic Chimes
      const frequencies = CHIME_FREQUENCIES_BY_ROOM[targetRoomKey] || [523.25, 659.25, 783.99, 1046.50];

      frequencies.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        const startTime = now + index * 0.045;

        osc.type = index % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.detune.setValueAtTime((index - 1.5) * 4.0, startTime);

        oscGain.gain.setValueAtTime(0.0001, startTime);
        oscGain.gain.exponentialRampToValueAtTime(0.22 / (index + 1), startTime + 0.016);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.5);

        osc.connect(oscGain);
        oscGain.connect(spatialNode);
        oscGain.connect(delayNode);

        osc.start(startTime);
        osc.stop(startTime + 1.55);
      });

    } catch (err) {
      console.warn('Spatial audio synthesis error:', err);
    }
  }, [soundEnabled, getAudioContext]);

  // Audio speech narration
  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Open Slideshow Modal
  const openSlideshow = (index = 0) => {
    setCurrentSlideIndex(index);
    setIsSlideshowOpen(true);
    setImageZoomActive(false);
    const item = CODEX_MUSEUM_LORE[index];
    if (item) {
      setTimeout(() => speak(item.narration), 400);
    }
  };

  const closeSlideshow = () => {
    setIsSlideshowOpen(false);
    setImageZoomActive(false);
    stopSpeaking();
  };

  // Switch Rooms, trigger Spatial Audio, & rebuild Three.js Environment
  const switchRoom = useCallback((roomKey: string, sourcePos?: { x: number; y: number; z: number }) => {
    playTeleportSpatialAudio(roomKey, sourcePos);

    const roomConfig = MUSEUM_ROOMS[roomKey] || MUSEUM_ROOMS.medieval;
    triggerPortalTransition({
      title: `Warping to ${roomConfig.name}`,
      subtitle: roomConfig.description,
      color: roomConfig.accentColor
    });

    setCurrentRoom(roomKey);
    // Reset camera orientation on room switch
    cameraAngleRef.current.yaw = 0;
    cameraAngleRef.current.pitch = 0.12;
    cameraAngleRef.current.distance = 8.5;

    const scene = sceneRef.current;
    if (!scene) return;

    // Clear old room elements
    const toRemove: THREE.Object3D[] = [];
    scene.children.forEach((child) => {
      if (child.userData?.isEnvironment || child.userData?.isPad || child.userData?.isArtifact || child.userData?.isParticle) {
        toRemove.push(child);
      }
    });
    toRemove.forEach((obj) => scene.remove(obj));

    artifactsRef.current = [];
    teleportPadsRef.current = [];

    // 1. Room Shell (Floor, Ceiling, Walls)
    const floorGeo = new THREE.PlaneGeometry(54, 54, 24, 24);
    const floorMat = new THREE.MeshStandardMaterial({ 
      color: roomConfig.floorColor, 
      roughness: 0.65, 
      metalness: 0.25 
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.userData.isEnvironment = true;
    scene.add(floor);

    // Floor Grid Ring Accent
    const gridHelper = new THREE.GridHelper(50, 25, new THREE.Color(roomConfig.accentColor), 0x333333);
    gridHelper.position.y = 0.01;
    gridHelper.userData.isEnvironment = true;
    scene.add(gridHelper);

    const wallMat = new THREE.MeshStandardMaterial({ 
      color: roomConfig.wallColor, 
      roughness: 0.85,
      metalness: 0.15
    });
    
    // Back wall
    const back = new THREE.Mesh(new THREE.PlaneGeometry(54, 18), wallMat);
    back.position.set(0, 9, -24);
    back.userData.isEnvironment = true;
    scene.add(back);

    // Left wall
    const left = new THREE.Mesh(new THREE.PlaneGeometry(54, 18), wallMat);
    left.position.set(-27, 9, 0);
    left.rotation.y = Math.PI / 2;
    left.userData.isEnvironment = true;
    scene.add(left);

    // Right wall
    const right = new THREE.Mesh(new THREE.PlaneGeometry(54, 18), wallMat);
    right.position.set(27, 9, 0);
    right.rotation.y = -Math.PI / 2;
    right.userData.isEnvironment = true;
    scene.add(right);

    // Front wall
    const front = new THREE.Mesh(new THREE.PlaneGeometry(54, 18), wallMat);
    front.position.set(0, 9, 27);
    front.rotation.y = Math.PI;
    front.userData.isEnvironment = true;
    scene.add(front);

    // Ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), wallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 18;
    ceiling.userData.isEnvironment = true;
    scene.add(ceiling);

    // Architectural Pillars in Corners
    const pillarPositions = [
      { x: -20, z: -18 },
      { x: 20, z: -18 },
      { x: -20, z: 18 },
      { x: 20, z: 18 }
    ];
    const pillarGeo = new THREE.CylinderGeometry(0.75, 0.9, 18, 16);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x3a352e,
      roughness: 0.5,
      metalness: 0.3
    });
    pillarPositions.forEach((pos) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(pos.x, 9, pos.z);
      pillar.userData.isEnvironment = true;
      scene.add(pillar);
    });

    // Dynamic Point Lights matching room theme
    const centerLight = new THREE.PointLight(new THREE.Color(roomConfig.accentColor), 2.5, 36);
    centerLight.position.set(0, 8, 0);
    centerLight.userData.isEnvironment = true;
    scene.add(centerLight);

    const warmAmbient = new THREE.PointLight(0xfff3d6, 1.4, 25);
    warmAmbient.position.set(0, 4, -4);
    warmAmbient.userData.isEnvironment = true;
    scene.add(warmAmbient);

    // 2. Generate Room Artifacts
    const filteredLore = CODEX_MUSEUM_LORE.filter((m) => m.room === roomKey);
    const positions = [
      { x: -8, z: -7 },
      { x: 0, z: -8.5 },
      { x: 8, z: -7 },
      { x: -7.5, z: 5 },
      { x: 7.5, z: 5 },
      { x: 0, z: 7.5 }
    ];

    filteredLore.forEach((lore, i) => {
      const pos = positions[i] || { x: (i - 1) * 6, z: -4 };

      // Pedestal Base
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.6, 2.0, 32),
        new THREE.MeshStandardMaterial({
          color: 0x24201c,
          roughness: 0.45,
          metalness: 0.4
        })
      );
      pedestal.position.set(pos.x, 1.0, pos.z);
      pedestal.userData = { isArtifact: true, artifactId: lore.id };
      scene.add(pedestal);

      // Gold Trim on Pedestal Rim
      const rimGeo = new THREE.TorusGeometry(1.42, 0.04, 12, 32);
      const rimMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(roomConfig.accentColor),
        metalness: 0.9,
        roughness: 0.2
      });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(pos.x, 2.0, pos.z);
      rim.userData = { isArtifact: true, artifactId: lore.id };
      scene.add(rim);

      // 3D Manuscript Book Model
      const bookGroup = new THREE.Group();
      const coverColor = roomKey === 'grok' ? 0x221a35 : roomKey === 'holyland' ? 0x6e4726 : 0x8b4513;
      const trimColor = new THREE.Color(roomConfig.accentColor).getHex();

      // Leather Cover
      bookGroup.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 0.14, 1.7),
          new THREE.MeshStandardMaterial({ color: coverColor, roughness: 0.4 })
        )
      );
      // Spine
      bookGroup.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.15, 1.72),
          new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.3 })
        )
      );
      // Gold Filigree Accent
      bookGroup.add(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.32, 0.02, 1.72),
          new THREE.MeshStandardMaterial({ color: trimColor, metalness: 0.9, roughness: 0.2 })
        )
      );
      // Parchment Pages
      for (let p = 0; p < 4; p++) {
        const page = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.01, 1.55),
          new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.85 })
        );
        page.position.y = 0.02 + p * 0.016;
        bookGroup.add(page);
      }

      bookGroup.position.set(pos.x, 2.3, pos.z);
      bookGroup.rotation.x = 0.25;
      bookGroup.userData = {
        isArtifact: true,
        artifactId: lore.id,
        floatOffset: i * 1.1
      };
      scene.add(bookGroup);

      // Floating Title Sprite Label (High-DPI Canvas texture)
      const labelCanvas = document.createElement('canvas');
      const lCtx = labelCanvas.getContext('2d');
      if (lCtx) {
        labelCanvas.width = 640;
        labelCanvas.height = 140;
        
        // Background rounded pill
        lCtx.fillStyle = 'rgba(12, 12, 16, 0.92)';
        lCtx.roundRect ? lCtx.roundRect(10, 10, 620, 120, 24) : lCtx.fillRect(10, 10, 620, 120);
        lCtx.fill();

        // Border
        lCtx.strokeStyle = roomConfig.accentColor;
        lCtx.lineWidth = 4;
        lCtx.roundRect ? lCtx.roundRect(10, 10, 620, 120, 24) : lCtx.strokeRect(10, 10, 620, 120);
        lCtx.stroke();

        // Title text
        lCtx.fillStyle = '#ffffff';
        lCtx.font = 'bold 36px "Playfair Display", Georgia, serif';
        lCtx.textAlign = 'center';
        lCtx.fillText(lore.title, 320, 62);

        // Date & click hint
        lCtx.fillStyle = roomConfig.accentColor;
        lCtx.font = '600 22px Inter, sans-serif';
        lCtx.fillText(`${lore.date || 'Sacred Manuscript'} • Click to Inspect`, 320, 100);
      }

      const labelSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(labelCanvas), transparent: true })
      );
      labelSprite.scale.set(4.0, 0.88, 1);
      labelSprite.position.set(pos.x, 3.85, pos.z);
      labelSprite.userData = { isArtifact: true, artifactId: lore.id };
      scene.add(labelSprite);

      artifactsRef.current.push({
        id: lore.id,
        mesh: bookGroup,
        pedestal,
        label: labelSprite
      });
    });

    // 3. Teleport Navigation Portals to other wings
    const pads = [
      { x: -16, z: 0, target: 'renaissance', label: '→ Renaissance Gallery' },
      { x: 16, z: 0, target: 'modern', label: '→ Modern Codex Wing' },
      { x: 0, z: -17, target: 'grok', label: "→ Grok's Curiosities" },
      { x: 0, z: 17, target: 'holyland', label: '→ Holy Land Sanctuary' },
      { x: 14, z: -14, target: 'enoch', label: '→ Enochian Star Vault' },
      { x: -14, z: 14, target: 'medieval', label: '→ Medieval Great Hall' }
    ].filter((p) => p.target !== roomKey);

    pads.forEach((p) => {
      const padTargetConfig = MUSEUM_ROOMS[p.target] || MUSEUM_ROOMS.medieval;
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(2.0, 2.0, 0.16, 36),
        new THREE.MeshStandardMaterial({
          color: 0x1a1a20,
          emissive: new THREE.Color(padTargetConfig.accentColor).multiplyScalar(0.4),
          roughness: 0.3,
          metalness: 0.6
        })
      );
      pad.position.set(p.x, 0.08, p.z);
      pad.userData = { isPad: true, targetRoom: p.target, padPos: { x: p.x, y: 0.08, z: p.z } };
      scene.add(pad);

      // Glowing Portal Label
      const pCanvas = document.createElement('canvas');
      const pCtx = pCanvas.getContext('2d');
      if (pCtx) {
        pCanvas.width = 500;
        pCanvas.height = 90;
        pCtx.fillStyle = 'rgba(8, 8, 12, 0.88)';
        pCtx.roundRect ? pCtx.roundRect(8, 8, 484, 74, 18) : pCtx.fillRect(8, 8, 484, 74);
        pCtx.fill();

        pCtx.strokeStyle = padTargetConfig.accentColor;
        pCtx.lineWidth = 3;
        pCtx.roundRect ? pCtx.roundRect(8, 8, 484, 74, 18) : pCtx.strokeRect(8, 8, 484, 74);
        pCtx.stroke();

        pCtx.fillStyle = padTargetConfig.accentColor;
        pCtx.font = 'bold 24px Inter, sans-serif';
        pCtx.textAlign = 'center';
        pCtx.fillText(p.label, 250, 52);
      }

      const pSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(pCanvas), transparent: true })
      );
      pSprite.scale.set(3.8, 0.68, 1);
      pSprite.position.set(p.x, 2.3, p.z);
      pSprite.userData = { isPad: true, targetRoom: p.target, padPos: { x: p.x, y: 0.08, z: p.z } };
      scene.add(pSprite);

      teleportPadsRef.current.push({ mesh: pad, label: pSprite, targetRoom: p.target });
    });

    // 4. Subtle Celestial Dust Motes (Floating particles)
    const particleCount = 75;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 44;
      particlePositions[i + 1] = Math.random() * 14 + 0.5;
      particlePositions[i + 2] = (Math.random() - 0.5) * 44;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(roomConfig.accentColor),
      size: 0.14,
      transparent: true,
      opacity: 0.65
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.userData = { isParticle: true };
    scene.add(particles);

  }, [playTeleportSpatialAudio]);

  const switchRoomRef = useRef(switchRoom);
  useEffect(() => {
    switchRoomRef.current = switchRoom;
  }, [switchRoom]);

  const openSlideshowRef = useRef(openSlideshow);
  useEffect(() => {
    openSlideshowRef.current = openSlideshow;
  }, [openSlideshow]);

  const isSlideshowOpenRef = useRef(isSlideshowOpen);
  useEffect(() => {
    isSlideshowOpenRef.current = isSlideshowOpen;
  }, [isSlideshowOpen]);

  // Initialize WebGL Three.js Scene & Interactive Orbit/Look Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      console.warn('WebGLRenderer initialization failed:', e);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true;
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x101014, 18, 60);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 140);
    cameraRef.current = camera;

    // Ambient Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    scene.add(new THREE.HemisphereLight(0xfff5e6, 0x111122, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(12, 22, 10);
    scene.add(dirLight);

    // WebXR VR/AR Capability Check
    if (navigator.xr) {
      navigator.xr.isSessionSupported('immersive-vr').then(setIsVRSupported).catch(() => {});
      navigator.xr.isSessionSupported('immersive-ar').then(setIsARSupported).catch(() => {});
    }

    // Build initial room
    switchRoomRef.current('medieval');

    // Raycaster for Mouse & Touch Interactivity
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const getRaycastHits = (clientX: number, clientY: number) => {
      if (!canvas) return [];
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const interactables: THREE.Object3D[] = [];
      artifactsRef.current.forEach((a) => {
        interactables.push(a.mesh, a.pedestal, a.label);
      });
      teleportPadsRef.current.forEach((p) => {
        interactables.push(p.mesh, p.label);
      });

      return raycaster.intersectObjects(interactables, true);
    };

    // Pointer Interaction Handlers for Smooth Orbit / Drag-to-Look
    const handlePointerDown = (e: PointerEvent) => {
      if (isSlideshowOpenRef.current) return;
      isPointerDownRef.current = true;
      hasDraggedRef.current = false;
      prevPointerPosRef.current = { x: e.clientX, y: e.clientY };
      setIsOrbiting(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isSlideshowOpenRef.current) return;

      if (isPointerDownRef.current) {
        const dx = e.clientX - prevPointerPosRef.current.x;
        const dy = e.clientY - prevPointerPosRef.current.y;

        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          hasDraggedRef.current = true;
        }

        // Orbit camera yaw & pitch
        cameraAngleRef.current.yaw += dx * 0.005;
        cameraAngleRef.current.pitch = Math.max(-0.25, Math.min(0.65, cameraAngleRef.current.pitch + dy * 0.004));

        prevPointerPosRef.current = { x: e.clientX, y: e.clientY };
      } else {
        // Hover raycasting
        const hits = getRaycastHits(e.clientX, e.clientY);
        if (hits.length > 0) {
          const top = hits[0].object;
          const art = artifactsRef.current.find((a) => a.mesh === top || a.pedestal === top || a.label === top);
          if (art) {
            const l = CODEX_MUSEUM_LORE.find((x) => x.id === art.id);
            setHoveredArtifact(l ? `${l.title} (Click to inspect)` : null);
          } else {
            const pad = teleportPadsRef.current.find((p) => p.mesh === top || p.label === top);
            if (pad) {
              setHoveredArtifact(`Portal to ${MUSEUM_ROOMS[pad.targetRoom]?.name || 'Room'} (Click to warp)`);
            } else {
              setHoveredArtifact(null);
            }
          }
        } else {
          setHoveredArtifact(null);
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      setIsOrbiting(false);
      if (!isPointerDownRef.current) return;
      isPointerDownRef.current = false;

      // If user did not drag, treat as a direct tap/click on artifact or portal
      if (!hasDraggedRef.current && !isSlideshowOpenRef.current) {
        const hits = getRaycastHits(e.clientX, e.clientY);
        if (hits.length > 0) {
          const hit = hits[0].object;
          
          // Check teleport portal pad
          const padHit = teleportPadsRef.current.find((p) => p.mesh === hit || p.label === hit);
          if (padHit) {
            const hitPos = { x: padHit.mesh.position.x, y: padHit.mesh.position.y, z: padHit.mesh.position.z };
            switchRoomRef.current(padHit.targetRoom, hitPos);
            speak(`Entering the ${MUSEUM_ROOMS[padHit.targetRoom]?.name || 'Gallery'}`);
            return;
          }

          // Check artifact
          const artHit = artifactsRef.current.find(
            (a) => a.mesh === hit || a.pedestal === hit || a.label === hit || a.mesh.children.includes(hit as any)
          );
          if (artHit) {
            openSlideshowRef.current(artHit.id);
          }
        }
      }
    };

    // Zoom via Wheel
    const handleWheel = (e: WheelEvent) => {
      if (isSlideshowOpenRef.current) return;
      e.preventDefault();
      cameraAngleRef.current.distance = Math.max(4.0, Math.min(14.0, cameraAngleRef.current.distance + e.deltaY * 0.008));
    };

    // Keyboard WASD & Arrow navigation
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSlideshowOpenRef.current) return;
      const step = 0.08;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        cameraAngleRef.current.yaw -= step;
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        cameraAngleRef.current.yaw += step;
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        cameraAngleRef.current.distance = Math.max(4.0, cameraAngleRef.current.distance - 0.4);
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        cameraAngleRef.current.distance = Math.min(14.0, cameraAngleRef.current.distance + 0.4);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };

    const handleResize = () => {
      if (!canvas || !rendererRef.current) return;
      const container = containerRef.current || canvas.parentElement || document.getElementById('canvas-holder') || document.body;
      const rect = container.getBoundingClientRect();
      const width = rect.width > 0 ? rect.width : window.innerWidth;
      const height = rect.height > 0 ? rect.height : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);

      camera.aspect = width / (height || 1);
      camera.updateProjectionMatrix();
      rendererRef.current.setPixelRatio(dpr);
      rendererRef.current.setSize(width, height, false);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    if (canvas.parentElement && canvas.parentElement !== containerRef.current) {
      resizeObserver.observe(canvas.parentElement);
    }

    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    // Animation Render Loop
    let animationId: number;
    const animate = () => {
      const t = Date.now() * 0.001;

      // Update Camera based on Orbit state
      if (camera && !renderer.xr.isPresenting) {
        const { yaw, pitch, distance, targetX, targetZ } = cameraAngleRef.current;
        const targetY = 1.8;

        const cx = targetX + Math.sin(yaw) * distance * Math.cos(pitch);
        const cy = targetY + Math.sin(pitch) * distance + 0.8;
        const cz = targetZ + Math.cos(yaw) * distance * Math.cos(pitch);

        // Smooth camera lerp
        camera.position.x += (cx - camera.position.x) * 0.12;
        camera.position.y += (cy - camera.position.y) * 0.12;
        camera.position.z += (cz - camera.position.z) * 0.12;
        camera.lookAt(targetX, targetY, targetZ);
      }

      // Gentle floating animation for artifacts
      artifactsRef.current.forEach((art, idx) => {
        if (art.mesh) {
          art.mesh.position.y = 2.3 + Math.sin(t * 1.1 + idx * 1.2) * 0.07;
          art.mesh.rotation.y = Math.sin(t * 0.4 + idx) * 0.06;
        }
      });

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animationId);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
      stopSpeaking();
    };
  }, []);

  // Keyboard navigation for active slideshow
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSlideshowOpen) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        const next = (currentSlideIndex + 1) % CODEX_MUSEUM_LORE.length;
        setCurrentSlideIndex(next);
        speak(CODEX_MUSEUM_LORE[next].narration);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (currentSlideIndex - 1 + CODEX_MUSEUM_LORE.length) % CODEX_MUSEUM_LORE.length;
        setCurrentSlideIndex(prev);
        speak(CODEX_MUSEUM_LORE[prev].narration);
      } else if (e.key === 'Escape') {
        closeSlideshow();
      } else if (e.key.toLowerCase() === 'n') {
        speak(CODEX_MUSEUM_LORE[currentSlideIndex].narration);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSlideshowOpen, currentSlideIndex]);

  const activeRoomData = MUSEUM_ROOMS[currentRoom] || MUSEUM_ROOMS.medieval;
  const currentSlideItem = CODEX_MUSEUM_LORE[currentSlideIndex] || CODEX_MUSEUM_LORE[0];

  return (
    <div
      ref={containerRef}
      id="codex-museum-pro-root"
      className={`relative w-full h-full min-h-0 flex-1 bg-[#0a0a0e] text-[#f5f5f5] overflow-hidden select-none font-sans ${
        isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : ''
      }`}
    >
      {/* 3D WebGL Canvas inside Responsive #canvas-holder */}
      <div id="canvas-holder" className="canvas-holder absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden bg-black">
        <canvas 
          id="three-canvas" 
          ref={canvasRef} 
          className={`responsive-canvas w-full h-full ${isOrbiting ? 'cursor-grabbing' : 'cursor-grab'}`} 
        />
      </div>

      {/* Spatial Audio Teleportation Wave Indicator */}
      {audioFeedbackActive && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/85 backdrop-blur-md border border-[#d4af37]/70 shadow-[0_0_30px_rgba(212,175,55,0.4)] animate-bounce">
          <Headphones className="w-4 h-4 text-[#d4af37] animate-pulse" />
          <span className="text-xs font-mono font-semibold text-[#d4af37]">
            ✦ Spatial Portal Chime &amp; Whoosh Synthesized
          </span>
        </div>
      )}

      {/* Top Left Museum Info Badge */}
      <div id="info" className="vatican-panel-bg absolute top-4 left-4 z-40 p-3.5 sm:p-4 rounded-2xl text-xs max-w-[280px] sm:max-w-[310px] shadow-xl text-stone-900">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-stone-900 animate-ping" />
            <strong className="text-stone-900 font-serif text-sm font-bold tracking-wide">The Codex Museum</strong>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-800 font-mono text-[10px] font-bold border border-stone-300">
            6 Wings
          </span>
        </div>
        <p className="text-stone-600 text-[11.5px] leading-relaxed">
          Walkthrough 6 historical wings: Medieval, Renaissance, Modern Codices, Grok's Curiosities, Holy Land, and Enochian Vault.
        </p>

        <div className="mt-2.5 pt-2 border-t border-stone-200 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              const newState = !soundEnabled;
              setSoundEnabled(newState);
              if (newState) {
                playTeleportSpatialAudio(currentRoom);
              }
            }}
            id="toggle-museum-spatial-sound-btn"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
              soundEnabled
                ? 'bg-stone-900 text-white border border-stone-900 hover:bg-stone-800'
                : 'bg-stone-100 text-stone-600 border border-stone-300 hover:bg-stone-200'
            }`}
            title="Toggle Web Audio 3D Chimes & Whoosh Feedback"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Spatial FX: {soundEnabled ? 'ON' : 'MUTED'}</span>
          </button>

          <button
            onClick={() => playTeleportSpatialAudio(currentRoom)}
            id="test-spatial-chime-btn"
            className="text-[10.5px] text-stone-700 hover:text-stone-950 underline decoration-stone-400 cursor-pointer font-medium"
          >
            Test Chime
          </button>
        </div>

        {/* Hovered artifact feedback */}
        {hoveredArtifact && (
          <div className="mt-2 pt-2 border-t border-stone-200 text-stone-900 font-semibold text-[11px] animate-pulse truncate">
            ✦ {hoveredArtifact}
          </div>
        )}
      </div>

      {/* Top Right Current Room Badge */}
      <div className="room-indicator vatican-panel-bg absolute top-4 right-4 px-4 py-2 rounded-2xl text-xs flex items-center gap-2.5 z-40 shadow-lg text-stone-900">
        <div className="w-2.5 h-2.5 rounded-full bg-stone-900" />
        <span id="room-name" className="font-semibold font-serif tracking-wide text-stone-900">
          {activeRoomData.name}
        </span>
      </div>

      {/* Room Quick Switcher Bar */}
      <div className="vatican-panel-bg absolute top-16 sm:top-18 left-1/2 transform -translate-x-1/2 z-40 flex items-center gap-1.5 p-1.5 rounded-2xl shadow-xl max-w-[94vw] overflow-x-auto scrollbar-none">
        {Object.entries(MUSEUM_ROOMS).map(([key, r]) => {
          const isActive = key === currentRoom;
          return (
            <button
              key={key}
              onClick={() => switchRoom(key)}
              id={`room-switch-btn-${key}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-stone-900 text-white shadow-md font-bold scale-105'
                  : 'text-stone-700 hover:text-stone-950 hover:bg-stone-100'
              }`}
            >
              {r.name}
            </button>
          );
        })}
      </div>

      {/* 3D Navigation Controls HUD (Orbit, Zoom, Reset) */}
      <div className="vatican-panel-bg absolute top-28 sm:top-32 right-4 z-40 flex flex-col gap-1.5 p-1.5 rounded-2xl shadow-lg">
        <button
          onClick={() => {
            cameraAngleRef.current.distance = Math.max(4.0, cameraAngleRef.current.distance - 1.2);
          }}
          className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors cursor-pointer"
          title="Zoom In (+)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            cameraAngleRef.current.distance = Math.min(14.0, cameraAngleRef.current.distance + 1.2);
          }}
          className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors cursor-pointer"
          title="Zoom Out (-)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            cameraAngleRef.current.yaw = 0;
            cameraAngleRef.current.pitch = 0.12;
            cameraAngleRef.current.distance = 8.5;
          }}
          className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors cursor-pointer"
          title="Reset Camera View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={handleToggleFullscreen}
          id="museum-fullscreen-toggle-btn"
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            isFullscreen
              ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
              : 'bg-stone-100 hover:bg-stone-200 border-stone-200 text-stone-800'
          }`}
          title={isFullscreen ? 'Exit Fullscreen (Key: F / Esc)' : 'Enter Fullscreen (Key: F)'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Bottom Center Mode Controls (VR / AR / Gallery / Exit) */}
      <div className="control-bar absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-2.5 z-40 max-w-[94vw] overflow-x-auto scrollbar-none p-1">
        <button
          id="vr-button"
          onClick={async () => {
            if (rendererRef.current && navigator.xr) {
              try {
                const session = await (navigator.xr as any).requestSession('immersive-vr', {
                  requiredFeatures: ['local-floor']
                });
                await rendererRef.current.xr.setSession(session);
                playTeleportSpatialAudio(currentRoom);
              } catch (e) {
                alert("WebXR VR session initiated. Connect a headset or open in WebXR viewer.");
                playTeleportSpatialAudio(currentRoom);
              }
            } else {
              alert("WebXR VR session initiated. Connect a headset or open in WebXR viewer.");
              playTeleportSpatialAudio(currentRoom);
            }
          }}
          className="px-4 py-2.5 rounded-full bg-stone-900/90 hover:bg-stone-800 text-amber-200 border border-amber-500/40 text-xs font-bold transition-transform hover:scale-105 cursor-pointer shadow-xl flex items-center gap-1.5 whitespace-nowrap"
        >
          <span>🥽</span>
          <span>Enter VR</span>
        </button>

        {onLaunchAR && (
          <button
            id="ar-button"
            onClick={onLaunchAR}
            className="px-4 py-2.5 rounded-full bg-cyan-950/90 hover:bg-cyan-900 text-cyan-200 border border-cyan-500/40 text-xs font-bold transition-transform hover:scale-105 cursor-pointer shadow-xl flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>📱</span>
            <span>AR Mode</span>
          </button>
        )}

        <button
          onClick={() => openSlideshow(0)}
          id="open-codex-gallery-modal-btn"
          className="px-5 py-2.5 rounded-full bg-[#d4af37] text-black text-xs font-bold transition-all hover:scale-105 shadow-xl cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <Eye className="w-4 h-4" />
          <span>Inspect All Codices ({CODEX_MUSEUM_LORE.length})</span>
        </button>

        <button
          onClick={handleToggleFullscreen}
          id="museum-bottom-fullscreen-btn"
          className="p-2.5 rounded-full bg-stone-900/90 hover:bg-stone-800 text-amber-200 border border-amber-500/40 transition-all hover:scale-105 cursor-pointer shadow-xl"
          title={isFullscreen ? 'Exit Fullscreen (Key: F)' : 'Enter Fullscreen (Key: F)'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onClose}
          id="exit-museum-btn"
          className="p-2.5 rounded-full bg-black/80 hover:bg-stone-800 text-white border border-white/20 transition-all cursor-pointer"
          title="Exit Museum"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2D Semi-Transparent Floor Plan Overlay */}
      <MuseumFloorPlanOverlay
        currentRoom={currentRoom}
        onSelectRoom={(roomKey) => switchRoom(roomKey)}
      />

      {/* ===================== PRO SLIDESHOW OVERLAY ===================== */}
      {isSlideshowOpen && (
        <div 
          id="slideshow" 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 overflow-hidden animate-fade-in"
        >
          {/* Top Header of Slideshow */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 z-20">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 font-mono text-xs font-bold uppercase">
                {currentSlideItem.room} WING • ARTIFACT {currentSlideIndex + 1} OF {CODEX_MUSEUM_LORE.length}
              </span>
              <span className="text-xs text-stone-400 hidden sm:inline font-mono">
                {currentSlideItem.date || 'Historical Manuscript'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setImageZoomActive(!imageZoomActive)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title={imageZoomActive ? "Reset Zoom" : "Zoom Image"}
              >
                {imageZoomActive ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={closeSlideshow}
                className="p-2 rounded-xl bg-white/10 hover:bg-red-500/30 text-white hover:text-red-200 transition-colors cursor-pointer"
                title="Close Slideshow (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Slide Content Center */}
          <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 my-auto max-w-6xl mx-auto w-full min-h-0 overflow-y-auto py-4">
            {/* Manuscript High-Res Image Facsimile */}
            <div className="relative w-full max-w-md lg:max-w-xl h-60 sm:h-80 lg:h-[420px] rounded-2xl overflow-hidden border border-[#d4af37]/50 shadow-[0_0_50px_rgba(212,175,55,0.2)] bg-black/90 flex items-center justify-center shrink-0">
              <img
                src={currentSlideItem.thumbnail}
                alt={currentSlideItem.title}
                onError={(e) => {
                  if (currentSlideItem.fallbackThumbnail) {
                    (e.target as HTMLImageElement).src = currentSlideItem.fallbackThumbnail;
                  }
                }}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  imageZoomActive ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setImageZoomActive(!imageZoomActive)}
                loading="eager"
              />
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-mono text-amber-200 border border-white/20">
                Click image to toggle zoom
              </div>
            </div>

            {/* Manuscript Scholarly Metadata & Voiceover */}
            <div className="flex flex-col justify-center max-w-xl text-left">
              <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-[#d4af37] mb-2 drop-shadow-md">
                {currentSlideItem.title}
              </h1>

              <div className="flex items-center gap-2 mb-3 text-xs font-mono text-amber-200/80">
                <span>Provenance:</span>
                <span className="text-white font-semibold">{currentSlideItem.author}</span>
              </div>

              <p className="text-slate-200 text-sm sm:text-base leading-relaxed mb-4">
                {currentSlideItem.content}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-2">
                <button
                  className="px-5 py-2.5 rounded-full bg-[#d4af37] hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-2 transition-all hover:scale-105 shadow-xl cursor-pointer"
                  onClick={() => speak(currentSlideItem.narration)}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isSpeaking ? 'Replay Voiceover' : '🔊 Listen to Scholarly Narration'}</span>
                </button>

                {isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="px-4 py-2.5 rounded-full bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-200 text-xs font-medium cursor-pointer"
                  >
                    Stop Audio
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Thumbnail Strip & Navigation Footer */}
          <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10 z-20">
            {/* Thumbnail Strip */}
            <div className="flex items-center justify-between gap-2 max-w-5xl mx-auto w-full">
              <button
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#d4af37] transition-colors cursor-pointer shrink-0"
                onClick={() => {
                  const prev = (currentSlideIndex - 1 + CODEX_MUSEUM_LORE.length) % CODEX_MUSEUM_LORE.length;
                  setCurrentSlideIndex(prev);
                  speak(CODEX_MUSEUM_LORE[prev].narration);
                }}
                title="Previous (Left Arrow)"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 overflow-x-auto py-1 px-2 scrollbar-none">
                {CODEX_MUSEUM_LORE.map((lore, i) => (
                  <div
                    key={lore.id}
                    onClick={() => {
                      setCurrentSlideIndex(i);
                      speak(lore.narration);
                    }}
                    className={`w-14 h-11 sm:w-16 sm:h-12 rounded-xl overflow-hidden cursor-pointer transition-all shrink-0 border-2 ${
                      i === currentSlideIndex 
                        ? 'border-[#d4af37] scale-110 shadow-[0_0_15px_rgba(212,175,55,0.6)]' 
                        : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                    title={lore.title}
                  >
                    <img 
                      src={lore.thumbnail} 
                      alt={lore.title} 
                      onError={(e) => {
                        if (lore.fallbackThumbnail) {
                          (e.target as HTMLImageElement).src = lore.fallbackThumbnail;
                        }
                      }}
                      className="w-full h-full object-cover" 
                    />
                  </div>
                ))}
              </div>

              <button
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#d4af37] transition-colors cursor-pointer shrink-0"
                onClick={() => {
                  const next = (currentSlideIndex + 1) % CODEX_MUSEUM_LORE.length;
                  setCurrentSlideIndex(next);
                  speak(CODEX_MUSEUM_LORE[next].narration);
                }}
                title="Next (Right Arrow)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Keyboard Hint Bar */}
            <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono max-w-5xl mx-auto w-full px-2">
              <span>Artifact {currentSlideIndex + 1} of {CODEX_MUSEUM_LORE.length}</span>
              <span className="hidden sm:inline text-stone-400">
                Shortcuts: [← / →] Navigate • [Space / N] Narrate • [Esc] Close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
