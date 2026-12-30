import { Link } from 'react-router-dom';
import { ArrowLeft, Filter, Search, Star, Trash2, Zap } from 'lucide-react';
import type { PathwayCategory, PathwayDefinition } from '../pathwaySchema';
import { CANONICAL_PATHWAY_CATEGORIES } from '../learning/pathwayTracker';
import { getVisualModeBadgeLabel, type PathwayVisualMode } from '../learning/pathwayAtlasEngine';
import {
  getAtlasPathwayStatus,
  type AtlasPathwayStatus,
  type AtlasProgressState,
} from '../learning/pathwayProgressStore';
import { PathwayCardThumbnail } from '../visualizations/PathwayAtlasHybridStage';
import { Badge } from '../../../components/Badge';
import { cn } from '../../../utils/cn';

export type LibraryScope = 'all' | 'favourites' | 'recent';

const STATUS_BADGE_STYLES: Record<AtlasPathwayStatus, string> = {
  'Not Started': 'border-[#48535B] bg-[#242A30] text-[#B8B2A6]',
  'In Progress': 'border-[#B58261]/60 bg-[#3B2E26] text-[#E2C6B3]',
  'Exploration Completed': 'border-[#718C9B]/60 bg-[#2A373E] text-[#BFD2DC]',
  'Assessment Completed': 'border-[#78977D]/70 bg-[#303C36] text-[#C7DACB]',
};

interface PathwayAtlasHeaderSectionProps {
  totalCount: number;
  canonicalCount: number;
  completedModulesCount: number;
  pathway: PathwayDefinition;
  showcaseRespiration: PathwayDefinition;
  visualMode: PathwayVisualMode;
  pathwayStatus: AtlasPathwayStatus;
  atlasProgress: AtlasProgressState;
  showLibraryBrowser: boolean;
  searchQuery: string;
  libraryScope: LibraryScope;
  categoryFilter: 'All' | PathwayCategory;
  categoryCounts: Record<string, number>;
  filteredPathways: PathwayDefinition[];
  getCardVisualMode: (p: PathwayDefinition) => PathwayVisualMode;
  onToggleLibraryBrowser: () => void;
  onResetProgress: () => void;
  onToggleFavourite: (pathwayId: string) => void;
  onSelectPathway: (pathwayId: string) => void;
  onSearchQueryChange: (query: string) => void;
  onLibraryScopeChange: (scope: LibraryScope) => void;
  onCategoryFilterChange: (category: 'All' | PathwayCategory) => void;
}

