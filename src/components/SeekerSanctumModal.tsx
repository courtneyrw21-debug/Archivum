import React, { useState } from 'react';
import {
  SeekerClearanceRole,
  SeekerClearanceId,
  SeekerJournalEntry,
  SeekerBookmark,
  SeekerProgressionStats,
  HeraldryBadge,
  HeraldryBadgeCategory
} from '../types';
import { SEEKER_CLEARANCE_ROLES } from '../data/seekerRoles';
import { HERALDRY_BADGES, calculateSeekerProgress, getBadgeProgressMetricCurrent } from '../data/seekerHeraldry';
import { ArchivalHeraldryBadge } from './ArchivalHeraldryBadge';
import { BookmarksManager } from './BookmarksManager';
import { InkBlotGalleryTab } from './InkBlotGalleryTab';
import { playPortalWarpSound } from '../utils/portalAudio';
import {
  X,
  Shield,
  BookOpen,
  Bookmark,
  Sparkles,
  Volume2,
  VolumeX,
  Sliders,
  FileText,
  Download,
  Plus,
  Trash2,
  Check,
  Compass,
  ArrowRight,
  Key,
  Flame,
  Award,
  Search,
  ExternalLink,
  Pin,
  Lock,
  Unlock,
  CheckCircle2,
  Scroll,
  Crown,
  Printer,
  ChevronRight,
  PenTool
} from 'lucide-react';

interface SeekerSanctumModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeRole: SeekerClearanceRole;
  onSelectRole: (roleId: SeekerClearanceId) => void;
  journalEntries: SeekerJournalEntry[];
  onAddJournalEntry: (entry: Omit<SeekerJournalEntry, 'id' | 'timestamp' | 'dateStr'>) => void;
  onDeleteJournalEntry: (id: string) => void;
  bookmarks: SeekerBookmark[];
  onRemoveBookmark: (id: string) => void;
  onUpdateBookmarks?: (bookmarks: SeekerBookmark[]) => void;
  onToggleFavoriteBookmark?: (id: string) => void;
  onAddTagToBookmark?: (id: string, tag: string) => void;
  onRemoveTagFromBookmark?: (id: string, tag: string) => void;
  onUpdateBookmarkNotes?: (id: string, notes: string) => void;
  onAddCustomBookmark?: (bookmark: Omit<SeekerBookmark, 'id' | 'timestamp'>) => void;
  onNavigateBookmark: (bookmark: SeekerBookmark) => void;
  onOpenOmnisearch: () => void;
  accessibilityMode: boolean;
  onToggleAccessibility: () => void;
  progressionStats: SeekerProgressionStats;
  onPinBadge: (badgeId: string) => void;
  onNavigateView?: (
    view: 'vatican-archive' | 'enoch-exhibition' | 'castle-vr' | 'codex-ar' | 'codex-museum' | 'enochian-archive' | 'workspace',
    title?: string
  ) => void;
  onNavigateManuscript?: (manuscriptId: string, lineIndex?: number | null) => void;
  activeInkBlotCategoryFilter?: string;
  onSelectInkBlotCategoryFilter?: (category: string) => void;
}

