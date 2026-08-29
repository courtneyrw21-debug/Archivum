import React, { useState, useEffect, useCallback } from 'react';
import { MANUSCRIPTS } from './data/manuscripts';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ManuscriptViewer } from './components/ManuscriptViewer';
import { TtsController } from './components/TtsController';
import { AiAnalysisPanel } from './components/AiAnalysisPanel';
import { TutorialFooter } from './components/TutorialFooter';
import { ExportModal } from './components/ExportModal';
import { ScottishRuinCastleVR } from './components/ScottishRuinCastleVR';
import { BookOfEnochExhibition } from './components/BookOfEnochExhibition';
import { CodexAR } from './components/CodexAR';
import { CodexMuseumPro } from './components/CodexMuseumPro';
import { EnochianQabalahArchive } from './components/EnochianQabalahArchive';
import { VaticanArchive3DWorld } from './components/VaticanArchive3DWorld';
import { RotundaVictorianLibrary } from './components/RotundaVictorianLibrary';
import { ManuscriptMapStage } from './components/ManuscriptMap/ManuscriptMapStage';
import { PortalVortexOverlay, triggerPortalTransition } from './components/PortalVortexOverlay';
import { SeekerSanctumModal } from './components/SeekerSanctumModal';
import { SeekerOmnisearchModal, SearchResultItem } from './components/SeekerOmnisearchModal';
import { AiScholarOracleModal } from './components/AiScholarOracleModal';
import { SEEKER_CLEARANCE_ROLES } from './data/seekerRoles';
import { SeekerClearanceId, SeekerClearanceRole, SeekerJournalEntry, SeekerBookmark, SeekerProgressionStats, AppViewType } from './types';
import { HERALDRY_BADGES, calculateSeekerProgress } from './data/seekerHeraldry';
import { playPortalWarpSound } from './utils/portalAudio';
import { CanvasResolutionDiagnostic } from './components/CanvasResolutionDiagnostic';
import { loadUserVoiceProfile, loadUserVoiceRecordings } from './utils/voiceUtils';

const INITIAL_JOURNAL_ENTRIES: SeekerJournalEntry[] = [
  {
    id: 'entry-1',
    timestamp: Date.now() - 86400000 * 2,
    dateStr: 'Oct 14, 2024',
    title: '4Q201 Fragmentary Aramaic Transcription Review',
    category: 'Paleography',
    content:
      'Examined Cave 4 Dead Sea Scroll fragments of the Book of Enoch. The paleo-Aramaic square cursive indicates a 2nd century BCE Essene scribal hand. Column II lines 1-6 distinctly corroborate the Watcher descent upon Mount Hermon as preserved in the Ethiopian Ge’ez canonical text.',
    tags: ['4Q201', 'Qumran', 'Aramaic', 'Mount Hermon']
  },
  {
    id: 'entry-2',
    timestamp: Date.now() - 86400000,
    dateStr: 'Nov 03, 2024',
    title: 'Tree of Life 32 Paths of Wisdom & Metatron Alignment',
    category: 'Qabalah',
    content:
      'Harmonized the 10 Sephirot of Briah with the 72 Shem HaMephorash angel invocations from Exodus 14:19-21. Enoch’s transformation into Metatron (Prince of the Countenance) bridges the path between Kether and Chokmah.',
    tags: ['Tree of Life', 'Metatron', 'Shem HaMephorash', 'Merkabah']
  },
  {
    id: 'entry-3',
    timestamp: Date.now(),
    dateStr: 'Today',
    title: 'Vatican Secret Archive 5-Hall Cartography Audit',
    category: 'Vatican Vault',
    content:
      'Mapped the five cardinal wings of the Vatican Grand Library. The rolling ladder mechanisms on the north and east tiers offer uninterrupted inspection of uncial Greek codices, Papal Bulls, and early Renaissance hermetic tractates.',
    tags: ['Vatican Vault', 'Grand Library', 'Archivus', 'Paleography']
  }
];

