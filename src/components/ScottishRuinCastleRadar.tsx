import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Compass,
  Crosshair,
  Maximize2,
  Minimize2,
  Navigation,
  Eye,
  ZoomIn,
  ZoomOut,
  Sliders,
  Shield,
  Layers,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Target
} from 'lucide-react';
import { ANGELIC_GUIDES, ALPHABETICAL_SHELVES, AngelicGuide, AlphabeticalShelfSection } from '../data/angelicSanctuaryData';

export interface CameraTransform {
  x: number;
  y: number;
  z: number;
  rotY: number; // in radians, facing direction (0 = North / -Z)
  forwardX: number;
  forwardZ: number;
}

export interface RadarTarget {
  id: string;
  name: string;
  type: 'pedestal' | 'altar' | 'angel' | 'shelf';
  x: number;
  z: number;
  y?: number;
  color: string;
  symbol?: string;
  description?: string;
}

// Landmark points of interest in the Scottish Ruin Castle / Archivum Apostolicum VR
export const SANCTUARY_RADAR_LANDMARKS: RadarTarget[] = [
  {
    id: 'central-manuscript-pedestal',
    name: 'Central Manuscript Pedestal',
    type: 'pedestal',
    x: 0,
    z: 0,
    y: 1.2,
    color: '#fbbf24',
    symbol: '📜',
    description: 'Golden Calcutta Pedestal & Codex of the 40,000 Manuscripts'
  },
  {
    id: 'high-altar-dais',
    name: 'High Altar of Metatron & Dais',
    type: 'altar',
    x: 0,
    z: -17.5,
    y: 1.8,
    color: '#f59e0b',
    symbol: '🏛️',
    description: 'Sanctum Sanctorum Dais with Mirrored Gold Trim'
  },
  ...ANGELIC_GUIDES.map((angel) => ({
    id: angel.id,
    name: angel.name,
    type: 'angel' as const,
    x: angel.position[0],
    z: angel.position[2],
    y: angel.position[1],
    color: angel.auraColor || angel.color,
    symbol: '✦',
    description: `${angel.role} • ${angel.hebrewName}`
  })),
  ...ALPHABETICAL_SHELVES.map((shelf) => ({
    id: shelf.id,
    name: `Shelf [ ${shelf.letterRange} ]: ${shelf.title.split(' ')[0]}`,
    type: 'shelf' as const,
    x: shelf.position[0],
    z: shelf.position[2],
    y: shelf.position[1],
    color: shelf.color,
    symbol: '📚',
    description: `${shelf.manuscriptCount.toLocaleString()} MSS • ${shelf.title}`
  }))
];

interface ScottishRuinCastleRadarProps {
  cameraTransform: CameraTransform;
  onTeleportToTarget?: (targetId: string, pos: [number, number, number], lookAt: [number, number, number]) => void;
  gazedTargetId?: string | null;
  hoveredTargetId?: string | null;
  isStereoVR?: boolean;
}