export function PathwayAtlasHeaderSection({
  totalCount,
  canonicalCount,
  completedModulesCount,
  pathway,
  showcaseRespiration,
  visualMode,
  pathwayStatus,
  atlasProgress,
  showLibraryBrowser,
  searchQuery,
  libraryScope,
  categoryFilter,
  categoryCounts,
  filteredPathways,
  getCardVisualMode,
  onToggleLibraryBrowser,
  onResetProgress,
  onToggleFavourite,
  onSelectPathway,
  onSearchQueryChange,
  onLibraryScopeChange,
  onCategoryFilterChange,
}: PathwayAtlasHeaderSectionProps) {
  return (
    <section className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-6 text-[#EAE6DC] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/biology"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DC]/25 bg-[#343D43] px-3 py-1 text-xs font-semibold text-[#EAE6DC] hover:border-[#9BB59F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Biology
          </Link>
          <Badge variant="forest">
            Scientific 3D Biology Pathway Atlas · {canonicalCount} Canonical + 1 Showcase ({totalCount} Total)
          </Badge>
          <span className="rounded-full border border-[#EAE6DC]/15 bg-[#1B2126] px-2.5 py-0.5 text-[11px] font-semibold text-[#C7DACB]">
            Local Progress: {completedModulesCount} / {totalCount} Explored
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLibraryBrowser}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#78977D]/55 bg-[#303C36] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
          >
            <Filter className="h-3.5 w-3.5 text-[#9BB59F]" />
            {showLibraryBrowser ? 'Hide Pathway Library' : `Browse Library (${totalCount})`}
          </button>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1 rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] px-3 py-1.5 text-xs font-semibold text-[#C8C3B8] hover:border-[#B97C72] hover:text-[#EAE6DC]"
            title="Clear locally saved pathway progress & favourites"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Progress
          </button>
        </div>
      </div>

      {/* Active Pathway Banner + Featured Cellular Respiration Showcase Strip */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#718C9B]/50 bg-[#1B2126] px-2.5 py-0.5 text-[11px] font-bold text-[#9BB4C2]">
              {pathway.catalogNumber === 0 ? 'Integrated Showcase #0' : `Pathway #${pathway.catalogNumber} of ${canonicalCount}`}
            </span>
            <span className="rounded-full border border-[#78977D]/50 bg-[#1B2126] px-2.5 py-0.5 text-[11px] font-semibold text-[#9BB59F]">
              {getVisualModeBadgeLabel(visualMode)}
            </span>
            <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', STATUS_BADGE_STYLES[pathwayStatus])}>
              {pathwayStatus}
            </span>
            <button
              type="button"
              onClick={() => onToggleFavourite(pathway.id)}
              className="inline-flex items-center gap-1 rounded-full border border-[#EAE6DC]/15 bg-[#1B2126] px-2.5 py-0.5 text-[11px] font-semibold text-[#D1A284] hover:border-[#D1A284]"
            >
              <Star
                className={cn(
                  'h-3 w-3',
                  atlasProgress.favouriteIds.includes(pathway.id) && 'fill-[#D1A284]',
                )}
              />
              {atlasProgress.favouriteIds.includes(pathway.id) ? 'Favourited' : 'Save Favourite'}
            </button>
          </div>
          <h1 className="sv-font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#EAE6DC] sm:text-3xl">
            {pathway.name}
          </h1>
          <p className="mt-1.5 break-words font-mono text-xs text-[#D1A284] sm:text-sm">{pathway.overallEquation}</p>
        </div>

        {/* Featured Cellular Respiration Flagship Card */}
        <div className="min-w-0 rounded-2xl border border-[#B58261]/55 bg-[#1B2126] p-4 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D1A284]">
              <Zap className="h-3.5 w-3.5" /> Featured Integrated Showcase
            </p>
            {pathway.id !== showcaseRespiration.id && (
              <button
                type="button"
                onClick={() => onSelectPathway(showcaseRespiration.id)}
                className="rounded-lg bg-[#303C36] px-2.5 py-1 text-[11px] font-bold text-[#9BB59F] hover:bg-[#3B4A42]"
              >
                Open Showcase →
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs font-extrabold text-[#EAE6DC]">
            {pathway.atpYieldSummary ?? showcaseRespiration.atpYieldSummary}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#B8B2A6]">
            Links Glycolysis, Pyruvate Oxidation, Krebs Cycle, ETC &amp; F₀F₁ ATP Synthase across cytosol and
            mitochondria (~30–32 ATP/glucose). Anaerobic Fermentation (#6) remains distinct.
          </p>
        </div>
      </div>

      {/* LIBRARY BROWSER (Thumbnails, Enzyme/Molecule Search, Favourites, Recently Explored) */}
      {showLibraryBrowser && (
        <div className="mt-6 space-y-4 border-t border-[#EAE6DC]/15 pt-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#B8B2A6]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                aria-label="Search pathways by name, enzyme, molecule, or equation"
                placeholder="Search pathways, enzymes (e.g. RuBisCO), molecules (e.g. NADH), equations…"
                className="w-full rounded-xl border border-[#EAE6DC]/20 bg-[#1B2126] py-2 pl-9 pr-3 text-xs text-[#EAE6DC] placeholder-[#9CA3A8] focus:border-[#9BB59F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all' as LibraryScope, label: `All Modules (${totalCount})` },
                  { id: 'favourites' as LibraryScope, label: `Favourites (${atlasProgress.favouriteIds.length})` },
                  { id: 'recent' as LibraryScope, label: `Recently Explored (${atlasProgress.recentIds.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onLibraryScopeChange(tab.id)}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                    libraryScope === tab.id
                      ? 'border-[#D1A284] bg-[#3B2E26] text-[#EAE6DC]'
                      : 'border-[#EAE6DC]/15 bg-[#343D43]/60 text-[#C8C3B8] hover:text-[#EAE6DC]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills with Exact Counts */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...CANONICAL_PATHWAY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryFilterChange(cat)}
                className={cn(
                  'rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                  categoryFilter === cat
                    ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/15 bg-[#343D43]/50 text-[#C8C3B8] hover:text-[#EAE6DC]',
                )}
              >
                {cat === 'All'
                  ? `All (${canonicalCount} + 1 Showcase = ${totalCount})`
                  : `${cat} (${categoryCounts[cat] ?? 0})`}
              </button>
            ))}
          </div>

          {/* Pathway Thumbnail Cards */}
          {filteredPathways.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126] p-6 text-center text-xs text-[#C8C3B8]">
              No pathways matched your current filter or search query. Clear filters or switch back to All Modules.
            </div>
          ) : (
            <div className="grid max-h-[340px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-4">
              {filteredPathways.map((p) => {
                const active = p.id === pathway.id;
                const pMode = getCardVisualMode(p);
                const pStatus = getAtlasPathwayStatus(atlasProgress, p.id);
                const isFav = atlasProgress.favouriteIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={cn(
                      'group flex flex-col justify-between rounded-2xl border p-3 transition',
                      active
                        ? 'border-[#9BB59F] bg-[#303C36]/75 shadow-sm'
                        : 'border-[#EAE6DC]/15 bg-[#1B2126] hover:border-[#78977D]/70',
                    )}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectPathway(p.id)}
                        className="w-full text-left"
                      >
                        <PathwayCardThumbnail pathway={p} visualMode={pMode} />
                        <div className="mt-2 flex items-center justify-between gap-1 text-[10px] font-bold">
                          <span className="text-[#9BB59F]">
                            {p.catalogNumber === 0 ? 'SHOWCASE #0' : `#${p.catalogNumber}`}
                          </span>
                          <span className="truncate text-[#B8B2A6]">{p.category}</span>
                        </div>
                        <h3 className="mt-0.5 line-clamp-2 text-xs font-extrabold text-[#EAE6DC] group-hover:text-[#C7DACB]">
                          {p.name}
                        </h3>
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EAE6DC]/10 pt-2">
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[9.5px] font-semibold',
                          STATUS_BADGE_STYLES[pStatus],
                        )}
                      >
                        {pStatus}
                      </span>
                      <button
                        type="button"
                        aria-label={isFav ? `Remove ${p.name} from favourites` : `Save ${p.name} as favourite`}
                        onClick={() => onToggleFavourite(p.id)}
                        className="rounded-lg p-1 text-[#D1A284] hover:bg-[#343D43]"
                      >
                        <Star className={cn('h-3.5 w-3.5', isFav && 'fill-[#D1A284]')} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
