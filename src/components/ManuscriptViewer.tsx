import React, { useState, useEffect, useRef } from 'react';
import { Manuscript, ViewMode, ManuscriptIllumination } from '../types';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sliders,
  Eye,
  FileText,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Maximize2,
  BookOpen,
  Palette,
  Wand2,
  X,
  Download,
  ChevronRight,
  ExternalLink,
  AudioLines,
  Play,
  Square,
  Radio,
  CheckCircle,
  PenTool,
} from 'lucide-react';
import { ManuscriptIlluminationStudio } from './ManuscriptIlluminationStudio';
import { IllustrationGallery } from './IllustrationGallery';
import { ManuscriptInkBlotOverlay } from './ManuscriptInkBlotOverlay';

interface ManuscriptViewerProps {
  manuscript: Manuscript;
  activeLineIndex: number | null;
  onSelectLine: (index: number) => void;
  onPlayLine: (text: string, index: number) => void;
  isPlaying: boolean;
  onOpenBookReader?: () => void;
  onSaveToJournal?: (entry: {
    title: string;
    category: 'Paleography' | 'Enochian' | 'Qabalah' | 'Vatican Vault' | 'Astronomy' | 'General' | string;
    content: string;
    tags: string[];
    referencedItem?: string;
  }) => void;
  activeCategoryFilter?: string;
  onSelectCategoryFilter?: (category: string) => void;
}

