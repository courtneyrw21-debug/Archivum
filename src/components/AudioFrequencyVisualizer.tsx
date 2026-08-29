import React, { useEffect, useRef, useState } from 'react';
import { Activity, Waves, Disc, Sparkles, Volume2, Mic } from 'lucide-react';

export type VisualizerStyle = 'frequency-bars' | 'waveform' | 'sacred-orb';

interface AudioFrequencyVisualizerProps {
  stream?: MediaStream | null;
  audioElement?: HTMLAudioElement | null;
  isRecording: boolean;
  isPlaying?: boolean;
  colorScheme?: 'gold' | 'amber' | 'emerald';
  height?: number;
  showStats?: boolean;
  parentReadingMode?: boolean;
}

export const AudioFrequencyVisualizer: React.FC<AudioFrequencyVisualizerProps> = ({
  stream,
  audioElement,
  isRecording,
  isPlaying = false,
  colorScheme = 'gold',
  height = 130,
  showStats = true,
  parentReadingMode = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null>(null);

  const [visualStyle, setVisualStyle] = useState<VisualizerStyle>('frequency-bars');
  const [decibels, setDecibels] = useState<number>(-60);
  const [dominantFreq, setDominantFreq] = useState<number>(0);
  const [vocalMood, setVocalMood] = useState<string>('Calm & Warm');

  // Peak holds for frequency bars
  const peakHoldRef = useRef<number[]>([]);

  useEffect(() => {
    let active = true;

    const setupAudioContext = async () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        // Clean up previous context if any
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          try {
            await audioContextRef.current.close();
          } catch {
            // Ignore close error
          }
        }

        const ctx = new AudioCtx();
        audioContextRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.82;
        analyserRef.current = analyser;

        if (stream && isRecording) {
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
          sourceNodeRef.current = source;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
        }
      } catch (err) {
        console.warn('Audio visualization context setup warning:', err);
      }
    };

    if (stream && isRecording) {
      setupAudioContext();
    } else {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // Ignore
        }
        sourceNodeRef.current = null;
      }
    }

    return () => {
      active = false;
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // Ignore
        }
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          audioContextRef.current.close();
        } catch {
          // Ignore
        }
      }
    };
  }, [stream, isRecording]);

  // Main rendering loop for HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let simPhase = 0;

    const render = () => {
      const width = canvas.width;
      const heightPx = canvas.height;
      ctx.clearRect(0, 0, width, heightPx);

      const analyser = analyserRef.current;
      const hasRealStream = isRecording && analyser && stream;

      let freqData: Uint8Array = new Uint8Array(64);
      let timeData: Uint8Array = new Uint8Array(128);

      if (hasRealStream && analyser) {
        const bufferLength = analyser.frequencyBinCount;
        const rawFreq = new Uint8Array(bufferLength);
        const rawTime = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(rawFreq);
        analyser.getByteTimeDomainData(rawTime);
        freqData = rawFreq.slice(0, 48);
        timeData = rawTime;

        // Calculate RMS / Decibels & Dominant Frequency
        let sum = 0;
        let maxVal = 0;
        let maxIndex = 0;
        for (let i = 0; i < freqData.length; i++) {
          const val = freqData[i];
          sum += val * val;
          if (val > maxVal) {
            maxVal = val;
            maxIndex = i;
          }
        }
        const rms = Math.sqrt(sum / freqData.length);
        const approxDb = rms > 0 ? Math.round(20 * Math.log10(rms / 255) * 1.5) : -60;
        setDecibels(Math.max(-60, Math.min(0, approxDb)));

        if (audioContextRef.current) {
          const nyquist = audioContextRef.current.sampleRate / 2;
          const peakHz = Math.round((maxIndex / (analyser.frequencyBinCount || 1)) * nyquist);
          setDominantFreq(peakHz);

          // Infer parent reading tone
          if (rms < 15) {
            setVocalMood('Gentle Whispering');
          } else if (peakHz < 220) {
            setVocalMood('Deep & Soothing Storyteller');
          } else if (peakHz < 400) {
            setVocalMood('Warm & Melodic Bedtime Voice');
          } else {
            setVocalMood('Bright & Expressive Reading');
          }
        }
      } else {
        // Simulated gentle breathing rhythm when idle or playing
        simPhase += 0.05;
        const barsCount = 36;
        const fakeFreq = new Uint8Array(barsCount);
        const fakeTime = new Uint8Array(64);

        for (let i = 0; i < barsCount; i++) {
          if (isPlaying) {
            const val = Math.abs(Math.sin(simPhase + i * 0.3) * Math.cos(simPhase * 0.7 + i * 0.1)) * 170 + 30;
            fakeFreq[i] = Math.min(255, val);
          } else {
            // Gentle ambient idle wave
            const val = Math.sin(simPhase + i * 0.2) * 12 + 18;
            fakeFreq[i] = Math.max(4, val);
          }
        }

        for (let i = 0; i < 64; i++) {
          if (isPlaying) {
            fakeTime[i] = 128 + Math.sin(simPhase * 2 + i * 0.2) * 35;
          } else {
            fakeTime[i] = 128 + Math.sin(simPhase + i * 0.1) * 8;
          }
        }
        freqData = fakeFreq;
        timeData = fakeTime;
        if (!isRecording) {
          setDecibels(isPlaying ? -18 : -55);
          setDominantFreq(isPlaying ? 230 : 0);
          setVocalMood(isPlaying ? 'Playback Narration Active' : 'Microphone Ready — Speak Softly');
        }
      }

      // Initialize peak holds array
      if (peakHoldRef.current.length !== freqData.length) {
        peakHoldRef.current = new Array(freqData.length).fill(0);
      }

      // -------------------------------------------------------------
      // VISUAL STYLE 1: FREQUENCY SPECTRUM BARS (Vatican Gold Bars)
      // -------------------------------------------------------------
      if (visualStyle === 'frequency-bars') {
        const barCount = freqData.length;
        const totalGap = 3;
        const barWidth = Math.max(2, (width - (barCount - 1) * totalGap) / barCount);

        for (let i = 0; i < barCount; i++) {
          const value = freqData[i] / 255;
          const barHeight = Math.max(4, value * (heightPx - 16));
          const x = i * (barWidth + totalGap);
          const y = heightPx - barHeight - 4;

          // Update peak holds with smooth decay
          if (barHeight > peakHoldRef.current[i]) {
            peakHoldRef.current[i] = barHeight;
          } else {
            peakHoldRef.current[i] = Math.max(0, peakHoldRef.current[i] - 0.8);
          }

          // Gradient color depending on intensity
          const gradient = ctx.createLinearGradient(0, heightPx, 0, y);
          if (isRecording) {
            gradient.addColorStop(0, '#b45309'); // rich amber
            gradient.addColorStop(0.6, '#f59e0b'); // glowing gold
            gradient.addColorStop(1, '#ef4444'); // warm coral tip
          } else if (isPlaying) {
            gradient.addColorStop(0, '#047857');
            gradient.addColorStop(0.7, '#10b981');
            gradient.addColorStop(1, '#6ee7b7');
          } else {
            gradient.addColorStop(0, '#d97706');
            gradient.addColorStop(1, '#fcd34d');
          }

          // Rounded bar
          ctx.fillStyle = gradient;
          ctx.beginPath();
          const r = Math.min(3, barWidth / 2);
          ctx.roundRect(x, y, barWidth, barHeight, [r, r, 0, 0]);
          ctx.fill();

          // Peak dot
          const peakY = heightPx - peakHoldRef.current[i] - 6;
          if (peakY < y - 1 && isRecording) {
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(x + barWidth / 2, peakY, Math.min(2, barWidth / 2), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // -------------------------------------------------------------
      // VISUAL STYLE 2: OSCILLOSCOPE WAVEFORM (Smooth Intonation Wave)
      // -------------------------------------------------------------
      else if (visualStyle === 'waveform') {
        // Background gridlines
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, heightPx / 2);
        ctx.lineTo(width, heightPx / 2);
        ctx.stroke();

        ctx.lineWidth = 2.5;
        const waveGradient = ctx.createLinearGradient(0, 0, width, 0);
        waveGradient.addColorStop(0, '#d97706');
        waveGradient.addColorStop(0.5, '#dc2626');
        waveGradient.addColorStop(1, '#f59e0b');
        ctx.strokeStyle = waveGradient;

        ctx.beginPath();
        const sliceWidth = width / (timeData.length - 1);
        for (let i = 0; i < timeData.length; i++) {
          const v = timeData[i] / 128.0;
          const y = (v * heightPx) / 2;
          const x = i * sliceWidth;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Glow shadow
        ctx.shadowColor = 'rgba(245, 158, 11, 0.4)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // -------------------------------------------------------------
      // VISUAL STYLE 3: SACRED VOICE ORB (Resonance Geometry)
      // -------------------------------------------------------------
      else if (visualStyle === 'sacred-orb') {
        const centerX = width / 2;
        const centerY = heightPx / 2;
        const baseRadius = Math.min(width, heightPx) * 0.28;

        // Draw concentric aura rings
        const avgAmp = freqData.reduce((acc, v) => acc + v, 0) / (freqData.length || 1) / 255;
        const auraRadius = baseRadius + avgAmp * 24;

        const auraGrad = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.5, centerX, centerY, auraRadius);
        auraGrad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
        auraGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.15)');
        auraGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Radial frequency spokes
        const numSpokes = 32;
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        for (let i = 0; i < numSpokes; i++) {
          const angle = (i / numSpokes) * Math.PI * 2 + simPhase * 0.5;
          const val = (freqData[i % freqData.length] / 255) * 22;
          const r1 = baseRadius;
          const r2 = baseRadius + Math.max(4, val);

          const x1 = centerX + Math.cos(angle) * r1;
          const y1 = centerY + Math.sin(angle) * r1;
          const x2 = centerX + Math.cos(angle) * r2;
          const y2 = centerY + Math.sin(angle) * r2;

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Inner glowing core
        ctx.fillStyle = isRecording ? '#dc2626' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(centerX, centerY, Math.max(6, baseRadius * 0.4 + avgAmp * 10), 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [isRecording, isPlaying, visualStyle, stream]);

  return (
    <div
      id="live-audio-frequency-visualizer"
      className="p-3 bg-stone-900 rounded-xl border border-stone-800 text-stone-100 shadow-inner flex flex-col gap-2 relative overflow-hidden"
    >
      {/* Top Bar: Visualizer Mode Selector & Live Status */}
      <div className="flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-stone-800/90 border border-stone-700 text-[10px] font-mono text-amber-400 font-semibold shadow-2xs">
            {isRecording ? (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="text-rose-300 font-bold">LIVE MIC INPUT</span>
              </>
            ) : isPlaying ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-300 font-bold">PLAYBACK SPECTRUM</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/60" />
                <span>SPECTRUM STANDBY</span>
              </>
            )}
          </div>

          {parentReadingMode && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-serif text-amber-200/90 bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-800/50">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Parent Bedtime Reading Mode</span>
            </span>
          )}
        </div>

        {/* Visualizer Mode Buttons */}
        <div className="flex items-center bg-stone-800/90 rounded-lg p-0.5 border border-stone-700">
          <button
            type="button"
            onClick={() => setVisualStyle('frequency-bars')}
            className={`p-1 rounded text-xs transition-all cursor-pointer ${
              visualStyle === 'frequency-bars'
                ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Frequency Spectrum Bars"
          >
            <Activity className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisualStyle('waveform')}
            className={`p-1 rounded text-xs transition-all cursor-pointer ${
              visualStyle === 'waveform'
                ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Oscilloscope Waveform"
          >
            <Waves className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisualStyle('sacred-orb')}
            className={`p-1 rounded text-xs transition-all cursor-pointer ${
              visualStyle === 'sacred-orb'
                ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40'
                : 'text-stone-400 hover:text-stone-200'
            }`}
            title="Sacred Voice Orb"
          >
            <Disc className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Real-time Canvas */}
      <div className="relative w-full rounded-lg overflow-hidden bg-black/40 border border-stone-800/80">
        <canvas
          ref={canvasRef}
          width={440}
          height={height}
          className="w-full h-[110px] block"
        />

        {/* Overlay guideline for Parents reading to children */}
        {isRecording && (
          <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] font-mono text-amber-300/80 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded border border-amber-500/20">
            <span>Voice Tone: {vocalMood}</span>
            <span>{dominantFreq > 0 ? `${dominantFreq} Hz` : 'Detecting Pitch...'}</span>
          </div>
        )}
      </div>

      {/* Stats and Bedtime Audio Guidance Footer */}
      {showStats && (
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-stone-400 pt-1 border-t border-stone-800">
          <div className="flex items-center gap-2">
            <span>Level: <strong className={decibels > -12 ? 'text-rose-400' : 'text-amber-300'}>{decibels} dB</strong></span>
            <span className="text-stone-600">|</span>
            <span className="truncate max-w-[170px] sm:max-w-[240px]">
              {isRecording ? '🎙️ Reading aloud to your child' : '💡 Tip: Speak softly into mic for peaceful bedtime playback'}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-stone-300 font-sans font-medium text-[10px]">WebAudio HD</span>
          </div>
        </div>
      )}
    </div>
  );
};
