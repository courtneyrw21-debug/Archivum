import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Terminal,
  Activity,
  Radio,
  Wifi,
  Play,
  Pause,
  ArrowDownCircle,
  Clock,
  Zap,
  RefreshCw,
  Copy,
  Check,
  Send,
  Sliders,
  Maximize2
} from 'lucide-react';
import {
  getWatcherSatelliteTelemetry,
  WATCHER_SATELLITE_REGISTRY,
  WatcherSatelliteTracking,
  playNasaTelemetryPing
} from '../utils/nasaCelestialTelemetry';

export interface TelemetryLogEntry {
  id: string;
  timestamp: string;
  frameNum: number;
  subsystem: 'DSN' | 'AOCS' | 'PWR' | 'PAYLOAD' | 'ORBIT' | 'STATUS' | 'CMD' | 'HEX' | 'ENOCH';
  level: 'INFO' | 'SUCCESS' | 'WARN' | 'DATA';
  message: string;
  hexDump?: string;
  latencyMs: number;
}

interface WatcherTelemetryStreamConsoleProps {
  watcherId: string;
  compact?: boolean;
  soundEnabled?: boolean;
  className?: string;
  onOpenFullDashboard?: () => void;
}

export const WatcherTelemetryStreamConsole: React.FC<WatcherTelemetryStreamConsoleProps> = ({
  watcherId,
  compact = false,
  soundEnabled = true,
  className = '',
  onOpenFullDashboard
}) => {
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [filterSubsystem, setFilterSubsystem] = useState<string>('ALL');
  const [streamSpeedMs, setStreamSpeedMs] = useState<number>(650);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [pingPending, setPingPending] = useState<boolean>(false);
  const [lastPingRtt, setLastPingRtt] = useState<number | null>(null);
  const [uplinkCount, setUplinkCount] = useState<number>(14);
  const [downlinkFrames, setDownlinkFrames] = useState<number>(8420);
  const [statusState, setStatusState] = useState<'SYNC_LOCKED' | 'TRACKING_NOMINAL' | 'CALIBRATING' | 'EPH_UPDATING'>('SYNC_LOCKED');

  const logContainerRef = useRef<HTMLDivElement | null>(null);
  const frameCounterRef = useRef<number>(8420);

  // Retrieve current active satellite spec and real-time telemetry
  const currentTelemetry: WatcherSatelliteTracking = useMemo(() => {
    return getWatcherSatelliteTelemetry(watcherId);
  }, [watcherId]);

  // Precise calculated simulated signal latency based on distance from Earth
  const latencyMetrics = useMemo(() => {
    const distKm = currentTelemetry.distanceFromEarthKm || 580;
    // One-Way Light Time (OWLT) in ms (Speed of light = 299,792.458 km/s)
    const owltMs = (distKm / 299792.458) * 1000;
    // Ground network & DSN DSP base jitter (12ms - 24ms)
    const dsnJitterMs = 16.5;
    const roundTripTimeMs = owltMs * 2 + dsnJitterMs;

    let latencyFormatted = '';
    let owltFormatted = '';

    if (owltMs < 10) {
      owltFormatted = `${owltMs.toFixed(2)} ms (OWLT)`;
      latencyFormatted = `${roundTripTimeMs.toFixed(1)} ms`;
    } else if (owltMs < 1000) {
      owltFormatted = `${owltMs.toFixed(1)} ms (OWLT)`;
      latencyFormatted = `${roundTripTimeMs.toFixed(1)} ms`;
    } else {
      const owltSec = (owltMs / 1000).toFixed(3);
      const rttSec = (roundTripTimeMs / 1000).toFixed(3);
      owltFormatted = `${owltSec} s (OWLT)`;
      latencyFormatted = `${rttSec} s (RTT)`;
    }

    return {
      owltMs,
      roundTripTimeMs,
      owltFormatted,
      latencyFormatted,
      dsnJitterMs
    };
  }, [currentTelemetry]);

  // Generate realistic telemetry frame messages
  const generateTelemetryPacket = (): TelemetryLogEntry => {
    frameCounterRef.current += 1;
    setDownlinkFrames(frameCounterRef.current);
    const frame = frameCounterRef.current;
    const now = new Date();
    const timeStr = `${now.toISOString().substring(11, 19)}.${Math.floor(now.getMilliseconds() / 100)}`;
    const jitter = (Math.random() * 4 - 2).toFixed(1);
    const currentLat = parseFloat((latencyMetrics.roundTripTimeMs + parseFloat(jitter)).toFixed(1));

    const packetTypes: Array<{
      subsystem: TelemetryLogEntry['subsystem'];
      level: TelemetryLogEntry['level'];
      msg: string;
      hex?: string;
    }> = [
      {
        subsystem: 'DSN',
        level: 'SUCCESS',
        msg: `CARRIER_LOCK • ${currentTelemetry.dsnStationLock.split(' ')[0]} @ ${currentTelemetry.carrierFreqGhz} GHz | SNR: ${(currentTelemetry.snrDb + Math.random() * 0.4).toFixed(1)} dB (Doppler: ${currentTelemetry.dopplerShiftHz > 0 ? '+' : ''}${currentTelemetry.dopplerShiftHz} Hz)`,
        hex: `0x7E 0x${frame.toString(16).padStart(4, '0')} 0x${Math.floor(currentTelemetry.snrDb * 10).toString(16)} 0x01 0xFF`
      },
      {
        subsystem: 'ORBIT',
        level: 'DATA',
        msg: `EPHEMERIS_STREAM • RA: ${currentTelemetry.raHoursFormatted} (${currentTelemetry.raDeg}°) | Dec: ${currentTelemetry.decDegFormatted} (${currentTelemetry.decDeg}°) | Alt: ${currentTelemetry.topocentricAlt > 0 ? '+' : ''}${currentTelemetry.topocentricAlt}° Az: ${currentTelemetry.topocentricAz}°`,
        hex: `0xAA 0x${Math.floor(currentTelemetry.raDeg).toString(16)} 0x${Math.floor(Math.abs(currentTelemetry.decDeg)).toString(16)} 0x88`
      },
      {
        subsystem: 'ORBIT',
        level: 'INFO',
        msg: `KINEMATICS • v=${currentTelemetry.velocityKmS} km/s | Alt=${currentTelemetry.altitudeKm.toLocaleString()} km | SlantRange=${currentTelemetry.slantRangeKm.toLocaleString()} km | SubSat: ${currentTelemetry.subSatLat}°N, ${currentTelemetry.subSatLon}°E`,
      },
      {
        subsystem: 'AOCS',
        level: 'DATA',
        msg: `ATTITUDE_QUAT • q=[${(0.7071 + Math.random() * 0.001).toFixed(4)}, ${(0.0021 + Math.random() * 0.0005).toFixed(4)}, ${(0.0015 + Math.random() * 0.0005).toFixed(4)}, ${(0.7070 - Math.random() * 0.001).toFixed(4)}] • Nadir Error: ${(0.012 + Math.random() * 0.008).toFixed(3)}°`,
        hex: `0x51 0x07 0x02 0x70 0x9A`
      },
      {
        subsystem: 'PWR',
        level: 'INFO',
        msg: `EPS_POWER_BUS • Solar Arrays: ${(34.2 + Math.random() * 0.8).toFixed(2)} V @ ${(12.4 + Math.random() * 0.3).toFixed(2)} A (Bus 28.0V Regulated) • Battery SOC: ${(98.4 - (frame % 5) * 0.1).toFixed(1)}%`,
      },
      {
        subsystem: 'PAYLOAD',
        level: 'SUCCESS',
        msg: `SENSOR_READOUT • ${currentTelemetry.payloadInstruments[0] || 'Celestial Radiometer'} :: Spectral Flux = ${(842.1 + (Math.sin(frame) * 14)).toFixed(2)} W/m² • Cal: NOMINAL`,
        hex: `0xDE 0xAD 0xBE 0xEF 0x${Math.floor(Math.random() * 255).toString(16).padStart(2, '0')}`
      },
      {
        subsystem: 'ENOCH',
        level: 'INFO',
        msg: `ENOCHIAN_HARMONIC • Portal Sector [${currentTelemetry.watcherLeader.split(' ')[0]}] • Celestial Origin Alignment: ${currentTelemetry.celestialOriginDistance}`,
      },
      {
        subsystem: 'STATUS',
        level: 'SUCCESS',
        msg: `HEARTBEAT_OK • Sequence #${frame} • Latency RTT: ${currentLat} ms • Frame Check Sequence: CRC32_PASS (0x${Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase()})`
      },
      {
        subsystem: 'HEX',
        level: 'DATA',
        msg: `RAW_FRAME_BUFFER • [512 Bytes Downlinked CCSDS Packet]`,
        hex: `CCSDS 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')} 0x${Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0')}`
      }
    ];

    // Pick a realistic rotating or random packet
    const chosen = packetTypes[Math.floor(Math.random() * packetTypes.length)];

    return {
      id: `pkt-${frame}-${Date.now()}`,
      timestamp: timeStr,
      frameNum: frame,
      subsystem: chosen.subsystem,
      level: chosen.level,
      message: chosen.msg,
      hexDump: chosen.hex,
      latencyMs: currentLat
    };
  };

  // Initialize seed log entries
  useEffect(() => {
    const seedLogs: TelemetryLogEntry[] = [];
    const baseTime = Date.now() - 6000;
    for (let i = 0; i < 8; i++) {
      const fNum = 8412 + i;
      const t = new Date(baseTime + i * 800);
      seedLogs.push({
        id: `seed-${fNum}`,
        timestamp: `${t.toISOString().substring(11, 19)}.${Math.floor(t.getMilliseconds() / 100)}`,
        frameNum: fNum,
        subsystem: i === 0 ? 'STATUS' : i % 2 === 0 ? 'DSN' : 'ORBIT',
        level: i === 0 ? 'SUCCESS' : 'INFO',
        message: i === 0
          ? `DSN_TELEMETRY_LINK_ESTABLISHED • Locking on NORAD #${currentTelemetry.noradId} (${currentTelemetry.satelliteName})`
          : `DOWNLINK_STREAM • Telemetry Sync Locked @ ${currentTelemetry.dsnStationLock.split(' ')[0]}`,
        latencyMs: parseFloat(latencyMetrics.roundTripTimeMs.toFixed(1))
      });
    }
    setLogs(seedLogs);
    frameCounterRef.current = 8420;
  }, [watcherId, currentTelemetry, latencyMetrics.roundTripTimeMs]);

  // Telemetry streaming interval
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      const newPacket = generateTelemetryPacket();
      setLogs((prev) => {
        const next = [...prev, newPacket];
        if (next.length > 120) {
          return next.slice(next.length - 120); // Retain last 120 packets
        }
        return next;
      });

      // Periodic status update cycle
      if (frameCounterRef.current % 12 === 0) {
        setStatusState('EPH_UPDATING');
        setTimeout(() => setStatusState('TRACKING_NOMINAL'), 1200);
      }
    }, streamSpeedMs);

    return () => clearInterval(interval);
  }, [isStreaming, streamSpeedMs, currentTelemetry, latencyMetrics]);

  // Handle auto-scroll to bottom
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  // User manual scroll detection
  const handleScroll = () => {
    if (!logContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = logContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 35;
    if (isAtBottom !== autoScroll) {
      setAutoScroll(isAtBottom);
    }
  };

  // Send interactive uplink interrogation ping command
  const handleSendPing = () => {
    if (pingPending) return;
    setPingPending(true);
    setUplinkCount((c) => c + 1);

    if (soundEnabled) {
      playNasaTelemetryPing(1760, 60);
    }

    const txTime = new Date();
    const txTimeStr = `${txTime.toISOString().substring(11, 19)}.${Math.floor(txTime.getMilliseconds() / 100)}`;
    const cmdId = `CMD_PING_${Date.now().toString(16).toUpperCase()}`;

    // Add Uplink Command packet to log immediately
    const uplinkPacket: TelemetryLogEntry = {
      id: `tx-${Date.now()}`,
      timestamp: txTimeStr,
      frameNum: frameCounterRef.current,
      subsystem: 'CMD',
      level: 'WARN',
      message: `[UPLINK_TX] >> INTERROGATE_CARRIER (CmdID: ${cmdId}) • Transmitted to ${currentTelemetry.satelliteName} via ${currentTelemetry.dsnStationLock.split(' ')[0]}`,
      latencyMs: 0
    };

    setLogs((prev) => [...prev, uplinkPacket]);

    // Simulate round-trip delay before acknowledgment arrives
    const simulatedDelayMs = Math.min(3000, Math.max(300, latencyMetrics.roundTripTimeMs));

    setTimeout(() => {
      const rxTime = new Date();
      const rxTimeStr = `${rxTime.toISOString().substring(11, 19)}.${Math.floor(rxTime.getMilliseconds() / 100)}`;
      const measuredRtt = parseFloat(latencyMetrics.roundTripTimeMs.toFixed(1));
      setLastPingRtt(measuredRtt);
      setPingPending(false);

      if (soundEnabled) {
        playNasaTelemetryPing(2200, 80);
      }

      const ackPacket: TelemetryLogEntry = {
        id: `ack-${Date.now()}`,
        timestamp: rxTimeStr,
        frameNum: frameCounterRef.current + 1,
        subsystem: 'CMD',
        level: 'SUCCESS',
        message: `[DOWNLINK_ACK] << ECHO_REPLY_OK (CmdID: ${cmdId}) • RTT: ${measuredRtt} ms | Subsystem Health: 100% | AGC: -84.2 dBm | Ephemeris Valid`,
        latencyMs: measuredRtt
      };

      setLogs((prev) => [...prev, ackPacket]);
    }, simulatedDelayMs);
  };

  const handleCopyLogs = () => {
    const formatted = logs
      .map((l) => `[${l.timestamp}] [${l.subsystem.padEnd(7, ' ')}] [${l.level.padEnd(7, ' ')}] ${l.message}${l.hexDump ? ` | Hex: ${l.hexDump}` : ''}`)
      .join('\n');

    navigator.clipboard.writeText(formatted).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const filteredLogs = useMemo(() => {
    if (filterSubsystem === 'ALL') return logs;
    return logs.filter((l) => l.subsystem === filterSubsystem);
  }, [logs, filterSubsystem]);

  // Color mapping for subsystems
  const getSubsystemBadgeColor = (subsystem: TelemetryLogEntry['subsystem']) => {
    switch (subsystem) {
      case 'DSN':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40';
      case 'ORBIT':
        return 'bg-amber-500/20 text-amber-300 border-amber-400/40';
      case 'AOCS':
        return 'bg-purple-500/20 text-purple-300 border-purple-400/40';
      case 'PWR':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
      case 'PAYLOAD':
        return 'bg-rose-500/20 text-rose-300 border-rose-400/40';
      case 'CMD':
        return 'bg-yellow-500/25 text-yellow-200 border-yellow-400/50';
      case 'ENOCH':
        return 'bg-indigo-500/25 text-indigo-200 border-indigo-400/40';
      case 'HEX':
        return 'bg-slate-700/50 text-slate-300 border-slate-600';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-400/40';
    }
  };

  const getLevelColor = (level: TelemetryLogEntry['level']) => {
    switch (level) {
      case 'SUCCESS':
        return 'text-emerald-300';
      case 'WARN':
        return 'text-amber-300';
      case 'DATA':
        return 'text-cyan-300';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div
      id={`telemetry-stream-console-${watcherId}`}
      className={`flex flex-col bg-slate-950/95 border border-cyan-500/40 rounded-2xl overflow-hidden font-mono shadow-[0_0_30px_rgba(56,189,248,0.15)] ${className}`}
    >
      {/* ================= CONSOLE TOP STATUS BAR ================= */}
      <div className="p-3 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-cyan-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Left: Satellite info & status */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="absolute w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-white leading-none">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentTelemetry.satelliteName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                NORAD #{currentTelemetry.noradId}
              </span>
            </div>
            <p className="text-[9px] text-slate-400 mt-0.5 flex items-center gap-1">
              <Radio className="w-2.5 h-2.5 text-amber-400" />
              <span>{currentTelemetry.dsnStationLock}</span>
            </p>
          </div>
        </div>

        {/* Right: Simulated Signal Latency and Status Update Pills */}
        <div className="flex items-center gap-2">
          {/* Signal Latency Indicator */}
          <div className="px-2.5 py-1 rounded-xl bg-black/60 border border-amber-500/40 flex items-center gap-2 text-[10px]">
            <div className="flex items-center gap-1 text-amber-300">
              <Wifi className="w-3 h-3 text-amber-400 animate-pulse" />
              <span className="text-[9px] text-slate-400 uppercase">Latency:</span>
              <strong className="font-bold text-amber-200">{latencyMetrics.latencyFormatted}</strong>
            </div>
            <span className="text-slate-600">•</span>
            <span className="text-[9px] text-cyan-300">{latencyMetrics.owltFormatted}</span>
          </div>

          {/* Status Update Tag */}
          <div className="px-2 py-1 rounded-xl bg-cyan-950/60 border border-cyan-400/40 text-[9px] font-bold text-cyan-200 flex items-center gap-1">
            <Activity className="w-2.5 h-2.5 text-cyan-400 animate-spin" />
            <span>{statusState}</span>
          </div>

          {onOpenFullDashboard && (
            <button
              onClick={onOpenFullDashboard}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan-400 text-xs transition-colors cursor-pointer"
              title="Expand Full Radar Dashboard"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ================= REAL-TIME METRICS & LATENCY JITTER RIBBON ================= */}
      <div className="px-3 py-1.5 bg-black/70 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-slate-300">
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
          <span className="text-slate-400">Carrier SNR:</span>
          <span className="text-emerald-400 font-bold">{currentTelemetry.snrDb} dB</span>
        </div>
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
          <span className="text-slate-400">Doppler Shift:</span>
          <span className="text-rose-400 font-bold">
            {currentTelemetry.dopplerShiftHz > 0 ? '+' : ''}{currentTelemetry.dopplerShiftHz} Hz
          </span>
        </div>
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
          <span className="text-slate-400">Downlink Packets:</span>
          <span className="text-cyan-300 font-bold">#{downlinkFrames}</span>
        </div>
        <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/80 border border-white/5">
          <span className="text-slate-400">Uplink Commands:</span>
          <span className="text-amber-300 font-bold">{uplinkCount} sent</span>
        </div>
      </div>

      {/* ================= CONTROLS & FILTER TOOLBAR ================= */}
      <div className="px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
        {/* Subsystem Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[9px] text-slate-400 font-bold uppercase mr-1 flex items-center gap-1">
            <Sliders className="w-2.5 h-2.5 text-cyan-400" />
            Filter:
          </span>
          {['ALL', 'DSN', 'ORBIT', 'AOCS', 'PWR', 'PAYLOAD', 'CMD', 'HEX'].map((sub) => (
            <button
              key={sub}
              onClick={() => setFilterSubsystem(sub)}
              className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition-all cursor-pointer border ${
                filterSubsystem === sub
                  ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400/60 shadow-[0_0_8px_rgba(56,189,248,0.3)]'
                  : 'bg-black/40 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Stream Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Send Interrogation Ping Uplink */}
          <button
            onClick={handleSendPing}
            disabled={pingPending}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer border ${
              pingPending
                ? 'bg-amber-950/70 text-amber-300 border-amber-500/50 animate-pulse'
                : 'bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-slate-950 border-amber-400/80 shadow-[0_0_10px_rgba(245,158,11,0.25)]'
            }`}
            title="Transmit interrogation pulse and measure real-time signal RTT"
          >
            <Send className={`w-2.5 h-2.5 ${pingPending ? 'animate-spin' : ''}`} />
            <span>{pingPending ? 'Uplinking...' : 'Ping Probe'}</span>
          </button>

          {/* Pause / Resume Button */}
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
              isStreaming
                ? 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-500/30'
                : 'bg-amber-950 text-amber-300 border-amber-500/50'
            }`}
            title={isStreaming ? 'Pause Telemetry Stream' : 'Resume Telemetry Stream'}
          >
            {isStreaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 text-emerald-400" />}
          </button>

          {/* Auto-scroll toggle */}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`px-2 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
              autoScroll
                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(56,189,248,0.2)]'
                : 'bg-slate-900 text-slate-400 border-slate-700'
            }`}
            title={autoScroll ? 'Auto-scroll is Active' : 'Auto-scroll is Paused'}
          >
            <ArrowDownCircle className={`w-3 h-3 ${autoScroll ? 'text-cyan-400 animate-bounce' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">{autoScroll ? 'Auto-Scroll' : 'Manual'}</span>
          </button>

          {/* Speed Selector */}
          <select
            value={streamSpeedMs}
            onChange={(e) => setStreamSpeedMs(Number(e.target.value))}
            className="bg-black/60 border border-slate-700 rounded-lg px-1.5 py-0.5 text-[10px] text-cyan-300 focus:outline-hidden"
            title="Stream Rate"
          >
            <option value={1000}>1.0 Hz</option>
            <option value={650}>1.5 Hz</option>
            <option value={350}>3.0 Hz</option>
          </select>

          {/* Copy Logs */}
          <button
            onClick={handleCopyLogs}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan-400 text-xs transition-colors cursor-pointer"
            title="Copy Console Logs to Clipboard"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>

          {/* Clear Logs */}
          <button
            onClick={handleClearLogs}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 text-xs transition-colors cursor-pointer"
            title="Clear Log Buffer"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* ================= SCROLLING LIVE TELEMETRY LOG BUFFER ================= */}
      <div
        ref={logContainerRef}
        onScroll={handleScroll}
        className={`overflow-y-auto p-3 space-y-1.5 bg-black/90 text-left font-mono select-text transition-all ${
          compact ? 'max-h-56 min-h-[140px]' : 'max-h-80 min-h-[220px]'
        }`}
        style={{ scrollBehavior: autoScroll ? 'smooth' : 'auto' }}
      >
        {filteredLogs.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs">
            <Terminal className="w-6 h-6 mx-auto mb-2 opacity-40 text-cyan-400 animate-pulse" />
            <p>Waiting for incoming CCSDS telemetry frames...</p>
          </div>
        ) : (
          filteredLogs.map((entry) => (
            <div
              key={entry.id}
              className={`p-1.5 rounded-lg text-[11px] leading-relaxed flex flex-col gap-0.5 border transition-all ${
                entry.subsystem === 'CMD'
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                  : entry.subsystem === 'HEX'
                  ? 'bg-slate-900/40 border-slate-800 text-slate-400'
                  : 'bg-slate-950/60 border-slate-900/80 hover:border-cyan-500/30 text-slate-200'
              }`}
            >
              {/* Log Line Header */}
              <div className="flex items-center justify-between text-[9px] text-slate-400 border-b border-white/5 pb-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 flex items-center gap-0.5">
                    <Clock className="w-2.5 h-2.5" />
                    {entry.timestamp}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400">Frame #{entry.frameNum}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-bold border ${getSubsystemBadgeColor(
                      entry.subsystem
                    )}`}
                  >
                    {entry.subsystem}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">
                    RTT: <strong className="text-amber-300 font-mono">{entry.latencyMs}ms</strong>
                  </span>
                  <span className={`font-bold ${getLevelColor(entry.level)}`}>[{entry.level}]</span>
                </div>
              </div>

              {/* Message Payload */}
              <div className="text-[11px] break-words pt-0.5">
                <span className={entry.subsystem === 'CMD' ? 'text-amber-300 font-bold' : 'text-slate-200'}>
                  {entry.message}
                </span>
                {entry.hexDump && (
                  <div className="mt-1 p-1 rounded bg-black/60 border border-slate-800 text-[9px] text-cyan-400 font-mono tracking-wider break-all">
                    HEX: {entry.hexDump}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ================= CONSOLE BOTTOM STATUS FOOTER ================= */}
      <div className="px-3 py-1.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-emerald-400">
            <Zap className="w-3 h-3" />
            <span>BIT_RATE: 128.0 kbps</span>
          </span>
          <span className="text-slate-600">•</span>
          <span>BER: &lt;1.0e-9</span>
          <span className="text-slate-600">•</span>
          <span className="text-amber-300">
            Loss: 0.00%
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastPingRtt && (
            <span className="text-amber-300 font-bold">
              Last Ping RTT: {lastPingRtt} ms
            </span>
          )}
          <span className="text-cyan-400">
            {isStreaming ? '● STREAMING LIVE' : '❚❚ STREAM PAUSED'}
          </span>
        </div>
      </div>
    </div>
  );
};
