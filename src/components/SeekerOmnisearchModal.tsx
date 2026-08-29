import React, { useState, useMemo, useEffect, useRef } from 'react';
import { MANUSCRIPTS } from '../data/manuscripts';
import { ENOCH_EXHIBITS } from './BookOfEnochExhibition';
import { SEPHIROTH_DATA } from './EnochianQabalahArchive';
import { WATCHER_STAR_BEACONS, CELESTIAL_NODES } from './CelestialStarMapMuseum';
import { CODEX_MUSEUM_LORE } from './CodexMuseumPro';
import { MANUSCRIPT_MAP_ITEMS } from '../data/manuscriptLocations';
import { playPortalWarpSound } from '../utils/portalAudio';
import {
  Search,
  X,
  Sparkles,
  BookOpen,
  ArrowRight,
  Bookmark,
  Check,
  Compass,
  Star,
  Shield,
  Layers,
  Flame,
  Globe,
  Tag,
  MapPin
} from 'lucide-react';
import { SeekerBookmark, AppViewType } from '../types';

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Manuscript' | 'Enoch Exhibit' | 'Tree of Life' | 'Watcher Beacon' | 'Museum Codex' | 'Celestial Node' | 'Discovery Site';
  view: AppViewType;
  referenceId: string;
  snippet: string;
  tags: string[];
  themeColor: string;
}

interface SeekerOmnisearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateResult: (item: SearchResultItem) => void;
  onAddBookmark?: (bookmark: Omit<SeekerBookmark, 'id' | 'timestamp'>) => void;
  bookmarkedIds?: string[];
}

