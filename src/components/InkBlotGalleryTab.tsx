import React, { useState, useEffect, useMemo } from 'react';
import {
  ManuscriptInkBlotMarker,
  InkBlotColor,
  InkBlotCategory,
  Manuscript
} from '../types';
import { MANUSCRIPTS } from '../data/manuscripts';
import { DEFAULT_MANUSCRIPT_INK_BLOTS } from '../data/defaultInkBlots';
import {
  PenTool,
  Search,
  Filter,
  Volume2,
  Bookmark,
  Layers,
  Sparkles,
  Tag,
  CheckCircle2,
  Trash2,
  ArrowRight,
  BookOpen,
  Feather,
  Landmark,
  FileText,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sun,
  Lock,
  Globe,
  LucideIcon
} from 'lucide-react';
import { playPortalWarpSound } from '../utils/portalAudio';

interface InkBlotGalleryTabProps {
  onNavigateToManuscript?: (manuscriptId: string, lineIndex?: number | null) => void;
  onSaveToJournal?: (entry: {
    title: string;
    category: InkBlotCategory | string;
    content: string;
    tags: string[];
    referencedItem?: string;
  }) => void;
  activeCategoryFilter?: string;
  onSelectCategoryFilter?: (category: string) => void;
}

const INK_PIGMENT_MAP: Record<
  InkBlotColor,
  { name: string; hex: string; bgClass: string; borderClass: string; textClass: string }
> = {
  'iron-gall': {
    name: 'Iron-Gall Black',
    hex: '#1c1917',
    bgClass: 'bg-stone-900 text-stone-100',
    borderClass: 'border-stone-700',
    textClass: 'text-stone-300'
  },
  'sanguine': {
    name: 'Sanguine Rubrication',
    hex: '#991b1b',
    bgClass: 'bg-red-900/90 text-red-100',
    borderClass: 'border-red-600',
    textClass: 'text-red-300'
  },
  'lapis': {
    name: 'Lapis Lazuli Blue',
    hex: '#1d4ed8',
    bgClass: 'bg-blue-900/90 text-blue-100',
    borderClass: 'border-blue-500',
    textClass: 'text-blue-300'
  },
  'gold-leaf': {
    name: 'Sacred Gold Leaf',
    hex: '#d97706',
    bgClass: 'bg-amber-800/90 text-amber-100',
    borderClass: 'border-amber-400',
    textClass: 'text-amber-300'
  },
  'verdigris': {
    name: 'Verdigris Emerald',
    hex: '#059669',
    bgClass: 'bg-emerald-900/90 text-emerald-100',
    borderClass: 'border-emerald-500',
    textClass: 'text-emerald-300'
  },
  'sepia': {
    name: 'Walnut Sepia',
    hex: '#78350f',
    bgClass: 'bg-amber-950 text-amber-100',
    borderClass: 'border-amber-700',
    textClass: 'text-amber-300'
  }
};

interface CategoryConfig {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  activeBg: string;
  activeBorder: string;
}

