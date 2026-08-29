import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import {
  makeGoldenCalcuttaMarbleTexture,
  makeBlackAncientDamagedGreekPillarTexture,
  makeAlphabeticalBookshelfTexture,
  makeAngelWingFeatherTexture,
  makeAngelWingNormalMap,
  makeAngelWingRoughnessMap,
  makeHyperRealisticAngelicSkinTexture,
  makeHyperRealisticAngelicRobeDamaskTexture,
  makeHyperRealisticAncientGoldTexture
} from '../utils/proceduralTextures';
import { AngelicGuide, AlphabeticalShelfSection } from '../data/angelicSanctuaryData';

/**
 * Hyper-Realistic Feather Blade with PBR Normal, Roughness, and Translucency
 */
function HyperRealisticFeatherBlade({
  length = 1.6,
  width = 0.55,
  curve = 0.15,
  featherTex,
  normalMap,
  roughnessMap,
  color,
  emissiveColor,
  emissiveIntensity = 0.4
}: {
  length?: number;
  width?: number;
  curve?: number;
  featherTex: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  color: string;
  emissiveColor: string;
  emissiveIntensity?: number;
}) {
  return (
    <group rotation={[0, 0, curve]}>
      <mesh castShadow receiveShadow>
        <planeGeometry args={[width, length, 8, 16]} />
        <meshStandardMaterial
          map={featherTex}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(1.2, 1.2)}
          roughnessMap={roughnessMap}
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          side={THREE.DoubleSide}
          transparent
          alphaTest={0.08}
          roughness={0.4}
          metalness={0.15}
        />
      </mesh>
      {/* 3D Keratin Shaft Ridge (Rachis) */}
      <mesh position={[0, 0, 0.015]}>
        <cylinderGeometry args={[0.012, 0.02, length, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={emissiveColor}
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
    </group>
  );
}

/**
 * Hyper-Realistic Multi-Tier Anatomical Wing Assembly
 */
function HyperRealisticWingAssembly({
  side = 'left',
  featherTex,
  normalMap,
  roughnessMap,
  goldTex,
  angel,
  isGazed,
  isHovered
}: {
  side: 'left' | 'right';
  featherTex: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  goldTex: THREE.CanvasTexture;
  angel: AngelicGuide;
  isGazed: boolean;
  isHovered: boolean;
}) {
  const isLeft = side === 'left';
  const sign = isLeft ? -1 : 1;

  return (
    <group scale={[sign, 1, 1]}>
      {/* Anatomical Wing Bone Armature (Humerus & Radius) with Gold Filigree Bands */}
      <group position={[-0.45, 0.35, 0]}>
        {/* Upper Arm Bone */}
        <mesh rotation={[0, 0, 0.6]} position={[-0.4, 0.25, 0]}>
          <cylinderGeometry args={[0.045, 0.065, 0.95, 12]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive={angel.auraColor}
            emissiveIntensity={0.3}
            roughness={0.3}
          />
        </mesh>
        {/* Gold Filigree Joint Bracing */}
        <mesh position={[-0.8, 0.5, 0]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial map={goldTex} roughness={0.2} metalness={0.9} />
        </mesh>
        {/* Forearm Extension */}
        <mesh rotation={[0, 0, -0.4]} position={[-1.25, 0.7, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 1.1, 12]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive={angel.auraColor}
            emissiveIntensity={0.3}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Tier 1: Primary Flight Plumes (Outer Remiges) */}
      <group position={[-0.9, 0.4, 0]}>
        {[
          { x: -0.95, y: 0.75, z: 0.05, rotZ: 0.85, len: 2.1, w: 0.58, curve: 0.25 },
          { x: -0.85, y: 0.45, z: 0.02, rotZ: 0.65, len: 2.0, w: 0.55, curve: 0.2 },
          { x: -0.75, y: 0.15, z: -0.01, rotZ: 0.45, len: 1.9, w: 0.52, curve: 0.15 },
          { x: -0.65, y: -0.15, z: -0.03, rotZ: 0.25, len: 1.8, w: 0.5, curve: 0.1 },
          { x: -0.55, y: -0.45, z: -0.05, rotZ: 0.05, len: 1.65, w: 0.48, curve: 0.05 },
          { x: -0.45, y: -0.75, z: -0.07, rotZ: -0.15, len: 1.5, w: 0.45, curve: 0.0 }
        ].map((f, i) => (
          <group key={i} position={[f.x, f.y, f.z]} rotation={[0.08 * i, 0.05 * i, f.rotZ]}>
            <HyperRealisticFeatherBlade
              length={f.len}
              width={f.w}
              curve={f.curve}
              featherTex={featherTex}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              color="#ffffff"
              emissiveColor={angel.haloGlow}
              emissiveIntensity={isGazed || isHovered ? 0.85 : 0.45}
            />
          </group>
        ))}
      </group>

      {/* Tier 2: Secondary Flight Plumes (Mid-Wing Infill) */}
      <group position={[-0.45, 0.1, 0.06]}>
        {[
          { x: -0.5, y: 0.2, z: 0.02, rotZ: 0.4, len: 1.45, w: 0.46 },
          { x: -0.38, y: -0.05, z: 0.0, rotZ: 0.2, len: 1.35, w: 0.44 },
          { x: -0.26, y: -0.3, z: -0.02, rotZ: 0.0, len: 1.25, w: 0.42 },
          { x: -0.14, y: -0.52, z: -0.04, rotZ: -0.2, len: 1.15, w: 0.4 }
        ].map((f, i) => (
          <group key={i} position={[f.x, f.y, f.z]} rotation={[0.05, 0.08, f.rotZ]}>
            <HyperRealisticFeatherBlade
              length={f.len}
              width={f.w}
              curve={0.1}
              featherTex={featherTex}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              color="#fafaf9"
              emissiveColor={angel.auraColor}
              emissiveIntensity={0.35}
            />
          </group>
        ))}
      </group>

      {/* Tier 3: Greater Coverts & Scapular Plumage (Upper Shoulder Shield) */}
      <group position={[-0.3, 0.45, 0.1]}>
        {[
          { x: -0.35, y: 0.15, rotZ: 0.5, scale: 0.95 },
          { x: -0.2, y: 0.02, rotZ: 0.25, scale: 0.88 },
          { x: -0.05, y: -0.12, rotZ: 0.05, scale: 0.82 }
        ].map((f, i) => (
          <mesh
            key={i}
            position={[f.x, f.y, 0]}
            rotation={[0.1, 0.12, f.rotZ]}
            scale={[f.scale, f.scale, f.scale]}
            castShadow
          >
            <planeGeometry args={[0.65, 0.95, 6, 8]} />
            <meshStandardMaterial
              map={featherTex}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              color="#ffffff"
              emissive={angel.haloGlow}
              emissiveIntensity={0.5}
              side={THREE.DoubleSide}
              transparent
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Tier 4: Downy Plumule Fluff Cluster at Shoulder Wing Root */}
      <group position={[-0.15, 0.48, 0.12]}>
        <mesh>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={angel.haloGlow}
            emissiveIntensity={0.6}
            roughness={0.9}
            transparent
            opacity={0.88}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Hyper-Realistic Archangel Signature Relic
 */
function ArchangelRelic3D({
  angel,
  goldTex,
  isGazed,
  isHovered
}: {
  angel: AngelicGuide;
  goldTex: THREE.CanvasTexture;
  isGazed: boolean;
  isHovered: boolean;
}) {
  const relicRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (relicRef.current) {
      const t = clock.getElapsedTime() * 1.5;
      relicRef.current.rotation.y = t * 0.5;
    }
  });

  const isMichael = angel.id === 'archangel-michael';
  const isGabriel = angel.id === 'archangel-gabriel';
  const isRaphael = angel.id === 'archangel-raphael';
  const isUriel = angel.id === 'archangel-uriel';
  const isMetatron = angel.id === 'archangel-metatron';
  const isRaziel = angel.id === 'archangel-raziel';
  const isSandalphon = angel.id === 'archangel-sandalphon';

  return (
    <group ref={relicRef} position={[0, 1.95, 0.6]}>
      {isMichael && (
        /* Archangel Michael: Damascus Flaming Sword */
        <group rotation={[0, 0, Math.PI / 4]}>
          {/* Gold Hilt & Crossguard */}
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.28, 8]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <boxGeometry args={[0.35, 0.04, 0.06]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
          {/* Pommel Gemstone */}
          <mesh position={[0, -0.56, 0]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.5} />
          </mesh>
          {/* Glowing Damascened Blade */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.065, 1.15, 0.015]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#f59e0b"
              emissiveIntensity={isGazed || isHovered ? 4.5 : 2.5}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        </group>
      )}

      {isGabriel && (
        /* Archangel Gabriel: Sacred Golden Horn of Annunciation & White Lily */
        <group rotation={[0.3, 0, -0.2]}>
          <mesh>
            <coneGeometry args={[0.16, 0.8, 16, 1, true]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <torusGeometry args={[0.12, 0.02, 12, 24]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      )}

      {isRaphael && (
        /* Archangel Raphael: Emerald Alchemical Healing Flask with Caduceus */
        <group>
          <mesh>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial
              color="#10b981"
              emissive="#34d399"
              emissiveIntensity={isGazed || isHovered ? 3.5 : 1.8}
              roughness={0.1}
              metalness={0.2}
              transparent
              opacity={0.88}
            />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.18, 12]} />
            <meshStandardMaterial map={goldTex} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {isUriel && (
        /* Archangel Uriel: Fiery Solar Orb of Divine Wisdom */
        <group>
          <mesh>
            <sphereGeometry args={[0.22, 24, 24]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#ea580c"
              emissiveIntensity={isGazed || isHovered ? 5.0 : 3.0}
              roughness={0.1}
              metalness={0.8}
            />
          </mesh>
          <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <torusGeometry args={[0.32, 0.02, 12, 32]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      )}

      {isMetatron && (
        /* Archangel Metatron: Sacred Glowing 3D Tesseract / Cube */
        <group>
          <mesh>
            <boxGeometry args={[0.28, 0.28, 0.28]} />
            <meshStandardMaterial
              color="#d946ef"
              emissive="#a855f7"
              emissiveIntensity={isGazed || isHovered ? 4.5 : 2.5}
              wireframe
            />
          </mesh>
          <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#ffffff" emissive="#e879f9" emissiveIntensity={3.0} />
          </mesh>
        </group>
      )}

      {isRaziel && (
        /* Archangel Raziel: The Open Book of Mysteries (Sefer Raziel) */
        <group rotation={[0.4, 0, 0]}>
          <mesh position={[-0.14, 0, 0]} rotation={[0, 0.35, 0]}>
            <boxGeometry args={[0.24, 0.34, 0.03]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[0.14, 0, 0]} rotation={[0, -0.35, 0]}>
            <boxGeometry args={[0.24, 0.34, 0.03]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[0.04, 0.35, 0.05]} />
            <meshStandardMaterial map={goldTex} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {isSandalphon && (
        /* Archangel Sandalphon: Resonant 7-String Celestial Lyre */
        <group rotation={[0, 0, 0.1]}>
          <mesh>
            <torusGeometry args={[0.22, 0.03, 12, 24, Math.PI * 1.3]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.15, 8]} />
            <meshStandardMaterial map={goldTex} metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      )}

      {!isMichael && !isGabriel && !isRaphael && !isUriel && !isMetatron && !isRaziel && !isSandalphon && (
        /* Default: Luminous Celestial Scrying Crystal */
        <mesh>
          <icosahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={angel.haloGlow}
            emissiveIntensity={isGazed || isHovered ? 4.5 : 2.5}
            roughness={0.05}
            metalness={0.9}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * 3D Angelic Guardian / Archangel Figure with Hyper-Realistic Textures & Anatomical Shaders
 */
export function AngelicGuardian3D({
  angel,
  isGazed,
  isHovered,
  onGazeStart,
  onGazeEnd,
  onClick
}: {
  angel: AngelicGuide;
  isGazed: boolean;
  isHovered: boolean;
  onGazeStart?: (id: string) => void;
  onGazeEnd?: () => void;
  onClick?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);
  const leftWingRef1 = useRef<THREE.Group>(null);
  const rightWingRef1 = useRef<THREE.Group>(null);
  const leftWingRef2 = useRef<THREE.Group>(null);
  const rightWingRef2 = useRef<THREE.Group>(null);

  // Hyper-Realistic Procedural PBR Textures
  const featherTex = useMemo(() => makeAngelWingFeatherTexture(1024, 2048), []);
  const featherNorm = useMemo(() => makeAngelWingNormalMap(512, 1024), []);
  const featherRough = useMemo(() => makeAngelWingRoughnessMap(512, 1024), []);
  const skinTex = useMemo(() => makeHyperRealisticAngelicSkinTexture(512, 512), []);
  const robeTex = useMemo(() => makeHyperRealisticAngelicRobeDamaskTexture(1024, 1024), []);
  const goldTex = useMemo(() => makeHyperRealisticAncientGoldTexture(512, 512), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 1.8 + angel.position[0] * 0.3;
    const hoverOffset = Math.sin(t * 0.9) * 0.16;

    if (groupRef.current) {
      groupRef.current.position.y = angel.position[1] + hoverOffset;
    }

    // Concentric Armillary Halo Celestial Rotation
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.45;
      haloRef.current.rotation.x = Math.sin(t * 0.5) * 0.15;
    }

    // Fluid Physics Wing Flapping
    const wingFlap = Math.sin(t * 1.3) * 0.18;
    const wingSweep = Math.cos(t * 1.3) * 0.08;

    if (leftWingRef1.current) {
      leftWingRef1.current.rotation.y = -0.25 + wingFlap;
      leftWingRef1.current.rotation.z = -0.15 + wingSweep;
    }
    if (rightWingRef1.current) {
      rightWingRef1.current.rotation.y = 0.25 - wingFlap;
      rightWingRef1.current.rotation.z = 0.15 - wingSweep;
    }

    // Secondary Seraphic lower wings counter-wave
    if (leftWingRef2.current) {
      leftWingRef2.current.rotation.y = -0.45 - wingFlap * 0.6;
      leftWingRef2.current.rotation.z = -0.3 + wingSweep * 0.5;
    }
    if (rightWingRef2.current) {
      rightWingRef2.current.rotation.y = 0.45 + wingFlap * 0.6;
      rightWingRef2.current.rotation.z = 0.3 - wingSweep * 0.5;
    }
  });

  return (
    <group
      ref={groupRef}
      position={angel.position}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onGazeStart?.(angel.id);
      }}
      onPointerOut={() => {
        onGazeEnd?.();
      }}
    >
      {/* Dynamic Celestial Light Aura */}
      <pointLight
        color={angel.color}
        intensity={isGazed || isHovered ? 5.5 : 3.0}
        distance={9}
        decay={2}
        position={[0, 2.8, 0.8]}
      />

      {/* ========================================================================= */}
      {/* 1. CONCENTRIC ARMILLARY CELESTIAL HALO                                    */}
      {/* ========================================================================= */}
      <group ref={haloRef} position={[0, 3.65, 0]}>
        {/* Outer Hammered Gold Aureole Ring */}
        <mesh rotation={[Math.PI / 6, 0, 0]}>
          <torusGeometry args={[0.72, 0.045, 16, 48]} />
          <meshStandardMaterial
            map={goldTex}
            color={angel.haloGlow}
            emissive={angel.color}
            emissiveIntensity={isGazed || isHovered ? 3.5 : 1.8}
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>

        {/* Inner Gyroscopic Astrolabe Ring */}
        <mesh rotation={[-Math.PI / 4, Math.PI / 3, 0]}>
          <torusGeometry args={[0.54, 0.025, 12, 36]} />
          <meshStandardMaterial
            map={goldTex}
            color="#ffffff"
            emissive={angel.auraColor}
            emissiveIntensity={2.0}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        {/* Floating Faceted Diamond / Sacred Geometry Star Core */}
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={angel.haloGlow}
            emissiveIntensity={isGazed || isHovered ? 4.5 : 2.5}
            wireframe
          />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 2. SCULPTED ALABASTER & ROSE MARBLE ANATOMICAL HEAD & FLOWING HAIR        */}
      {/* ========================================================================= */}
      <group position={[0, 3.15, 0]}>
        {/* Cranium & Serene Face with Subsurface Marble Texture */}
        <mesh castShadow>
          <sphereGeometry args={[0.26, 32, 32]} />
          <meshStandardMaterial
            map={skinTex}
            color="#ffffff"
            emissive={angel.haloGlow}
            emissiveIntensity={0.25}
            roughness={0.28}
            metalness={0.08}
          />
        </mesh>

        {/* Flowing Celestial Hair Locks (Left & Right cascades) */}
        <group position={[0, 0.05, -0.05]}>
          {/* Left Hair Lock */}
          <mesh position={[-0.24, -0.15, 0.02]} rotation={[0.1, 0, -0.2]}>
            <cylinderGeometry args={[0.06, 0.02, 0.55, 12]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#d97706"
              emissiveIntensity={0.35}
              roughness={0.3}
              metalness={0.4}
            />
          </mesh>
          {/* Right Hair Lock */}
          <mesh position={[0.24, -0.15, 0.02]} rotation={[0.1, 0, 0.2]}>
            <cylinderGeometry args={[0.06, 0.02, 0.55, 12]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#d97706"
              emissiveIntensity={0.35}
              roughness={0.3}
              metalness={0.4}
            />
          </mesh>
        </group>

        {/* Slender Sculpted Neck */}
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.22, 16]} />
          <meshStandardMaterial
            map={skinTex}
            roughness={0.3}
            metalness={0.1}
            emissive={angel.haloGlow}
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 3. LITURGICAL SILK DAMASK ROBES & GOLDEN EMBROIDERED STOLE                */}
      {/* ========================================================================= */}
      <group position={[0, 1.7, 0]}>
        {/* Main Flowing Gown Chiton */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.85, 2.3, 32, 1, false]} />
          <meshStandardMaterial
            map={robeTex}
            color="#ffffff"
            emissive={angel.auraColor}
            emissiveIntensity={isGazed || isHovered ? 0.65 : 0.3}
            roughness={0.42}
            metalness={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Golden Pectoral Stole & Epitrachelion */}
        <mesh position={[0, 0.55, 0.28]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.38, 0.95, 0.06]} />
          <meshStandardMaterial
            map={goldTex}
            color="#fbbf24"
            emissive={angel.color}
            emissiveIntensity={0.7}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>

        {/* Waist Sash Girdle Belt with Embedded Medallion */}
        <mesh position={[0, 0.18, 0]}>
          <torusGeometry args={[0.48, 0.04, 12, 32]} />
          <meshStandardMaterial map={goldTex} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 4. SCULPTED ARMS & HANDS HOLDING THE ARCHANGELIC RELIC                    */}
      {/* ========================================================================= */}
      <group position={[0, 2.35, 0]}>
        {/* Left Arm */}
        <mesh position={[-0.38, -0.22, 0.2]} rotation={[0.6, 0.2, -0.4]}>
          <cylinderGeometry args={[0.06, 0.075, 0.65, 12]} />
          <meshStandardMaterial map={skinTex} roughness={0.3} metalness={0.1} />
        </mesh>
        {/* Right Arm */}
        <mesh position={[0.38, -0.22, 0.2]} rotation={[0.6, -0.2, 0.4]}>
          <cylinderGeometry args={[0.06, 0.075, 0.65, 12]} />
          <meshStandardMaterial map={skinTex} roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* Signature 3D Archangel Relic */}
      <ArchangelRelic3D
        angel={angel}
        goldTex={goldTex}
        isGazed={isGazed}
        isHovered={isHovered}
      />

      {/* ========================================================================= */}
      {/* 5. HYPER-REALISTIC MULTI-TIER ARTICULATED ANGEL WINGS                     */}
      {/* ========================================================================= */}
      {/* Upper Primary Wings (Left & Right) */}
      <group ref={leftWingRef1} position={[-0.22, 2.65, -0.15]} rotation={[0.2, -0.25, -0.15]}>
        <HyperRealisticWingAssembly
          side="left"
          featherTex={featherTex}
          normalMap={featherNorm}
          roughnessMap={featherRough}
          goldTex={goldTex}
          angel={angel}
          isGazed={isGazed}
          isHovered={isHovered}
        />
      </group>

      <group ref={rightWingRef1} position={[0.22, 2.65, -0.15]} rotation={[0.2, 0.25, 0.15]}>
        <HyperRealisticWingAssembly
          side="right"
          featherTex={featherTex}
          normalMap={featherNorm}
          roughnessMap={featherRough}
          goldTex={goldTex}
          angel={angel}
          isGazed={isGazed}
          isHovered={isHovered}
        />
      </group>

      {/* Lower Secondary Seraphic Wings */}
      <group ref={leftWingRef2} position={[-0.18, 1.85, -0.12]} rotation={[-0.15, -0.45, -0.35]} scale={[0.82, 0.82, 0.82]}>
        <HyperRealisticWingAssembly
          side="left"
          featherTex={featherTex}
          normalMap={featherNorm}
          roughnessMap={featherRough}
          goldTex={goldTex}
          angel={angel}
          isGazed={isGazed}
          isHovered={isHovered}
        />
      </group>

      <group ref={rightWingRef2} position={[0.18, 1.85, -0.12]} rotation={[-0.15, 0.45, 0.35]} scale={[0.82, 0.82, 0.82]}>
        <HyperRealisticWingAssembly
          side="right"
          featherTex={featherTex}
          normalMap={featherNorm}
          roughnessMap={featherRough}
          goldTex={goldTex}
          angel={angel}
          isGazed={isGazed}
          isHovered={isHovered}
        />
      </group>

      {/* Celestial Sparkles Corona */}
      <Sparkles
        count={isGazed || isHovered ? 45 : 22}
        scale={[2.6, 3.8, 2.6]}
        size={isGazed || isHovered ? 3.8 : 2.2}
        speed={0.8}
        color={angel.haloGlow}
        position={[0, 2.2, 0]}
      />

      {/* Angel Name & Title 3D Billboard Banner */}
      <group position={[0, 4.65, 0]}>
        {/* Name Banner */}
        <Text
          position={[0, 0.25, 0]}
          fontSize={0.28}
          color="#fef3c7"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {angel.name}
        </Text>

        {/* Hebrew Nomina */}
        <Text
          position={[0, -0.05, 0]}
          fontSize={0.16}
          color={angel.haloGlow}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
        >
          {angel.hebrewName}
        </Text>

        {/* Gaze Indicator Prompt */}
        <Text
          position={[0, -0.32, 0]}
          fontSize={0.13}
          color={isGazed ? '#38bdf8' : isHovered ? '#fbbf24' : '#d4d4d8'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.01}
          outlineColor="#000000"
        >
          {isGazed ? '✦ Gaze Teleporting... ✦' : '• Gaze / Tap to Teleport •'}
        </Text>
      </group>

      {/* Waypoint Base Ring on Stone Floor */}
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.15, 32]} />
        <meshStandardMaterial
          color={angel.color}
          emissive={angel.color}
          emissiveIntensity={isGazed || isHovered ? 2.5 : 1.2}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}


/**
 * 3D Black Ancient Damaged Greek Pillar
 * Features fluted Nero Marquina basalt column, ancient stone fractures,
 * chipped Corinthian/Doric capital fragments, and Golden Calcutta marble accents.
 */
export function BlackAncientDamagedGreekPillar3D({
  position,
  rotationY = 0,
  height = 9.5,
  isDamaged = true,
  hasFallenCapital = false
}: {
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  isDamaged?: boolean;
  hasFallenCapital?: boolean;
}) {
  const blackPillarTex = useMemo(() => makeBlackAncientDamagedGreekPillarTexture(512, 1024), []);
  const calcuttaMarbleTex = useMemo(() => makeGoldenCalcuttaMarbleTexture(512, 512), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base Plinth in Golden Calcutta Marble */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.8, 1.9]} />
        <meshStandardMaterial
          map={calcuttaMarbleTex}
          roughness={0.25}
          metalness={0.45}
          bumpScale={0.03}
        />
      </mesh>

      {/* Stepped Basalt Torus Base */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.98, 0.35, 16]} />
        <meshStandardMaterial
          map={blackPillarTex}
          roughness={0.4}
          metalness={0.65}
        />
      </mesh>

      {/* Main Fluted Nero Marquina Basalt Shaft */}
      <mesh position={[0, 0.95 + height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.82, height, 20]} />
        <meshStandardMaterial
          map={blackPillarTex}
          roughness={0.35}
          metalness={0.7}
          bumpScale={0.05}
        />
      </mesh>

      {/* Capital Crown (Classical Doric / Corinthian) */}
      <mesh position={[0, 0.95 + height + 0.35, 0]} castShadow>
        <boxGeometry args={[1.8, 0.7, 1.8]} />
        <meshStandardMaterial
          map={calcuttaMarbleTex}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>

      {/* Gilded Golden Calcutta Abacus Inset */}
      <mesh position={[0, 0.95 + height + 0.75, 0]}>
        <boxGeometry args={[2.0, 0.2, 2.0]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#b45309"
          emissiveIntensity={0.4}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Ancient Damaged Stone Fragment (if chipped) */}
      {isDamaged && (
        <group position={[0.55, 3.2, 0.4]} rotation={[0.4, 0.6, 0.2]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial map={blackPillarTex} roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Fallen Stone Capital at Foot (if requested) */}
      {hasFallenCapital && (
        <group position={[1.4, 0.35, 1.1]} rotation={[0.3, 0.8, -0.4]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.6, 1.2]} />
            <meshStandardMaterial map={calcuttaMarbleTex} roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * 3D Alphabetical Bookshelf Section (A through Z)
 * Houses thousands of books lined alphabetically on shelves with gold spine lettering,
 * gilded alphabetical letter range plaque, and interactive click / gaze triggers.
 */
export function AlphabeticalBookshelf3D({
  shelf,
  isGazed,
  isHovered,
  onGazeStart,
  onGazeEnd,
  onClick
}: {
  shelf: AlphabeticalShelfSection;
  isGazed: boolean;
  isHovered: boolean;
  onGazeStart?: (id: string) => void;
  onGazeEnd?: () => void;
  onClick?: () => void;
}) {
  const shelfTex = useMemo(
    () => makeAlphabeticalBookshelfTexture(1024, 512, shelf.letterRange),
    [shelf.letterRange]
  );
  const calcuttaTex = useMemo(() => makeGoldenCalcuttaMarbleTexture(512, 512), []);

  return (
    <group
      position={shelf.position}
      rotation={[0, shelf.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onGazeStart?.(shelf.id);
      }}
      onPointerOut={() => {
        onGazeEnd?.();
      }}
    >
      {/* Outer Oak & Golden Calcutta Frame */}
      <mesh position={[0, 4.2, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 8.4, 0.6]} />
        <meshStandardMaterial
          map={calcuttaTex}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>

      {/* Bookshelf Inner Book Stacks Canvas Mesh */}
      <mesh position={[0, 4.2, 0.05]} castShadow>
        <boxGeometry args={[4.8, 8.0, 0.35]} />
        <meshStandardMaterial
          map={shelfTex}
          roughness={0.7}
          metalness={0.2}
          emissive={shelf.color}
          emissiveIntensity={isGazed || isHovered ? 0.35 : 0.08}
        />
      </mesh>

      {/* Gilded Arch Header Plaque */}
      <mesh position={[0, 8.7, 0.15]}>
        <boxGeometry args={[4.6, 0.8, 0.25]} />
        <meshStandardMaterial
          color={isGazed || isHovered ? '#fbbf24' : '#b45309'}
          emissive={shelf.color}
          emissiveIntensity={isGazed || isHovered ? 1.0 : 0.3}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Letter Range Header Text (e.g. "A – C") */}
      <Text
        position={[0, 8.75, 0.3]}
        fontSize={0.35}
        color="#fef3c7"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {`[ ${shelf.letterRange} ] • ${shelf.title.split(' ')[0]}`}
      </Text>

      {/* Manuscript Count Subtitle */}
      <Text
        position={[0, 8.42, 0.3]}
        fontSize={0.16}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
      >
        {`${shelf.manuscriptCount.toLocaleString()} Manuscripts Indexed`}
      </Text>

      {/* Interactive Exploration Prompt */}
      <Text
        position={[0, 0.4, 0.3]}
        fontSize={0.16}
        color={isGazed ? '#38bdf8' : isHovered ? '#fbbf24' : '#a1a1aa'}
        anchorX="center"
        anchorY="middle"
      >
        {isGazed ? '✦ Gaze Teleporting to Shelf... ✦' : '• Touch / Gaze Shelf to Open •'}
      </Text>

      {/* Spotlight on active shelf */}
      {(isGazed || isHovered) && (
        <pointLight color={shelf.color} intensity={3.5} distance={7} position={[0, 4.5, 1.5]} />
      )}
    </group>
  );
}

/**
 * 3D Golden Calcutta Marble Sanctuary Altar & Dias Floor
 */
export function GoldenCalcuttaMarbleSanctuaryFloorAndAltar3D() {
  const calcuttaMarbleTex = useMemo(() => makeGoldenCalcuttaMarbleTexture(1024, 1024), []);

  return (
    <group>
      {/* Central Nave Golden Calcutta Flagstones */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 36]} />
        <meshStandardMaterial
          map={calcuttaMarbleTex}
          roughness={0.2}
          metalness={0.5}
          bumpScale={0.02}
        />
      </mesh>

      {/* Golden Calcutta Altar Dais Steps */}
      <group position={[0, 0, -17.5]}>
        {/* Step 1 */}
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[11, 0.5, 6.5]} />
          <meshStandardMaterial map={calcuttaMarbleTex} roughness={0.22} metalness={0.48} />
        </mesh>
        {/* Step 2 */}
        <mesh position={[0, 0.65, -0.5]} receiveShadow castShadow>
          <boxGeometry args={[9, 0.5, 5]} />
          <meshStandardMaterial map={calcuttaMarbleTex} roughness={0.2} metalness={0.5} />
        </mesh>
        {/* High Altar Slab */}
        <mesh position={[0, 1.45, -1.0]} receiveShadow castShadow>
          <boxGeometry args={[7.2, 1.1, 2.8]} />
          <meshStandardMaterial map={calcuttaMarbleTex} roughness={0.18} metalness={0.52} />
        </mesh>
        {/* Mirror Polished Gold Trim Rim */}
        <mesh position={[0, 2.05, -1.0]}>
          <boxGeometry args={[7.4, 0.1, 3.0]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#d97706"
            emissiveIntensity={0.6}
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}