export const SeekerOmnisearchModal: React.FC<SeekerOmnisearchModalProps> = ({
  isOpen,
  onClose,
  onNavigateResult,
  onAddBookmark,
  bookmarkedIds = []
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Index all data into universal search items
  const allSearchableItems: SearchResultItem[] = useMemo(() => {
    const list: SearchResultItem[] = [];

    // 1. Primary Manuscripts
    MANUSCRIPTS.forEach((ms) => {
      list.push({
        id: `ms-${ms.id}`,
        title: ms.title,
        subtitle: `${ms.shelfmark} • ${ms.repository}`,
        category: 'Manuscript',
        view: 'workspace',
        referenceId: ms.id,
        snippet: `${ms.description} (${ms.language} - ${ms.scriptType}) — Origin: ${ms.origin}, Date: ${ms.date}`,
        tags: [ms.shelfmark, ms.language, ms.origin, ms.scriptType, 'paleography'],
        themeColor: '#6366f1'
      });
    });

    // 2. Book of Enoch Truth Map Exhibits
    ENOCH_EXHIBITS.forEach((ex) => {
      list.push({
        id: `enoch-${ex.id}`,
        title: ex.title,
        subtitle: `${ex.subtitle} • ${ex.chapterRef}`,
        category: 'Enoch Exhibit',
        view: 'enoch-exhibition',
        referenceId: ex.id,
        snippet: `${ex.englishPassage} | ${ex.theologicalSignificance}`,
        tags: [...ex.keySymbols, ex.category, 'Enoch', 'Ge’ez', 'Aramaic'],
        themeColor: '#d4af37'
      });
    });

    // 3. Tree of Life Sephiroth
    SEPHIROTH_DATA.forEach((s) => {
      list.push({
        id: `sephirah-${s.id}`,
        title: `${s.id}. ${s.name} (${s.hebrew}) — ${s.meaning}`,
        subtitle: `Archangel: ${s.archangel} • Pillar of ${s.pillar}`,
        category: 'Tree of Life',
        view: 'enochian-archive',
        referenceId: `sephirah-${s.id}`,
        snippet: `${s.description} Divine Name: ${s.divineName}, Choir: ${s.choir}, World: ${s.world}`,
        tags: [s.name, s.hebrew, s.archangel, s.pillar, 'Qabalah', 'Merkabah'],
        themeColor: '#a855f7'
      });
    });

    // 4. Watcher Star Beacons
    WATCHER_STAR_BEACONS.forEach((wb) => {
      list.push({
        id: `watcher-${wb.id}`,
        title: wb.title,
        subtitle: `${wb.watcherLeader} • ${wb.enochChapter}`,
        category: 'Watcher Beacon',
        view: 'enoch-exhibition',
        referenceId: wb.id,
        snippet: `${wb.scripturalPassage} | Secrets: ${wb.forbiddenSecrets.join(', ')}`,
        tags: [wb.watcherLeader, wb.hebrewAramaic, wb.geezName, 'Watchers', 'Mount Hermon'],
        themeColor: '#f59e0b'
      });
    });

    // 5. Codex Museum Lore Items
    CODEX_MUSEUM_LORE.forEach((lore) => {
      list.push({
        id: `museum-lore-${lore.id}`,
        title: lore.title,
        subtitle: lore.author,
        category: 'Museum Codex',
        view: 'codex-museum',
        referenceId: String(lore.id),
        snippet: `${lore.content} (${lore.narration})`,
        tags: [lore.room, 'Museum', 'Illuminated Codex', 'History'],
        themeColor: '#10b981'
      });
    });

    // 6. Celestial Nodes
    CELESTIAL_NODES.forEach((cn) => {
      list.push({
        id: `celestial-${cn.id}`,
        title: cn.name,
        subtitle: `${cn.hebrewName} • ${cn.enochChapter}`,
        category: 'Celestial Node',
        view: 'enoch-exhibition',
        referenceId: cn.id,
        snippet: `${cn.passage} | ${cn.astronomicalLore} (Zodiac: ${cn.zodiacSign}, Month: ${cn.solarMonth})`,
        tags: [cn.hebrewName, cn.geezName, cn.zodiacSign, cn.solarMonth, 'Star Map', 'Zodiac', 'Cosmology'],
        themeColor: '#06b6d4'
      });
    });

    // 7. World Manuscript Discovery Sites
    MANUSCRIPT_MAP_ITEMS.forEach((mapItem) => {
      list.push({
        id: `map-${mapItem.id}`,
        title: `${mapItem.title} (${mapItem.shelfmark})`,
        subtitle: `${mapItem.discoveryLocation.name}, ${mapItem.discoveryLocation.modernCountry}`,
        category: 'Discovery Site',
        view: 'manuscript-map',
        referenceId: mapItem.id,
        snippet: `${mapItem.discoveryStory.circumstances} • Found in ${mapItem.discoveryStory.year} by ${mapItem.discoveryStory.discoverers}. Significance: ${mapItem.biblicalSignificance}`,
        tags: [...mapItem.tags, mapItem.language, mapItem.discoveryLocation.modernCountry, 'Archaeology', 'Discovery Site'],
        themeColor: '#d97706'
      });
    });

    return list;
  }, []);

  const filteredResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allSearchableItems.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allSearchableItems, searchQuery, selectedCategory]);

  if (!isOpen) return null;

  const categories = ['all', 'Manuscript', 'Discovery Site', 'Enoch Exhibit', 'Tree of Life', 'Watcher Beacon', 'Museum Codex', 'Celestial Node'];

  return (
    <div
      id="seeker-omnisearch-overlay"
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-md flex items-start justify-center pt-12 sm:pt-20 p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="seeker-omnisearch-content"
        className="vatican-panel-bg border border-stone-300 rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col overflow-hidden text-stone-900 animate-in zoom-in-95 duration-150 max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-100/90 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-stone-200 border border-stone-300 flex items-center justify-center text-stone-700 shrink-0">
            <Search className="w-4 h-4" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all manuscripts, Enochian chapters, angels, Sephirot, celestial stars..."
            className="flex-1 bg-transparent text-sm sm:text-base text-stone-900 placeholder-stone-400 focus:outline-none font-sans"
          />

          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 text-stone-500 hover:text-stone-900 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <kbd className="hidden sm:inline-block text-[10px] bg-stone-200 border border-stone-300 px-2 py-1 rounded text-stone-700 font-mono">
            ESC to close
          </kbd>
        </div>

        {/* Category Filter Pills */}
        <div className="px-4 py-2.5 border-b border-stone-200/80 bg-stone-50/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
          {categories.map((cat) => {
            const isSel = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900 border-transparent hover:bg-stone-200/60'
                }`}
              >
                {cat === 'all' ? 'All Dimensions' : cat}
              </button>
            );
          })}
        </div>

        {/* Results Stream */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 bg-stone-50/30">
          {filteredResults.length === 0 ? (
            <div className="p-8 text-center text-stone-500 space-y-2">
              <Compass className="w-8 h-8 text-amber-600/70 mx-auto" />
              <p className="text-sm font-serif font-bold text-stone-800">No Archive Records Match Your Search</p>
              <p className="text-xs text-stone-500">
                Try searching for "Enoch", "Qumran", "4Q201", "Metatron", "Azazel", "Kether", or "Watchers".
              </p>
            </div>
          ) : (
            filteredResults.map((item) => {
              const isBookmarked = bookmarkedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    playPortalWarpSound('activate');
                    onClose();
                    onNavigateResult(item);
                  }}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white/90 hover:bg-white border border-stone-200 hover:border-amber-400/70 transition-all cursor-pointer group flex flex-col gap-2 shadow-2xs hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider border"
                          style={{
                            backgroundColor: `${item.themeColor}15`,
                            borderColor: `${item.themeColor}40`,
                            color: item.themeColor
                          }}
                        >
                          {item.category}
                        </span>
                        <span className="text-[10px] font-mono text-stone-500 truncate">
                          {item.subtitle}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm text-stone-900 group-hover:text-amber-900 transition-colors">
                        {item.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {onAddBookmark && (
                        <button
                          onClick={() => {
                            onAddBookmark({
                              title: item.title,
                              subtitle: item.subtitle,
                              category: item.category.toLowerCase().replace(' ', '-') as any,
                              view: item.view,
                              referenceId: item.referenceId
                            });
                            playPortalWarpSound('chime');
                          }}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isBookmarked
                              ? 'bg-amber-100 border-amber-400 text-amber-800'
                              : 'border-stone-200 text-stone-400 hover:text-amber-800 hover:bg-stone-100'
                          }`}
                          title={isBookmarked ? 'Bookmarked' : 'Add to Seeker Bookmarks'}
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      )}

                      <button
                        onClick={() => {
                          playPortalWarpSound('activate');
                          onClose();
                          onNavigateResult(item);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs group-hover:scale-105 transition-all cursor-pointer"
                      >
                        <span>Warp</span>
                        <ArrowRight className="w-3 h-3 text-amber-400" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                    {item.snippet}
                  </p>

                  <div className="flex flex-wrap items-center gap-1 pt-1">
                    {item.tags.slice(0, 5).map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 border border-stone-200"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-stone-200 bg-stone-100/90 flex items-center justify-between text-xs text-stone-600 font-mono shrink-0">
          <span>Found {filteredResults.length} archival items</span>
          <span className="text-stone-800 font-semibold">The Seeker's Repository Omnisearch</span>
        </div>
      </div>
    </div>
  );
};
