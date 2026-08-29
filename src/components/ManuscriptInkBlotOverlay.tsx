import React, { useState, useEffect, useRef } from 'react';
import {
  Manuscript,
  ManuscriptInkBlotMarker,
  InkBlotColor,
  InkBlotCategory,
  SeekerJournalEntry
} from '../types';
import {
  PenTool,
  Bookmark,
  Volume2,
  Trash2,
  Edit3,
  Plus,
  X,
  Sparkles,
  Check,
  Tag,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sliders,
  Info,
  Maximize2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Filter,
  SlidersHorizontal
} from 'lucide-react';
import { DEFAULT_MANUSCRIPT_INK_BLOTS } from '../data/defaultInkBlots';

interface ManuscriptInkBlotOverlayProps {
  manuscript: Manuscript;
  activeLineIndex: number | null;
  onSelectLine?: (index: number) => void;
  onSaveToJournal?: (entry: {
    title: string;
    category: InkBlotCategory | 'Paleography' | 'Theology' | 'Provenance' | 'Codicology' | 'Enochian' | 'Qabalah' | 'Vatican Vault' | 'Astronomy' | 'General' | string;
    content: string;
    tags: string[];
    referencedItem?: string;
  }) => void;
  spectralFilter?: string;
  zoomLevel?: number;
  activeCategoryFilter?: string;
  onSelectCategoryFilter?: (category: string) => void;
}

const INK_COLORS: {
  id: InkBlotColor;
  name: string;
  latinName: string;
  hex: string;
  bgClass: string;
  borderClass: string;
  glowClass: string;
  dropletColor: string;
}[] = [
  {
    id: 'iron-gall',
    name: 'Iron-Gall Black',
    latinName: 'Atramentum',
    hex: '#1c1917',
    bgClass: 'bg-stone-900',
    borderClass: 'border-stone-700',
    glowClass: 'shadow-[0_0_15px_rgba(28,25,23,0.7)]',
    dropletColor: '#1c1917'
  },
  {
    id: 'sanguine',
    name: 'Sanguine Rubrication',
    latinName: 'Rubrica',
    hex: '#991b1b',
    bgClass: 'bg-red-800',
    borderClass: 'border-red-600',
    glowClass: 'shadow-[0_0_18px_rgba(153,27,27,0.75)]',
    dropletColor: '#991b1b'
  },
  {
    id: 'lapis',
    name: 'Lapis Lazuli Blue',
    latinName: 'Ultramarinum',
    hex: '#1d4ed8',
    bgClass: 'bg-blue-700',
    borderClass: 'border-blue-500',
    glowClass: 'shadow-[0_0_18px_rgba(29,78,216,0.75)]',
    dropletColor: '#1d4ed8'
  },
  {
    id: 'gold-leaf',
    name: 'Sacred Gold Leaf',
    latinName: 'Aurum Foliatum',
    hex: '#d97706',
    bgClass: 'bg-amber-600',
    borderClass: 'border-amber-400',
    glowClass: 'shadow-[0_0_20px_rgba(217,119,6,0.85)]',
    dropletColor: '#d97706'
  },
  {
    id: 'verdigris',
    name: 'Verdigris Emerald',
    latinName: 'Viride Aeris',
    hex: '#059669',
    bgClass: 'bg-emerald-700',
    borderClass: 'border-emerald-500',
    glowClass: 'shadow-[0_0_18px_rgba(5,150,105,0.75)]',
    dropletColor: '#059669'
  },
  {
    id: 'sepia',
    name: 'Walnut Sepia',
    latinName: 'Sepia Juglandis',
    hex: '#78350f',
    bgClass: 'bg-amber-900',
    borderClass: 'border-amber-700',
    glowClass: 'shadow-[0_0_15px_rgba(120,53,15,0.75)]',
    dropletColor: '#78350f'
  }
];

