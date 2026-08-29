import React from 'react';
import { ExternalLink, Sparkles, BookOpen, Video } from 'lucide-react';

export const TutorialFooter: React.FC = () => {
  return (
    <footer
      id="tutorial-resource-footer"
      className="h-auto md:h-28 vatican-panel-bg rounded-2xl p-5 text-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-8 border border-slate-200/90 shrink-0 shadow-md transition-all"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold font-mono">
            Tutorial Resource &amp; Integration Hub
          </span>
          <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] rounded-full border border-amber-300 font-mono font-semibold">
            Guide [7]
          </span>
        </div>
        <p className="text-xs sm:text-sm font-normal text-slate-600 line-clamp-2 leading-relaxed">
          Learn how to connect Google Cloud Text-to-Speech API and multimodal Google Lens vision with our ancient manuscript digitization pipeline. Follow the step-by-step tutorial.
        </p>
      </div>

      <div className="hidden md:block h-12 w-px bg-slate-200 shrink-0"></div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full md:w-auto">
        <a
          href="https://www.youtube.com/watch?v=NaAB9ogyB-U"
          target="_blank"
          rel="noreferrer"
          id="watch-tutorial-link"
          className="flex-1 md:flex-initial flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white hover:bg-slate-50 rounded-xl text-xs font-medium transition-all border border-slate-300/80 text-slate-800 group shadow-xs hover:border-slate-400"
        >
          <span className="w-2 h-2 bg-red-600 rounded-full group-hover:scale-125 transition-transform"></span>
          <span>Watch Tutorial [7]</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
        </a>

        <a
          href="https://aistudio.google.com"
          target="_blank"
          rel="noreferrer"
          id="open-ai-studio-link"
          className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-medium transition-all shadow-md border border-slate-700 hover:scale-[1.02]"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Open AI Studio</span>
        </a>
      </div>
    </footer>
  );
};

