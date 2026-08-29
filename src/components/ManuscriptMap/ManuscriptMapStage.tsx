import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import {
  Compass,
  Search,
  MapPin,
  Sparkles,
  Layers,
  Globe,
  SlidersHorizontal,
  BookOpen,
  Landmark,
  X,
  ExternalLink,
  ChevronRight,
  Info,
  Maximize2,
  Navigation,
  Key,
  ShieldAlert,
  Flame,
  Scroll,
  Eye,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import {
  MANUSCRIPT_MAP_ITEMS,
  MANUSCRIPT_MAP_CATEGORIES,
  MAP_REGION_PRESETS,
  ManuscriptMapItem,
  ManuscriptMapCategory,
  MapRegionPreset,
  GeoCoordinate
} from '../../data/manuscriptLocations';

interface ManuscriptMapStageProps {
  onSelectManuscript?: (id: string) => void;
  onOpenWorkspaceWithManuscript?: (id: string) => void;
  onOpenVaticanVault?: () => void;
  onOpenGrandLibrary?: () => void;
  onOpenExhibition?: () => void;
  onOpenCastleVR?: () => void;
  onOpenCodexMuseum?: () => void;
  onOpenEnochianArchive?: () => void;
  isSidebarOpen?: boolean;
}

type PinTypeFilter = 'all' | 'discovery-only' | 'origin-only' | 'both';

// Polyline component for connecting Discovery Site and Scribal Origin inside Google Map
const ManuscriptTrajectoryPolylines: React.FC<{
  items: ManuscriptMapItem[];
  selectedItem: ManuscriptMapItem | null;
}> = ({ items, selectedItem }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!map || !mapsLib) return;

    // Clear old polylines
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    // If an item is selected, draw highlighted arc trajectory between scribal origin, discovery site, and repository
    if (selectedItem) {
      const { scribalOriginLocation, discoveryLocation, currentRepositoryLocation } = selectedItem;

      // Arc 1: Scribal Origin -> Discovery Location (Historical Journey)
      const flightPath1 = new google.maps.Polyline({
        path: [
          { lat: scribalOriginLocation.coordinates.lat, lng: scribalOriginLocation.coordinates.lng },
          { lat: discoveryLocation.coordinates.lat, lng: discoveryLocation.coordinates.lng }
        ],
        geodesic: true,
        strokeColor: '#f59e0b',
        strokeOpacity: 0.9,
        strokeWeight: 4,
        map
      });

      // Arc 2: Discovery Location -> Current Repository (Archaeological Recovery Journey)
      const flightPath2 = new google.maps.Polyline({
        path: [
          { lat: discoveryLocation.coordinates.lat, lng: discoveryLocation.coordinates.lng },
          { lat: currentRepositoryLocation.coordinates.lat, lng: currentRepositoryLocation.coordinates.lng }
        ],
        geodesic: true,
        strokeColor: '#10b981',
        strokeOpacity: 0.7,
        strokeWeight: 2,
        map
      });

      polylinesRef.current.push(flightPath1, flightPath2);
    }

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, mapsLib, selectedItem]);

  return null;
};

// Map View Controller Hook
const MapCameraController: React.FC<{
  center: GeoCoordinate;
  zoom: number;
}> = ({ center, zoom }) => {
  const map = useMap();

  useEffect(() => {
    if (map) {
      map.panTo(center);
      map.setZoom(zoom);
    }
  }, [map, center, zoom]);

  return null;
};

// Interactive Built-in Cartographic Canvas (Accurate Geographic Projection with Satellite & Terrain Simulation)
interface InteractiveCartographyCanvasProps {
  items: ManuscriptMapItem[];
  selectedItem: ManuscriptMapItem | null;
  onSelectItem: (item: ManuscriptMapItem) => void;
  pinTypeFilter: PinTypeFilter;
  center: GeoCoordinate;
  zoom: number;
  onCenterChange: (center: GeoCoordinate, zoom: number) => void;
  mapStyle: 'satellite' | 'terrain' | 'parchment' | 'hybrid';
  customPin: { address: string; coordinates: GeoCoordinate } | null;
  onSelectPinDetail: (type: 'discovery' | 'origin' | 'repository', item: ManuscriptMapItem) => void;
}

