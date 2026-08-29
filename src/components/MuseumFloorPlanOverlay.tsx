import React, { useState } from 'react';
import { 
  Compass, 
  MapPin, 
  Layers, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Maximize2, 
  Minimize2,
  Navigation,
  BookOpen
} from 'lucide-react';
import { MUSEUM_ROOMS, CODEX_MUSEUM_LORE } from './CodexMuseumPro';

interface MuseumFloorPlanOverlayProps {
  currentRoom: string;
  onSelectRoom: (roomKey: string) => void;
  hoveredRoom?: string | null;
  onHoverRoom?: (roomKey: string | null) => void;
}

interface RoomNodeLayout {
  key: string;
  name: string;
  shortName: string;
  x: number;
  y: number;
  width: number;
  height: number;
  directionLabel: string;
  portalPadPos: { x: number; y: number };
}

// 2D Spatial Layout of the 6-Wing Museum Floor Plan (Coordinate space: 380 x 330)
const FLOOR_PLAN_ROOMS: RoomNodeLayout[] = [
  {
    key: 'grok',
    name: "Grok's Cabinet of Curiosities",
    shortName: "Grok's Vault",
    x: 180,
    y: 50,
    width: 98,
    height: 54,
    directionLabel: "NORTH WING",
    portalPadPos: { x: 180, y: 84 }
  },
  {
    key: 'enoch',
    name: "Enochian Star Vault",
    shortName: "Enoch Vault",
    x: 304,
    y: 58,
    width: 96,
    height: 54,
    directionLabel: "CELESTIAL WING",
    portalPadPos: { x: 268, y: 84 }
  },
  {
    key: 'renaissance',
    name: "Renaissance Gallery",
    shortName: "Renaissance",
    x: 58,
    y: 165,
    width: 86,
    height: 60,
    directionLabel: "WEST WING",
    portalPadPos: { x: 96, y: 165 }
  },
  {
    key: 'medieval',
    name: "Medieval Great Hall",
    shortName: "Medieval Hall",
    x: 180,
    y: 165,
    width: 96,
    height: 68,
    directionLabel: "CENTRAL ROTUNDA",
    portalPadPos: { x: 180, y: 165 }
  },
  {
    key: 'modern',
    name: "Modern Codex Wing",
    shortName: "Modern Wing",
    x: 304,
    y: 165,
    width: 88,
    height: 60,
    directionLabel: "EAST WING",
    portalPadPos: { x: 264, y: 165 }
  },
  {
    key: 'holyland',
    name: "Holy Land & Qumran",
    shortName: "Holy Land",
    x: 180,
    y: 275,
    width: 104,
    height: 56,
    directionLabel: "SOUTH WING",
    portalPadPos: { x: 180, y: 244 }
  }
];

// Corridor connections connecting rooms to Central Hall & Celestial Wing
const CORRIDORS = [
  { from: 'medieval', to: 'grok', x1: 180, y1: 131, x2: 180, y2: 77, label: 'North Portal' },
  { from: 'medieval', to: 'renaissance', x1: 132, y1: 165, x2: 101, y2: 165, label: 'West Portal' },
  { from: 'medieval', to: 'modern', x1: 228, y1: 165, x2: 260, y2: 165, label: 'East Portal' },
  { from: 'medieval', to: 'holyland', x1: 180, y1: 199, x2: 180, y2: 247, label: 'South Portal' },
  { from: 'medieval', to: 'enoch', x1: 228, y1: 140, x2: 270, y2: 85, label: 'Celestial Portal' }
];

