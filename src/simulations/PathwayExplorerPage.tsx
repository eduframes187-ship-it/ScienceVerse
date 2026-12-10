import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Filter,
  Focus,
  Gauge,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Stethoscope,
  Trash2,
  Zap,
} from 'lucide-react';
import { ADVANCED_PATHWAYS } from './pathways/pathwayCatalog';
import type { PathwayCategory, ViewScaleMode } from './pathways/pathwaySchema';
import { CANONICAL_PATHWAY_CATEGORIES } from './pathways/learning/pathwayTracker';
import {
  getPathwayVisualMode,
  getRelatedPathways,
  getVisualModeBadgeLabel,
  searchAtlasPathways,
  type PathwayVisualMode,
} from './pathways/learning/pathwayAtlasEngine';
import {
  getAtlasPathwayStatus,
  markAtlasExplorationCompleted,
  readAtlasProgress,
  recordAtlasAssessmentCompleted,
  recordAtlasPathwayOpened,
  recordAtlasReactionVisited,
  resetAtlasProgress,
  toggleAtlasFavourite,
  type AtlasPathwayStatus,
  type AtlasProgressState,
} from './pathways/learning/pathwayProgressStore';
import { PathwayAssessmentSection } from './pathways/learning/PathwayAssessmentSection';
import type { SelectedBioObject } from './pathways/OrganelleBioScene3D';
import { PathwayBlueprintGraphic } from './pathways/visualizations/PathwayBlueprintGraphic';
import {
  PathwayAtlasHybridStage,
  PathwayCardThumbnail,
} from './pathways/visualizations/PathwayAtlasHybridStage';
import { Badge } from '../components/Badge';
import { useTheme } from '../hooks/useTheme';
import { cn } from '../utils/cn';

const OrganelleBioScene3D = lazy(() =>
  import('./pathways/OrganelleBioScene3D').then((m) => ({ default: m.OrganelleBioScene3D })),
);

type AtlasDepthLevel = 'foundation' | 'intermediate' | 'advanced';
type LibraryScope = 'all' | 'favourites' | 'recent';
type StagePresentation = 'split' | '3d' | 'diagram';
const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

const STATUS_BADGE_STYLES: Record<AtlasPathwayStatus, string> = {
  'Not Started': 'border-[#48535B] bg-[#242A30] text-[#B8B2A6]',
  'In Progress': 'border-[#B58261]/60 bg-[#3B2E26] text-[#E2C6B3]',
  'Exploration Completed': 'border-[#718C9B]/60 bg-[#2A373E] text-[#BFD2DC]',
  'Assessment Completed': 'border-[#78977D]/70 bg-[#303C36] text-[#C7DACB]',
};

function resolveDefaultPresentation(mode: PathwayVisualMode, lowDetail: boolean): StagePresentation {
  if (lowDetail) return 'diagram';
  if (mode === 'diagram') return 'diagram';
  if (mode === 'hybrid') return 'split';
  return '3d';
}