export const SeekerSanctumModal: React.FC<SeekerSanctumModalProps> = ({
  isOpen,
  onClose,
  activeRole,
  onSelectRole,
  journalEntries,
  onAddJournalEntry,
  onDeleteJournalEntry,
  bookmarks,
  onRemoveBookmark,
  onUpdateBookmarks,
  onToggleFavoriteBookmark,
  onAddTagToBookmark,
  onRemoveTagFromBookmark,
  onUpdateBookmarkNotes,
  onAddCustomBookmark,
  onNavigateBookmark,
  onOpenOmnisearch,
  accessibilityMode,
  onToggleAccessibility,
  progressionStats,
  onPinBadge,
  onNavigateView,
  onNavigateManuscript,
  activeInkBlotCategoryFilter,
  onSelectInkBlotCategoryFilter
}) => {
  const [activeTab, setActiveTab] = useState<
    'profile' | 'heraldry' | 'journal' | 'ink-blots' | 'bookmarks' | 'tuner' | 'guide'
  >('heraldry');

  // Heraldry Tab State
  const [heraldryCategoryFilter, setHeraldryCategoryFilter] = useState<
    'all' | 'unlocked' | 'locked' | HeraldryBadgeCategory
  >('all');
  const [inspectedBadge, setInspectedBadge] = useState<HeraldryBadge | null>(null);
  const [isDiplomaOpen, setIsDiplomaOpen] = useState(false);

  // New Note Form State
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState<SeekerJournalEntry['category']>('Paleography');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteTags, setNewNoteTags] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  if (!isOpen) return null;

  // Calculate live progression data
  const progressData = calculateSeekerProgress(progressionStats);
  const pinnedBadge = HERALDRY_BADGES.find((b) => b.id === progressionStats.pinnedBadgeId) || progressData.unlockedBadges[0] || HERALDRY_BADGES[0];

  // Filter badges for heraldry grid
  const filteredBadges = HERALDRY_BADGES.filter((badge) => {
    const isUnlocked = progressData.unlockedBadges.some((b) => b.id === badge.id);
    if (heraldryCategoryFilter === 'all') return true;
    if (heraldryCategoryFilter === 'unlocked') return isUnlocked;
    if (heraldryCategoryFilter === 'locked') return !isUnlocked;
    return badge.category === heraldryCategoryFilter;
  });

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteContent.trim()) return;

    onAddJournalEntry({
      title: newNoteTitle.trim(),
      category: newNoteCategory,
      content: newNoteContent.trim(),
      tags: newNoteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    });

    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteTags('');
    setIsAddingNote(false);
    playPortalWarpSound('chime');

    setBadgeToast('Research inscribed! Progressing toward Scriptor & Chronicler badges.');
    setTimeout(() => setBadgeToast(null), 4000);
  };

  const handleExportJournal = () => {
    const text = `# Seeker's Research Journal — ${activeRole.title} (${activeRole.latinTitle})
Export Date: ${new Date().toLocaleDateString()}
Clearance Order: ${activeRole.order} • ${activeRole.clearanceLevel}
Scholarly Rank: ${progressData.currentRank.title} (${progressData.currentRank.latinTitle}) • ${progressData.totalXp} XP
Pinned Insignia: ${pinnedBadge.title} — "${pinnedBadge.motto}"

${journalEntries
  .map(
    (n, idx) => `## ${idx + 1}. ${n.title}
*Category: ${n.category} | Date: ${n.dateStr} | Tags: ${n.tags.join(', ') || 'None'}*

${n.content}
`
  )
  .join('\n---\n\n')}
`;

    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seeker-journal-${activeRole.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    playPortalWarpSound('seal');
  };

  const handleExportDiploma = () => {
    const text = `================================================================================
ARCHIVUM SECRETUM APOSTOLICUM VATICANUM
PONTIFICAL DIPLOMA OF SACRED HERALDRY & SCHOLARLY RANK
================================================================================
Issued Under the Authority of the Holy See • Cortile del Belvedere, Vatican City

SEEKER TITLE: ${activeRole.title} (${activeRole.latinTitle})
PONTIFICAL MANDATE: ${activeRole.order} • ${activeRole.clearanceLevel}
SCHOLARLY RANK: Level ${progressData.currentRank.level} — ${progressData.currentRank.title} (${progressData.currentRank.latinTitle})
TOTAL SEEKER XP: ${progressData.totalXp} XP
PRIMARY HERALDIC CREST: ${pinnedBadge.title} [${pinnedBadge.latinTitle}]
LATIN MOTTO: "${pinnedBadge.motto}"

--------------------------------------------------------------------------------
UNLOCKED HERALDRY BADGES & SEALS (${progressData.unlockedBadges.length} of ${HERALDRY_BADGES.length}):
--------------------------------------------------------------------------------
${progressData.unlockedBadges
  .map(
    (b, i) =>
      `${i + 1}. [${b.rarity.toUpperCase()}] ${b.title} (${b.latinTitle})
   Motto: "${b.motto}"
   Order: ${b.order} (+${b.xpValue} XP)
   Description: ${b.description}`
  )
  .join('\n\n')}

--------------------------------------------------------------------------------
ARCHIVAL ACTIVITY AUDIT:
- Sacred Views Explored: ${progressionStats.viewsVisited.length}
- Cardinal Halls Traversed: ${progressionStats.hallsVisited.length}
- Research Folios Inscribed: ${journalEntries.length}
- Codices & Chambers Pinned: ${bookmarks.length}
- Speech Synthesized Cantillations: ${progressionStats.ttsListenedCount}
--------------------------------------------------------------------------------
SUB SIGILLO ARCHIVI APOSTOLICI • IN PERPETUUM
`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pontifical-diploma-${activeRole.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    playPortalWarpSound('seal');
  };

  return (
    <div
      id="seeker-sanctum-modal-overlay"
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="seeker-sanctum-modal-content"
        className="vatican-panel-bg border border-stone-300 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-stone-900 animate-in zoom-in-95 duration-150 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toast Notification */}
        {badgeToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-stone-900 text-white px-4 py-2 rounded-full font-mono text-xs font-bold shadow-xl border border-stone-700 flex items-center gap-2 animate-in slide-in-from-top-4 duration-200">
            <Sparkles className="w-4 h-4 fill-current text-amber-300" />
            <span>{badgeToast}</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-100/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-stone-200 flex items-center justify-center text-xl shadow-sm border border-stone-300 shrink-0">
              <span>{activeRole.sealEmoji}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900">
                  The Seeker's Sanctum
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-stone-200 border border-stone-300 text-stone-800 text-[10px] font-mono font-semibold">
                  Rank {progressData.currentRank.level}: {progressData.currentRank.title}
                </span>
              </div>
              <p className="text-xs text-stone-600 font-mono truncate">
                {activeRole.title} • <span className="italic">{activeRole.latinTitle}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenOmnisearch();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-amber-950/60 border border-amber-500/30 rounded-xl text-xs text-amber-300 transition-all cursor-pointer shadow-xs"
              title="Open Universal Seeker Omnisearch (⌘K / Ctrl+K / /)"
            >
              <Search className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Omnisearch</span>
              <kbd className="text-[9px] bg-black/60 px-1.5 py-0.5 rounded text-amber-400 border border-amber-500/20 font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={onClose}
              id="close-seeker-modal-btn"
              className="p-2 text-stone-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
              title="Close Sanctum"
              aria-label="Close Sanctum"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 py-2.5 border-b border-stone-200/80 bg-stone-50/80 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveTab('heraldry')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'heraldry'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-700" />
            <span>Heraldry &amp; Progression</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 font-mono font-bold">
              {progressData.unlockedBadges.length}/{HERALDRY_BADGES.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'profile'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-amber-700" />
            <span>Clearance &amp; Mandate</span>
          </button>

          <button
            onClick={() => setActiveTab('journal')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'journal'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-700" />
            <span>Research Journal</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 font-mono font-bold">
              {journalEntries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ink-blots')}
            id="seeker-sanctum-ink-blots-tab-btn"
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'ink-blots'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-amber-700" />
            <span>Ink-Blot Gallery</span>
          </button>

          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'bookmarks'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-700" />
            <span>Saved Bookmarks</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 font-mono font-bold">
              {bookmarks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('tuner')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'tuner'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-amber-700" />
            <span>Sensory Tuner</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              activeTab === 'guide'
                ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 border-transparent'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-amber-700" />
            <span>Master Shortcuts</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-stone-50/30">
          {/* ============================================================
              1. HERALDRY & PROGRESSION SYSTEM TAB (NEW CORE FEATURE)
             ============================================================ */}
          {activeTab === 'heraldry' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Scholarly Rank Hero Banner */}
              <div className="p-5 rounded-2xl bg-white border border-amber-300/80 shadow-md relative overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center relative z-10">
                  {/* Left: Current Scholarly Rank & Insignia */}
                  <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl shadow-xs border border-amber-300 shrink-0">
                      <span>{progressData.currentRank.sealEmoji}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-mono uppercase tracking-widest text-amber-800 font-bold">
                          SCHOLARLY RANK • LEVEL {progressData.currentRank.level}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-mono border border-amber-300 font-bold">
                          {progressData.totalXp} XP
                        </span>
                      </div>

                      <h3 className="text-xl font-serif font-bold text-stone-900 mt-0.5">
                        {progressData.currentRank.title}
                      </h3>
                      <p className="text-xs font-serif italic text-amber-800">
                        {progressData.currentRank.latinTitle} • {progressData.currentRank.order}
                      </p>
                      <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                        {progressData.currentRank.perkDescription}
                      </p>
                    </div>
                  </div>

                  {/* Right: Next Rank Progress Gauge & Diploma Button */}
                  <div className="lg:col-span-5 flex flex-col justify-between p-4 rounded-xl bg-stone-50 border border-stone-200">
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                        <span className="text-stone-600">
                          Next Rank:{' '}
                          <strong className="text-stone-900 font-bold">
                            {progressData.nextRank ? progressData.nextRank.title : 'Supreme Master'}
                          </strong>
                        </span>
                        <span className="text-amber-800 font-bold">{progressData.rankProgressPercent}%</span>
                      </div>

                      {/* Gilded Progress Bar */}
                      <div className="w-full h-3 rounded-full bg-stone-200 border border-stone-300 overflow-hidden relative">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 rounded-full transition-all duration-500"
                          style={{ width: `${progressData.rankProgressPercent}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 mt-1">
                        <span>{progressData.totalXp} XP</span>
                        <span>
                          {progressData.nextRank ? `${progressData.nextRank.requiredXp} XP Required` : 'Maximum Mastery'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-stone-200">
                      <button
                        onClick={() => {
                          setIsDiplomaOpen(true);
                          playPortalWarpSound('seal');
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition-all shadow-xs cursor-pointer"
                      >
                        <Scroll className="w-3.5 h-3.5 text-amber-400" />
                        <span>View Archival Diploma</span>
                      </button>

                      <button
                        onClick={handleExportDiploma}
                        className="p-1.5 bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 rounded-lg transition-all cursor-pointer shadow-2xs"
                        title="Download Pontifical Certificate as Text"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Activity Mastery Domain Gauges */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {/* 1. Scriptorium */}
                <div className="p-3.5 rounded-xl bg-white border border-stone-200 flex flex-col justify-between shadow-2xs">
                  <div className="flex items-center gap-2 text-amber-800 mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-[11px] font-mono font-bold uppercase">Scriptorium</span>
                  </div>
                  <span className="text-sm font-bold text-stone-900 font-serif">
                    {journalEntries.length} Folios Logged
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">
                    {progressData.unlockedBadges.filter((b) => b.category === 'scriptorium').length}/4 Badges Earned
                  </span>
                </div>

                {/* 2. Cartography */}
                <div className="p-3.5 rounded-xl bg-white border border-stone-200 flex flex-col justify-between shadow-2xs">
                  <div className="flex items-center gap-2 text-sky-800 mb-1">
                    <Compass className="w-4 h-4" />
                    <span className="text-[11px] font-mono font-bold uppercase">Cartography</span>
                  </div>
                  <span className="text-sm font-bold text-stone-900 font-serif">
                    {progressionStats.viewsVisited.length} Wings Visited
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">
                    {progressData.unlockedBadges.filter((b) => b.category === 'cartography').length}/6 Badges Earned
                  </span>
                </div>

                {/* 3. Codicology */}
                <div className="p-3.5 rounded-xl bg-white border border-stone-200 flex flex-col justify-between shadow-2xs">
                  <div className="flex items-center gap-2 text-emerald-800 mb-1">
                    <Bookmark className="w-4 h-4" />
                    <span className="text-[11px] font-mono font-bold uppercase">Treasury</span>
                  </div>
                  <span className="text-sm font-bold text-stone-900 font-serif">
                    {bookmarks.length} Codices Marked
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">
                    {progressData.unlockedBadges.filter((b) => b.category === 'codicology').length}/3 Badges Earned
                  </span>
                </div>

                {/* 4. Paleography */}
                <div className="p-3.5 rounded-xl bg-white border border-stone-200 flex flex-col justify-between shadow-2xs">
                  <div className="flex items-center gap-2 text-purple-800 mb-1">
                    <Volume2 className="w-4 h-4" />
                    <span className="text-[11px] font-mono font-bold uppercase">Paleography</span>
                  </div>
                  <span className="text-sm font-bold text-stone-900 font-serif">
                    {progressionStats.ttsListenedCount} Cantillations
                  </span>
                  <span className="text-[10px] text-stone-500 mt-1">
                    {progressData.unlockedBadges.filter((b) => b.category === 'paleography').length}/2 Badges Earned
                  </span>
                </div>
              </div>

              {/* Heraldry Badges Filter Pills */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {(
                    [
                      { id: 'all', label: 'All Heraldry (16)' },
                      { id: 'unlocked', label: `Unlocked (${progressData.unlockedBadges.length})` },
                      { id: 'locked', label: `In Progress (${progressData.lockedBadges.length})` },
                      { id: 'scriptorium', label: 'Scriptorium' },
                      { id: 'cartography', label: 'Cartography' },
                      { id: 'codicology', label: 'Treasury' },
                      { id: 'paleography', label: 'Paleography' },
                      { id: 'mastery', label: 'Supreme Relic' }
                    ] as const
                  ).map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setHeraldryCategoryFilter(filter.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer border ${
                        heraldryCategoryFilter === filter.id
                          ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                          : 'bg-white text-stone-600 hover:text-stone-900 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-mono text-stone-600">
                  Click any insignia to inspect archival lore
                </div>
              </div>

              {/* Heraldry Badges Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
                {filteredBadges.map((badge) => {
                  const isUnlocked = progressData.unlockedBadges.some((b) => b.id === badge.id);
                  const isPinned = progressionStats.pinnedBadgeId === badge.id;

                  return (
                    <div
                      key={badge.id}
                      className="flex flex-col items-center justify-between p-2 sm:p-3 rounded-2xl bg-stone-50/80 hover:bg-stone-100/90 border border-stone-200 hover:border-amber-400 transition-all shadow-2xs group"
                    >
                      <ArchivalHeraldryBadge
                        badge={badge}
                        isUnlocked={isUnlocked}
                        isPinned={isPinned}
                        stats={progressionStats}
                        onClick={() => {
                          setInspectedBadge(badge);
                          playPortalWarpSound('activate');
                        }}
                        size="md"
                        showLabel={true}
                      />

                      <button
                        onClick={() => {
                          setInspectedBadge(badge);
                          playPortalWarpSound('activate');
                        }}
                        className="mt-2 text-[10px] font-mono text-stone-700 hover:text-stone-950 flex items-center gap-1 transition-colors font-semibold"
                      >
                        <span>{isUnlocked ? 'Inspect Seal' : 'View Requirements'}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================
              2. PROFILE & CLEARANCE ROLES TAB
             ============================================================ */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Active Role Certificate Banner + Pinned Crest Showcase */}
              <div className="p-5 rounded-2xl bg-white border border-amber-300/80 shadow-md relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl shadow-xs border border-amber-300 shrink-0">
                      {activeRole.sealEmoji}
                    </div>
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-amber-800 font-bold">
                        Active Pontifical Mandate
                      </span>
                      <h3 className="text-xl font-serif font-bold text-stone-900 mt-0.5">
                        {activeRole.title}
                      </h3>
                      <p className="text-xs font-serif italic text-amber-800">
                        {activeRole.latinTitle} • {activeRole.order}
                      </p>
                      <p className="text-xs text-stone-600 leading-relaxed mt-2 max-w-xl">
                        {activeRole.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-200 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] text-stone-500 font-mono block">CLEARANCE STATUS</span>
                      <span className="text-xs font-mono font-bold text-emerald-700 flex items-center gap-1.5 justify-end">
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                        UNRESTRICTED
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-amber-900 mt-2 font-semibold">
                      Rank {progressData.currentRank.level}: {progressData.currentRank.title}
                    </span>
                  </div>
                </div>

                {/* Pinned Heraldry Insignia Ribbon */}
                <div className="mt-4 pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 p-3 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-1 rounded-xl bg-white border border-stone-300 shrink-0">
                      <ArchivalHeraldryBadge
                        badge={pinnedBadge}
                        isUnlocked={true}
                        isPinned={true}
                        size="sm"
                        showLabel={false}
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-stone-500 font-bold block">
                        Pinned Profile Heraldic Insignia:
                      </span>
                      <h4 className="font-serif font-bold text-sm text-stone-900">{pinnedBadge.title}</h4>
                      <p className="text-[11px] font-serif italic text-amber-800">
                        "{pinnedBadge.motto}"
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('heraldry')}
                    className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-lg text-xs font-mono transition-colors cursor-pointer self-start sm:self-center font-bold"
                  >
                    Change Insignia →
                  </button>
                </div>

                {/* Active Privileges List */}
                <div className="mt-4 pt-4 border-t border-stone-200">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-stone-600 block mb-2 font-bold">
                    Unlocked Codex Privileges:
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {activeRole.privileges.map((priv, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                        <Check className="w-3.5 h-3.5 text-amber-700 mt-0.5 shrink-0" />
                        <span>{priv}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clearance Role Switcher */}
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-stone-700 font-bold mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-700" />
                  <span>Switch Seeker Path &amp; Clearance Identity</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.values(SEEKER_CLEARANCE_ROLES).map((role) => {
                    const isSelected = role.id === activeRole.id;
                    return (
                      <button
                        key={role.id}
                        onClick={() => {
                          onSelectRole(role.id);
                          playPortalWarpSound('activate');
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-400 shadow-sm ring-1 ring-amber-400'
                            : 'bg-white hover:bg-stone-50 border-stone-200 hover:border-amber-300 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2.5">
                            <span className="text-2xl">{role.sealEmoji}</span>
                            <div>
                              <h5 className="font-serif font-bold text-sm text-stone-900">{role.title}</h5>
                              <span className="text-[10px] font-serif italic text-stone-500 block">
                                {role.latinTitle}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[9px] font-mono font-bold">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-2">
                          {role.description}
                        </p>
                        <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 pt-2 border-t border-stone-200">
                          <span>{role.order}</span>
                          <span className="text-stone-700 font-semibold">{role.clearanceLevel}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              3. RESEARCH JOURNAL TAB
             ============================================================ */}
          {activeTab === 'journal' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    Seeker's Research Dossier &amp; Journal
                  </h3>
                  <p className="text-xs text-stone-500">
                    Chronicle your paleographical findings, translation notes, and theological insights.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {journalEntries.length > 0 && (
                    <button
                      onClick={handleExportJournal}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-300 rounded-xl text-xs text-stone-700 transition-all cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Journal</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsAddingNote(!isAddingNote)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAddingNote ? 'Cancel Note' : 'Add New Entry'}</span>
                  </button>
                </div>
              </div>

              {/* Add Note Form */}
              {isAddingNote && (
                <form
                  onSubmit={handleCreateNote}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-300 shadow-md space-y-3.5 animate-in slide-in-from-top-2 duration-150"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-stone-600 block mb-1 font-bold">
                        Entry Title
                      </label>
                      <input
                        type="text"
                        required
                        value={newNoteTitle}
                        onChange={(e) => setNewNoteTitle(e.target.value)}
                        placeholder="e.g. 4Q201 Column II Enochian Watcher Analysis"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-wider text-stone-600 block mb-1 font-bold">
                        Category
                      </label>
                      <select
                        value={newNoteCategory}
                        onChange={(e) =>
                          setNewNoteCategory(e.target.value as SeekerJournalEntry['category'])
                        }
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="Paleography">Paleography &amp; Transcripts</option>
                        <option value="Enochian">Enochian Cosmology</option>
                        <option value="Qabalah">Qabalah &amp; Angels</option>
                        <option value="Vatican Vault">Vatican Vault Books</option>
                        <option value="Astronomy">Specola Astronomy</option>
                        <option value="General">General Reflection</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-stone-600 block mb-1 font-bold">
                      Journal Reflection &amp; Notes
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="Record your translation findings, spectral observations, or biblical cross-references..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <label className="text-[10px] font-mono uppercase tracking-wider text-stone-600 block mb-1 font-bold">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={newNoteTags}
                        onChange={(e) => setNewNoteTags(e.target.value)}
                        placeholder="Qumran, Enoch, Aramaic, Metatron"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-1.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs shadow-md hover:bg-slate-800 transition-all cursor-pointer self-end"
                    >
                      Save to Dossier
                    </button>
                  </div>
                </form>
              )}

              {/* Notes List */}
              {journalEntries.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white border border-stone-200 text-stone-500 space-y-2">
                  <BookOpen className="w-8 h-8 text-amber-700/60 mx-auto" />
                  <p className="text-sm font-serif font-bold text-stone-800">No Journal Entries Recorded Yet</p>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Click "Add New Entry" above to write down your research notes and unlock Scriptor heraldry badges.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {journalEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 rounded-2xl bg-white border border-stone-200 hover:border-amber-300 transition-all shadow-2xs flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-mono text-[10px] border border-amber-300 font-semibold">
                            {entry.category}
                          </span>
                          <h4 className="font-serif font-bold text-sm text-stone-900">{entry.title}</h4>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-mono text-stone-500">{entry.dateStr}</span>
                          <button
                            onClick={() => onDeleteJournalEntry(entry.id)}
                            className="p-1 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed font-sans whitespace-pre-wrap">
                        {entry.content}
                      </p>

                      {entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {entry.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============================================================
              4. INK-BLOT GALLERY TAB (Spatial Annotations & Snippets)
             ============================================================ */}
          {activeTab === 'ink-blots' && (
            <InkBlotGalleryTab
              onNavigateToManuscript={(manuscriptId, lineIndex) => {
                if (onNavigateManuscript) {
                  onNavigateManuscript(manuscriptId, lineIndex);
                } else if (onNavigateView) {
                  onNavigateView('workspace');
                }
                onClose();
              }}
              onSaveToJournal={onAddJournalEntry}
              activeCategoryFilter={activeInkBlotCategoryFilter}
              onSelectCategoryFilter={onSelectInkBlotCategoryFilter}
            />
          )}

          {/* ============================================================
              5. BOOKMARKS TAB (Enhanced BookmarksManager)
             ============================================================ */}
          {activeTab === 'bookmarks' && (
            <BookmarksManager
              bookmarks={bookmarks}
              onUpdateBookmarks={onUpdateBookmarks || (() => {})}
              onRemoveBookmark={onRemoveBookmark}
              onToggleFavoriteBookmark={
                onToggleFavoriteBookmark ||
                ((id: string) => {
                  if (onUpdateBookmarks) {
                    const updated = bookmarks.map((b) =>
                      b.id === id ? { ...b, isFavorite: !b.isFavorite } : b
                    );
                    onUpdateBookmarks(updated);
                  }
                })
              }
              onAddTagToBookmark={
                onAddTagToBookmark ||
                ((id: string, tag: string) => {
                  if (onUpdateBookmarks) {
                    const updated = bookmarks.map((b) => {
                      if (b.id !== id) return b;
                      const tags = b.tags ? (b.tags.includes(tag) ? b.tags : [...b.tags, tag]) : [tag];
                      return { ...b, tags };
                    });
                    onUpdateBookmarks(updated);
                  }
                })
              }
              onRemoveTagFromBookmark={
                onRemoveTagFromBookmark ||
                ((id: string, tag: string) => {
                  if (onUpdateBookmarks) {
                    const updated = bookmarks.map((b) => {
                      if (b.id !== id) return b;
                      const tags = b.tags ? b.tags.filter((t) => t !== tag) : [];
                      return { ...b, tags };
                    });
                    onUpdateBookmarks(updated);
                  }
                })
              }
              onUpdateBookmarkNotes={
                onUpdateBookmarkNotes ||
                ((id: string, notes: string) => {
                  if (onUpdateBookmarks) {
                    const updated = bookmarks.map((b) =>
                      b.id === id ? { ...b, notes } : b
                    );
                    onUpdateBookmarks(updated);
                  }
                })
              }
              onAddCustomBookmark={onAddCustomBookmark}
              onNavigateBookmark={onNavigateBookmark}
              onCloseModal={onClose}
            />
          )}

          {/* ============================================================
              5. SENSORY & SOUND TUNER TAB
             ============================================================ */}
          {activeTab === 'tuner' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">Archival Sensory &amp; Sound Tuner</h3>
                <p className="text-xs text-stone-500">
                  Calibrate the sacred auditory ambiance, high-contrast paleographical viewing, and speech parameters.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Visual Contrast */}
                <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-sm text-stone-900">
                      Accessibility &amp; High Contrast
                    </span>
                    <button
                      onClick={onToggleAccessibility}
                      className={`px-3 py-1 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                        accessibilityMode
                          ? 'bg-amber-200 text-amber-950 border border-amber-400 shadow-xs'
                          : 'bg-stone-100 text-stone-600 border border-stone-200'
                      }`}
                    >
                      {accessibilityMode ? 'ACTIVE' : 'MUTED'}
                    </button>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Enhances contrast on uncial Greek, paleo-Hebrew, and Aramaic scripts, adds auditory focus states, and enables tactile focus outlines.
                  </p>
                </div>

                {/* Ambient Acoustic Mode */}
                <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-sm text-stone-900">
                      Vatican Cathedral Drone
                    </span>
                    <span className="text-[10px] font-mono bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300 font-bold">
                      Root D2 • 73.4Hz
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Synthesizes harmonic 6-frequency monastic choral resonance using real-time Web Audio API oscillators.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================
              6. MASTER SHORTCUTS TAB
             ============================================================ */}
          {activeTab === 'guide' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">Master Archivist Shortcuts</h3>
                <p className="text-xs text-stone-500">
                  Accelerate your research navigation using global keyboard commands.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: '⌘K / Ctrl+K / /', action: 'Open Seeker Omnisearch Palette' },
                  { key: 'Esc', action: 'Close any active modal or return to catalog' },
                  { key: 'W / A / S / D', action: 'Move ladder / inspect shelves in VR Grand Library' },
                  { key: 'Up / Down Arrows', action: 'Climb ladder rungs (Tier 1-4 shelves)' },
                  { key: 'F', action: 'Toggle First-Person Ladder Climbing View' },
                  { key: 'L', action: 'Toggle Vatican Scholar Candle / Lantern' },
                  { key: 'Space', action: 'Play / Stop TTS Line Narration' }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <span className="text-xs text-stone-700 font-medium">{item.action}</span>
                    <kbd className="px-2 py-1 rounded-lg bg-stone-100 border border-stone-300 text-[11px] font-mono text-stone-800 font-bold shrink-0">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-100/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 text-xs text-stone-600 font-mono">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-stone-700" />
              <span>{activeRole.title}</span>
            </div>
            <span className="text-stone-300">•</span>
            <div className="flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span>
                Rank {progressData.currentRank.level}: {progressData.currentRank.title}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer"
          >
            Return to Repository
          </button>
        </div>

        {/* ============================================================
            INSPECTED BADGE DETAIL MODAL / DRAWER OVERLAY
           ============================================================ */}
        {inspectedBadge && (
          <div
            className="absolute inset-0 z-50 bg-stone-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setInspectedBadge(null)}
          >
            <div
              className="bg-white border border-stone-300 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative space-y-4 animate-in zoom-in-95 duration-150 text-stone-900"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setInspectedBadge(null)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Insignia Centerpiece */}
              <div className="flex flex-col items-center text-center">
                <ArchivalHeraldryBadge
                  badge={inspectedBadge}
                  isUnlocked={progressData.unlockedBadges.some((b) => b.id === inspectedBadge.id)}
                  isPinned={progressionStats.pinnedBadgeId === inspectedBadge.id}
                  stats={progressionStats}
                  size="lg"
                  showLabel={false}
                />

                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 mt-3 font-bold">
                  {inspectedBadge.order}
                </span>

                <h3 className="text-xl font-serif font-bold text-stone-900 mt-0.5">
                  {inspectedBadge.title}
                </h3>
                <p className="text-xs font-serif italic text-stone-600">
                  {inspectedBadge.latinTitle}
                </p>

                {/* Latin Motto Ribbon */}
                <div className="mt-2 px-4 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-serif italic shadow-2xs font-semibold">
                  "{inspectedBadge.motto}"
                </div>
              </div>

              {/* Description & Lore */}
              <div className="space-y-2 text-xs leading-relaxed text-stone-700 bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                <p>{inspectedBadge.description}</p>
                <p className="text-[11px] text-stone-600 italic border-t border-stone-200 pt-2">
                  <strong className="text-amber-900 not-italic font-mono font-bold">Archival Lore: </strong>
                  {inspectedBadge.historicalLore}
                </p>
              </div>

              {/* Requirements & Progress */}
              <div className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-mono mb-1">
                  <span className="text-amber-900 font-bold">Requirement:</span>
                  <span className="text-stone-600 font-semibold">
                    {getBadgeProgressMetricCurrent(inspectedBadge, progressionStats)} /{' '}
                    {inspectedBadge.requirement.target}
                  </span>
                </div>
                <p className="text-xs text-stone-600 mb-2">{inspectedBadge.requirement.description}</p>

                {/* Progress Bar */}
                {(() => {
                  const curr = getBadgeProgressMetricCurrent(inspectedBadge, progressionStats);
                  const tgt = inspectedBadge.requirement.target;
                  const pct = Math.min(100, Math.round((curr / tgt) * 100));
                  return (
                    <div className="w-full h-2 rounded-full bg-stone-100 border border-stone-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  );
                })()}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                {progressData.unlockedBadges.some((b) => b.id === inspectedBadge.id) ? (
                  <button
                    onClick={() => {
                      onPinBadge(inspectedBadge.id);
                      playPortalWarpSound('seal');
                      setInspectedBadge(null);
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                      progressionStats.pinnedBadgeId === inspectedBadge.id
                        ? 'bg-stone-100 text-stone-700 border border-stone-300'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {progressionStats.pinnedBadgeId === inspectedBadge.id
                        ? 'Currently Pinned to Profile'
                        : 'Pin to Profile as Primary Insignia'}
                    </span>
                  </button>
                ) : (
                  <div className="flex-1 text-center py-2 text-xs font-mono text-stone-500 bg-stone-50 rounded-xl border border-stone-200">
                    Locked • Complete the requirement above to unlock
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            ARCHIVAL DIPLOMA / CERTIFICATE OVERLAY
           ============================================================ */}
        {isDiplomaOpen && (
          <div
            className="absolute inset-0 z-50 bg-stone-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setIsDiplomaOpen(false)}
          >
            <div
              className="bg-white border-2 border-amber-300 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative space-y-6 animate-in zoom-in-95 duration-150 text-stone-900"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsDiplomaOpen(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Diploma Header */}
              <div className="text-center space-y-1 border-b border-stone-200 pb-4">
                <span className="text-[10px] font-mono tracking-widest uppercase text-amber-800 font-bold">
                  Pontificium Archivum Secretum Apostolicum
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                  Diploma of Archival Heraldry &amp; Rank
                </h3>
                <p className="text-xs font-serif italic text-amber-900">
                  Solemnly Confirmed under the Seal of the Belvedere Cortile
                </p>
              </div>

              {/* Recipient & Rank Citation */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-center">
                <span className="text-[10px] font-mono uppercase text-stone-500">BESTOWED UPON</span>
                <h4 className="text-lg font-serif font-bold text-stone-900">
                  {activeRole.title} ({activeRole.latinTitle})
                </h4>
                <p className="text-xs text-stone-600 font-serif italic">
                  "Having demonstrated fidelity in the decipherment of sacred uncials, the curation of codices, and the mapping of ancient library vaults."
                </p>

                <div className="flex items-center justify-center gap-4 pt-2 text-xs font-mono text-amber-900 font-bold">
                  <span>Rank Level: {progressData.currentRank.level}</span>
                  <span>•</span>
                  <span>{progressData.totalXp} Total Seeker XP</span>
                  <span>•</span>
                  <span>{progressData.unlockedBadges.length} Insignia Bestowed</span>
                </div>
              </div>

              {/* Unlocked Badges Showcase */}
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-600 font-bold block mb-3 text-center">
                  Confirmed Badges of Heraldic Honor:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {progressData.unlockedBadges.map((b) => (
                    <div
                      key={b.id}
                      className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex flex-col items-center text-center shadow-2xs"
                    >
                      <ArchivalHeraldryBadge
                        badge={b}
                        isUnlocked={true}
                        size="sm"
                        showLabel={false}
                      />
                      <h5 className="font-serif font-bold text-xs text-stone-900 mt-1 line-clamp-1">
                        {b.title}
                      </h5>
                      <span className="text-[9px] font-serif italic text-stone-500 truncate w-full">
                        {b.latinTitle}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seal Footer & Actions */}
              <div className="flex items-center justify-between border-t border-stone-200 pt-4 gap-3">
                <div className="text-[10px] font-mono text-stone-500">
                  Sub Sigillo Archivi • In Perpetuum
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportDiploma}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>Download Diploma</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
