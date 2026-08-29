import React, { useState, useEffect } from 'react';
import { Monitor, Cpu, Sparkles, X, Minimize2, Maximize2, RefreshCw } from 'lucide-react';

interface CanvasResolutionDiagnosticProps {
  canvasElementSelector?: string;
  defaultOpen?: boolean;
}

interface CanvasMetrics {
  displayWidth: number;
  displayHeight: number;
  bufferWidth: number;
  bufferHeight: number;
  dpr: number;
  aspectRatio: string;
  renderScaleFactor: string;
  isRetina: boolean;
  webglRenderer?: string;
}

export const CanvasResolutionDiagnostic: React.FC<CanvasResolutionDiagnosticProps> = ({
  canvasElementSelector = 'canvas',
  defaultOpen = false
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [metrics, setMetrics] = useState<CanvasMetrics>({
    displayWidth: 0,
    displayHeight: 0,
    bufferWidth: 0,
    bufferHeight: 0,
    dpr: 1,
    aspectRatio: '1:1',
    renderScaleFactor: '1.0x',
    isRetina: false
  });

  const updateMetrics = () => {
    // Find active canvas
    const canvas = document.querySelector<HTMLCanvasElement>(canvasElementSelector) || document.querySelector('canvas');
    const dpr = window.devicePixelRatio || 1;

    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const displayWidth = Math.round(rect.width);
      const displayHeight = Math.round(rect.height);
      const bufferWidth = canvas.width;
      const bufferHeight = canvas.height;

      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const divisor = gcd(displayWidth, displayHeight) || 1;
      const arW = Math.round(displayWidth / divisor);
      const arH = Math.round(displayHeight / divisor);
      const simplifiedAR = (displayWidth / (displayHeight || 1)).toFixed(2);

      const actualScaleX = displayWidth > 0 ? (bufferWidth / displayWidth).toFixed(2) : '1.0';

      let webglRenderer = undefined;
      try {
        const offscreen = document.createElement('canvas');
        const gl = offscreen.getContext('webgl') || offscreen.getContext('webgl2');
        if (gl) {
          const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
          if (debugInfo) {
            webglRenderer = (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          }
        }
      } catch {}

      setMetrics({
        displayWidth,
        displayHeight,
        bufferWidth,
        bufferHeight,
        dpr: Number(dpr.toFixed(2)),
        aspectRatio: `${arW}:${arH} (${simplifiedAR})`,
        renderScaleFactor: `${actualScaleX}x (Target DPR: ${dpr.toFixed(2)}x)`,
        isRetina: dpr > 1,
        webglRenderer
      });
    } else {
      setMetrics((prev) => ({
        ...prev,
        displayWidth: window.innerWidth,
        displayHeight: window.innerHeight,
        bufferWidth: Math.round(window.innerWidth * dpr),
        bufferHeight: Math.round(window.innerHeight * dpr),
        dpr: Number(dpr.toFixed(2)),
        aspectRatio: `${(window.innerWidth / window.innerHeight).toFixed(2)}:1`,
        renderScaleFactor: `${dpr.toFixed(2)}x (Window Fallback)`,
        isRetina: dpr > 1
      }));
    }
  };

  useEffect(() => {
    updateMetrics();

    const handleResize = () => updateMetrics();
    window.addEventListener('resize', handleResize);

    const interval = setInterval(updateMetrics, 1000);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(interval);
    };
  }, [canvasElementSelector]);

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          setIsOpen(true);
          updateMetrics();
        }}
        id="toggle-canvas-diagnostic-btn"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/80 hover:bg-stone-900 border border-amber-500/40 text-amber-300 text-[11px] font-mono shadow-xl backdrop-blur-md transition-all hover:scale-105 cursor-pointer select-none group"
        title="Toggle High-DPI Canvas Resolution Diagnostic Overlay"
      >
        <Monitor className="w-3.5 h-3.5 text-amber-400 group-hover:animate-pulse" />
        <span className="font-semibold">DPR: {metrics.dpr}x</span>
        <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-200 border border-amber-500/30">
          {metrics.displayWidth}×{metrics.displayHeight}
        </span>
      </button>
    );
  }

  return (
    <div
      id="canvas-resolution-diagnostic-overlay"
      className="fixed bottom-4 right-4 z-50 w-80 sm:w-88 bg-stone-950/95 border border-amber-500/40 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.9)] backdrop-blur-xl text-slate-100 text-xs font-mono overflow-hidden transition-all animate-in slide-in-from-bottom-2 duration-150 select-none"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-stone-900/90 border-b border-amber-500/25">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-amber-400" />
          <span className="font-serif font-bold text-amber-200 text-xs tracking-wide">
            Canvas Resolution Inspector
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={updateMetrics}
            className="p-1 text-stone-400 hover:text-amber-300 rounded hover:bg-white/5 transition-colors cursor-pointer"
            title="Refresh Canvas Diagnostics"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 text-stone-400 hover:text-amber-300 rounded hover:bg-white/5 transition-colors cursor-pointer"
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 text-stone-400 hover:text-rose-300 rounded hover:bg-white/5 transition-colors cursor-pointer"
            title="Close Overlay"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Body Content */}
      {!isMinimized && (
        <div className="p-3.5 space-y-3">
          {/* Main Resolution Comparison Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Display CSS Size */}
            <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] text-stone-400 uppercase font-semibold">CSS Display Size</span>
              <span className="text-sm font-bold text-amber-300 mt-1">
                {metrics.displayWidth} × {metrics.displayHeight}
                <span className="text-[9px] text-stone-500 block font-normal">pixels (CSS)</span>
              </span>
            </div>

            {/* Internal Buffer Size */}
            <div className="p-2.5 rounded-xl bg-black/60 border border-amber-500/30 flex flex-col justify-between">
              <span className="text-[10px] text-amber-400 uppercase font-semibold flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Buffer Resolution
              </span>
              <span className="text-sm font-bold text-yellow-200 mt-1">
                {metrics.bufferWidth} × {metrics.bufferHeight}
                <span className="text-[9px] text-amber-300/70 block font-normal">physical px</span>
              </span>
            </div>
          </div>

          {/* Detailed Diagnostics Table */}
          <div className="space-y-1.5 p-2 rounded-xl bg-stone-900/60 border border-white/5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-stone-400">Device Pixel Ratio (DPR):</span>
              <span className="font-bold text-emerald-400 flex items-center gap-1">
                {metrics.dpr}x
                {metrics.isRetina && (
                  <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                    Retina / Hi-DPI
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-stone-400">Scaling Multiplier:</span>
              <span className="text-amber-200 font-bold">{metrics.renderScaleFactor}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-stone-400">Aspect Ratio:</span>
              <span className="text-slate-200">{metrics.aspectRatio}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-stone-400">Layout Optimization:</span>
              <span className="text-emerald-400 font-semibold">100vw / 100vh Flexbox</span>
            </div>

            {metrics.webglRenderer && (
              <div className="pt-1.5 border-t border-white/5 text-[10px] text-stone-400 truncate" title={metrics.webglRenderer}>
                <span className="text-stone-500 block">GPU Renderer:</span>
                <span className="text-amber-300/90 truncate block">{metrics.webglRenderer}</span>
              </div>
            )}
          </div>

          {/* Status Note */}
          <div className="text-[10px] text-stone-400 italic flex items-center justify-between pt-1 border-t border-white/10">
            <span>Syncs dynamically on resize</span>
            <span className="text-amber-400 font-mono font-semibold">High-Res Active</span>
          </div>
        </div>
      )}
    </div>
  );
};
