import React, { useState, useRef } from 'react';
import {
  Compass,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Copy,
  Download,
  Check,
  ExternalLink,
  BookOpen,
  Landmark,
  Sparkles,
  Flame,
  Info,
  Layers,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Eye
} from 'lucide-react';
import { STANDALONE_ASHWORTH_ROTUNDA_HTML_CODE } from '../data/standalone3DLibraryHtml';

interface RotundaVictorianLibraryProps {
  onNavigateView: (view: 'vatican-archive' | 'enoch-exhibition' | 'castle-vr' | 'codex-ar' | 'codex-museum' | 'enochian-archive' | 'manuscript-map' | 'workspace') => void;
}

export const RotundaVictorianLibrary: React.FC<RotundaVictorianLibraryProps> = ({ onNavigateView }) => {
  const [hasCopied, setHasCopied] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(STANDALONE_ASHWORTH_ROTUNDA_HTML_CODE);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = STANDALONE_ASHWORTH_ROTUNDA_HTML_CODE;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
    }
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([STANDALONE_ASHWORTH_ROTUNDA_HTML_CODE], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ashworth-rotunda-library.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      id="rotunda-victorian-library-stage"
      className="relative w-full h-full min-h-[calc(100vh-4rem)] flex flex-col bg-[#0c0a08] text-[#e8dcc8] overflow-hidden select-none"
    >
      {/* Top Bar Header */}
      <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3 bg-[#1a1410]/95 border-b border-[#3a3028] shadow-lg z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2c2118] border border-[#c4a46a]/60 flex items-center justify-center text-[#c4a46a] shadow-[0_0_15px_rgba(196,164,106,0.2)]">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#c4a46a] font-bold">
                EST. 1894 • ROTUNDA &amp; 4-ROOM SANCTUARY
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#c4a46a]/20 border border-[#c4a46a]/40 text-[#fef08a]">
                Live 3D Three.js
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-serif font-bold text-[#e8dcc8] leading-tight">
              Ashworth Memorial Library &amp; Grand Rotunda
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 mt-2 sm:mt-0 flex-wrap">
          <button
            onClick={() => onNavigateView('vatican-archive')}
            id="rotunda-switch-vatican-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2c2118] hover:bg-[#3a3028] text-xs text-[#cbbfa8] hover:text-[#fef08a] border border-[#c4a46a]/40 transition-all cursor-pointer"
            title="Switch to Vatican Secretum 3D World"
          >
            <Compass className="w-3.5 h-3.5 text-[#c4a46a]" />
            <span>Vatican Secretum</span>
          </button>

          <a
            href="/ashworth-rotunda-library.html"
            target="_blank"
            rel="noopener noreferrer"
            id="rotunda-open-tab-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2c2118] hover:bg-[#3a3028] text-xs text-[#cbbfa8] hover:text-[#fef08a] border border-[#c4a46a]/40 transition-all cursor-pointer"
            title="Open Standalone Rotunda in Fullscreen Window"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#c4a46a]" />
            <span>Open in Tab</span>
          </a>

          <button
            onClick={handleCopyCode}
            id="rotunda-copy-code-btn"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              hasCopied
                ? 'bg-emerald-800 text-white border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-[#c4a46a]/20 hover:bg-[#c4a46a]/30 text-[#fef08a] border-[#c4a46a]/60'
            }`}
          >
            {hasCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{hasCopied ? 'Copied!' : 'Copy Code'}</span>
          </button>

          <button
            onClick={handleDownloadHtml}
            id="rotunda-download-html-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2c2118] hover:bg-[#3a3028] text-xs text-[#cbbfa8] hover:text-[#fef08a] border border-[#c4a46a]/40 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#c4a46a]" />
            <span>Download .html</span>
          </button>

          <button
            onClick={toggleFullscreen}
            id="rotunda-fullscreen-btn"
            className="p-1.5 rounded-xl bg-[#2c2118] hover:bg-[#3a3028] text-[#c4a46a] border border-[#c4a46a]/40 transition-all cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Frame */}
      <div className="relative flex-1 w-full h-[calc(100vh-8.5rem)] bg-black">
        <iframe
          src="/ashworth-rotunda-library.html"
          title="Ashworth Memorial Rotunda Library 3D"
          className="w-full h-full border-0 block"
          allow="accelerometer; autoplay; camera; gyroscope; vr; xr-spatial-tracking"
        />

        {/* Overlay Navigation Badge & Instructions */}
        <div className="absolute bottom-4 left-4 pointer-events-none hidden sm:flex flex-col gap-1.5 bg-[#16110e]/85 p-3 rounded-xl border border-[#3a3028] backdrop-blur-md text-xs shadow-2xl max-w-sm">
          <div className="flex items-center gap-2 text-[#c4a46a] font-bold">
            <span>🏛️</span>
            <span>Ashworth Rotunda Navigation</span>
          </div>
          <div className="text-[11px] text-[#cbbfa8] space-y-0.5 leading-relaxed">
            <p>• <b>Click inside to lock cursor</b> and look around freely.</p>
            <p>• <b>WASD / Arrow Keys</b> to walk across the 4 chambers.</p>
            <p>• <b>Shift</b> to hurry / sprint • <b>Esc</b> to release pointer lock.</p>
            <p>• Explore the <b>Circulation Desk</b>, <b>Card Catalog</b>, <b>Hearth</b>, &amp; <b>Vitrines</b>.</p>
          </div>
        </div>

        {/* Quick Chamber Info Overlay */}
        <div className="absolute top-4 right-4 pointer-events-none hidden md:flex items-center gap-2 bg-[#16110e]/85 px-3.5 py-2 rounded-xl border border-[#3a3028] backdrop-blur-md text-xs text-[#cbbfa8]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Marble Atrium • West Stacks • East Reading Hall • Special Collections</span>
        </div>
      </div>
    </div>
  );
};
