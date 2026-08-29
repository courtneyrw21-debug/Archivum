import React, { useRef, useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { triggerPortalTransition } from './PortalVortexOverlay';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sparkles as SparklesIcon,
  Compass,
  BookOpen,
  X,
  Sliders,
  Flame,
  Wind,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Palette,
  CloudFog,
  Eye,
  EyeOff,
  Smartphone,
  Glasses,
  Move,
  PanelLeftClose,
  PanelLeft,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Layers,
  ZoomIn,
  Shield,
  Search,
  Crosshair
} from 'lucide-react';
import {
  ANGELIC_GUIDES,
  ALPHABETICAL_SHELVES,
  FRAGILE_MANUSCRIPT_FACSIMILES,
  AngelicGuide,
  AlphabeticalShelfSection,
  FragileManuscriptFacsimile
} from '../data/angelicSanctuaryData';
import {
  AngelicGuardian3D,
  BlackAncientDamagedGreekPillar3D,
  AlphabeticalBookshelf3D,
  GoldenCalcuttaMarbleSanctuaryFloorAndAltar3D
} from './AngelicSanctuary3DComponents';
import { FragileManuscriptFacsimileModal } from './FragileManuscriptFacsimileModal';
import {
  makeGoldenCalcuttaMarbleTexture,
  makeBlackAncientDamagedGreekPillarTexture,
  makeHyperRealisticAncientGoldTexture
} from '../utils/proceduralTextures';
import { ScottishRuinCastleRadar, CameraTransform } from './ScottishRuinCastleRadar';

export interface SacredText {
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  color: string;
}

// 16 Major Sacred Texts Sorted Alphabetically (A through Z)
export const SACRED_TEXTS: SacredText[] = [
  {
    title: 'Apocalypse of Abraham',
    subtitle: 'Slavonic Pseudepigrapha Codex',
    excerpt: 'Ascend upon the wings of the bird of celestial light into the fiery heavens.',
    content:
      '“And the angel Yahoel took me by my right hand and set me on the feet of the celestial chariot. And he said to me: Stand firm, Abraham, for you shall behold the works of the Living One, the firmaments of fire, and the angelic legions that stand before the Divine Throne.”',
    color: '#f59e0b'
  },
  {
    title: 'Apocryphon of John',
    subtitle: 'Secret Revelation of John (NHC II,1)',
    excerpt: 'The Monad is a limitless luminous monarchy with nothing above it.',
    content:
      '“The One is the limitless light which is pure, holy, and unpolluted. It is neither corporeal nor incorporeal, neither large nor small. It cannot be quantified or conceptualized, for it is the fathomless source from which the luminous Aeons flow into divine manifestation.”',
    color: '#10b981'
  },
  {
    title: 'Book of Enoch',
    subtitle: 'Ethiopic Manuscript 48 (1 Enoch)',
    excerpt: 'The Watchers descended and taught forbidden knowledge on Mount Hermon.',
    content:
      '“And they took unto themselves wives, and each chose for himself one, and they began to go in unto them and to defile themselves with them, and they taught them charms and enchantments, and the cutting of roots, and made them acquainted with plants. And the Watchers descended on Mount Hermon and revealed mysteries to mankind.”',
    color: '#8b5cf6'
  },
  {
    title: 'Dead Sea Scrolls (1QS)',
    subtitle: 'Qumran Cave 1 Community Rule',
    excerpt: 'Walk in the paths of eternal light and the fountain of truth.',
    content:
      '“From the God of Knowledge comes all that is and that was. He has appointed for man two spirits by which to walk until the time of His visitation: the spirits of truth and of injustice. Those born of truth spring from a fountain of light, while those born of injustice spring from a source of darkness.”',
    color: '#38bdf8'
  },
  {
    title: 'Exegesis on the Soul',
    subtitle: 'The Restoration of the Spirit (NHC II,6)',
    excerpt: 'The soul yearns for the heavenly bridal chamber of her youth.',
    content:
      '“Wise men of old gave the soul a female name. Indeed she is female in her nature. As long as she was alone with the Father, she was a virgin and in form androgynous. But when she fell down into a body and came into this life, then she fell into the hands of many robbers until she remembered her heavenly home.”',
    color: '#d946ef'
  },
  {
    title: 'Flower of Life Matrix',
    subtitle: 'Sacred Geometric Matrix of Creation',
    excerpt: 'From the central point expands the nineteen interlocking circles of life.',
    content:
      '“The Flower of Life represents the cycle of creation, demonstrating that all life and consciousness arises from one source. Within its nineteen concentric overlapping circles are contained the Seed of Life, the Egg of Life, the Tree of Life, and the Fruit of Life.”',
    color: '#eab308'
  },
  {
    title: 'Gospel of Mary',
    subtitle: 'Codex Berolinensis Gnosticus 8502',
    excerpt: 'The soul must rise above the seven cosmic powers to know the All.',
    content:
      '“Matter gave birth to a passion that has no equal, which proceeded from something contrary to nature. Then there arises a disturbance in its whole body. The soul must rise above the body to know the All. When the soul had overcome the third power, it went upward and saw the fourth power, which took seven forms.”',
    color: '#f59e0b'
  },
  {
    title: 'Gospel of Philip',
    subtitle: 'Sacramental Mysteries (NHC II,3)',
    excerpt: 'Truth did not come into the world naked, but in symbols and images.',
    content:
      '“Truth did not come into the world naked, but it came in types and images. The world will not receive truth in any other way. There is a rebirth and an image of rebirth. It is truly necessary to be reborn through the image: the bridal chamber of the cosmic light.”',
    color: '#f97316'
  },
  {
    title: 'Gospel of Thomas',
    subtitle: 'Nag Hammadi Codex II,2',
    excerpt: 'The Kingdom is inside you and outside you.',
    content:
      '“Jesus said: If those who lead you say, ‘See, the Kingdom is in the sky,’ then the birds of the sky will precede you. If they say to you, ‘It is in the sea,’ then the fish will precede you. Rather, the Kingdom is inside of you, and it is outside of you. When you come to know yourselves, then you will become known.”',
    color: '#ec4899'
  },
  {
    title: 'Hypostasis of the Archons',
    subtitle: 'The Reality of the Rulers (NHC II,4)',
    excerpt: 'The spiritual woman laughed at the rulers of cosmic darkness.',
    content:
      '“Because of the reality of the authorities, inspired by the spirit of the Father of Truth, the great apostle said to us: Our struggle is not against flesh and blood, but against the rulers of the cosmic darkness and spiritual forces of iniquity in the heavenly realms.”',
    color: '#a855f7'
  },
  {
    title: 'Merkaba Light Body',
    subtitle: 'Chariot of Divine Ascension',
    excerpt: 'The counter-rotating fields of light awaken spiritual transcendence.',
    content:
      '“The Merkaba is the divine chariot composed of two interlocking star tetrahedrons rotating in opposite directions. When activated by sacred breath and unconditional love, it generates an energy field spanning 55 feet around the human body, facilitating multidimensional transition.”',
    color: '#6366f1'
  },
  {
    title: 'Metatron’s Cube',
    subtitle: 'Hermetic Platonic Solids Matrix',
    excerpt: 'All five Platonic solids are contained within the divine geometry.',
    content:
      '“The thirteen circles interconnected by straight lines manifest the five fundamental Platonic solids: the Tetrahedron (Fire), Hexahedron (Earth), Octahedron (Air), Icosahedron (Water), and Dodecahedron (Ether). Within this matrix lies the blueprint bridging cosmic consciousness and the physical realm.”',
    color: '#06b6d4'
  },
  {
    title: 'On the Origin of the World',
    subtitle: 'Cosmic Genesis (NHC II,5)',
    excerpt: 'Before chaos came into existence, eternity was in the luminous realm.',
    content:
      '“Seeing that everybody, gods of the world and mankind, says that nothing existed prior to chaos, I shall demonstrate that they are all in error. Out of primeval light was born Sophia Pistis, who produced a likeness called Sophia Zoe to govern the cosmic order.”',
    color: '#14b8a6'
  },
  {
    title: 'Sefer Raziel HaMalakh',
    subtitle: 'The Book of Angelic Wisdom & 1,500 Keys',
    excerpt: 'The angel Raziel gave the mystical book of the stars unto Adam.',
    content:
      '“In the hour that Adam was driven from the Garden of Eden, the Archangel Raziel descended with the celestial sapphire book containing seventy-two branches of divine knowledge and the names of the cosmic angels that govern the celestial spheres.”',
    color: '#f43f5e'
  },
  {
    title: 'The Great Isaiah Scroll',
    subtitle: '1QIsa-a • Cave 1 Hasmonean Codex',
    excerpt: 'Prepare the way of the Lord; make straight in the desert a highway.',
    content:
      '“Comfort, comfort my people, says your God. Speak tenderly to Jerusalem, and proclaim to her that her hard service has been completed, that her sin has been paid for, that she has received from the Lord’s hand double for all her sins.”',
    color: '#eab308'
  },
  {
    title: 'Thunder Perfect Mind',
    subtitle: 'The Divine Paradox (NHC VI,2)',
    excerpt: 'I am the first and the last; I am the honored one and the scorned.',
    content:
      '“For I am the first and the last. I am the honored one and the scorned one. I am the whore and the holy one. I am the wife and the virgin. I am the mother and the daughter. I am knowledge and my ignorance. I am the silence that is incomprehensible.”',
    color: '#e11d48'
  }
];