export function MuseumFloorPlanOverlay({
  currentRoom,
  onSelectRoom,
  hoveredRoom: externalHoveredRoom,
  onHoverRoom
}: MuseumFloorPlanOverlayProps) {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [internalHoveredRoom, setInternalHoveredRoom] = useState<string | null>(null);

  const hoveredRoom = externalHoveredRoom !== undefined ? externalHoveredRoom : internalHoveredRoom;

  const currentRoomData = MUSEUM_ROOMS[currentRoom] || MUSEUM_ROOMS.medieval;

  const handleHover = (roomKey: string | null) => {
    setInternalHoveredRoom(roomKey);
    if (onHoverRoom) {
      onHoverRoom(roomKey);
    }
  };

  return (
    <aside 
      id="museum-2d-floorplan-overlay" 
      aria-label="Interactive 2D Museum Floor Plan"
      className="absolute bottom-6 right-4 sm:right-6 z-40 transition-all duration-300 select-none max-w-[92vw] sm:max-w-none"
    >
      <div className="vatican-panel-bg backdrop-blur-2xl rounded-2xl shadow-xl text-stone-900 overflow-hidden transition-all duration-300">
        {/* Floor Plan Header */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-stone-100/90 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-stone-200 border border-stone-300 text-stone-700">
              <Compass className="w-3.5 h-3.5 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-serif font-bold text-stone-900 tracking-wide">
                  2D Floor Plan
                </span>
                <span className="px-1.5 py-0.2 rounded bg-stone-200 text-stone-800 font-mono text-[9px] font-semibold uppercase border border-stone-300">
                  6 Wings
                </span>
              </div>
              <p className="text-[10px] text-stone-600 font-sans leading-none mt-0.5">
                Current: <strong className="text-stone-900">{currentRoomData.name}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              id="toggle-floor-plan-collapse-btn"
              className="p-1.5 rounded-lg hover:bg-stone-200 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
              title={isCollapsed ? "Expand Floor Plan" : "Minimize Floor Plan"}
            >
              {isCollapsed ? <Maximize2 className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Floor Plan Body */}
        {!isCollapsed && (
          <div className="p-3 sm:p-3.5 flex flex-col gap-2.5">
            {/* SVG 2D Architectural Schematic */}
            <div className="relative w-[300px] sm:w-[330px] h-[250px] sm:h-[265px] bg-stone-50 rounded-xl border border-stone-200 p-1 flex items-center justify-center overflow-hidden">
              {/* Grid Background */}
              <div 
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  backgroundImage: `radial-gradient(rgba(148, 163, 184, 0.4) 1px, transparent 1px)`,
                  backgroundSize: '16px 16px'
                }}
              />

              {/* Compass Inlay */}
              <div className="absolute top-2 left-2 flex flex-col items-center pointer-events-none opacity-80">
                <div className="text-[9px] font-mono font-bold text-stone-700 leading-none mb-0.5">N</div>
                <div className="w-3.5 h-3.5 border border-stone-300 rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-stone-700 rotate-45" />
                </div>
              </div>

              <svg 
                viewBox="0 0 380 330" 
                className="w-full h-full"
                aria-label="Museum Room Layout"
              >
                <defs>
                  <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>

                  <linearGradient id="room-active-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#0f172a" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#334155" stopOpacity="0.04" />
                  </linearGradient>
                </defs>

                {/* 1. Corridors & Portals */}
                {CORRIDORS.map((corridor, idx) => {
                  const isCorridorActive = corridor.from === currentRoom || corridor.to === currentRoom;
                  return (
                    <g key={`corridor-${idx}`}>
                      <line
                        x1={corridor.x1}
                        y1={corridor.y1}
                        x2={corridor.x2}
                        y2={corridor.y2}
                        stroke={isCorridorActive ? "#0f172a" : "#cbd5e1"}
                        strokeWidth={isCorridorActive ? "3.5" : "2"}
                        strokeDasharray={isCorridorActive ? "4,3" : undefined}
                        className={isCorridorActive ? "animate-pulse" : ""}
                        opacity={isCorridorActive ? 0.95 : 0.6}
                      />

                      {isCorridorActive && (
                        <circle
                          cx={(corridor.x1 + corridor.x2) / 2}
                          cy={(corridor.y1 + corridor.y2) / 2}
                          r="3"
                          fill="#0f172a"
                          filter="url(#glow-filter)"
                        />
                      )}
                    </g>
                  );
                })}

                {/* 2. Room Nodes */}
                {FLOOR_PLAN_ROOMS.map((room) => {
                  const isCurrent = room.key === currentRoom;
                  const isHovered = room.key === hoveredRoom;
                  const roomConfig = MUSEUM_ROOMS[room.key] || MUSEUM_ROOMS.medieval;
                  const artifactCount = CODEX_MUSEUM_LORE.filter((item) => item.room === room.key).length;

                  return (
                    <g
                      key={room.key}
                      id={`floorplan-room-node-${room.key}`}
                      onClick={() => onSelectRoom(room.key)}
                      onMouseEnter={() => handleHover(room.key)}
                      onMouseLeave={() => handleHover(null)}
                      className="cursor-pointer transition-all duration-200 group"
                    >
                      {/* Active Outer Pulsing Glow */}
                      {isCurrent && (
                        <rect
                          x={room.x - room.width / 2 - 4}
                          y={room.y - room.height / 2 - 4}
                          width={room.width + 8}
                          height={room.height + 8}
                          rx="10"
                          fill="none"
                          stroke="#0f172a"
                          strokeWidth="1.5"
                          opacity="0.4"
                          className="animate-pulse"
                        />
                      )}

                      {/* Room Card Rectangle */}
                      <rect
                        x={room.x - room.width / 2}
                        y={room.y - room.height / 2}
                        width={room.width}
                        height={room.height}
                        rx="7"
                        fill={isCurrent ? "#f1f5f9" : isHovered ? "#ffffff" : "#f8fafc"}
                        stroke={isCurrent ? "#0f172a" : isHovered ? "#64748b" : "#e2e8f0"}
                        strokeWidth={isCurrent ? "2" : isHovered ? "1.5" : "1"}
                        className="transition-colors duration-200"
                      />

                      {/* Direction Header */}
                      <text
                        x={room.x}
                        y={room.y - room.height / 2 + 11}
                        textAnchor="middle"
                        fill={isCurrent ? "#0f172a" : "#64748b"}
                        fontSize="6.5"
                        fontFamily="ui-monospace, monospace"
                        fontWeight="bold"
                        letterSpacing="0.05em"
                      >
                        {room.directionLabel}
                      </text>

                      {/* Room Main Name */}
                      <text
                        x={room.x}
                        y={room.y + 1}
                        textAnchor="middle"
                        fill={isCurrent ? "#0f172a" : isHovered ? "#1e293b" : "#334155"}
                        fontSize="9"
                        fontFamily="'Playfair Display', Georgia, serif"
                        fontWeight={isCurrent ? "bold" : "600"}
                      >
                        {room.shortName}
                      </text>

                      {/* Artifact Badge */}
                      <rect
                        x={room.x - 22}
                        y={room.y + 9}
                        width="44"
                        height="10"
                        rx="4"
                        fill={isCurrent ? "rgba(15,23,42,0.08)" : "rgba(0,0,0,0.04)"}
                        stroke={isCurrent ? "rgba(15,23,42,0.2)" : "rgba(0,0,0,0.08)"}
                        strokeWidth="0.5"
                      />
                      <text
                        x={room.x}
                        y={room.y + 16.5}
                        textAnchor="middle"
                        fill={isCurrent ? "#0f172a" : "#64748b"}
                        fontSize="6.5"
                        fontFamily="ui-monospace, monospace"
                        fontWeight="600"
                      >
                        {artifactCount} {artifactCount === 1 ? 'Codex' : 'Codices'}
                      </text>

                      {/* "You Are Here" Marker */}
                      {isCurrent && (
                        <g>
                          <circle
                            cx={room.x - room.width / 2 + 8}
                            cy={room.y - room.height / 2 + 8}
                            r="3.5"
                            fill="#0f172a"
                            filter="url(#glow-filter)"
                          />
                          <circle
                            cx={room.x - room.width / 2 + 8}
                            cy={room.y - room.height / 2 + 8}
                            r="6"
                            fill="none"
                            stroke="#0f172a"
                            strokeWidth="1"
                            className="animate-ping"
                            opacity="0.6"
                          />
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Hover Tooltip */}
              {hoveredRoom && hoveredRoom !== currentRoom && (
                <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md border border-stone-300 text-center animate-fade-in pointer-events-none shadow-md">
                  <div className="text-[10px] font-semibold text-stone-900 flex items-center justify-center gap-1">
                    <Navigation className="w-2.5 h-2.5 text-stone-700" />
                    <span>Click to warp to {MUSEUM_ROOMS[hoveredRoom]?.name}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation & Portal Legend */}
            <div className="flex items-center justify-between text-[10.5px] px-1 text-stone-600 font-sans border-t border-stone-200 pt-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-stone-900 animate-ping" />
                  <span className="text-[10px] text-stone-800 font-medium">You are here</span>
                </div>
              </div>

              <span className="text-[9.5px] font-mono text-stone-600">
                Click any wing to warp
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