export const ManuscriptInkBlotOverlay: React.FC<ManuscriptInkBlotOverlayProps> = ({
  manuscript,
  activeLineIndex,
  onSelectLine,
  onSaveToJournal,
  spectralFilter = 'natural',
  zoomLevel = 100,
  activeCategoryFilter,
  onSelectCategoryFilter
}) => {
  // Load markers for this manuscript from localStorage or default seed
  const storageKey = `codex_ink_blots_${manuscript.id}`;
  const [markers, setMarkers] = useState<ManuscriptInkBlotMarker[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved ink blots', e);
    }
    return DEFAULT_MANUSCRIPT_INK_BLOTS[manuscript.id] || [];
  });

  // Mode state
  const [isAnnotateMode, setIsAnnotateMode] = useState<boolean>(false);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [editingMarker, setEditingMarker] = useState<ManuscriptInkBlotMarker | null>(null);
  const [activeColorFilter, setActiveColorFilter] = useState<string>('all');
  const [localCategoryFilter, setLocalCategoryFilter] = useState<string>(() => {
    if (activeCategoryFilter) return activeCategoryFilter;
    try {
      return localStorage.getItem('codex_active_ink_blot_category_filter') || 'all';
    } catch {
      return 'all';
    }
  });
  const [savedStatusId, setSavedStatusId] = useState<string | null>(null);
  const [hoveredMarkerId, setHoveredMarkerId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Sync external category filter if passed
  useEffect(() => {
    if (activeCategoryFilter !== undefined) {
      setLocalCategoryFilter(activeCategoryFilter);
    }
  }, [activeCategoryFilter]);

  const effectiveCategoryFilter =
    activeCategoryFilter !== undefined ? activeCategoryFilter : localCategoryFilter;

  const handleSetCategoryHighlight = (category: string) => {
    setLocalCategoryFilter(category);
    if (onSelectCategoryFilter) {
      onSelectCategoryFilter(category);
    }
    try {
      localStorage.setItem('codex_active_ink_blot_category_filter', category);
    } catch (e) {
      console.warn(e);
    }
  };

  // Pending marker placement (while editor is open)
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);

  // Form states for creating/editing note
  const [formTitle, setFormTitle] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');
  const [formColor, setFormColor] = useState<InkBlotColor>('sanguine');
  const [formCategory, setFormCategory] = useState<InkBlotCategory | string>('Paleography');
  const [formTags, setFormTags] = useState<string>('');
  const [formLineIdx, setFormLineIdx] = useState<number | ''>('');

  const stageContainerRef = useRef<HTMLDivElement>(null);

  // Persist markers to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(markers));
    } catch (e) {
      console.warn('Error saving ink blots to localStorage', e);
    }
  }, [markers, storageKey]);

  // Reset markers when switching manuscripts
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`codex_ink_blots_${manuscript.id}`);
      if (saved) {
        setMarkers(JSON.parse(saved));
      } else {
        setMarkers(DEFAULT_MANUSCRIPT_INK_BLOTS[manuscript.id] || []);
      }
    } catch {
      setMarkers(DEFAULT_MANUSCRIPT_INK_BLOTS[manuscript.id] || []);
    }
    setSelectedMarkerId(null);
    setEditingMarker(null);
    setPendingCoords(null);
  }, [manuscript.id]);

  // Handle clicking on the manuscript stage to place a marker
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAnnotateMode) return;
    if (!stageContainerRef.current) return;

    const rect = stageContainerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const xPct = Math.max(2, Math.min(98, (clickX / rect.width) * 100));
    const yPct = Math.max(2, Math.min(98, (clickY / rect.height) * 100));

    // Preset sensible defaults based on activeLineIndex
    const defaultLine = activeLineIndex !== null ? activeLineIndex : 0;
    const defaultLineText = manuscript.englishTranslation[defaultLine] || '';

    setPendingCoords({ x: Number(xPct.toFixed(1)), y: Number(yPct.toFixed(1)) });
    setEditingMarker(null);
    setFormTitle(`Archival Highlight: Line ${defaultLine + 1}`);
    setFormNote(`Paleographical observation regarding "${defaultLineText.slice(0, 45)}..."`);
    setFormColor('sanguine');
    setFormCategory('Paleography');
    setFormLineIdx(defaultLine);
    setFormTags(`Scribal Ductus, ${manuscript.shelfmark}, Note`);
  };

  const handleSaveMarkerForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingMarker) {
      // Update existing
      const updated: ManuscriptInkBlotMarker = {
        ...editingMarker,
        title: formTitle.trim(),
        note: formNote.trim(),
        color: formColor,
        category: formCategory,
        lineIndex: formLineIdx !== '' ? Number(formLineIdx) : undefined,
        tags: tagsArray,
        timestamp: Date.now()
      };
      setMarkers((prev) => prev.map((m) => (m.id === editingMarker.id ? updated : m)));
      setSelectedMarkerId(updated.id);
      setEditingMarker(null);
    } else if (pendingCoords) {
      // Create new
      const newMarker: ManuscriptInkBlotMarker = {
        id: `blot-${Date.now()}`,
        manuscriptId: manuscript.id,
        x: pendingCoords.x,
        y: pendingCoords.y,
        color: formColor,
        title: formTitle.trim(),
        note: formNote.trim(),
        lineIndex: formLineIdx !== '' ? Number(formLineIdx) : undefined,
        category: formCategory,
        tags: tagsArray,
        timestamp: Date.now(),
        authorTitle: 'Apostolic Archivist',
        isSavedToJournal: false
      };
      setMarkers((prev) => [...prev, newMarker]);
      setSelectedMarkerId(newMarker.id);
      setPendingCoords(null);
    }
  };

  const handleDeleteMarker = (id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
    if (selectedMarkerId === id) setSelectedMarkerId(null);
    if (editingMarker?.id === id) setEditingMarker(null);
  };

  const handleEditClick = (marker: ManuscriptInkBlotMarker) => {
    setEditingMarker(marker);
    setPendingCoords(null);
    setFormTitle(marker.title);
    setFormNote(marker.note);
    setFormColor(marker.color);
    setFormCategory(marker.category);
    setFormLineIdx(marker.lineIndex !== undefined && marker.lineIndex !== null ? marker.lineIndex : '');
    setFormTags(marker.tags.join(', '));
  };

  const handleSaveToSeekerJournal = (marker: ManuscriptInkBlotMarker) => {
    if (!onSaveToJournal) return;

    const formattedJournalContent = `### ✒️ Archival Ink-Blot Highlight: ${marker.title}

**Codex Shelfmark:** ${manuscript.shelfmark}  
**Repository:** ${manuscript.repository} (${manuscript.date})  
**Script / Language:** ${manuscript.language} (${manuscript.scriptType})  
**Spatial Coordinates:** Point (${marker.x}%, ${marker.y}%)  
**Pigment Pigmentation:** ${INK_COLORS.find((c) => c.id === marker.color)?.name || marker.color}  
${marker.lineIndex !== undefined ? `**Associated Passage:** Line ${marker.lineIndex + 1}: *"${manuscript.englishTranslation[marker.lineIndex] || ''}"*\n` : ''}
---

#### Research & Paleographical Notes:
${marker.note}

*Logged via Vatican Archival Ink-Blot Studio at ${new Date(marker.timestamp).toLocaleString()}*`;

    onSaveToJournal({
      title: `${marker.title} (${manuscript.shelfmark})`,
      category: marker.category,
      content: formattedJournalContent,
      tags: [...marker.tags, 'Ink-Blot', manuscript.shelfmark, marker.color],
      referencedItem: manuscript.title
    });

    // Mark as saved locally
    setMarkers((prev) =>
      prev.map((m) => (m.id === marker.id ? { ...m, isSavedToJournal: true } : m))
    );
    setSavedStatusId(marker.id);
    setTimeout(() => setSavedStatusId(null), 3000);
  };

  const handleSaveAllToJournal = () => {
    if (!onSaveToJournal || markers.length === 0) return;

    const allBlotsContent = `## 📜 Consolidated Manuscript Annotations: ${manuscript.title}
**Shelfmark:** ${manuscript.shelfmark} | **Origin:** ${manuscript.origin} (${manuscript.date})

${markers
  .map(
    (m, i) => `### ${i + 1}. ${m.title} [${m.category}]
- **Pigment:** ${m.color} | **Location:** (${m.x}%, ${m.y}%)
- **Notes:** ${m.note}
- **Tags:** ${m.tags.join(', ')}`
  )
  .join('\n\n')}
`;

    onSaveToJournal({
      title: `Complete Ink-Blot Annotations: ${manuscript.shelfmark}`,
      category: 'Paleography',
      content: allBlotsContent,
      tags: ['Ink-Blots-Collection', manuscript.shelfmark, 'Vatican Study'],
      referencedItem: manuscript.title
    });

    setMarkers((prev) => prev.map((m) => ({ ...m, isSavedToJournal: true })));
    setSavedStatusId('all');
    setTimeout(() => setSavedStatusId(null), 3000);
  };

  const handleSpeakNote = (textToRead: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  // Primary image source to display for manuscript facsimile
  const primaryIllumination = manuscript.illuminations?.[0];
  const displayImage = primaryIllumination?.imageUrl;

  const filteredMarkers =
    activeColorFilter === 'all'
      ? markers
      : markers.filter((m) => m.color === activeColorFilter);

  const selectedMarker = markers.find((m) => m.id === selectedMarkerId);

  const matchingCategoryCount =
    effectiveCategoryFilter !== 'all'
      ? markers.filter((m) => m.category === effectiveCategoryFilter).length
      : 0;

  return (
    <div className="flex flex-col bg-stone-900 text-stone-100 rounded-2xl overflow-hidden border border-stone-800 shadow-xl relative">
      {/* Top Controls Toolbar */}
      <div className="p-3 bg-stone-950/90 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <PenTool className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-stone-200 text-sm flex items-center gap-1.5">
              <span>Interactive Ink-Blot Annotator</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800/60">
                {markers.length} Notes Placed
              </span>
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Placement Mode */}
          <button
            onClick={() => {
              setIsAnnotateMode(!isAnnotateMode);
              if (!isAnnotateMode) {
                setSelectedMarkerId(null);
                setEditingMarker(null);
              }
            }}
            id="toggle-ink-blot-placement-btn"
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
              isAnnotateMode
                ? 'bg-amber-500 text-stone-950 ring-2 ring-amber-300 animate-pulse'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{isAnnotateMode ? 'Click Canvas to Place Blot' : '✒️ Add Ink-Blot'}</span>
          </button>

          {/* Save All to Seeker Journal */}
          {onSaveToJournal && markers.length > 0 && (
            <button
              onClick={handleSaveAllToJournal}
              className="px-2.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30 flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors"
              title="Sync all ink-blots into Seeker Sanctum Journal"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {savedStatusId === 'all' ? 'Synced to Journal!' : 'Sync All to Journal'}
              </span>
            </button>
          )}

          {/* Toggle Drawer */}
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 cursor-pointer"
            title="Toggle Notes Drawer"
          >
            {isDrawerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Active Category Filter Highlight Banner */}
      {effectiveCategoryFilter !== 'all' && (
        <div className="px-4 py-2.5 bg-gradient-to-r from-amber-950/80 via-stone-950 to-amber-950/80 border-b border-amber-500/40 flex flex-wrap items-center justify-between gap-2.5 text-xs text-amber-200 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-stone-300 font-medium">Gallery Category Filter:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400 text-amber-300 font-bold font-mono text-[11px] shadow-xs flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>{effectiveCategoryFilter}</span>
              </span>
              <span className="text-[11px] font-mono text-amber-300/80">
                — {matchingCategoryCount} marker{matchingCategoryCount === 1 ? '' : 's'} illuminated on this folio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSetCategoryHighlight('all')}
              className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-amber-300 flex items-center gap-1 text-[11px] font-mono border border-amber-500/30 transition-all cursor-pointer shadow-2xs"
              title="Clear category highlight"
            >
              <X className="w-3 h-3" />
              <span>Clear Highlight</span>
            </button>
          </div>
        </div>
      )}

      {/* Mode Instruction Notice */}
      {isAnnotateMode && (
        <div className="bg-gradient-to-r from-amber-600/90 via-amber-500/90 to-amber-600/90 text-stone-950 px-4 py-2 text-xs font-medium flex items-center justify-between shadow-inner animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-stone-950 animate-ping" />
            <span>
              <strong>Ink-Blot Mode Active:</strong> Click or tap anywhere on the manuscript to drop an antique calligraphic marker and journal note.
            </span>
          </div>
          <button
            onClick={() => setIsAnnotateMode(false)}
            className="px-2 py-0.5 rounded bg-stone-950 text-amber-300 text-[11px] font-mono hover:bg-stone-900 cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* Main Interactive Stage with Facsimile & Ink-Blots */}
      <div className="relative min-h-[460px] max-h-[640px] bg-stone-950 flex items-center justify-center p-3 sm:p-5 overflow-hidden select-none">
        {/* Parchment / Illuminated Manuscript Facsimile Canvas Container */}
        <div
          ref={stageContainerRef}
          onClick={handleStageClick}
          className={`relative max-w-full max-h-[580px] rounded-xl overflow-hidden border border-stone-800 shadow-2xl transition-all duration-200 ${
            isAnnotateMode ? 'cursor-crosshair ring-2 ring-amber-500/60' : 'cursor-default'
          }`}
          style={{
            transform: `scale(${zoomLevel / 100})`,
            transformOrigin: 'center center'
          }}
        >
          {/* Manuscript Image or Textured Realistic Codex Canvas */}
          {displayImage ? (
            <img
              src={displayImage}
              alt={manuscript.title}
              referrerPolicy="no-referrer"
              className="max-h-[550px] w-auto object-contain pointer-events-none rounded-xl"
              style={{
                filter:
                  spectralFilter === 'infrared'
                    ? 'grayscale(100%) contrast(2.0) brightness(0.9)'
                    : spectralFilter === 'multispectral'
                    ? 'hue-rotate(220deg) saturate(2.2) contrast(1.4)'
                    : spectralFilter === 'inverted'
                    ? 'invert(90%) hue-rotate(180deg)'
                    : 'none'
              }}
            />
          ) : (
            /* Fallback Parchment Script Display */
            <div className="w-[520px] h-[480px] bg-[#f7f2e7] p-8 text-stone-900 font-serif rounded-xl flex flex-col justify-between border border-amber-900/30">
              <div className="text-center font-bold text-base text-amber-900 border-b border-amber-900/20 pb-2">
                {manuscript.title} ({manuscript.shelfmark})
              </div>
              <div className="space-y-3 my-auto text-sm leading-relaxed">
                {manuscript.originalText.slice(0, 5).map((l, idx) => (
                  <p key={idx} className="opacity-90">
                    {l}
                  </p>
                ))}
              </div>
              <div className="text-[11px] font-mono text-stone-500 text-center">
                {manuscript.repository}
              </div>
            </div>
          )}

          {/* Interactive Placed Ink-Blot Markers */}
          {filteredMarkers.map((marker, index) => {
            const colorDef = INK_COLORS.find((c) => c.id === marker.color) || INK_COLORS[0];
            const isSelected = selectedMarkerId === marker.id;
            const isHovered = hoveredMarkerId === marker.id;
            const isCategoryMatch =
              effectiveCategoryFilter !== 'all' && marker.category === effectiveCategoryFilter;
            const hasActiveCatFilter = effectiveCategoryFilter !== 'all';
            const isDimmed = hasActiveCatFilter && !isCategoryMatch && !isSelected;

            return (
              <div
                key={marker.id}
                style={{
                  left: `${marker.x}%`,
                  top: `${marker.y}%`,
                  transform: 'translate(-50%, -50%)',
                  animationDelay: `${Math.min(index * 40, 300)}ms`
                }}
                className={`absolute z-20 group ink-blot-marker-drop transition-opacity duration-300 ${
                  isDimmed ? 'opacity-35 hover:opacity-100 filter grayscale-[40%]' : 'opacity-100'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMarkerId(marker.id);
                  if (onSelectLine && marker.lineIndex !== undefined && marker.lineIndex !== null) {
                    onSelectLine(marker.lineIndex);
                  }
                }}
                onMouseEnter={() => setHoveredMarkerId(marker.id)}
                onMouseLeave={() => setHoveredMarkerId(null)}
              >
                {/* Category Match Pulsing Beacon & Floating Tag */}
                {isCategoryMatch && (
                  <>
                    <span className="absolute -inset-4 rounded-full border-2 border-amber-400/80 bg-amber-500/20 animate-ping pointer-events-none" />
                    <span className="absolute -inset-2.5 rounded-full border-2 border-amber-400 bg-amber-400/30 pointer-events-none shadow-[0_0_20px_rgba(245,158,11,0.85)] category-highlight-beacon" />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-stone-950/95 border-2 border-amber-400 text-amber-300 text-[10px] font-mono font-bold whitespace-nowrap shadow-2xl flex items-center gap-1 z-35 pointer-events-none ring-2 ring-amber-400/40 animate-bounce">
                      <Sparkles className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      <span>{marker.category}</span>
                    </div>
                  </>
                )}

                {/* Organic Ink-Blot Droplet Visual */}
                <div
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                    colorDef.bgClass
                  } ${colorDef.borderClass} border-2 ${
                    isSelected
                      ? 'scale-125 ring-4 ring-amber-400 z-30 shadow-lg'
                      : isCategoryMatch
                      ? 'scale-125 ring-4 ring-amber-400 ring-offset-2 ring-offset-stone-950 shadow-[0_0_25px_rgba(245,158,11,0.9)] z-30'
                      : 'hover:scale-115'
                  } ${colorDef.glowClass}`}
                >
                  {/* Fluid Organic Splatter / Bleed Effect Rings */}
                  <span
                    className="absolute -inset-1.5 rounded-full opacity-40 animate-pulse pointer-events-none"
                    style={{ backgroundColor: colorDef.dropletColor }}
                  />

                  {/* Icon or Sequence Number */}
                  <PenTool className={`w-3.5 h-3.5 stroke-[2.5] ${isCategoryMatch ? 'text-amber-200' : 'text-white'}`} />

                  {/* Mini Category Indicator Tag */}
                  {marker.isSavedToJournal && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border border-stone-900 flex items-center justify-center">
                      <Check className="w-2 h-2 text-white stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Hover Tooltip Card */}
                {(isHovered || isSelected) && !editingMarker && !pendingCoords && (
                  <div
                    className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2.5 rounded-xl bg-stone-950/95 border border-stone-700 text-white shadow-2xl backdrop-blur-md z-40 pointer-events-auto animate-in fade-in zoom-in-95 duration-150`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-400 mb-1">
                      <span className="uppercase font-bold">{marker.category}</span>
                      <span>{colorDef.name}</span>
                    </div>
                    <h5 className="font-serif font-bold text-xs text-stone-100 line-clamp-1">
                      {marker.title}
                    </h5>
                    <p className="text-[11px] text-stone-300 font-sans line-clamp-2 mt-1 leading-snug">
                      {marker.note}
                    </p>

                    <div className="mt-2 pt-2 border-t border-stone-800 flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSpeakNote(`${marker.title}. ${marker.note}`)}
                          className="p-1 rounded hover:bg-stone-800 text-stone-400 hover:text-amber-300"
                          title="Read aloud"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleEditClick(marker)}
                          className="p-1 rounded hover:bg-stone-800 text-stone-400 hover:text-stone-200"
                          title="Edit note"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteMarker(marker.id)}
                          className="p-1 rounded hover:bg-red-950/50 text-stone-400 hover:text-red-400"
                          title="Delete note"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      {onSaveToJournal && (
                        <button
                          onClick={() => handleSaveToSeekerJournal(marker)}
                          className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Bookmark className="w-2.5 h-2.5" />
                          <span>{savedStatusId === marker.id ? 'Saved!' : 'Save to Journal'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Pending Placement Marker Drop Indicator with Gentle Fade-In, Scale-Up & Ripple Effect */}
          {pendingCoords && (
            <div
              style={{
                left: `${pendingCoords.x}%`,
                top: `${pendingCoords.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
              className="absolute z-30 flex items-center justify-center pointer-events-none ink-blot-marker-drop"
            >
              {/* Concentric ink ripple bleed spreading outward */}
              <span className="absolute w-12 h-12 rounded-full border-2 border-amber-400/80 bg-amber-500/20 ink-blot-ripple" />
              <span
                className="absolute w-8 h-8 rounded-full border border-amber-300/70 bg-amber-400/30 ink-blot-ripple"
                style={{ animationDelay: '0.12s' }}
              />

              {/* Central Droplet Indicator */}
              <div className="relative w-8 h-8 rounded-full bg-amber-500 border-2 border-white shadow-xl flex items-center justify-center animate-bounce">
                <PenTool className="w-4 h-4 text-stone-950 stroke-[2.5]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Marker Creation / Editing Modal Popover */}
      {(pendingCoords || editingMarker) && (
        <div
          className="absolute inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            setPendingCoords(null);
            setEditingMarker(null);
          }}
        >
          <div
            className="w-full max-w-lg bg-stone-900 border border-stone-700 rounded-2xl p-5 shadow-2xl text-stone-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <PenTool className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-stone-100">
                    {editingMarker ? 'Edit Ink-Blot Annotation' : 'New Manuscript Ink-Blot Note'}
                  </h4>
                  <span className="text-[11px] font-mono text-stone-400">
                    Coordinate: (
                    {editingMarker ? editingMarker.x : pendingCoords?.x}%,{' '}
                    {editingMarker ? editingMarker.y : pendingCoords?.y}%)
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setPendingCoords(null);
                  setEditingMarker(null);
                }}
                className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMarkerForm} className="space-y-4 text-xs">
              {/* Note Title */}
              <div>
                <label className="block text-stone-300 font-medium mb-1">
                  Annotation Title / Paleographical Feature:
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Scriptorium Colophon, Nomina Sacra, Margin Gloss..."
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-xl text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Ink Pigment Color Selection */}
              <div>
                <label className="block text-stone-300 font-medium mb-1.5">
                  Archival Ink Pigment:
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {INK_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setFormColor(c.id)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        formColor === c.id
                          ? 'border-amber-400 bg-stone-800 shadow-md ring-1 ring-amber-400'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: c.dropletColor }}
                      />
                      <span className="text-[9px] font-mono truncate max-w-full text-stone-300">
                        {c.name.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Research Notes & Highlight Content */}
              <div>
                <label className="block text-stone-300 font-medium mb-1">
                  Research Highlights &amp; Observations:
                </label>
                <textarea
                  rows={3}
                  required
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="Enter transcription analysis, textual variants, ink composition remarks, or theological insights..."
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-xl text-stone-100 focus:outline-none focus:border-amber-500 font-sans leading-relaxed"
                />
              </div>

              {/* Category & Associated Line */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 font-medium mb-1">Category:</label>
                  <select
                    value={formCategory}
                    onChange={(e: any) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="Paleography">Paleography (Script &amp; Hand)</option>
                    <option value="Theology">Theology (Doctrine &amp; Exegesis)</option>
                    <option value="Provenance">Provenance (Acquisition &amp; History)</option>
                    <option value="Codicology">Codicology (Parchment &amp; Binding)</option>
                    <option value="Enochian">Enochian (Angelic Revelation)</option>
                    <option value="Qabalah">Qabalah (Mysticism &amp; Sefirot)</option>
                    <option value="Vatican Vault">Vatican Vault (Secret Archives)</option>
                    <option value="Astronomy">Astronomy (Cosmology &amp; Calendar)</option>
                    <option value="General">General Research</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">
                    Link to Verse / Line:
                  </label>
                  <select
                    value={formLineIdx}
                    onChange={(e) =>
                      setFormLineIdx(e.target.value !== '' ? Number(e.target.value) : '')
                    }
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="">-- General / Entire Folio --</option>
                    {manuscript.englishTranslation.map((t, idx) => (
                      <option key={idx} value={idx}>
                        Line {idx + 1}: {t.slice(0, 35)}...
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-stone-300 font-medium mb-1">
                  Tags (comma-separated):
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="e.g. Scriptorium, Uncial, Quire, Nomina Sacra"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingCoords(null);
                    setEditingMarker(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold flex items-center gap-1.5 shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingMarker ? 'Update Note' : 'Place Ink-Blot'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collapsible Drawer: All Ink-Blots on this Manuscript */}
      {isDrawerOpen && (
        <div className="p-4 bg-stone-950 border-t border-stone-800 max-h-72 overflow-y-auto space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="font-serif font-bold text-xs text-stone-300 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>All Folio Annotations ({markers.length})</span>
            </h5>

            {/* Color Filter */}
            <div className="flex items-center gap-1 text-[10px] font-mono">
              <span className="text-stone-500">Filter:</span>
              <button
                onClick={() => setActiveColorFilter('all')}
                className={`px-2 py-0.5 rounded ${
                  activeColorFilter === 'all'
                    ? 'bg-amber-500 text-stone-950 font-bold'
                    : 'bg-stone-800 text-stone-400'
                }`}
              >
                All
              </button>
              {INK_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveColorFilter(c.id)}
                  className={`w-4 h-4 rounded-full border ${
                    activeColorFilter === c.id ? 'ring-2 ring-white scale-110' : 'opacity-70'
                  }`}
                  style={{ backgroundColor: c.dropletColor }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredMarkers.map((marker) => {
              const colorDef = INK_COLORS.find((c) => c.id === marker.color) || INK_COLORS[0];
              const isCategoryMatch =
                effectiveCategoryFilter !== 'all' && marker.category === effectiveCategoryFilter;

              return (
                <div
                  key={marker.id}
                  onClick={() => {
                    setSelectedMarkerId(marker.id);
                    if (onSelectLine && marker.lineIndex !== undefined && marker.lineIndex !== null) {
                      onSelectLine(marker.lineIndex);
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    selectedMarkerId === marker.id
                      ? 'bg-stone-800 border-amber-500 shadow-md ring-2 ring-amber-400/50'
                      : isCategoryMatch
                      ? 'bg-amber-950/40 border-amber-400/90 shadow-md ring-1 ring-amber-400/60'
                      : 'bg-stone-900 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-bold ${isCategoryMatch ? 'text-amber-300' : 'text-amber-400'}`}>
                          {marker.category}
                        </span>
                        {isCategoryMatch && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] border border-amber-400/50 flex items-center gap-0.5">
                            <Sparkles className="w-2 h-2 text-amber-400" />
                            <span>Match</span>
                          </span>
                        )}
                      </div>
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: colorDef.dropletColor }}
                        title={colorDef.name}
                      />
                    </div>
                    <h6 className="font-serif font-bold text-xs text-stone-100">{marker.title}</h6>
                    <p className="text-[11px] text-stone-400 line-clamp-2 mt-1 font-sans">
                      {marker.note}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[10px]">
                    <span className="font-mono text-stone-500">
                      ({marker.x}%, {marker.y}%)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSpeakNote(`${marker.title}. ${marker.note}`);
                        }}
                        className="p-1 text-stone-400 hover:text-white"
                        title="Read note aloud"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                      {onSaveToJournal && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSaveToSeekerJournal(marker);
                          }}
                          className="px-2 py-0.5 rounded bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-stone-950 font-bold"
                          title="Save to Seeker Journal"
                        >
                          {marker.isSavedToJournal ? 'In Journal' : 'Save'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