export function PathwayExplorerPage() {
  const { theme } = useTheme();
  const stageSectionRef = useRef<HTMLElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);

  const [categoryFilter, setCategoryFilter] = useState<'All' | PathwayCategory>('All');
  const [libraryScope, setLibraryScope] = useState<LibraryScope>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLibraryBrowser, setShowLibraryBrowser] = useState(true);
  const [pathwayId, setPathwayId] = useState<string>(ADVANCED_PATHWAYS[0].id);
  const [reactionIndex, setReactionIndex] = useState(0);
  const [selectedObject, setSelectedObject] = useState<SelectedBioObject>(
    ADVANCED_PATHWAYS[0].metabolites[0]
      ? { type: 'metabolite', id: ADVANCED_PATHWAYS[0].metabolites[0].id }
      : null,
  );
  const [viewMode, setViewMode] = useState<ViewScaleMode>('cellular');
  const [explorationMode, setExplorationMode] = useState<'step-by-step' | 'free-explore'>('step-by-step');
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [depthLevel, setDepthLevel] = useState<AtlasDepthLevel>('intermediate');
  const [showLabels, setShowLabels] = useState(true);
  const [showVerticalStages, setShowVerticalStages] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [lowDetail, setLowDetail] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });
  const [stagePresentation, setStagePresentation] = useState<StagePresentation>(() =>
    resolveDefaultPresentation(getPathwayVisualMode(ADVANCED_PATHWAYS[0]), false),
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cameraSignal, setCameraSignal] = useState(0);
  const [atlasProgress, setAtlasProgress] = useState<AtlasProgressState>(() => readAtlasProgress());
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  const canonicalCount = useMemo(
    () => ADVANCED_PATHWAYS.filter((p) => p.catalogNumber >= 1 && p.catalogNumber <= 39).length,
    [],
  );

  const showcaseRespiration = ADVANCED_PATHWAYS[0];

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of CANONICAL_PATHWAY_CATEGORIES) {
      map[cat] = ADVANCED_PATHWAYS.filter((p) => p.category === cat).length;
    }
    return map;
  }, []);

  const filteredPathways = useMemo(() => {
    const base = searchAtlasPathways(ADVANCED_PATHWAYS, searchQuery, categoryFilter);
    if (libraryScope === 'favourites') {
      return base.filter((p) => atlasProgress.favouriteIds.includes(p.id));
    }
    if (libraryScope === 'recent') {
      const rank = new Map(atlasProgress.recentIds.map((id, idx) => [id, idx]));
      return base
        .filter((p) => rank.has(p.id))
        .sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
    }
    return base;
  }, [searchQuery, categoryFilter, libraryScope, atlasProgress.favouriteIds, atlasProgress.recentIds]);

  const pathway =
    ADVANCED_PATHWAYS.find((p) => p.id === pathwayId) ?? filteredPathways[0] ?? ADVANCED_PATHWAYS[0];

  const visualMode = getPathwayVisualMode(pathway);
  const relatedPathways = useMemo(() => getRelatedPathways(pathway, ADVANCED_PATHWAYS), [pathway]);
  const activeReaction = pathway.reactions[reactionIndex] ?? pathway.reactions[0];
  const activeStage =
    pathway.stages.find((s) => s.id === activeReaction?.stageId) ?? pathway.stages[0];

  const [cameraFocusPos, setCameraFocusPos] = useState<[number, number, number]>(
    activeReaction?.cameraPos ?? pathway.cameraViews.cellular.pos,
  );
  const [cameraFocusTarget, setCameraFocusTarget] = useState<[number, number, number]>(
    activeReaction?.cameraTarget ?? pathway.cameraViews.cellular.target,
  );

  // Track opened pathway and active reaction step in local progress store
  useEffect(() => {
    setAtlasProgress((prev) => recordAtlasPathwayOpened(prev, pathway.id));
  }, [pathway.id]);

  useEffect(() => {
    if (!activeReaction) return;
    setAtlasProgress((prev) =>
      recordAtlasReactionVisited(prev, pathway.id, activeReaction.id, pathway.reactions.length),
    );
  }, [pathway.id, activeReaction, pathway.reactions.length]);

  // Sync camera presets smoothly when stepping through Guided mode
  useEffect(() => {
    if (!activeReaction || explorationMode === 'free-explore') return;
    setCameraFocusPos(activeReaction.cameraPos);
    setCameraFocusTarget(activeReaction.cameraTarget);
  }, [activeReaction, explorationMode]);

  // Auto-advance reaction timer in Guided mode
  useEffect(() => {
    if (!isPlaying || explorationMode === 'free-explore' || lowDetail) return;
    const ms = Math.round(4400 / speed);
    const id = window.setInterval(() => {
      setReactionIndex((prev) => (prev + 1) % pathway.reactions.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [isPlaying, explorationMode, speed, pathway.reactions.length, pathway.id, lowDetail]);

  const handleSelectPathway = (nextId: string) => {
    const found = ADVANCED_PATHWAYS.find((p) => p.id === nextId);
    if (!found) return;
    setPathwayId(found.id);
    setReactionIndex(0);
    setIsolateSelected(false);
    setStagePresentation(resolveDefaultPresentation(getPathwayVisualMode(found), lowDetail));
    setSelectedObject(found.metabolites[0] ? { type: 'metabolite', id: found.metabolites[0].id } : null);
    setCameraFocusPos(found.reactions[0]?.cameraPos ?? found.cameraViews.cellular.pos);
    setCameraFocusTarget(found.reactions[0]?.cameraTarget ?? found.cameraViews.cellular.target);
    setCameraSignal((s) => s + 1);
  };

  const handleSelectViewMode = (mode: ViewScaleMode) => {
    setViewMode(mode);
    const preset = pathway.cameraViews[mode];
    setCameraFocusPos(preset.pos);
    setCameraFocusTarget(preset.target);
    setCameraSignal((s) => s + 1);
  };

  const handleSelectStage = (stageId: string) => {
    const stage = pathway.stages.find((s) => s.id === stageId);
    const firstRxnIdx = pathway.reactions.findIndex((r) => r.stageId === stageId);
    if (firstRxnIdx >= 0) setReactionIndex(firstRxnIdx);
    if (stage) {
      setCameraFocusPos(stage.cameraPos);
      setCameraFocusTarget(stage.cameraTarget);
      setCameraSignal((s) => s + 1);
    }
    setIsPlaying(false);
  };

  const handleStep = (delta: -1 | 1) => {
    setIsPlaying(false);
    setReactionIndex((prev) => (prev + delta + pathway.reactions.length) % pathway.reactions.length);
  };

  const handleReplay = () => {
    setReactionIndex(0);
    setCameraFocusPos(pathway.reactions[0]?.cameraPos ?? pathway.cameraViews.cellular.pos);
    setCameraFocusTarget(pathway.reactions[0]?.cameraTarget ?? pathway.cameraViews.cellular.target);
    setCameraSignal((s) => s + 1);
    if (!lowDetail) setIsPlaying(true);
  };

  const handleResetCamera = () => {
    const preset = pathway.cameraViews[viewMode];
    setCameraFocusPos(preset.pos);
    setCameraFocusTarget(preset.target);
    setIsolateSelected(false);
    setCameraSignal((s) => s + 1);
  };

  const handleToggleLowDetail = () => {
    setLowDetail((prev) => {
      const next = !prev;
      if (next) {
        setIsPlaying(false);
        setStagePresentation('diagram');
      } else {
        setStagePresentation(resolveDefaultPresentation(visualMode, false));
      }
      return next;
    });
  };

  const handleJumpToAtlasStage = (targetReactionIdx: number) => {
    const clamped = Math.max(0, Math.min(pathway.reactions.length - 1, targetReactionIdx));
    setReactionIndex(clamped);
    setIsPlaying(false);
    stageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageContainerRef.current) {
        await stageContainerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const selectedMetabolite =
    selectedObject?.type === 'metabolite'
      ? pathway.metabolites.find((m) => m.id === selectedObject.id)
      : undefined;
  const selectedEnzyme =
    selectedObject?.type === 'enzyme'
      ? pathway.enzymes.find((e) => e.id === selectedObject.id)
      : undefined;
  const selectedCompartment =
    selectedObject?.type === 'compartment'
      ? pathway.compartments.find((c) => c.id === selectedObject.id)
      : undefined;

  // Previous / Next reactions involving selected metabolite or enzyme
  const objectReactionContext = useMemo(() => {
    if (!selectedMetabolite && !selectedEnzyme) return { prevRxn: undefined, nextRxn: undefined };
    const matching = pathway.reactions.filter((r) => {
      if (selectedMetabolite) {
        return r.reactantIds.includes(selectedMetabolite.id) || r.productIds.includes(selectedMetabolite.id);
      }
      if (selectedEnzyme) {
        return r.enzymeId === selectedEnzyme.id;
      }
      return false;
    });
    if (matching.length === 0) return { prevRxn: undefined, nextRxn: undefined };
    const first = matching[0];
    const last = matching[matching.length - 1];
    return {
      prevRxn: pathway.reactions.find((r) => r.stepNumber === first.stepNumber - 1),
      nextRxn: pathway.reactions.find((r) => r.stepNumber === last.stepNumber + 1),
    };
  }, [selectedMetabolite, selectedEnzyme, pathway.reactions]);

  const isDark = theme === 'dark';
  const pathwayStatus = getAtlasPathwayStatus(atlasProgress, pathway.id);
  const completedModulesCount = useMemo(
    () =>
      ADVANCED_PATHWAYS.filter((p) => {
        const st = getAtlasPathwayStatus(atlasProgress, p.id);
        return st === 'Exploration Completed' || st === 'Assessment Completed';
      }).length,
    [atlasProgress],
  );

  return (
    <div className="space-y-8 pb-12">
      {/* ATLAS HEADER & FEATURED CELLULAR RESPIRATION SHOWCASE */}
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
              Scientific 3D Biology Pathway Atlas · {canonicalCount} Canonical + 1 Showcase ({ADVANCED_PATHWAYS.length} Total)
            </Badge>
            <span className="rounded-full border border-[#EAE6DC]/15 bg-[#1B2126] px-2.5 py-0.5 text-[11px] font-semibold text-[#C7DACB]">
              Local Progress: {completedModulesCount} / {ADVANCED_PATHWAYS.length} Explored
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLibraryBrowser((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#78977D]/55 bg-[#303C36] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
            >
              <Filter className="h-3.5 w-3.5 text-[#9BB59F]" />
              {showLibraryBrowser ? 'Hide Pathway Library' : `Browse Library (${ADVANCED_PATHWAYS.length})`}
            </button>
            <button
              type="button"
              onClick={() => setAtlasProgress(resetAtlasProgress())}
              className="inline-flex items-center gap-1 rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] px-3 py-1.5 text-xs font-semibold text-[#C8C3B8] hover:border-[#B97C72] hover:text-[#EAE6DC]"
              title="Clear locally saved pathway progress & favourites"
            >
              <Trash2 className="h-3.5 w-3.5" /> Reset Progress
            </button>
          </div>
        </div>

        {/* Active Pathway Banner + Featured Cellular Respiration Showcase Strip */}
        <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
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
                onClick={() => setAtlasProgress((prev) => toggleAtlasFavourite(prev, pathway.id))}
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
            <p className="mt-1.5 font-mono text-xs text-[#D1A284] sm:text-sm">{pathway.overallEquation}</p>
          </div>

          {/* Featured Cellular Respiration Flagship Card */}
          <div className="rounded-2xl border border-[#B58261]/55 bg-[#1B2126] p-4 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D1A284]">
                <Zap className="h-3.5 w-3.5" /> Featured Integrated Showcase
              </p>
              {pathway.id !== showcaseRespiration.id && (
                <button
                  type="button"
                  onClick={() => handleSelectPathway(showcaseRespiration.id)}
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
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search pathways by name, enzyme, molecule, or equation"
                  placeholder="Search pathways, enzymes (e.g. RuBisCO), molecules (e.g. NADH), equations…"
                  className="w-full rounded-xl border border-[#EAE6DC]/20 bg-[#1B2126] py-2 pl-9 pr-3 text-xs text-[#EAE6DC] placeholder-[#9CA3A8] focus:border-[#9BB59F] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all' as LibraryScope, label: `All Modules (${ADVANCED_PATHWAYS.length})` },
                    { id: 'favourites' as LibraryScope, label: `Favourites (${atlasProgress.favouriteIds.length})` },
                    { id: 'recent' as LibraryScope, label: `Recently Explored (${atlasProgress.recentIds.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLibraryScope(tab.id)}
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
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                    categoryFilter === cat
                      ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#EAE6DC]/15 bg-[#343D43]/50 text-[#C8C3B8] hover:text-[#EAE6DC]',
                  )}
                >
                  {cat === 'All'
                    ? `All (${canonicalCount} + 1 Showcase = ${ADVANCED_PATHWAYS.length})`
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
                  const pMode = getPathwayVisualMode(p);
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
                          onClick={() => handleSelectPathway(p.id)}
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
                          onClick={() => setAtlasProgress((prev) => toggleAtlasFavourite(prev, p.id))}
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

      {/* =====================================================================
          SECTION 1 — UNOBSTRUCTED INTERACTIVE 3D / HYBRID PATHWAY STAGE
         ===================================================================== */}
      <section ref={stageSectionRef} aria-label="Interactive 3D Biology Pathway Atlas Stage" className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Main Viewport Card */}
          <div
            ref={stageContainerRef}
            className={cn(
              'overflow-hidden rounded-3xl border border-[#78977D]/45 bg-[#242A30] text-[#EAE6DC] shadow-sm',
              isFullscreen ? 'flex h-screen flex-col' : 'lg:col-span-8',
            )}
          >
            {/* Unified Exploration Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExplorationMode((m) => (m === 'step-by-step' ? 'free-explore' : 'step-by-step'))}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold',
                    explorationMode === 'step-by-step'
                      ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#B58261] bg-[#3B2E26] text-[#EAE6DC]',
                  )}
                >
                  <Compass className="h-3.5 w-3.5" />
                  {explorationMode === 'step-by-step' ? 'Guided Tour' : 'Free Explore'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={lowDetail}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#78977D] px-3 py-1.5 text-xs font-bold text-[#141A16] hover:bg-[#8DAD92] disabled:opacity-45"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>

                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous reaction step"
                  className="rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
                  title="Step backward"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next reaction step"
                  className="rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
                  title="Step forward"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1.5 text-xs font-semibold hover:border-[#9BB59F]"
                  title="Replay from Step 1"
                >
                  <RotateCcw className="h-3 w-3" /> Replay
                </button>

                <div className="flex items-center gap-1 rounded-xl border border-[#EAE6DC]/15 bg-[#242A30] px-2 py-1 text-[11px]">
                  <Gauge className="h-3 w-3 text-[#9BB59F]" />
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeed(sp)}
                      className={cn(
                        'rounded px-1.5 py-0.5 font-bold',
                        speed === sp ? 'bg-[#78977D] text-[#141A16]' : 'text-[#C8C3B8] hover:text-[#EAE6DC]',
                      )}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {/* Hybrid Visual Mode Switcher */}
                <div className="flex items-center rounded-xl border border-[#EAE6DC]/15 bg-[#242A30] p-0.5 text-[11px]">
                  {(
                    [
                      { id: 'split' as StagePresentation, label: '3D + Diagram' },
                      { id: '3d' as StagePresentation, label: '3D Scene' },
                      { id: 'diagram' as StagePresentation, label: 'Diagram' },
                    ] as const
                  ).map((modeOpt) => (
                    <button
                      key={modeOpt.id}
                      type="button"
                      onClick={() => setStagePresentation(modeOpt.id)}
                      className={cn(
                        'rounded-lg px-2 py-1 font-semibold',
                        stagePresentation === modeOpt.id
                          ? 'bg-[#718C9B] text-[#14191D]'
                          : 'text-[#C8C3B8] hover:text-[#EAE6DC]',
                      )}
                    >
                      {modeOpt.label}
                    </button>
                  ))}
                </div>

                {/* Camera Scale Presets */}
                <div className="flex items-center rounded-xl border border-[#EAE6DC]/15 bg-[#242A30] p-0.5 text-[11px]">
                  {(['overview', 'cellular', 'molecular'] as ViewScaleMode[]).map((vm) => (
                    <button
                      key={vm}
                      type="button"
                      onClick={() => handleSelectViewMode(vm)}
                      className={cn(
                        'rounded-lg px-2 py-1 font-semibold capitalize',
                        viewMode === vm ? 'bg-[#303C36] text-[#9BB59F]' : 'text-[#C8C3B8] hover:text-[#EAE6DC]',
                      )}
                    >
                      {vm}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold',
                    showLabels ? 'border-[#78977D] bg-[#303C36]' : 'border-[#EAE6DC]/20 bg-[#343D43]',
                  )}
                >
                  {showLabels ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  Labels
                </button>

                <button
                  type="button"
                  onClick={() => setIsolateSelected((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold',
                    isolateSelected ? 'border-[#B58261] bg-[#B58261]/25' : 'border-[#EAE6DC]/20 bg-[#343D43]',
                  )}
                >
                  <Focus className="h-3 w-3" /> Isolate
                </button>

                <button
                  type="button"
                  onClick={handleToggleLowDetail}
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[11px] font-semibold',
                    lowDetail ? 'border-[#D1A284] bg-[#3B2E26]' : 'border-[#EAE6DC]/20 bg-[#343D43]',
                  )}
                  title="Switch between full WebGL 3D and reduced-motion 2D diagram"
                >
                  {lowDetail ? '2D Safe' : 'WebGL 3D'}
                </button>

                <button
                  type="button"
                  onClick={handleResetCamera}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold hover:border-[#9BB59F]"
                >
                  Reset Camera
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1"
                  aria-label="Toggle Fullscreen"
                  title="Toggle Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Interactive Stage Viewport: Full 3D, Hybrid Split, or Precision SVG Diagram */}
            <div className={cn('relative w-full p-2', isFullscreen ? 'flex-1' : 'min-h-[450px]')}>
              <div
                className={cn(
                  'grid h-full gap-2',
                  stagePresentation === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1',
                )}
              >
                {(stagePresentation === '3d' || stagePresentation === 'split') && (
                  <div className={cn('relative overflow-hidden rounded-2xl', stagePresentation === 'split' ? 'h-[420px]' : 'h-[460px]')}>
                    <Suspense
                      fallback={
                        <div className="flex h-full items-center justify-center rounded-2xl bg-[#1B2126] text-xs text-[#C8C3B8]">
                          Preparing interactive 3D molecular scene ({pathway.organelleEnvironment})…
                        </div>
                      }
                    >
                      <OrganelleBioScene3D
                        pathway={pathway}
                        activeStageId={activeStage.id}
                        activeReactionIndex={reactionIndex}
                        selectedObject={selectedObject}
                        viewMode={viewMode}
                        isolateSelected={isolateSelected}
                        showLabels={showLabels}
                        showAdvancedComplexes
                        isPlaying={isPlaying}
                        speedMultiplier={speed}
                        cameraFocusPos={cameraFocusPos}
                        cameraFocusTarget={cameraFocusTarget}
                        cameraSignal={cameraSignal}
                        lowDetail={lowDetail}
                        isDarkStage={isDark}
                        onSelectObject={(obj) => setSelectedObject(obj)}
                      />
                    </Suspense>
                  </div>
                )}

                {(stagePresentation === 'diagram' || stagePresentation === 'split') && (
                  <PathwayAtlasHybridStage
                    pathway={pathway}
                    activeReactionIndex={reactionIndex}
                    selectedObject={selectedObject}
                    showLabels={showLabels}
                    isPlaying={isPlaying}
                    onSelectObject={(obj) => setSelectedObject(obj)}
                    onSelectReactionIndex={(idx) => {
                      setIsPlaying(false);
                      setReactionIndex(idx);
                    }}
                  />
                )}
              </div>

              {/* Active Reaction HUD Strip (non-intrusive) */}
              {activeReaction && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-2.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B58261]">
                      Step {activeReaction.stepNumber} / {pathway.reactions.length} · {activeStage.compartmentName}
                    </p>
                    <p className="text-xs font-bold text-[#EAE6DC]">{activeReaction.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono text-[11px] font-semibold text-[#9BB59F]">
                      {activeReaction.equationText}
                    </p>
                    <button
                      type="button"
                      onClick={() => setAtlasProgress((prev) => markAtlasExplorationCompleted(prev, pathway.id))}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#78977D]/60 bg-[#303C36] px-2.5 py-1 text-[11px] font-semibold text-[#C7DACB] hover:bg-[#3B4A42]"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {pathwayStatus === 'Exploration Completed' || pathwayStatus === 'Assessment Completed'
                        ? 'Explored'
                        : 'Mark Explored'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* HORIZONTAL STAGE TIMELINE directly underneath viewport */}
            <div className="border-t border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9BB59F]">
                  Horizontal Stage Timeline ({pathway.stages.length} Stages)
                </p>
                <button
                  type="button"
                  onClick={() => setShowVerticalStages((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8C3B8] hover:text-[#EAE6DC]"
                >
                  {showVerticalStages ? (
                    <>
                      Hide Vertical Breakdown <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Show Vertical Breakdown <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {pathway.stages.map((st, idx) => {
                  const isAct = st.id === activeStage.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleSelectStage(st.id)}
                      className={cn(
                        'flex min-w-[175px] shrink-0 flex-col justify-between rounded-xl border p-2.5 text-left transition',
                        isAct
                          ? 'border-[#D1A284] bg-[#303C36] text-[#EAE6DC]'
                          : 'border-[#EAE6DC]/15 bg-[#242A30] text-[#C8C3B8] hover:border-[#78977D]',
                      )}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1B2126] text-[10px] font-extrabold text-[#D1A284]">
                          {idx + 1}
                        </span>
                        <span className="rounded bg-[#1B2126] px-1.5 py-0.5 text-[9.5px] font-bold text-[#9BB59F]">
                          {st.netYieldBadge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold">{st.name}</p>
                      <p className="mt-0.5 text-[10px] text-[#ABA599]">{st.compartmentName}</p>
                    </button>
                  );
                })}
              </div>

              {/* COLLAPSIBLE VERTICAL STAGE LIST */}
              {showVerticalStages && (
                <div className="mt-3 space-y-1.5 border-t border-[#EAE6DC]/10 pt-3">
                  {pathway.stages.map((st) => {
                    const isAct = st.id === activeStage.id;
                    return (
                      <button
                        key={`v-${st.id}`}
                        type="button"
                        onClick={() => handleSelectStage(st.id)}
                        className={cn(
                          'flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs',
                          isAct
                            ? 'border-[#D1A284] bg-[#303C36] text-[#EAE6DC]'
                            : 'border-[#EAE6DC]/10 bg-[#242A30] text-[#C8C3B8] hover:border-[#78977D]/60',
                        )}
                      >
                        <div>
                          <span className="font-bold text-[#D1A284]">Stage {st.order}:</span>{' '}
                          <span className="font-semibold text-[#EAE6DC]">{st.name}</span>
                          <p className="text-[11px] text-[#ABA599]">{st.summary}</p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-[#1B2126] px-2 py-1 font-mono text-[10px] text-[#9BB59F]">
                          {st.netYieldBadge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: BIOCHEMICAL OBJECT INSPECTOR & QUICK COMPONENT CHIPS */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-5 text-[#EAE6DC]">
              <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#B58261]" />
                  <h2 className="sv-font-display text-sm font-bold">Component Inspector</h2>
                </div>
                <Badge variant="amber">Click 3D or Node</Badge>
              </div>

              {selectedMetabolite && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9BB59F]">
                        Molecule / Metabolite ({selectedMetabolite.role})
                      </p>
                      <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedMetabolite.name}</h3>
                    </div>
                    {selectedMetabolite.formula && (
                      <span className="rounded-lg bg-[#343D43] px-2 py-1 font-mono text-[11px] text-[#D1A284]">
                        {selectedMetabolite.formula}
                      </span>
                    )}
                  </div>
                  <p className="leading-relaxed text-[#C8C3B8]">{selectedMetabolite.bioFunction}</p>
                  <div className="space-y-1 rounded-xl bg-[#1B2126] p-3">
                    <p>
                      <span className="font-semibold text-[#EAE6DC]">Reaction Role:</span>{' '}
                      <span className="text-[#C8C3B8]">{selectedMetabolite.reactionRoleSummary}</span>
                    </p>
                    {selectedMetabolite.destinationPathway && (
                      <p>
                        <span className="font-semibold text-[#EAE6DC]">Pathway Fate:</span>{' '}
                        <span className="text-[#9BB59F]">{selectedMetabolite.destinationPathway}</span>
                      </p>
                    )}
                    {objectReactionContext.prevRxn && (
                      <p>
                        <span className="font-semibold text-[#EAE6DC]">Preceding Step:</span>{' '}
                        <span className="text-[#C8C3B8]">{objectReactionContext.prevRxn.title}</span>
                      </p>
                    )}
                    {objectReactionContext.nextRxn && (
                      <p>
                        <span className="font-semibold text-[#EAE6DC]">Next Transformation:</span>{' '}
                        <span className="text-[#D1A284]">{objectReactionContext.nextRxn.title}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedEnzyme && (
                <div className="mt-3 space-y-2.5 text-xs">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#B58261]">
                    Enzyme / Molecular Complex ({selectedEnzyme.ecOrFamily})
                  </p>
                  <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedEnzyme.name}</h3>
                  <p className="leading-relaxed text-[#C8C3B8]">{selectedEnzyme.functionDesc}</p>
                  {selectedEnzyme.mechanismNote && (
                    <div className="rounded-xl bg-[#303C36] p-3 text-[#EAE6DC]">
                      <span className="font-semibold">Catalytic Mechanism:</span> {selectedEnzyme.mechanismNote}
                    </div>
                  )}
                </div>
              )}

              {selectedCompartment && (
                <div className="mt-3 space-y-2 text-xs">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9BB59F]">
                    Cellular Compartment
                  </p>
                  <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedCompartment.name}</h3>
                  <p className="leading-relaxed text-[#C8C3B8]">{selectedCompartment.role}</p>
                </div>
              )}

              {!selectedMetabolite && !selectedEnzyme && !selectedCompartment && (
                <p className="mt-3 text-xs text-[#C8C3B8]">
                  Click any molecule cluster, enzyme complex, or cellular compartment inside the stage—or pick a quick pill below.
                </p>
              )}

              <div className="mt-4 border-t border-[#EAE6DC]/15 pt-3">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C8C3B8]">
                  Metabolites &amp; Catalysts
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {pathway.metabolites.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedObject({ type: 'metabolite', id: m.id })}
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-[10px] font-semibold transition',
                        selectedObject?.type === 'metabolite' && selectedObject.id === m.id
                          ? 'border-[#D1A284] bg-[#7A543E]/45 text-[#EAE6DC]'
                          : 'border-[#EAE6DC]/15 bg-[#343D43]/55 text-[#C8C3B8] hover:border-[#D1A284]/60',
                      )}
                    >
                      {m.shortLabel}
                    </button>
                  ))}
                  {pathway.enzymes.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => setSelectedObject({ type: 'enzyme', id: e.id })}
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-[10px] font-semibold transition',
                        selectedObject?.type === 'enzyme' && selectedObject.id === e.id
                          ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                          : 'border-[#EAE6DC]/15 bg-[#1B2126] text-[#9BB59F] hover:border-[#9BB59F]/60',
                      )}
                    >
                      {e.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reaction Step List Quick Navigator */}
            <div className="rounded-3xl border border-[#78977D]/40 bg-[#242A30] p-5 text-[#EAE6DC]">
              <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-2.5">
                <h2 className="sv-font-display text-sm font-bold">Reaction Sequence</h2>
                <span className="text-[11px] font-semibold text-[#9BB59F]">
                  {pathway.reactions.length} Reactions
                </span>
              </div>
              <div className="mt-2.5 max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                {pathway.reactions.map((rxn, idx) => {
                  const isCurrent = idx === reactionIndex;
                  return (
                    <button
                      key={rxn.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setReactionIndex(idx);
                      }}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition',
                        isCurrent
                          ? 'border-[#D1A284] bg-[#303C36] text-[#EAE6DC]'
                          : 'border-[#EAE6DC]/10 bg-[#1B2126] text-[#C8C3B8] hover:border-[#78977D]/50',
                      )}
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#242A30] text-[10px] font-extrabold text-[#D1A284]">
                        {rxn.stepNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#EAE6DC]">{rxn.title}</p>
                        <p className="truncate font-mono text-[10px] text-[#9BB59F]">{rxn.equationText}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 — DETAILED LEARNING CONTENT (FOUNDATION / INTERMEDIATE / ADVANCED)
         ===================================================================== */}
      <section aria-label="Detailed Biochemical Learning Content" className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-6 text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="forest">Section 2 · Detailed Explanation</Badge>
              <h2 className="sv-font-display mt-2 flex items-center gap-2 text-xl font-extrabold">
                <BookOpen className="h-5 w-5 text-[#496A50] dark:text-[#9BB59F]" />
                Mechanism &amp; Biological Context
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Learning depth selector">
              {(
                [
                  { id: 'foundation' as AtlasDepthLevel, label: 'Foundation' },
                  { id: 'intermediate' as AtlasDepthLevel, label: 'Intermediate' },
                  { id: 'advanced' as AtlasDepthLevel, label: 'Advanced' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={depthLevel === tab.id}
                  onClick={() => setDepthLevel(tab.id)}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-bold transition',
                    depthLevel === tab.id
                      ? 'border-[#496A50] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#C8C3B8]',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeReaction && (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1B2126]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold">
                    Step {activeReaction.stepNumber}: {activeReaction.title}
                  </h3>
                  <Badge variant={activeReaction.direction === 'irreversible' ? 'amber' : 'cyan'}>
                    {activeReaction.direction === 'irreversible' ? 'Irreversible' : 'Reversible'}
                  </Badge>
                </div>
                <p className="mt-1.5 font-mono text-xs font-semibold text-[#303C36] dark:text-[#9BB59F]">
                  {activeReaction.equationText}
                </p>

                <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#343D43] dark:text-[#D9D2C5]">
                  {depthLevel === 'foundation' && <p>{activeReaction.level1Overview}</p>}
                  {depthLevel === 'intermediate' && <p>{activeReaction.level2Detailed}</p>}
                  {depthLevel === 'advanced' && (
                    <>
                      <p>{activeReaction.level3Molecular}</p>
                      <p className="rounded-xl bg-[#EFECE3] p-3 text-xs dark:bg-[#242A30]">
                        <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Deep Mechanistic Note: </span>
                        {activeReaction.level4Educational}
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-[#EFECE3] p-3 dark:bg-[#242A30]">
                    <p className="font-bold text-[#8E5634] dark:text-[#D1A284]">Thermodynamics / Regulation</p>
                    <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">{activeReaction.deltaGNote}</p>
                  </div>
                  <div className="rounded-xl bg-[#EFECE3] p-3 dark:bg-[#242A30]">
                    <p className="font-bold text-[#496A50] dark:text-[#9BB59F]">Cofactors &amp; Electron / H⁺ Flux</p>
                    <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">
                      In: {activeReaction.cofactorsIn.join(', ') || 'None'} · Out:{' '}
                      {activeReaction.cofactorsOut.join(', ') || 'None'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Inputs & Outputs + Biological Importance */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#78977D]/40 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                  <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                    Primary Inputs
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                    {pathway.inputsSummary.map((inp) => (
                      <li key={inp}>{inp}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#B58261]/40 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                  <p className="font-bold uppercase tracking-wider text-[#8E5634] dark:text-[#D1A284]">
                    Net Outputs
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                    {pathway.outputsSummary.map((outp) => (
                      <li key={outp}>{outp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl border border-[#78977D]/35 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                  Biological Significance &amp; Regulation
                </p>
                <p className="mt-1 leading-relaxed text-[#343D43] dark:text-[#C8C3B8]">
                  {pathway.biologicalImportance}
                </p>
                {pathway.regulationSummary.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[#464D53] dark:text-[#B8B2A6]">
                    {pathway.regulationSummary.map((reg) => (
                      <li key={reg}>{reg}</li>
                    ))}
                  </ul>
                )}
              </div>

              {pathway.clinicalRelevance.length > 0 && (
                <div className="rounded-2xl border border-[#B97C72]/35 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                  <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#9A4B42] dark:text-[#E5988E]">
                    <Stethoscope className="h-3.5 w-3.5" /> Physiological &amp; Clinical Relevance
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                    {pathway.clinicalRelevance.map((clin) => (
                      <li key={clin}>{clin}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column of Section 2: ATP Accounting, Visual Blueprint, Misconceptions, Citations & Related Pathways */}
        <div className="space-y-5 lg:col-span-5">
          {pathway.atpAccounting && pathway.atpAccounting.length > 0 && (
            <div className="rounded-3xl border border-[#B58261]/50 bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
              <h3 className="sv-font-display text-sm font-extrabold">
                Validated Bioenergetic ATP Accounting
              </h3>
              {pathway.atpYieldSummary && (
                <p className="mt-1 text-xs font-bold text-[#8E5634] dark:text-[#D1A284]">
                  {pathway.atpYieldSummary}
                </p>
              )}
              <div className="mt-3 space-y-2">
                {pathway.atpAccounting.map((row) => (
                  <div key={row.source} className="rounded-xl bg-[#E8E4DA] p-2.5 dark:bg-[#1B2126]">
                    <div className="flex items-center justify-between font-bold">
                      <span>{row.source}</span>
                      <span className="text-[#496A50] dark:text-[#9BB59F]">{row.atpEquivalentRange}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#343D43] dark:text-[#C8C3B8]">{row.mechanismNote}</p>
                  </div>
                ))}
              </div>
              {pathway.atpVariabilityExplanation && (
                <p className="mt-2.5 rounded-xl bg-[#D9D2C5]/60 p-2.5 text-[11px] leading-relaxed text-[#343D43] dark:bg-[#1B2126] dark:text-[#C8C3B8]">
                  {pathway.atpVariabilityExplanation}
                </p>
              )}
            </div>
          )}

          {/* Architectural Reference Blueprint */}
          <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
              Spatial Environment Blueprint
            </p>
            <PathwayBlueprintGraphic pathway={pathway} />
            <p className="mt-2.5 text-[11px] leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
              {pathway.visualReference.spatialLayout}
            </p>
          </div>

          {/* Common Misconceptions + Citations */}
          <div className="rounded-3xl border border-[#B97C72]/45 bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <h3 className="flex items-center gap-2 sv-font-display text-sm font-extrabold">
              <AlertCircle className="h-4 w-4 text-[#B97C72]" /> Common Biochemical Misconceptions
            </h3>
            <div className="mt-3 space-y-2">
              {pathway.commonMisconceptions.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1B2126]"
                >
                  <p className="font-bold text-[#9A4B42] dark:text-[#E5988E]">Myth: “{m.myth}”</p>
                  <p className="mt-1">
                    <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Verified Reality: </span>
                    {m.reality}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[#C8C3B8] pt-3 text-[11px] dark:border-[#3D464E]">
              <p className="font-bold">Model Scope &amp; Peer-Reviewed References</p>
              <p className="mt-1 text-[#464D53] dark:text-[#C5BFB3]">{pathway.simplificationScope}</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#464D53] dark:text-[#C5BFB3]">
                {pathway.references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Connected Pathways */}
          {relatedPathways.length > 0 && (
            <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
              <h3 className="flex items-center gap-2 sv-font-display text-sm font-extrabold">
                <Layers className="h-4 w-4 text-[#718C9B]" /> Connected Pathways
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {relatedPathways.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => handleSelectPathway(rel.id)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-2.5 text-left transition hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#1B2126]"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#496A50] dark:text-[#9BB59F]">
                        {rel.catalogNumber === 0 ? 'SHOWCASE #0' : `#${rel.catalogNumber}`}
                      </p>
                      <p className="truncate font-bold">{rel.name}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#718C9B]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3 — UNOBTRUSIVE ASSESSMENT BELOW LEARNING CONTENT
         ===================================================================== */}
      <PathwayAssessmentSection
        pathway={pathway}
        previousBest={atlasProgress.assessmentScores[pathway.id]}
        onCompleteAssessment={(score, total) =>
          setAtlasProgress((prev) => recordAtlasAssessmentCompleted(prev, pathway.id, score, total))
        }
        onJumpToAtlasStage={handleJumpToAtlasStage}
      />
    </div>
  );
}