export const RUNES = [
  { symbol: 'ᚱ', name: 'Raidho', desc: 'Journey, Cosmic Order', color: '#67e8f9' },
  { symbol: 'ᚢ', name: 'Uruz', desc: 'Primordial Untamed Strength', color: '#a78bfa' },
  { symbol: 'ᚦ', name: 'Thurisaz', desc: 'Threshold, Divine Gateway', color: '#f472b6' },
  { symbol: 'ᚨ', name: 'Ansuz', desc: 'Ancestral Divine Voice', color: '#60a5fa' },
  { symbol: 'ᚩ', name: 'Os', desc: 'Sacred Breath of Creation', color: '#fde047' },
  { symbol: 'ᚫ', name: 'Aesc', desc: 'World Ash Tree Yggdrasil', color: '#34d399' },
  { symbol: '𓂀', name: 'Eye of Horus', desc: 'Protection, Omniscience', color: '#c084fc' },
  { symbol: '☥', name: 'Ankh', desc: 'Eternal Breath of Life', color: '#fb7185' },
  { symbol: '✧', name: 'Morning Star', desc: 'Gnostic Illumination', color: '#fbbf24' },
  { symbol: '❖', name: 'Cosmic Diamond', desc: 'Four Cardinal Mysteries', color: '#2dd4bf' }
];

export const TORCH_COLOR_PRESETS = [
  { id: 'holographic', name: 'Holographic', color1: '#a855f7', color2: '#4ade80', desc: 'Violet & Emerald' },
  { id: 'solargold', name: 'Solar Gold', color1: '#f59e0b', color2: '#ef4444', desc: 'Amber & Crimson' },
  { id: 'astralcyan', name: 'Astral Cyan', color1: '#06b6d4', color2: '#6366f1', desc: 'Cyan & Indigo' },
  { id: 'ghostmint', name: 'Ghost Light', color1: '#10b981', color2: '#ec4899', desc: 'Mint & Rose' }
];

// Holographic Particle Torch Fire Component
function TorchFire({
  position,
  color1 = '#a855f7',
  color2 = '#4ade80',
  intensity = 1.0
}: {
  position: [number, number, number];
  color1?: string;
  color2?: string;
  intensity?: number;
}) {
  const lightRef = useRef<THREE.PointLight>(null);
  const meshRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 4;
    const flicker = Math.sin(t * 2.3) * 0.15 + Math.sin(t * 3.7) * 0.1 + Math.sin(t * 5.1) * 0.05;
    if (lightRef.current) {
      lightRef.current.intensity = (2.2 + flicker) * intensity;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.2;
    }
  });

  return (
    <group position={position} ref={meshRef}>
      {/* Dynamic Flickering Torch Light */}
      <pointLight ref={lightRef} color={color1} distance={14} decay={2} castShadow />

      {/* Sconce Wall Bracket */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 8]} />
        <meshStandardMaterial color="#1a140f" roughness={0.8} metalness={0.7} />
      </mesh>

      {/* Golden Calcutta Sconce Cup */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.15, 0.35, 12]} />
        <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Glowing Torch Core */}
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial
          color={color1}
          emissive={color1}
          emissiveIntensity={2.5 * intensity}
          roughness={0.2}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Outer Flame Aura */}
      <mesh position={[0, 0.45, 0]} scale={[1, 1.8, 1]}>
        <octahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial
          color={color2}
          emissive={color2}
          emissiveIntensity={1.8 * intensity}
          wireframe
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Holographic Ember Sparkles */}
      <Sparkles
        count={Math.round(20 * Math.max(0.4, intensity))}
        scale={[1.2, 2.5, 1.2]}
        size={3 * intensity}
        speed={1.5}
        color={color1}
        position={[0, 0.6, 0]}
      />
    </group>
  );
}

// 3D Sacred Wall Text Plaque
function SacredWallText({
  book,
  index,
  onGrab,
  isHovered,
  onHover
}: {
  book: SacredText;
  index: number;
  onGrab: (book: SacredText) => void;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const total = SACRED_TEXTS.length;
  const isLeftWall = index % 2 === 0;
  const row = Math.floor(index / 2);
  const posX = isLeftWall ? -12.4 : 12.4;
  const posZ = -18 + row * 4.6;
  const rotY = isLeftWall ? Math.PI / 2 : -Math.PI / 2;

  useFrame(({ clock }) => {
    if (meshRef.current && isHovered) {
      const t = clock.getElapsedTime() * 2;
      meshRef.current.position.y = 3.2 + Math.sin(t) * 0.08;
    }
  });

  return (
    <group
      ref={meshRef}
      position={[posX, 3.2, posZ]}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onGrab(book);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      {/* Stone Tablet Slab */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 2.8, 0.2]} />
        <meshStandardMaterial
          color={isHovered ? '#261e16' : '#17120d'}
          roughness={0.3}
          metalness={0.5}
          emissive={book.color}
          emissiveIntensity={isHovered ? 0.4 : 0.08}
        />
      </mesh>

      {/* Gilded Border Frame */}
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[4.3, 2.9, 0.05]} />
        <meshStandardMaterial
          color={isHovered ? '#fbbf24' : '#78350f'}
          emissive={book.color}
          emissiveIntensity={isHovered ? 0.9 : 0.2}
          metalness={0.85}
          roughness={0.2}
          wireframe
        />
      </mesh>

      {/* Subtitle / Shelfmark */}
      <Text
        position={[0, 0.95, 0.15]}
        fontSize={0.16}
        color={book.color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {book.subtitle}
      </Text>

      {/* Book Title */}
      <Text
        position={[0, 0.45, 0.15]}
        fontSize={0.28}
        color="#fef3c7"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {book.title}
      </Text>

      {/* Excerpt Body */}
      <Text
        position={[0, -0.25, 0.15]}
        fontSize={0.16}
        color="#e2e8f0"
        anchorX="center"
        anchorY="middle"
        maxWidth={3.7}
        textAlign="center"
        lineHeight={1.3}
      >
        {`"${book.excerpt}"`}
      </Text>

      {/* Interaction Prompt */}
      <Text
        position={[0, -1.05, 0.15]}
        fontSize={0.14}
        color={isHovered ? '#38bdf8' : '#94a3b8'}
        anchorX="center"
        anchorY="middle"
      >
        {isHovered ? '✧ Tap / Click to Read Passage ✧' : '• Touch Tablet •'}
      </Text>

      {/* Hover Illumination Light */}
      {isHovered && (
        <pointLight color={book.color} intensity={2.5} distance={5} position={[0, 0, 1]} />
      )}
    </group>
  );
}

// Floating Iridescent Runes
function FloatingRune({
  rune,
  index,
  total
}: {
  rune: { symbol: string; desc: string; color: string };
  index: number;
  total: number;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const angle = (index / total) * Math.PI * 2;
  const radius = 9.5;
  const initX = Math.cos(angle) * radius;
  const initZ = Math.sin(angle) * radius;

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const t = clock.getElapsedTime() * 0.4 + index * 0.7;
      meshRef.current.position.x = Math.cos(angle + t * 0.3) * radius;
      meshRef.current.position.z = Math.sin(angle + t * 0.3) * radius;
      meshRef.current.position.y = 3.5 + Math.sin(t * 1.5) * 0.5;
      meshRef.current.rotation.y = t * 0.8;
    }
  });

  return (
    <group ref={meshRef} position={[initX, 3.5, initZ]}>
      <Text
        position={[0, 0, 0]}
        fontSize={0.9}
        color={rune.color}
        anchorX="center"
        anchorY="middle"
      >
        {rune.symbol}
      </Text>
      <pointLight color={rune.color} intensity={0.8} distance={3.5} />
    </group>
  );
}

// Large Castle Architecture Overhaul: Golden Calcutta Marble & Black Ancient Damaged Greek Pillars
function LargeCastleStructure() {
  return (
    <group>
      {/* Floor & Altar in Golden Calcutta Marble with Hyperechogenicity */}
      <GoldenCalcuttaMarbleSanctuaryFloorAndAltar3D />

      {/* Stone Ground Outer Flagstones */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[95, 95]} />
        <meshStandardMaterial color="#110d08" roughness={0.95} />
      </mesh>

      {/* Main Sanctuary Hall Shell */}
      <mesh position={[0, 7, 0]}>
        <boxGeometry args={[30, 18, 48]} />
        <meshStandardMaterial color="#2c2216" roughness={0.95} side={THREE.BackSide} />
      </mesh>

      {/* Side Chambers: Western Library [-18, 5, 0] */}
      <mesh position={[-18, 5, 0]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[14, 12, 20]} />
        <meshStandardMaterial color="#221a10" roughness={1} side={THREE.BackSide} />
      </mesh>

      {/* Side Chambers: Eastern Solomonic Vault [18, 5, 0] */}
      <mesh position={[18, 5, 0]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[14, 12, 20]} />
        <meshStandardMaterial color="#221a10" roughness={1} side={THREE.BackSide} />
      </mesh>

      {/* Collapsed Watchtower North [-24, 10, -14] */}
      <mesh position={[-24, 10, -14]} rotation={[0.3, 0.6, 0]}>
        <cylinderGeometry args={[5.5, 9, 30, 10, 1, true]} />
        <meshStandardMaterial color="#241b11" roughness={1} side={THREE.DoubleSide} />
      </mesh>

      {/* Black Ancient Damaged Greek Pillars (Fluted Nero Marquina Basalt with Greek Inscriptions) */}
      {[-10, 10].map((colX, cx) =>
        [-16, -8, 0, 8, 16].map((colZ, cz) => (
          <BlackAncientDamagedGreekPillar3D
            key={`pillar-${cx}-${cz}`}
            position={[colX, 0, colZ]}
            height={9.6}
            isDamaged={cz % 2 === 1 || cx === 1}
            hasFallenCapital={cx === 0 && cz === 0}
          />
        ))
      )}
    </group>
  );
}

