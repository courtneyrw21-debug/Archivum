import React, { useState, useEffect, useRef } from 'react';
import { Manuscript } from '../types';
import { MANUSCRIPTS } from '../data/manuscripts';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Sparkles,
  Lock,
  Unlock,
  RotateCcw,
  Maximize2,
  Minimize2,
  Layers,
  Heart,
  Baby,
  Bookmark,
  Share2,
  Moon,
  Sun,
  Palette,
  Type,
  X,
  Compass,
  ArrowRight,
  Shield,
  FileText,
  Clock,
  Play,
  Square,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import {
  playBookOpenSound,
  playBookCloseSound,
  playPageTurnSound,
  playBookmarkRibbonSound,
} from '../utils/bookAudio';
import { loadUserVoiceProfile, loadUserVoiceRecordings } from '../utils/voiceUtils';
import { AudioFrequencyVisualizer } from './AudioFrequencyVisualizer';

interface InteractiveBookReaderProps {
  initialManuscriptId?: string;
  onCloseReader?: () => void;
  onOpenWorkspace?: (manuscriptId: string) => void;
  onOpenExhibition?: () => void;
}

type PaperTheme = 'antique-vellum' | 'desert-papyrus' | 'night-sanctuary' | 'illuminated-gold';

interface BookCoverTheme {
  leatherBg: string;
  borderAccent: string;
  goldStamp: string;
  sealColor: string;
  spineColor: string;
  titleFont: string;
  motifEmoji: string;
  claspStyle: string;
}

const COVER_THEMES: Record<string, BookCoverTheme> = {
  'book-of-enoch-4q201': {
    leatherBg: 'from-amber-950 via-[#2d1508] to-stone-950',
    borderAccent: 'border-amber-500/70 ring-amber-600/40',
    goldStamp: 'text-amber-400 drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)]',
    sealColor: 'bg-amber-600 text-amber-950 border-amber-400',
    spineColor: 'bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950',
    titleFont: 'font-serif',
    motifEmoji: '✨',
    claspStyle: 'bg-amber-500 text-stone-950 border-amber-300',
  },
  '1qisa-a': {
    leatherBg: 'from-[#3a2012] via-[#24130a] to-[#120904]',
    borderAccent: 'border-amber-600/80 ring-amber-700/50',
    goldStamp: 'text-amber-300 drop-shadow-[0_2px_8px_rgba(217,119,6,0.5)]',
    sealColor: 'bg-red-800 text-amber-100 border-red-500',
    spineColor: 'bg-gradient-to-r from-[#24130a] via-[#1a0e07] to-[#24130a]',
    titleFont: 'font-serif',
    motifEmoji: '📜',
    claspStyle: 'bg-amber-600 text-stone-950 border-amber-400',
  },
  'p46-chesty-beatty': {
    leatherBg: 'from-[#422d1a] via-[#2d1e12] to-[#170e08]',
    borderAccent: 'border-yellow-600/70 ring-yellow-700/40',
    goldStamp: 'text-yellow-300 drop-shadow-[0_2px_8px_rgba(234,179,8,0.5)]',
    sealColor: 'bg-amber-700 text-amber-100 border-yellow-500',
    spineColor: 'bg-gradient-to-r from-[#2d1e12] via-[#1f150c] to-[#2d1e12]',
    titleFont: 'font-serif',
    motifEmoji: '🌿',
    claspStyle: 'bg-yellow-600 text-stone-950 border-yellow-400',
  },
  'nag-hammadi-ii': {
    leatherBg: 'from-[#2e1d14] via-[#1c120c] to-[#0f0906]',
    borderAccent: 'border-amber-700/80 ring-amber-800/50',
    goldStamp: 'text-amber-200 drop-shadow-[0_2px_8px_rgba(251,191,36,0.5)]',
    sealColor: 'bg-amber-900 text-amber-200 border-amber-600',
    spineColor: 'bg-gradient-to-r from-[#1c120c] via-[#120b08] to-[#1c120c]',
    titleFont: 'font-serif',
    motifEmoji: '☥',
    claspStyle: 'bg-amber-700 text-amber-100 border-amber-500',
  },
  'codex-sinaiticus': {
    leatherBg: 'from-[#1c2438] via-[#0f172a] to-[#070b14]',
    borderAccent: 'border-sky-500/70 ring-sky-600/40',
    goldStamp: 'text-sky-300 drop-shadow-[0_2px_8px_rgba(56,189,248,0.5)]',
    sealColor: 'bg-sky-800 text-sky-100 border-sky-400',
    spineColor: 'bg-gradient-to-r from-[#0f172a] via-[#090e1a] to-[#0f172a]',
    titleFont: 'font-serif',
    motifEmoji: '✝',
    claspStyle: 'bg-sky-500 text-stone-950 border-sky-300',
  },
};