const PRESET_CATEGORIES: CategoryConfig[] = [
  {
    id: 'Paleography',
    name: 'Paleography',
    description: 'Script ductus, scribe hands, letterforms, & Nomina Sacra',
    icon: Feather,
    badgeBg: 'bg-amber-950/80',
    badgeBorder: 'border-amber-500/40',
    badgeText: 'text-amber-300',
    activeBg: 'bg-amber-600 text-stone-950 shadow-xs',
    activeBorder: 'border-amber-500'
  },
  {
    id: 'Theology',
    name: 'Theology',
    description: 'Dogmatic doctrine, exegesis, Christology, & soteriology',
    icon: BookOpen,
    badgeBg: 'bg-indigo-950/80',
    badgeBorder: 'border-indigo-500/40',
    badgeText: 'text-indigo-300',
    activeBg: 'bg-indigo-600 text-white shadow-xs',
    activeBorder: 'border-indigo-500'
  },
  {
    id: 'Provenance',
    name: 'Provenance',
    description: 'Archival discovery, chain of custody, Cairo/Sinai acquisitions',
    icon: Landmark,
    badgeBg: 'bg-teal-950/80',
    badgeBorder: 'border-teal-500/40',
    badgeText: 'text-teal-300',
    activeBg: 'bg-teal-600 text-white shadow-xs',
    activeBorder: 'border-teal-500'
  },
  {
    id: 'Codicology',
    name: 'Codicology',
    description: 'Parchment vellum, binding stitches, ink chemistry, & quires',
    icon: Layers,
    badgeBg: 'bg-sky-950/80',
    badgeBorder: 'border-sky-500/40',
    badgeText: 'text-sky-300',
    activeBg: 'bg-sky-600 text-white shadow-xs',
    activeBorder: 'border-sky-500'
  },
  {
    id: 'Enochian',
    name: 'Enochian',
    description: 'Watchers apocalypse, angelic fidel, & celestial visions',
    icon: Sparkles,
    badgeBg: 'bg-yellow-950/80',
    badgeBorder: 'border-yellow-500/40',
    badgeText: 'text-yellow-300',
    activeBg: 'bg-yellow-600 text-stone-950 shadow-xs',
    activeBorder: 'border-yellow-500'
  },
  {
    id: 'Qabalah',
    name: 'Qabalah',
    description: 'Sefirot emanations, divine luminescence, & mystical gematria',
    icon: Sun,
    badgeBg: 'bg-purple-950/80',
    badgeBorder: 'border-purple-500/40',
    badgeText: 'text-purple-300',
    activeBg: 'bg-purple-600 text-white shadow-xs',
    activeBorder: 'border-purple-500'
  },
  {
    id: 'Vatican Vault',
    name: 'Vatican Vault',
    description: 'Secret archive indices, restricted codices, & papal registers',
    icon: Lock,
    badgeBg: 'bg-rose-950/80',
    badgeBorder: 'border-rose-500/40',
    badgeText: 'text-rose-300',
    activeBg: 'bg-rose-600 text-white shadow-xs',
    activeBorder: 'border-rose-500'
  },
  {
    id: 'Astronomy',
    name: 'Astronomy',
    description: 'Cosmology, solar calendars, zodiac, & celestial alignments',
    icon: Globe,
    badgeBg: 'bg-blue-950/80',
    badgeBorder: 'border-blue-500/40',
    badgeText: 'text-blue-300',
    activeBg: 'bg-blue-600 text-white shadow-xs',
    activeBorder: 'border-blue-500'
  },
  {
    id: 'General',
    name: 'General',
    description: 'General marginalia, curatorial remarks, & notes',
    icon: FileText,
    badgeBg: 'bg-stone-900/80',
    badgeBorder: 'border-stone-600',
    badgeText: 'text-stone-300',
    activeBg: 'bg-stone-800 text-white shadow-xs',
    activeBorder: 'border-stone-700'
  }
];