export const ManuscriptViewer: React.FC<ManuscriptViewerProps> = ({
  manuscript,
  activeLineIndex,
  onSelectLine,
  onPlayLine,
  isPlaying,
  onOpenBookReader,
  onSaveToJournal,
  activeCategoryFilter,
  onSelectCategoryFilter,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [viewMode, setViewMode] = useState<ViewMode>('natural');
  const [showOcrOverlay, setShowOcrOverlay] = useState<boolean>(true);
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'paleography' | 'ink-blots' | 'gallery' | 'illuminations' | 'split'>('paleography');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Real-time TTS speech highlighting state
  const [speakingLineIndex, setSpeakingLineIndex] = useState<number | null>(null);
  const [speakingWordIndex, setSpeakingWordIndex] = useState<number | null>(null);
  const [currentSpokenWord, setCurrentSpokenWord] = useState<string>('');
  const [isLiveHighlightingEnabled, setIsLiveHighlightingEnabled] = useState<boolean>(true);
  const lineRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 80), 180));
  };

  const resetView = () => {
    setZoomLevel(100);
    setViewMode('natural');
  };

  // Sync speaking line index with activeLineIndex when global isPlaying is toggled
  useEffect(() => {
    if (isPlaying) {
      setSpeakingLineIndex(activeLineIndex ?? 0);
    } else {
      setSpeakingLineIndex(null);
      setSpeakingWordIndex(null);
      setCurrentSpokenWord('');
    }
  }, [isPlaying, activeLineIndex]);

  // Smoothly auto-scroll to the currently spoken line
  useEffect(() => {
    if (speakingLineIndex !== null && lineRefs.current[speakingLineIndex]) {
      lineRefs.current[speakingLineIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [speakingLineIndex]);

  // Local dedicated High-Precision Real-Time Speech Synthesis Engine with word-level onboundary tracking
  const handleStartRealtimeSpokenHighlight = (lineIdx: number, textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onPlayLine(textToRead, lineIdx);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Pick natural voice if available
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && /natural|samantha|karen|alex/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en')) ||
        voices[0];
      if (preferred) utterance.voice = preferred;
    }

    setSpeakingLineIndex(lineIdx);
    onSelectLine(lineIdx);
    setSpeakingWordIndex(0);

    const words = textToRead.split(/\s+/).filter(Boolean);

    // Track real-time word boundary events from browser speech engine
    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (event.name === 'word') {
        const charIdx = event.charIndex;
        // Calculate which word index in words array corresponds to this char offset
        let accumulatedLength = 0;
        let matchedWordIdx = 0;
        for (let i = 0; i < words.length; i++) {
          const wLen = words[i].length;
          if (accumulatedLength + wLen >= charIdx) {
            matchedWordIdx = i;
            break;
          }
          accumulatedLength += wLen + 1; // +1 for space
        }
        setSpeakingWordIndex(matchedWordIdx);
        setCurrentSpokenWord(words[matchedWordIdx] || '');
      }
    };

    utterance.onstart = () => {
      setSpeakingLineIndex(lineIdx);
      setSpeakingWordIndex(0);
      setCurrentSpokenWord(words[0] || '');
    };

    utterance.onend = () => {
      setSpeakingLineIndex(null);
      setSpeakingWordIndex(null);
      setCurrentSpokenWord('');
    };

    utterance.onerror = () => {
      setSpeakingLineIndex(null);
      setSpeakingWordIndex(null);
      setCurrentSpokenWord('');
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeech = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeakingLineIndex(null);
    setSpeakingWordIndex(null);
    setCurrentSpokenWord('');
  };

  // Find illumination matching the currently selected line, or default to first
  const matchingIllumination: ManuscriptIllumination | undefined =
    activeLineIndex !== null
      ? manuscript.illuminations?.find((il) => il.lineIndex === activeLineIndex) ||
        manuscript.illuminations?.[0]
      : manuscript.illuminations?.[0];

  // Styling based on spectral view mode
  const getCanvasBackground = () => {
    switch (viewMode) {
      case 'inverted':
        return 'bg-slate-950 text-amber-100';
      case 'multispectral':
        return 'bg-[#2A2B3D] text-[#86E3CE]';
      case 'infrared':
        return 'bg-[#1E293B] text-[#38BDF8]';
      case 'natural':
      default:
        return 'bg-[#FAF7F2] text-slate-800';
    }
  };

  const getParchmentLineColor = (index: number) => {
    const isSpeakingThisLine = speakingLineIndex === index;
    const isSelected = activeLineIndex === index;

    if (isSpeakingThisLine) {
      return 'bg-amber-100/95 border-l-4 border-amber-600 ring-2 ring-amber-400/80 shadow-md transform scale-[1.008] transition-all';
    }

    if (viewMode === 'inverted') {
      return isSelected ? 'bg-amber-500/20 border-l-4 border-amber-400' : 'hover:bg-white/5';
    }
    if (viewMode === 'multispectral') {
      return isSelected ? 'bg-emerald-500/20 border-l-4 border-emerald-400' : 'hover:bg-white/5';
    }
    if (viewMode === 'infrared') {
      return isSelected ? 'bg-cyan-500/20 border-l-4 border-cyan-400' : 'hover:bg-white/5';
    }
    return isSelected
      ? 'bg-amber-50/90 border-l-4 border-amber-600 shadow-2xs'
      : 'hover:bg-stone-100/70 border-l-4 border-transparent';
  };

  // Helper to render text with live real-time word highlighting
  const renderInteractiveLineWords = (text: string, lineIdx: number) => {
    const isSpeakingThisLine = speakingLineIndex === lineIdx;
    const words = text.split(/\s+/).filter(Boolean);

    if (!isSpeakingThisLine || !isLiveHighlightingEnabled) {
      return <span>{text}</span>;
    }

    return (
      <span>
        {words.map((word, wIdx) => {
          const isCurrentWord = speakingWordIndex === wIdx;
          return (
            <span
              key={wIdx}
              className={`transition-all duration-75 inline-block mx-0.5 rounded px-1 py-0.2 ${
                isCurrentWord
                  ? 'bg-amber-400 text-stone-950 font-bold shadow-xs ring-2 ring-amber-600 scale-110 z-10'
                  : 'hover:bg-amber-200/50'
              }`}
            >
              {word}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <section
      id="primary-manuscript-viewer"
      className="col-span-1 lg:col-span-2 vatican-panel-bg rounded-2xl border border-stone-200/80 shadow-md ring-1 ring-black/[0.02] flex flex-col overflow-hidden transition-all"
    >
      {/* Header bar */}
      <div className="p-3 sm:p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2.5 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 ring-2 ring-amber-200/60 animate-pulse"></span>
          <h3 className="font-semibold text-stone-800 text-sm md:text-base font-serif truncate max-w-[180px] sm:max-w-xs">
            {manuscript.shelfmark}
          </h3>

          {/* Tab Switcher */}
          <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200 text-xs ml-1 sm:ml-2">
            <button
              onClick={() => setActiveTab('paleography')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                activeTab === 'paleography'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Script &amp; OCR
            </button>
            <button
              onClick={() => setActiveTab('ink-blots')}
              id="tab-ink-blots-annotator-btn"
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'ink-blots'
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Interactive Ink-Blot Annotator on Facsimile"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Ink-Blots</span>
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'gallery'
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Illustration Gallery</span>
            </button>
            <button
              onClick={() => setActiveTab('illuminations')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all hidden sm:flex items-center gap-1 cursor-pointer ${
                activeTab === 'illuminations'
                  ? 'bg-amber-600 text-stone-950 font-bold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Studio</span>
              {manuscript.illuminations && (
                <span className="text-[10px] font-mono opacity-80">
                  ({manuscript.illuminations.length})
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('split')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all hidden md:flex items-center gap-1 cursor-pointer ${
                activeTab === 'split'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Split View</span>
            </button>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Zoom controls */}
          <div className="flex items-center border border-stone-300 rounded-lg overflow-hidden bg-stone-50 backdrop-blur-xs shadow-2xs">
            <button
              onClick={() => handleZoom(-15)}
              id="zoom-out-btn"
              className="p-1.5 hover:bg-stone-200 text-stone-600 transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono text-stone-600 select-none">
              {zoomLevel}%
            </span>
            <button
              onClick={() => handleZoom(15)}
              id="zoom-in-btn"
              className="p-1.5 hover:bg-stone-200 text-stone-600 transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Spectral Filter selector */}
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as ViewMode)}
            id="spectral-mode-select"
            className="border border-stone-300 rounded-lg px-2 py-1.5 text-xs bg-stone-50 backdrop-blur-xs text-stone-700 font-medium focus:outline-none focus:border-amber-500 shadow-2xs cursor-pointer hidden sm:inline-block"
          >
            <option value="natural">Natural Light</option>
            <option value="infrared">Infrared (IR 940nm)</option>
            <option value="multispectral">Multispectral (UV/RGB)</option>
            <option value="inverted">Inverted Contrast</option>
          </select>

          {/* Toggle Translation / Original */}
          <button
            onClick={() => setShowTranslation(!showTranslation)}
            id="toggle-translation-btn"
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border shadow-2xs backdrop-blur-xs transition-colors cursor-pointer ${
              showTranslation
                ? 'bg-amber-100 border-amber-300 text-amber-950 font-semibold'
                : 'border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
          >
            {showTranslation ? 'Show Original' : 'Translate'}
          </button>

          {/* Open in Interactive 3D Book */}
          {onOpenBookReader && (
            <button
              onClick={onOpenBookReader}
              id="open-in-book-reader-btn"
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Open this manuscript in an interactive 3D leather-bound book"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">3D Book</span>
            </button>
          )}
        </div>
      </div>

      {/* Real-time TTS Highlighting Status Banner */}
      {speakingLineIndex !== null && (
        <div className="bg-amber-500 text-stone-950 px-4 py-2 flex items-center justify-between gap-3 text-xs font-mono font-bold shadow-inner">
          <div className="flex items-center gap-2">
            <AudioLines className="w-4 h-4 animate-bounce" />
            <span>
              Google Cloud TTS Reciting: Line {speakingLineIndex + 1}
              {currentSpokenWord ? ` • Spoken: "${currentSpokenWord}"` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLiveHighlightingEnabled(!isLiveHighlightingEnabled)}
              className="px-2 py-0.5 rounded bg-black/20 hover:bg-black/30 text-[11px] transition-colors"
            >
              {isLiveHighlightingEnabled ? 'Word Highlight: ON' : 'Word Highlight: OFF'}
            </button>
            <button
              onClick={handleStopSpeech}
              className="p-1 rounded bg-stone-950 text-white hover:bg-stone-900 transition-colors"
              title="Stop recitation"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        </div>
      )}

      {/* BODY CONTENT: DEPENDING ON ACTIVE TAB */}
      {activeTab === 'ink-blots' ? (
        /* Interactive Ink-Blot Annotator & Facsimile View */
        <div className="p-4 bg-stone-900/90">
          <ManuscriptInkBlotOverlay
            manuscript={manuscript}
            activeLineIndex={activeLineIndex}
            onSelectLine={onSelectLine}
            onSaveToJournal={onSaveToJournal}
            spectralFilter={viewMode}
            zoomLevel={zoomLevel}
            activeCategoryFilter={activeCategoryFilter}
            onSelectCategoryFilter={onSelectCategoryFilter}
          />
        </div>
      ) : activeTab === 'gallery' ? (
        /* Dedicated Illustration Gallery Side-Tab View */
        <div className="p-4 bg-stone-100/60 overflow-y-auto max-h-[750px]">
          <IllustrationGallery
            manuscript={manuscript}
            activeLineIndex={activeLineIndex}
            onSelectLine={(idx) => {
              onSelectLine(idx);
            }}
            onPlayLine={(text, idx) => {
              handleStartRealtimeSpokenHighlight(idx, text);
            }}
            onOpenBookReader={onOpenBookReader}
          />
        </div>
      ) : activeTab === 'illuminations' ? (
        /* Full Manuscript Illumination Studio View */
        <div className="p-4 bg-stone-100/60">
          <ManuscriptIlluminationStudio
            manuscript={manuscript}
            selectedLineIndex={activeLineIndex}
            onSelectLine={onSelectLine}
          />
        </div>
      ) : activeTab === 'split' ? (
        /* Split Side-by-Side: Script on Left, Matching Illumination on Right */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-stone-100/50 flex-1 min-h-[420px]">
          {/* Left Column: Script Lines */}
          <div
            className={`p-4 rounded-xl border border-stone-200 overflow-y-auto max-h-[460px] ${getCanvasBackground()}`}
          >
            <div className="space-y-2.5">
              {manuscript.originalText.map((line, idx) => {
                const translation = manuscript.englishTranslation[idx];
                const lineIllum = manuscript.illuminations?.find((il) => il.lineIndex === idx);
                const isSpeakingThisLine = speakingLineIndex === idx;

                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      lineRefs.current[idx] = el;
                    }}
                    onClick={() => onSelectLine(idx)}
                    className={`p-3 rounded-lg transition-all cursor-pointer flex flex-col gap-1 ${getParchmentLineColor(
                      idx
                    )}`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[10px] font-mono opacity-50 shrink-0">L.{idx + 1}</span>
                      <div
                        className={`flex-1 text-sm font-serif ${
                          manuscript.language.includes('Hebrew') || manuscript.language.includes('Aramaic')
                            ? 'text-right'
                            : 'text-left'
                        }`}
                        dir={
                          manuscript.language.includes('Hebrew') || manuscript.language.includes('Aramaic')
                            ? 'rtl'
                            : 'ltr'
                        }
                      >
                        {showTranslation
                          ? renderInteractiveLineWords(translation, idx)
                          : renderInteractiveLineWords(line, idx)}
                      </div>
                      {lineIllum && (
                        <span className="text-[9px] font-mono bg-amber-500/20 text-amber-900 px-1.5 py-0.5 rounded border border-amber-400 shrink-0">
                          🎨 Art
                        </span>
                      )}
                    </div>
                    {!showTranslation && (
                      <div className="text-[11px] text-stone-500 italic pl-5 line-clamp-1 border-t border-black/5 pt-1">
                        "{translation}"
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Illumination Matching Active Line */}
          <div className="bg-stone-900 rounded-xl p-4 border border-stone-800 text-white flex flex-col justify-between">
            {matchingIllumination ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                    Illumination Matching Verse:
                  </span>
                  <button
                    onClick={() => setLightboxImage(matchingIllumination.imageUrl)}
                    className="p-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="aspect-video rounded-lg overflow-hidden bg-black/80 relative">
                  <img
                    src={matchingIllumination.imageUrl}
                    alt={matchingIllumination.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3">
                    <span className="text-[10px] font-mono bg-amber-500 text-stone-950 font-bold px-1.5 py-0.5 rounded">
                      {matchingIllumination.artStyle.split('&')[0]}
                    </span>
                    <h4 className="font-serif font-bold text-sm text-white mt-1">
                      {matchingIllumination.title}
                    </h4>
                  </div>
                </div>

                <blockquote className="text-xs font-serif italic text-amber-200 border-l-2 border-amber-500 pl-2.5 py-0.5 bg-stone-800/60 rounded-r">
                  "{matchingIllumination.translatedExcerpt}"
                </blockquote>

                <p className="text-[11px] text-stone-300 font-sans leading-relaxed">
                  {matchingIllumination.artCaption}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <Palette className="w-8 h-8 text-stone-500 mb-2" />
                <p className="text-xs text-stone-300">No illumination mapped to this line</p>
                <button
                  onClick={() => setActiveTab('gallery')}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-amber-600 text-stone-950 font-bold text-xs"
                >
                  Generate with Imagen
                </button>
              </div>
            )}

            <button
              onClick={() => setActiveTab('gallery')}
              className="mt-4 w-full py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Open Full Illustration Gallery
            </button>
          </div>
        </div>
      ) : (
        /* Standard Paleography Script Stage */
        <div
          className={`flex-1 flex flex-col justify-start p-6 md:p-8 relative overflow-auto transition-colors duration-200 min-h-[360px] ${getCanvasBackground()}`}
          id="manuscript-canvas-viewport"
        >
          {/* Subtle papyrus/parchment radial texture simulation */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(#000 1px, transparent 0), radial-gradient(#000 1px, transparent 0)',
              backgroundSize: '24px 24px',
              backgroundPosition: '0 0, 12px 12px',
            }}
          ></div>

          {/* Paleographical Banner */}
          <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-2 z-10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold opacity-70">
                {manuscript.language} • {manuscript.scriptType}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('ink-blots')}
                className="text-[11px] font-mono text-amber-900 font-bold hover:underline flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20"
                title="Open Ink-Blot Annotator"
              >
                <PenTool className="w-3.5 h-3.5 text-amber-700" />
                <span>Ink-Blots</span>
              </button>
              <button
                onClick={() => setActiveTab('gallery')}
                className="text-[11px] font-mono text-amber-800 font-bold hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Illustration Gallery</span>
              </button>
              <span className="text-[10px] font-mono opacity-60 hidden sm:inline">
                Click line audio icon for real-time word highlighting
              </span>
            </div>
          </div>

          {/* Lines Container with Real-Time Highlighting */}
          <div
            className="space-y-3 relative z-10 transition-transform duration-150 origin-top-left"
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }}
          >
            {manuscript.originalText.map((line, idx) => {
              const translation = manuscript.englishTranslation[idx];
              const isSelected = activeLineIndex === idx;
              const isSpeakingThisLine = speakingLineIndex === idx;
              const lineIllumination = manuscript.illuminations?.find(
                (il) => il.lineIndex === idx
              );

              return (
                <div
                  key={idx}
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  id={`manuscript-line-${idx}`}
                  onClick={() => onSelectLine(idx)}
                  className={`p-3 rounded-md transition-all cursor-pointer flex flex-col gap-1.5 ${getParchmentLineColor(
                    idx
                  )}`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    {/* Line Number indicator & Audio status */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono opacity-40 select-none">
                        L.{idx + 1}
                      </span>
                      {isSpeakingThisLine && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
                      )}
                    </div>

                    {/* Primary text display (Original or Translation) with Real-Time Word Highlighting */}
                    <div
                      className={`flex-1 text-base md:text-lg leading-relaxed font-serif ${
                        manuscript.language.includes('Hebrew') || manuscript.language.includes('Aramaic')
                          ? 'text-right'
                          : 'text-left'
                      }`}
                      dir={
                        manuscript.language.includes('Hebrew') || manuscript.language.includes('Aramaic')
                          ? 'rtl'
                          : 'ltr'
                      }
                    >
                      {showTranslation
                        ? renderInteractiveLineWords(translation, idx)
                        : renderInteractiveLineWords(line, idx)}
                    </div>

                    {/* Quick Play & Illumination button per line */}
                    <div className="flex items-center gap-1 shrink-0">
                      {lineIllumination && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectLine(idx);
                            setActiveTab('gallery');
                          }}
                          className="p-1 rounded text-amber-700 hover:bg-amber-100/80 transition-colors flex items-center gap-1 text-[10px] font-mono font-bold"
                          title="View artwork matching this line in gallery"
                        >
                          <Palette className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isSpeakingThisLine) {
                            handleStopSpeech();
                          } else {
                            handleStartRealtimeSpokenHighlight(idx, translation || line);
                          }
                        }}
                        className={`p-1.5 rounded transition-all cursor-pointer ${
                          isSpeakingThisLine
                            ? 'bg-amber-500 text-stone-950 shadow-xs'
                            : 'text-stone-500 hover:text-amber-700 hover:bg-black/5'
                        }`}
                        title={
                          isSpeakingThisLine
                            ? 'Stop spoken narration'
                            : 'Read line aloud with real-time text highlighter'
                        }
                      >
                        {isSpeakingThisLine ? (
                          <AudioLines className="w-4 h-4 animate-pulse" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Sub-text preview if in dual view mode */}
                  {!showTranslation && (
                    <div className="text-xs text-stone-500 pl-6 italic line-clamp-1 border-t border-black/5 pt-1">
                      {renderInteractiveLineWords(translation, idx)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Line Illumination Banner Callout at bottom of stage */}
          {matchingIllumination && (
            <div className="mt-6 pt-4 border-t border-black/10 flex items-center justify-between gap-4 bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
              <div className="flex items-center gap-3">
                <div
                  onClick={() => setLightboxImage(matchingIllumination.imageUrl)}
                  className="w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-stone-900 border border-amber-400 cursor-pointer shadow-xs"
                  title="Click to expand"
                >
                  <img
                    src={matchingIllumination.imageUrl}
                    alt={matchingIllumination.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-amber-900 block">
                    Illuminated Miniature:
                  </span>
                  <h5 className="font-serif font-bold text-xs text-stone-900">
                    {matchingIllumination.title}
                  </h5>
                  <p className="text-[11px] text-stone-600 italic font-serif truncate max-w-md">
                    "{matchingIllumination.translatedExcerpt}"
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('gallery')}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Open Gallery</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Metadata Bottom Bar */}
      <div
        className="p-4 bg-stone-50/90 backdrop-blur-md border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-stone-600"
        id="manuscript-meta-bar"
      >
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <strong className="text-stone-400 font-normal">ID:</strong> {manuscript.shelfmark}
          </span>
          <span>
            <strong className="text-stone-400 font-normal">LOC:</strong> {manuscript.origin}
          </span>
          <span>
            <strong className="text-stone-400 font-normal">DATE:</strong> {manuscript.date}
          </span>
          <span className="hidden sm:inline">
            <strong className="text-stone-400 font-normal">MAT:</strong> {manuscript.material}
          </span>
        </div>

        <a
          href={manuscript.repositoryUrl}
          target="_blank"
          rel="noreferrer"
          className="text-amber-800 hover:text-amber-950 font-sans font-semibold flex items-center gap-1 ml-auto"
        >
          View at {manuscript.repository} →
        </a>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center"
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-amber-400 transition-colors p-2"
              title="Close Lightbox"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxImage}
              alt="Manuscript Illumination"
              referrerPolicy="no-referrer"
              className="max-h-[85vh] w-auto rounded-xl object-contain shadow-2xl border border-stone-700"
            />
          </div>
        </div>
      )}
    </section>
  );
};