export const InteractiveBookReader: React.FC<InteractiveBookReaderProps> = ({
  initialManuscriptId = 'book-of-enoch-4q201',
  onCloseReader,
  onOpenWorkspace,
  onOpenExhibition,
}) => {
  const [selectedManuscriptId, setSelectedManuscriptId] = useState<string>(initialManuscriptId);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [isClaspLocked, setIsClaspLocked] = useState<boolean>(false);
  const [currentSpreadIndex, setCurrentSpreadIndex] = useState<number>(0);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('antique-vellum');
  const [fontSizeLevel, setFontSizeLevel] = useState<'normal' | 'large' | 'illuminated'>('normal');
  const [isDualPage, setIsDualPage] = useState<boolean>(true);
  const [isPageTurning, setIsPageTurning] = useState<boolean>(false);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const [selectedLineIndex, setSelectedLineIndex] = useState<number | null>(null);

  // Audio Playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioStatus, setAudioStatus] = useState<string>('Ready to read');
  const [userProfile, setUserProfile] = useState(loadUserVoiceProfile);
  const [recordings, setRecordings] = useState(loadUserVoiceRecordings);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const activeManuscript =
    MANUSCRIPTS.find((m) => m.id === selectedManuscriptId) || MANUSCRIPTS[0];
  const coverTheme = COVER_THEMES[activeManuscript.id] || COVER_THEMES['book-of-enoch-4q201'];

  // Calculate spreads:
  // Spread 0: Frontispiece / Illuminated Title & Provenance
  // Spread 1+: Verses grouped by 2-3 lines per page
  // Last Spread: Scribe Colophon & Bedtime Story Dedication
  const linesPerSpread = 3;
  const totalVerseSpreads = Math.ceil(activeManuscript.originalText.length / linesPerSpread);
  const totalSpreads = 1 + totalVerseSpreads + 1; // 1 frontispiece + verses + 1 colophon

  // Matching voice recordings for this manuscript
  const manuscriptRecordings = recordings.filter((r) => r.manuscriptId === activeManuscript.id);

  // Handle responsive dual-page mode on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsDualPage(false);
      } else {
        setIsDualPage(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard navigation for turning pages
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        handleNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        handlePrevPage();
      } else if (e.key === 'Escape') {
        handleCloseBook();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentSpreadIndex, totalSpreads]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  // Book Open / Close Handlers
  const handleOpenBook = () => {
    if (isClaspLocked) {
      setIsClaspLocked(false);
    }
    playBookOpenSound();
    setIsOpen(true);
  };

  const handleCloseBook = () => {
    stopCurrentAudio();
    playBookCloseSound();
    setIsOpen(false);
  };

  const handleToggleClasp = () => {
    if (isClaspLocked) {
      setIsClaspLocked(false);
      playBookOpenSound(0.2);
    } else {
      setIsClaspLocked(true);
      if (isOpen) {
        handleCloseBook();
      }
      playBookCloseSound(0.25);
    }
  };

  const handleNextPage = () => {
    if (currentSpreadIndex < totalSpreads - 1) {
      stopCurrentAudio();
      setTurnDirection('next');
      setIsPageTurning(true);
      playPageTurnSound();
      setTimeout(() => {
        setCurrentSpreadIndex((prev) => prev + 1);
        setIsPageTurning(false);
      }, 220);
    }
  };

  const handlePrevPage = () => {
    if (currentSpreadIndex > 0) {
      stopCurrentAudio();
      setTurnDirection('prev');
      setIsPageTurning(true);
      playPageTurnSound();
      setTimeout(() => {
        setCurrentSpreadIndex((prev) => prev - 1);
        setIsPageTurning(false);
      }, 220);
    }
  };

  const stopCurrentAudio = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    setIsPlayingAudio(false);
    setAudioStatus('Audio stopped');
  };

  // Play line audio / parent voice
  const handlePlayLineAudio = (lineIdx: number, text: string) => {
    if (isPlayingAudio && selectedLineIndex === lineIdx) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();
    setSelectedLineIndex(lineIdx);

    // 1. Check if parent recorded direct audio for this line
    const matchRec = recordings.find(
      (r) => r.manuscriptId === activeManuscript.id && r.lineIndex === lineIdx
    );

    if (matchRec && matchRec.audioBlobUrl) {
      const audio = new Audio(matchRec.audioBlobUrl);
      audioElementRef.current = audio;
      setIsPlayingAudio(true);
      setAudioStatus(`Playing ${userProfile.name}'s bedtime recording for ${matchRec.childName || 'Child'}...`);

      audio.onended = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Bedtime story narration finished');
      };
      audio.onerror = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Audio playback error');
      };
      audio.play().catch(() => setIsPlayingAudio(false));
      return;
    }

    // 2. Synthesize using Web Speech Synthesis with Parent profile settings
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = userProfile.pitch || 1.0;
      utterance.rate = userProfile.speed || 0.95;

      if (userProfile.systemVoiceURI) {
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) => v.voiceURI === userProfile.systemVoiceURI);
        if (match) utterance.voice = match;
      }

      utterance.onstart = () => {
        setIsPlayingAudio(true);
        setAudioStatus(`Reading Verse ${lineIdx + 1} with ${userProfile.name}'s Voice...`);
      };
      utterance.onend = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Verse reading complete');
      };
      utterance.onerror = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Speech playback ended');
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Play whole page / bedtime story
  const handlePlayWholePage = () => {
    if (isPlayingAudio) {
      stopCurrentAudio();
      return;
    }

    // Check if parent has any recordings for this manuscript
    if (manuscriptRecordings.length > 0) {
      const firstRec = manuscriptRecordings[0];
      const audio = new Audio(firstRec.audioBlobUrl);
      audioElementRef.current = audio;
      setIsPlayingAudio(true);
      setAudioStatus(`Playing bedtime story recorded by ${userProfile.name} for ${firstRec.childName || 'Child'}...`);

      audio.onended = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Bedtime reading complete');
      };
      audio.play().catch(() => setIsPlayingAudio(false));
      return;
    }

    // Synthesize full narrative
    const pageText =
      currentSpreadIndex === 0
        ? `${activeManuscript.title}. Preserved at ${activeManuscript.repository}. Origin: ${activeManuscript.origin}, dated ${activeManuscript.date}. ${activeManuscript.audioNarration}`
        : activeManuscript.englishTranslation.join(' ');

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(pageText);
      utterance.pitch = userProfile.pitch || 1.0;
      utterance.rate = userProfile.speed || 0.95;

      if (userProfile.systemVoiceURI) {
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find((v) => v.voiceURI === userProfile.systemVoiceURI);
        if (match) utterance.voice = match;
      }

      utterance.onstart = () => {
        setIsPlayingAudio(true);
        setAudioStatus(`Reading full chapter with ${userProfile.name}'s Voice...`);
      };
      utterance.onend = () => {
        setIsPlayingAudio(false);
        setAudioStatus('Chapter reading complete');
      };
      window.speechSynthesis.speak(utterance);
    }
  };

  // Theme styling helpers
  const getPaperStyles = () => {
    switch (paperTheme) {
      case 'desert-papyrus':
        return {
          container: 'bg-[#f4ecd8] text-[#332211] border-[#d4bc92]',
          leftPage: 'bg-gradient-to-r from-[#e7d8bc] to-[#f4ecd8]',
          rightPage: 'bg-gradient-to-l from-[#e7d8bc] to-[#f4ecd8]',
          lineHover: 'hover:bg-amber-900/5',
          accent: 'text-amber-900',
          dropCap: 'text-red-800 font-serif',
          borderLine: 'border-amber-900/15',
        };
      case 'night-sanctuary':
        return {
          container: 'bg-[#15171e] text-[#e2e8f0] border-[#2d3748]',
          leftPage: 'bg-gradient-to-r from-[#0f1117] to-[#15171e]',
          rightPage: 'bg-gradient-to-l from-[#0f1117] to-[#15171e]',
          lineHover: 'hover:bg-white/5',
          accent: 'text-amber-400',
          dropCap: 'text-amber-400 font-serif',
          borderLine: 'border-white/10',
        };
      case 'illuminated-gold':
        return {
          container: 'bg-[#fbf7ed] text-[#1c1917] border-[#e2d5b8]',
          leftPage: 'bg-gradient-to-r from-[#ede2c8] via-[#fbf7ed] to-[#fbf7ed]',
          rightPage: 'bg-gradient-to-l from-[#ede2c8] via-[#fbf7ed] to-[#fbf7ed]',
          lineHover: 'hover:bg-amber-500/10',
          accent: 'text-amber-700',
          dropCap: 'text-red-700 font-serif drop-shadow-[0_1px_2px_rgba(180,83,9,0.3)]',
          borderLine: 'border-amber-600/20',
        };
      case 'antique-vellum':
      default:
        return {
          container: 'bg-[#faf6ee] text-[#292524] border-[#e7dec8]',
          leftPage: 'bg-gradient-to-r from-[#ece4cf] to-[#faf6ee]',
          rightPage: 'bg-gradient-to-l from-[#ece4cf] to-[#faf6ee]',
          lineHover: 'hover:bg-amber-800/5',
          accent: 'text-amber-800',
          dropCap: 'text-red-800 font-serif',
          borderLine: 'border-stone-400/20',
        };
    }
  };

  const currentPaper = getPaperStyles();

  // Font sizing helper
  const getFontSizeClass = () => {
    if (fontSizeLevel === 'large') return 'text-base sm:text-lg leading-relaxed';
    if (fontSizeLevel === 'illuminated') return 'text-lg sm:text-xl leading-loose font-serif';
    return 'text-sm sm:text-base leading-relaxed';
  };

  return (
    <div
      id="interactive-book-reader-container"
      className="flex-1 w-full h-full min-h-[620px] flex flex-col bg-stone-950 text-stone-100 relative overflow-hidden select-none"
    >
      {/* Background Library Atmosphere */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600/30 via-stone-900 to-black" />

      {/* TOP CONTROL BAR: Book Selector, Page Jump, Themes, Audio */}
      <header className="h-14 border-b border-stone-800 bg-stone-900/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-3 z-30 shrink-0">
        {/* Left: Codex Selector */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <select
              value={selectedManuscriptId}
              onChange={(e) => {
                stopCurrentAudio();
                setSelectedManuscriptId(e.target.value);
                setCurrentSpreadIndex(0);
                playPageTurnSound();
              }}
              className="bg-stone-800 border border-stone-700 rounded-lg px-2.5 py-1 text-xs font-serif font-bold text-amber-300 focus:outline-none focus:border-amber-500 truncate max-w-[200px] sm:max-w-xs cursor-pointer shadow-inner"
            >
              {MANUSCRIPTS.map((ms) => (
                <option key={ms.id} value={ms.id}>
                  {ms.title}
                </option>
              ))}
            </select>
            <div className="text-[10px] text-stone-400 font-mono hidden sm:block">
              {activeManuscript.shelfmark} • {activeManuscript.date}
            </div>
          </div>
        </div>

        {/* Center: Open / Close Book Toggle & Page Indicator */}
        <div className="flex items-center gap-2">
          {isOpen ? (
            <button
              onClick={handleCloseBook}
              id="close-book-cover-btn"
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Close book cover"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Close Book</span>
            </button>
          ) : (
            <button
              onClick={handleOpenBook}
              id="open-book-cover-btn"
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg animate-pulse"
              title="Open book and read"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Book</span>
            </button>
          )}

          {isOpen && (
            <div className="flex items-center gap-1 bg-stone-800/80 px-2.5 py-1 rounded-xl border border-stone-700 text-xs font-mono text-stone-300">
              <span>
                Folio {currentSpreadIndex === 0 ? 'Frontispiece' : `${currentSpreadIndex}r–${currentSpreadIndex}v`}
              </span>
              <span className="text-stone-500">/</span>
              <span className="text-stone-400">{totalSpreads - 1}</span>
            </div>
          )}
        </div>

        {/* Right: Reading Customizations & Close */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Parent Bedtime Reading Quick Narration */}
          {isOpen && (
            <button
              onClick={handlePlayWholePage}
              id="book-parent-audio-btn"
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isPlayingAudio
                  ? 'bg-rose-600 text-white shadow-rose-900/50 animate-pulse'
                  : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950'
              }`}
              title="Read aloud with Parent Voice"
            >
              {isPlayingAudio ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span className="hidden md:inline">
                {isPlayingAudio ? 'Stop Voice' : `Read in ${userProfile.name}'s Voice`}
              </span>
            </button>
          )}

          {/* Paper Texture Theme Selector */}
          {isOpen && (
            <div className="hidden lg:flex items-center bg-stone-800 rounded-xl p-0.5 border border-stone-700">
              <button
                onClick={() => setPaperTheme('antique-vellum')}
                className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${
                  paperTheme === 'antique-vellum' ? 'bg-amber-200 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Antique Vellum"
              >
                Vellum
              </button>
              <button
                onClick={() => setPaperTheme('desert-papyrus')}
                className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${
                  paperTheme === 'desert-papyrus' ? 'bg-amber-200 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Desert Papyrus"
              >
                Papyrus
              </button>
              <button
                onClick={() => setPaperTheme('night-sanctuary')}
                className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${
                  paperTheme === 'night-sanctuary' ? 'bg-stone-700 text-amber-300 font-bold' : 'text-stone-400 hover:text-stone-200'
                }`}
                title="Night Bedtime Reading"
              >
                Night
              </button>
            </div>
          )}

          {/* Font Size Toggle */}
          {isOpen && (
            <button
              onClick={() => {
                if (fontSizeLevel === 'normal') setFontSizeLevel('large');
                else if (fontSizeLevel === 'large') setFontSizeLevel('illuminated');
                else setFontSizeLevel('normal');
              }}
              className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors cursor-pointer"
              title="Toggle Font Size"
            >
              <Type className="w-4 h-4" />
            </button>
          )}

          {/* Switch to Paleography Desk */}
          {onOpenWorkspace && (
            <button
              onClick={() => onOpenWorkspace(activeManuscript.id)}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Open in Paleography Workspace"
            >
              <span>Workspace</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          {/* Exit / Close Reader */}
          {onCloseReader && (
            <button
              onClick={onCloseReader}
              className="p-1.5 rounded-xl bg-stone-800 hover:bg-rose-900/50 text-stone-400 hover:text-rose-300 border border-stone-700 transition-colors cursor-pointer"
              title="Exit Book Reader"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ======================================================================= */}
      {/* MAIN STAGE: 3D CLOSED BOOK COVER vs OPEN TWO-PAGE BOOK SPREAD           */}
      {/* ======================================================================= */}
      <main className="flex-1 w-full flex items-center justify-center p-3 sm:p-6 lg:p-8 relative overflow-y-auto">
        {!isOpen ? (
          /* =================================================================== */
          /* 1. CLOSED BOOK VIEW (Embossed Antique Leather Cover & Brass Clasp)   */
          /* =================================================================== */
          <div
            id="closed-book-stage"
            className="flex flex-col items-center justify-center gap-6 max-w-lg w-full py-4 animate-in zoom-in-95 duration-200"
          >
            {/* The 3D Bound Volume */}
            <div
              onClick={handleOpenBook}
              className={`group relative w-full max-w-sm aspect-[3/4.2] rounded-2xl bg-gradient-to-br ${coverTheme.leatherBg} border-2 ${coverTheme.borderAccent} shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(245,158,11,0.15)] ring-4 ring-black/40 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:-rotate-1 flex flex-col justify-between p-6 sm:p-8 text-center overflow-hidden`}
              title="Click cover to open book"
            >
              {/* Spine Ribs on Left Edge */}
              <div className="absolute left-0 top-0 bottom-0 w-6 bg-black/40 border-r border-amber-500/30 flex flex-col justify-around py-6 shadow-inner">
                <div className="w-full h-1.5 bg-amber-500/40 shadow-xs" />
                <div className="w-full h-1.5 bg-amber-500/40 shadow-xs" />
                <div className="w-full h-1.5 bg-amber-500/40 shadow-xs" />
                <div className="w-full h-1.5 bg-amber-500/40 shadow-xs" />
                <div className="w-full h-1.5 bg-amber-500/40 shadow-xs" />
              </div>

              {/* Brass Filigree Corners */}
              <div className="absolute top-2 left-8 w-8 h-8 border-t-2 border-l-2 border-amber-400/60 rounded-tl-lg pointer-events-none" />
              <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-400/60 rounded-tr-lg pointer-events-none" />
              <div className="absolute bottom-2 left-8 w-8 h-8 border-b-2 border-l-2 border-amber-400/60 rounded-bl-lg pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-400/60 rounded-br-lg pointer-events-none" />

              {/* Gilded Inner Frame */}
              <div className="absolute inset-4 sm:inset-6 border border-amber-500/30 rounded-xl pointer-events-none" />
              <div className="absolute inset-5 sm:inset-7 border border-dashed border-amber-500/20 rounded-lg pointer-events-none" />

              {/* Top Header Foil */}
              <div className="relative z-10 pt-2 pl-4">
                <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-amber-300/80 font-bold block mb-1">
                  SACRED VATICAN CODEX
                </span>
                <span className="text-xs text-amber-200/60 font-serif italic">
                  {activeManuscript.shelfmark}
                </span>
              </div>

              {/* Central Seal & Gold Stamped Title */}
              <div className="relative z-10 pl-4 my-auto flex flex-col items-center gap-3">
                <div
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full ${coverTheme.sealColor} border-2 flex items-center justify-center text-2xl sm:text-3xl shadow-[0_0_20px_rgba(245,158,11,0.3)] ring-4 ring-black/40 group-hover:scale-110 transition-transform`}
                >
                  <span>{coverTheme.motifEmoji}</span>
                </div>

                <h2
                  className={`text-xl sm:text-2xl font-serif font-bold ${coverTheme.goldStamp} leading-tight px-2`}
                >
                  {activeManuscript.title}
                </h2>

                <div className="text-[11px] font-serif italic text-amber-200/70 max-w-[240px]">
                  Preserved from {activeManuscript.origin} ({activeManuscript.date})
                </div>
              </div>

              {/* Brass Locking Clasp on Right Edge */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleClasp();
                }}
                className={`absolute right-0 top-1/2 -translate-y-1/2 px-2.5 py-3 rounded-l-xl ${coverTheme.claspStyle} border-l-2 border-y-2 shadow-2xl flex flex-col items-center gap-1 cursor-pointer transition-transform hover:scale-105 z-20`}
                title={isClaspLocked ? 'Click to unlock clasp' : 'Click to lock clasp'}
              >
                {isClaspLocked ? (
                  <Lock className="w-4 h-4 text-stone-900" />
                ) : (
                  <Unlock className="w-4 h-4 text-stone-900" />
                )}
                <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-stone-950">
                  {isClaspLocked ? 'LOCKED' : 'CLASP'}
                </span>
              </div>

              {/* Bottom Spine Seal & Open Callout */}
              <div className="relative z-10 pb-1 pl-4 flex items-center justify-center gap-2">
                <span className="px-4 py-1.5 rounded-full bg-amber-500 text-stone-950 font-serif font-bold text-xs shadow-md group-hover:bg-amber-400 transition-colors flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Click to Open Book</span>
                </span>
              </div>
            </div>

            {/* Book Selector Shelf / Carousel Below Closed Book */}
            <div className="flex flex-col items-center gap-2 w-full max-w-md">
              <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold">
                Select Book from Library Archive:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {MANUSCRIPTS.map((ms) => {
                  const isCur = ms.id === selectedManuscriptId;
                  return (
                    <button
                      key={ms.id}
                      onClick={() => {
                        setSelectedManuscriptId(ms.id);
                        playBookOpenSound(0.2);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-serif transition-all cursor-pointer ${
                        isCur
                          ? 'bg-amber-500 text-stone-950 font-bold shadow-md border border-amber-300'
                          : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800'
                      }`}
                    >
                      {ms.title.split(':')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* =================================================================== */
          /* 2. OPEN BOOK VIEW (Realistic Two-Page Bound Spread & Page Turns)    */
          /* =================================================================== */
          <div
            id="open-book-spread-stage"
            className="w-full max-w-5xl flex flex-col items-center gap-4 relative animate-in fade-in zoom-in-98 duration-200"
          >
            {/* The Dual-Page Parchment Structure */}
            <div
              className={`w-full rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(245,158,11,0.08)] border-4 border-stone-800/90 relative overflow-hidden flex flex-col md:flex-row transition-all duration-300 ${
                isPageTurning ? 'scale-[0.99] opacity-90' : 'scale-100 opacity-100'
              }`}
            >
              {/* Outer Leather Board Rim & Gilded Edge Stack */}
              <div className="absolute inset-0 border-8 border-stone-950 pointer-events-none rounded-xl z-20 shadow-inner" />
              <div className="absolute inset-2 border border-amber-600/30 pointer-events-none rounded-lg z-20" />

              {/* Silk Embroidered Bookmark Ribbon Hanging Down Center */}
              <div
                onClick={() => playBookmarkRibbonSound()}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-24 bg-gradient-to-b from-red-700 via-red-600 to-amber-600 shadow-md z-30 rounded-b-sm border-x border-red-800 cursor-pointer hover:h-28 transition-all"
                title="Silk Ribbon Bookmark (Click to rustle)"
              >
                <div className="w-full h-1 bg-amber-400 mt-20" />
              </div>

              {/* Center Spine Shadow Crease */}
              <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-12 bg-gradient-to-r from-black/25 via-black/40 to-black/25 pointer-events-none z-20 shadow-lg" />

              {/* ------------------------------------------------------------- */}
              {/* SPREAD 0: ILLUMINATED FRONTISPIECE & TITLE PAGE               */}
              {/* ------------------------------------------------------------- */}
              {currentSpreadIndex === 0 ? (
                <>
                  {/* Left Page: Illuminated Frontispiece & Sacred Seal */}
                  <div
                    className={`flex-1 p-6 sm:p-10 flex flex-col justify-between items-center text-center relative ${currentPaper.leftPage} ${currentPaper.container}`}
                  >
                    {/* Ornamental Border */}
                    <div className="w-full h-full border-2 border-dashed border-stone-400/40 rounded-xl p-6 flex flex-col items-center justify-between">
                      <div className="text-[10px] font-mono tracking-widest uppercase text-stone-500">
                        PALEOGRAPHICAL FRONTISPIECE
                      </div>

                      <div className="my-auto flex flex-col items-center gap-3 w-full max-w-sm">
                        {activeManuscript.illuminations && activeManuscript.illuminations[0] ? (
                          <div className="w-full aspect-video rounded-xl overflow-hidden shadow-md border-2 border-amber-600/60 bg-stone-950 relative group">
                            <img
                              src={activeManuscript.illuminations[0].imageUrl}
                              alt={activeManuscript.illuminations[0].title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-black/70 p-2 text-left">
                              <span className="text-[9px] font-mono text-amber-300 font-bold block">
                                {activeManuscript.illuminations[0].artStyle.split('&')[0]}
                              </span>
                              <span className="text-xs font-serif font-bold text-white block truncate">
                                {activeManuscript.illuminations[0].title}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-amber-100 border-4 border-amber-600 flex items-center justify-center text-4xl shadow-md">
                            <span>{coverTheme.motifEmoji}</span>
                          </div>
                        )}
                        <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900 mt-1">
                          {activeManuscript.title}
                        </h3>
                        <p className="text-xs font-serif italic text-stone-600 max-w-xs">
                          Written in {activeManuscript.language} ({activeManuscript.scriptType})
                        </p>
                      </div>

                      <div className="text-[10px] font-mono text-stone-500">
                        {activeManuscript.repository} • {activeManuscript.date}
                      </div>
                    </div>
                  </div>

                  {/* Right Page: Preface, Scribe Note & Dedication */}
                  <div
                    className={`flex-1 p-6 sm:p-10 flex flex-col justify-between relative ${currentPaper.rightPage} ${currentPaper.container}`}
                  >
                    <div className="w-full h-full border-2 border-dashed border-stone-400/40 rounded-xl p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-stone-300 pb-2 mb-4">
                          <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-800">
                            HISTORICAL PROVENANCE
                          </span>
                          <span className="text-[10px] font-mono text-stone-500">
                            Folio 1r
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-serif leading-relaxed text-stone-800 mb-4 first-letter:text-3xl first-letter:font-bold first-letter:text-red-800 first-letter:mr-1">
                          {activeManuscript.description}
                        </p>

                        <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-600/20 text-xs font-serif text-stone-800 space-y-1">
                          <strong>Curator Paleography Log:</strong>
                          <p className="text-[11px] text-stone-600 italic">
                            "{activeManuscript.curatorNotes}"
                          </p>
                        </div>
                      </div>

                      {/* Parent Story Dedication Callout */}
                      <div className="pt-4 border-t border-stone-300 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Baby className="w-4 h-4 text-rose-600" />
                          <span className="text-xs font-serif font-bold text-stone-900">
                            Bedtime Reading Mode Active
                          </span>
                        </div>
                        <button
                          onClick={handleNextPage}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold font-serif transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                        >
                          <span>Turn to Chapter 1</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : currentSpreadIndex < totalSpreads - 1 ? (
                /* ------------------------------------------------------------- */
                /* SPREAD 1+: SACRED VERSES & LINE-BY-LINE SCRIPT SPREAD         */
                /* ------------------------------------------------------------- */
                (() => {
                  const spreadVerseIndex = currentSpreadIndex - 1;
                  const startLine = spreadVerseIndex * linesPerSpread;
                  const currentLines = activeManuscript.originalText.slice(
                    startLine,
                    startLine + linesPerSpread
                  );

                  return (
                    <>
                      {/* Left Page (Verso): Original Ancient Language Script */}
                      <div
                        className={`flex-1 p-6 sm:p-10 flex flex-col justify-between relative ${currentPaper.leftPage} ${currentPaper.container}`}
                      >
                        <div className="w-full h-full border border-stone-300/40 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                          <div>
                            {/* Page Header */}
                            <div className="flex items-center justify-between border-b pb-2 mb-4 border-stone-400/30">
                              <span className="text-[10px] font-mono uppercase tracking-wider font-bold opacity-70">
                                {activeManuscript.language} • Verso
                              </span>
                              <span className="text-[10px] font-mono opacity-60">
                                Lines {startLine + 1}–{startLine + currentLines.length}
                              </span>
                            </div>

                            {/* Ancient Script Lines */}
                            <div className="space-y-4">
                              {currentLines.map((line, idx) => {
                                const absoluteLineIdx = startLine + idx;
                                const isSelected = selectedLineIndex === absoluteLineIdx;
                                return (
                                  <div
                                    key={idx}
                                    onClick={() =>
                                      handlePlayLineAudio(
                                        absoluteLineIdx,
                                        activeManuscript.englishTranslation[absoluteLineIdx] || line
                                      )
                                    }
                                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-amber-500/20 border-amber-600 shadow-xs'
                                        : `${currentPaper.lineHover} border-transparent`
                                    }`}
                                    title="Click to read line aloud"
                                  >
                                    <div className="flex items-start gap-2 justify-between">
                                      <span className="text-[9px] font-mono text-stone-500 font-bold">
                                        v.{absoluteLineIdx + 1}
                                      </span>
                                      <div
                                        className={`flex-1 font-serif text-right ${getFontSizeClass()} ${
                                          idx === 0 ? currentPaper.dropCap : ''
                                        }`}
                                        dir={
                                          activeManuscript.language.includes('Hebrew') ||
                                          activeManuscript.language.includes('Aramaic')
                                            ? 'rtl'
                                            : 'ltr'
                                        }
                                      >
                                        {line}
                                      </div>
                                      <Volume2 className="w-3.5 h-3.5 text-amber-700 shrink-0 ml-2 opacity-60 hover:opacity-100" />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Bottom Folio Stamp */}
                          <div className="text-center pt-4 border-t border-stone-300/40 text-[10px] font-mono opacity-50">
                            Folio {currentSpreadIndex * 2 - 1}v
                          </div>
                        </div>
                      </div>

                      {/* Right Page (Recto): English Translation & Bedtime Story */}
                      <div
                        className={`flex-1 p-6 sm:p-10 flex flex-col justify-between relative ${currentPaper.rightPage} ${currentPaper.container}`}
                      >
                        <div className="w-full h-full border border-stone-300/40 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                          <div>
                            {/* Page Header */}
                            <div className="flex items-center justify-between border-b pb-2 mb-4 border-stone-400/30">
                              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-800">
                                English Translation &amp; Parable
                              </span>
                              <span className="text-[10px] font-mono text-stone-500">
                                Recto
                              </span>
                            </div>

                            {/* English Lines */}
                            <div className="space-y-4">
                              {currentLines.map((_, idx) => {
                                const absoluteLineIdx = startLine + idx;
                                const trans = activeManuscript.englishTranslation[absoluteLineIdx];
                                const isSelected = selectedLineIndex === absoluteLineIdx;
                                return (
                                  <div
                                    key={idx}
                                    onClick={() => handlePlayLineAudio(absoluteLineIdx, trans)}
                                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-amber-500/20 border-amber-600 shadow-xs'
                                        : `${currentPaper.lineHover} border-transparent`
                                    }`}
                                    title="Click to hear parent bedtime audio"
                                  >
                                    <div className="flex items-baseline justify-between gap-3">
                                      <span className="text-[10px] font-mono font-bold text-amber-800">
                                        [{absoluteLineIdx + 1}]
                                      </span>
                                      <p className={`flex-1 font-serif text-left ${getFontSizeClass()} text-stone-900`}>
                                        "{trans}"
                                      </p>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handlePlayLineAudio(absoluteLineIdx, trans);
                                        }}
                                        className="p-1 rounded hover:bg-amber-200/50 text-amber-800"
                                      >
                                        <Volume2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Bottom Bedtime Story Mini Controls */}
                          <div className="pt-3 border-t border-stone-300/40 flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-1.5 text-[11px] font-serif text-stone-600">
                              <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600/20" />
                              <span>{userProfile.name}'s Reading for Child</span>
                            </div>

                            <span className="text-[10px] font-mono opacity-50">
                              Folio {currentSpreadIndex * 2}r
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()
              ) : (
                /* ------------------------------------------------------------- */
                /* LAST SPREAD: SCRIBE COLOPHON & BEDTIME STORY DEDICATION VAULT */
                /* ------------------------------------------------------------- */
                <>
                  <div
                    className={`flex-1 p-6 sm:p-10 flex flex-col justify-between items-center text-center relative ${currentPaper.leftPage} ${currentPaper.container}`}
                  >
                    <div className="w-full h-full border-2 border-dashed border-stone-400/40 rounded-xl p-6 flex flex-col items-center justify-between">
                      <span className="text-[10px] font-mono tracking-widest uppercase text-stone-500">
                        SCRIBE COLOPHON
                      </span>

                      <div className="my-auto space-y-3">
                        <div className="w-16 h-16 rounded-full bg-amber-200 border-2 border-amber-600 mx-auto flex items-center justify-center text-2xl">
                          <span>🕊️</span>
                        </div>
                        <h4 className="font-serif font-bold text-lg text-stone-900">
                          The End of the Book
                        </h4>
                        <p className="text-xs font-serif italic text-stone-700 max-w-xs">
                          "He who preserves the sacred word of the righteous shall walk in perpetual light."
                        </p>
                      </div>

                      <div className="text-[10px] font-mono text-stone-500">
                        Archivum Apostolicum • Vatican Secret Archive
                      </div>
                    </div>
                  </div>

                  <div
                    className={`flex-1 p-6 sm:p-10 flex flex-col justify-between relative ${currentPaper.rightPage} ${currentPaper.container}`}
                  >
                    <div className="w-full h-full border-2 border-dashed border-stone-400/40 rounded-xl p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 border-b border-stone-300 pb-2 mb-3">
                          <Moon className="w-4 h-4 text-indigo-600" />
                          <h5 className="font-serif font-bold text-xs text-stone-900">
                            Parent Bedtime Voice Dedication
                          </h5>
                        </div>

                        <div className="p-3 bg-white/70 rounded-xl border border-stone-200 text-xs space-y-2 mb-3">
                          <div className="text-[11px] text-stone-600 italic">
                            "{userProfile.bedtimeGreeting || 'Read with eternal love for bedtime.'}"
                          </div>
                          <div className="text-[10px] font-mono text-stone-500">
                            Reader: <strong className="text-amber-900">{userProfile.name}</strong> • For: <strong className="text-rose-700">{userProfile.childName || 'Child'}</strong>
                          </div>
                        </div>

                        <p className="text-xs text-stone-600 font-serif leading-relaxed">
                          Your voice recordings are sealed within this digital codex. Whenever your child opens this book, your voice will read every sacred chapter to them.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-stone-300 flex items-center justify-between">
                        <button
                          onClick={() => setCurrentSpreadIndex(0)}
                          className="px-3 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-serif font-bold transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Return to Beginning</span>
                        </button>

                        <button
                          onClick={handleCloseBook}
                          className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-black text-white text-xs font-serif font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                        >
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Close Book Cover</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* BOTTOM BOOK NAVIGATION BAR (Previous / Next Page Buttons & Audio Status) */}
            <footer className="w-full flex flex-wrap items-center justify-between gap-3 px-2 text-stone-300 z-10">
              {/* Previous Page Button */}
              <button
                onClick={handlePrevPage}
                disabled={currentSpreadIndex === 0}
                id="book-prev-page-btn"
                className={`px-4 py-2 rounded-xl text-xs font-serif font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                  currentSpreadIndex === 0
                    ? 'opacity-30 cursor-not-allowed border-stone-800 bg-stone-900 text-stone-500'
                    : 'bg-stone-900 hover:bg-stone-800 text-amber-300 border-amber-500/40 shadow-md hover:scale-105'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Page</span>
              </button>

              {/* Center Audio Status & Live Wave Indicator */}
              <div className="flex items-center gap-2 text-xs font-mono bg-stone-900/90 px-3.5 py-1.5 rounded-full border border-stone-800 text-stone-300 shadow-inner">
                {isPlayingAudio ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span className="text-amber-300 font-bold truncate max-w-xs">
                      {audioStatus}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="truncate max-w-xs">{audioStatus}</span>
                  </>
                )}
              </div>

              {/* Next Page Button */}
              <button
                onClick={handleNextPage}
                disabled={currentSpreadIndex === totalSpreads - 1}
                id="book-next-page-btn"
                className={`px-4 py-2 rounded-xl text-xs font-serif font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                  currentSpreadIndex === totalSpreads - 1
                    ? 'opacity-30 cursor-not-allowed border-stone-800 bg-stone-900 text-stone-500'
                    : 'bg-stone-900 hover:bg-stone-800 text-amber-300 border-amber-500/40 shadow-md hover:scale-105'
                }`}
              >
                <span>Next Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
};