const InteractiveCartographyCanvas: React.FC<InteractiveCartographyCanvasProps> = ({
  items,
  selectedItem,
  onSelectItem,
  pinTypeFilter,
  center,
  zoom,
  onCenterChange,
  mapStyle,
  customPin,
  onSelectPinDetail
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 800, height: 600 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredPin, setHoveredPin] = useState<{
    item: ManuscriptMapItem;
    type: 'discovery' | 'origin' | 'repository';
    coords: GeoCoordinate;
  } | null>(null);

  // Resize observer for responsive canvas
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width && entry.contentRect.height) {
          setDimensions({
            width: Math.max(300, entry.contentRect.width),
            height: Math.max(300, entry.contentRect.height)
          });
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Map projection calculations: convert GeoCoordinate {lat, lng} to Canvas (x, y) pixels
  // Base view coordinates around Mediterranean & Middle East (Lat: 0 to 60, Lng: -15 to 65)
  const projectCoord = useCallback(
    (coord: GeoCoordinate) => {
      const zoomFactor = Math.pow(1.6, zoom - 5);
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;

      // Degrees per pixel at zoom level
      const scaleX = (dimensions.width / 45) * zoomFactor;
      const scaleY = (dimensions.height / 35) * zoomFactor;

      const x = centerX + (coord.lng - center.lng) * scaleX;
      // Invert Y because latitude goes north(+) while canvas Y goes down(+)
      const y = centerY - (coord.lat - center.lat) * scaleY;

      return { x, y };
    },
    [center, zoom, dimensions]
  );

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setDragStart({ x: e.clientX, y: e.clientY });

    const zoomFactor = Math.pow(1.6, zoom - 5);
    const scaleX = (dimensions.width / 45) * zoomFactor;
    const scaleY = (dimensions.height / 35) * zoomFactor;

    const newLng = center.lng - dx / scaleX;
    const newLat = center.lat + dy / scaleY;

    onCenterChange(
      {
        lat: Math.max(-60, Math.min(80, newLat)),
        lng: Math.max(-180, Math.min(180, newLng))
      },
      zoom
    );
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.4 : -0.4;
    const newZoom = Math.max(3, Math.min(14, zoom + delta));
    onCenterChange(center, newZoom);
  };

  // Geographic Reference Points (Ancient & Modern Regional Anchors)
  const landmarkAnchors = useMemo(
    () => [
      { name: 'JERUSALEM / ZION', lat: 31.7683, lng: 35.2137, type: 'holy-city' },
      { name: 'QUMRAN CAVES 1-11', lat: 31.7417, lng: 35.4597, type: 'cave' },
      { name: 'MOUNT HERMON (2,814m)', lat: 33.4144, lng: 35.8569, type: 'mountain' },
      { name: 'DEAD SEA BASIN (-430m)', lat: 31.559, lng: 35.4732, type: 'sea' },
      { name: 'SEA OF GALILEE', lat: 32.825, lng: 35.583, type: 'lake' },
      { name: 'MOUNT SINAI / HOREB', lat: 28.5397, lng: 33.9753, type: 'mountain' },
      { name: 'ST. CATHERINE MONASTERY', lat: 28.5559, lng: 33.976, type: 'monastery' },
      { name: 'NAG HAMMADI (UPPER NILE)', lat: 26.0489, lng: 32.2414, type: 'archaeological' },
      { name: 'ALEXANDRIA', lat: 31.2001, lng: 29.9187, type: 'city' },
      { name: 'ELEPHANTINE ISLAND', lat: 24.0889, lng: 32.8856, type: 'archaeological' },
      { name: 'LAKE TANA (ETHIOPIA)', lat: 12.0, lng: 37.3333, type: 'lake' },
      { name: 'BABYLON / EUPHRATES', lat: 32.5364, lng: 44.4208, type: 'ancient' },
      { name: 'NINEVEH / TIGRIS', lat: 36.3589, lng: 43.1528, type: 'ancient' },
      { name: 'VATICAN APOSTOLIC ARCHIVE', lat: 41.9029, lng: 12.4534, type: 'vault' },
      { name: 'BRITISH LIBRARY (LONDON)', lat: 51.5299, lng: -0.1277, type: 'vault' }
    ],
    []
  );

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      className={`w-full h-full relative overflow-hidden select-none cursor-${isDragging ? 'grabbing' : 'grab'} ${
        mapStyle === 'satellite' || mapStyle === 'hybrid'
          ? 'bg-[#080d14]'
          : mapStyle === 'parchment'
          ? 'bg-[#1a140d]'
          : 'bg-[#0f172a]'
      }`}
    >
      {/* Background Topographical Map Texture & Grid */}
      <svg
        className="w-full h-full absolute inset-0 pointer-events-none"
        width={dimensions.width}
        height={dimensions.height}
      >
        <defs>
          {/* Radial glow around center */}
          <radialGradient id="cartoGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.08" />
            <stop offset="60%" stopColor="#0284c7" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.6" />
          </radialGradient>

          {/* Grid pattern */}
          <pattern id="cartoGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.3" />
            <circle cx="0" cy="0" r="1" fill="#f59e0b" fillOpacity="0.4" />
          </pattern>

          {/* Glowing trajectory filters */}
          <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glowCyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Shading overlay */}
        <rect width="100%" height="100%" fill="url(#cartoGrid)" />
        <rect width="100%" height="100%" fill="url(#cartoGlow)" />

        {/* Major Latitude / Longitude Equator & Tropic Lines */}
        {[-30, -15, 0, 15, 30, 45, 60].map((lat) => {
          const p1 = projectCoord({ lat, lng: -60 });
          const p2 = projectCoord({ lat, lng: 90 });
          return (
            <g key={`lat-${lat}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#475569"
                strokeWidth="0.5"
                strokeDasharray="4,4"
                strokeOpacity="0.25"
              />
              <text
                x={15}
                y={p1.y - 3}
                fill="#64748b"
                fontSize="9"
                fontFamily="monospace"
                opacity="0.6"
              >
                {lat > 0 ? `${lat}°N` : lat < 0 ? `${Math.abs(lat)}°S` : '0° Equator'}
              </text>
            </g>
          );
        })}

        {[-30, -15, 0, 15, 30, 45, 60, 75].map((lng) => {
          const p1 = projectCoord({ lat: -40, lng });
          const p2 = projectCoord({ lat: 70, lng });
          return (
            <g key={`lng-${lng}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#475569"
                strokeWidth="0.5"
                strokeDasharray="4,4"
                strokeOpacity="0.25"
              />
              <text
                x={p1.x + 3}
                y={dimensions.height - 15}
                fill="#64748b"
                fontSize="9"
                fontFamily="monospace"
                opacity="0.6"
              >
                {lng > 0 ? `${lng}°E` : lng < 0 ? `${Math.abs(lng)}°W` : '0° Prime'}
              </text>
            </g>
          );
        })}

        {/* Historical Reference Geographic Land & Water Landmarks */}
        {landmarkAnchors.map((lm) => {
          const p = projectCoord({ lat: lm.lat, lng: lm.lng });
          // Only render if within canvas boundaries + padding
          if (p.x < -100 || p.x > dimensions.width + 100 || p.y < -100 || p.y > dimensions.height + 100) {
            return null;
          }

          return (
            <g key={lm.name} className="transition-opacity duration-300">
              <circle
                cx={p.x}
                cy={p.y}
                r={lm.type === 'holy-city' ? 4 : 2.5}
                fill={lm.type === 'holy-city' ? '#fbbf24' : '#64748b'}
                fillOpacity="0.7"
              />
              {lm.type === 'holy-city' && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="12"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  opacity="0.4"
                />
              )}
              <text
                x={p.x + 6}
                y={p.y + 3}
                fill={lm.type === 'holy-city' ? '#fde68a' : '#94a3b8'}
                fontSize={lm.type === 'holy-city' ? '10' : '8.5'}
                fontFamily="sans-serif"
                fontWeight={lm.type === 'holy-city' ? 'bold' : 'normal'}
                opacity="0.7"
              >
                {lm.name}
              </text>
            </g>
          );
        })}

        {/* Render Geodesic Trajectory Arcs for Selected Manuscript */}
        {selectedItem && (() => {
          const orig = projectCoord(selectedItem.scribalOriginLocation.coordinates);
          const disc = projectCoord(selectedItem.discoveryLocation.coordinates);
          const repo = projectCoord(selectedItem.currentRepositoryLocation.coordinates);

          // Quadratic Bézier curve midpoint offset for great-circle spherical elevation arc effect
          const midX1 = (orig.x + disc.x) / 2;
          const midY1 = (orig.y + disc.y) / 2 - Math.hypot(orig.x - disc.x, orig.y - disc.y) * 0.15;

          const midX2 = (disc.x + repo.x) / 2;
          const midY2 = (disc.y + repo.y) / 2 - Math.hypot(disc.x - repo.x, disc.y - repo.y) * 0.18;

          return (
            <g className="animate-in fade-in duration-300">
              {/* Arc 1: Written Origin -> Discovery Cave (Sacred Journey) */}
              <path
                d={`M ${orig.x} ${orig.y} Q ${midX1} ${midY1} ${disc.x} ${disc.y}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeDasharray="6,4"
                strokeLinecap="round"
                filter="url(#glowGold)"
              />
              <path
                d={`M ${orig.x} ${orig.y} Q ${midX1} ${midY1} ${disc.x} ${disc.y}`}
                fill="none"
                stroke="#fef08a"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Arc 2: Discovery Cave -> Modern Repository Vault */}
              <path
                d={`M ${disc.x} ${disc.y} Q ${midX2} ${midY2} ${repo.x} ${repo.y}`}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="4,4"
                strokeLinecap="round"
                filter="url(#glowGreen)"
              />
              <path
                d={`M ${disc.x} ${disc.y} Q ${midX2} ${midY2} ${repo.x} ${repo.y}`}
                fill="none"
                stroke="#a7f3d0"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </g>
          );
        })()}
      </svg>

      {/* Interactive HTML Pins Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {items.map((item) => {
          const isSelected = selectedItem?.id === item.id;
          const showDiscovery = pinTypeFilter === 'all' || pinTypeFilter === 'discovery-only' || pinTypeFilter === 'both';
          const showOrigin = pinTypeFilter === 'all' || pinTypeFilter === 'origin-only' || pinTypeFilter === 'both';
          const showRepository = pinTypeFilter === 'all';

          const pDisc = projectCoord(item.discoveryLocation.coordinates);
          const pOrig = projectCoord(item.scribalOriginLocation.coordinates);
          const pRepo = projectCoord(item.currentRepositoryLocation.coordinates);

          return (
            <React.Fragment key={item.id}>
              {/* 1. DISCOVERY SITE PIN (Where Found) */}
              {showDiscovery && (
                <div
                  style={{
                    transform: `translate3d(${pDisc.x}px, ${pDisc.y}px, 0) translate(-50%, -100%)`,
                    zIndex: isSelected ? 40 : 20
                  }}
                  className="absolute pointer-events-auto transition-transform duration-150"
                  onClick={() => {
                    onSelectItem(item);
                    onSelectPinDetail('discovery', item);
                  }}
                  onMouseEnter={() =>
                    setHoveredPin({
                      item,
                      type: 'discovery',
                      coords: item.discoveryLocation.coordinates
                    })
                  }
                  onMouseLeave={() => setHoveredPin(null)}
                >
                  <div
                    className={`flex flex-col items-center group cursor-pointer transition-all duration-200 ${
                      isSelected ? 'scale-125' : 'hover:scale-110'
                    }`}
                  >
                    {/* Glowing Pin Head */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 ${
                        item.category === 'epigraphic-yawh'
                          ? 'bg-rose-600 border-white text-white shadow-rose-600/50'
                          : 'bg-amber-500 border-amber-100 text-stone-950 shadow-amber-500/50'
                      } ${isSelected ? 'ring-4 ring-amber-400/60 animate-pulse' : ''}`}
                    >
                      <MapPin className="w-3.5 h-3.5 fill-current" />
                    </div>
                    {/* Tail */}
                    <div className="w-0.5 h-1.5 bg-amber-400" />
                    {/* Tag badge */}
                    <div className="bg-stone-950/90 text-amber-300 border border-amber-400/40 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-md -mt-0.5">
                      Found
                    </div>
                  </div>
                </div>
              )}

              {/* 2. SCRIBAL ORIGIN PIN (Where Written) */}
              {showOrigin && (
                <div
                  style={{
                    transform: `translate3d(${pOrig.x}px, ${pOrig.y}px, 0) translate(-50%, -100%)`,
                    zIndex: isSelected ? 35 : 15
                  }}
                  className="absolute pointer-events-auto transition-transform duration-150"
                  onClick={() => {
                    onSelectItem(item);
                    onSelectPinDetail('origin', item);
                  }}
                  onMouseEnter={() =>
                    setHoveredPin({
                      item,
                      type: 'origin',
                      coords: item.scribalOriginLocation.coordinates
                    })
                  }
                  onMouseLeave={() => setHoveredPin(null)}
                >
                  <div
                    className={`flex flex-col items-center group cursor-pointer transition-all duration-200 ${
                      isSelected ? 'scale-120' : 'hover:scale-110'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 bg-sky-600 border-white text-white shadow-sky-600/50 ${
                        isSelected ? 'ring-4 ring-sky-400/60' : ''
                      }`}
                    >
                      <Scroll className="w-3 h-3" />
                    </div>
                    <div className="w-0.5 h-1.5 bg-sky-400" />
                    <div className="bg-stone-950/90 text-sky-300 border border-sky-400/40 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-md -mt-0.5">
                      Written
                    </div>
                  </div>
                </div>
              )}

              {/* 3. CURRENT REPOSITORY PIN (Where Kept) */}
              {showRepository && (
                <div
                  style={{
                    transform: `translate3d(${pRepo.x}px, ${pRepo.y}px, 0) translate(-50%, -100%)`,
                    zIndex: isSelected ? 30 : 10
                  }}
                  className="absolute pointer-events-auto transition-transform duration-150"
                  onClick={() => {
                    onSelectItem(item);
                    onSelectPinDetail('repository', item);
                  }}
                  onMouseEnter={() =>
                    setHoveredPin({
                      item,
                      type: 'repository',
                      coords: item.currentRepositoryLocation.coordinates
                    })
                  }
                  onMouseLeave={() => setHoveredPin(null)}
                >
                  <div
                    className={`flex flex-col items-center group cursor-pointer transition-all duration-200 ${
                      isSelected ? 'scale-115' : 'hover:scale-105'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shadow-lg border-2 bg-emerald-600 border-emerald-100 text-white shadow-emerald-600/50 ${
                        isSelected ? 'ring-4 ring-emerald-400/60' : ''
                      }`}
                    >
                      <Landmark className="w-2.5 h-2.5" />
                    </div>
                    <div className="w-0.5 h-1 bg-emerald-400" />
                    <div className="bg-stone-950/90 text-emerald-300 border border-emerald-400/40 text-[8px] font-mono font-bold px-1 py-0.2 rounded-full whitespace-nowrap shadow-md -mt-0.5">
                      Vault
                    </div>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Custom Searched Geocoded Pin */}
        {customPin && (() => {
          const p = projectCoord(customPin.coordinates);
          return (
            <div
              style={{
                transform: `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -100%)`,
                zIndex: 50
              }}
              className="absolute pointer-events-auto animate-bounce"
            >
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-purple-600 border-2 border-white text-white flex items-center justify-center shadow-xl shadow-purple-600/60 ring-4 ring-purple-400/50">
                  <Compass className="w-4 h-4" />
                </div>
                <div className="w-0.5 h-2 bg-purple-400" />
                <div className="bg-purple-950 text-purple-200 border border-purple-400 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-lg">
                  {customPin.address}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Hover Tooltip Popup */}
        {hoveredPin && (() => {
          const p = projectCoord(hoveredPin.coords);
          return (
            <div
              style={{
                transform: `translate3d(${p.x}px, ${p.y - 55}px, 0) translate(-50%, -100%)`,
                zIndex: 60
              }}
              className="absolute pointer-events-none animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="bg-stone-900/95 backdrop-blur-md border border-amber-500/50 text-stone-100 p-2.5 rounded-xl shadow-2xl max-w-xs whitespace-normal text-left">
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full uppercase ${
                      hoveredPin.type === 'discovery'
                        ? 'bg-amber-500 text-stone-950'
                        : hoveredPin.type === 'origin'
                        ? 'bg-sky-500 text-white'
                        : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {hoveredPin.type === 'discovery' ? 'Discovery Cave' : hoveredPin.type === 'origin' ? 'Scribal Origin' : 'Archival Vault'}
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">
                    {hoveredPin.item.dateString}
                  </span>
                </div>
                <div className="font-serif font-bold text-xs text-amber-100">
                  {hoveredPin.item.title}
                </div>
                <div className="text-[11px] text-stone-300 mt-0.5">
                  {hoveredPin.type === 'discovery'
                    ? hoveredPin.item.discoveryLocation.name
                    : hoveredPin.type === 'origin'
                    ? hoveredPin.item.scribalOriginLocation.name
                    : hoveredPin.item.currentRepositoryLocation.name}
                </div>
                <div className="text-[10px] text-amber-400/90 font-serif italic mt-1 line-clamp-1">
                  "{hoveredPin.item.originalScriptSnippet}"
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Floating Canvas Controls (Zoom In/Out, Reset, Center Holy Land) */}
      <div className="absolute right-4 bottom-14 flex flex-col gap-2 z-30 pointer-events-auto">
        <button
          onClick={() => onCenterChange(center, Math.min(14, zoom + 1))}
          className="w-9 h-9 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-200 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCenterChange(center, Math.max(3, zoom - 1))}
          className="w-9 h-9 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-stone-700 text-stone-200 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={() => onCenterChange({ lat: 31.75, lng: 35.35 }, 9)}
          className="w-9 h-9 rounded-xl bg-amber-500/90 hover:bg-amber-400 border border-amber-300 text-stone-950 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          title="Reset to Holy Land & Dead Sea"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Top Left Floating Cartographic Coordinates HUD */}
      <div className="absolute left-4 bottom-4 bg-stone-950/80 backdrop-blur-md border border-stone-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-stone-400 flex items-center gap-3 z-30 pointer-events-none">
        <span className="text-amber-400 font-bold">
          LAT: {center.lat.toFixed(4)}° | LNG: {center.lng.toFixed(4)}°
        </span>
        <span className="text-stone-600">•</span>
        <span>ZOOM: {zoom.toFixed(1)}x</span>
        <span className="text-stone-600">•</span>
        <span className="text-emerald-400">PROJECTION: WGS84 Mercator</span>
      </div>
    </div>
  );
};

export const ManuscriptMapStage: React.FC<ManuscriptMapStageProps> = ({
  onSelectManuscript,
  onOpenWorkspaceWithManuscript,
  onOpenVaticanVault,
  onOpenGrandLibrary,
  onOpenExhibition,
  onOpenCastleVR,
  onOpenCodexMuseum,
  onOpenEnochianArchive
}) => {
  const handleOpenWorkspace = onSelectManuscript || onOpenWorkspaceWithManuscript;
  const handleOpenLibrary = onOpenGrandLibrary || onOpenVaticanVault;
  
  // Google Maps API Key from environment or user override
  const rawEnvKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';
  const [userCustomKey, setUserCustomKey] = useState<string>('');
  const activeApiKey = userCustomKey.trim() || rawEnvKey.trim();

  // Authentication error state (e.g. InvalidKeyMapError suppression)
  const [mapsAuthError, setMapsAuthError] = useState<boolean>(() => {
    return typeof window !== 'undefined' && Boolean((window as any).__gm_auth_failed);
  });
  // Default to built-in cartography canvas so the app never crashes or errors on unconfigured keys
  const [mapEngineMode, setMapEngineMode] = useState<'cartography' | 'google-maps'>('cartography');

  // Attach global error listeners for Google Maps authentication failures and cross-origin script errors
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).__gm_auth_failed) {
      setMapsAuthError(true);
      setMapEngineMode('cartography');
    }

    // Intercept Google Maps authentication failure
    // @ts-ignore
    const prevAuthFailure = window.gm_authFailure;
    // @ts-ignore
    window.gm_authFailure = () => {
      console.warn('[ManuscriptMap] Google Maps auth failure caught. Safely falling back to GIS Cartography.');
      if (typeof window !== 'undefined') {
        (window as any).__gm_auth_failed = true;
      }
      setMapsAuthError(true);
      setMapEngineMode('cartography');
      if (typeof prevAuthFailure === 'function') {
        try {
          prevAuthFailure();
        } catch {
          // ignore
        }
      }
    };

    const handleWindowError = (event: ErrorEvent) => {
      if (
        event.message?.includes('InvalidKeyMapError') ||
        event.message?.includes('Google Maps') ||
        (event.filename && event.filename.includes('maps.googleapis.com'))
      ) {
        if (typeof window !== 'undefined') {
          (window as any).__gm_auth_failed = true;
        }
        setMapsAuthError(true);
        setMapEngineMode('cartography');
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('error', handleWindowError, true);
    return () => window.removeEventListener('error', handleWindowError, true);
  }, []);

  // State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pinTypeFilter, setPinTypeFilter] = useState<PinTypeFilter>('all');
  const [mapTypeId, setMapTypeId] = useState<string>('hybrid'); // hybrid, satellite, roadmap, terrain
  const [activeRegionPreset, setActiveRegionPreset] = useState<string>('holy-land-judea');
  
  // Camera state
  const [cameraCenter, setCameraCenter] = useState<GeoCoordinate>({ lat: 31.75, lng: 35.35 });
  const [cameraZoom, setCameraZoom] = useState<number>(9);
  
  // Selection
  const [selectedManuscript, setSelectedManuscript] = useState<ManuscriptMapItem | null>(MANUSCRIPT_MAP_ITEMS[0]);
  const [activeInfoWindow, setActiveInfoWindow] = useState<{
    type: 'discovery' | 'origin' | 'repository';
    item: ManuscriptMapItem;
  } | null>(null);

  // Custom Geocoded Search Pin
  const [customGeocodedPin, setCustomGeocodedPin] = useState<{
    address: string;
    coordinates: GeoCoordinate;
  } | null>(null);
  const [showKeyInfoModal, setShowKeyInfoModal] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(true);

  // Filtered manuscripts
  const filteredManuscripts = useMemo(() => {
    return MANUSCRIPT_MAP_ITEMS.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesShelfmark = item.shelfmark.toLowerCase().includes(q);
        const matchesDiscovery = item.discoveryLocation.name.toLowerCase().includes(q) || item.discoveryLocation.ancientRegion.toLowerCase().includes(q);
        const matchesOrigin = item.scribalOriginLocation.name.toLowerCase().includes(q);
        const matchesLanguage = item.language.toLowerCase().includes(q);
        const matchesTags = item.tags.some((t) => t.toLowerCase().includes(q));
        const matchesFinder = item.discoveryStory.discoverers.toLowerCase().includes(q);
        return matchesTitle || matchesShelfmark || matchesDiscovery || matchesOrigin || matchesLanguage || matchesTags || matchesFinder;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  // Handle region preset jump
  const handleSelectRegion = (preset: MapRegionPreset) => {
    setActiveRegionPreset(preset.id);
    setCameraCenter(preset.center);
    setCameraZoom(preset.zoom);
    if (preset.highlightCategory) {
      setSelectedCategory(preset.highlightCategory);
    }
  };

  // Fly to specific manuscript
  const handleFocusManuscript = (item: ManuscriptMapItem) => {
    setSelectedManuscript(item);
    setCameraCenter(item.discoveryLocation.coordinates);
    setCameraZoom(12);
    setActiveInfoWindow({
      type: 'discovery',
      item
    });
    setIsDrawerOpen(true);
  };

  // Perform dynamic search / geocoding across manuscript corpus and historical places
  const handleGeocodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const q = searchQuery.toLowerCase();

    // 1. Check direct manuscript matches
    const matched = MANUSCRIPT_MAP_ITEMS.find(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.shelfmark.toLowerCase().includes(q) ||
        m.discoveryLocation.name.toLowerCase().includes(q) ||
        m.scribalOriginLocation.name.toLowerCase().includes(q)
    );

    if (matched) {
      handleFocusManuscript(matched);
      return;
    }

    // 2. Check region presets
    const matchedRegion = MAP_REGION_PRESETS.find(
      (r) => r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)
    );
    if (matchedRegion) {
      handleSelectRegion(matchedRegion);
      return;
    }

    // 3. Known historical coordinates database
    const knownLocations: Record<string, GeoCoordinate> = {
      qumran: { lat: 31.7417, lng: 35.4597 },
      jerusalem: { lat: 31.7683, lng: 35.2137 },
      hermon: { lat: 33.4144, lng: 35.8569 },
      sinai: { lat: 28.5397, lng: 33.9753 },
      vatican: { lat: 41.9029, lng: 12.4534 },
      'lake tana': { lat: 12.0, lng: 37.3333 },
      ethiopia: { lat: 9.145, lng: 40.4897 },
      'nag hammadi': { lat: 26.0489, lng: 32.2414 },
      babylon: { lat: 32.5364, lng: 44.4208 },
      cairo: { lat: 30.0444, lng: 31.2357 },
      alexandria: { lat: 31.2001, lng: 29.9187 },
      london: { lat: 51.5074, lng: -0.1278 }
    };

    for (const [key, coords] of Object.entries(knownLocations)) {
      if (q.includes(key)) {
        setCustomGeocodedPin({
          address: searchQuery.toUpperCase(),
          coordinates: coords
        });
        setCameraCenter(coords);
        setCameraZoom(11);
        return;
      }
    }
  };

  // Calculate Geodesic Distance
  const calculateDistanceKm = (coord1: GeoCoordinate, coord2: GeoCoordinate) => {
    const R = 6371; // Earth radius in km
    const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
    const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((coord1.lat * Math.PI) / 180) *
        Math.cos((coord2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const hasValidGoogleKey = Boolean(
    activeApiKey &&
    activeApiKey.length >= 25 &&
    !activeApiKey.includes('YOUR_') &&
    !activeApiKey.includes('MY_') &&
    !mapsAuthError &&
    (typeof window === 'undefined' || !(window as any).__gm_auth_failed)
  );

  return (
    <div className="flex-1 w-full h-full min-h-0 flex flex-col bg-stone-950 text-stone-100 relative overflow-hidden font-sans">
      {/* Top Banner: YAWH Doxology & Map Navigation */}
      <header className="px-4 py-3 bg-stone-900/95 border-b border-amber-500/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0 z-20 shadow-lg">
        {/* Title & Sacred Dedication */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-700/30 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif font-bold text-base sm:text-lg text-amber-100 tracking-wide truncate">
                WORLD MANUSCRIPT CARTOGRAPHY
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[10px] font-mono font-semibold uppercase tracking-wider">
                {mapEngineMode === 'google-maps' && hasValidGoogleKey ? 'Google Maps Platform' : 'Interactive GIS Cartography'}
              </span>
            </div>
            <p className="text-xs text-amber-300/80 font-serif italic truncate">
              Pin-Pointing Sacred Discovery Caves &amp; Scribal Origins • Giving All Glory to YAWH (יהוה)
            </p>
          </div>
        </div>

        {/* Action Buttons: Switch Engine, Key Info & Drawer Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Map Engine Toggle */}
          <div className="flex items-center bg-stone-950 border border-stone-800 rounded-xl p-0.5 text-xs font-mono">
            <button
              onClick={() => setMapEngineMode('cartography')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                mapEngineMode === 'cartography'
                  ? 'bg-amber-500 text-stone-950 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              Interactive GIS
            </button>
            <button
              onClick={() => {
                if (!hasValidGoogleKey) {
                  setShowKeyInfoModal(true);
                } else {
                  setMapEngineMode('google-maps');
                }
              }}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                mapEngineMode === 'google-maps'
                  ? 'bg-amber-500 text-stone-950 font-bold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Google Maps</span>
              {!hasValidGoogleKey && <Key className="w-3 h-3 text-amber-400" />}
            </button>
          </div>

          <button
            onClick={() => setShowKeyInfoModal(true)}
            id="btn-maps-key-config"
            className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Configure Google Maps API Key"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">API Key</span>
          </button>

          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{isDrawerOpen ? 'Hide Dossier' : 'Show Dossier'}</span>
          </button>
        </div>
      </header>

      {/* Main Map Workspace Area */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Left Floating Controls: Search, Region Presets, Category Filters */}
        <div className="absolute left-4 top-4 z-30 flex flex-col gap-2.5 max-w-xs sm:max-w-sm w-full pointer-events-none">
          {/* Search Box */}
          <form
            onSubmit={handleGeocodeSearch}
            className="p-1.5 rounded-2xl bg-stone-900/90 backdrop-blur-md border border-amber-500/30 shadow-2xl flex items-center gap-2 pointer-events-auto"
          >
            <Search className="w-4 h-4 text-amber-400 ml-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search manuscript, cave, or city..."
              className="bg-transparent border-none text-xs text-stone-100 placeholder-stone-400 focus:outline-none flex-1 font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              Locate
            </button>
          </form>

          {/* Region Quick Selector Badges */}
          <div className="p-2 rounded-2xl bg-stone-900/90 backdrop-blur-md border border-stone-700/80 shadow-2xl flex flex-col gap-1.5 pointer-events-auto">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-amber-300 px-1">
              <span className="flex items-center gap-1">
                <Compass className="w-3 h-3 text-amber-400" /> Sacred Geographic Regions
              </span>
              <span className="text-stone-400">{MAP_REGION_PRESETS.length} Zones</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {MAP_REGION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectRegion(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                    activeRegionPreset === preset.id
                      ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                      : 'bg-stone-800/80 hover:bg-stone-700 text-stone-300'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="p-2 rounded-2xl bg-stone-900/90 backdrop-blur-md border border-stone-700/80 shadow-2xl flex flex-col gap-1.5 pointer-events-auto max-h-48 overflow-y-auto">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 px-1 flex items-center justify-between">
              <span>Categories</span>
              <span className="text-amber-400 font-bold">{filteredManuscripts.length} Manuscripts</span>
            </div>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-amber-500 text-stone-950 font-bold'
                    : 'bg-stone-800/60 hover:bg-stone-700 text-stone-300'
                }`}
              >
                All ({MANUSCRIPT_MAP_ITEMS.length})
              </button>
              {MANUSCRIPT_MAP_CATEGORIES.map((cat) => {
                const count = MANUSCRIPT_MAP_ITEMS.filter((m) => m.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-amber-500 text-stone-950 font-bold'
                        : 'bg-stone-800/60 hover:bg-stone-700 text-stone-300'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate max-w-[120px]">{cat.label}</span>
                    <span className="text-[10px] opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Pin Visibility Legend */}
            <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" /> Found
                </span>
                <span className="flex items-center gap-1 text-sky-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Written
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Repository
                </span>
              </div>

              <select
                value={pinTypeFilter}
                onChange={(e) => setPinTypeFilter(e.target.value as PinTypeFilter)}
                className="bg-stone-950 text-stone-300 text-[11px] rounded-lg px-2 py-0.5 border border-stone-700 cursor-pointer"
              >
                <option value="all">Show All 3 Points</option>
                <option value="discovery-only">Discovery Sites Only</option>
                <option value="origin-only">Scribal Origins Only</option>
                <option value="both">Found &amp; Written</option>
              </select>
            </div>
          </div>

          {/* Quick List of Filtered Manuscripts */}
          <div className="p-2 rounded-2xl bg-stone-900/90 backdrop-blur-md border border-stone-700/80 shadow-2xl flex flex-col gap-1 pointer-events-auto max-h-40 overflow-y-auto">
            <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 px-1">
              Pin-Pointed Manuscripts
            </div>
            {filteredManuscripts.map((item) => (
              <button
                key={item.id}
                onClick={() => handleFocusManuscript(item)}
                className={`w-full text-left p-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  selectedManuscript?.id === item.id
                    ? 'bg-amber-500/20 border border-amber-400/50 text-amber-200'
                    : 'bg-stone-950/60 hover:bg-stone-800/60 text-stone-300 border border-transparent'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{item.title}</div>
                  <div className="text-[10px] text-stone-400 font-mono truncate">
                    {item.discoveryLocation.name} • {item.dateString}
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* The Map Component (Google Maps Platform or Interactive GIS Cartography) */}
        <div className="flex-1 w-full h-full min-h-0 relative" id="manuscript-google-map-container">
          {mapEngineMode === 'google-maps' && hasValidGoogleKey ? (
            <APIProvider
              apiKey={activeApiKey}
              onError={(err) => {
                console.warn('[ManuscriptMap] APIProvider error encountered:', err);
                setMapsAuthError(true);
                setMapEngineMode('cartography');
              }}
            >
              <Map
                mapId="DEMO_MAP_ID"
                defaultCenter={cameraCenter}
                defaultZoom={cameraZoom}
                mapTypeId={mapTypeId}
                gestureHandling="greedy"
                disableDefaultUI={false}
                className="w-full h-full"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              >
                <MapCameraController center={cameraCenter} zoom={cameraZoom} />

                <ManuscriptTrajectoryPolylines
                  items={filteredManuscripts}
                  selectedItem={selectedManuscript}
                />

                {filteredManuscripts.map((item) => {
                  const isSelected = selectedManuscript?.id === item.id;
                  const showDiscovery = pinTypeFilter === 'all' || pinTypeFilter === 'discovery-only' || pinTypeFilter === 'both';
                  const showOrigin = pinTypeFilter === 'all' || pinTypeFilter === 'origin-only' || pinTypeFilter === 'both';
                  const showRepository = pinTypeFilter === 'all';

                  return (
                    <React.Fragment key={item.id}>
                      {showDiscovery && (
                        <AdvancedMarker
                          position={item.discoveryLocation.coordinates}
                          title={`[FOUND] ${item.title} at ${item.discoveryLocation.name}`}
                          onClick={() => {
                            setSelectedManuscript(item);
                            setActiveInfoWindow({ type: 'discovery', item });
                          }}
                        >
                          <div
                            className={`relative transition-transform duration-200 cursor-pointer ${
                              isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
                            }`}
                          >
                            <Pin
                              background={item.category === 'epigraphic-yawh' ? '#e11d48' : '#d97706'}
                              glyphColor="#ffffff"
                              borderColor="#ffffff"
                              scale={isSelected ? 1.3 : 1.0}
                            />
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-stone-900/90 text-amber-300 border border-amber-400/40 text-[9px] font-mono px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-md">
                              Found
                            </div>
                          </div>
                        </AdvancedMarker>
                      )}

                      {showOrigin && (
                        <AdvancedMarker
                          position={item.scribalOriginLocation.coordinates}
                          title={`[WRITTEN] ${item.title} composed at ${item.scribalOriginLocation.name}`}
                          onClick={() => {
                            setSelectedManuscript(item);
                            setActiveInfoWindow({ type: 'origin', item });
                          }}
                        >
                          <div
                            className={`relative transition-transform duration-200 cursor-pointer ${
                              isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
                            }`}
                          >
                            <Pin
                              background="#0284c7"
                              glyphColor="#ffffff"
                              borderColor="#ffffff"
                              scale={isSelected ? 1.2 : 0.9}
                            />
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-stone-900/90 text-sky-300 border border-sky-400/40 text-[9px] font-mono px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-md">
                              Written
                            </div>
                          </div>
                        </AdvancedMarker>
                      )}

                      {showRepository && (
                        <AdvancedMarker
                          position={item.currentRepositoryLocation.coordinates}
                          title={`[REPOSITORY] ${item.currentRepositoryLocation.name}`}
                          onClick={() => {
                            setSelectedManuscript(item);
                            setActiveInfoWindow({ type: 'repository', item });
                          }}
                        >
                          <div
                            className={`relative transition-transform duration-200 cursor-pointer ${
                              isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-10'
                            }`}
                          >
                            <Pin
                              background="#10b981"
                              glyphColor="#ffffff"
                              borderColor="#ffffff"
                              scale={isSelected ? 1.1 : 0.8}
                            />
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-stone-900/90 text-emerald-300 border border-emerald-400/40 text-[9px] font-mono px-1.5 py-0.2 rounded-full whitespace-nowrap shadow-md">
                              Vault
                            </div>
                          </div>
                        </AdvancedMarker>
                      )}
                    </React.Fragment>
                  );
                })}

                {customGeocodedPin && (
                  <AdvancedMarker position={customGeocodedPin.coordinates}>
                    <div className="relative scale-125 z-40">
                      <Pin background="#8b5cf6" glyphColor="#ffffff" borderColor="#ffffff" scale={1.4} />
                      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-purple-900 text-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-lg border border-purple-400">
                        {customGeocodedPin.address}
                      </div>
                    </div>
                  </AdvancedMarker>
                )}

                {activeInfoWindow && (
                  <InfoWindow
                    position={
                      activeInfoWindow.type === 'discovery'
                        ? activeInfoWindow.item.discoveryLocation.coordinates
                        : activeInfoWindow.type === 'origin'
                        ? activeInfoWindow.item.scribalOriginLocation.coordinates
                        : activeInfoWindow.item.currentRepositoryLocation.coordinates
                    }
                    onCloseClick={() => setActiveInfoWindow(null)}
                  >
                    <div className="p-2 max-w-xs text-stone-900 font-sans">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${
                            activeInfoWindow.type === 'discovery'
                              ? 'bg-amber-600'
                              : activeInfoWindow.type === 'origin'
                              ? 'bg-sky-600'
                              : 'bg-emerald-600'
                          }`}
                        >
                          {activeInfoWindow.type === 'discovery'
                            ? 'DISCOVERY SITE (FOUND)'
                            : activeInfoWindow.type === 'origin'
                            ? 'SCRIBAL ORIGIN (WRITTEN)'
                            : 'CURRENT REPOSITORY (VAULT)'}
                        </span>
                        <span className="text-[10px] text-stone-500 font-mono">
                          {activeInfoWindow.item.dateString}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-sm text-stone-950 mb-0.5 leading-snug">
                        {activeInfoWindow.item.title}
                      </h3>

                      <p className="text-xs text-stone-700 mb-2">
                        {activeInfoWindow.type === 'discovery'
                          ? activeInfoWindow.item.discoveryLocation.name
                          : activeInfoWindow.type === 'origin'
                          ? activeInfoWindow.item.scribalOriginLocation.name
                          : activeInfoWindow.item.currentRepositoryLocation.name}
                      </p>

                      <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-serif italic mb-2">
                        "{activeInfoWindow.item.originalScriptSnippet}"
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedManuscript(activeInfoWindow.item);
                            setIsDrawerOpen(true);
                          }}
                          className="flex-1 py-1 px-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Inspect Dossier
                        </button>
                        {activeInfoWindow.item.linkedWorkspaceManuscriptId && handleOpenWorkspace && (
                          <button
                            onClick={() => handleOpenWorkspace(activeInfoWindow.item.linkedWorkspaceManuscriptId!)}
                            className="py-1 px-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Read</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            </APIProvider>
          ) : (
            <InteractiveCartographyCanvas
              items={filteredManuscripts}
              selectedItem={selectedManuscript}
              onSelectItem={(item) => setSelectedManuscript(item)}
              pinTypeFilter={pinTypeFilter}
              center={cameraCenter}
              zoom={cameraZoom}
              onCenterChange={(newCenter, newZoom) => {
                setCameraCenter(newCenter);
                setCameraZoom(newZoom);
              }}
              mapStyle={mapTypeId as any}
              customPin={customGeocodedPin}
              onSelectPinDetail={(type, item) => {
                setActiveInfoWindow({ type, item });
                setIsDrawerOpen(true);
              }}
            />
          )}
        </div>

        {/* Right Side: Deep Manuscript Dossier Slide-Over Drawer */}
        {isDrawerOpen && selectedManuscript && (
          <aside
            id="manuscript-dossier-drawer"
            className="w-full sm:w-[420px] md:w-[480px] h-full bg-stone-900/95 backdrop-blur-xl border-l border-stone-800 flex flex-col shrink-0 z-20 shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200 text-stone-100"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-stone-800 bg-stone-950/80 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                    {selectedManuscript.category.replace(/-/g, ' ')}
                  </span>
                  <span className="text-xs text-stone-400 font-mono">
                    {selectedManuscript.epoch.replace(/-/g, ' ')}
                  </span>
                </div>
                <h2 className="font-serif font-bold text-base md:text-lg text-amber-100 leading-snug">
                  {selectedManuscript.title}
                </h2>
                <p className="text-xs text-stone-400 font-mono mt-0.5">
                  {selectedManuscript.shelfmark} • {selectedManuscript.dateString}
                </p>
              </div>

              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
                title="Close Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Doxology Callout Banner: Giving All Glory To YAWH */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/60 to-red-950/40 border border-amber-500/40 shadow-inner">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1.5">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Doxology • Glory to YAWH (יהוה)</span>
                </div>
                <p className="text-xs text-amber-100 font-serif italic leading-relaxed">
                  "{selectedManuscript.yawhGloryPraise}"
                </p>
              </div>

              {/* Geodesic Triad: Found vs Written vs Kept */}
              <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800 space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-400 flex items-center justify-between">
                  <span>Geographic Triad Coordinates</span>
                  <span className="text-amber-400 font-bold">
                    Distance: {calculateDistanceKm(selectedManuscript.discoveryLocation.coordinates, selectedManuscript.scribalOriginLocation.coordinates)} km
                  </span>
                </div>

                {/* 1. Discovery Site */}
                <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wide">
                        Discovery Site (Where Found)
                      </span>
                      <span className="text-[10px] font-mono text-stone-400">
                        {selectedManuscript.discoveryStory.year}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-stone-100 mt-0.5">
                      {selectedManuscript.discoveryLocation.name}
                    </div>
                    <div className="text-[11px] text-stone-400 mt-0.5">
                      {selectedManuscript.discoveryLocation.modernCountry} ({selectedManuscript.discoveryLocation.ancientRegion}) • Lat: {selectedManuscript.discoveryLocation.coordinates.lat}°, Lng: {selectedManuscript.discoveryLocation.coordinates.lng}°
                    </div>
                    <p className="text-[11px] text-stone-300 mt-1 leading-relaxed">
                      {selectedManuscript.discoveryLocation.description}
                    </p>
                  </div>
                </div>

                {/* 2. Scribal Origin */}
                <div className="p-2.5 rounded-xl bg-sky-950/20 border border-sky-500/30 flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                    <Scroll className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wide">
                      Scribal Origin (Where Written)
                    </span>
                    <div className="text-xs font-bold text-stone-100 mt-0.5">
                      {selectedManuscript.scribalOriginLocation.name}
                    </div>
                    <div className="text-[11px] text-stone-400 mt-0.5">
                      {selectedManuscript.scribalOriginLocation.modernCountry} ({selectedManuscript.scribalOriginLocation.ancientRegion}) • Lat: {selectedManuscript.scribalOriginLocation.coordinates.lat}°, Lng: {selectedManuscript.scribalOriginLocation.coordinates.lng}°
                    </div>
                    <p className="text-[11px] text-stone-300 mt-1 leading-relaxed">
                      {selectedManuscript.scribalOriginLocation.description}
                    </p>
                  </div>
                </div>

                {/* 3. Current Archival Repository */}
                <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wide">
                      Current Repository (Where Kept Today)
                    </span>
                    <div className="text-xs font-bold text-stone-100 mt-0.5">
                      {selectedManuscript.currentRepositoryLocation.name}
                    </div>
                    <div className="text-[11px] text-stone-400 mt-0.5">
                      {selectedManuscript.currentRepositoryLocation.modernCountry} • Lat: {selectedManuscript.currentRepositoryLocation.coordinates.lat}°, Lng: {selectedManuscript.currentRepositoryLocation.coordinates.lng}°
                    </div>
                    <p className="text-[11px] text-stone-300 mt-1 leading-relaxed">
                      {selectedManuscript.currentRepositoryLocation.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Archaeology & Discovery Chronicle */}
              <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Archaeological Recovery Chronicle</span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-start gap-2">
                    <span className="text-stone-400 font-mono text-[11px] w-24 shrink-0">Year / Era:</span>
                    <span className="text-stone-100 font-semibold">{selectedManuscript.discoveryStory.year}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-400 font-mono text-[11px] w-24 shrink-0">Discoverers:</span>
                    <span className="text-stone-100">{selectedManuscript.discoveryStory.discoverers}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-400 font-mono text-[11px] w-24 shrink-0">Exact Cave/Locus:</span>
                    <span className="text-amber-200 font-mono text-[11px]">{selectedManuscript.discoveryStory.exactCaveOrLocus}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-400 font-mono text-[11px] w-24 shrink-0">Circumstances:</span>
                    <span className="text-stone-300 text-[11px]">{selectedManuscript.discoveryStory.circumstances}</span>
                  </div>
                  <div className="flex items-start gap-2 pt-1 border-t border-stone-800">
                    <span className="text-stone-400 font-mono text-[11px] w-24 shrink-0">Impact:</span>
                    <span className="text-stone-200 text-[11px] leading-relaxed">{selectedManuscript.discoveryStory.archaeologicalImpact}</span>
                  </div>
                </div>
              </div>

              {/* Paleographic Details */}
              <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-300">
                  Codicological Profile
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-xl bg-stone-900 border border-stone-800">
                    <div className="text-[10px] text-stone-400 font-mono">Language</div>
                    <div className="text-stone-100 font-semibold mt-0.5">{selectedManuscript.language}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-stone-900 border border-stone-800">
                    <div className="text-[10px] text-stone-400 font-mono">Script Type</div>
                    <div className="text-stone-100 font-semibold mt-0.5">{selectedManuscript.scriptType}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-stone-900 border border-stone-800">
                    <div className="text-[10px] text-stone-400 font-mono">Material</div>
                    <div className="text-stone-100 font-semibold mt-0.5">{selectedManuscript.material}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-stone-900 border border-stone-800">
                    <div className="text-[10px] text-stone-400 font-mono">Dimensions</div>
                    <div className="text-stone-100 font-semibold mt-0.5">{selectedManuscript.dimensions}</div>
                  </div>
                </div>
              </div>

              {/* Script Passage Snippet & Significance */}
              <div className="p-3.5 rounded-2xl bg-stone-950/70 border border-stone-800 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Scriptural Passage &amp; Paleographic Evidence
                </div>
                <div className="p-2.5 rounded-xl bg-stone-900/90 border border-amber-500/20 text-xs font-serif italic text-amber-200 leading-relaxed">
                  "{selectedManuscript.keyPassagesExcerpt}"
                </div>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  {selectedManuscript.biblicalSignificance}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 pb-4">
                {selectedManuscript.linkedWorkspaceManuscriptId && handleOpenWorkspace && (
                  <button
                    onClick={() => handleOpenWorkspace(selectedManuscript.linkedWorkspaceManuscriptId!)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Open in Manuscript Workspace</span>
                  </button>
                )}

                {handleOpenLibrary && (
                  <button
                    onClick={handleOpenLibrary}
                    className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-stone-700"
                    title="Explore Grand Library 3D"
                  >
                    <Landmark className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Grand Library</span>
                  </button>
                )}

                {onOpenExhibition && (
                  <button
                    onClick={onOpenExhibition}
                    className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border border-amber-500/30"
                    title="Truth Map Exhibition"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Exhibition</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Status & Key Notice */}
      <footer className="px-4 py-2 bg-stone-950 border-t border-stone-800 text-[11px] text-stone-400 flex flex-wrap items-center justify-between gap-3 shrink-0 z-10 font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{MANUSCRIPT_MAP_ITEMS.length} Sacred Discovery Sites Active</span>
          </span>
          <span className="hidden sm:inline text-stone-600">•</span>
          <span className="hidden sm:inline text-stone-400">
            All Glory To YAWH (יהוה) — Preserving His Eternal Word
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowKeyInfoModal(true)}
            className="text-stone-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Key className="w-3 h-3 text-amber-400" />
            <span>Google Maps Platform Config</span>
          </button>
        </div>
      </footer>

      {/* Key & Configuration Information Modal */}
      {showKeyInfoModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-amber-500/40 rounded-2xl max-w-lg w-full p-5 text-stone-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-amber-100">
                    Google Maps Platform Integration
                  </h3>
                  <p className="text-xs text-amber-400/80 font-mono">
                    Manuscript Cartography &amp; Geocoding
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowKeyInfoModal(false)}
                className="p-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 text-xs space-y-2.5 text-stone-300">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Zero-Cost Prototyping with Maps Demo Key:</span>
              </div>
              <p className="text-stone-300">
                You can generate a free prototyping key in 30 seconds with no billing account required:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-stone-400">
                <li>
                  Open{' '}
                  <a
                    href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-300 underline font-semibold inline-flex items-center gap-1"
                  >
                    Google Maps Demo Key Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>Sign in with your Google Account and accept the demo terms</li>
                <li>Copy the generated key and paste it below or save it as <code className="text-amber-300">VITE_GOOGLE_MAPS_API_KEY</code></li>
              </ol>

              <div className="pt-2">
                <label className="text-[11px] font-mono text-stone-400 block mb-1">
                  Enter or Test Google Maps API Key:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={userCustomKey}
                    onChange={(e) => {
                      setUserCustomKey(e.target.value);
                      setMapsAuthError(false);
                    }}
                    placeholder={rawEnvKey ? 'Using key from .env' : 'Paste API Key (AIzaSy...)'}
                    className="flex-1 px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-stone-100 focus:outline-none focus:border-amber-400 font-mono"
                  />
                  {userCustomKey && (
                    <button
                      onClick={() => {
                        setUserCustomKey('');
                        setMapsAuthError(false);
                      }}
                      className="px-2 py-2 text-stone-400 hover:text-white"
                      title="Clear"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {mapsAuthError && (
                <div className="p-2 rounded-lg bg-red-950/40 border border-red-500/40 text-red-300 text-[11px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>The entered key failed Google Maps authentication. The Interactive GIS Cartography engine remains active.</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                onClick={() => {
                  setMapEngineMode('cartography');
                  setShowKeyInfoModal(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold cursor-pointer"
              >
                Use Built-in GIS Cartography
              </button>
              <button
                onClick={() => {
                  setMapsAuthError(false);
                  if (activeApiKey && activeApiKey.length > 15) {
                    setMapEngineMode('google-maps');
                  }
                  setShowKeyInfoModal(false);
                }}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold cursor-pointer"
              >
                Apply Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
