import React, { useState, useMemo } from 'react';
import { SeekerBookmark } from '../types';
import {
  Bookmark,
  Star,
  GripVertical,
  Tag,
  Plus,
  Trash2,
  ArrowRight,
  Search,
  SlidersHorizontal,
  FileText,
  Sparkles,
  Download,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Edit3,
  ExternalLink,
  BookOpen,
  Compass,
  Layers,
  Flame,
  Clock,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { playPortalWarpSound } from '../utils/portalAudio';

interface BookmarksManagerProps {
  bookmarks: SeekerBookmark[];
  onUpdateBookmarks: (newBookmarks: SeekerBookmark[]) => void;
  onRemoveBookmark: (id: string) => void;
  onToggleFavoriteBookmark: (id: string) => void;
  onAddTagToBookmark: (id: string, tag: string) => void;
  onRemoveTagFromBookmark: (id: string, tag: string) => void;
  onUpdateBookmarkNotes?: (id: string, notes: string) => void;
  onNavigateBookmark: (bookmark: SeekerBookmark) => void;
  onAddCustomBookmark?: (bookmark: Omit<SeekerBookmark, 'id' | 'timestamp'>) => void;
  onCloseModal?: () => void;
}

const PRESET_SCHOLARLY_TAGS = [
  'Primary Source',
  'Paleography',
  'Qumran',
  'Vatican Vault',
  'Dissertation',
  'High Priority',
  'Aramaic',
  'Greek Uncial',
  'Angelic Hierarchy',
  'Cosmology',
  'Hebrew Scripture'
];

type CategoryFilter = 'all' | 'manuscript' | 'vatican-room' | 'exhibit' | 'angel' | 'sephirah' | 'celestial';

export const BookmarksManager: React.FC<BookmarksManagerProps> = ({
  bookmarks,
  onUpdateBookmarks,
  onRemoveBookmark,
  onToggleFavoriteBookmark,
  onAddTagToBookmark,
  onRemoveTagFromBookmark,
  onUpdateBookmarkNotes,
  onNavigateBookmark,
  onAddCustomBookmark,
  onCloseModal,
}) => {
  // Filtering & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);

  // Drag and Drop reordering state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Inline Tag Input & Note Editing state
  const [activeTagInputId, setActiveTagInputId] = useState<string | null>(null);
  const [newTagText, setNewTagText] = useState('');
  const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);
  const [editingNotesText, setEditingNotesText] = useState<Record<string, string>>({});

  // Quick Add Bookmark form state
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [newBmTitle, setNewBmTitle] = useState('');
  const [newBmSubtitle, setNewBmSubtitle] = useState('');
  const [newBmCategory, setNewBmCategory] = useState<SeekerBookmark['category']>('manuscript');
  const [newBmView, setNewBmView] = useState<SeekerBookmark['view']>('workspace');
  const [newBmRefId, setNewBmRefId] = useState('');
  const [newBmTags, setNewBmTags] = useState('');
  const [newBmNotes, setNewBmNotes] = useState('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Collect all unique tags currently used across bookmarks
  const allUniqueTags = useMemo(() => {
    const tagSet = new Set<string>();
    bookmarks.forEach((bm) => {
      if (bm.tags) {
        bm.tags.forEach((t) => tagSet.add(t));
      }
    });
    return Array.from(tagSet);
  }, [bookmarks]);

  // Counts
  const totalCount = bookmarks.length;
  const favoritesCount = bookmarks.filter((b) => b.isFavorite).length;

  // Filtered bookmarks list
  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((bm) => {
      // 1. Favorites filter
      if (onlyFavorites && !bm.isFavorite) {
        return false;
      }

      // 2. Category filter
      if (selectedCategory !== 'all' && bm.category !== selectedCategory) {
        return false;
      }

      // 3. Tag filter
      if (selectedTagFilter) {
        if (!bm.tags || !bm.tags.includes(selectedTagFilter)) {
          return false;
        }
      }

      // 4. Text Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = bm.title.toLowerCase().includes(query);
        const subtitleMatch = bm.subtitle.toLowerCase().includes(query);
        const categoryMatch = bm.category.toLowerCase().includes(query);
        const tagMatch = bm.tags?.some((t) => t.toLowerCase().includes(query));
        const noteMatch = bm.notes?.toLowerCase().includes(query);
        if (!titleMatch && !subtitleMatch && !categoryMatch && !tagMatch && !noteMatch) {
          return false;
        }
      }

      return true;
    });
  }, [bookmarks, onlyFavorites, selectedCategory, selectedTagFilter, searchQuery]);

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const currentList = [...bookmarks];
    const fromIndex = currentList.findIndex((b) => b.id === draggedId);
    const toIndex = currentList.findIndex((b) => b.id === targetId);

    if (fromIndex !== -1 && toIndex !== -1) {
      const [movedItem] = currentList.splice(fromIndex, 1);
      currentList.splice(toIndex, 0, movedItem);
      onUpdateBookmarks(currentList);
      playPortalWarpSound('parchment');
      showToast(`Reordered "${movedItem.title}"`);
    }

    setDraggedId(null);
    setDragOverId(null);
  };

  // Keyboard / Click reorder fallback
  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= bookmarks.length) return;

    const currentList = [...bookmarks];
    const [moved] = currentList.splice(index, 1);
    currentList.splice(targetIndex, 0, moved);
    onUpdateBookmarks(currentList);
    playPortalWarpSound('parchment');
  };

  // Tag creation handler
  const handleAddTagSubmit = (bookmarkId: string) => {
    const trimmed = newTagText.trim().replace(/^#/, '');
    if (!trimmed) {
      setActiveTagInputId(null);
      return;
    }
    onAddTagToBookmark(bookmarkId, trimmed);
    setNewTagText('');
    setActiveTagInputId(null);
    playPortalWarpSound('chime');
    showToast(`Added tag #${trimmed}`);
  };

  // Save notes
  const handleSaveNotes = (bookmarkId: string) => {
    const text = editingNotesText[bookmarkId] ?? '';
    if (onUpdateBookmarkNotes) {
      onUpdateBookmarkNotes(bookmarkId, text);
      showToast('Research notes saved');
      playPortalWarpSound('seal');
    }
  };

  // Handle Export Bookmarks to Markdown
  const handleExportBookmarks = () => {
    const content = `# Vatican Secret Archive — Seeker's Sacred Research Bookmarks
Export Date: ${new Date().toLocaleDateString()}
Total Bookmarks: ${bookmarks.length} (Favorites: ${favoritesCount})

${bookmarks
  .map((bm, i) => {
    const fav = bm.isFavorite ? '★ [PRIMARY FAVORITE] ' : '';
    const tags = bm.tags && bm.tags.length > 0 ? `\nTags: ${bm.tags.map((t) => '#' + t).join(' ')}` : '';
    const notes = bm.notes ? `\nResearch Notes: ${bm.notes}` : '';
    return `### ${i + 1}. ${fav}${bm.title}
*${bm.subtitle}*
- Category: ${bm.category} | Dimension: ${bm.view} | Reference: ${bm.referenceId}${tags}${notes}
`;
  })
  .join('\n---\n\n')}
`;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sacred-codex-bookmarks-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    playPortalWarpSound('seal');
    showToast('Exported bookmarks markdown file!');
  };

  // Add custom bookmark submit
  const handleCreateCustomBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBmTitle.trim()) return;

    const parsedTags = newBmTags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    if (onAddCustomBookmark) {
      onAddCustomBookmark({
        title: newBmTitle.trim(),
        subtitle: newBmSubtitle.trim() || 'Custom Scholar Citation',
        category: newBmCategory,
        view: newBmView,
        referenceId: newBmRefId.trim() || 'custom-reference',
        isFavorite: false,
        tags: parsedTags,
        notes: newBmNotes.trim()
      });
    }

    setNewBmTitle('');
    setNewBmSubtitle('');
    setNewBmRefId('');
    setNewBmTags('');
    setNewBmNotes('');
    setIsAddFormOpen(false);
    playPortalWarpSound('seal');
    showToast('New sacred bookmark inscribed!');
  };

  // Helper for Category Badge Color
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'manuscript':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'vatican-room':
        return 'bg-stone-100 text-stone-800 border-stone-300';
      case 'exhibit':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'angel':
      case 'sephirah':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'celestial':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  return (
    <div id="bookmarks-manager-container" className="space-y-4 animate-in fade-in duration-150 relative">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="absolute top-0 right-0 z-30 bg-stone-900 text-amber-300 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold shadow-lg border border-stone-700 flex items-center gap-2 animate-in slide-in-from-top-2">
          <Sparkles className="w-3.5 h-3.5 fill-current text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER: Title, Stats & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-amber-700 fill-amber-700/20" />
            <h3 className="font-serif font-bold text-lg text-stone-900">
              Sacred Research Bookmarks &amp; Codices
            </h3>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Organize primary sources with drag-and-drop hierarchy, custom scholarly tags, and favorite pinpoints.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsAddFormOpen(!isAddFormOpen)}
            id="add-custom-bookmark-toggle-btn"
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddFormOpen ? 'Close Form' : 'New Bookmark'}</span>
          </button>

          <button
            onClick={handleExportBookmarks}
            id="export-bookmarks-markdown-btn"
            className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-mono font-semibold border border-stone-300 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Export full bookmarks dossier as Markdown"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Export</span>
          </button>
        </div>
      </div>

      {/* CUSTOM BOOKMARK CREATION PANEL */}
      {isAddFormOpen && (
        <form
          onSubmit={handleCreateCustomBookmark}
          className="p-4 rounded-2xl bg-amber-50/70 border border-amber-300/80 shadow-sm space-y-3 animate-in slide-in-from-top-2"
        >
          <div className="flex items-center justify-between border-b border-amber-200 pb-2">
            <span className="text-xs font-mono uppercase tracking-wider font-bold text-amber-900 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Inscribe Custom Research Citation
            </span>
            <button
              type="button"
              onClick={() => setIsAddFormOpen(false)}
              className="p-1 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Bookmark Title *
              </label>
              <input
                type="text"
                required
                value={newBmTitle}
                onChange={(e) => setNewBmTitle(e.target.value)}
                placeholder="e.g. 1QIsa Complete 54-Column Roll"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-serif text-stone-900 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Subtitle / Shelfmark
              </label>
              <input
                type="text"
                value={newBmSubtitle}
                onChange={(e) => setNewBmSubtitle(e.target.value)}
                placeholder="e.g. Shrine of the Book, Jerusalem"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Category
              </label>
              <select
                value={newBmCategory}
                onChange={(e) => setNewBmCategory(e.target.value as SeekerBookmark['category'])}
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-mono text-stone-900 focus:outline-none focus:border-amber-600"
              >
                <option value="manuscript">Manuscript Codex</option>
                <option value="vatican-room">Vatican Archive Chamber</option>
                <option value="exhibit">Digital Exhibition</option>
                <option value="angel">Angelic Order</option>
                <option value="sephirah">Qabalah Sephirah</option>
                <option value="celestial">Celestial Star Map</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Target Portal View
              </label>
              <select
                value={newBmView}
                onChange={(e) => setNewBmView(e.target.value as SeekerBookmark['view'])}
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-mono text-stone-900 focus:outline-none focus:border-amber-600"
              >
                <option value="workspace">Paleography Workspace</option>
                <option value="vatican-archive">Vatican Secret Archive</option>
                <option value="enoch-exhibition">Truth Map Exhibition</option>
                <option value="enochian-archive">Enochian &amp; Qabalah</option>
                <option value="castle-vr">Scottish VR Sanctuary</option>
                <option value="codex-museum">Codex Museum Pro</option>
                <option value="codex-ar">Codex AR Portal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                value={newBmTags}
                onChange={(e) => setNewBmTags(e.target.value)}
                placeholder="e.g. Primary Source, Paleography, Dissertation"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-mono text-stone-900 focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
                Reference ID / Shelfmark Slug
              </label>
              <input
                type="text"
                value={newBmRefId}
                onChange={(e) => setNewBmRefId(e.target.value)}
                placeholder="e.g. 1qisa-a or center"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-mono text-stone-900 focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono uppercase text-stone-600 block mb-1 font-bold">
              Research Annotation / Scholarly Note
            </label>
            <textarea
              rows={2}
              value={newBmNotes}
              onChange={(e) => setNewBmNotes(e.target.value)}
              placeholder="Why this codex or chamber is crucial for ongoing investigation..."
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-amber-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsAddFormOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-mono text-stone-600 hover:bg-stone-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-lg text-xs font-mono font-bold shadow-xs cursor-pointer"
            >
              Save Bookmark
            </button>
          </div>
        </form>
      )}

      {/* FILTER & SEARCH CONTROLS BAR */}
      <div className="p-3 bg-white rounded-2xl border border-stone-200 space-y-2.5 shadow-2xs">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, shelfmark, tag (#primary), or note..."
              className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white transition-all font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Primary Favorites Filter Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setOnlyFavorites(!onlyFavorites);
                playPortalWarpSound('chime');
              }}
              id="toggle-favorites-filter-btn"
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                onlyFavorites
                  ? 'bg-amber-100 text-amber-950 border-amber-400 shadow-xs ring-1 ring-amber-400'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-300'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-stone-400'
                }`}
              />
              <span>Favorites Only</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  onlyFavorites ? 'bg-amber-300 text-amber-950' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {favoritesCount}
              </span>
            </button>

            {/* Category Dropdown Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as CategoryFilter)}
              className="px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-300 text-xs font-mono text-stone-800 focus:outline-none focus:border-amber-600 cursor-pointer"
            >
              <option value="all">All Categories ({totalCount})</option>
              <option value="manuscript">Codices &amp; Scrolls</option>
              <option value="vatican-room">Vatican Chambers</option>
              <option value="exhibit">Digital Exhibits</option>
              <option value="angel">Angelic Orders</option>
              <option value="sephirah">Qabalah Sephirot</option>
              <option value="celestial">Celestial Stars</option>
            </select>
          </div>
        </div>

        {/* TAGS FILTER CHIPS BAR */}
        {allUniqueTags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-stone-100">
            <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1 shrink-0 mr-1">
              <Tag className="w-3 h-3" />
              Tags:
            </span>

            {/* Clear tag filter if active */}
            {selectedTagFilter && (
              <button
                onClick={() => setSelectedTagFilter(null)}
                className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-stone-800 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>#{selectedTagFilter}</span>
                <X className="w-2.5 h-2.5" />
              </button>
            )}

            {allUniqueTags.map((tag) => {
              const isSelected = selectedTagFilter === tag;
              if (isSelected) return null;
              const count = bookmarks.filter((b) => b.tags?.includes(tag)).length;
              return (
                <button
                  key={tag}
                  onClick={() => setSelectedTagFilter(tag)}
                  className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-stone-100 hover:bg-amber-100 hover:text-amber-900 text-stone-600 border border-stone-200 transition-colors cursor-pointer"
                >
                  #{tag} <span className="opacity-60 text-[9px]">({count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* DRAG-AND-DROP INSTRUCTION HELPER */}
      <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 px-1">
        <span className="flex items-center gap-1.5">
          <GripVertical className="w-3.5 h-3.5 text-stone-400" />
          <span>Drag items by the grip icon to reorder your research hierarchy</span>
        </span>
        <span>
          Showing {filteredBookmarks.length} of {totalCount} bookmarks
        </span>
      </div>

      {/* BOOKMARKS LIST (DRAGGABLE CARDS) */}
      {filteredBookmarks.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-stone-200 text-stone-500 space-y-3 shadow-2xs">
          <Bookmark className="w-8 h-8 text-amber-700/50 mx-auto" />
          <div>
            <p className="text-sm font-serif font-bold text-stone-800">
              {onlyFavorites
                ? 'No Favorite Bookmarks Found'
                : searchQuery || selectedTagFilter
                ? 'No Bookmarks Match Current Filter'
                : 'No Bookmarks Saved Yet'}
            </p>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
              {onlyFavorites
                ? 'Click the star icon on any bookmark below to mark it as a primary favorite for fast retrieval.'
                : 'Use the bookmark icon across any manuscript, hall, or exhibition to pin it here.'}
            </p>
          </div>

          {(onlyFavorites || searchQuery || selectedTagFilter || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setOnlyFavorites(false);
                setSearchQuery('');
                setSelectedTagFilter(null);
                setSelectedCategory('all');
              }}
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-mono font-semibold transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5" id="bookmarks-draggable-list">
          {filteredBookmarks.map((bm, index) => {
            const isDragged = draggedId === bm.id;
            const isOver = dragOverId === bm.id;
            const isFavorite = !!bm.isFavorite;
            const hasNotes = !!bm.notes;
            const isNotesOpen = expandedNotesId === bm.id;

            return (
              <div
                key={bm.id}
                draggable
                onDragStart={(e) => handleDragStart(e, bm.id)}
                onDragOver={(e) => handleDragOver(e, bm.id)}
                onDragEnd={handleDragEnd}
                onDrop={(e) => handleDrop(e, bm.id)}
                className={`p-3.5 sm:p-4 rounded-2xl bg-white border transition-all shadow-2xs flex flex-col gap-2.5 relative group ${
                  isDragged
                    ? 'opacity-40 border-dashed border-amber-600 scale-[0.98]'
                    : isOver
                    ? 'border-amber-500 bg-amber-50/50 shadow-md ring-2 ring-amber-400'
                    : isFavorite
                    ? 'border-amber-300 bg-gradient-to-r from-amber-50/40 to-white hover:border-amber-400'
                    : 'border-stone-200 hover:border-amber-300 hover:bg-stone-50/50'
                }`}
              >
                {/* Main Row */}
                <div className="flex items-start gap-2.5 sm:gap-3 justify-between">
                  {/* Left: Drag Handle & Reorder Controls */}
                  <div className="flex items-center gap-1 text-stone-400 shrink-0 pt-0.5">
                    <div
                      className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-stone-100 hover:text-stone-700"
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>

                    {/* Quick Move Up / Down Buttons for accessibility */}
                    <div className="flex flex-col -space-y-1">
                      <button
                        onClick={() => handleMoveItem(index, 'up')}
                        disabled={index === 0}
                        className="p-0.5 text-stone-300 hover:text-stone-700 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                        title="Move up in order"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleMoveItem(index, 'down')}
                        disabled={index === bookmarks.length - 1}
                        className="p-0.5 text-stone-300 hover:text-stone-700 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                        title="Move down in order"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Center: Bookmark Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      {/* Category Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[9px] font-bold border uppercase tracking-wider ${getCategoryBadgeClass(
                          bm.category
                        )}`}
                      >
                        {bm.category} • {bm.view}
                      </span>

                      {/* Favorite Ribbon Pill */}
                      {isFavorite && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[9px] font-mono font-bold flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          FAVORITE
                        </span>
                      )}

                      <span className="text-[10px] font-mono text-stone-400">
                        {new Date(bm.timestamp).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-sm text-stone-900 leading-snug">
                      {bm.title}
                    </h4>
                    <p className="text-xs text-stone-500 font-sans mt-0.5">
                      {bm.subtitle}
                    </p>

                    {/* Inline Tags List */}
                    <div className="flex items-center gap-1.5 flex-wrap mt-2">
                      {bm.tags &&
                        bm.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-mono border border-stone-200 transition-colors"
                          >
                            <span>#{tag}</span>
                            <button
                              onClick={() => {
                                onRemoveTagFromBookmark(bm.id, tag);
                                playPortalWarpSound('parchment');
                              }}
                              className="text-stone-400 hover:text-rose-600 transition-colors ml-0.5"
                              title={`Remove tag #${tag}`}
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        ))}

                      {/* Add Tag Button / Input */}
                      {activeTagInputId === bm.id ? (
                        <div className="inline-flex items-center gap-1 bg-white border border-amber-400 rounded-full px-2 py-0.5 shadow-2xs">
                          <Tag className="w-2.5 h-2.5 text-amber-600" />
                          <input
                            type="text"
                            autoFocus
                            value={newTagText}
                            onChange={(e) => setNewTagText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTagSubmit(bm.id);
                              } else if (e.key === 'Escape') {
                                setActiveTagInputId(null);
                              }
                            }}
                            placeholder="Tag name + Enter"
                            className="text-[10px] font-mono text-stone-900 bg-transparent focus:outline-none w-28"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddTagSubmit(bm.id)}
                            className="text-amber-700 hover:text-amber-900"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTagInputId(null)}
                            className="text-stone-400 hover:text-stone-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveTagInputId(bm.id);
                            setNewTagText('');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-50 hover:bg-amber-100 text-stone-500 hover:text-amber-900 text-[10px] font-mono border border-dashed border-stone-300 transition-colors cursor-pointer"
                          title="Add custom tag"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>Add Tag</span>
                        </button>
                      )}

                      {/* Quick Preset Tag Suggestions dropdown when inputting */}
                      {activeTagInputId === bm.id && (
                        <div className="w-full flex items-center gap-1 flex-wrap pt-1">
                          <span className="text-[9px] font-mono text-stone-400">Suggestions:</span>
                          {PRESET_SCHOLARLY_TAGS.filter(
                            (pt) => !bm.tags?.includes(pt)
                          ).slice(0, 4).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                onAddTagToBookmark(bm.id, preset);
                                setActiveTagInputId(null);
                                playPortalWarpSound('chime');
                                showToast(`Added tag #${preset}`);
                              }}
                              className="px-1.5 py-0.2 rounded bg-stone-100 hover:bg-amber-200 text-stone-700 text-[9px] font-mono transition-colors"
                            >
                              +{preset}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions: Favorite Star, Warp Button, Notes Toggle, Trash */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Favorite Toggle Star */}
                    <button
                      onClick={() => {
                        onToggleFavoriteBookmark(bm.id);
                        playPortalWarpSound('seal');
                        showToast(
                          isFavorite
                            ? `Removed "${bm.title}" from favorites`
                            : `Marked "${bm.title}" as favorite`
                        );
                      }}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        isFavorite
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-600 shadow-xs'
                          : 'bg-stone-100 hover:bg-amber-50 text-stone-400 hover:text-amber-600'
                      }`}
                      title={isFavorite ? 'Remove from favorites' : 'Mark as primary favorite'}
                    >
                      <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
                    </button>

                    {/* Warp Navigation Button */}
                    <button
                      onClick={() => {
                        if (onCloseModal) onCloseModal();
                        onNavigateBookmark(bm);
                      }}
                      className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold font-serif shadow-xs hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                      title="Warp to this sacred location"
                    >
                      <span>Warp</span>
                      <ArrowRight className="w-3 h-3 text-amber-400" />
                    </button>

                    {/* Research Notes Toggle */}
                    <button
                      onClick={() => {
                        if (isNotesOpen) {
                          setExpandedNotesId(null);
                        } else {
                          setExpandedNotesId(bm.id);
                          setEditingNotesText((prev) => ({
                            ...prev,
                            [bm.id]: prev[bm.id] ?? (bm.notes || '')
                          }));
                        }
                      }}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        hasNotes || isNotesOpen
                          ? 'bg-stone-200 text-stone-900'
                          : 'bg-stone-100 text-stone-400 hover:text-stone-700'
                      }`}
                      title="Research Notes & Annotations"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Bookmark */}
                    <button
                      onClick={() => {
                        onRemoveBookmark(bm.id);
                        playPortalWarpSound('parchment');
                        showToast(`Removed "${bm.title}"`);
                      }}
                      className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete bookmark"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* EXPANDABLE RESEARCH NOTES ACCORDION */}
                {isNotesOpen && (
                  <div className="mt-1 pt-3 border-t border-stone-200 space-y-2 animate-in slide-in-from-top-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-stone-500 font-bold flex items-center gap-1">
                        <Edit3 className="w-3 h-3 text-amber-700" />
                        Research Annotation &amp; Scholarly Rationale
                      </span>
                      <span className="text-[9px] font-mono text-stone-400">
                        {editingNotesText[bm.id]?.length || 0} chars
                      </span>
                    </div>

                    <textarea
                      rows={2}
                      value={editingNotesText[bm.id] ?? ''}
                      onChange={(e) =>
                        setEditingNotesText((prev) => ({
                          ...prev,
                          [bm.id]: e.target.value
                        }))
                      }
                      placeholder="Add research rationale, textual variants, or dissertation citations..."
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 font-sans focus:outline-none focus:border-amber-600 focus:bg-white transition-all"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setExpandedNotesId(null)}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono text-stone-500 hover:bg-stone-100"
                      >
                        Collapse
                      </button>
                      <button
                        onClick={() => handleSaveNotes(bm.id)}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-lg text-xs font-mono font-bold shadow-xs cursor-pointer"
                      >
                        Save Notes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
