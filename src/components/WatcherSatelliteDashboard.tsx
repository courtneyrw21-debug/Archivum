import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Satellite,
  Radio,
  Activity,
  Compass,
  Zap,
  Globe,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  RotateCw,
  Sliders,
  Volume2,
  VolumeX,
  Code,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Info,
  Clock,
  Shield,
  Wifi,
  Terminal,
  Target
} from 'lucide-react';
import {
  WatcherSatelliteTracking,
  WATCHER_SATELLITE_REGISTRY,
  getWatcherSatelliteTracking,
  getAllWatcherSatellites,
  playNasaTelemetryPing
} from '../utils/nasaCelestialTelemetry';
import { WatcherTelemetryStreamConsole } from './WatcherTelemetryStreamConsole';

export interface WatcherSatelliteDashboardProps {
  initialWatcherId?: string;
  onSelectWatcher?: (watcherId: string) => void;
  onWarpToNode?: (targetId: string) => void;
  isCompact?: boolean;
  onClose?: () => void;
  className?: string;
}

export const WatcherSatelliteDashboard: React.FC<WatcherSatelliteDashboardProps> = ({
  initialWatcherId = 'watcher-star-hermon',
  onSelectWatcher,
  onWarpToNode,
  isCompact = false,
  onClose,
  className = ''
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialWatcherId);
  const [hoveredSatId, setHoveredSatId] = useState<string | null>(null);
  const [hoverCoords, setHoverCoords] = useState<{
    x: number;
    y: number;
    canvasX: number;
    canvasY: number;
    clientX: number;
    clientY: number;
    sat: WatcherSatelliteTracking;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'radar' | 'stream' | 'ephemeris' | 'api' | 'tle'>('radar');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [filterOrbit, setFilterOrbit] = useState<string>('ALL');
  const [hasCopiedApi, setHasCopiedApi] = useState<boolean>(false);
  const [hasCopiedTle, setHasCopiedTle] = useState<boolean>(false);
  const [telemetryTick, setTelemetryTick] = useState<number>(0);
  const [radarAngle, setRadarAngle] = useState<number>(0);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastHoveredIdRef = useRef<string | null>(null);

  // Sync initialWatcherId if prop updates
  useEffect(() => {
    if (initialWatcherId) {
      setSelectedId(initialWatcherId);
    }
  }, [initialWatcherId]);

  // Real-time animation clock for telemetry and radar sweep (runs at 30fps)
  useEffect(() => {
    let animationFrameId: number;
    let lastTickTime = Date.now();

    const renderLoop = () => {
      const now = Date.now();
      // Rotate radar sweep beam at ~30 deg per second
      setRadarAngle(prev => (prev + 1.2) % 360);

      // Trigger telemetry coordinate refresh every 1 second
      if (now - lastTickTime > 1000) {
        setTelemetryTick(prev => prev + 1);
        lastTickTime = now;
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Compute live telemetry for currently selected Watcher
  const currentTelemetry: WatcherSatelliteTracking = useMemo(() => {
    return getWatcherSatelliteTracking(selectedId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, telemetryTick]);

  // Compute live telemetry for all Watchers to plot on Radar scope
  const allSatellites: WatcherSatelliteTracking[] = useMemo(() => {
    return getAllWatcherSatellites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [telemetryTick]);

  // Filtered satellite list
  const filteredSatellites = useMemo(() => {
    if (filterOrbit === 'ALL') return allSatellites;
    return allSatellites.filter(s => s.orbitType.toUpperCase().includes(filterOrbit));
  }, [allSatellites, filterOrbit]);

  const handleSelectWatcherInternal = (id: string) => {
    setSelectedId(id);
    if (soundEnabled) {
      playNasaTelemetryPing(1040, 100);
    }
    if (onSelectWatcher) {
      onSelectWatcher(id);
    }
  };

  // Draw Celestial Polar Radar Sky-Dome
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(centerX, centerY) - 24;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // 1. Background glow
    const bgGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius + 20);
    bgGrad.addColorStop(0, 'rgba(8, 28, 44, 0.95)');
    bgGrad.addColorStop(0.7, 'rgba(4, 15, 26, 0.95)');
    bgGrad.addColorStop(1, 'rgba(2, 6, 12, 0.98)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Polar Range Rings (Horizon 0°, 30°, 60°, Zenith 90°)
    const rings = [
      { r: maxRadius, label: '0° Horizon' },
      { r: maxRadius * (2 / 3), label: '30° Alt' },
      { r: maxRadius * (1 / 3), label: '60° Alt' },
      { r: 8, label: '90° Zenith' }
    ];

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    rings.forEach(ring => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, ring.r, 0, Math.PI * 2);
      ctx.stroke();

      if (ring.r > 20) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.font = '9px monospace';
        ctx.fillText(ring.label, centerX + ring.r - 28, centerY - 4);
      }
    });

    ctx.setLineDash([]); // Reset dash

    // 3. Azimuth Crosshairs (N-S, E-W, NE-SW, NW-SE)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;

    // Cardinal Lines
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - maxRadius);
    ctx.lineTo(centerX, centerY + maxRadius);
    ctx.moveTo(centerX - maxRadius, centerY);
    ctx.lineTo(centerX + maxRadius, centerY);
    ctx.stroke();

    // Diagonal Lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    const diag = maxRadius * 0.7071;
    ctx.beginPath();
    ctx.moveTo(centerX - diag, centerY - diag);
    ctx.lineTo(centerX + diag, centerY + diag);
    ctx.moveTo(centerX - diag, centerY + diag);
    ctx.lineTo(centerX + diag, centerY - diag);
    ctx.stroke();

    // 4. Cardinal Labels
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText('N (000°)', centerX, centerY - maxRadius - 8);
    ctx.fillText('S (180°)', centerX, centerY + maxRadius + 18);
    ctx.fillText('E (090°)', centerX + maxRadius + 16, centerY + 4);
    ctx.fillText('W (270°)', centerX - maxRadius - 16, centerY + 4);

    // 5. Radar Sweep Beam (Rotating sector)
    const sweepRad = (radarAngle * Math.PI) / 180;
    const sweepGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxRadius);
    sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, maxRadius, sweepRad - 0.45, sweepRad);
    ctx.closePath();
    ctx.fillStyle = sweepGrad;
    ctx.fill();

    // Sweep leading line
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + Math.cos(sweepRad) * maxRadius, centerY + Math.sin(sweepRad) * maxRadius);
    ctx.stroke();
    ctx.restore();

    // 6. Plot All Watcher Satellites on Polar Sky-Dome
    allSatellites.forEach(sat => {
      // Polar conversion:
      // Altitude 90° -> r = 0 (Center), Altitude 0° -> r = maxRadius
      // Negative altitudes are below horizon (render faded near boundary)
      const altClamped = Math.max(-10, Math.min(90, sat.topocentricAlt));
      const radiusFromCenter = maxRadius * (1 - (Math.max(0, altClamped) / 90));
      
      // Azimuth 0° (North) = -PI/2 in canvas coordinates
      const azRad = ((sat.topocentricAz - 90) * Math.PI) / 180;
      const x = centerX + Math.cos(azRad) * radiusFromCenter;
      const y = centerY + Math.sin(azRad) * radiusFromCenter;

      const isSelected = sat.id === selectedId;
      const isHovered = sat.id === hoveredSatId;

      // Draw Orbit Direction Trail / Velocity Vector
      const trailLength = isSelected || isHovered ? 26 : 14;
      const velRad = azRad + Math.PI / 2; // Tangential orbital velocity vector
      ctx.strokeStyle = isSelected 
        ? 'rgba(244, 63, 94, 0.9)' 
        : isHovered 
        ? 'rgba(245, 158, 11, 0.9)' 
        : 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = isSelected || isHovered ? 2.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(velRad) * trailLength, y + Math.sin(velRad) * trailLength);
      ctx.stroke();

      if (isHovered && !isSelected) {
        // Holographic Hover Aura
        const hoverGlow = ctx.createRadialGradient(x, y, 2, x, y, 26);
        hoverGlow.addColorStop(0, 'rgba(245, 158, 11, 0.7)');
        hoverGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.25)');
        hoverGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = hoverGlow;
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, Math.PI * 2);
        ctx.fill();

        // Dashed Amber Scan Ring
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Blip Core
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Crosshairs
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 20, y);
        ctx.lineTo(x + 20, y);
        ctx.moveTo(x, y - 20);
        ctx.lineTo(x, y + 20);
        ctx.stroke();

        // On-canvas HUD quick label
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`✦ #${sat.noradId} ${sat.watcherLeader.split(' ')[0]}`, x + 18, y - 6);
        ctx.fillStyle = '#fbbf24';
        ctx.font = '9px monospace';
        ctx.fillText(`Dist: ${sat.distanceFromEarthKm.toLocaleString()} km`, x + 18, y + 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(`RA: ${sat.raHoursFormatted} • Dec: ${sat.decDegFormatted}`, x + 18, y + 17);
      } else if (isSelected) {
        // Glowing Target Reticle
        const selGlow = ctx.createRadialGradient(x, y, 2, x, y, 28);
        selGlow.addColorStop(0, 'rgba(244, 63, 94, 0.8)');
        selGlow.addColorStop(0.6, 'rgba(244, 63, 94, 0.2)');
        selGlow.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = selGlow;
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();

        // Pulsing crosshairs
        ctx.beginPath();
        ctx.moveTo(x - 22, y);
        ctx.lineTo(x + 22, y);
        ctx.moveTo(x, y - 22);
        ctx.lineTo(x, y + 22);
        ctx.stroke();

        // Target Label
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`✦ #${sat.noradId} ${sat.watcherLeader.split(' ')[0]} [LOCKED]`, x + 18, y - 6);
        ctx.fillStyle = '#38bdf8';
        ctx.font = '9px monospace';
        ctx.fillText(`Alt ${sat.topocentricAlt}° • Az ${sat.topocentricAz}°`, x + 18, y + 6);
        ctx.fillText(`Dist: ${sat.distanceFromEarthKm.toLocaleString()} km (v=${sat.velocityKmS} km/s)`, x + 18, y + 17);
      } else {
        // Subtle Standard Blip
        ctx.fillStyle = sat.topocentricAlt > 0 ? '#38bdf8' : 'rgba(148, 163, 184, 0.5)';
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`#${sat.noradId}`, x, y - 7);
      }
    });

    // Observer Station Badge at Center
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [allSatellites, selectedId, hoveredSatId, radarAngle]);

  // Pointer interaction for canvas marker hover
  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(centerX, centerY) - 24;

    let foundSat: WatcherSatelliteTracking | null = null;
    let foundPos: { x: number; y: number } | null = null;
    let minDist = 28; // Hit detection radius in canvas coordinates

    for (const sat of allSatellites) {
      const altClamped = Math.max(-10, Math.min(90, sat.topocentricAlt));
      const radiusFromCenter = maxRadius * (1 - (Math.max(0, altClamped) / 90));
      const azRad = ((sat.topocentricAz - 90) * Math.PI) / 180;
      const satX = centerX + Math.cos(azRad) * radiusFromCenter;
      const satY = centerY + Math.sin(azRad) * radiusFromCenter;
      const dist = Math.hypot(satX - mouseX, satY - mouseY);

      if (dist < minDist) {
        minDist = dist;
        foundSat = sat;
        foundPos = { x: satX, y: satY };
      }
    }

    if (foundSat && foundPos) {
      if (lastHoveredIdRef.current !== foundSat.id) {
        lastHoveredIdRef.current = foundSat.id;
        setHoveredSatId(foundSat.id);
        if (soundEnabled) {
          playNasaTelemetryPing(1350, 40);
        }
      }
      setHoverCoords({
        x: foundPos.x,
        y: foundPos.y,
        canvasX: mouseX,
        canvasY: mouseY,
        clientX: e.clientX,
        clientY: e.clientY,
        sat: foundSat
      });
    } else {
      if (lastHoveredIdRef.current !== null) {
        lastHoveredIdRef.current = null;
        setHoveredSatId(null);
        setHoverCoords(null);
      }
    }
  };

  const handleCanvasPointerLeave = () => {
    lastHoveredIdRef.current = null;
    setHoveredSatId(null);
    setHoverCoords(null);
  };

  const handleCanvasClick = () => {
    if (hoverCoords?.sat) {
      handleSelectWatcherInternal(hoverCoords.sat.id);
    }
  };

  const handleCopyApiPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(currentTelemetry.simulatedApiResponse, null, 2)).then(() => {
      setHasCopiedApi(true);
      setTimeout(() => setHasCopiedApi(false), 3000);
    });
  };

  const handleCopyTleLines = () => {
    const tleText = `${currentTelemetry.satelliteName}\n${currentTelemetry.tleLine1}\n${currentTelemetry.tleLine2}`;
    navigator.clipboard.writeText(tleText).then(() => {
      setHasCopiedTle(true);
      setTimeout(() => setHasCopiedTle(false), 3000);
    });
  };

  return (
    <div
      id="watcher-satellite-tracking-command-center"
      className={`relative flex flex-col rounded-3xl bg-slate-950/95 border border-cyan-500/40 text-slate-100 backdrop-blur-2xl shadow-[0_0_50px_rgba(56,189,248,0.25)] overflow-hidden font-sans ${
        isFullScreen ? 'fixed inset-3 z-50 max-w-none max-h-none' : className
      }`}
    >
      {/* Background Holographic Scanlines & Accent Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/30 via-slate-950/80 to-black pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-amber-300 pointer-events-none" />

      {/* ================= HEADER BAR ================= */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 border-b border-cyan-500/20 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(56,189,248,0.3)]">
            <Satellite className="w-5 h-5 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <span>NASA Deep Space Satellite Tracker</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
                  REAL-TIME SIMULATION
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>THE WATCHERS • NORAD CELESTIAL SATELLITE NETWORK</span>
              <span className="hidden sm:inline text-slate-500">• 10 ACTIVE ORBITERS</span>
            </p>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl text-xs border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40 shadow-[0_0_10px_rgba(56,189,248,0.2)]'
                : 'bg-slate-900 text-slate-400 border-slate-700'
            }`}
            title={soundEnabled ? 'Mute Radar Audio' : 'Enable Radar Audio'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan-400/40 text-xs transition-colors cursor-pointer"
            title={isFullScreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close button if provided */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs transition-colors cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ================= SATELLITE QUICK-SELECTOR BAR ================= */}
      <div className="relative z-10 px-4 py-2.5 bg-slate-950/90 border-b border-cyan-500/20 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
        <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 uppercase font-bold shrink-0 pr-2 border-r border-slate-800">
          <Target className="w-3.5 h-3.5" />
          <span>Select Watcher:</span>
        </div>

        {WATCHER_SATELLITE_REGISTRY.map(sat => {
          const isCurrent = sat.id === selectedId;
          const isHovered = sat.id === hoveredSatId;
          return (
            <button
              key={sat.id}
              onClick={() => handleSelectWatcherInternal(sat.id)}
              onMouseEnter={() => {
                setHoveredSatId(sat.id);
                if (soundEnabled && lastHoveredIdRef.current !== sat.id) {
                  lastHoveredIdRef.current = sat.id;
                  playNasaTelemetryPing(1400, 35);
                }
              }}
              onMouseLeave={() => {
                setHoveredSatId(null);
                lastHoveredIdRef.current = null;
              }}
              className={`shrink-0 px-3 py-1.5 rounded-xl font-mono text-[11px] flex items-center gap-1.5 transition-all cursor-pointer border ${
                isCurrent
                  ? 'bg-gradient-to-r from-rose-900/60 via-amber-900/40 to-slate-900 border-amber-400/80 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.35)] scale-105'
                  : isHovered
                  ? 'bg-amber-950/50 text-amber-200 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'bg-slate-900/70 hover:bg-slate-800 text-slate-300 border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isCurrent ? 'bg-amber-400 animate-ping' : isHovered ? 'bg-amber-400' : 'bg-cyan-500'
                }`}
              />
              <span className="font-bold">#{sat.noradId}</span>
              <span>{sat.watcherLeader.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB CONTROLS ================= */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-1 border-b border-slate-800 bg-slate-900/40 text-xs">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('radar')}
            className={`px-3.5 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'radar'
                ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Radar Sky-Dome</span>
          </button>

          <button
            onClick={() => setActiveTab('stream')}
            className={`px-3.5 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'stream'
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Telemetry Stream</span>
          </button>

          <button
            onClick={() => setActiveTab('ephemeris')}
            className={`px-3.5 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'ephemeris'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Telemetry & Vectors</span>
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`px-3.5 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'api'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>NASA REST API</span>
          </button>

          <button
            onClick={() => setActiveTab('tle')}
            className={`px-3.5 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'tle'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-400/50 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>NORAD TLE Orbit</span>
          </button>
        </div>

        {/* Orbit Filter Badge */}
        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-slate-400">
          <span className="text-slate-500">Orbit:</span>
          <select
            value={filterOrbit}
            onChange={(e) => setFilterOrbit(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-cyan-300 text-xs focus:outline-hidden"
          >
            <option value="ALL">All Orbits (10)</option>
            <option value="LEO">LEO (Low Earth)</option>
            <option value="GEO">GEO (Geostationary)</option>
            <option value="HEO">HEO (Elliptical)</option>
            <option value="MEO">MEO (Medium)</option>
            <option value="DEEP">Deep Space</option>
          </select>
        </div>
      </div>

      {/* ================= MAIN CONTENT BODY ================= */}
      <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {/* ================= TAB 1: RADAR SKY-DOME SCOPE ================= */}
        {activeTab === 'radar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Column: Canvas Polar Radar Display */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center p-3 rounded-2xl bg-black/80 border border-cyan-500/30 shadow-inner relative overflow-hidden">
              <div className="w-full flex items-center justify-between px-2 pb-2 text-[10px] font-mono text-cyan-400 border-b border-cyan-500/20">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>POLAR HORIZON SKY-DOME • OBS: MOUNT HERMON ZENITH (33.4°N, 35.8°E)</span>
                </span>
                <span className="text-amber-300">SWEEP: {Math.round(radarAngle)}° AZ</span>
              </div>

              {/* Polar Canvas Stage */}
              <div className="relative my-2 w-full max-w-[420px] aspect-square flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={420}
                  height={420}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerLeave={handleCanvasPointerLeave}
                  onClick={handleCanvasClick}
                  className="w-full h-full rounded-full border border-cyan-500/30 shadow-[0_0_25px_rgba(56,189,248,0.2)] cursor-crosshair touch-none select-none"
                />

                {/* Floating Holographic Tooltip HUD for Hovered Marker */}
                {hoverCoords && hoverCoords.sat && (
                  <div
                    className="absolute z-30 pointer-events-none transition-all duration-75 max-w-[280px] w-full p-3 rounded-2xl bg-slate-950/95 border border-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.4)] backdrop-blur-xl text-left"
                    style={{
                      left: `${Math.max(10, Math.min(220, (hoverCoords.x / 420) * 100))}%`,
                      top: `${Math.max(10, Math.min(240, (hoverCoords.y / 420) * 100))}%`,
                      transform: hoverCoords.x > 210 ? 'translate(-105%, -50%)' : 'translate(10%, -50%)',
                    }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-amber-500/30 pb-1.5 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                        <span className="font-mono font-bold text-xs text-amber-200">
                          #{hoverCoords.sat.noradId} • {hoverCoords.sat.watcherLeader.split(' ')[0]}
                        </span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        {hoverCoords.sat.orbitType.split(' ')[0]}
                      </span>
                    </div>

                    {/* Satellite Name & Leader */}
                    <p className="text-[11px] font-serif font-bold text-white leading-tight mb-1">
                      {hoverCoords.sat.satelliteName}
                    </p>
                    <p className="text-[10px] text-rose-300 font-mono mb-2">
                      Leader: {hoverCoords.sat.watcherLeader}
                    </p>

                    {/* Celestial Coordinates */}
                    <div className="space-y-1 py-1.5 px-2 rounded-xl bg-slate-900/90 border border-cyan-500/30 font-mono text-[10px] mb-2">
                      <div className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider flex items-center justify-between">
                        <span>Celestial Coordinates:</span>
                        <span className="text-amber-300">Alt {hoverCoords.sat.topocentricAlt}°</span>
                      </div>
                      <div className="flex justify-between text-slate-200">
                        <span className="text-slate-400">Right Ascension:</span>
                        <span className="font-bold text-cyan-300">{hoverCoords.sat.raHoursFormatted} ({hoverCoords.sat.raDeg}°)</span>
                      </div>
                      <div className="flex justify-between text-slate-200">
                        <span className="text-slate-400">Declination:</span>
                        <span className="font-bold text-cyan-300">{hoverCoords.sat.decDegFormatted} ({hoverCoords.sat.decDeg}°)</span>
                      </div>
                      <div className="flex justify-between text-slate-200">
                        <span className="text-slate-400">Horizon Alt/Az:</span>
                        <span className="font-bold text-amber-300">
                          {hoverCoords.sat.topocentricAlt > 0 ? '+' : ''}{hoverCoords.sat.topocentricAlt}° Alt • {hoverCoords.sat.topocentricAz}° Az
                        </span>
                      </div>
                    </div>

                    {/* Distance From Earth */}
                    <div className="space-y-1 py-1.5 px-2 rounded-xl bg-slate-900/90 border border-amber-500/30 font-mono text-[10px] mb-2">
                      <div className="text-[9px] text-amber-400 font-bold uppercase tracking-wider flex items-center justify-between">
                        <span>Distance From Earth:</span>
                        <span className="text-emerald-400">{hoverCoords.sat.velocityKmS} km/s</span>
                      </div>
                      <div className="text-slate-200">
                        <span className="text-slate-400 block text-[9px]">Orbital Altitude:</span>
                        <span className="font-bold text-amber-200 leading-tight block">{hoverCoords.sat.distanceFromEarthFormatted}</span>
                      </div>
                      <div className="flex justify-between text-slate-200 pt-0.5 border-t border-slate-800">
                        <span className="text-slate-400">Slant Range:</span>
                        <span className="font-bold text-amber-300">{hoverCoords.sat.slantRangeFormatted}</span>
                      </div>
                      <div className="text-slate-300 pt-0.5 border-t border-slate-800">
                        <span className="text-slate-400 block text-[9px]">Celestial Origin Distance:</span>
                        <span className="font-bold text-cyan-300 text-[9px] leading-tight block">{hoverCoords.sat.celestialOriginDistance}</span>
                      </div>
                    </div>

                    {/* Quick Callout Footer */}
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 pt-1 border-t border-slate-800">
                      <span className="text-cyan-400 flex items-center gap-1">
                        <Compass className="w-2.5 h-2.5" />
                        {hoverCoords.sat.primaryConstellation.split('/')[0]}
                      </span>
                      <span className="text-amber-300 font-bold">Click to Lock Target</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Quick Legend */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-2 px-2 text-[9px] font-mono text-slate-400 border-t border-cyan-500/10">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-rose-400">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    <span>Target Lock</span>
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span>Hovered Marker</span>
                  </span>
                  <span className="flex items-center gap-1 text-cyan-400">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>Active Orbiter</span>
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    <span>Below Horizon</span>
                  </span>
                </div>
                <span className="text-amber-300 font-bold">DSN: {currentTelemetry.dsnStationLock.split(' ')[0]}</span>
              </div>
            </div>

            {/* Right Column: Live Targeted Ephemeris Grid */}
            <div className="lg:col-span-5 space-y-3">
              {/* Selected Target Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/40 shadow-md">
                <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 border-b border-cyan-500/20 pb-1.5 mb-2">
                  <span className="font-bold uppercase tracking-wider">Targeted Satellite Payload</span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                    NORAD #{currentTelemetry.noradId}
                  </span>
                </div>

                <h4 className="font-serif font-bold text-base text-amber-100">
                  {currentTelemetry.satelliteName}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Leader: <span className="font-semibold text-rose-300">{currentTelemetry.watcherLeader}</span>
                </p>
                <p className="text-[11px] text-cyan-300/80 font-mono mt-1">
                  Agency: {currentTelemetry.spaceAgency}
                </p>
              </div>

              {/* Distance from Earth & Celestial Origin Banner */}
              <div className="p-3 rounded-2xl bg-gradient-to-br from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/40 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-300 border-b border-amber-500/20 pb-1">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-amber-400" />
                    <span>Distance Metrics & Range To Earth:</span>
                  </span>
                  <span className="text-emerald-400">{currentTelemetry.orbitType.split(' ')[0]}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-black/40 border border-amber-500/20">
                    <span className="text-[9px] text-slate-400 block uppercase">Orbital Distance From Earth:</span>
                    <span className="font-bold text-amber-200 text-xs block leading-tight">{currentTelemetry.distanceFromEarthFormatted}</span>
                    <span className="text-[9px] text-slate-500 block">{currentTelemetry.distanceFromEarthKm.toLocaleString()} km altitude</span>
                  </div>

                  <div className="p-2 rounded-xl bg-black/40 border border-amber-500/20">
                    <span className="text-[9px] text-slate-400 block uppercase">Ground Station Slant Range:</span>
                    <span className="font-bold text-amber-300 text-xs block">{currentTelemetry.slantRangeFormatted}</span>
                    <span className="text-[9px] text-slate-500 block">Mt. Hermon Line-of-Sight</span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-cyan-500/20">
                  <span className="text-[9px] text-cyan-400 block uppercase font-bold">Deep Celestial Origin Distance & Alignment:</span>
                  <span className="font-bold text-cyan-200 text-xs block">{currentTelemetry.celestialOriginDistance}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Constellation Alignment: {currentTelemetry.primaryConstellation}</span>
                </div>
              </div>

              {/* Live Coordinates Quick Readout Cards */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                  <span className="text-[9px] text-slate-400 uppercase block">Right Ascension (RA α):</span>
                  <span className="text-sm font-bold text-cyan-300">{currentTelemetry.raHoursFormatted}</span>
                  <span className="text-[9px] text-slate-500 block">{currentTelemetry.raDeg}° Ecliptic</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30">
                  <span className="text-[9px] text-slate-400 uppercase block">Declination (Dec δ):</span>
                  <span className="text-sm font-bold text-cyan-300">{currentTelemetry.decDegFormatted}</span>
                  <span className="text-[9px] text-slate-500 block">{currentTelemetry.decDeg}° Polar</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/30">
                  <span className="text-[9px] text-slate-400 uppercase block">Topocentric Alt / Az:</span>
                  <span className="text-xs font-bold text-amber-300">
                    Alt {currentTelemetry.topocentricAlt}° • Az {currentTelemetry.topocentricAz}°
                  </span>
                  <span className="text-[9px] text-amber-400/80 block">
                    {currentTelemetry.topocentricAlt > 0 ? '✦ VISIBLE ABOVE HORIZON' : 'OCCULTED BY EARTH'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/30">
                  <span className="text-[9px] text-slate-400 uppercase block">Velocity / Altitude:</span>
                  <span className="text-xs font-bold text-amber-300">
                    {currentTelemetry.velocityKmS} km/s
                  </span>
                  <span className="text-[9px] text-slate-400 block">Alt {currentTelemetry.altitudeKm.toLocaleString()} km</span>
                </div>
              </div>

              {/* Sub-Satellite Ground Track */}
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between text-[10px] text-slate-400 pb-1 border-b border-slate-800">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Globe className="w-3 h-3" />
                    <span>Sub-Satellite Ground Track</span>
                  </span>
                  <span>Footprint: {currentTelemetry.groundTrackFootprintKm} km ⌀</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 text-[10px]">Sub-Lat:</span>{' '}
                    <span className="font-bold text-slate-200">
                      {currentTelemetry.subSatLat > 0 ? `${currentTelemetry.subSatLat}°N` : `${Math.abs(currentTelemetry.subSatLat)}°S`}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Sub-Lon:</span>{' '}
                    <span className="font-bold text-slate-200">
                      {currentTelemetry.subSatLon > 0 ? `${currentTelemetry.subSatLon}°E` : `${Math.abs(currentTelemetry.subSatLon)}°W`}
                    </span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800/60 flex items-center justify-between">
                  <span>Next Zenith Pass:</span>
                  <span className="text-cyan-300 font-bold">{currentTelemetry.nextOverpassUtc}</span>
                </div>
              </div>

              {/* Interactive Watcher Satellite Roster Directory with Hover Effects */}
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-[10px] text-slate-400 pb-1 border-b border-slate-800">
                  <span className="text-cyan-400 font-bold uppercase flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    <span>Watcher Network Markers ({filteredSatellites.length}):</span>
                  </span>
                  <span className="text-amber-300 text-[9px]">Hover rows to inspect coordinates</span>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {filteredSatellites.map(sat => {
                    const isCurrent = sat.id === selectedId;
                    const isHovered = sat.id === hoveredSatId;
                    return (
                      <div
                        key={sat.id}
                        onMouseEnter={() => {
                          setHoveredSatId(sat.id);
                          if (soundEnabled && lastHoveredIdRef.current !== sat.id) {
                            lastHoveredIdRef.current = sat.id;
                            playNasaTelemetryPing(1400, 30);
                          }
                        }}
                        onMouseLeave={() => {
                          setHoveredSatId(null);
                          lastHoveredIdRef.current = null;
                        }}
                        onClick={() => handleSelectWatcherInternal(sat.id)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isCurrent
                            ? 'bg-rose-950/40 border-rose-500/60 text-rose-200 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
                            : isHovered
                            ? 'bg-amber-950/40 border-amber-400/80 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                            : 'bg-black/40 border-slate-800 hover:border-cyan-500/40 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isCurrent
                                ? 'bg-rose-400 animate-ping'
                                : isHovered
                                ? 'bg-amber-400'
                                : sat.topocentricAlt > 0
                                ? 'bg-cyan-400'
                                : 'bg-slate-600'
                            }`}
                          />
                          <div className="truncate">
                            <span className="font-bold text-white text-[11px]">
                              #{sat.noradId} {sat.watcherLeader.split(' ')[0]}
                            </span>
                            <span className="text-[9px] text-slate-400 block truncate">
                              RA: {sat.raHoursFormatted} • Dec: {sat.decDegFormatted}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 font-mono">
                          <span className={`text-[10px] font-bold block ${isHovered ? 'text-amber-300' : 'text-slate-200'}`}>
                            {sat.distanceFromEarthKm.toLocaleString()} km
                          </span>
                          <span className="text-[9px] text-cyan-400 block">
                            Alt {sat.topocentricAlt > 0 ? '+' : ''}{sat.topocentricAlt}°
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* DSN Station Lock Bar */}
              <div className="p-3 rounded-2xl bg-cyan-950/50 border border-cyan-500/30 text-xs font-mono space-y-1">
                <div className="flex items-center justify-between text-[10px] text-cyan-300">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span className="font-bold uppercase">DSN 2-Way Coherent Tracking</span>
                  </span>
                  <span className="font-bold text-emerald-400">SNR: {currentTelemetry.snrDb} dB</span>
                </div>
                <p className="text-[11px] text-slate-300">{currentTelemetry.dsnStationLock}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-cyan-500/20">
                  <span>Carrier: {currentTelemetry.carrierFreqGhz} GHz</span>
                  <span className="text-rose-400 font-bold">Doppler: {currentTelemetry.dopplerShiftHz > 0 ? `+${currentTelemetry.dopplerShiftHz}` : currentTelemetry.dopplerShiftHz} Hz</span>
                  <span>Pwr: {currentTelemetry.signalStrengthDbm} dBm</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: LIVE STREAMING TELEMETRY CONSOLE ================= */}
        {activeTab === 'stream' && (
          <div className="space-y-4">
            <WatcherTelemetryStreamConsole
              watcherId={selectedId}
              compact={false}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* ================= TAB 2: DETAILED TELEMETRY & KEPLERIAN VECTORS ================= */}
        {activeTab === 'ephemeris' && (
          <div className="space-y-4">
            {/* Keplerian Vector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block mb-1">
                  Orbital Geometry (Keplerian)
                </span>
                <div className="space-y-1.5 font-mono text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Semi-Major Axis (a):</span>
                    <span className="font-bold text-slate-100">{currentTelemetry.semiMajorAxisKm.toLocaleString()} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Eccentricity (e):</span>
                    <span className="font-bold text-slate-100">{currentTelemetry.eccentricity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Inclination (i):</span>
                    <span className="font-bold text-slate-100">{currentTelemetry.inclinationDeg}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Orbital Period (T):</span>
                    <span className="font-bold text-amber-300">{currentTelemetry.orbitalPeriodMin} min</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block mb-1">
                  Kinematics & Radio Frequency
                </span>
                <div className="space-y-1.5 font-mono text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Orbital Velocity:</span>
                    <span className="font-bold text-emerald-300">{currentTelemetry.velocityKmS} km/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Altitude:</span>
                    <span className="font-bold text-slate-100">{currentTelemetry.altitudeKm} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Carrier Band:</span>
                    <span className="font-bold text-cyan-300">{currentTelemetry.carrierFreqGhz} GHz</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doppler Shift:</span>
                    <span className="font-bold text-rose-300">{currentTelemetry.dopplerShiftHz} Hz</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/30">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block mb-1">
                  Mission & Constellation
                </span>
                <div className="space-y-1.5 font-mono text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Intl Designator:</span>
                    <span className="font-bold text-slate-100">{currentTelemetry.internationalDesignator}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Orbit Regime:</span>
                    <span className="font-bold text-amber-300">{currentTelemetry.orbitType.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Constellation:</span>
                    <span className="font-bold text-slate-100 truncate max-w-[120px]">{currentTelemetry.primaryConstellation.split('/')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Bit Error Rate:</span>
                    <span className="font-bold text-emerald-400">{currentTelemetry.bitErrorRate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payload Sensor Suite */}
            <div className="p-4 rounded-2xl bg-black/60 border border-slate-800">
              <h5 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>On-Board Celestial Instruments & Sensor Payload Suite:</span>
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currentTelemetry.payloadInstruments.map((instrument, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-2.5 text-xs text-slate-300"
                  >
                    <span className="w-5 h-5 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono font-bold flex items-center justify-center text-[10px] shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{instrument}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: SIMULATED FAKE NASA REST API CONSOLE ================= */}
        {activeTab === 'api' && (
          <div className="space-y-3">
            {/* API Endpoint Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-emerald-500/40 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                  GET
                </span>
                <span className="text-emerald-200 font-semibold">{currentTelemetry.simulatedApiResponse.apiEndpoint}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">
                  Status: <strong className="text-emerald-400">200 OK</strong> ({currentTelemetry.simulatedApiResponse.responseTimeMs}ms)
                </span>
                <button
                  onClick={handleCopyApiPayload}
                  className="px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {hasCopiedApi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{hasCopiedApi ? 'Copied JSON!' : 'Copy JSON'}</span>
                </button>
              </div>
            </div>

            {/* JSON Code Viewer */}
            <div className="p-4 rounded-2xl bg-black border border-slate-800 font-mono text-xs text-emerald-300/90 max-h-96 overflow-y-auto leading-relaxed shadow-inner">
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(currentTelemetry.simulatedApiResponse, null, 2)}
              </pre>
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-2">
              <span>Cryptographic Header: {currentTelemetry.simulatedApiResponse.serverSignature}</span>
              <span className="text-emerald-400">RFC-3339 Compliant ISO Timestamp</span>
            </div>
          </div>
        )}

        {/* ================= TAB 4: NORAD TWO-LINE ELEMENT (TLE) ORBIT VIEW ================= */}
        {activeTab === 'tle' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-purple-500/40 text-xs font-mono">
              <div className="flex items-center gap-2 text-purple-300">
                <Code className="w-4 h-4 text-purple-400" />
                <span className="font-bold">NORAD SGP4 Orbital Propagator Format</span>
              </div>
              <button
                onClick={handleCopyTleLines}
                className="px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 border border-purple-500/40 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {hasCopiedTle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{hasCopiedTle ? 'Copied TLE!' : 'Copy TLE'}</span>
              </button>
            </div>

            {/* Raw TLE Box */}
            <div className="p-4 rounded-2xl bg-black border border-purple-500/30 font-mono text-xs leading-loose shadow-inner space-y-1 text-purple-200">
              <p className="text-amber-300 font-bold">{currentTelemetry.satelliteName}</p>
              <p className="text-cyan-300 tracking-wider overflow-x-auto">{currentTelemetry.tleLine1}</p>
              <p className="text-emerald-300 tracking-wider overflow-x-auto">{currentTelemetry.tleLine2}</p>
            </div>

            {/* TLE Field Breakdown Key */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-2">
              <span className="text-[10px] text-purple-400 uppercase font-bold block">
                TLE Field Dissection Key:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
                <div>
                  <span className="text-cyan-400 font-bold">Line 1:</span> Catalog #{currentTelemetry.noradId}, Intl Desig {currentTelemetry.internationalDesignator}, Epoch Days, First Derivative of Mean Motion.
                </div>
                <div>
                  <span className="text-emerald-400 font-bold">Line 2:</span> Inclination {currentTelemetry.inclinationDeg}°, Eccentricity {currentTelemetry.eccentricity}, Mean Motion {parseFloat((1440 / currentTelemetry.orbitalPeriodMin).toFixed(4))} rev/day.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= FOOTER / CONTROLS ================= */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 border-t border-cyan-500/20 bg-slate-900/80 text-xs font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span>Epoch UTC: {currentTelemetry.epochUtc || new Date().toISOString()}</span>
        </div>

        <div className="flex items-center gap-2">
          {onWarpToNode && (
            <button
              onClick={() => onWarpToNode(currentTelemetry.id)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 via-amber-600 to-amber-500 hover:from-cyan-500 hover:to-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(56,189,248,0.3)] cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Lock Celestial Warp</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
