import React, { useState } from 'react';
import { Manuscript, ManuscriptIllumination } from '../types';
import { Sparkles, CheckCircle, Search, Compass, BookOpen, Layers, Palette, Maximize2, X } from 'lucide-react';

interface AiAnalysisPanelProps {
  manuscript: Manuscript;
  selectedLineIndex: number | null;
  onOpenAiScholar?: () => void;
}

export const AiAnalysisPanel: React.FC<AiAnalysisPanelProps> = ({
  manuscript,
  selectedLineIndex,
  onOpenAiScholar,
}) => {
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const matchingIllum: ManuscriptIllumination | undefined =
    selectedLineIndex !== null
      ? manuscript.illuminations?.find((il) => il.lineIndex === selectedLineIndex) ||
        manuscript.illuminations?.[0]
      : manuscript.illuminations?.[0];

  return (
    <div
      id="ai-analysis-panel"
      className="vatican-panel-bg rounded-2xl border border-slate-200/90 shadow-md p-5 flex flex-col justify-between transition-all"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>AI Paleography &amp; Vision</span>
          </h3>
          <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300/80 shadow-2xs">
            Vision OCR Active
          </span>
        </div>

        {/* Primary Insight Callout */}
        <div className="p-3.5 bg-slate-50/90 border border-slate-200/80 rounded-xl mb-4 shadow-2xs">
          <p className="text-xs text-slate-800 leading-relaxed font-normal">
            {manuscript.description}
          </p>
        </div>

        {/* Accuracy and Classification stats */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1 font-mono">
              <span className="text-slate-500 font-medium">OCR Confidence Rate</span>
              <span className="text-slate-900 font-bold">{manuscript.ocrAccuracy}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500 shadow-xs"
                style={{ width: `${manuscript.ocrAccuracy}%` }}
              ></div>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200/70 font-mono">
            <span className="text-slate-500 font-medium">Linguistic Match</span>
            <span className="text-slate-900 font-semibold">{manuscript.language}</span>
          </div>

          <div className="flex justify-between items-center text-xs border-t border-slate-200/70 pt-2 font-mono">
            <span className="text-slate-500 font-medium">Script Period</span>
            <span className="text-amber-800 font-semibold">{manuscript.scriptType}</span>
          </div>

          <div className="flex justify-between items-center text-xs border-t border-slate-200/70 pt-2 font-mono">
            <span className="text-slate-500 font-medium">Curator Archive</span>
            <span className="text-slate-800 font-mono text-[11px] truncate max-w-[160px]">
              {manuscript.repository}
            </span>
          </div>
        </div>

        {/* Launch AI Archival Scholar Oracle button */}
        {onOpenAiScholar && (
          <div className="mt-4 pt-3 border-t border-slate-200/80">
            <button
              onClick={onOpenAiScholar}
              className="w-full py-2 px-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch AI Scholar Oracle (Gemini 3.7)</span>
            </button>
          </div>
        )}
      </div>

      {/* Selected Line inspection & Matching Illumination */}
      {matchingIllum && (
        <div className="mt-4 p-3 bg-stone-900 text-stone-200 border border-stone-800 rounded-xl text-xs shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-amber-400 flex items-center gap-1">
              <Palette className="w-3 h-3 text-amber-400" />
              <span>Matching Illumination</span>
            </span>
            <button
              onClick={() => setLightboxImg(matchingIllum.imageUrl)}
              className="text-stone-400 hover:text-white p-0.5"
              title="Expand artwork"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>

          <div className="aspect-video rounded-lg overflow-hidden bg-black/80 relative border border-stone-700">
            <img
              src={matchingIllum.imageUrl}
              alt={matchingIllum.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2">
              <p className="font-serif font-bold text-xs text-white truncate">
                {matchingIllum.title}
              </p>
            </div>
          </div>

          <p className="text-[11px] font-serif italic text-amber-100/90 leading-snug line-clamp-2">
            "{matchingIllum.translatedExcerpt}"
          </p>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] flex flex-col items-center"
          >
            <button
              onClick={() => setLightboxImg(null)}
              className="absolute -top-10 right-0 text-white hover:text-amber-400 transition-colors p-2"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxImg}
              alt="Illumination Lightbox"
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto rounded-xl object-contain shadow-2xl border border-stone-700"
            />
          </div>
        </div>
      )}
    </div>
  );
};

