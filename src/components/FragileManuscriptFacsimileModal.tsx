import React, { useState, useRef } from 'react';
import {
  X,
  Volume2,
  ZoomIn,
  Sparkles,
  Layers,
  Search,
  BookOpen,
  Eye,
  FileText,
  Activity,
  Shield,
  ChevronRight,
  Compass,
  Maximize2
} from 'lucide-react';
import {
  FRAGILE_MANUSCRIPT_FACSIMILES,
  ALPHABETICAL_SHELVES,
  FragileManuscriptFacsimile,
  AlphabeticalShelfSection
} from '../data/angelicSanctuaryData';

interface FragileManuscriptFacsimileModalProps {
  initialManuscriptId?: string;
  initialShelfId?: string;
  onClose: () => void;
  onSelectShelf?: (shelfId: string) => void;
  onPlayWhisper?: (text: string) => void;
}

export function FragileManuscriptFacsimileModal({
  initialManuscriptId,
  initialShelfId,
  onClose,
  onSelectShelf,
  onPlayWhisper
}: FragileManuscriptFacsimileModalProps) {
  const [selectedManuscript, setSelectedManuscript] = useState<FragileManuscriptFacsimile>(() => {
    if (initialManuscriptId) {
      const found = FRAGILE_MANUSCRIPT_FACSIMILES.find((m) => m.id === initialManuscriptId);
      if (found) return found;
    }
    return FRAGILE_MANUSCRIPT_FACSIMILES[0];
  });

  const [activeShelf, setActiveShelf] = useState<string>(initialShelfId || 'shelf-a-c');
  const [spectralMode, setSpectralMode] = useState<'natural' | 'uv' | 'ir' | 'hyperecho'>('natural');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoomActive, setZoomActive] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [activeTab, setActiveTab] = useState<'facsimile' | 'transcription' | 'spectral' | '40k-index'>('facsimile');

  const imgContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imgContainerRef.current) return;
    const rect = imgContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!imgContainerRef.current || e.touches.length === 0) return;
    const rect = imgContainerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const getSpectralFilterStyle = () => {
    switch (spectralMode) {
      case 'uv':
        return {
          filter: 'hue-rotate(240deg) saturate(2.4) contrast(1.35) brightness(1.15)',
          boxShadow: '0 0 35px rgba(168, 85, 247, 0.4)'
        };
      case 'ir':
        return {
          filter: 'grayscale(100%) contrast(2.2) brightness(0.9)',
          boxShadow: '0 0 35px rgba(244, 63, 94, 0.3)'
        };
      case 'hyperecho':
        return {
          filter: 'invert(15%) sepia(85%) saturate(300%) hue-rotate(10deg) contrast(1.6)',
          boxShadow: '0 0 45px rgba(251, 191, 36, 0.5)'
        };
      case 'natural':
      default:
        return {
          filter: 'contrast(1.05) saturate(1.05)',
          boxShadow: '0 0 25px rgba(0, 0, 0, 0.8)'
        };
    }
  };

  const currentShelfData = ALPHABETICAL_SHELVES.find((s) => s.id === activeShelf) || ALPHABETICAL_SHELVES[0];

  return (
    <div
      id="fragile-manuscript-facsimile-modal"
      className="fixed inset-0 z-[400] flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#0e0b07]/95 border border-amber-600/80 rounded-2xl sm:rounded-3xl w-full max-w-6xl h-[92vh] max-h-[920px] flex flex-col shadow-2xl overflow-hidden ring-1 ring-amber-500/30 text-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Bar */}
        <header className="px-4 sm:px-6 py-3.5 bg-[#17120c] border-b border-amber-800/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-950/80 border border-amber-600/70 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-serif font-bold text-amber-100 truncate">
                  {selectedManuscript.title}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-900/60 text-amber-300 border border-amber-700/60 shrink-0 hidden sm:inline-block">
                  {selectedManuscript.shelfmark}
                </span>
              </div>
              <p className="text-[11px] text-amber-400/80 font-light truncate">
                {selectedManuscript.repository} • {selectedManuscript.date} • {selectedManuscript.language}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Audio Whisper Button */}
            {onPlayWhisper && (
              <button
                onClick={() =>
                  onPlayWhisper(
                    `${selectedManuscript.title}. ${selectedManuscript.description}. ${selectedManuscript.translationLines.join(' ')}`
                  )
                }
                id="modal-play-angelic-whisper-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/90 hover:bg-amber-900 border border-amber-600/70 text-amber-200 text-xs font-serif transition-all cursor-pointer shadow-md"
                title="Hear Angelic Whisper Narration"
              >
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">Hear Angelic Whisper</span>
              </button>
            )}

            {/* Close Modal */}
            <button
              onClick={onClose}
              id="close-facsimile-modal-btn"
              className="p-2 rounded-xl bg-black/60 hover:bg-amber-950/80 border border-amber-800/60 text-stone-400 hover:text-amber-200 transition-all cursor-pointer"
              title="Close Archival Facsimile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Tab Navigation Controls */}
        <div className="px-4 sm:px-6 py-2 bg-[#120d09] border-b border-amber-900/40 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'facsimile', label: 'Fragile Photo Copy', icon: Eye },
              { id: 'spectral', label: 'Multispectral & Hyperecho', icon: Layers },
              { id: 'transcription', label: 'Original Script & Translation', icon: FileText },
              { id: '40k-index', label: '40,000 Alphabetical Catalog', icon: Compass }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  id={`tab-manuscript-${tab.id}-btn`}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-serif transition-all cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-amber-900/80 border-amber-400 text-amber-100 font-bold shadow-md shadow-amber-950/40'
                      : 'bg-black/40 hover:bg-amber-950/40 border-amber-900/40 text-stone-400 hover:text-amber-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-stone-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Fragility Class Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-300 text-[10px] font-mono">
            <Shield className="w-3 h-3 text-rose-400" />
            <span>{selectedManuscript.fragilityRating}</span>
          </div>
        </div>

        {/* Modal Main Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-gradient-to-b from-[#0e0b07] to-[#080705]">
          {/* LEFT 7 COLS: Facsimile Viewer / Visual Stage */}
          <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
            {activeTab === '40k-index' ? (
              /* 40,000 Alphabetical Catalog Explorer */
              <div className="flex-1 min-h-[380px] bg-black/60 rounded-2xl border border-amber-800/50 p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-amber-900/40">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-serif font-bold text-amber-200">
                      Archivum Apostolicum • 40,000 Alphabetical Shelf Stacks
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-amber-400/80">
                    40,000 Total Indexed MSS
                  </span>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 40,000 codices by title, prophet, shelfmark, or Greek/Hebrew root..."
                    className="w-full bg-amber-950/40 border border-amber-800/60 rounded-xl pl-9 pr-3 py-2 text-xs text-amber-100 placeholder-amber-400/50 focus:outline-hidden focus:border-amber-400"
                  />
                </div>

                {/* Shelves A-Z Selector Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALPHABETICAL_SHELVES.map((shelf) => (
                    <button
                      key={shelf.id}
                      onClick={() => {
                        setActiveShelf(shelf.id);
                        onSelectShelf?.(shelf.id);
                      }}
                      id={`shelf-select-${shelf.id}-btn`}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        activeShelf === shelf.id
                          ? 'bg-amber-900/80 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/30'
                          : 'bg-black/50 border-amber-900/40 text-stone-300 hover:text-amber-200 hover:bg-amber-950/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs font-bold text-amber-300">
                          {shelf.letterRange}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: shelf.color }}
                        ></span>
                      </div>
                      <div className="text-[11px] font-serif font-medium truncate">
                        {shelf.title}
                      </div>
                      <div className="text-[9px] text-amber-400/70 font-mono">
                        {shelf.manuscriptCount.toLocaleString()} MSS
                      </div>
                    </button>
                  ))}
                </div>

                {/* Shelf Details Card */}
                <div className="p-3 bg-amber-950/30 rounded-xl border border-amber-800/40 flex-1 overflow-y-auto">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-serif font-bold text-amber-200">
                      Shelf Section [ {currentShelfData.letterRange} ]: {currentShelfData.title}
                    </h4>
                    <span className="text-[10px] font-mono text-amber-400">
                      {currentShelfData.subtitle}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300 font-serif leading-relaxed mb-3">
                    {currentShelfData.summary}
                  </p>
                  <div className="text-[10px] font-mono text-amber-400/80 mb-1 font-semibold uppercase">
                    Featured Masterpiece Codices:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {currentShelfData.featuredCodices.map((codex, i) => (
                      <div
                        key={i}
                        className="p-1.5 rounded-lg bg-black/40 border border-amber-900/40 text-[11px] font-serif text-amber-200 flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                        <span className="truncate">{codex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Photorealistic Fragile Facsimile Visual Viewport with Optical Loupe */
              <div className="flex-1 min-h-[380px] bg-black/80 rounded-2xl border border-amber-800/50 p-2 sm:p-4 flex flex-col items-center justify-center relative overflow-hidden group">
                {/* Multispectral Mode Pills on top of photo */}
                <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 bg-black/85 backdrop-blur-md p-1.5 rounded-xl border border-amber-800/60 shadow-lg">
                  <span className="text-[10px] font-mono uppercase text-amber-400 px-1 font-semibold hidden sm:inline">
                    Spectra:
                  </span>
                  {[
                    { id: 'natural', label: 'Natural Light' },
                    { id: 'uv', label: 'UV 365nm' },
                    { id: 'ir', label: 'IR 940nm' },
                    { id: 'hyperecho', label: 'Hyperecho Map' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setSpectralMode(mode.id as any)}
                      id={`btn-spectral-${mode.id}`}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono transition-all cursor-pointer ${
                        spectralMode === mode.id
                          ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
                          : 'text-stone-300 hover:text-amber-200'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Magnifier / Loupe Toggle Button */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
                  <button
                    onClick={() => setZoomActive(!zoomActive)}
                    id="toggle-optical-loupe-btn"
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-mono border backdrop-blur-md transition-all cursor-pointer ${
                      zoomActive
                        ? 'bg-amber-600 text-stone-950 border-amber-300 font-bold'
                        : 'bg-black/70 hover:bg-amber-950/80 text-amber-300 border-amber-800/60'
                    }`}
                    title="Toggle Optical Loupe (3x Micro-Zoom)"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>{zoomActive ? 'Loupe: 3.5x ON' : 'Loupe Magnifier'}</span>
                  </button>
                </div>

                {/* Manuscript Image Canvas Frame */}
                <div
                  ref={imgContainerRef}
                  onMouseMove={handleMouseMove}
                  onTouchMove={handleTouchMove}
                  className="relative w-full h-full max-h-[460px] flex items-center justify-center overflow-hidden rounded-xl cursor-crosshair select-none"
                >
                  <img
                    src={selectedManuscript.highResImage}
                    alt={selectedManuscript.title}
                    className="max-h-full max-w-full object-contain rounded-lg transition-all duration-300"
                    style={getSpectralFilterStyle()}
                  />

                  {/* Optical Loupe Lens Overlay */}
                  {zoomActive && (
                    <div
                      className="absolute pointer-events-none rounded-full border-2 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.8)] overflow-hidden w-40 h-40 z-30"
                      style={{
                        left: `calc(${zoomPos.x}% - 80px)`,
                        top: `calc(${zoomPos.y}% - 80px)`,
                        backgroundImage: `url(${selectedManuscript.highResImage})`,
                        backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                        backgroundSize: '350%',
                        ...getSpectralFilterStyle()
                      }}
                    >
                      {/* Loupe Reticle Crosshair */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-[0.5px] bg-amber-400/40"></div>
                        <div className="h-full w-[0.5px] bg-amber-400/40 absolute"></div>
                        <div className="w-4 h-4 rounded-full border border-amber-300/80"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sub-label under facsimile */}
                <div className="w-full mt-2 flex items-center justify-between text-[10px] font-mono text-amber-400/80 px-2">
                  <span>Multispectral Resolution: 12,400 × 8,600 DPI</span>
                  <span>{selectedManuscript.material || 'Prepared Animal Hide / Calfskin Vellum'}</span>
                </div>
              </div>
            )}

            {/* Facsimile Switcher Thumbnail Selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {FRAGILE_MANUSCRIPT_FACSIMILES.map((facsimile) => (
                <button
                  key={facsimile.id}
                  onClick={() => setSelectedManuscript(facsimile)}
                  id={`select-facsimile-${facsimile.id}-btn`}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer shrink-0 max-w-[260px] ${
                    selectedManuscript.id === facsimile.id
                      ? 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-md ring-1 ring-amber-400/30'
                      : 'bg-black/50 border-amber-900/40 text-stone-400 hover:text-amber-200 hover:bg-amber-950/30'
                  }`}
                >
                  <img
                    src={facsimile.highResImage}
                    alt={facsimile.title}
                    className="w-10 h-10 object-cover rounded-lg border border-amber-800/60 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-serif font-bold text-amber-200 truncate">
                      {facsimile.title}
                    </div>
                    <div className="text-[9px] font-mono text-amber-400/70 truncate">
                      {facsimile.shelfmark}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT 5 COLS: Archival Data, Transcription & Hyperechogenicity Details */}
          <div className="lg:col-span-5 flex flex-col gap-4 min-h-0 overflow-y-auto">
            {/* Curatorial Description Card */}
            <div className="p-4 bg-amber-950/30 rounded-2xl border border-amber-800/40 space-y-2.5 shadow-md">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-serif font-bold text-amber-200 uppercase tracking-wider">
                  Archival Facsimile Appraisal
                </h3>
              </div>
              <p className="text-xs font-serif text-stone-300 leading-relaxed">
                {selectedManuscript.description}
              </p>
            </div>

            {/* Hyperechogenicity & Material Science Metrics Card */}
            <div className="p-4 bg-black/60 rounded-2xl border border-amber-900/50 space-y-3">
              <div className="flex items-center justify-between pb-1.5 border-b border-amber-900/40">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-serif font-bold text-amber-200">
                    Hyperechogenic Acoustic & Material Density
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/60">
                  Golden Calcutta Grade
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2 bg-amber-950/30 rounded-xl border border-amber-900/40">
                  <div className="text-[9px] text-amber-400/70">Acoustic Backscatter</div>
                  <div className="font-bold text-amber-200 truncate">
                    {selectedManuscript.hyperechogenicityMetrics.mineralDensityScore}
                  </div>
                </div>

                <div className="p-2 bg-amber-950/30 rounded-xl border border-amber-900/40">
                  <div className="text-[9px] text-amber-400/70">Gold Leaf Adhesion</div>
                  <div className="font-bold text-amber-200 truncate">
                    {selectedManuscript.hyperechogenicityMetrics.goldLeafAdhesion}
                  </div>
                </div>

                <div className="p-2 bg-amber-950/30 rounded-xl border border-amber-900/40 col-span-2">
                  <div className="text-[9px] text-amber-400/70">Iron-Gall Fading / Chemical Inertia</div>
                  <div className="font-bold text-amber-200">
                    {selectedManuscript.hyperechogenicityMetrics.ironGallFadingAbsorption}
                  </div>
                </div>
              </div>
            </div>

            {/* Original Script Diplomatic Transcription & English Translation */}
            <div className="p-4 bg-black/60 rounded-2xl border border-amber-900/50 space-y-3 flex-1">
              <div className="flex items-center justify-between pb-1.5 border-b border-amber-900/40">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-serif font-bold text-amber-200">
                    Diplomatic Transcription & Translation
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-amber-400/80">
                  {selectedManuscript.language}
                </span>
              </div>

              {/* Original Ancient Script (Right-to-Left for Hebrew, Left-to-Right for Greek/Ge'ez/Coptic) */}
              <div className="p-3 bg-amber-950/40 rounded-xl border border-amber-800/40 space-y-1.5">
                <div className="text-[10px] uppercase font-mono text-amber-400 font-semibold mb-1">
                  Diplomatic Paleographical Lines:
                </div>
                {selectedManuscript.originalScriptLines.map((line, idx) => (
                  <p
                    key={idx}
                    className="text-amber-200 font-serif text-sm leading-relaxed"
                    dir={selectedManuscript.language.includes('Hebrew') ? 'rtl' : 'ltr'}
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* English Translation */}
              <div className="p-3 bg-black/50 rounded-xl border border-amber-950 space-y-1.5">
                <div className="text-[10px] uppercase font-mono text-amber-400 font-semibold mb-1">
                  Authoritative English Translation:
                </div>
                {selectedManuscript.translationLines.map((line, idx) => (
                  <p key={idx} className="text-stone-300 font-serif text-xs italic leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <footer className="px-4 sm:px-6 py-3 bg-[#120d09] border-t border-amber-800/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-serif text-amber-400/80">
            <Shield className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">
              Archivum Apostolicum Vaticanum • Digital Preservation Class V
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              id="footer-return-to-castle-btn"
              className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-serif font-bold rounded-full text-xs tracking-widest transition-all shadow-lg hover:shadow-amber-500/20 cursor-pointer"
            >
              RETURN TO CASTLE VR
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
