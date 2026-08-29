import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Palette,
  Wand2,
  Image as ImageIcon,
  Download,
  Maximize2,
  RefreshCw,
  Sliders,
  ChevronRight,
  Eye,
  BookOpen,
  X,
  Plus,
  Upload,
  Check,
  Info,
  Layers,
  ArrowRight,
  Lightbulb,
  Split,
  History,
  Tag,
  Share2,
} from 'lucide-react';
import { Manuscript, ManuscriptIllumination } from '../types';

interface ManuscriptIlluminationStudioProps {
  manuscript: Manuscript;
  selectedLineIndex: number | null;
  onSelectLine: (index: number) => void;
  onClose?: () => void;
  onSaveBookmarkIllumination?: (illum: ManuscriptIllumination) => void;
}

type StudioTab = 'gallery' | 'create' | 'edit';

const ART_STYLE_PRESETS = [
  {
    id: 'illuminated-vellum',
    name: 'Gilded Medieval Vellum',
    description: 'Gold leaf filigree, lapis lazuli blues, vermilion borders, parchment texture',
    badge: '13th-15th Century',
  },
  {
    id: 'byzantine-mosaic',
    name: 'Byzantine Imperial Iconography',
    description: 'Gold leaf tesserae, solemn holy figures, celestial halos, rich imperial purple',
    badge: '6th-10th Century',
  },
  {
    id: 'qumran-desert',
    name: 'Qumran Desert & Archaic Hebrew',
    description: 'Twilight Judean desert ravines, weathered leather scrolls, oil lamp glow',
    badge: '2nd Century BCE',
  },
  {
    id: 'coptic-papyrus',
    name: 'Coptic Monastic Papyrus',
    description: 'Upper Egyptian terracotta ochres, dark brown reed ink, stylized monastic figures',
    badge: '4th Century CE',
  },
  {
    id: 'celestial-vision',
    name: 'Celestial Angelic Vision',
    description: 'Multi-winged seraphim, cosmic celestial spheres, radiant golden emanations',
    badge: 'Apocalyptic',
  },
  {
    id: 'renaissance-altar',
    name: 'Classical Sacred Oil Painting',
    description: 'Chiaroscuro lighting, deep atmospheric depth, masterwork oil on gesso panel',
    badge: 'Masterwork',
  },
];

const EDIT_QUICK_MODIFIERS = [
  'Add brilliant 24k gold leaf gilding and celestial rays around the figures',
  'Transform background into a rugged Qumran desert canyon at twilight',
  'Add delicate lapis lazuli and vermilion illuminated marginalia borders',
  'Introduce ancient multi-winged seraphim in the celestial sky above',
  'Add antique cracked vellum parchment texture and aged sepia tones',
  'Place an open ancient scroll with glowing calligraphy in the center',
];