export function ScottishRuinCastleRadar({
  cameraTransform,
  onTeleportToTarget,
  gazedTargetId,
  hoveredTargetId,
  isStereoVR = false
}: ScottishRuinCastleRadarProps) {
  // Radar UI state
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [radarRange, setRadarRange] = useState<number>(30); // 15m, 30m, 50m range radius
  const [sweepSpeed, setSweepSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [selectedTargetId, setSelectedTargetId] = useState<string>('central-manuscript-pedestal');
  const [radarPingAudio, setRadarPingAudio] = useState<boolean>(false);
  const [hoveredLandmark, setHoveredLandmark] = useState<RadarTarget | null>(null);

  // Sweep rotation angle (0 to 360 degrees)
  const [sweepAngle, setSweepAngle] = useState<number>(0);
  const lastSweepTimeRef = useRef<number>(performance.now());
  const requestRef = useRef<number | null>(null);

  // Landmark phosphor persistence map (tracks timestamp when beam swept each landmark)
  const [sweptTimestamps, setSweptTimestamps] = useState<Record<string, number>>({});

  // Sweep duration in ms
  const sweepDuration = useMemo(() => {
    switch (sweepSpeed) {
      case 'slow':
        return 6500;
      case 'fast':
        return 2400;
      case 'normal':
      default:
        return 4200;
    }
  }, [sweepSpeed]);

  // Selected Target object
  const activeTarget = useMemo(() => {
    return SANCTUARY_RADAR_LANDMARKS.find((t) => t.id === selectedTargetId) || SANCTUARY_RADAR_LANDMARKS[0];
  }, [selectedTargetId]);

  // Real-time calculation of distance to active target
  const distanceToTarget = useMemo(() => {
    const dx = cameraTransform.x - activeTarget.x;
    const dz = cameraTransform.z - activeTarget.z;
    return Math.sqrt(dx * dx + dz * dz);
  }, [cameraTransform.x, cameraTransform.z, activeTarget]);

  // Real-time distance to central pedestal specifically
  const distanceToPedestal = useMemo(() => {
    const dx = cameraTransform.x;
    const dz = cameraTransform.z;
    return Math.sqrt(dx * dx + dz * dz);
  }, [cameraTransform.x, cameraTransform.z]);

  // Bearing from camera to target in degrees (0 = North, 90 = East, etc.)
  const bearingToTarget = useMemo(() => {
    const dx = activeTarget.x - cameraTransform.x;
    const dz = activeTarget.z - cameraTransform.z;
    // in 3D: North is -Z, East is +X
    let angleRad = Math.atan2(dx, -dz);
    let deg = (angleRad * 180) / Math.PI;
    if (deg < 0) deg += 360;
    return Math.round(deg);
  }, [cameraTransform.x, cameraTransform.z, activeTarget]);

  // Player Heading in degrees (0 = North / -Z, 90 = East / +X)
  const playerHeadingDeg = useMemo(() => {
    let angleRad = Math.atan2(cameraTransform.forwardX, -cameraTransform.forwardZ);
    let deg = (angleRad * 180) / Math.PI;
    if (deg < 0) deg += 360;
    return Math.round(deg);
  }, [cameraTransform.forwardX, cameraTransform.forwardZ]);

  // Depth Proximity Zone Classification
  const depthZone = useMemo(() => {
    if (distanceToPedestal <= 3.8) {
      return {
        label: 'PEDESTAL CORE LOCK',
        subtitle: 'Optimal Proximity • Codex Inscribed',
        color: '#fbbf24',
        tier: 5,
        percent: 100,
        badgeClass: 'bg-amber-950/90 text-amber-300 border-amber-500 ring-1 ring-amber-400/50 animate-pulse'
      };
    } else if (distanceToPedestal <= 9.5) {
      return {
        label: 'INNER SANCTUM NAVE',
        subtitle: 'Golden Calcutta Marble Core',
        color: '#f59e0b',
        tier: 4,
        percent: Math.round(100 - ((distanceToPedestal - 3.8) / (9.5 - 3.8)) * 25),
        badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-600'
      };
    } else if (distanceToPedestal <= 18) {
      return {
        label: 'COLONNADE ARCHWAY',
        subtitle: 'Greek Basalt Column Matrix',
        color: '#38bdf8',
        tier: 3,
        percent: Math.round(75 - ((distanceToPedestal - 9.5) / (18 - 9.5)) * 30),
        badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-600'
      };
    } else if (distanceToPedestal <= 28) {
      return {
        label: 'SANCTUARY PERIMETER',
        subtitle: 'Outer Portals & Bookshelf Stacks',
        color: '#a855f7',
        tier: 2,
        percent: Math.round(45 - ((distanceToPedestal - 18) / (28 - 18)) * 30),
        badgeClass: 'bg-purple-950/80 text-purple-200 border-purple-600'
      };
    } else {
      return {
        label: 'OUTER RUIN GROUNDS',
        subtitle: 'Misty Scottish Highlands Threshold',
        color: '#94a3b8',
        tier: 1,
        percent: 10,
        badgeClass: 'bg-stone-900/80 text-stone-300 border-stone-700'
      };
    }
  }, [distanceToPedestal]);

  // Continuous animation frame loop for the sweeping light beam & scan trail
  useEffect(() => {
    let animationFrameId: number;

    const animateSweep = (time: number) => {
      const delta = time - lastSweepTimeRef.current;
      lastSweepTimeRef.current = time;

      setSweepAngle((prev) => {
        const next = (prev + (delta / sweepDuration) * 360) % 360;

        // Check which landmarks are hit by the leading sweep beam
        SANCTUARY_RADAR_LANDMARKS.forEach((landmark) => {
          // Calculate landmark polar angle on radar: (North is 0 / top, East is 90 / right)
          let lAngle = (Math.atan2(landmark.x, -landmark.z) * 180) / Math.PI;
          if (lAngle < 0) lAngle += 360;

          // Angular difference
          let diff = Math.abs(next - lAngle);
          if (diff > 180) diff = 360 - diff;

          if (diff < 4.5) {
            setSweptTimestamps((tsMap) => {
              if (!tsMap[landmark.id] || time - tsMap[landmark.id] > 1200) {
                return { ...tsMap, [landmark.id]: time };
              }
              return tsMap;
            });
          }
        });

        return next;
      });

      animationFrameId = requestAnimationFrame(animateSweep);
    };

    lastSweepTimeRef.current = performance.now();
    animationFrameId = requestAnimationFrame(animateSweep);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [sweepDuration]);

  // Radar SVG constants
  const size = 220;
  const center = size / 2;
  const radius = center - 14; // 96px radius

  // Map chamber (x, z) coordinates into Radar SVG (px, py)
  // North is -Z (Top: py < center), South is +Z (Bottom: py > center), West is -X (Left: px < center), East is +X (Right: px > center)
  const mapCoordsToRadar = useCallback(
    (x: number, z: number) => {
      const scale = radius / radarRange;
      const px = center + x * scale;
      const py = center + z * scale; // In SVG, +Y goes down, which corresponds to +Z (South)
      return { px, py };
    },
    [center, radius, radarRange]
  );

  // Player position in Radar SVG
  const playerRadarPos = useMemo(() => {
    return mapCoordsToRadar(cameraTransform.x, cameraTransform.z);
  }, [mapCoordsToRadar, cameraTransform.x, cameraTransform.z]);

  // Handle blip click for instant teleport
  const handleBlipClick = (landmark: RadarTarget) => {
    setSelectedTargetId(landmark.id);
    if (onTeleportToTarget) {
      if (landmark.type === 'pedestal') {
        onTeleportToTarget(landmark.id, [0, 4.5, 6], [0, 1.5, 0]);
      } else if (landmark.type === 'altar') {
        onTeleportToTarget(landmark.id, [0, 4.5, -12], [0, 2.0, -17.5]);
      } else {
        const angel = ANGELIC_GUIDES.find((a) => a.id === landmark.id);
        if (angel) {
          onTeleportToTarget(angel.id, angel.waypoint, angel.position);
          return;
        }
        const shelf = ALPHABETICAL_SHELVES.find((s) => s.id === landmark.id);
        if (shelf) {
          onTeleportToTarget(shelf.id, [shelf.position[0] * 0.55, 4.5, shelf.position[2]], shelf.position);
        }
      }
    }
  };

  // Generate the Fading Scan Trail Path behind the rotating beam
  // The trail spans an arc of ~90 degrees counter-clockwise from current sweep angle
  const scanTrailPath = useMemo(() => {
    const sweepRad = (sweepAngle * Math.PI) / 180;
    const trailSpanDeg = 85; // Length of the trailing phosphor arc
    const trailRad = ((sweepAngle - trailSpanDeg) * Math.PI) / 180;

    // Start at leading edge on perimeter
    // 0 deg in SVG polar is: x = center + radius * sin(angle), y = center - radius * cos(angle)
    const xLead = center + radius * Math.sin(sweepRad);
    const yLead = center - radius * Math.cos(sweepRad);

    const xTrail = center + radius * Math.sin(trailRad);
    const yTrail = center - radius * Math.cos(trailRad);

    // SVG arc path from center -> xTrail,yTrail -> arc to xLead,yLead -> close to center
    // Arc flag: largeArc = 0 (since 85 deg < 180 deg), sweepFlag = 1 (clockwise)
    return `M ${center} ${center} L ${xTrail} ${yTrail} A ${radius} ${radius} 0 0 1 ${xLead} ${yLead} Z`;
  }, [center, radius, sweepAngle]);

  // Leading beam tip coordinates
  const beamTipX = center + radius * Math.sin((sweepAngle * Math.PI) / 180);
  const beamTipY = center - radius * Math.cos((sweepAngle * Math.PI) / 180);

  // Vision cone path for user
  const userVisionConePath = useMemo(() => {
    const fovDeg = 45;
    const coneLen = 22;
    const radLead = ((playerHeadingDeg - fovDeg / 2) * Math.PI) / 180;
    const radTrail = ((playerHeadingDeg + fovDeg / 2) * Math.PI) / 180;

    const x1 = playerRadarPos.px + coneLen * Math.sin(radLead);
    const y1 = playerRadarPos.py - coneLen * Math.cos(radLead);

    const x2 = playerRadarPos.px + coneLen * Math.sin(radTrail);
    const y2 = playerRadarPos.py - coneLen * Math.cos(radTrail);

    return `M ${playerRadarPos.px} ${playerRadarPos.py} L ${x1} ${y1} A ${coneLen} ${coneLen} 0 0 1 ${x2} ${y2} Z`;
  }, [playerRadarPos, playerHeadingDeg]);

  return (
    <div
      id="castle-depth-radar-overlay-root"
      className="absolute bottom-20 sm:bottom-24 right-3 sm:right-6 z-25 pointer-events-auto flex flex-col items-end transition-all font-sans select-none"
    >
      {/* Radar Main Card Container */}
      <div className="relative bg-[#0c0906]/92 backdrop-blur-xl border border-amber-600/60 rounded-3xl p-3.5 shadow-2xl ring-1 ring-amber-500/25 transition-all text-amber-100 flex flex-col gap-2.5 max-w-[92vw] sm:max-w-xs overflow-hidden">
        {/* Subtle Ambient Background Glow */}
        <div
          className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-2xl opacity-20 pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: depthZone.color }}
        ></div>

        {/* Header Bar: Title, Depth Zone Pill & Collapse Toggle */}
        <div className="flex items-center justify-between w-full pb-2 border-b border-amber-900/50 gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-amber-950/80 border border-amber-600/60 text-amber-400">
              <Compass className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '24s' }} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-serif font-bold uppercase tracking-wider text-amber-200 drop-shadow-sm">
                  Sanctum Radar
                </span>
                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-amber-900/60 text-amber-300 border border-amber-700/60">
                  {radarRange}M SCAN
                </span>
              </div>
              <p className="text-[9px] text-amber-400/70 font-mono">Pedestal & Archival Depth Scope</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              id="toggle-radar-expanded-btn"
              className="p-1 rounded-lg text-amber-400 hover:text-amber-200 hover:bg-amber-950/80 transition-all cursor-pointer"
              title={isExpanded ? 'Minimize Radar' : 'Expand Radar'}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Primary Depth Gauge Bar & Numerical Readout */}
        <div className="w-full flex flex-col gap-1.5 bg-black/40 p-2.5 rounded-2xl border border-amber-900/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[10px] uppercase font-mono tracking-wider text-stone-300">
                {activeTarget.id === 'central-manuscript-pedestal' ? 'Pedestal Distance' : 'Target Distance'}
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-mono font-bold text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">
                {distanceToTarget.toFixed(1)}
              </span>
              <span className="text-[10px] font-mono text-amber-400/80">meters</span>
              <span className="text-[9px] font-mono text-stone-500">
                ({(distanceToTarget * 2.187).toFixed(1)} cubits)
              </span>
            </div>
          </div>

          {/* Segmented LED Depth Proximity Meter */}
          <div className="flex items-center gap-1 w-full pt-0.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seg) => {
              const segThreshold = (11 - seg) * 3.0; // 30m, 27m, 24m... down to 3m
              const isLit = distanceToPedestal <= segThreshold;
              const isHighest = isLit && (distanceToPedestal > segThreshold - 3.0 || seg === 10);
              return (
                <div
                  key={seg}
                  className={`h-2 flex-1 rounded-sm transition-all duration-300 ${
                    isLit
                      ? seg >= 8
                        ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]'
                        : seg >= 5
                        ? 'bg-amber-500/90 shadow-[0_0_4px_rgba(245,158,11,0.7)]'
                        : 'bg-sky-400/80 shadow-[0_0_3px_rgba(56,189,248,0.6)]'
                      : 'bg-stone-800/80'
                  } ${isHighest ? 'animate-pulse' : ''}`}
                />
              );
            })}
          </div>

          {/* Proximity Zone Badge & Coordinates */}
          <div className="flex items-center justify-between text-[9px] font-mono pt-1 text-stone-300">
            <span
              className={`px-2 py-0.5 rounded-full border text-[9px] font-semibold tracking-wide flex items-center gap-1 ${depthZone.badgeClass}`}
            >
              <span>✦</span> {depthZone.label}
            </span>
            <span className="text-amber-400/90 font-mono">
              [ X:{cameraTransform.x >= 0 ? `+${cameraTransform.x.toFixed(1)}` : cameraTransform.x.toFixed(1)} Z:
              {cameraTransform.z >= 0 ? `+${cameraTransform.z.toFixed(1)}` : cameraTransform.z.toFixed(1)} ]
            </span>
          </div>
        </div>

        {/* Expanded SVG Dynamic Radar & Controls */}
        {isExpanded && (
          <div className="flex flex-col items-center gap-2 animate-in fade-in duration-200">
            {/* SVG Dynamic Radar Scope */}
            <div
              className="relative rounded-full border border-amber-700/80 p-1 bg-black/90 shadow-inner flex items-center justify-center overflow-hidden"
              style={{ width: size, height: size }}
            >
              {/* Conic Light Beam Scan Trail Generator (SVG Defs) */}
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="overflow-visible select-none pointer-events-auto"
              >
                <defs>
                  {/* Radial Background Gradient for Radar Grid */}
                  <radialGradient id="radarBackdropGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1f180d" stopOpacity="0.8" />
                    <stop offset="70%" stopColor="#0e0b06" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#050402" stopOpacity="1" />
                  </radialGradient>

                  {/* Fading Scan Trail Conic/Angular Gradient Simulator */}
                  <radialGradient id="trailRadialMask" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
                    <stop offset="80%" stopColor="#f59e0b" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#d97706" stopOpacity="0.0" />
                  </radialGradient>

                  {/* Leading Beam Glow Filter */}
                  <filter id="beamGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>

                  {/* Pedestal Pulse Filter */}
                  <filter id="goldPulse" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Radar Scope Backdrop Circle */}
                <circle cx={center} cy={center} r={radius} fill="url(#radarBackdropGrad)" />

                {/* Range Rings (Concentric Circles: 1/3, 2/3, Full) */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius * 0.333}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="0.7"
                  strokeDasharray="2 3"
                  strokeOpacity="0.4"
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius * 0.666}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="0.7"
                  strokeDasharray="3 3"
                  strokeOpacity="0.5"
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="1.2"
                  strokeOpacity="0.7"
                />

                {/* Range Distance Label Annotations */}
                <text
                  x={center + 2}
                  y={center - radius * 0.333 + 8}
                  fill="#fbbf24"
                  fontSize="7"
                  fontFamily="monospace"
                  opacity="0.6"
                >
                  {(radarRange * 0.333).toFixed(0)}m
                </text>
                <text
                  x={center + 2}
                  y={center - radius * 0.666 + 8}
                  fill="#fbbf24"
                  fontSize="7"
                  fontFamily="monospace"
                  opacity="0.6"
                >
                  {(radarRange * 0.666).toFixed(0)}m
                </text>
                <text
                  x={center + 2}
                  y={center - radius + 9}
                  fill="#fbbf24"
                  fontSize="7"
                  fontFamily="monospace"
                  opacity="0.8"
                >
                  {radarRange}m
                </text>

                {/* Cardinal Crosshair Lines & Degree Ticks */}
                {/* North-South Line */}
                <line
                  x1={center}
                  y1={center - radius}
                  x2={center}
                  y2={center + radius}
                  stroke="#b45309"
                  strokeWidth="0.6"
                  strokeOpacity="0.45"
                />
                {/* East-West Line */}
                <line
                  x1={center - radius}
                  y1={center}
                  x2={center + radius}
                  y2={center}
                  stroke="#b45309"
                  strokeWidth="0.6"
                  strokeOpacity="0.45"
                />

                {/* 45-Degree Diagonal Guidelines */}
                <line
                  x1={center - radius * 0.707}
                  y1={center - radius * 0.707}
                  x2={center + radius * 0.707}
                  y2={center + radius * 0.707}
                  stroke="#78350f"
                  strokeWidth="0.5"
                  strokeDasharray="2 4"
                  strokeOpacity="0.3"
                />
                <line
                  x1={center - radius * 0.707}
                  y1={center + radius * 0.707}
                  x2={center + radius * 0.707}
                  y2={center - radius * 0.707}
                  stroke="#78350f"
                  strokeWidth="0.5"
                  strokeDasharray="2 4"
                  strokeOpacity="0.3"
                />

                {/* Cardinal Direction Ticks (N, S, E, W) */}
                <text
                  x={center}
                  y={center - radius + 7}
                  fill="#fde047"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  N
                </text>
                <text
                  x={center}
                  y={center + radius - 2}
                  fill="#ca8a04"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  S
                </text>
                <text
                  x={center + radius - 6}
                  y={center + 3}
                  fill="#ca8a04"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  E
                </text>
                <text
                  x={center - radius + 6}
                  y={center + 3}
                  fill="#ca8a04"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  W
                </text>

                {/* ============================================================
                    FAINT FADING 'SCAN TRAIL' BEHIND THE ROTATING LIGHT BEAM
                   ============================================================ */}
                {/* 1. Multi-tier Phosphor Fading Arc Sectors */}
                {[
                  { angleOffset: 70, opacity: 0.04, stroke: '#f59e0b' },
                  { angleOffset: 50, opacity: 0.08, stroke: '#fbbf24' },
                  { angleOffset: 30, opacity: 0.16, stroke: '#fde047' },
                  { angleOffset: 15, opacity: 0.28, stroke: '#fef08a' }
                ].map((tier, idx) => {
                  const trailRad = (((sweepAngle - tier.angleOffset) % 360) * Math.PI) / 180;
                  const sweepRad = ((sweepAngle * Math.PI) / 180);
                  const xT = center + radius * Math.sin(trailRad);
                  const yT = center - radius * Math.cos(trailRad);
                  const xL = center + radius * Math.sin(sweepRad);
                  const yL = center - radius * Math.cos(sweepRad);

                  return (
                    <path
                      key={idx}
                      d={`M ${center} ${center} L ${xT} ${yT} A ${radius} ${radius} 0 0 1 ${xL} ${yL} Z`}
                      fill={tier.stroke}
                      fillOpacity={tier.opacity}
                      pointerEvents="none"
                    />
                  );
                })}

                {/* 2. Primary Scan Trail Area with Mask/Blend */}
                <path
                  d={scanTrailPath}
                  fill="url(#trailRadialMask)"
                  pointerEvents="none"
                  className="transition-all"
                />

                {/* 3. Leading Rotating Light Beam Ray */}
                <line
                  x1={center}
                  y1={center}
                  x2={beamTipX}
                  y2={beamTipY}
                  stroke="#fef08a"
                  strokeWidth="1.8"
                  filter="url(#beamGlow)"
                  pointerEvents="none"
                />

                {/* 4. Leading Beam Tip Sparkle Particle */}
                <circle
                  cx={beamTipX}
                  cy={beamTipY}
                  r="2.5"
                  fill="#ffffff"
                  stroke="#fbbf24"
                  strokeWidth="1"
                  filter="url(#beamGlow)"
                  pointerEvents="none"
                />

                {/* ============================================================
                    LANDMARKS: CENTRAL PEDESTAL, ALTAR DAIS, ANGELS & SHELVES
                   ============================================================ */}
                {SANCTUARY_RADAR_LANDMARKS.map((landmark) => {
                  const { px, py } = mapCoordsToRadar(landmark.x, landmark.z);

                  // Check if inside radar radius bounds
                  const distFromCenter = Math.hypot(px - center, py - center);
                  if (distFromCenter > radius + 2) return null;

                  const isSelected = selectedTargetId === landmark.id;
                  const isGazed = gazedTargetId === landmark.id;
                  const isHovered = hoveredTargetId === landmark.id || hoveredLandmark?.id === landmark.id;

                  // Check if recently swept by rotating beam
                  const sweptTime = sweptTimestamps[landmark.id] || 0;
                  const elapsedSinceSwept = performance.now() - sweptTime;
                  const isSweptGlow = elapsedSinceSwept < 1800;
                  const sweepDecayOpacity = isSweptGlow ? Math.max(0, 1 - elapsedSinceSwept / 1800) : 0;

                  // Is Central Pedestal
                  if (landmark.type === 'pedestal') {
                    return (
                      <g
                        key={landmark.id}
                        onClick={() => handleBlipClick(landmark)}
                        onMouseEnter={() => setHoveredLandmark(landmark)}
                        onMouseLeave={() => setHoveredLandmark(null)}
                        className="cursor-pointer group"
                      >
                        {/* Pedestal Radiating Pulse Ring */}
                        <circle
                          cx={px}
                          cy={py}
                          r={isSelected ? 10 : 7}
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                          opacity="0.8"
                          className="animate-ping"
                          style={{ animationDuration: '3s' }}
                        />
                        {/* Phosphor Flash after sweep */}
                        {isSweptGlow && (
                          <circle
                            cx={px}
                            cy={py}
                            r={12}
                            fill="#fef08a"
                            fillOpacity={sweepDecayOpacity * 0.4}
                            stroke="#fbbf24"
                            strokeWidth="1.5"
                            strokeOpacity={sweepDecayOpacity}
                            filter="url(#goldPulse)"
                          />
                        )}
                        {/* Central Pedestal Core Diamond */}
                        <rect
                          x={px - 3.5}
                          y={py - 3.5}
                          width="7"
                          height="7"
                          transform={`rotate(45 ${px} ${py})`}
                          fill={isSelected ? '#fef08a' : '#fbbf24'}
                          stroke="#78350f"
                          strokeWidth="1"
                          filter="url(#goldPulse)"
                        />
                        {/* Core Dot */}
                        <circle cx={px} cy={py} r="1.5" fill="#ffffff" />
                      </g>
                    );
                  }

                  // Is Altar Dais
                  if (landmark.type === 'altar') {
                    return (
                      <g
                        key={landmark.id}
                        onClick={() => handleBlipClick(landmark)}
                        onMouseEnter={() => setHoveredLandmark(landmark)}
                        onMouseLeave={() => setHoveredLandmark(null)}
                        className="cursor-pointer group"
                      >
                        {isSweptGlow && (
                          <rect
                            x={px - 8}
                            y={py - 4}
                            width="16"
                            height="8"
                            rx="2"
                            fill="#f59e0b"
                            fillOpacity={sweepDecayOpacity * 0.35}
                            stroke="#fef08a"
                            strokeWidth="1"
                          />
                        )}
                        <rect
                          x={px - 6}
                          y={py - 3}
                          width="12"
                          height="6"
                          rx="1"
                          fill={isSelected ? '#fbbf24' : '#b45309'}
                          stroke="#fbbf24"
                          strokeWidth="0.8"
                        />
                        <text
                          x={px}
                          y={py + 2}
                          fill="#ffffff"
                          fontSize="5"
                          textAnchor="middle"
                          fontFamily="sans-serif"
                        >
                          ALTAR
                        </text>
                      </g>
                    );
                  }

                  // Is Angel Guide
                  if (landmark.type === 'angel') {
                    return (
                      <g
                        key={landmark.id}
                        onClick={() => handleBlipClick(landmark)}
                        onMouseEnter={() => setHoveredLandmark(landmark)}
                        onMouseLeave={() => setHoveredLandmark(null)}
                        className="cursor-pointer group"
                      >
                        {/* Phosphor Sweep Glow */}
                        {isSweptGlow && (
                          <circle
                            cx={px}
                            cy={py}
                            r="6.5"
                            fill={landmark.color}
                            fillOpacity={sweepDecayOpacity * 0.45}
                            stroke="#ffffff"
                            strokeWidth="1"
                            strokeOpacity={sweepDecayOpacity}
                          />
                        )}
                        {/* Angel Icon Circle */}
                        <circle
                          cx={px}
                          cy={py}
                          r={isSelected || isGazed || isHovered ? 4.5 : 3.2}
                          fill={landmark.color}
                          stroke={isSelected ? '#ffffff' : '#000000'}
                          strokeWidth={isSelected ? 1.5 : 0.8}
                          className="transition-all"
                        />
                        {/* Active Selection Halo */}
                        {isSelected && (
                          <circle
                            cx={px}
                            cy={py}
                            r="7.5"
                            fill="none"
                            stroke={landmark.color}
                            strokeWidth="1.2"
                            strokeDasharray="2 1.5"
                            className="animate-spin"
                            style={{ animationDuration: '6s' }}
                          />
                        )}
                      </g>
                    );
                  }

                  // Is Alphabetical Shelf
                  return (
                    <g
                      key={landmark.id}
                      onClick={() => handleBlipClick(landmark)}
                      onMouseEnter={() => setHoveredLandmark(landmark)}
                      onMouseLeave={() => setHoveredLandmark(null)}
                      className="cursor-pointer group"
                    >
                      {isSweptGlow && (
                        <rect
                          x={px - 4}
                          y={py - 3}
                          width="8"
                          height="6"
                          rx="1"
                          fill={landmark.color}
                          fillOpacity={sweepDecayOpacity * 0.4}
                          stroke="#ffffff"
                          strokeWidth="0.8"
                        />
                      )}
                      <rect
                        x={px - 3}
                        y={py - 2.5}
                        width="6"
                        height="5"
                        rx="0.8"
                        fill={landmark.color}
                        stroke={isSelected ? '#ffffff' : '#451a03'}
                        strokeWidth={isSelected ? 1.2 : 0.6}
                      />
                    </g>
                  );
                })}

                {/* ============================================================
                    USER POSITION & DIRECTIONAL VISION CONE
                   ============================================================ */}
                {/* Vision Field of View Cone */}
                <path
                  d={userVisionConePath}
                  fill="#38bdf8"
                  fillOpacity="0.2"
                  stroke="#38bdf8"
                  strokeWidth="0.5"
                  strokeOpacity="0.4"
                  pointerEvents="none"
                />

                {/* Target Bearing Line (from user to selected target) */}
                {(() => {
                  const targetPt = mapCoordsToRadar(activeTarget.x, activeTarget.z);
                  return (
                    <line
                      x1={playerRadarPos.px}
                      y1={playerRadarPos.py}
                      x2={targetPt.px}
                      y2={targetPt.py}
                      stroke={activeTarget.color || '#fbbf24'}
                      strokeWidth="0.8"
                      strokeDasharray="2 2"
                      strokeOpacity="0.65"
                      pointerEvents="none"
                    />
                  );
                })()}

                {/* User Player Blip (Chevron Arrow & Central Pulse) */}
                <g transform={`rotate(${playerHeadingDeg} ${playerRadarPos.px} ${playerRadarPos.py})`}>
                  {/* Chevron Heading Arrow */}
                  <polygon
                    points={`${playerRadarPos.px},${playerRadarPos.py - 6.5} ${playerRadarPos.px - 4},${
                      playerRadarPos.py + 4
                    } ${playerRadarPos.px},${playerRadarPos.py + 1.5} ${playerRadarPos.px + 4},${
                      playerRadarPos.py + 4
                    }`}
                    fill="#38bdf8"
                    stroke="#0284c7"
                    strokeWidth="0.8"
                  />
                  {/* Glowing Core */}
                  <circle cx={playerRadarPos.px} cy={playerRadarPos.py} r="2.2" fill="#ffffff" />
                </g>
              </svg>

              {/* Center Decorative Brass Compass Rim Ring */}
              <div className="absolute inset-0 rounded-full border-2 border-amber-600/50 pointer-events-none shadow-[inset_0_0_12px_rgba(217,119,6,0.3)]"></div>
            </div>

            {/* Hovered / Selected Landmark Tooltip Bar */}
            <div className="w-full bg-black/60 px-2.5 py-1.5 rounded-xl border border-amber-900/50 flex items-center justify-between text-[10px] font-mono">
              <div className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: (hoveredLandmark || activeTarget).color }}
                ></span>
                <span className="truncate text-amber-200 font-serif font-semibold">
                  {(hoveredLandmark || activeTarget).name}
                </span>
              </div>
              <button
                onClick={() => handleBlipClick(hoveredLandmark || activeTarget)}
                id="radar-teleport-active-target-btn"
                className="px-2 py-0.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-700 text-amber-300 text-[9px] font-mono tracking-wider transition-all cursor-pointer shrink-0"
              >
                TELEPORT
              </button>
            </div>

            {/* Radar Range & Sweep Speed Controls Bar */}
            <div className="w-full flex items-center justify-between pt-1 gap-1.5 text-[9px] font-mono text-stone-300">
              {/* Range Toggle */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-amber-950">
                <span className="text-amber-400 font-bold px-1">Zoom:</span>
                {[15, 30, 50].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRadarRange(r)}
                    id={`radar-range-${r}m-btn`}
                    className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                      radarRange === r
                        ? 'bg-amber-900 text-amber-100 font-bold border border-amber-500'
                        : 'text-stone-400 hover:text-amber-200'
                    }`}
                  >
                    {r}m
                  </button>
                ))}
              </div>

              {/* Sweep Speed Toggle */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-amber-950">
                <span className="text-amber-400 font-bold px-1">Sweep:</span>
                {(['slow', 'normal', 'fast'] as const).map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setSweepSpeed(spd)}
                    id={`radar-speed-${spd}-btn`}
                    className={`px-1.5 py-0.5 rounded capitalize transition-all cursor-pointer ${
                      sweepSpeed === spd
                        ? 'bg-amber-900 text-amber-100 font-bold border border-amber-500'
                        : 'text-stone-400 hover:text-amber-200'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Waypoints Selector Row */}
            <div className="w-full flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
              <button
                onClick={() => setSelectedTargetId('central-manuscript-pedestal')}
                id="radar-select-pedestal-btn"
                className={`px-2 py-0.5 rounded-lg text-[9px] font-mono border whitespace-nowrap transition-all cursor-pointer ${
                  selectedTargetId === 'central-manuscript-pedestal'
                    ? 'bg-amber-900/90 border-amber-400 text-amber-100 font-bold'
                    : 'bg-black/40 border-amber-900/40 text-stone-400 hover:text-amber-200'
                }`}
              >
                📜 Central Pedestal
              </button>
              <button
                onClick={() => setSelectedTargetId('high-altar-dais')}
                id="radar-select-altar-btn"
                className={`px-2 py-0.5 rounded-lg text-[9px] font-mono border whitespace-nowrap transition-all cursor-pointer ${
                  selectedTargetId === 'high-altar-dais'
                    ? 'bg-amber-900/90 border-amber-400 text-amber-100 font-bold'
                    : 'bg-black/40 border-amber-900/40 text-stone-400 hover:text-amber-200'
                }`}
              >
                🏛️ High Altar
              </button>
              {ANGELIC_GUIDES.slice(0, 3).map((a) => (
                <button
                  key={a.id}
                  onClick={() => setSelectedTargetId(a.id)}
                  id={`radar-select-${a.id}-btn`}
                  className={`px-2 py-0.5 rounded-lg text-[9px] font-mono border whitespace-nowrap transition-all cursor-pointer ${
                    selectedTargetId === a.id
                      ? 'bg-amber-900/90 border-amber-400 text-amber-100 font-bold'
                      : 'bg-black/40 border-amber-900/40 text-stone-400 hover:text-amber-200'
                  }`}
                >
                  ✦ {a.name.replace('Archangel ', '')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ScottishRuinCastleRadar;
