import React, { useState } from 'react';
import { Manuscript, ManuscriptIllumination } from '../types';
import {
  Sparkles,
  Wand2,
  Image as ImageIcon,
  Layers,
  ZoomIn,
  Download,
  Share2,
  Filter,
  Eye,
  Check,
  RefreshCw,
  ExternalLink,
  Info,
  Maximize2,
  BookOpen,
  Volume2,
  Copy,
  ChevronRight,
  Palette,
  Sliders,
  X,
} from 'lucide-react';

interface IllustrationGalleryProps {
  manuscript: Manuscript;
  activeLineIndex: number | null;
  onSelectLine: (lineIndex: number) => void;
  onPlayLine?: (text: string, lineIndex: number) => void;
  onOpenBookReader?: () => void;
}

const IMAGEN_ART_STYLES = [
  {
    id: 'gold-medieval',
    name: 'Illuminated Gold-Leaf Vellum',
    description: 'Medieval monastic codex miniature with lapis lazuli pigments, gold leafing & filigree borders',
  },
  {
    id: 'qumran-parchment',
    name: 'Dead Sea Parchment & Mineral Pigments',
    description: 'Hellenistic Jewish scribal painting with aged papyrus/leather grain and charcoal hues',
  },
  {
    id: 'byzantine-uncial',
    name: 'Byzantine Gold Mosaic & Uncial Icon',
    description: 'Imperial Byzantine iconography with haloed saints, cinnabar reds, and mosaic tesserae',
  },
  {
    id: 'ethiopian-solomonic',
    name: "Solomonic Ge'ez Miniatures",
    description: 'High-contrast Ethiopian sacred manuscript miniatures with bold geometric borders & ochre robes',
  },
  {
    id: 'renaissance-fresco',
    name: 'High Renaissance & Merkabah Mysticism',
    description: 'Michelangelo & Raphael styled fresco with deep atmospheric depth and sacred geometry',
  },
];