// 3D Central Manuscript Pedestal at [0, 0, 0] with Golden Calcutta Marble & Illuminated Codex
function CentralManuscriptPedestal3D({
  onOpenFacsimile,
  onPlayWhisper,
  isGazed,
  isHovered,
  onGazeStart,
  onGazeEnd
}: {
  onOpenFacsimile: () => void;
  onPlayWhisper: (txt: string) => void;
  isGazed: boolean;
  isHovered: boolean;
  onGazeStart?: (id: string) => void;
  onGazeEnd?: () => void;
}) {
  const calcuttaTex = useMemo(() => makeGoldenCalcuttaMarbleTexture(512, 512), []);
  const pillarTex = useMemo(() => makeBlackAncientDamagedGreekPillarTexture(512, 512), []);
  const goldTex = useMemo(() => makeHyperRealisticAncientGoldTexture(256, 256), []);

  return (
    <group
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onOpenFacsimile();
        onPlayWhisper(
          'Central Sanctum Pedestal: The Great Isaiah Scroll (1QIsa-a) & the Catalog of 40,000 Fragile Codices.'
        );
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onGazeStart?.('central-manuscript-pedestal');
      }}
      onPointerOut={() => {
        onGazeEnd?.();
      }}
    >
      {/* Octagonal Stepped Golden Calcutta Marble Dias Base */}
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.4, 2.8, 0.3, 8]} />
        <meshStandardMaterial map={calcuttaTex} roughness={0.25} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.9, 2.3, 0.25, 8]} />
        <meshStandardMaterial map={calcuttaTex} roughness={0.2} metalness={0.5} />
      </mesh>

      {/* Fluted Nero Marquina Basalt Central Pillar */}
      <mesh position={[0, 1.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.55, 0.7, 1.4, 16]} />
        <meshStandardMaterial map={pillarTex} roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Gilded Molded Capital & Brass Ring */}
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.85, 0.55, 0.2, 16]} />
        <meshStandardMaterial map={goldTex} roughness={0.15} metalness={0.9} />
      </mesh>

      {/* Slanted Manuscript Reading Lectern Shelf */}
      <group position={[0, 2.2, 0]} rotation={[-0.4, 0, 0]}>
        {/* Brass Cradle Desk Plate */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[1.8, 1.3, 0.08]} />
          <meshStandardMaterial
            color={isGazed || isHovered ? '#fbbf24' : '#d97706'}
            roughness={0.2}
            metalness={0.85}
            emissive="#b45309"
            emissiveIntensity={isGazed || isHovered ? 0.6 : 0.2}
          />
        </mesh>

        {/* Open Vellum Codex Book */}
        <mesh position={[0, 0.05, 0.06]}>
          <boxGeometry args={[1.6, 1.1, 0.06]} />
          <meshStandardMaterial
            color="#fef3c7"
            roughness={0.8}
            emissive="#fbbf24"
            emissiveIntensity={isGazed || isHovered ? 0.4 : 0.15}
          />
        </mesh>

        {/* Central Spine */}
        <mesh position={[0, 0.05, 0.09]}>
          <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
          <meshStandardMaterial color="#78350f" roughness={0.4} />
        </mesh>

        {/* Floating Illuminated Hebrew / Enochian Inscription */}
        <Text
          position={[0, 0.15, 0.12]}
          fontSize={0.08}
          color="#92400e"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.4}
          textAlign="center"
        >
          {`✦ 1QIsa-a • CODEX SACRUM ✦\nקָרָא אֶת־שְׁמֹו עִמָּנוּאֵל`}
        </Text>

        <Text
          position={[0, -0.22, 0.12]}
          fontSize={0.065}
          color="#b45309"
          anchorX="center"
          anchorY="middle"
        >
          {`40,000 Catalogued Manuscripts Indexed`}
        </Text>

        <Text
          position={[0, -0.45, 0.12]}
          fontSize={0.055}
          color={isGazed ? '#38bdf8' : isHovered ? '#fbbf24' : '#71717a'}
          anchorX="center"
          anchorY="middle"
        >
          {isGazed ? '✦ Gaze Unlocking Codex Facsimile... ✦' : '• Click / Gaze to Open Facsimile •'}
        </Text>
      </group>

      {/* Floating Golden Halo Sparkles above Pedestal */}
      <Sparkles
        count={28}
        scale={[2.2, 1.8, 2.2]}
        size={3.2}
        speed={0.8}
        color="#fde047"
        position={[0, 2.4, 0]}
      />

      {/* Radiant Pedestal Core Spotlight */}
      <spotLight
        position={[0, 8, 0]}
        color="#fef08a"
        intensity={3.5}
        angle={0.45}
        penumbra={0.6}
        castShadow
      />
      <pointLight position={[0, 2.5, 0]} color="#fbbf24" intensity={1.8} distance={6} />
    </group>
  );
}

// Integrated Interactive Camera & Gaze Teleportation / Gyroscope / Walking Movement Controller
function CastleCameraController({
  gyroEnabled,
  moveState,
  isStereoVR,
  eyeOffset = 0,
  teleportTarget,
  onTeleportComplete,
  onCameraUpdate
}: {
  gyroEnabled: boolean;
  moveState: { forward: boolean; backward: boolean; left: boolean; right: boolean; up: boolean; down: boolean };
  isStereoVR: boolean;
  eyeOffset?: number;
  teleportTarget?: { pos: [number, number, number]; lookAt: [number, number, number] } | null;
  onTeleportComplete?: () => void;
  onCameraUpdate?: (transform: CameraTransform) => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const gyroQuatRef = useRef<THREE.Quaternion>(new THREE.Quaternion());

  const isTeleportingRef = useRef(false);
  const teleportStartPos = useRef(new THREE.Vector3());
  const teleportEndPos = useRef(new THREE.Vector3());
  const teleportLookTarget = useRef(new THREE.Vector3());
  const teleportStartTime = useRef(0);

  useEffect(() => {
    if (teleportTarget) {
      teleportStartPos.current.copy(camera.position);
      teleportEndPos.current.set(...teleportTarget.pos);
      teleportLookTarget.current.set(...teleportTarget.lookAt);
      isTeleportingRef.current = true;
      teleportStartTime.current = performance.now();
    }
  }, [teleportTarget, camera]);

  useEffect(() => {
    if (!gyroEnabled) return;

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null || e.gamma === null) return;
      const alpha = THREE.MathUtils.degToRad(e.alpha || 0);
      const beta = THREE.MathUtils.degToRad(e.beta || 0);
      const gamma = THREE.MathUtils.degToRad(e.gamma || 0);

      const euler = new THREE.Euler(beta - Math.PI / 2, alpha, -gamma, 'YXZ');
      gyroQuatRef.current.setFromEuler(euler);
    };

    window.addEventListener('deviceorientation', handleDeviceOrientation);
    return () => window.removeEventListener('deviceorientation', handleDeviceOrientation);
  }, [gyroEnabled]);

  useFrame(({ camera: activeCam }, delta) => {
    // Notify camera updates for Depth Gauge & Radar
    const forwardVec = new THREE.Vector3();
    activeCam.getWorldDirection(forwardVec);
    onCameraUpdate?.({
      x: activeCam.position.x,
      y: activeCam.position.y,
      z: activeCam.position.z,
      rotY: Math.atan2(forwardVec.x, -forwardVec.z),
      forwardX: forwardVec.x,
      forwardZ: forwardVec.z
    });

    // Smooth Gaze-Teleportation Interpolation
    if (isTeleportingRef.current) {
      const elapsed = (performance.now() - teleportStartTime.current) / 1000;
      const duration = 0.75;
      const progress = Math.min(1, elapsed / duration);
      // Smooth easeInOutCubic
      const ease =
        progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      activeCam.position.lerpVectors(teleportStartPos.current, teleportEndPos.current, ease);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(teleportLookTarget.current, 0.15);
        controlsRef.current.update();
      }

      if (progress >= 1) {
        isTeleportingRef.current = false;
        onTeleportComplete?.();
      }
      return;
    }

    // Walking Movement along facing direction
    const speed = 10 * delta;
    forwardVec.y = 0;
    forwardVec.normalize();

    const rightVec = new THREE.Vector3();
    rightVec.crossVectors(forwardVec, new THREE.Vector3(0, 1, 0)).normalize();

    let moved = false;
    const moveOffset = new THREE.Vector3();

    if (moveState.forward) {
      moveOffset.addScaledVector(forwardVec, speed);
      moved = true;
    }
    if (moveState.backward) {
      moveOffset.addScaledVector(forwardVec, -speed);
      moved = true;
    }
    if (moveState.left) {
      moveOffset.addScaledVector(rightVec, -speed);
      moved = true;
    }
    if (moveState.right) {
      moveOffset.addScaledVector(rightVec, speed);
      moved = true;
    }
    if (moveState.up) {
      moveOffset.y += speed * 0.7;
      moved = true;
    }
    if (moveState.down) {
      moveOffset.y -= speed * 0.7;
      moved = true;
    }

    if (moved) {
      activeCam.position.add(moveOffset);
      activeCam.position.x = THREE.MathUtils.clamp(activeCam.position.x, -26, 26);
      activeCam.position.z = THREE.MathUtils.clamp(activeCam.position.z, -26, 26);
      activeCam.position.y = THREE.MathUtils.clamp(activeCam.position.y, 1.2, 16);

      if (controlsRef.current) {
        controlsRef.current.target.add(moveOffset);
        controlsRef.current.update();
      }
    }

    // Apply Stereoscopic Eye Offset if enabled
    if (eyeOffset !== 0) {
      activeCam.position.x += eyeOffset * 0.05;
    }

    // Gyroscope tracking for iOS & Android
    if (gyroEnabled) {
      activeCam.quaternion.slerp(gyroQuatRef.current, 0.15);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      maxPolarAngle={Math.PI / 2 + 0.06}
      minDistance={1.5}
      maxDistance={45}
      target={[0, 4.5, -4]}
      enabled={!gyroEnabled}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN
      }}
    />
  );
}

