import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, Download, PanelLeftClose, PanelLeft, Shield, Compass, Landmark, Search, BookOpen, ChevronDown, Eye, Layers, Globe, MapPin, Columns } from 'lucide-react';
import { toggleVaticanAtmosphereSound, playPortalWarpSound } from '../utils/portalAudio';
import { AppViewType } from '../types';

interface HeaderProps {
  onOpenExport: () => void;
  accessibilityMode: boolean;
  onToggleAccessibility: () => void;
  activeView: AppViewType;
  onToggleView: (view: AppViewType) => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenSeekerSanctum?: () => void;
  onOpenOmnisearch?: () => void;
  onOpenAiScholar?: () => void;
  activeRoleTitle?: string;
  activeRoleEmoji?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenExport,
  accessibilityMode,
  onToggleAccessibility,
  activeView,
  onToggleView,
  isSidebarOpen = true,
  onToggleSidebar,
  onOpenSeekerSanctum,
  onOpenOmnisearch,
  onOpenAiScholar,
  activeRoleTitle = 'Apostolic Archivist',
  activeRoleEmoji = '🛡️'
}) => {
  const [isChantPlaying, setIsChantPlaying] = useState<boolean>(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState<boolean>(false);

  const handleToggleChant = () => {
    const nextState = !isChantPlaying;
    setIsChantPlaying(nextState);
    toggleVaticanAtmosphereSound(nextState, 0.18);
    playPortalWarpSound('activate');
  };

  const isMoreActive = ['castle-vr', 'codex-museum', 'codex-ar', 'enochian-archive', 'rotunda'].includes(activeView);

  return (
    <header
      className="h-16 border-b border-stone-200 bg-white/95 backdrop-blur-xl flex items-center justify-between px-3 sm:px-6 shrink-0 z-30 shadow-xs text-stone-800 w-full max-w-full"
      id="main-app-header"
    >
      {/* Left: Sidebar Toggle & Brand */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            id="toggle-sidebar-header-btn"
            className={`p-2 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isSidebarOpen
                ? 'bg-stone-100 border-stone-300 text-stone-700 hover:bg-stone-200'
                : 'bg-stone-200 border-stone-300 text-stone-800 hover:bg-stone-300'
            }`}
            title={isSidebarOpen ? 'Hide Catalog Sidebar' : 'Show Catalog Sidebar'}
            aria-label={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          >
            {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
          </button>
        )}

        <button
          onClick={onOpenSeekerSanctum}
          id="header-seeker-sanctum-logo-btn"
          className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
          title="Open Seeker Sanctum & Clearance Profile"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-stone-100 border border-stone-300 rounded-xl flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
            <span className="text-sm sm:text-base">{activeRoleEmoji}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base tracking-wide text-stone-900 truncate group-hover:text-stone-700 transition-colors">
                ARCHIVUM <span className="text-stone-600 font-semibold">APOSTOLICUM</span>
              </h1>
              <span className="px-2 py-0.5 bg-stone-100 text-stone-700 text-[10px] font-mono font-semibold rounded-full uppercase tracking-wider hidden lg:inline-block border border-stone-200">
                Sacred Archive
              </span>
            </div>
            <span className="text-[10px] text-stone-500 font-mono tracking-wider -mt-0.5 hidden sm:block truncate">
              The Lost Books of Enoch &amp; Ancient Codices
            </span>
          </div>
        </button>
      </div>

      {/* Center: Simplified Main Navigation */}
      <nav className="flex items-center p-1 bg-stone-100/90 rounded-2xl border border-stone-200 shadow-inner">
        {/* 1. Exhibition (Truth Map & Lost Books) */}
        <button
          onClick={() => {
            setIsMoreMenuOpen(false);
            onToggleView('enoch-exhibition');
          }}
          id="header-tab-exhibition-btn"
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'enoch-exhibition'
              ? 'bg-stone-900 text-white font-bold shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Exhibition</span>
        </button>

        {/* 2. Grand Library (3D VR Vault) */}
        <button
          onClick={() => {
            setIsMoreMenuOpen(false);
            onToggleView('vatican-archive');
          }}
          id="header-tab-vatican-btn"
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'vatican-archive'
              ? 'bg-stone-900 text-white font-bold shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
          }`}
        >
          <Landmark className="w-3.5 h-3.5" />
          <span>Grand Library (3D)</span>
        </button>

        {/* 3. World Manuscript Map (Google Maps) */}
        <button
          onClick={() => {
            setIsMoreMenuOpen(false);
            onToggleView('manuscript-map');
          }}
          id="header-tab-maps-btn"
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'manuscript-map'
              ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
          }`}
          title="Pin-Point Every Manuscript Found on Google Maps"
        >
          <Globe className="w-3.5 h-3.5 text-amber-600" />
          <span>Manuscript Map</span>
        </button>

        {/* 4. Paleography Workspace / Manuscript Reader */}
        <button
          onClick={() => {
            setIsMoreMenuOpen(false);
            onToggleView('workspace');
          }}
          id="header-tab-workspace-btn"
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'workspace'
              ? 'bg-stone-900 text-white font-bold shadow-xs'
              : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Manuscript Reader</span>
        </button>

        {/* 4. More Sanctuaries Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
            id="header-tab-more-sanctuaries-btn"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              isMoreActive
                ? 'bg-stone-900 text-white font-bold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3D Portals</span>
            <span className="sm:hidden">More</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isMoreMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMoreMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white border border-stone-200 rounded-2xl p-2 shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              onClick={() => setIsMoreMenuOpen(false)}
            >
              <div className="text-[10px] font-mono uppercase tracking-widest text-stone-500 px-2.5 py-1">
                Dimensional Sanctuaries
              </div>
              <button
                onClick={() => onToggleView('rotunda')}
                id="header-tab-rotunda-btn"
                className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeView === 'rotunda' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-amber-600" />
                <div>
                  <div className="font-semibold flex items-center gap-1.5">
                    <span>Ashworth Rotunda</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 font-mono">1894</span>
                  </div>
                  <div className="text-[10px] text-stone-500 font-light">Victorian 4-Room Library &amp; Marble Atrium</div>
                </div>
              </button>
              <button
                onClick={() => onToggleView('castle-vr')}
                className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeView === 'castle-vr' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <div>
                  <div className="font-semibold">Scottish Ruin VR</div>
                  <div className="text-[10px] text-stone-500 font-light">Atmospheric 3D Gaze Portal</div>
                </div>
              </button>
              <button
                onClick={() => onToggleView('codex-museum')}
                className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeView === 'codex-museum' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-sky-500" />
                <div>
                  <div className="font-semibold">The Codex Museum</div>
                  <div className="text-[10px] text-stone-500 font-light">6-Wing Museum Walkthrough</div>
                </div>
              </button>
              <button
                onClick={() => onToggleView('codex-ar')}
                className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeView === 'codex-ar' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <div>
                  <div className="font-semibold">Codex AR Portal</div>
                  <div className="text-[10px] text-stone-500 font-light">Place Codices in Real Space</div>
                </div>
              </button>
              <button
                onClick={() => onToggleView('enochian-archive')}
                className={`w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeView === 'enochian-archive' ? 'bg-stone-900 text-white font-bold' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <div>
                  <div className="font-semibold">Enochian &amp; Qabalah</div>
                  <div className="text-[10px] text-stone-500 font-light">Tree of Life &amp; Dee System</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Right: Quick Tools */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* AI Archival Scholar Oracle */}
        {onOpenAiScholar && (
          <button
            onClick={onOpenAiScholar}
            id="header-ai-scholar-oracle-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500/15 to-amber-600/20 hover:from-amber-500/25 hover:to-amber-600/35 text-amber-900 border border-amber-400/40 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Ask AI Archival Scholar & Oracle (Gemini 3.7)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
            <span className="hidden lg:inline font-serif font-bold">AI Scholar</span>
          </button>
        )}

        {/* Omnisearch */}
        {onOpenOmnisearch && (
          <button
            onClick={onOpenOmnisearch}
            id="header-omnisearch-btn"
            className="flex items-center gap-2 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 hover:border-stone-300 rounded-xl text-xs text-stone-700 transition-all cursor-pointer shadow-xs"
            title="Search Archive (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-stone-600" />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden lg:inline-block text-[9px] bg-white px-1.5 py-0.5 rounded text-stone-600 border border-stone-300 font-mono shadow-2xs">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Ambient Audio */}
        <button
          onClick={handleToggleChant}
          id="toggle-cathedral-sound-header-btn"
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            isChantPlaying
              ? 'bg-stone-200 border-stone-400 text-stone-900 shadow-xs'
              : 'border-stone-200 bg-stone-100 text-stone-600 hover:text-stone-900'
          }`}
          title={isChantPlaying ? 'Mute Atmosphere Audio' : 'Play Cathedral Ambient Audio'}
        >
          {isChantPlaying ? <Volume2 className="w-4 h-4 text-stone-800" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Export Dossier */}
        <button
          onClick={onOpenExport}
          id="export-findings-btn"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </header>
  );
};