export const IllustrationGallery: React.FC<IllustrationGalleryProps> = ({
  manuscript,
  activeLineIndex,
  onSelectLine,
  onPlayLine,
  onOpenBookReader,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<string>(IMAGEN_ART_STYLES[0].name);
  const [aspectRatio, setAspectRatio] = useState<string>('16:9');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [targetLineIndex, setTargetLineIndex] = useState<number>(activeLineIndex ?? 0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [galleryItems, setGalleryItems] = useState<ManuscriptIllumination[]>(
    manuscript.illuminations || []
  );
  const [selectedIllumination, setSelectedIllumination] = useState<ManuscriptIllumination | null>(
    manuscript.illuminations?.[0] || null
  );
  const [lightboxImage, setLightboxImage] = useState<ManuscriptIllumination | null>(null);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState<string>('');

  // Sync targetLineIndex when activeLineIndex changes externally
  React.useEffect(() => {
    if (activeLineIndex !== null) {
      setTargetLineIndex(activeLineIndex);
      const matched = galleryItems.find((item) => item.lineIndex === activeLineIndex);
      if (matched) {
        setSelectedIllumination(matched);
      }
    }
  }, [activeLineIndex, galleryItems]);

  // Handle Imagen generation for a specific translated line
  const handleGenerateImagen = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    const translatedText =
      manuscript.englishTranslation[targetLineIndex] ||
      manuscript.englishTranslation[0] ||
      manuscript.title;

    const basePrompt =
      customPrompt.trim() ||
      `An authentic museum-quality historical manuscript illumination depicting the sacred verse: "${translatedText}". Style: ${selectedStyle}. Historical codex: ${manuscript.title}. Featuring rich mineral pigments, burnished gold leaf, genuine parchment texture, and detailed sacred symbolism.`;

    try {
      const response = await fetch('/api/gemini/generate-illumination', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: basePrompt,
          translatedWords: translatedText,
          manuscriptTitle: manuscript.title,
          style: selectedStyle,
          aspectRatio,
          imageSize: '1K',
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.imageUrl) {
        throw new Error(data.error || 'Failed to generate image via Imagen/Gemini API');
      }

      const newIllumination: ManuscriptIllumination = {
        id: `imagen-${Date.now()}`,
        manuscriptId: manuscript.id,
        lineIndex: targetLineIndex,
        title: `Illumination: Line ${targetLineIndex + 1} — "${translatedText.slice(0, 32)}..."`,
        translatedExcerpt: translatedText,
        imageUrl: data.imageUrl,
        artStyle: selectedStyle,
        artCaption:
          data.commentary ||
          `AI Imagen illumination visualizing line ${targetLineIndex + 1} of ${manuscript.title}.`,
        promptUsed: basePrompt,
        isAiGenerated: true,
        timestamp: Date.now(),
      };

      setGalleryItems((prev) => [newIllumination, ...prev]);
      setSelectedIllumination(newIllumination);
      setCustomPrompt('');
    } catch (err: any) {
      console.error('Imagen generation error:', err);
      setGenerationError(err.message || 'Image generation failed. Verify API configuration.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = (prompt: string, id: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  // Filter gallery items by search query or line
  const filteredItems = galleryItems.filter((item) => {
    if (!filterQuery) return true;
    const query = filterQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(query) ||
      item.translatedExcerpt.toLowerCase().includes(query) ||
      item.artStyle.toLowerCase().includes(query) ||
      (item.lineIndex !== undefined && `line ${item.lineIndex + 1}`.includes(query))
    );
  });

  return (
    <div className="w-full flex flex-col gap-5 p-1">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-900 text-stone-100 p-4 rounded-2xl border border-stone-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                Imagen 3.1 &amp; Gemini Vision
              </span>
              <span className="text-xs text-stone-400">
                {galleryItems.length} Visualized Verses
              </span>
            </div>
            <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-0.5">
              Manuscript Translated Line Illustration Gallery
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenBookReader && (
            <button
              onClick={onOpenBookReader}
              className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-stone-700"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>3D Folio View</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Layout: Gallery Matrix & Line Synchronizer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column (7 cols): Visual Gallery of Translated Lines */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          {/* Search & Filter Bar */}
          <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200 shadow-2xs">
            <Filter className="w-4 h-4 text-stone-400 ml-2" />
            <input
              type="text"
              placeholder="Search illustrations by verse, style, or line number (e.g. 'Line 4')..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="flex-1 text-xs text-stone-800 placeholder-stone-400 bg-transparent focus:outline-none"
            />
            {filterQuery && (
              <button
                onClick={() => setFilterQuery('')}
                className="p-1 text-stone-400 hover:text-stone-600 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredItems.map((item) => {
              const isSelected = selectedIllumination?.id === item.id;
              const hasLine = item.lineIndex !== undefined;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedIllumination(item);
                    if (hasLine && item.lineIndex !== undefined) {
                      onSelectLine(item.lineIndex);
                    }
                  }}
                  className={`group relative rounded-xl overflow-hidden border transition-all cursor-pointer bg-stone-900 flex flex-col ${
                    isSelected
                      ? 'border-amber-500 ring-2 ring-amber-500/40 shadow-lg'
                      : 'border-stone-800 hover:border-stone-600 hover:shadow-md'
                  }`}
                >
                  {/* Image Aspect Box */}
                  <div className="aspect-video w-full bg-stone-950 relative overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-black/30 opacity-80 group-hover:opacity-60 transition-opacity" />

                    {/* Top Badges */}
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                      {hasLine && (
                        <span className="text-[10px] font-mono font-bold bg-amber-500 text-stone-950 px-2 py-0.5 rounded shadow-xs">
                          Line {item.lineIndex! + 1}
                        </span>
                      )}
                      {item.isAiGenerated && (
                        <span className="text-[9px] font-mono bg-indigo-900/90 text-indigo-200 border border-indigo-500/40 px-1.5 py-0.5 rounded flex items-center gap-1 shadow-xs ml-auto">
                          <Sparkles className="w-2.5 h-2.5" /> Imagen
                        </span>
                      )}
                    </div>

                    {/* Hover Actions */}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxImage(item);
                        }}
                        className="p-1.5 rounded-lg bg-black/70 hover:bg-black text-white text-xs backdrop-blur-xs transition-colors"
                        title="View Fullscreen"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Metadata */}
                  <div className="p-3 flex flex-col justify-between flex-1 bg-stone-900 text-white">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400 block truncate">
                        {item.artStyle.split('&')[0]}
                      </span>
                      <h4 className="font-serif font-bold text-xs text-stone-100 line-clamp-1 mt-0.5">
                        {item.title}
                      </h4>
                      <p className="text-[11px] font-serif italic text-stone-300 line-clamp-2 mt-1 border-l border-amber-500/50 pl-2">
                        "{item.translatedExcerpt}"
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-stone-800 flex items-center justify-between text-[10px] text-stone-400 font-mono">
                      <span>Click to sync workspace</span>
                      {hasLine && onPlayLine && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlayLine(item.translatedExcerpt, item.lineIndex!);
                          }}
                          className="text-amber-400 hover:text-amber-300 flex items-center gap-1"
                          title="Speak verse"
                        >
                          <Volume2 className="w-3 h-3" /> Audio
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (5 cols): Active Selection Detail & AI Generation Studio */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          {/* Active Illumination Detail Panel */}
          {selectedIllumination ? (
            <div className="bg-stone-900 border border-stone-800 text-white rounded-2xl p-4 shadow-md flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                  Active Reference Artwork
                </span>
                <button
                  onClick={() => setLightboxImage(selectedIllumination)}
                  className="p-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                  title="Expand"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black relative">
                <img
                  src={selectedIllumination.imageUrl}
                  alt={selectedIllumination.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h4 className="font-serif font-bold text-sm text-amber-200">
                  {selectedIllumination.title}
                </h4>
                <blockquote className="mt-1.5 text-xs font-serif italic text-stone-200 border-l-2 border-amber-500 pl-3 py-1 bg-stone-800/60 rounded-r">
                  "{selectedIllumination.translatedExcerpt}"
                </blockquote>
                <p className="mt-2 text-xs text-stone-300 font-sans leading-relaxed">
                  {selectedIllumination.artCaption}
                </p>
              </div>

              {selectedIllumination.promptUsed && (
                <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800 text-[11px] font-mono text-stone-400 flex items-start justify-between gap-2">
                  <span className="line-clamp-2">
                    <strong>Prompt:</strong> {selectedIllumination.promptUsed}
                  </span>
                  <button
                    onClick={() =>
                      handleCopyPrompt(
                        selectedIllumination.promptUsed!,
                        selectedIllumination.id
                      )
                    }
                    className="p-1 rounded hover:bg-stone-800 text-stone-400 hover:text-white shrink-0"
                    title="Copy Prompt"
                  >
                    {copiedPromptId === selectedIllumination.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {/* AI Generator Box for Selected Line */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h4 className="font-serif font-bold text-xs sm:text-sm text-stone-900">
                  Generate Imagen Art for Manuscript Line
                </h4>
              </div>
              <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
                Line {targetLineIndex + 1} of {manuscript.originalText.length}
              </span>
            </div>

            {/* Target Line Selector */}
            <div>
              <label className="text-[11px] font-medium text-stone-700 block mb-1">
                Target Translated Line:
              </label>
              <select
                value={targetLineIndex}
                onChange={(e) => {
                  const idx = parseInt(e.target.value, 10);
                  setTargetLineIndex(idx);
                  onSelectLine(idx);
                }}
                className="w-full text-xs bg-stone-50 border border-stone-300 rounded-lg p-2 font-serif text-stone-800 focus:outline-none focus:border-amber-500"
              >
                {manuscript.englishTranslation.map((line, idx) => (
                  <option key={idx} value={idx}>
                    L.{idx + 1}: {line.slice(0, 60)}...
                  </option>
                ))}
              </select>
            </div>

            {/* Art Style Selector */}
            <div>
              <label className="text-[11px] font-medium text-stone-700 block mb-1">
                Historical Art Style:
              </label>
              <select
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800 focus:outline-none focus:border-amber-500"
              >
                {IMAGEN_ART_STYLES.map((st) => (
                  <option key={st.id} value={st.name}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Prompt Override */}
            <div>
              <label className="text-[11px] font-medium text-stone-700 block mb-1">
                Custom Visual Directives (Optional):
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Add glowing cherubim wings, celestial star charts, deep lapis lazuli sky..."
                rows={2}
                className="w-full text-xs bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            {/* Aspect Ratio */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-stone-700">Aspect Ratio:</span>
              {['16:9', '4:3', '1:1'].map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                    aspectRatio === ratio
                      ? 'bg-amber-600 text-stone-950 font-bold'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            {generationError && (
              <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-200">
                {generationError}
              </p>
            )}

            {/* Submit Button */}
            <button
              onClick={handleGenerateImagen}
              disabled={isGenerating}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Historical Illumination...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Line Illumination</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center gap-3"
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-amber-400 transition-colors p-2"
              title="Close"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxImage.imageUrl}
              alt={lightboxImage.title}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto rounded-xl object-contain shadow-2xl border border-stone-700"
            />
            <div className="text-center text-white max-w-2xl">
              <h3 className="font-serif font-bold text-base text-amber-300">
                {lightboxImage.title}
              </h3>
              <p className="text-xs text-stone-300 italic mt-0.5">
                "{lightboxImage.translatedExcerpt}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