const INITIAL_BOOKMARKS: SeekerBookmark[] = [
  {
    id: 'bm-1',
    title: '4Q201 Book of Enoch',
    subtitle: 'Dead Sea Scroll • Cave 4 Qumran',
    category: 'manuscript',
    view: 'workspace',
    referenceId: 'book-of-enoch-4q201',
    timestamp: Date.now() - 3600000,
    isFavorite: true,
    tags: ['Primary Source', 'Qumran', 'Paleography'],
    notes: 'Key fragmentary witness to Watcher mythology; essential for dissertation column 2 analysis.'
  },
  {
    id: 'bm-2',
    title: 'Rotunda of the Living Word',
    subtitle: 'Archivum Apostolicum Central Chamber',
    category: 'vatican-room',
    view: 'vatican-archive',
    referenceId: 'center',
    timestamp: Date.now() - 7200000,
    isFavorite: true,
    tags: ['Vatican Vault', 'Primary Source'],
    notes: 'Central access point for papal bulls and Greek uncial codices.'
  },
  {
    id: 'bm-3',
    title: 'Mount Hermon Watcher Oath',
    subtitle: 'Truth Map Digital Exhibition',
    category: 'exhibit',
    view: 'enoch-exhibition',
    referenceId: 'exhibit-hermon',
    timestamp: Date.now() - 10800000,
    isFavorite: false,
    tags: ['Cosmology', 'Angelic Hierarchy'],
    notes: 'Topographic coordinates of the angelic pact.'
  },
  {
    id: 'bm-4',
    title: 'Great Isaiah Scroll (1QIsaᵃ)',
    subtitle: 'Complete 54-Column Isaiah Scroll',
    category: 'manuscript',
    view: 'workspace',
    referenceId: '1qisa-a',
    timestamp: Date.now() - 14400000,
    isFavorite: true,
    tags: ['Primary Source', 'Hebrew Scripture'],
    notes: 'Oldest complete biblical book in existence.'
  }
];