// Scene Content Component
function SanctuarySceneContent({
  torchIntensity,
  activeColorTheme,
  fogNear,
  fogFar,
  hoveredBook,
  setHoveredBook,
  handleGrabBook,
  gazedTargetId,
  hoveredTargetId,
  onGazeStart,
  onGazeEnd,
  onSelectAngel,
  onSelectShelf,
  onOpenFacsimile,
  onPlayWhisper
}: {
  torchIntensity: number;
  activeColorTheme: { color1: string; color2: string };
  fogNear: number;
  fogFar: number;
  hoveredBook: string | null;
  setHoveredBook: (title: string | null) => void;
  handleGrabBook: (book: SacredText) => void;
  gazedTargetId: string | null;
  hoveredTargetId: string | null;
  onGazeStart: (id: string) => void;
  onGazeEnd: () => void;
  onSelectAngel: (angel: AngelicGuide) => void;
  onSelectShelf: (shelf: AlphabeticalShelfSection) => void;
  onOpenFacsimile?: () => void;
  onPlayWhisper?: (txt: string) => void;
}) {
  return (
    <>
      <color attach="background" args={['#0c0a07']} />
      <ambientLight intensity={0.35 * Math.max(0.5, torchIntensity * 0.8)} />
      <fog attach="fog" args={['#0c0a07', fogNear, fogFar]} />

      {/* Sky & Sparkles */}
      <Stars radius={48} depth={35} count={1600} factor={3.5} saturation={0} fade speed={1.2} />
      <Sparkles
        count={Math.round(110 * Math.max(0.4, torchIntensity))}
        scale={[28, 14, 34]}
        size={3.0 * Math.min(torchIntensity, 1.5)}
        speed={0.4 * torchIntensity}
        color="#fde68a"
      />

      {/* Large Castle Architecture with Golden Calcutta Marble & Nero Marquina Columns */}
      <LargeCastleStructure />

      {/* 3D World Central Manuscript Pedestal & Codex (The 40,000 Catalog Core) at [0, 0, 0] */}
      <CentralManuscriptPedestal3D
        onOpenFacsimile={onOpenFacsimile || (() => {})}
        onPlayWhisper={onPlayWhisper || (() => {})}
        isGazed={gazedTargetId === 'central-manuscript-pedestal'}
        isHovered={hoveredTargetId === 'central-manuscript-pedestal'}
        onGazeStart={onGazeStart}
        onGazeEnd={onGazeEnd}
      />

      {/* Holographic Torches */}
      {[-10, 10, -15, 15].map((x, i) => (
        <group key={i}>
          <TorchFire
            position={[x, 6, -8]}
            color1={activeColorTheme.color1}
            color2={activeColorTheme.color2}
            intensity={torchIntensity}
          />
          <TorchFire
            position={[x * 0.8, 6, 8]}
            color1={i % 2 === 0 ? activeColorTheme.color2 : activeColorTheme.color1}
            color2={i % 2 === 0 ? activeColorTheme.color1 : activeColorTheme.color2}
            intensity={torchIntensity * 0.9}
          />
        </group>
      ))}

      {/* 8 Archangelic Guardians & Teleport Anchors */}
      {ANGELIC_GUIDES.map((angel) => (
        <AngelicGuardian3D
          key={angel.id}
          angel={angel}
          isGazed={gazedTargetId === angel.id}
          isHovered={hoveredTargetId === angel.id}
          onGazeStart={onGazeStart}
          onGazeEnd={onGazeEnd}
          onClick={() => onSelectAngel(angel)}
        />
      ))}

      {/* 8 Alphabetical Bookshelves (A through Z) Housing the 40,000 Manuscripts */}
      {ALPHABETICAL_SHELVES.map((shelf) => (
        <AlphabeticalBookshelf3D
          key={shelf.id}
          shelf={shelf}
          isGazed={gazedTargetId === shelf.id}
          isHovered={hoveredTargetId === shelf.id}
          onGazeStart={onGazeStart}
          onGazeEnd={onGazeEnd}
          onClick={() => onSelectShelf(shelf)}
        />
      ))}

      {/* 16 Sacred Wall Codices Placed Alphabetically */}
      {SACRED_TEXTS.map((book, i) => (
        <SacredWallText
          key={book.title}
          book={book}
          index={i}
          onGrab={handleGrabBook}
          isHovered={hoveredBook === book.title}
          onHover={(hov) => setHoveredBook(hov ? book.title : null)}
        />
      ))}

      {/* 10 Iridescent Floating Runes */}
      {RUNES.map((rune, i) => (
        <FloatingRune key={rune.symbol} rune={rune} index={i} total={RUNES.length} />
      ))}
    </>
  );
}