export const ManuscriptIlluminationStudio: React.FC<ManuscriptIlluminationStudioProps> = ({
  manuscript,
  selectedLineIndex,
  onSelectLine,
  onClose,
  onSaveBookmarkIllumination,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('gallery');

  // Gallery state
  const [activeIlluminationId, setActiveIlluminationId] = useState<string>(
    manuscript.illuminations?.[0]?.id || ''
  );
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Creation state
  const [selectedStyle, setSelectedStyle] = useState<string>(ART_STYLE_PRESETS[0].name);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1:1' | '4:3' | '3:4'>('16:9');
  const [targetLineIndex, setTargetLineIndex] = useState<number>(
    selectedLineIndex !== null ? selectedLineIndex : 0
  );
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [generatedArtworks, setGeneratedArtworks] = useState<ManuscriptIllumination[]>([]);

  // Prompt suggestions
  const [suggestedPrompts, setSuggestedPrompts] = useState<any[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState<boolean>(false);

  // Edit state
  const [sourceImageForEdit, setSourceImageForEdit] = useState<string>(
    manuscript.illuminations?.[0]?.imageUrl || ''
  );
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editedResultImage, setEditedResultImage] = useState<string | null>(null);
  const [showEditComparison, setShowEditComparison] = useState<boolean>(true);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Combine static illuminations and newly generated ones
  const allIlluminations: ManuscriptIllumination[] = [
    ...(manuscript.illuminations || []),
    ...generatedArtworks,
  ];

  const currentIllumination =
    allIlluminations.find((il) => il.id === activeIlluminationId) ||
    allIlluminations[0] ||
    null;

  // Handler for generating new illumination matching translated words
  const handleGenerateIllumination = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    const translatedWords =
      manuscript.englishTranslation[targetLineIndex] || manuscript.englishTranslation[0];

    try {
      const response = await fetch('/api/gemini/generate-illumination', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt.trim() || undefined,
          translatedWords,
          manuscriptTitle: `${manuscript.title} (${manuscript.shelfmark})`,
          style: selectedStyle,
          aspectRatio,
          imageSize: '1K',
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.imageUrl) {
        throw new Error(data.error || 'Failed to generate illumination image');
      }

      const newIllumination: ManuscriptIllumination = {
        id: `gen-illum-${Date.now()}`,
        manuscriptId: manuscript.id,
        lineIndex: targetLineIndex,
        title: `Illumination: Line ${targetLineIndex + 1}`,
        translatedExcerpt: translatedWords,
        imageUrl: data.imageUrl,
        artStyle: selectedStyle,
        artCaption: data.commentary || `Generated manuscript illumination visualizing "${translatedWords}" in ${selectedStyle} style.`,
        promptUsed: data.prompt,
        isAiGenerated: true,
        timestamp: Date.now(),
      };

      setGeneratedArtworks((prev) => [newIllumination, ...prev]);
      setActiveIlluminationId(newIllumination.id);
      setActiveTab('gallery');
      showToast('New manuscript illumination created successfully!');
    } catch (err: any) {
      console.error('Illumination generation failed:', err);
      setGenerationError(err.message || 'An error occurred during image generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handler for editing an illumination
  const handleEditIllumination = async () => {
    if (!sourceImageForEdit || !editPrompt.trim()) {
      setEditError('Please select a source image and enter an editing instruction.');
      return;
    }

    setIsEditing(true);
    setEditError(null);

    try {
      const response = await fetch('/api/gemini/edit-illumination', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourceImageForEdit,
          editPrompt: editPrompt.trim(),
          style: selectedStyle,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.imageUrl) {
        throw new Error(data.error || 'Failed to edit illumination image');
      }

      setEditedResultImage(data.imageUrl);

      const editedIllumination: ManuscriptIllumination = {
        id: `edit-illum-${Date.now()}`,
        manuscriptId: manuscript.id,
        lineIndex: selectedLineIndex !== null ? selectedLineIndex : undefined,
        title: `Edited: ${editPrompt.slice(0, 30)}...`,
        translatedExcerpt: manuscript.englishTranslation[0],
        imageUrl: data.imageUrl,
        artStyle: `${selectedStyle} (AI Edited)`,
        artCaption: `Modified manuscript illumination: "${editPrompt}"`,
        promptUsed: data.editPrompt,
        isAiGenerated: true,
        timestamp: Date.now(),
      };

      setGeneratedArtworks((prev) => [editedIllumination, ...prev]);
      showToast('Illumination edited successfully!');
    } catch (err: any) {
      console.error('Illumination editing failed:', err);
      setEditError(err.message || 'An error occurred while editing the image.');
    } finally {
      setIsEditing(false);
    }
  };

  // Handler for AI prompt suggestions based on translated words
  const handleFetchPromptSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const lineText =
        manuscript.englishTranslation[targetLineIndex] ||
        manuscript.englishTranslation.join(' ');

      const response = await fetch('/api/gemini/suggest-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          translatedText: lineText,
          manuscriptTitle: manuscript.title,
          language: manuscript.language,
          scriptType: manuscript.scriptType,
        }),
      });

      const data = await response.json();
      if (data.success && data.suggestions?.themes) {
        setSuggestedPrompts(data.suggestions.themes);
        showToast('Generated 3 historical illumination concepts');
      }
    } catch (err) {
      console.error('Failed to get suggestions:', err);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Image file upload for editing
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setSourceImageForEdit(event.target.result as string);
        showToast('Custom manuscript image uploaded');
      }
    };
    reader.readAsDataURL(file);
  };

  // Download image helper
  const handleDownload = (imageUrl: string, filename: string) => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `${filename.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Illumination saved to downloads');
  };

  return (
    <div
      id="manuscript-illumination-studio"
      className="vatican-panel-bg rounded-2xl border border-stone-200/90 shadow-xl flex flex-col overflow-hidden transition-all text-stone-800"
    >
      {/* Studio Header Bar */}
      <div className="p-4 sm:p-5 border-b border-stone-200 bg-white/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 text-stone-950 flex items-center justify-center shadow-sm">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-base sm:text-lg text-stone-900">
                Manuscript Illumination &amp; Vision Studio
              </h2>
              <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Gemini Image AI
              </span>
            </div>
            <p className="text-xs text-stone-500 font-sans">
              Visualizing translated words into museum-grade medieval &amp; ancient illuminated miniatures
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 bg-stone-100/90 p-1 rounded-xl border border-stone-200 shadow-2xs">
          <button
            onClick={() => setActiveTab('gallery')}
            id="tab-illumination-gallery"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'gallery'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>Illuminations ({allIlluminations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('create')}
            id="tab-illumination-create"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'create'
                ? 'bg-amber-600 text-stone-950 shadow-xs font-bold'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Create with AI</span>
          </button>

          <button
            onClick={() => setActiveTab('edit')}
            id="tab-illumination-edit"
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Edit Image</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-stone-200 text-stone-500 transition-colors ml-1"
              title="Close Illumination Studio"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Toast alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-amber-700 text-stone-950 text-xs font-semibold px-4 py-2 text-center shadow-md flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TAB 1: GALLERY & MATCHING TRANSLATIONS */}
      {activeTab === 'gallery' && (
        <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Main Illumination Canvas (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {currentIllumination ? (
              <div className="bg-stone-900 rounded-2xl p-2 md:p-3 border border-stone-800 shadow-lg relative group overflow-hidden">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50 flex items-center justify-center">
                  <img
                    src={currentIllumination.imageUrl}
                    alt={currentIllumination.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  {/* Overlay Controls */}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <button
                      onClick={() => setLightboxImage(currentIllumination.imageUrl)}
                      className="p-2 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md text-stone-200 hover:text-white transition-all shadow-md cursor-pointer"
                      title="Expand Lightbox"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        handleDownload(
                          currentIllumination.imageUrl,
                          `${manuscript.shelfmark}-${currentIllumination.title}`
                        )
                      }
                      className="p-2 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md text-stone-200 hover:text-white transition-all shadow-md cursor-pointer"
                      title="Download Illumination"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Bottom title banner */}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/90 text-stone-950 px-2 py-0.5 rounded">
                        {currentIllumination.artStyle}
                      </span>
                      {currentIllumination.isAiGenerated && (
                        <span className="text-[10px] font-mono bg-emerald-500/80 text-white px-2 py-0.5 rounded flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> AI Generated
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-base md:text-lg drop-shadow">
                      {currentIllumination.title}
                    </h3>
                  </div>
                </div>

                {/* Paired Translated Words Card */}
                <div className="mt-3 p-4 bg-stone-800/90 rounded-xl border border-stone-700/80 text-stone-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Translated Verse Visualized:
                    </span>
                    {currentIllumination.lineIndex !== undefined && (
                      <span className="text-[10px] font-mono bg-stone-700 px-2 py-0.5 rounded text-stone-300">
                        Line {currentIllumination.lineIndex + 1}
                      </span>
                    )}
                  </div>
                  <blockquote className="text-sm font-serif italic text-amber-100 leading-relaxed border-l-2 border-amber-500/80 pl-3 py-0.5 my-2 bg-stone-900/40 rounded-r">
                    "{currentIllumination.translatedExcerpt}"
                  </blockquote>
                  <p className="text-xs text-stone-300 leading-relaxed font-sans mt-2">
                    {currentIllumination.artCaption}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-stone-50 rounded-2xl p-8 border border-dashed border-stone-300 text-center flex flex-col items-center justify-center min-h-[320px]">
                <ImageIcon className="w-10 h-10 text-stone-300 mb-2" />
                <p className="text-sm font-semibold text-stone-600">No illuminations created yet</p>
                <p className="text-xs text-stone-400 max-w-sm mt-1">
                  Use the 'Create with AI' tab to generate manuscript artwork matching your translated words.
                </p>
              </div>
            )}
          </div>

          {/* Right: Illumination Gallery List & Line Matcher (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-100">
                <h4 className="font-serif font-bold text-sm text-stone-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-600" />
                  <span>Illumination Folios ({allIlluminations.length})</span>
                </h4>
                <button
                  onClick={() => setActiveTab('create')}
                  className="text-xs text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New Art
                </button>
              </div>

              {/* Thumbnails list */}
              <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
                {allIlluminations.map((illum) => {
                  const isSelected = illum.id === activeIlluminationId;
                  return (
                    <div
                      key={illum.id}
                      onClick={() => {
                        setActiveIlluminationId(illum.id);
                        if (illum.lineIndex !== undefined) {
                          onSelectLine(illum.lineIndex);
                        }
                      }}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex gap-3 items-center ${
                        isSelected
                          ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-200/50 shadow-xs'
                          : 'bg-stone-50/60 border-stone-200 hover:bg-stone-100/80'
                      }`}
                    >
                      <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-stone-900 relative">
                        <img
                          src={illum.imageUrl}
                          alt={illum.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-serif font-bold text-xs text-stone-900 truncate">
                          {illum.title}
                        </h5>
                        <p className="text-[11px] text-stone-500 font-serif italic truncate">
                          "{illum.translatedExcerpt}"
                        </p>
                        <span className="text-[9px] font-mono text-amber-800 block mt-0.5">
                          {illum.artStyle.split('&')[0]}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-amber-600 translate-x-0.5' : 'text-stone-300'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Quick action footer */}
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    if (currentIllumination) {
                      setSourceImageForEdit(currentIllumination.imageUrl);
                      setActiveTab('edit');
                    }
                  }}
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Edit in AI Studio</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CREATE WITH AI (Text to Image matching words) */}
      {activeTab === 'create' && (
        <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left controls (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Step 1: Select Translated Manuscript Line */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
              <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider flex items-center justify-between mb-2">
                <span>1. Select Translated Manuscript Line:</span>
                <span className="text-[10px] font-normal text-amber-800">
                  Line {targetLineIndex + 1} of {manuscript.englishTranslation.length}
                </span>
              </label>

              <select
                value={targetLineIndex}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setTargetLineIndex(idx);
                  onSelectLine(idx);
                }}
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-xs font-serif bg-stone-50 focus:outline-none focus:border-amber-500 mb-2 cursor-pointer"
              >
                {manuscript.englishTranslation.map((line, idx) => (
                  <option key={idx} value={idx}>
                    L.{idx + 1}: {line.slice(0, 75)}...
                  </option>
                ))}
              </select>

              {/* Active verse preview */}
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl">
                <span className="text-[10px] font-mono uppercase font-bold text-amber-900 block mb-0.5">
                  Translated Passage to Illustrate:
                </span>
                <p className="text-xs font-serif italic text-stone-800 leading-relaxed">
                  "{manuscript.englishTranslation[targetLineIndex]}"
                </p>
              </div>
            </div>

            {/* Step 2: Choose Historical Art Style */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs">
              <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider block mb-2">
                2. Historical Art &amp; Paleographical Style:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ART_STYLE_PRESETS.map((style) => {
                  const isSelected = selectedStyle === style.name;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.name)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-50/90 border-amber-400 ring-2 ring-amber-200/50 shadow-xs'
                          : 'bg-stone-50/60 border-stone-200 hover:bg-stone-100/70'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-serif font-bold text-xs text-stone-900">
                          {style.name}
                        </span>
                        <span className="text-[9px] font-mono bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded">
                          {style.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-snug line-clamp-2">
                        {style.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Aspect Ratio & Custom Prompt Builder */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider">
                  3. Canvas Aspect Ratio:
                </label>
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200">
                  {(['16:9', '1:1', '4:3', '3:4'] as const).map((ar) => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setAspectRatio(ar)}
                      className={`px-2 py-1 rounded text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                        aspectRatio === ar
                          ? 'bg-white text-amber-900 shadow-2xs border border-stone-200'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider">
                    Custom Prompt Details (Optional):
                  </label>
                  <button
                    type="button"
                    onClick={handleFetchPromptSuggestions}
                    disabled={isLoadingSuggestions}
                    className="text-[11px] text-amber-800 hover:text-amber-950 font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Lightbulb className="w-3 h-3 text-amber-600" />
                    {isLoadingSuggestions ? 'Generating concepts...' : 'Suggest 3 Art Prompts'}
                  </button>
                </div>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="e.g. Majestic desert canyon at sunset with golden celestial light beaming across rugged cliffs, gold leaf stars in sky, lapis lazuli blues..."
                  className="w-full border border-stone-300 rounded-xl p-3 text-xs font-sans bg-stone-50 focus:outline-none focus:border-amber-500 min-h-[70px]"
                />
              </div>

              {/* Suggestions chips */}
              {suggestedPrompts.length > 0 && (
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-stone-500 block">
                    AI Suggested Illumination Concepts:
                  </span>
                  <div className="space-y-1.5">
                    {suggestedPrompts.map((theme, i) => (
                      <div
                        key={i}
                        onClick={() => {
                          setCustomPrompt(theme.prompt);
                          setSelectedStyle(theme.styleName);
                          showToast(`Applied concept: ${theme.styleName}`);
                        }}
                        className="p-2 bg-white rounded-lg border border-stone-200 hover:border-amber-400 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-stone-800">
                          <span>{theme.styleName}</span>
                          <span className="text-[9px] font-mono text-amber-700">Click to apply</span>
                        </div>
                        <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                          {theme.visualConcept}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Generate button */}
              <button
                type="button"
                onClick={handleGenerateIllumination}
                disabled={isGenerating}
                id="btn-generate-illumination"
                className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                    <span>Illuminating Manuscript with Gemini Image AI...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-stone-950" />
                    <span>Create Illumination Matching Line {targetLineIndex + 1}</span>
                  </>
                )}
              </button>

              {generationError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                  <strong>Error:</strong> {generationError}
                </div>
              )}
            </div>
          </div>

          {/* Right preview & active manuscript context (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col gap-4">
              <h4 className="font-serif font-bold text-sm text-stone-800 flex items-center gap-2 pb-2 border-b border-stone-100">
                <Info className="w-4 h-4 text-amber-600" />
                <span>Illumination Manuscript Reference</span>
              </h4>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-stone-100 font-mono">
                  <span className="text-stone-500">Shelfmark</span>
                  <span className="font-bold text-stone-800">{manuscript.shelfmark}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100 font-mono">
                  <span className="text-stone-500">Original Script</span>
                  <span className="font-semibold text-amber-900">{manuscript.language}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-stone-100 font-mono">
                  <span className="text-stone-500">Repository</span>
                  <span className="text-stone-700">{manuscript.repository}</span>
                </div>
              </div>

              {/* Sample illuminated thumbnail preview */}
              <div className="aspect-video rounded-xl bg-stone-900 overflow-hidden relative border border-stone-700">
                {currentIllumination ? (
                  <img
                    src={currentIllumination.imageUrl}
                    alt="Current Illumination"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-500 text-xs">
                    Generating preview will appear here
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[11px] text-stone-200 font-serif italic">
                    Selected Style: <strong className="text-amber-400">{selectedStyle}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EDIT ILLUMINATION (Prompt-based Image Editing) */}
      {activeTab === 'edit' && (
        <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Edit Controls (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider">
                  1. Source Manuscript Image to Edit:
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-amber-800 hover:text-amber-950 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload Image
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Thumbnail selector of available illuminations */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {allIlluminations.map((illum) => (
                  <button
                    key={illum.id}
                    type="button"
                    onClick={() => {
                      setSourceImageForEdit(illum.imageUrl);
                      showToast(`Loaded ${illum.title} for editing`);
                    }}
                    className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      sourceImageForEdit === illum.imageUrl
                        ? 'border-amber-600 ring-2 ring-amber-200 scale-105'
                        : 'border-stone-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={illum.imageUrl}
                      alt={illum.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Edit Instruction Prompt */}
            <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
              <label className="text-xs font-bold font-mono text-stone-700 uppercase tracking-wider block">
                2. Text Prompt Instruction to Edit Image:
              </label>

              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g. Add 24k gold leaf gilding and celestial rays around the figures, age the vellum parchment with subtle cracked texture..."
                className="w-full border border-stone-300 rounded-xl p-3 text-xs font-sans bg-stone-50 focus:outline-none focus:border-amber-500 min-h-[80px]"
              />

              {/* Quick modifier chips */}
              <div>
                <span className="text-[10px] font-mono text-stone-500 font-bold uppercase tracking-wider block mb-1.5">
                  Quick Historical Modifiers:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EDIT_QUICK_MODIFIERS.map((mod, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setEditPrompt(mod)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-100 hover:text-amber-900 text-stone-700 border border-stone-200 transition-colors cursor-pointer text-left"
                    >
                      + {mod.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Edit button */}
              <button
                type="button"
                onClick={handleEditIllumination}
                disabled={isEditing || !editPrompt.trim()}
                id="btn-edit-illumination"
                className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isEditing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                    <span>Applying Edits with Gemini Image AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-stone-950" />
                    <span>Apply Text Edits to Illumination</span>
                  </>
                )}
              </button>

              {editError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                  <strong>Error:</strong> {editError}
                </div>
              )}
            </div>
          </div>

          {/* Right: Visual Comparison & Output (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-stone-900 rounded-2xl p-4 border border-stone-800 shadow-md text-stone-200">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-stone-800">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Split className="w-3.5 h-3.5" />
                  {editedResultImage ? 'Before / After Comparison' : 'Source Image Preview'}
                </span>
                {editedResultImage && (
                  <button
                    onClick={() => setShowEditComparison(!showEditComparison)}
                    className="text-[11px] text-stone-300 hover:text-white underline cursor-pointer"
                  >
                    {showEditComparison ? 'Show Output Only' : 'Show Split View'}
                  </button>
                )}
              </div>

              {editedResultImage ? (
                <div className="space-y-3">
                  {showEditComparison ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-stone-400 block mb-1">
                          Original Source
                        </span>
                        <div className="aspect-video rounded-lg overflow-hidden bg-black">
                          <img
                            src={sourceImageForEdit}
                            alt="Original"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-amber-400 block mb-1">
                          AI Edited Result
                        </span>
                        <div className="aspect-video rounded-lg overflow-hidden bg-black border border-amber-500/50">
                          <img
                            src={editedResultImage}
                            alt="Edited Result"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-video rounded-xl overflow-hidden bg-black border border-amber-500">
                      <img
                        src={editedResultImage}
                        alt="Edited Result"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setLightboxImage(editedResultImage)}
                      className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" /> Lightbox
                    </button>
                    <button
                      onClick={() => handleDownload(editedResultImage, 'edited-illumination')}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video rounded-xl overflow-hidden bg-black/60 flex items-center justify-center border border-stone-800">
                  {sourceImageForEdit ? (
                    <img
                      src={sourceImageForEdit}
                      alt="Source for editing"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-stone-500">Select an image to preview</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
                alt="Manuscript Illumination Lightbox"
                referrerPolicy="no-referrer"
                className="max-h-[85vh] w-auto rounded-xl object-contain shadow-2xl border border-stone-700"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