export default function App() {
  const [selectedManuscriptId, setSelectedManuscriptId] = useState<string>('book-of-enoch-4q201');
  const [selectedLineIndex, setSelectedLineIndex] = useState<number | null>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [accessibilityMode, setAccessibilityMode] = useState<boolean>(true);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<AppViewType>('vatican-archive');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return false;
  });

  // Seeker State
  const [seekerRoleId, setSeekerRoleId] = useState<SeekerClearanceId>(() => {
    const saved = localStorage.getItem('seeker_clearance_role_id');
    return (saved as SeekerClearanceId) || 'apostolic-archivist';
  });
  const [isSeekerSanctumOpen, setIsSeekerSanctumOpen] = useState<boolean>(false);
  const [isSeekerOmnisearchOpen, setIsSeekerOmnisearchOpen] = useState<boolean>(false);
  const [isAiScholarOpen, setIsAiScholarOpen] = useState<boolean>(false);
  const [activeInkBlotCategoryFilter, setActiveInkBlotCategoryFilter] = useState<string>(() => {
    try {
      return localStorage.getItem('codex_active_ink_blot_category_filter') || 'all';
    } catch {
      return 'all';
    }
  });

  const handleSelectInkBlotCategoryFilter = (category: string) => {
    setActiveInkBlotCategoryFilter(category);
    try {
      localStorage.setItem('codex_active_ink_blot_category_filter', category);
    } catch (e) {
      console.warn('Failed to save active category filter', e);
    }
  };

  const [journalEntries, setJournalEntries] = useState<SeekerJournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('seeker_journal_entries');
      return saved ? JSON.parse(saved) : INITIAL_JOURNAL_ENTRIES;
    } catch {
      return INITIAL_JOURNAL_ENTRIES;
    }
  });

  const [bookmarks, setBookmarks] = useState<SeekerBookmark[]>(() => {
    try {
      const saved = localStorage.getItem('seeker_bookmarks');
      return saved ? JSON.parse(saved) : INITIAL_BOOKMARKS;
    } catch {
      return INITIAL_BOOKMARKS;
    }
  });

  // Seeker Progression & Heraldry State
  const [progressionStats, setProgressionStats] = useState<SeekerProgressionStats>(() => {
    try {
      const saved = localStorage.getItem('seeker_progression_stats');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      viewsVisited: ['vatican-archive', 'enoch-exhibition'],
      hallsVisited: ['center', 'east-qumran', 'north-enoch'],
      journalCount: INITIAL_JOURNAL_ENTRIES.length,
      journalCategories: ['Paleography', 'Qabalah', 'Vatican Vault'],
      bookmarksCount: INITIAL_BOOKMARKS.length,
      bookmarkCategories: ['manuscript', 'vatican-room', 'exhibit'],
      ttsListenedCount: 2,
      spectralModesUsed: ['natural', 'infrared', 'ultraviolet'],
      dossierExportedCount: 1,
      pinnedBadgeId: 'badge-vatican-pilgrim',
      unlockedBadgeIds: ['badge-vatican-pilgrim', 'badge-first-bookmark', 'badge-scribe-initiate'],
      totalXp: 380
    };
  });

  useEffect(() => {
    localStorage.setItem('seeker_clearance_role_id', seekerRoleId);
  }, [seekerRoleId]);

  useEffect(() => {
    localStorage.setItem('seeker_journal_entries', JSON.stringify(journalEntries));
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem('seeker_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('seeker_progression_stats', JSON.stringify(progressionStats));
  }, [progressionStats]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K or '/' to open Omnisearch when not in input
      if (
        (e.key === 'k' && (e.metaKey || e.ctrlKey)) ||
        (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName))
      ) {
        e.preventDefault();
        setIsSeekerOmnisearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSeekerOmnisearchOpen(false);
        setIsSeekerSanctumOpen(false);
        setIsExportOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeRole: SeekerClearanceRole = SEEKER_CLEARANCE_ROLES[seekerRoleId] || SEEKER_CLEARANCE_ROLES['apostolic-archivist'];

  const currentManuscript =
    MANUSCRIPTS.find((m) => m.id === selectedManuscriptId) || MANUSCRIPTS[0];

  const handleNavigateView = (
    view: AppViewType,
    customTitle?: string
  ) => {
    const viewTitles: Record<string, { title: string; subtitle: string; color: string }> = {
      'vatican-archive': {
        title: 'Entering Archivum Secretum Apostolicum',
        subtitle: 'The Sovereign Papal Secret Vault • 85 km of Ancient Sacred Codices',
        color: '#d4af37'
      },
      'rotunda': {
        title: 'Entering Ashworth Memorial Rotunda',
        subtitle: 'Victorian 4-Chamber Library Sanctuary • Marble Atrium & Stacks',
        color: '#c4a46a'
      },
      'enoch-exhibition': {
        title: 'Entering Truth Map Exhibition',
        subtitle: 'Unveiling Enochian cosmology, angelic hierarchies, and Qumran scrolls',
        color: '#d4af37'
      },
      'manuscript-map': {
        title: 'Entering World Manuscript Cartography',
        subtitle: 'Pin-Pointing Ancient Codices & Discovery Sites on Google Maps • Giving Glory to YAWH',
        color: '#d97706'
      },
      'castle-vr': {
        title: 'Entering Scottish VR Sanctuary',
        subtitle: 'Dimensional 3D immersion with sacred text pillars and atmospheric effects',
        color: '#f59e0b'
      },
      'codex-museum': {
        title: 'Entering The Codex Museum Pro',
        subtitle: '6 Dimensional Wings • Spatial Audio • 2D Floor Plan Navigation',
        color: '#d4af37'
      },
      'codex-ar': {
        title: 'Entering Codex AR Portal',
        subtitle: 'Projecting sacred codices directly into your physical space',
        color: '#00d9ff'
      },
      'enochian-archive': {
        title: 'Entering Enochian & Qabalah Archive',
        subtitle: 'Tree of Life • Shem HaMephorash • Dee & Kelley System • Watchtowers',
        color: '#a855f7'
      },
      'workspace': {
        title: 'Entering Paleography Workspace',
        subtitle: 'Interactive line-by-line transcription, Google Cloud TTS, and AI analysis',
        color: '#6366f1'
      }
    };

    const targetInfo = viewTitles[view] || {
      title: customTitle || 'Warping Coordinates',
      subtitle: 'Traversing sacred dimensions...',
      color: '#d4af37'
    };

    triggerPortalTransition(targetInfo);
    setActiveView(view);

    // Track views in progression stats
    setProgressionStats((prev) => {
      if (prev.viewsVisited.includes(view)) return prev;
      const nextViews = [...prev.viewsVisited, view];
      const updated = {
        ...prev,
        viewsVisited: nextViews
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  const handleSelectManuscript = (id: string) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setSelectedManuscriptId(id);
    setSelectedLineIndex(0);
    const ms = MANUSCRIPTS.find((m) => m.id === id);
    triggerPortalTransition({
      title: `Attuning to ${ms?.title || 'Manuscript'}`,
      subtitle: `${ms?.origin || 'Ancient'} • ${ms?.date || 'Preserved Codex'}`,
      color: '#6366f1'
    });
    handleNavigateView('workspace');
  };

  const handleSelectLine = (index: number) => {
    setSelectedLineIndex(index);
  };

  const handlePlayLine = (text: string, index: number) => {
    setSelectedLineIndex(index);

    // Track TTS in progression stats
    setProgressionStats((prev) => {
      const updated = {
        ...prev,
        ttsListenedCount: prev.ttsListenedCount + 1
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });

    // Check if user has a direct recorded voice clip for this line
    const recordings = loadUserVoiceRecordings();
    const matchingRec = recordings.find(
      (r) => r.manuscriptId === currentManuscript.id && r.lineIndex === index
    );

    if (matchingRec && matchingRec.audioBlobUrl) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      const audio = new Audio(matchingRec.audioBlobUrl);
      setIsPlaying(true);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => setIsPlaying(false);
      audio.play().catch(() => {
        setIsPlaying(false);
      });
      return;
    }

    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const userVoice = loadUserVoiceProfile();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = userVoice.speed || 0.95;
    utterance.pitch = userVoice.pitch || 1.0;

    if (userVoice.systemVoiceURI) {
      const voices = window.speechSynthesis.getVoices();
      const match = voices.find((v) => v.voiceURI === userVoice.systemVoiceURI);
      if (match) {
        utterance.voice = match;
      }
    }

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleOpenAIStudio = () => {
    window.open('https://aistudio.google.com', '_blank');
  };

  const handleOpenEnochManuscript = () => {
    handleSelectManuscript('book-of-enoch-4q201');
  };

  // Seeker Journal Handlers
  const handleAddJournalEntry = (entry: Omit<SeekerJournalEntry, 'id' | 'timestamp' | 'dateStr'>) => {
    const newEntry: SeekerJournalEntry = {
      ...entry,
      id: `entry-${Date.now()}`,
      timestamp: Date.now(),
      dateStr: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    const nextEntries = [newEntry, ...journalEntries];
    setJournalEntries(nextEntries);

    // Update progression stats
    setProgressionStats((prev) => {
      const categories = Array.from(new Set([...prev.journalCategories, newEntry.category]));
      const updated = {
        ...prev,
        journalCount: nextEntries.length,
        journalCategories: categories
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  const handleDeleteJournalEntry = (id: string) => {
    const nextEntries = journalEntries.filter((e) => e.id !== id);
    setJournalEntries(nextEntries);

    setProgressionStats((prev) => {
      const categories = Array.from(new Set(nextEntries.map((n) => n.category)));
      const updated = {
        ...prev,
        journalCount: nextEntries.length,
        journalCategories: categories
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  // Seeker Bookmark Handlers
  const handleAddBookmark = (bm: Omit<SeekerBookmark, 'id' | 'timestamp'>) => {
    const existing = bookmarks.find((b) => b.referenceId === bm.referenceId);
    let nextBookmarks: SeekerBookmark[];
    if (existing) {
      // Toggle off
      nextBookmarks = bookmarks.filter((b) => b.referenceId !== bm.referenceId);
      setBookmarks(nextBookmarks);
    } else {
      const newBookmark: SeekerBookmark = {
        ...bm,
        id: `bm-${Date.now()}`,
        timestamp: Date.now()
      };
      nextBookmarks = [newBookmark, ...bookmarks];
      setBookmarks(nextBookmarks);
      playPortalWarpSound('seal');
    }

    setProgressionStats((prev) => {
      const categories = Array.from(new Set(nextBookmarks.map((b) => b.category)));
      const updated = {
        ...prev,
        bookmarksCount: nextBookmarks.length,
        bookmarkCategories: categories
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  const handleRemoveBookmark = (id: string) => {
    const nextBookmarks = bookmarks.filter((b) => b.id !== id);
    setBookmarks(nextBookmarks);

    setProgressionStats((prev) => {
      const categories = Array.from(new Set(nextBookmarks.map((b) => b.category)));
      const updated = {
        ...prev,
        bookmarksCount: nextBookmarks.length,
        bookmarkCategories: categories
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  const handleUpdateBookmarks = (newBookmarks: SeekerBookmark[]) => {
    setBookmarks(newBookmarks);
    setProgressionStats((prev) => {
      const categories = Array.from(new Set(newBookmarks.map((b) => b.category)));
      const updated = {
        ...prev,
        bookmarksCount: newBookmarks.length,
        bookmarkCategories: categories
      };
      const recalculated = calculateSeekerProgress(updated);
      return {
        ...updated,
        totalXp: recalculated.totalXp,
        unlockedBadgeIds: recalculated.unlockedBadges.map((b) => b.id)
      };
    });
  };

  const handleToggleFavoriteBookmark = (id: string) => {
    const updated = bookmarks.map((b) =>
      b.id === id ? { ...b, isFavorite: !b.isFavorite } : b
    );
    handleUpdateBookmarks(updated);
  };

  const handleAddTagToBookmark = (id: string, tag: string) => {
    const updated = bookmarks.map((b) => {
      if (b.id !== id) return b;
      const currentTags = b.tags || [];
      if (currentTags.includes(tag)) return b;
      return { ...b, tags: [...currentTags, tag] };
    });
    handleUpdateBookmarks(updated);
  };

  const handleRemoveTagFromBookmark = (id: string, tag: string) => {
    const updated = bookmarks.map((b) => {
      if (b.id !== id) return b;
      const currentTags = b.tags || [];
      return { ...b, tags: currentTags.filter((t) => t !== tag) };
    });
    handleUpdateBookmarks(updated);
  };

  const handleUpdateBookmarkNotes = (id: string, notes: string) => {
    const updated = bookmarks.map((b) =>
      b.id === id ? { ...b, notes } : b
    );
    handleUpdateBookmarks(updated);
  };

  const handleAddCustomBookmark = (bm: Omit<SeekerBookmark, 'id' | 'timestamp'>) => {
    const newBookmark: SeekerBookmark = {
      ...bm,
      id: `bm-${Date.now()}`,
      timestamp: Date.now()
    };
    const nextBookmarks = [newBookmark, ...bookmarks];
    handleUpdateBookmarks(nextBookmarks);
  };

  const handlePinBadge = (badgeId: string) => {
    setProgressionStats((prev) => ({
      ...prev,
      pinnedBadgeId: badgeId
    }));
  };

  const handleNavigateBookmark = (bookmark: SeekerBookmark) => {
    if (bookmark.view === 'workspace' && bookmark.referenceId) {
      handleSelectManuscript(bookmark.referenceId);
    } else {
      handleNavigateView(bookmark.view, bookmark.title);
    }
  };

  const handleNavigateSearchResult = (item: SearchResultItem) => {
    if (item.view === 'workspace' && item.referenceId) {
      handleSelectManuscript(item.referenceId);
    } else {
      handleNavigateView(item.view, item.title);
    }
  };

  return (
    <div
      id="archivelens-root-app"
      className={`flex flex-col h-[100dvh] h-screen max-h-[100dvh] w-full max-w-full bg-[#f8fafc] font-sans overflow-hidden text-stone-900 relative ${
        accessibilityMode ? 'selection:bg-slate-300 selection:text-stone-900' : ''
      }`}
    >
      {/* Subtle Ambient Illumination Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-slate-200/50 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 right-0 w-80 h-80 bg-stone-200/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Bar */}
      <Header
        onOpenExport={() => setIsExportOpen(true)}
        accessibilityMode={accessibilityMode}
        onToggleAccessibility={() => setAccessibilityMode(!accessibilityMode)}
        activeView={activeView}
        onToggleView={handleNavigateView}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenSeekerSanctum={() => setIsSeekerSanctumOpen(true)}
        onOpenOmnisearch={() => setIsSeekerOmnisearchOpen(true)}
        onOpenAiScholar={() => setIsAiScholarOpen(true)}
        activeRoleTitle={activeRole.title}
        activeRoleEmoji={activeRole.sealEmoji}
      />

      {/* Main Workspace Layout */}
      <div className="flex flex-1 min-h-0 min-w-0 w-full max-w-full overflow-hidden relative z-10">
        {/* Left Navigation Sidebar (Collapsible) */}
        {isSidebarOpen && (
          <Sidebar
            manuscripts={MANUSCRIPTS}
            selectedId={selectedManuscriptId}
            onSelectManuscript={handleSelectManuscript}
            onOpenAIStudio={handleOpenAIStudio}
            onOpenManuscriptMap={() => handleNavigateView('manuscript-map')}
            isManuscriptMapActive={activeView === 'manuscript-map'}
            onOpenVaticanArchive={() => handleNavigateView('vatican-archive')}
            isVaticanArchiveActive={activeView === 'vatican-archive'}
            onOpenRotunda={() => handleNavigateView('rotunda')}
            isRotundaActive={activeView === 'rotunda'}
            onOpenCastleVR={() => handleNavigateView('castle-vr')}
            isCastleVRActive={activeView === 'castle-vr'}
            onOpenCodexAR={() => handleNavigateView('codex-ar')}
            isCodexARActive={activeView === 'codex-ar'}
            onOpenCodexMuseum={() => handleNavigateView('codex-museum')}
            isCodexMuseumActive={activeView === 'codex-museum'}
            onOpenEnochExhibition={() => handleNavigateView('enoch-exhibition')}
            isEnochActive={activeView === 'enoch-exhibition'}
            onOpenEnochianArchive={() => handleNavigateView('enochian-archive')}
            isEnochianArchiveActive={activeView === 'enochian-archive'}
            onCloseSidebar={() => setIsSidebarOpen(false)}
            activeRole={activeRole}
            onOpenSeekerSanctum={() => setIsSeekerSanctumOpen(true)}
            onOpenOmnisearch={() => setIsSeekerOmnisearchOpen(true)}
          />
        )}

        {/* Center Main Stage */}
        <main
          id="main-content-viewport"
          className={`flex-1 min-h-0 min-w-0 w-full max-w-full flex flex-col transition-all duration-300 ${
            activeView === 'vatican-archive' || activeView === 'rotunda' || activeView === 'castle-vr' || activeView === 'codex-ar' || activeView === 'codex-museum' || activeView === 'enochian-archive' || activeView === 'manuscript-map'
              ? 'p-0 bg-[#f8fafc] overflow-hidden'
              : activeView === 'enoch-exhibition'
              ? 'p-0 bg-[#f8fafc] overflow-y-auto'
              : 'p-2 sm:p-4 md:p-6 bg-[#f8fafc] gap-6 overflow-y-auto'
          }`}
        >
          {activeView === 'rotunda' ? (
            /* Victorian Ashworth Memorial Rotunda 3D Library */
            <div className="flex-1 w-full h-full min-h-0 flex flex-col relative overflow-hidden">
              <RotundaVictorianLibrary
                onNavigateView={(v) => handleNavigateView(v)}
              />
            </div>
          ) : activeView === 'manuscript-map' ? (
            /* Google Maps Global Manuscript Discovery & Origins Map */
            <div className="flex-1 w-full h-full min-h-0 flex flex-col relative overflow-hidden">
              <ManuscriptMapStage
                onSelectManuscript={(id) => {
                  setSelectedManuscriptId(id);
                  handleNavigateView('workspace');
                }}
                onOpenExhibition={() => handleNavigateView('enoch-exhibition')}
                onOpenGrandLibrary={() => handleNavigateView('vatican-archive')}
                onOpenCastleVR={() => handleNavigateView('castle-vr')}
                onOpenCodexMuseum={() => handleNavigateView('codex-museum')}
                onOpenEnochianArchive={() => handleNavigateView('enochian-archive')}
              />
            </div>
          ) : activeView === 'vatican-archive' ? (
            /* The 3D Vatican Secret Archive World */
            <div className="flex-1 w-full h-full min-h-0 flex flex-col relative overflow-hidden">
              <VaticanArchive3DWorld
                onClose={() => handleNavigateView('enoch-exhibition')}
                onWarpView={(view, title) => handleNavigateView(view, title)}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              />
            </div>
          ) : activeView === 'enoch-exhibition' ? (
            /* The Book of Enoch Truth Map Digital Exhibition */
            <BookOfEnochExhibition
              onLaunchGrandLibrary={() => handleNavigateView('vatican-archive')}
              onLaunchManuscriptMap={() => handleNavigateView('manuscript-map')}
              onLaunchVR={() => handleNavigateView('castle-vr')}
              onLaunchAR={() => handleNavigateView('codex-ar')}
              onLaunchMuseum={() => handleNavigateView('codex-museum')}
              onLaunchArchive={() => handleNavigateView('enochian-archive')}
              onOpenManuscriptWorkspace={() => handleNavigateView('workspace')}
              onSelectEnochManuscript={handleOpenEnochManuscript}
            />
          ) : activeView === 'enochian-archive' ? (
            /* Consolidated Enochian & Qabalah Archive */
            <div className="flex-1 w-full h-full min-h-0 relative overflow-hidden">
              <EnochianQabalahArchive
                onBackToExhibition={() => handleNavigateView('enoch-exhibition')}
                onLaunchVR={() => handleNavigateView('castle-vr')}
              />
            </div>
          ) : activeView === 'codex-museum' ? (
            /* The Codex Museum Pro • 6 Rooms VR/AR */
            <div className="flex-1 w-full h-full min-h-0 relative overflow-hidden">
              <CodexMuseumPro
                onClose={() => handleNavigateView('enoch-exhibition')}
                onLaunchAR={() => handleNavigateView('codex-ar')}
              />
            </div>
          ) : activeView === 'codex-ar' ? (
            /* Codex AR • Place Manuscripts in Your World */
            <div className="flex-1 w-full h-full min-h-0 relative overflow-hidden">
              <CodexAR
                onClose={() => handleNavigateView('enoch-exhibition')}
                onOpenWorkspace={(id) => {
                  if (id) setSelectedManuscriptId(id);
                  handleNavigateView('workspace');
                }}
              />
            </div>
          ) : activeView === 'castle-vr' ? (
            /* 3D / VR Scottish Ruin Castle Sanctuary Stage */
            <div className="flex-1 w-full h-full min-h-0 flex flex-col relative overflow-hidden">
              <ScottishRuinCastleVR
                onClose={() => handleNavigateView('enoch-exhibition')}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              />
            </div>
          ) : (
            /* Standard Paleography Workspace Layout */
            <>
              {/* Workspace Navigation Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-stone-200 shadow-sm text-stone-900">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleNavigateView('enoch-exhibition')}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-semibold text-stone-700 border border-stone-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>← Exhibition</span>
                  </button>
                  <div className="h-4 w-px bg-stone-200 hidden sm:block" />
                  <div>
                    <h2 className="font-serif font-bold text-sm md:text-base text-stone-900 truncate max-w-[280px] sm:max-w-md">
                      {currentManuscript.title}
                    </h2>
                    <p className="text-[10px] text-stone-500 font-mono">
                      {currentManuscript.shelfmark} • {currentManuscript.date} • {currentManuscript.language}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNavigateView('vatican-archive')}
                    className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <span>Grand Library (3D) →</span>
                  </button>
                </div>
              </div>

              {/* Main Grid: Manuscript Viewer (2 cols) & Controls / Analysis (1 col) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 items-start">
                {/* Primary Manuscript Viewer */}
                <ManuscriptViewer
                  manuscript={currentManuscript}
                  activeLineIndex={selectedLineIndex}
                  onSelectLine={handleSelectLine}
                  onPlayLine={handlePlayLine}
                  isPlaying={isPlaying}
                  onSaveToJournal={(entry) => handleAddJournalEntry(entry)}
                  activeCategoryFilter={activeInkBlotCategoryFilter}
                  onSelectCategoryFilter={handleSelectInkBlotCategoryFilter}
                />

                {/* Right Column: Google Cloud TTS & AI Analysis */}
                <section className="flex flex-col gap-6 w-full">
                  {/* Google Cloud TTS Controller */}
                  <TtsController
                    currentManuscript={currentManuscript}
                    selectedLineIndex={selectedLineIndex}
                    onPlayStateChange={setIsPlaying}
                  />

                  {/* AI Paleography Analysis */}
                  <AiAnalysisPanel
                    manuscript={currentManuscript}
                    selectedLineIndex={selectedLineIndex}
                    onOpenAiScholar={() => setIsAiScholarOpen(true)}
                  />
                </section>
              </div>

              {/* Bottom Dark Card: Tutorial Resource & AI Studio Link */}
              <TutorialFooter />
            </>
          )}
        </main>
      </div>

      {/* AI Archival Scholar Oracle Modal */}
      <AiScholarOracleModal
        isOpen={isAiScholarOpen}
        onClose={() => setIsAiScholarOpen(false)}
        selectedManuscript={currentManuscript}
        selectedLineIndex={selectedLineIndex}
        onSaveToJournal={(title, category, content) =>
          handleAddJournalEntry({
            title,
            category,
            content,
            tags: ['AI Scholar', 'Gemini 3.7', currentManuscript.shelfmark]
          })
        }
      />

      {/* Seeker Sanctum Modal */}
      <SeekerSanctumModal
        isOpen={isSeekerSanctumOpen}
        onClose={() => setIsSeekerSanctumOpen(false)}
        activeRole={activeRole}
        onSelectRole={(roleId) => setSeekerRoleId(roleId)}
        journalEntries={journalEntries}
        onAddJournalEntry={handleAddJournalEntry}
        onDeleteJournalEntry={handleDeleteJournalEntry}
        bookmarks={bookmarks}
        onRemoveBookmark={handleRemoveBookmark}
        onUpdateBookmarks={handleUpdateBookmarks}
        onToggleFavoriteBookmark={handleToggleFavoriteBookmark}
        onAddTagToBookmark={handleAddTagToBookmark}
        onRemoveTagFromBookmark={handleRemoveTagFromBookmark}
        onUpdateBookmarkNotes={handleUpdateBookmarkNotes}
        onAddCustomBookmark={handleAddCustomBookmark}
        onNavigateBookmark={handleNavigateBookmark}
        onOpenOmnisearch={() => setIsSeekerOmnisearchOpen(true)}
        accessibilityMode={accessibilityMode}
        onToggleAccessibility={() => setAccessibilityMode(!accessibilityMode)}
        progressionStats={progressionStats}
        onPinBadge={handlePinBadge}
        onNavigateView={handleNavigateView}
        onNavigateManuscript={(msId, lineIdx) => {
          handleSelectManuscript(msId);
          if (lineIdx !== undefined && lineIdx !== null) {
            handleSelectLine(lineIdx);
          }
        }}
        activeInkBlotCategoryFilter={activeInkBlotCategoryFilter}
        onSelectInkBlotCategoryFilter={handleSelectInkBlotCategoryFilter}
      />

      {/* Seeker Omnisearch Modal */}
      <SeekerOmnisearchModal
        isOpen={isSeekerOmnisearchOpen}
        onClose={() => setIsSeekerOmnisearchOpen(false)}
        onNavigateResult={handleNavigateSearchResult}
        onAddBookmark={handleAddBookmark}
        bookmarkedIds={bookmarks.map((b) => `ms-${b.referenceId}`)}
      />

      {/* Research Dossier Export Modal */}
      <ExportModal
        manuscript={currentManuscript}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      {/* Global Dimensional Portal.js Vortex Overlay */}
      <PortalVortexOverlay />

      {/* Toggleable High-DPI Canvas Resolution & Scaling Diagnostic Overlay */}
      <CanvasResolutionDiagnostic />
    </div>
  );
}