export function ScottishRuinCastleVR({
  onClose,
  isSidebarOpen = true,
  onToggleSidebar
}: {
  onClose?: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const [grabbedBook, setGrabbedBook] = useState<SacredText | null>(null);
  const [hoveredBook, setHoveredBook] = useState<string | null>(null);
  const [isWhispering, setIsWhispering] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [windVolume, setWindVolume] = useState<number>(0.25);
  const [torchIntensity, setTorchIntensity] = useState<number>(1.0);
  const [torchColorPreset, setTorchColorPreset] = useState<string>('holographic');
  const [fogNear, setFogNear] = useState<number>(14);
  const [fogFar, setFogFar] = useState<number>(65);
  const [isControlPanelOpen, setIsControlPanelOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hideAllUI, setHideAllUI] = useState<boolean>(false);
  const [gyroEnabled, setGyroEnabled] = useState<boolean>(false);
  const [isStereoVR, setIsStereoVR] = useState<boolean>(false);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(true);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(false);
  const [showRadarOverlay, setShowRadarOverlay] = useState<boolean>(true);
  const [cameraTransform, setCameraTransform] = useState<CameraTransform>({
    x: 0,
    y: 5.5,
    z: 20,
    rotY: 0,
    forwardX: 0,
    forwardZ: -1
  });

  // Gaze-based Teleportation & Angelic Sanctuary States
  const [gazeTeleportEnabled, setGazeTeleportEnabled] = useState<boolean>(true);
  const [gazedTargetId, setGazedTargetId] = useState<string | null>(null);
  const [hoveredTargetId, setHoveredTargetId] = useState<string | null>(null);
  const [gazeProgress, setGazeProgress] = useState<number>(0);
  const [teleportTarget, setTeleportTarget] = useState<{
    pos: [number, number, number];
    lookAt: [number, number, number];
  } | null>(null);
  const [activeAngelBanner, setActiveAngelBanner] = useState<AngelicGuide | null>(null);

  // Fragile Manuscript Facsimile & 40,000 Catalog Modal State
  const [isFacsimileModalOpen, setIsFacsimileModalOpen] = useState<boolean>(false);
  const [initialFacsimileId, setInitialFacsimileId] = useState<string>('facsimile-1qisa-a');
  const [initialShelfId, setInitialShelfId] = useState<string>('shelf-a-c');

  // Walking movement state
  const [moveState, setMoveState] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const gazeTimerRef = useRef<any>(null);
  const gazeStartTimeRef = useRef<number>(0);

  // Detect Mobile / Touch Screen
  useEffect(() => {
    const isMobile =
      /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) ||
      'ontouchstart' in window;
    setIsMobileDevice(isMobile);
  }, []);

  // Web Speech API Voice Whisper Synthesizer
  const playWhisper = useCallback(
    (text: string) => {
      if (!soundEnabled) return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.pitch = 0.85;
          utterance.rate = 0.88;
          utterance.volume = 0.9;
          setIsWhispering(true);
          utterance.onend = () => setIsWhispering(false);
          utterance.onerror = () => setIsWhispering(false);
          window.speechSynthesis.speak(utterance);
        }
      } catch (err) {
        console.warn('Speech synthesis error:', err);
      }
    },
    [soundEnabled]
  );

  // Teleport to an Angelic Guide or Bookshelf Waypoint
  const executeTeleport = useCallback(
    (targetId: string) => {
      // Find if target is Angel
      const angel = ANGELIC_GUIDES.find((a) => a.id === targetId);
      if (angel) {
        triggerPortalTransition();
        setTeleportTarget({ pos: angel.waypoint, lookAt: angel.position });
        setActiveAngelBanner(angel);
        playWhisper(angel.voiceWhisper);
        return;
      }

      // Find if target is Shelf
      const shelf = ALPHABETICAL_SHELVES.find((s) => s.id === targetId);
      if (shelf) {
        triggerPortalTransition();
        const shelfLookAt: [number, number, number] = [
          shelf.position[0] * 0.7,
          4.5,
          shelf.position[2]
        ];
        setTeleportTarget({
          pos: [shelf.position[0] * 0.55, 4.5, shelf.position[2]],
          lookAt: shelf.position
        });
        setInitialShelfId(shelf.id);
        setIsFacsimileModalOpen(true);
        playWhisper(
          `Opening Shelf Section ${shelf.letterRange}: ${shelf.title}. Cataloguing ${shelf.manuscriptCount.toLocaleString()} manuscripts.`
        );
      }
    },
    [playWhisper]
  );

  // Gaze progress tracking loop
  const handleGazeStart = useCallback(
    (targetId: string) => {
      setHoveredTargetId(targetId);
      if (!gazeTeleportEnabled) return;

      setGazedTargetId(targetId);
      gazeStartTimeRef.current = performance.now();

      if (gazeTimerRef.current) clearInterval(gazeTimerRef.current);

      const duration = 1500; // 1.5 seconds gaze dwell time
      gazeTimerRef.current = setInterval(() => {
        const elapsed = performance.now() - gazeStartTimeRef.current;
        const progress = Math.min(100, (elapsed / duration) * 100);
        setGazeProgress(progress);

        if (progress >= 100) {
          clearInterval(gazeTimerRef.current);
          setGazedTargetId(null);
          setGazeProgress(0);
          executeTeleport(targetId);
        }
      }, 30);
    },
    [gazeTeleportEnabled, executeTeleport]
  );

  const handleGazeEnd = useCallback(() => {
    setHoveredTargetId(null);
    setGazedTargetId(null);
    setGazeProgress(0);
    if (gazeTimerRef.current) {
      clearInterval(gazeTimerRef.current);
      gazeTimerRef.current = null;
    }
  }, []);

  const handleGrabBook = useCallback(
    (book: SacredText) => {
      setGrabbedBook(book);
      playWhisper(book.content);
    },
    [playWhisper]
  );

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {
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
  };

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

  const handleToggleGyro = async () => {
    if (!gyroEnabled) {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof (DeviceOrientationEvent as any).requestPermission === 'function'
      ) {
        try {
          const permission = await (DeviceOrientationEvent as any).requestPermission();
          if (permission === 'granted') setGyroEnabled(true);
        } catch (e) {
          setGyroEnabled(true);
        }
      } else {
        setGyroEnabled(true);
      }
    } else {
      setGyroEnabled(false);
    }
  };

  // Keyboard navigation controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (grabbedBook || isFacsimileModalOpen) return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setMoveState((s) => ({ ...s, forward: true }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setMoveState((s) => ({ ...s, backward: true }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setMoveState((s) => ({ ...s, left: true }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setMoveState((s) => ({ ...s, right: true }));
          break;
        case 'KeyE':
        case 'Space':
          setMoveState((s) => ({ ...s, up: true }));
          break;
        case 'KeyQ':
        case 'ShiftLeft':
          setMoveState((s) => ({ ...s, down: true }));
          break;
        case 'KeyH':
          setHideAllUI((h) => !h);
          break;
        case 'KeyF':
          handleToggleFullscreen();
          break;
        case 'KeyV':
          setIsStereoVR((v) => !v);
          break;
        case 'KeyR':
          setShowRadarOverlay((r) => !r);
          break;
        case 'KeyM':
          setIsFacsimileModalOpen(true);
          break;
        case 'Escape':
          if (hideAllUI) setHideAllUI(false);
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setMoveState((s) => ({ ...s, forward: false }));
          break;
        case 'KeyS':
        case 'ArrowDown':
          setMoveState((s) => ({ ...s, backward: false }));
          break;
        case 'KeyA':
        case 'ArrowLeft':
          setMoveState((s) => ({ ...s, left: false }));
          break;
        case 'KeyD':
        case 'ArrowRight':
          setMoveState((s) => ({ ...s, right: false }));
          break;
        case 'KeyE':
        case 'Space':
          setMoveState((s) => ({ ...s, up: false }));
          break;
        case 'KeyQ':
        case 'ShiftLeft':
          setMoveState((s) => ({ ...s, down: false }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [grabbedBook, isFacsimileModalOpen, hideAllUI]);

  const activeColorTheme = useMemo(() => {
    return (
      TORCH_COLOR_PRESETS.find((p) => p.id === torchColorPreset) || TORCH_COLOR_PRESETS[0]
    );
  }, [torchColorPreset]);

  const gazedObjectLabel = useMemo(() => {
    if (!gazedTargetId && !hoveredTargetId) return null;
    const targetId = gazedTargetId || hoveredTargetId;
    const angel = ANGELIC_GUIDES.find((a) => a.id === targetId);
    if (angel) return `${angel.name} (${angel.role.split('&')[0].trim()})`;
    const shelf = ALPHABETICAL_SHELVES.find((s) => s.id === targetId);
    if (shelf) return `Shelf [ ${shelf.letterRange} ]: ${shelf.title}`;
    return null;
  }, [gazedTargetId, hoveredTargetId]);

  return (
    <div
      ref={containerRef}
      id="scottish-ruin-castle-vr-root"
      className={`relative w-full h-full min-h-0 flex-1 flex flex-col bg-black overflow-hidden select-none font-sans ${
        isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen' : ''
      }`}
    >
      {/* Zen Mode Unhide Banner */}
      {hideAllUI && (
        <button
          onClick={() => setHideAllUI(false)}
          id="restore-ui-button"
          className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-black/80 hover:bg-amber-950 border border-amber-600/70 text-amber-300 text-xs font-serif rounded-full shadow-2xl backdrop-blur-md transition-all cursor-pointer"
        >
          <Eye className="w-4 h-4 text-amber-400" />
          <span>Restore Sanctuary HUD (Press 'H' or Click)</span>
        </button>
      )}

      {/* Top Floating Glass Navigation Header Bar */}
      {!hideAllUI && (
        <header
          id="sanctuary-vr-header"
          className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3.5 bg-gradient-to-b from-black/90 via-black/60 to-transparent pointer-events-none transition-all"
        >
          {/* Sanctuary Branding */}
          <div className="flex items-center gap-2.5 pointer-events-auto">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-amber-950/90 border border-amber-500/80 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-950/60 ring-1 ring-amber-400/30">
              <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-xs sm:text-sm font-serif font-bold text-amber-100 tracking-wide uppercase drop-shadow-md">
                  Archivum Apostolicum VR
                </h1>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-900/60 text-amber-300 border border-amber-600/50 hidden xs:inline-block">
                  40,000 CODICES
                </span>
              </div>
              <p className="text-[10px] text-amber-400/80 font-light truncate max-w-[200px] sm:max-w-xs">
                Golden Calcutta Marble • Greek Basalt Pillars • Seraphic Gaze
              </p>
            </div>
          </div>

          {/* Action Tools & VR Controls */}
          <div className="flex items-center gap-1 sm:gap-2 pointer-events-auto">
            {/* 40,000 Manuscripts Facsimile Modal Trigger */}
            <button
              onClick={() => setIsFacsimileModalOpen(true)}
              id="open-facsimile-modal-btn"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-500/80 text-amber-200 text-xs font-serif shadow-md transition-all cursor-pointer ring-1 ring-amber-400/20"
              title="Open Fragile 40,000 Manuscript Facsimile Explorer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">40,000 MSS Facsimile</span>
            </button>

            {/* Depth Scope & Scanning Radar Overlay Toggle */}
            <button
              onClick={() => setShowRadarOverlay(!showRadarOverlay)}
              id="toggle-radar-overlay-header-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer text-xs font-serif ${
                showRadarOverlay
                  ? 'bg-amber-900/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40'
                  : 'bg-black/70 hover:bg-amber-950/60 border-amber-800/60 text-amber-300/80'
              }`}
              title="Toggle Depth Gauge & Dynamic SVG Radar Scope (Key: R)"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">
                {showRadarOverlay ? 'Radar: ON' : 'Radar'}
              </span>
            </button>

            {/* Gaze Teleport Toggle */}
            <button
              onClick={() => setGazeTeleportEnabled(!gazeTeleportEnabled)}
              id="toggle-gaze-teleport-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer text-xs font-serif ${
                gazeTeleportEnabled
                  ? 'bg-amber-900/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40'
                  : 'bg-black/70 hover:bg-amber-950/60 border-amber-800/60 text-amber-300/80'
              }`}
              title="Toggle Gaze-Based Teleportation System"
            >
              <Crosshair className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">
                {gazeTeleportEnabled ? 'Gaze Teleport: ON' : 'Gaze Teleport'}
              </span>
            </button>

            {/* Gyroscope 360 Look Button */}
            <button
              onClick={handleToggleGyro}
              id="toggle-gyro-motion-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer text-xs font-serif ${
                gyroEnabled
                  ? 'bg-amber-900/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40'
                  : 'bg-black/70 hover:bg-amber-950/60 border-amber-800/60 text-amber-300/80'
              }`}
              title="Toggle Phone Gyroscope 360 Motion Look"
            >
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">{gyroEnabled ? 'Gyro: ON' : 'Gyro Look'}</span>
            </button>

            {/* Cardboard Dual-Lens Stereoscopic VR Toggle */}
            <button
              onClick={() => setIsStereoVR(!isStereoVR)}
              id="toggle-stereo-vr-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer text-xs font-serif ${
                isStereoVR
                  ? 'bg-amber-900/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40'
                  : 'bg-black/70 hover:bg-amber-950/60 border-amber-800/60 text-amber-300/80'
              }`}
              title="Toggle Cardboard Dual-Lens Stereoscopic Split VR"
            >
              <Glasses className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">VR Split</span>
            </button>

            {/* Toggle App Sidebar */}
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                id="toggle-app-sidebar-from-vr-btn"
                className="p-2 sm:p-2.5 rounded-xl bg-black/70 hover:bg-amber-950/60 border border-amber-800/60 text-amber-300/80 backdrop-blur-md transition-all cursor-pointer"
                title={isSidebarOpen ? 'Hide App Sidebar' : 'Show App Sidebar'}
              >
                {isSidebarOpen ? (
                  <PanelLeftClose className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                ) : (
                  <PanelLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                )}
              </button>
            )}

            {/* Hide All UI / Pure Zen Mode Toggle */}
            <button
              onClick={() => setHideAllUI(true)}
              id="hide-all-ui-btn"
              className="p-2 sm:p-2.5 rounded-xl bg-black/70 hover:bg-amber-950/60 border border-amber-800/60 text-amber-300/80 backdrop-blur-md transition-all cursor-pointer"
              title="Hide All UI Overlays (Zen Mode)"
            >
              <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            </button>

            {/* Control Panel Toggle */}
            <button
              onClick={() => setIsControlPanelOpen(!isControlPanelOpen)}
              id="toggle-control-panel-visibility-btn"
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer text-xs font-serif ${
                isControlPanelOpen
                  ? 'bg-amber-950/90 border-amber-500 text-amber-200 shadow-md shadow-amber-950/50'
                  : 'bg-black/70 hover:bg-amber-950/60 border-amber-800/60 text-amber-300/80'
              }`}
              title="Sanctuary Controls"
            >
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Controls</span>
            </button>

            {/* Sound Toggle */}
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (!next && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }
              }}
              id="toggle-castle-sound-btn"
              className={`p-2 sm:p-2.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                soundEnabled
                  ? 'bg-amber-950/80 border-amber-700/80 text-amber-200 hover:bg-amber-900'
                  : 'bg-black/60 border-stone-800 text-stone-400 hover:bg-stone-900'
              }`}
              title={soundEnabled ? 'Mute Godly Winds & Whispers' : 'Enable Godly Winds & Whispers'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-stone-400" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={handleToggleFullscreen}
              id="toggle-castle-fullscreen-btn"
              className={`p-2 sm:p-2.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                isFullscreen
                  ? 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/40'
                  : 'bg-black/60 hover:bg-amber-950/60 border-amber-900/60 text-amber-200'
              }`}
              title={isFullscreen ? 'Exit Fullscreen (Key: F / Esc)' : 'Toggle Fullscreen Mode (Key: F)'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>

            {/* Close / Return */}
            {onClose && (
              <button
                onClick={onClose}
                id="close-castle-vr-btn"
                className="p-2 sm:p-2.5 rounded-xl bg-amber-900/80 hover:bg-amber-800 text-amber-100 border border-amber-700/80 backdrop-blur-md transition-all cursor-pointer shadow-lg"
                title="Return to Paleography Workspace"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            )}
          </div>
        </header>
      )}

      {/* Angelic Waypoint Selector Bar (Instant Teleport to Any Angel) */}
      {!hideAllUI && (
        <div className="absolute top-14 sm:top-16 left-3 sm:left-6 right-3 sm:right-6 z-20 pointer-events-none flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-1.5 pointer-events-auto bg-black/85 backdrop-blur-md p-1.5 rounded-2xl border border-amber-800/60 shadow-xl overflow-x-auto">
            <span className="text-[10px] font-mono uppercase text-amber-400 font-bold px-2 shrink-0 flex items-center gap-1">
              <span>✦</span> Angels:
            </span>
            {ANGELIC_GUIDES.map((angel) => (
              <button
                key={angel.id}
                onClick={() => executeTeleport(angel.id)}
                id={`teleport-angel-${angel.id}-btn`}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-serif transition-all cursor-pointer shrink-0 border ${
                  activeAngelBanner?.id === angel.id
                    ? 'bg-amber-900/90 border-amber-400 text-amber-100 font-bold shadow-sm'
                    : 'bg-black/60 hover:bg-amber-950/60 border-amber-900/40 text-stone-300 hover:text-amber-200'
                }`}
                title={`Teleport to ${angel.name} • ${angel.title}`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: angel.color }}
                ></span>
                <span className="whitespace-nowrap">{angel.name.replace('Archangel ', '')}</span>
              </button>
            ))}
          </div>

          {/* Quick Alphabetical Shelf Stacks Trigger */}
          <div className="hidden lg:flex items-center gap-1 pointer-events-auto bg-black/85 backdrop-blur-md p-1.5 rounded-2xl border border-amber-800/60 shadow-xl">
            <span className="text-[10px] font-mono uppercase text-amber-400 font-bold px-2 shrink-0">
              Shelves A–Z:
            </span>
            {ALPHABETICAL_SHELVES.map((shelf) => (
              <button
                key={shelf.id}
                onClick={() => executeTeleport(shelf.id)}
                id={`teleport-shelf-${shelf.id}-btn`}
                className="px-2 py-0.5 rounded-lg bg-black/60 hover:bg-amber-950/70 border border-amber-900/40 text-[10px] font-mono text-amber-200/90 transition-all cursor-pointer shrink-0"
                title={`Open Shelf [ ${shelf.letterRange} ]: ${shelf.title}`}
              >
                {shelf.letterRange}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Floating Angel Subtitle / Whisper Banner */}
      {activeAngelBanner && !hideAllUI && (
        <div className="absolute top-28 sm:top-32 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center bg-black/90 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-amber-600/80 shadow-2xl max-w-xl w-[92vw] text-center animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between w-full pb-1 mb-1 border-b border-amber-900/40">
            <div className="flex items-center gap-2">
              <span className="text-sm">{activeAngelBanner.symbol}</span>
              <span className="text-xs font-serif font-bold text-amber-200">
                {activeAngelBanner.name} • {activeAngelBanner.hebrewName}
              </span>
            </div>
            <button
              onClick={() => setActiveAngelBanner(null)}
              className="text-stone-400 hover:text-amber-200 cursor-pointer p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs font-serif italic text-amber-100 leading-relaxed">
            {activeAngelBanner.voiceWhisper}
          </p>
          <div className="mt-2 flex items-center justify-between w-full text-[10px] font-mono text-amber-400/80">
            <span>Domain: {activeAngelBanner.celestialDomain}</span>
            <span>Codex: {activeAngelBanner.sacredCodex}</span>
          </div>
        </div>
      )}

      {/* Floating Sanctuary Control Panel */}
      {isControlPanelOpen && !hideAllUI && (
        <div
          id="sanctuary-floating-control-panel"
          className="absolute top-16 sm:top-18 right-2 sm:right-4 z-30 w-[calc(100vw-16px)] sm:w-84 max-h-[80vh] overflow-y-auto bg-[#0e0b07]/95 backdrop-blur-xl border border-amber-700/70 rounded-2xl p-3.5 sm:p-4 shadow-2xl text-amber-100 ring-1 ring-amber-500/20 pointer-events-auto transition-all animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-amber-800/50">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-950 border border-amber-700/60 text-amber-400">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-serif font-bold text-amber-200 uppercase tracking-wider">
                  Sanctuary Controls
                </h3>
                <p className="text-[10px] text-amber-400/70">Audio, Gaze & VR Settings</p>
              </div>
            </div>

            <button
              onClick={() => setIsControlPanelOpen(false)}
              id="close-control-panel-btn"
              className="p-1 rounded-lg text-amber-400/60 hover:text-amber-200 hover:bg-amber-950/80 transition-all cursor-pointer"
              title="Minimize Panel"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>

          {/* Section: Gaze Teleportation & VR */}
          <div className="space-y-2 mb-3.5 p-2.5 bg-black/50 rounded-xl border border-amber-950">
            <div className="text-[11px] font-serif font-semibold text-amber-300 flex items-center justify-between">
              <span>Gaze-Based Teleportation</span>
              <span className="text-[9px] uppercase font-mono text-amber-400/70">1.5s Dwell</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                onClick={() => setGazeTeleportEnabled(!gazeTeleportEnabled)}
                id="panel-toggle-gaze-teleport-btn"
                className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left text-[10px] transition-all cursor-pointer ${
                  gazeTeleportEnabled
                    ? 'bg-amber-900/70 border-amber-400 text-amber-100 font-semibold'
                    : 'bg-black/60 border-amber-900/40 text-stone-300 hover:text-amber-200'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  {gazeTeleportEnabled ? 'Gaze Teleport: ON' : 'Gaze Teleport: OFF'}
                </span>
              </button>

              <button
                onClick={() => setIsFacsimileModalOpen(true)}
                id="panel-open-40k-modal-btn"
                className="flex items-center gap-1.5 p-1.5 rounded-lg border border-amber-800/60 bg-amber-950/60 text-amber-200 hover:bg-amber-900/70 text-left text-[10px] transition-all cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">40,000 MSS Index</span>
              </button>

              <button
                onClick={handleToggleGyro}
                id="panel-toggle-gyro-btn"
                className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left text-[10px] transition-all cursor-pointer ${
                  gyroEnabled
                    ? 'bg-amber-900/70 border-amber-400 text-amber-100 font-semibold'
                    : 'bg-black/60 border-amber-900/40 text-stone-300 hover:text-amber-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{gyroEnabled ? 'Gyro Look: ON' : 'Phone Gyro 360°'}</span>
              </button>

              <button
                onClick={() => setIsStereoVR(!isStereoVR)}
                id="panel-toggle-cardboard-btn"
                className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left text-[10px] transition-all cursor-pointer ${
                  isStereoVR
                    ? 'bg-amber-900/70 border-amber-400 text-amber-100 font-semibold'
                    : 'bg-black/60 border-amber-900/40 text-stone-300 hover:text-amber-200'
                }`}
              >
                <Glasses className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{isStereoVR ? 'VR Split: ON' : 'Dual-Eye VR'}</span>
              </button>

              <button
                onClick={() => setShowRadarOverlay(!showRadarOverlay)}
                id="panel-toggle-radar-overlay-btn"
                className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-left text-[10px] transition-all cursor-pointer ${
                  showRadarOverlay
                    ? 'bg-amber-900/70 border-amber-400 text-amber-100 font-semibold'
                    : 'bg-black/60 border-amber-900/40 text-stone-300 hover:text-amber-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{showRadarOverlay ? 'Radar HUD: ON' : 'Radar HUD: OFF'}</span>
              </button>
            </div>
          </div>

          {/* Section: Godly Winds & Whispers */}
          <div className="space-y-2.5 mb-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-xs font-medium text-amber-100">‘Godly Winds’ Soundscape</span>
              </div>
              <button
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (!next && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                  }
                }}
                id="panel-toggle-godly-winds-btn"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border transition-all cursor-pointer ${
                  soundEnabled
                    ? 'bg-amber-900/60 border-amber-500 text-amber-200 ring-1 ring-amber-500/30'
                    : 'bg-black/50 border-stone-800 text-stone-400'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    soundEnabled ? 'bg-emerald-400 animate-ping' : 'bg-stone-500'
                  }`}
                ></span>
                <span>{soundEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* Volume Slider */}
            <div className="space-y-1.5 bg-black/40 p-2.5 rounded-xl border border-amber-950">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300">Wind Volume</span>
                <span className="font-mono text-amber-300 font-bold">
                  {soundEnabled ? `${Math.round(windVolume * 100)}%` : 'Muted'}
                </span>
              </div>
              <input
                type="range"
                id="panel-wind-volume-slider"
                min="0"
                max="1"
                step="0.01"
                value={windVolume}
                disabled={!soundEnabled}
                onChange={(e) => setWindVolume(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-amber-950 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Section: Torch Particle Effects Intensity */}
          <div className="space-y-2.5 pt-2.5 border-t border-amber-800/40 mb-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-medium text-amber-100">Torch Flame Intensity</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 border border-amber-700/60 text-amber-300">
                {(torchIntensity * 100).toFixed(0)}%
              </span>
            </div>

            <div className="space-y-1.5 bg-black/40 p-2.5 rounded-xl border border-amber-950">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300">Flame Surge</span>
                <span className="font-mono text-amber-400 font-bold">{torchIntensity.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                id="panel-torch-intensity-slider"
                min="0.1"
                max="3.0"
                step="0.05"
                value={torchIntensity}
                onChange={(e) => setTorchIntensity(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-amber-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Color Palette Switcher */}
            <div className="space-y-1.5 bg-black/40 p-2.5 rounded-xl border border-amber-950">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300 flex items-center gap-1.5">
                  <Palette className="w-3 h-3 text-amber-400" />
                  <span>Holographic Color Palette</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                {TORCH_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setTorchColorPreset(preset.id)}
                    id={`preset-color-${preset.id}-btn`}
                    className={`flex items-center gap-2 p-1.5 rounded-lg border text-left text-[10px] transition-all cursor-pointer ${
                      torchColorPreset === preset.id
                        ? 'bg-amber-900/70 border-amber-400 text-amber-100'
                        : 'bg-black/50 border-amber-900/40 text-stone-400 hover:text-amber-200 hover:bg-amber-950/40'
                    }`}
                  >
                    <div className="flex items-center -space-x-1 shrink-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/50"
                        style={{ backgroundColor: preset.color1 }}
                      ></span>
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/50"
                        style={{ backgroundColor: preset.color2 }}
                      ></span>
                    </div>
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reset Controls Button */}
          <button
            onClick={() => {
              setTorchIntensity(1.0);
              setWindVolume(0.25);
              setSoundEnabled(true);
              setTorchColorPreset('holographic');
              setFogNear(14);
              setFogFar(65);
              setGyroEnabled(false);
              setIsStereoVR(false);
              setGazeTeleportEnabled(true);
            }}
            id="reset-sanctuary-controls-btn"
            className="w-full py-2 flex items-center justify-center gap-1.5 text-[11px] font-serif text-amber-400/80 hover:text-amber-200 bg-black/40 hover:bg-amber-950/50 rounded-xl border border-amber-900/50 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Default Sanctuary Settings</span>
          </button>
        </div>
      )}

      {/* Main 3D Canvas Viewport in Responsive Container */}
      <div
        id="canvas-holder"
        className="canvas-holder w-full flex-1 min-h-0 relative cursor-grab active:cursor-grabbing flex items-center justify-center overflow-hidden bg-black"
        style={{ width: '100%', height: '100%' }}
      >
        {isStereoVR ? (
          /* Dual-Lens Stereoscopic Split Screen for Mobile VR Headsets (Cardboard) */
          <div className="w-full h-full flex flex-row relative min-h-0">
            {/* Left Eye View */}
            <div className="w-1/2 h-full relative border-r border-black min-h-0">
              <Canvas
                dpr={[1, 2.5]}
                camera={{ position: [-0.035, 5.5, 20], fov: 65 }}
                gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
                className="responsive-canvas"
                style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
              >
                <Suspense fallback={null}>
                  <SanctuarySceneContent
                    torchIntensity={torchIntensity}
                    activeColorTheme={activeColorTheme}
                    fogNear={fogNear}
                    fogFar={fogFar}
                    hoveredBook={hoveredBook}
                    setHoveredBook={setHoveredBook}
                    handleGrabBook={handleGrabBook}
                    gazedTargetId={gazedTargetId}
                    hoveredTargetId={hoveredTargetId}
                    onGazeStart={handleGazeStart}
                    onGazeEnd={handleGazeEnd}
                    onSelectAngel={(angel) => executeTeleport(angel.id)}
                    onSelectShelf={(shelf) => executeTeleport(shelf.id)}
                    onOpenFacsimile={() => setIsFacsimileModalOpen(true)}
                    onPlayWhisper={playWhisper}
                  />
                  <CastleCameraController
                    gyroEnabled={gyroEnabled}
                    moveState={moveState}
                    isStereoVR={true}
                    eyeOffset={-0.035}
                    teleportTarget={teleportTarget}
                    onTeleportComplete={() => setTeleportTarget(null)}
                    onCameraUpdate={setCameraTransform}
                  />
                </Suspense>
              </Canvas>

              {/* Left Eye Gaze Reticle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center">
                <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-amber-500/30"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-amber-400"
                    strokeDasharray={`${gazeProgress}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)] -mt-5"></div>
              </div>
            </div>

            {/* Right Eye View */}
            <div className="w-1/2 h-full relative min-h-0">
              <Canvas
                dpr={[1, 2.5]}
                camera={{ position: [0.035, 5.5, 20], fov: 65 }}
                gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
                className="responsive-canvas"
                style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
              >
                <Suspense fallback={null}>
                  <SanctuarySceneContent
                    torchIntensity={torchIntensity}
                    activeColorTheme={activeColorTheme}
                    fogNear={fogNear}
                    fogFar={fogFar}
                    hoveredBook={hoveredBook}
                    setHoveredBook={setHoveredBook}
                    handleGrabBook={handleGrabBook}
                    gazedTargetId={gazedTargetId}
                    hoveredTargetId={hoveredTargetId}
                    onGazeStart={handleGazeStart}
                    onGazeEnd={handleGazeEnd}
                    onSelectAngel={(angel) => executeTeleport(angel.id)}
                    onSelectShelf={(shelf) => executeTeleport(shelf.id)}
                    onOpenFacsimile={() => setIsFacsimileModalOpen(true)}
                    onPlayWhisper={playWhisper}
                  />
                  <CastleCameraController
                    gyroEnabled={gyroEnabled}
                    moveState={moveState}
                    isStereoVR={true}
                    eyeOffset={0.035}
                    teleportTarget={teleportTarget}
                    onTeleportComplete={() => setTeleportTarget(null)}
                  />
                </Suspense>
              </Canvas>

              {/* Right Eye Gaze Reticle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center">
                <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-amber-500/30"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-amber-400"
                    strokeDasharray={`${gazeProgress}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)] -mt-5"></div>
              </div>
            </div>

            {/* Center VR Divider Line */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-black z-10 pointer-events-none"></div>
          </div>
        ) : (
          /* Standard Single High-Fidelity 3D Viewport */
          <div className="w-full h-full relative flex-1 min-h-0">
            <Canvas
              dpr={[1, 2.5]}
              camera={{ position: [0, 5.5, 20], fov: 60 }}
              gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
              className="responsive-canvas"
              style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
            >
              <Suspense fallback={null}>
                <SanctuarySceneContent
                  torchIntensity={torchIntensity}
                  activeColorTheme={activeColorTheme}
                  fogNear={fogNear}
                  fogFar={fogFar}
                  hoveredBook={hoveredBook}
                  setHoveredBook={setHoveredBook}
                  handleGrabBook={handleGrabBook}
                  gazedTargetId={gazedTargetId}
                  hoveredTargetId={hoveredTargetId}
                  onGazeStart={handleGazeStart}
                  onGazeEnd={handleGazeEnd}
                  onSelectAngel={(angel) => executeTeleport(angel.id)}
                  onSelectShelf={(shelf) => executeTeleport(shelf.id)}
                  onOpenFacsimile={() => setIsFacsimileModalOpen(true)}
                  onPlayWhisper={playWhisper}
                />
                <CastleCameraController
                  gyroEnabled={gyroEnabled}
                  moveState={moveState}
                  isStereoVR={false}
                  teleportTarget={teleportTarget}
                  onTeleportComplete={() => setTeleportTarget(null)}
                  onCameraUpdate={setCameraTransform}
                />
              </Suspense>
            </Canvas>

            {/* Center Gaze Teleportation Reticle & Animated Countdown Circle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center select-none">
              <svg
                className={`w-10 h-10 -rotate-90 transition-transform ${
                  gazeProgress > 0 ? 'scale-125' : 'scale-100'
                }`}
                viewBox="0 0 36 36"
              >
                <path
                  className="text-amber-500/25"
                  strokeWidth="2.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-amber-400 transition-all duration-75"
                  strokeDasharray={`${gazeProgress}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div
                className={`w-2 h-2 rounded-full -mt-6 transition-all ${
                  gazeProgress > 0
                    ? 'bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,1)]'
                    : 'bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                }`}
              ></div>

              {/* Gaze Focus Label */}
              {gazedObjectLabel && (
                <div className="mt-8 px-3 py-1 bg-black/85 backdrop-blur-md rounded-full border border-amber-600/70 text-[11px] font-serif text-amber-200 shadow-xl whitespace-nowrap animate-in fade-in zoom-in-90 duration-150">
                  {gazeProgress > 0 ? (
                    <span className="text-sky-300 font-semibold">
                      ✦ Gaze Teleporting ({Math.round(gazeProgress)}%) • {gazedObjectLabel}
                    </span>
                  ) : (
                    <span>• Gaze Locked: {gazedObjectLabel} •</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic SVG Radar Overlay with Distance Depth Gauge, Sweeping Light Beam & Scan Trail */}
        {!hideAllUI && showRadarOverlay && (
          <ScottishRuinCastleRadar
            cameraTransform={cameraTransform}
            onTeleportToTarget={(targetId, pos, lookAt) => {
              triggerPortalTransition();
              setTeleportTarget({ pos, lookAt });
              if (targetId.startsWith('shelf-')) {
                setInitialShelfId(targetId);
                setIsFacsimileModalOpen(true);
              } else {
                const angel = ANGELIC_GUIDES.find((a) => a.id === targetId);
                if (angel) {
                  setActiveAngelBanner(angel);
                  playWhisper(angel.voiceWhisper);
                }
              }
            }}
            gazedTargetId={gazedTargetId}
            hoveredTargetId={hoveredTargetId}
            isStereoVR={isStereoVR}
          />
        )}
      </div>

      {/* On-Screen Mobile Touch Movement Controller (D-Pad) */}
      {showTouchControls && !hideAllUI && (
        <div
          id="mobile-touch-dpad-controller"
          className="absolute bottom-20 left-4 z-20 pointer-events-auto flex flex-col items-center bg-black/75 backdrop-blur-md p-2 rounded-2xl border border-amber-900/60 shadow-2xl transition-all"
        >
          <div className="text-[9px] uppercase font-mono text-amber-400/80 mb-1 flex items-center gap-1">
            <Move className="w-2.5 h-2.5" />
            <span>Walk</span>
          </div>

          <button
            onPointerDown={() => setMoveState((s) => ({ ...s, forward: true }))}
            onPointerUp={() => setMoveState((s) => ({ ...s, forward: false }))}
            onPointerLeave={() => setMoveState((s) => ({ ...s, forward: false }))}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-950/80 hover:bg-amber-900 active:bg-amber-600 active:scale-95 border border-amber-700/60 text-amber-200 transition-all cursor-pointer shadow-md mb-1"
            title="Walk Forward"
            aria-label="Walk Forward"
          >
            <ArrowUp className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            <button
              onPointerDown={() => setMoveState((s) => ({ ...s, left: true }))}
              onPointerUp={() => setMoveState((s) => ({ ...s, left: false }))}
              onPointerLeave={() => setMoveState((s) => ({ ...s, left: false }))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-950/80 hover:bg-amber-900 active:bg-amber-600 active:scale-95 border border-amber-700/60 text-amber-200 transition-all cursor-pointer shadow-md"
              title="Strafe Left"
              aria-label="Strafe Left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onPointerDown={() => setMoveState((s) => ({ ...s, backward: true }))}
              onPointerUp={() => setMoveState((s) => ({ ...s, backward: false }))}
              onPointerLeave={() => setMoveState((s) => ({ ...s, backward: false }))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-950/80 hover:bg-amber-900 active:bg-amber-600 active:scale-95 border border-amber-700/60 text-amber-200 transition-all cursor-pointer shadow-md"
              title="Walk Backward"
              aria-label="Walk Backward"
            >
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              onPointerDown={() => setMoveState((s) => ({ ...s, right: true }))}
              onPointerUp={() => setMoveState((s) => ({ ...s, right: false }))}
              onPointerLeave={() => setMoveState((s) => ({ ...s, right: false }))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-amber-950/80 hover:bg-amber-900 active:bg-amber-600 active:scale-95 border border-amber-700/60 text-amber-200 transition-all cursor-pointer shadow-md"
              title="Strafe Right"
              aria-label="Strafe Right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Whispering Speech Indicator */}
      {isWhispering && (
        <div className="absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 px-4 py-2 bg-purple-950/90 backdrop-blur-md rounded-full border border-purple-500/50 shadow-xl animate-pulse max-w-[90vw]">
          <SparklesIcon className="w-4 h-4 text-purple-300 shrink-0" />
          <span className="text-xs text-purple-200 font-serif italic truncate">
            Celestial winds whisper the sacred revelation...
          </span>
        </div>
      )}

      {/* Bottom Exploration Banner & Alphabetical Codices Quick-Selector */}
      {!hideAllUI && (
        <div className="absolute bottom-4 sm:bottom-6 left-3 sm:left-6 right-3 sm:right-6 z-20 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pointer-events-none">
          {/* Navigation Indicator Banner */}
          <div className="text-[11px] sm:text-xs text-amber-400/80 bg-black/80 backdrop-blur-md px-3 sm:px-5 py-1.5 sm:py-2 rounded-full border border-amber-900/60 shadow-lg pointer-events-auto flex items-center justify-between sm:justify-start gap-2.5">
            <div className="flex items-center gap-2 truncate">
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              <span className="truncate">
                {isMobileDevice
                  ? 'Gaze at Angel/Shelf to Teleport • Swipe to Look'
                  : 'Gaze Reticle or Click Angels/Shelves to Teleport • WASD to Walk'}
              </span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.2 bg-amber-950 text-amber-300 rounded border border-amber-800 shrink-0">
              40,000 MSS
            </span>
          </div>

          {/* Quick Alphabetical Codex Selection Pills (A to Z) */}
          <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto overflow-x-auto max-w-full pb-1 scrollbar-thin">
            {SACRED_TEXTS.map((book) => (
              <button
                key={book.title}
                onClick={() => handleGrabBook(book)}
                id={`quick-select-book-${book.title.replace(/\s+/g, '-').toLowerCase()}`}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 bg-black/85 hover:bg-amber-950/90 border border-amber-800/60 hover:border-amber-500/80 rounded-xl text-[11px] sm:text-xs font-serif text-amber-200 transition-all shadow-md backdrop-blur-md cursor-pointer shrink-0 group"
              >
                <span
                  className="w-2 h-2 rounded-full group-hover:scale-125 transition-transform shrink-0"
                  style={{ backgroundColor: book.color }}
                ></span>
                <span className="whitespace-nowrap">{book.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Grabbed Book Modal Overlay */}
      {grabbedBook && (
        <div
          id="grabbed-sacred-book-modal"
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setGrabbedBook(null)}
        >
          <div
            className="bg-[#0e0b07]/95 border border-amber-700/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 max-w-xl w-full text-center shadow-2xl relative overflow-hidden ring-1 ring-amber-500/20 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Ambient Glow */}
            <div
              className="absolute -top-24 -left-24 w-60 h-60 rounded-full blur-3xl opacity-20 pointer-events-none"
              style={{ backgroundColor: grabbedBook.color }}
            ></div>
            <div
              className="absolute -bottom-24 -right-24 w-60 h-60 rounded-full blur-3xl opacity-20 pointer-events-none"
              style={{ backgroundColor: grabbedBook.color }}
            ></div>

            {/* Header Badge */}
            <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span className="text-[10px] sm:text-xs uppercase font-mono tracking-widest text-amber-400 font-semibold truncate">
                {grabbedBook.subtitle}
              </span>
            </div>

            {/* Book Title */}
            <h3 className="text-2xl sm:text-3xl md:text-4xl text-amber-100 mb-3 sm:mb-4 font-serif tracking-tight font-bold">
              {grabbedBook.title}
            </h3>

            {/* Excerpt Quote */}
            <div className="p-3 sm:p-4 bg-amber-950/40 rounded-xl sm:rounded-2xl border border-amber-800/40 mb-4 sm:mb-6">
              <p className="text-amber-200/90 text-xs sm:text-sm md:text-base font-serif italic leading-relaxed">
                “{grabbedBook.excerpt}”
              </p>
            </div>

            {/* Full Sacred Text Passage */}
            <div className="max-h-40 sm:max-h-52 overflow-y-auto p-3 sm:p-4 bg-black/40 rounded-xl sm:rounded-2xl border border-amber-950 text-left mb-5 sm:mb-8 shadow-inner">
              <p className="text-stone-300 text-xs sm:text-sm font-serif leading-relaxed">
                {grabbedBook.content}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-auto">
              <button
                onClick={() => playWhisper(grabbedBook.content)}
                id="re-hear-whisper-btn"
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-amber-600/80 bg-amber-950/70 hover:bg-amber-900 text-amber-200 text-xs font-medium tracking-wider flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>RE-HEAR WHISPER</span>
              </button>

              <button
                onClick={() => setGrabbedBook(null)}
                id="return-to-ruins-btn"
                className="px-6 sm:px-8 py-2 sm:py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-serif font-bold rounded-full text-xs tracking-widest transition-all shadow-lg hover:shadow-amber-500/20 cursor-pointer"
              >
                RETURN TO RUINS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fragile Manuscript Facsimile & 40,000 Catalog Modal */}
      {isFacsimileModalOpen && (
        <FragileManuscriptFacsimileModal
          initialManuscriptId={initialFacsimileId}
          initialShelfId={initialShelfId}
          onClose={() => setIsFacsimileModalOpen(false)}
          onSelectShelf={(shelfId) => {
            setInitialShelfId(shelfId);
            executeTeleport(shelfId);
          }}
          onPlayWhisper={playWhisper}
        />
      )}
    </div>
  );
}

export default ScottishRuinCastleVR;
