import React from 'react';
import { Manuscript, SeekerClearanceRole } from '../types';
import { ExternalLink, Check, PanelLeftClose, Landmark, Sparkles, BookOpen, Search, Award, Compass, Eye, Globe, MapPin } from 'lucide-react';

interface SidebarProps {
  manuscripts: Manuscript[];
  selectedId: string;
  onSelectManuscript: (id: string) => void;
  onOpenAIStudio: () => void;
  onOpenManuscriptMap?: () => void;
  isManuscriptMapActive?: boolean;
  onOpenVaticanArchive?: () => void;
  isVaticanArchiveActive?: boolean;
  onOpenRotunda?: () => void;
  isRotundaActive?: boolean;
  onOpenCastleVR?: () => void;
  isCastleVRActive?: boolean;
  onOpenCodexAR?: () => void;
  isCodexARActive?: boolean;
  onOpenCodexMuseum?: () => void;
  isCodexMuseumActive?: boolean;
  onOpenEnochExhibition?: () => void;
  isEnochActive?: boolean;
  onOpenEnochianArchive?: () => void;
  isEnochianArchiveActive?: boolean;
  onCloseSidebar?: () => void;
  activeRole?: SeekerClearanceRole;
  onOpenSeekerSanctum?: () => void;
  onOpenOmnisearch?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  manuscripts,
  selectedId,
  onSelectManuscript,
  onOpenAIStudio,
  onOpenManuscriptMap,
  isManuscriptMapActive,
  onOpenVaticanArchive,
  isVaticanArchiveActive,
  onOpenRotunda,
  isRotundaActive,
  onOpenCastleVR,
  isCastleVRActive,
  onOpenCodexAR,
  isCodexARActive,
  onOpenCodexMuseum,
  isCodexMuseumActive,
  onOpenEnochExhibition,
  isEnochActive,
  onOpenEnochianArchive,
  isEnochianArchiveActive,
  onCloseSidebar,
  activeRole,
  onOpenSeekerSanctum,
  onOpenOmnisearch,
}) => {
  return (
    <aside
      id="main-sidebar"
      className="w-64 sm:w-72 max-w-[85vw] border-r border-stone-200 bg-white/95 backdrop-blur-2xl p-3 sm:p-4 flex flex-col gap-4 shrink-0 h-full overflow-y-auto z-20 shadow-sm text-stone-800"
    >
      {/* Seeker Status & Quick Search */}
      <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0">{activeRole?.sealEmoji || '🛡️'}</span>
            <div className="min-w-0">
              <span className="text-[9px] font-mono uppercase tracking-widest text-stone-500 font-bold block">
                Seeker Profile
              </span>
              <h3 className="font-serif font-bold text-xs text-stone-900 truncate">
                {activeRole?.title || 'Archivist'}
              </h3>
            </div>
          </div>
          {onOpenSeekerSanctum && (
            <button
              onClick={onOpenSeekerSanctum}
              className="p-1.5 rounded-lg bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 transition-colors cursor-pointer shadow-2xs"
              title="Open Journal & Clearance Sanctum"
            >
              <Award className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {onOpenOmnisearch && (
          <button
            onClick={onOpenOmnisearch}
            className="mt-2.5 w-full flex items-center justify-between px-2.5 py-1.5 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl text-xs text-stone-700 transition-all cursor-pointer shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-stone-500" />
              <span className="text-[11px] text-stone-500">Search codices...</span>
            </div>
            <kbd className="text-[9px] bg-stone-100 px-1.5 py-0.5 rounded text-stone-600 border border-stone-300 font-mono">
              ⌘K
            </kbd>
          </button>
        )}
      </div>

      {/* Primary Destinations */}
      <div>
        <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-stone-200">
          <div className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-stone-600" />
            <h2 className="text-[11px] font-mono font-bold text-stone-600 uppercase tracking-wider">
              Destinations
            </h2>
          </div>
          {onCloseSidebar && (
            <button
              onClick={onCloseSidebar}
              id="close-sidebar-btn"
              className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Close Sidebar"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="space-y-1">
          {onOpenManuscriptMap && (
            <button
              onClick={onOpenManuscriptMap}
              id="sidebar-btn-manuscript-map"
              className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                isManuscriptMapActive
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Globe className={`w-3.5 h-3.5 ${isManuscriptMapActive ? 'text-stone-950' : 'text-amber-600'}`} />
                <span>Manuscripts Map</span>
              </div>
              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Google Maps
              </span>
            </button>
          )}

          {onOpenEnochExhibition && (
            <button
              onClick={onOpenEnochExhibition}
              className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                isEnochActive
                  ? 'bg-stone-900 text-white font-bold shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-stone-600" />
                <span>Sacred Exhibition</span>
              </div>
              <span className="text-[9px] font-mono opacity-70">Truth Map</span>
            </button>
          )}

          {onOpenVaticanArchive && (
            <button
              onClick={onOpenVaticanArchive}
              className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                isVaticanArchiveActive
                  ? 'bg-stone-900 text-white font-bold shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Landmark className="w-3.5 h-3.5 text-stone-600" />
                <span>Grand Library (3D)</span>
              </div>
              <span className="text-[9px] font-mono opacity-70">VR Vault</span>
            </button>
          )}

          {onOpenRotunda && (
            <button
              onClick={onOpenRotunda}
              id="sidebar-btn-rotunda"
              className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                isRotundaActive
                  ? 'bg-stone-900 text-white font-bold shadow-xs'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-amber-700" />
                <span>Ashworth Rotunda</span>
              </div>
              <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                1894 3D
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Manuscript Catalog */}
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="pb-1.5 mb-2 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-stone-600" />
            <h2 className="text-[11px] font-mono font-bold text-stone-600 uppercase tracking-wider">
              Codex Catalog ({manuscripts.length})
            </h2>
          </div>
        </div>

        <div className="space-y-1 overflow-y-auto pr-1 flex-1 scrollbar-thin" id="manuscript-list">
          {manuscripts.map((ms) => {
            const isSelected = ms.id === selectedId;
            return (
              <button
                key={ms.id}
                id={`repo-btn-${ms.id}`}
                onClick={() => onSelectManuscript(ms.id)}
                className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-white font-medium shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-transparent'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`truncate font-medium ${isSelected ? 'text-white' : 'text-stone-900'}`}>{ms.title}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-stone-300 shrink-0 ml-1" />}
                  </div>
                  <div className="flex items-center justify-between text-[10px] mt-0.5">
                    <span className={`truncate ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>{ms.repository}</span>
                    <span className={`font-mono shrink-0 ml-1 ${isSelected ? 'text-stone-300' : 'text-stone-400'}`}>{ms.date}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom status badge */}
      <div className="mt-auto p-2.5 bg-stone-50 rounded-xl border border-stone-200 flex items-center gap-2">
        <Eye className="w-3.5 h-3.5 text-stone-600 shrink-0" />
        <span className="text-[10px] text-stone-600 font-mono">
          Multispectral Scribe &amp; AI Transcription Ready
        </span>
      </div>
    </aside>
  );
};