export const InkBlotGalleryTab: React.FC<InkBlotGalleryTabProps> = ({
  onNavigateToManuscript,
  onSaveToJournal,
  activeCategoryFilter,
  onSelectCategoryFilter
}) => {
  const [allBlots, setAllBlots] = useState<
    (ManuscriptInkBlotMarker & { manuscript?: Manuscript })[]
  >([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedManuscriptFilter, setSelectedManuscriptFilter] = useState<string>('all');
  const [selectedPigmentFilter, setSelectedPigmentFilter] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>(() => {
    if (activeCategoryFilter) return activeCategoryFilter;
    try {
      return localStorage.getItem('codex_active_ink_blot_category_filter') || 'all';
    } catch {
      return 'all';
    }
  });
  const [savedSuccessId, setSavedSuccessId] = useState<string | null>(null);

  // Sync external category filter if passed
  useEffect(() => {
    if (activeCategoryFilter !== undefined && activeCategoryFilter !== selectedCategoryFilter) {
      setSelectedCategoryFilter(activeCategoryFilter);
    }
  }, [activeCategoryFilter]);

  const handleUpdateCategoryFilter = (newCategory: string) => {
    setSelectedCategoryFilter(newCategory);
    if (onSelectCategoryFilter) {
      onSelectCategoryFilter(newCategory);
    }
    try {
      localStorage.setItem('codex_active_ink_blot_category_filter', newCategory);
    } catch (e) {
      console.warn('Failed to save category filter', e);
    }
  };

  // Load all ink-blots across all known manuscripts
  const loadAllBlots = () => {
    const combined: (ManuscriptInkBlotMarker & { manuscript?: Manuscript })[] = [];

    MANUSCRIPTS.forEach((ms) => {
      let markers: ManuscriptInkBlotMarker[] = [];
      try {
        const saved = localStorage.getItem(`codex_ink_blots_${ms.id}`);
        if (saved) {
          markers = JSON.parse(saved);
        } else if (DEFAULT_MANUSCRIPT_INK_BLOTS[ms.id]) {
          markers = DEFAULT_MANUSCRIPT_INK_BLOTS[ms.id];
        }
      } catch (e) {
        markers = DEFAULT_MANUSCRIPT_INK_BLOTS[ms.id] || [];
      }

      markers.forEach((m) => {
        combined.push({
          ...m,
          manuscript: ms
        });
      });
    });

    // Sort newest first
    combined.sort((a, b) => b.timestamp - a.timestamp);
    setAllBlots(combined);
  };

  useEffect(() => {
    loadAllBlots();
  }, []);

  const handleDeleteBlot = (blotId: string, manuscriptId: string) => {
    try {
      const storageKey = `codex_ink_blots_${manuscriptId}`;
      const saved = localStorage.getItem(storageKey);
      let list: ManuscriptInkBlotMarker[] = saved
        ? JSON.parse(saved)
        : DEFAULT_MANUSCRIPT_INK_BLOTS[manuscriptId] || [];

      list = list.filter((b) => b.id !== blotId);
      localStorage.setItem(storageKey, JSON.stringify(list));
      loadAllBlots();
    } catch (e) {
      console.warn('Failed to delete ink-blot', e);
    }
  };

  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleSyncToJournal = (
    marker: ManuscriptInkBlotMarker & { manuscript?: Manuscript }
  ) => {
    if (!onSaveToJournal) return;
    const ms = marker.manuscript;
    const msTitle = ms?.title || marker.manuscriptId;
    const shelfmark = ms?.shelfmark || 'Codex';

    const content = `### ✒️ Archival Ink-Blot Snippet: ${marker.title}

**Codex Shelfmark:** ${shelfmark}  
**Category:** ${marker.category}  
**Origin / Date:** ${ms?.origin || 'Vatican Repository'} (${ms?.date || 'Ancient Era'})  
**Location on Folio:** Coordinate (${marker.x}%, ${marker.y}%)  
**Pigment:** ${INK_PIGMENT_MAP[marker.color]?.name || marker.color}  
${marker.lineIndex !== undefined && marker.lineIndex !== null && ms ? `**Linked Text (Line ${marker.lineIndex + 1}):** *"${ms.englishTranslation[marker.lineIndex] || ''}"*\n` : ''}
---

#### Research & Paleographical Observations:
${marker.note}

*Logged from Seeker Sanctum Ink-Blot Gallery*`;

    onSaveToJournal({
      title: `${marker.title} [${shelfmark}]`,
      category: marker.category,
      content,
      tags: [...marker.tags, 'Ink-Blot Gallery', shelfmark, marker.category, marker.color],
      referencedItem: msTitle
    });

    // Update marker status in state
    setSavedSuccessId(marker.id);
    setTimeout(() => setSavedSuccessId(null), 3000);
  };

  // Discover all active categories including custom user ones
  const availableCategories = useMemo(() => {
    const categoryCounts: Record<string, number> = {};
    allBlots.forEach((b) => {
      const cat = b.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    // Merge predefined with any custom categories present in markers
    const categoriesList: {
      id: string;
      name: string;
      count: number;
      config: CategoryConfig;
    }[] = [];

    PRESET_CATEGORIES.forEach((preset) => {
      categoriesList.push({
        id: preset.id,
        name: preset.name,
        count: categoryCounts[preset.id] || 0,
        config: preset
      });
    });

    // Check for custom categories not in presets
    Object.keys(categoryCounts).forEach((customCat) => {
      if (!PRESET_CATEGORIES.some((p) => p.id === customCat)) {
        categoriesList.push({
          id: customCat,
          name: customCat,
          count: categoryCounts[customCat],
          config: {
            id: customCat,
            name: customCat,
            description: `Custom research classification: ${customCat}`,
            icon: Tag,
            badgeBg: 'bg-emerald-950/80',
            badgeBorder: 'border-emerald-500/40',
            badgeText: 'text-emerald-300',
            activeBg: 'bg-emerald-600 text-white shadow-xs',
            activeBorder: 'border-emerald-500'
          }
        });
      }
    });

    return categoriesList;
  }, [allBlots]);

  // Filtering
  const filteredBlots = useMemo(() => {
    return allBlots.filter((blot) => {
      const matchesSearch =
        searchQuery === '' ||
        blot.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blot.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blot.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        blot.manuscript?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blot.manuscript?.shelfmark.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blot.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesManuscript =
        selectedManuscriptFilter === 'all' || blot.manuscriptId === selectedManuscriptFilter;

      const matchesPigment =
        selectedPigmentFilter === 'all' || blot.color === selectedPigmentFilter;

      const matchesCategory =
        selectedCategoryFilter === 'all' || blot.category === selectedCategoryFilter;

      return matchesSearch && matchesManuscript && matchesPigment && matchesCategory;
    });
  }, [allBlots, searchQuery, selectedManuscriptFilter, selectedPigmentFilter, selectedCategoryFilter]);

  const activeCategoryMeta = PRESET_CATEGORIES.find((c) => c.id === selectedCategoryFilter);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedManuscriptFilter !== 'all' ||
    selectedPigmentFilter !== 'all' ||
    selectedCategoryFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedManuscriptFilter('all');
    setSelectedPigmentFilter('all');
    handleUpdateCategoryFilter('all');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Hero Banner */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shadow-xs shrink-0">
            <PenTool className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-serif font-bold text-stone-900">
                Ink-Blot Research Gallery
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-mono font-bold border border-amber-300">
                {allBlots.length} Annotations Recorded
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
              Explore calligraphic markers, margins glosses, and paleographical highlights organized by custom codicological categories.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              if (onNavigateToManuscript && allBlots[0]) {
                onNavigateToManuscript(allBlots[0].manuscriptId, allBlots[0].lineIndex);
                playPortalWarpSound('activate');
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-stone-950 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Open Current Codex</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          CATEGORY FILTER TOGGLE BAR (Thematic Classification System)
         ============================================================ */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-700" />
            <h4 className="text-xs font-serif font-bold text-stone-900 uppercase tracking-wider">
              Filter by Research Category
            </h4>
            <span className="text-[11px] font-mono text-stone-500">
              ({availableCategories.filter((c) => c.count > 0).length} Active Categories)
            </span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="text-[11px] font-mono text-stone-500 hover:text-amber-800 flex items-center gap-1 transition-colors cursor-pointer px-2 py-0.5 rounded-lg hover:bg-stone-100"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Category Filter Toggle Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {/* "All Categories" Toggle Button */}
          <button
            onClick={() => handleUpdateCategoryFilter('all')}
            id="cat-filter-all-btn"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer ${
              selectedCategoryFilter === 'all'
                ? 'bg-stone-900 text-white border-stone-900 font-bold shadow-xs'
                : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200 hover:text-stone-900'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>All Categories</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedCategoryFilter === 'all'
                  ? 'bg-stone-700 text-stone-200'
                  : 'bg-stone-200 text-stone-600'
              }`}
            >
              {allBlots.length}
            </span>
          </button>

          {/* Individual Category Filter Toggles */}
          {availableCategories.map(({ id, name, count, config }) => {
            const Icon = config.icon;
            const isSelected = selectedCategoryFilter === id;

            return (
              <button
                key={id}
                onClick={() => handleUpdateCategoryFilter(isSelected ? 'all' : id)}
                id={`cat-filter-${id.toLowerCase().replace(/\s+/g, '-')}-btn`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? `${config.activeBg} ${config.activeBorder} font-bold ring-2 ring-amber-500/30`
                    : count > 0
                    ? 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100 hover:border-stone-300'
                    : 'bg-stone-50/50 text-stone-400 border-stone-200/50 opacity-60 hover:opacity-100'
                }`}
                title={`${config.description} (${count} items)`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? '' : 'text-stone-500'}`} />
                <span>{name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected
                      ? 'bg-black/25 text-white'
                      : count > 0
                      ? 'bg-amber-100 text-amber-900 font-bold'
                      : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Category Description Banner (if single category selected) */}
        {activeCategoryMeta && (
          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between text-xs text-amber-950 animate-in fade-in">
            <div className="flex items-center gap-2">
              <activeCategoryMeta.icon className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>{activeCategoryMeta.name} Category:</strong> {activeCategoryMeta.description}
              </span>
            </div>
            <button
              onClick={() => handleUpdateCategoryFilter('all')}
              className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              title="Clear category filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Secondary Search & Manuscript/Pigment Filters */}
      <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Text Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ink-blots by title, notes, transcription, tags, or shelfmark..."
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Manuscript Filter */}
          <select
            value={selectedManuscriptFilter}
            onChange={(e) => setSelectedManuscriptFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-800 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="all">All Codices ({MANUSCRIPTS.length})</option>
            {MANUSCRIPTS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shelfmark} — {m.title.slice(0, 24)}...
              </option>
            ))}
          </select>
        </div>

        {/* Pigment Color Chips Filter */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-1 text-[11px] font-mono">
          <span className="text-stone-500 text-xs font-serif font-semibold">Pigment:</span>
          <button
            onClick={() => setSelectedPigmentFilter('all')}
            className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              selectedPigmentFilter === 'all'
                ? 'bg-stone-900 text-white border-stone-900 font-bold'
                : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
            }`}
          >
            All Pigments
          </button>
          {(Object.keys(INK_PIGMENT_MAP) as InkBlotColor[]).map((colorKey) => {
            const p = INK_PIGMENT_MAP[colorKey];
            const isSelected = selectedPigmentFilter === colorKey;
            return (
              <button
                key={colorKey}
                onClick={() => setSelectedPigmentFilter(isSelected ? 'all' : colorKey)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-100 text-amber-950 border-amber-400 font-bold shadow-2xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: p.hex }}
                />
                <span>{p.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between px-1">
        <div className="text-xs text-stone-600 font-mono">
          Showing <strong className="text-stone-900">{filteredBlots.length}</strong> of{' '}
          <strong>{allBlots.length}</strong> research snippets
          {selectedCategoryFilter !== 'all' && (
            <span> in category <strong className="text-amber-800 font-serif">"{selectedCategoryFilter}"</strong></span>
          )}
        </div>
      </div>

      {/* Ink-Blot Snippets Grid */}
      {filteredBlots.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-stone-200 text-stone-500 space-y-3 shadow-2xs">
          <PenTool className="w-10 h-10 text-stone-400 mx-auto" />
          <h4 className="font-serif font-bold text-base text-stone-800">
            No Ink-Blot Snippets Match the Selected Filters
          </h4>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {hasActiveFilters
              ? 'Try resetting category filters or search queries to discover matching codex annotations.'
              : 'Open any manuscript in the Paleography Workspace, switch to the "Ink-Blots" tab, and place calligraphic markers directly on the facsimile image.'}
          </p>
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="mt-2 px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-all cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBlots.map((blot) => {
            const ms = blot.manuscript;
            const pigment = INK_PIGMENT_MAP[blot.color] || INK_PIGMENT_MAP['sanguine'];
            const previewImage = ms?.illuminations?.[0]?.imageUrl;
            const categoryConfig =
              PRESET_CATEGORIES.find((c) => c.id === blot.category) || PRESET_CATEGORIES[PRESET_CATEGORIES.length - 1];
            const CategoryIcon = categoryConfig.icon;

            return (
              <div
                key={blot.id}
                className="rounded-2xl bg-white border border-stone-200 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group shadow-2xs"
              >
                {/* Card Top / Facsimile Thumbnail Header */}
                <div className="relative h-28 bg-stone-950 overflow-hidden border-b border-stone-200 flex items-center justify-center">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt={ms?.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-300"
                    />
                  ) : (
                    <div className="text-stone-400 font-serif text-xs p-4 text-center">
                      {ms?.title || 'Manuscript Codex'}
                    </div>
                  )}

                  {/* Visual Marker Pin overlay on thumbnail */}
                  <div
                    style={{
                      left: `${blot.x}%`,
                      top: `${blot.y}%`,
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: pigment.hex
                    }}
                    className="absolute z-10 w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-pulse"
                    title={`Point (${blot.x}%, ${blot.y}%)`}
                  >
                    <PenTool className="w-2.5 h-2.5 text-white" />
                  </div>

                  {/* Category Badge & Shelfmark Pill */}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs text-amber-300 font-mono text-[10px] border border-amber-500/40 font-semibold">
                      {ms?.shelfmark || 'Codex'}
                    </span>
                    <button
                      onClick={() => handleUpdateCategoryFilter(blot.category)}
                      className={`px-2 py-0.5 rounded-md ${categoryConfig.badgeBg} backdrop-blur-xs ${categoryConfig.badgeText} border ${categoryConfig.badgeBorder} font-mono text-[10px] flex items-center gap-1 hover:opacity-90 transition-opacity cursor-pointer`}
                      title={`Filter by category: ${blot.category}`}
                    >
                      <CategoryIcon className="w-2.5 h-2.5" />
                      <span>{blot.category}</span>
                    </button>
                  </div>

                  {/* Coordinate Tag */}
                  <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-stone-300 font-mono text-[9px]">
                    ({blot.x}%, {blot.y}%)
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Header Title */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-serif font-bold text-sm text-stone-900 line-clamp-1 group-hover:text-amber-900 transition-colors">
                        {blot.title}
                      </h4>
                      <span
                        className="w-3 h-3 rounded-full shrink-0 mt-1 border border-black/20"
                        style={{ backgroundColor: pigment.hex }}
                        title={pigment.name}
                      />
                    </div>

                    <p className="text-[11px] font-mono text-stone-500 mb-2 truncate">
                      {ms?.title} • {ms?.date}
                    </p>

                    {/* Annotation Note Snippet */}
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-700 leading-relaxed font-sans line-clamp-3">
                      {blot.note}
                    </div>

                    {/* Linked Verse / Line Info */}
                    {blot.lineIndex !== undefined && blot.lineIndex !== null && ms && (
                      <div className="mt-2 text-[11px] text-amber-900 font-serif italic line-clamp-1 bg-amber-50/60 px-2 py-1 rounded border border-amber-200/60">
                        Line {blot.lineIndex + 1}: "{ms.englishTranslation[blot.lineIndex] || ''}"
                      </div>
                    )}

                    {/* Tags List */}
                    {blot.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {blot.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 text-[10px] font-mono flex items-center gap-1"
                          >
                            <Tag className="w-2.5 h-2.5 text-stone-400" />
                            <span>{tag}</span>
                          </span>
                        ))}
                        {blot.tags.length > 3 && (
                          <span className="text-[10px] font-mono text-stone-400 self-center">
                            +{blot.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleSpeak(`${blot.title}. ${blot.note}`)}
                        className="p-1.5 text-stone-400 hover:text-amber-800 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
                        title="Read aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      {onSaveToJournal && (
                        <button
                          onClick={() => handleSyncToJournal(blot)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            savedSuccessId === blot.id
                              ? 'text-emerald-600 bg-emerald-50'
                              : 'text-stone-400 hover:text-amber-800 hover:bg-stone-100'
                          }`}
                          title="Save this snippet to Seeker Journal"
                        >
                          {savedSuccessId === blot.id ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteBlot(blot.id, blot.manuscriptId)}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
                        title="Delete marker"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Direct Navigate Back to Original Manuscript View */}
                    {onNavigateToManuscript && (
                      <button
                        onClick={() => {
                          playPortalWarpSound('activate');
                          onNavigateToManuscript(blot.manuscriptId, blot.lineIndex);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                      >
                        <span>View Codex</span>
                        <ArrowRight className="w-3 h-3 text-amber-700" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
