import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Filter,
  Focus,
  Gauge,
  HelpCircle,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  XCircle,
  Zap,
} from 'lucide-react';
import { ADVANCED_PATHWAYS } from './pathways/pathwayCatalog';
import type { PathwayCategory, ViewScaleMode } from './pathways/pathwaySchema';
import { CANONICAL_PATHWAY_CATEGORIES, computePathwayExpansionProgress } from './pathways/learning/pathwayTracker';
import type { SelectedBioObject } from './pathways/OrganelleBioScene3D';
import { PathwayBlueprintGraphic } from './pathways/visualizations/PathwayBlueprintGraphic';
import { Badge } from '../components/Badge';
import { useTheme } from '../hooks/useTheme';
import { cn } from '../utils/cn';

const OrganelleBioScene3D = lazy(() =>
  import('./pathways/OrganelleBioScene3D').then((m) => ({ default: m.OrganelleBioScene3D })),
);

type DepthLevel = 1 | 2 | 3 | 4;
const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

export function PathwayExplorerPage() {
  const { theme } = useTheme();
  const stageContainerRef = useRef<HTMLDivElement>(null);

  const [categoryFilter, setCategoryFilter] = useState<'All' | PathwayCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [pathwayId, setPathwayId] = useState<string>(ADVANCED_PATHWAYS[0].id);
  const [reactionIndex, setReactionIndex] = useState(0);
  const [selectedObject, setSelectedObject] = useState<SelectedBioObject>(null);
  const [viewMode, setViewMode] = useState<ViewScaleMode>('cellular');
  const [explorationMode, setExplorationMode] = useState<'step-by-step' | 'free-explore'>('step-by-step');
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [depthLevel, setDepthLevel] = useState<DepthLevel>(2);
  const [advancedMode, setAdvancedMode] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [lowDetail, setLowDetail] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cameraSignal, setCameraSignal] = useState(0);
  const [showTracker, setShowTracker] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  const progressSummary = useMemo(() => computePathwayExpansionProgress(ADVANCED_PATHWAYS), []);

  const filteredPathways = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ADVANCED_PATHWAYS.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.overallEquation.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const pathway =
    ADVANCED_PATHWAYS.find((p) => p.id === pathwayId) ?? filteredPathways[0] ?? ADVANCED_PATHWAYS[0];

  const activeReaction = pathway.reactions[reactionIndex] ?? pathway.reactions[0];
  const activeStage =
    pathway.stages.find((s) => s.id === activeReaction?.stageId) ?? pathway.stages[0];

  const [cameraFocusPos, setCameraFocusPos] = useState<[number, number, number]>(
    activeReaction?.cameraPos ?? pathway.cameraViews.cellular.pos,
  );
  const [cameraFocusTarget, setCameraFocusTarget] = useState<[number, number, number]>(
    activeReaction?.cameraTarget ?? pathway.cameraViews.cellular.target,
  );

  // Sync stage camera when reaction changes in step-by-step mode
  useEffect(() => {
    if (!activeReaction || explorationMode === 'free-explore') return;
    setCameraFocusPos(activeReaction.cameraPos);
    setCameraFocusTarget(activeReaction.cameraTarget);
  }, [activeReaction, explorationMode]);

  // Step-by-step automated biochemical progression
  useEffect(() => {
    if (!isPlaying || explorationMode === 'free-explore') return;
    const ms = Math.round(4400 / speed);
    const id = window.setInterval(() => {
      setReactionIndex((prev) => (prev + 1) % pathway.reactions.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [isPlaying, explorationMode, speed, pathway.reactions.length, pathway.id]);

  const handleSelectPathway = (nextId: string) => {
    const found = ADVANCED_PATHWAYS.find((p) => p.id === nextId);
    if (!found) return;
    setPathwayId(found.id);
    setReactionIndex(0);
    setIsolateSelected(false);
    setQuizAnswers({});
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

  const handleResetCamera = () => {
    const preset = pathway.cameraViews[viewMode];
    setCameraFocusPos(preset.pos);
    setCameraFocusTarget(preset.target);
    setIsolateSelected(false);
    setCameraSignal((s) => s + 1);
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

  const isDark = theme === 'dark';

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <section className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-6 text-[#EAE6DC] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/biology"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DC]/25 bg-[#343D43] px-3 py-1 text-xs font-semibold text-[#EAE6DC] hover:border-[#9BB59F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Biology
            </Link>
            <Badge variant="forest">
              {progressSummary.completedCount} / 39 Canonical Pathways Verified (+ Cellular Respiration Flagship)
            </Badge>
          </div>
          <button
            type="button"
            onClick={() => setShowTracker((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#B58261]/50 bg-[#343D43] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:border-[#D1A284]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-[#9BB59F]" />
            {showTracker ? 'Hide 39-Pathway Tracker' : '39-Pathway Progress Tracker'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="sv-font-display text-2xl font-extrabold tracking-tight text-[#EAE6DC] sm:text-3xl">
              {pathway.catalogNumber > 0 ? `#${pathway.catalogNumber} — ` : 'Flagship — '}
              <span className="text-[#9BB59F]">{pathway.name}</span>
            </h1>
            <p className="mt-1.5 font-mono text-xs text-[#D1A284] sm:text-sm">{pathway.overallEquation}</p>
          </div>
          {pathway.atpYieldSummary && (
            <div className="rounded-2xl border border-[#B58261]/50 bg-[#1B2126] px-4 py-2.5 text-left">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#B58261]">
                <Zap className="h-3 w-3" /> Net Energy / ATP Accounting
              </p>
              <p className="mt-0.5 text-xs font-extrabold text-[#EAE6DC]">{pathway.atpYieldSummary}</p>
            </div>
          )}
        </div>

        {/* Expandable 39-Pathway Tracker */}
        {showTracker && (
          <div className="mt-4 rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/10 pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9BB59F]">
                SCIENCEVERSE Biological Pathway Expansion Tracker
              </span>
              <span className="text-xs text-[#C8C3B8]">
                Completed: {progressSummary.completedCount}/39 · In Progress: {progressSummary.inProgressCount} · Planned: {progressSummary.plannedCount}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {progressSummary.byCategory.map((row) => (
                <button
                  key={row.category}
                  type="button"
                  onClick={() => setCategoryFilter(row.category)}
                  className="rounded-xl border border-[#EAE6DC]/10 bg-[#242A30] p-2.5 text-left transition hover:border-[#9BB59F]/60"
                >
                  <p className="text-xs font-bold text-[#EAE6DC]">{row.category}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#9BB59F]">
                    <span>Validated</span>
                    <span className="font-mono font-bold">
                      {row.completed} / {row.total}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter Tabs + Quick Pathway Search */}
        <div className="mt-4 space-y-2.5 border-t border-[#EAE6DC]/10 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#C8C3B8]">
              <Filter className="h-3 w-3" /> Category:
            </span>
            {(['All', ...CANONICAL_PATHWAY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                  categoryFilter === cat
                    ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/15 bg-[#343D43]/60 text-[#C8C3B8] hover:text-[#EAE6DC]',
                )}
              >
                {cat === 'All' ? `All (${ADVANCED_PATHWAYS.length})` : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#C8C3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pathways, enzymes, equations..."
                className="w-full rounded-xl border border-[#EAE6DC]/20 bg-[#1B2126] py-1.5 pl-8 pr-3 text-xs text-[#EAE6DC] placeholder-[#9CA3A8] focus:border-[#9BB59F] focus:outline-none"
              />
            </div>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {filteredPathways.map((p) => {
                const active = p.id === pathway.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPathway(p.id)}
                    className={cn(
                      'rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition',
                      active
                        ? 'border-[#B58261] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/15 bg-[#343D43]/70 text-[#C8C3B8] hover:border-[#78977D]',
                    )}
                  >
                    {p.catalogNumber > 0 ? `${p.catalogNumber}. ` : '★ '}
                    {p.name.split('(')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main 3D Stage + Right-Side Step & Inspector */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div
          ref={stageContainerRef}
          className={cn(
            'flex flex-col overflow-hidden rounded-3xl border border-[#78977D]/45 bg-[#242A30] text-[#EAE6DC] lg:col-span-8',
            isFullscreen ? 'fixed inset-2 z-50' : '',
          )}
        >
          {/* Top Stage Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/15 bg-[#1E2429] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {explorationMode === 'step-by-step' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#78977D] px-2.5 py-1.5 text-xs font-bold text-[#1F2428] hover:bg-[#8DAD92]"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setReactionIndex((prev) => (prev - 1 + pathway.reactions.length) % pathway.reactions.length);
                    }}
                    className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
                    title="Previous reaction step"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setReactionIndex((prev) => (prev + 1) % pathway.reactions.length);
                    }}
                    className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
                    title="Next reaction step"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#303C36] px-2.5 py-1.5 text-xs font-semibold text-[#9BB59F]">
                  <Compass className="h-3.5 w-3.5" /> Free Explore Active
                </span>
              )}

              <button
                type="button"
                onClick={() => setExplorationMode((m) => (m === 'step-by-step' ? 'free-explore' : 'step-by-step'))}
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:border-[#B58261]"
              >
                {explorationMode === 'step-by-step' ? 'Step Mode' : 'Free Explore'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setReactionIndex(0);
                  setExplorationMode('step-by-step');
                  setIsPlaying(true);
                }}
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1.5 text-xs font-semibold hover:border-[#9BB59F]"
              >
                Replay
              </button>
            </div>

            {/* Scale Views + Isolate + Render Controls */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['overview', 'cellular', 'molecular'] as ViewScaleMode[]).map((vm) => (
                <button
                  key={vm}
                  type="button"
                  onClick={() => handleSelectViewMode(vm)}
                  className={cn(
                    'rounded-lg border px-2 py-1 text-[11px] font-semibold capitalize',
                    viewMode === vm
                      ? 'border-[#B58261] bg-[#3B302A] text-[#EAE6DC]'
                      : 'border-[#EAE6DC]/20 bg-[#343D43] text-[#C8C3B8]',
                  )}
                >
                  {vm}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setIsolateSelected((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold',
                  isolateSelected
                    ? 'border-[#D1A284] bg-[#7A543E]/40 text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/20 bg-[#343D43] text-[#C8C3B8]',
                )}
                title="Isolate and highlight selected component"
              >
                <Focus className="h-3 w-3" /> Isolate
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextIdx = (SPEED_OPTIONS.indexOf(speed as 0.5 | 1 | 1.5 | 2) + 1) % SPEED_OPTIONS.length;
                  setSpeed(SPEED_OPTIONS[nextIdx]);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold"
              >
                <Gauge className="h-3 w-3 text-[#B58261]" /> {speed}×
              </button>

              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold"
              >
                {showLabels ? <Eye className="h-3 w-3 text-[#9BB59F]" /> : <EyeOff className="h-3 w-3" />}
                Labels
              </button>

              <button
                type="button"
                onClick={() => setAdvancedMode((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold',
                  advancedMode
                    ? 'border-[#78977D]/60 bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/20 bg-[#343D43] text-[#C8C3B8]',
                )}
              >
                <Layers className="h-3 w-3" /> {advancedMode ? 'Enzymes ON' : 'Simplified'}
              </button>

              <button
                type="button"
                onClick={() => setLowDetail((v) => !v)}
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold"
                title="Switch geometry level of detail"
              >
                LOD: {lowDetail ? 'Low' : 'Std'}
              </button>

              <button
                type="button"
                onClick={handleResetCamera}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* 3D Interactive Canvas */}
          <div className={cn('relative w-full', isFullscreen ? 'flex-1' : 'h-[430px] sm:h-[490px]')}>
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center bg-[#242A30] text-sm text-[#C8C3B8]">
                  Loading 3D environment ({pathway.organelleEnvironment})...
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
                showAdvancedComplexes={advancedMode}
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

            {/* Bottom Reaction Banner */}
            {activeReaction && (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126]/90 px-3.5 py-2 backdrop-blur-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#B58261]">
                    Step {activeReaction.stepNumber} / {pathway.reactions.length} · {activeStage.compartmentName}
                  </p>
                  <p className="text-xs font-bold text-[#EAE6DC]">{activeReaction.title}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[11px] font-semibold text-[#9BB59F]">
                    {activeReaction.equationText}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Stage Selector Bar */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#EAE6DC]/15 bg-[#1E2429] p-3">
            {pathway.stages.map((st) => {
              const isAct = st.id === activeStage.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStage(st.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition',
                    isAct
                      ? 'border-[#B58261] bg-[#303C36] font-bold text-[#EAE6DC]'
                      : 'border-[#EAE6DC]/15 bg-[#343D43]/60 text-[#C8C3B8] hover:border-[#78977D]',
                  )}
                >
                  <span className="h-2 w-2 rounded-full bg-[#B58261]" />
                  <span>{st.name}</span>
                  <span className="rounded bg-[#242A30] px-1.5 py-0.5 text-[10px] text-[#9BB59F]">
                    {st.netYieldBadge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Interactive Inspector + Clickable Quick Components + Reactions */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-5 text-[#EAE6DC]">
            <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B58261]" />
                <h2 className="sv-font-display text-sm font-bold">Biochemical Object Inspector</h2>
              </div>
              <Badge variant="amber">Interactive</Badge>
            </div>

            {selectedMetabolite && (
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#9BB59F]">
                      Metabolite ({selectedMetabolite.role})
                    </p>
                    <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedMetabolite.name}</h3>
                  </div>
                  {selectedMetabolite.formula && (
                    <span className="rounded-lg bg-[#343D43] px-2 py-1 font-mono text-[11px] text-[#D1A284]">
                      {selectedMetabolite.formula}
                    </span>
                  )}
                </div>
                <p className="text-[#C8C3B8]">{selectedMetabolite.bioFunction}</p>
                <div className="rounded-xl bg-[#343D43]/60 p-2.5 space-y-1">
                  <p>
                    <span className="font-semibold text-[#EAE6DC]">Role:</span>{' '}
                    <span className="text-[#C8C3B8]">{selectedMetabolite.reactionRoleSummary}</span>
                  </p>
                  {selectedMetabolite.destinationPathway && (
                    <p>
                      <span className="font-semibold text-[#EAE6DC]">Destination:</span>{' '}
                      <span className="text-[#9BB59F]">{selectedMetabolite.destinationPathway}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {selectedEnzyme && (
              <div className="mt-3 space-y-2 text-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B58261]">
                  Enzyme / Complex ({selectedEnzyme.ecOrFamily})
                </p>
                <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedEnzyme.name}</h3>
                <p className="text-[#C8C3B8]">{selectedEnzyme.functionDesc}</p>
                {selectedEnzyme.mechanismNote && (
                  <p className="rounded-xl bg-[#303C36] p-2.5 text-[#EAE6DC]">
                    <span className="font-semibold">Mechanism:</span> {selectedEnzyme.mechanismNote}
                  </p>
                )}
              </div>
            )}

            {selectedCompartment && (
              <div className="mt-3 space-y-2 text-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9BB59F]">
                  Cellular Compartment / Organelle
                </p>
                <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedCompartment.name}</h3>
                <p className="text-[#C8C3B8]">{selectedCompartment.role}</p>
              </div>
            )}

            {!selectedMetabolite && !selectedEnzyme && !selectedCompartment && (
              <p className="mt-3 text-xs text-[#C8C3B8]">
                Click any molecule cluster, enzyme dock, receptor, or cellular compartment inside the 3D scene or quick pills below to inspect it.
              </p>
            )}

            {/* Quick Select Component Chips */}
            <div className="mt-3 border-t border-[#EAE6DC]/10 pt-3">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C8C3B8]">
                Quick Select Molecular Components
              </p>
              <div className="flex flex-wrap gap-1">
                {pathway.metabolites.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedObject({ type: 'metabolite', id: m.id })}
                    className={cn(
                      'rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                      selectedObject?.type === 'metabolite' && selectedObject.id === m.id
                        ? 'border-[#D1A284] bg-[#7A543E]/40 text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/15 bg-[#343D43]/50 text-[#C8C3B8]',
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
                      'rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                      selectedObject?.type === 'enzyme' && selectedObject.id === e.id
                        ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/15 bg-[#1B2126] text-[#9BB59F]',
                    )}
                  >
                    {e.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* The Process (Stage Sequence) + Key Facts Museum Card */}
          <div className="rounded-3xl border border-[#78977D]/40 bg-[#242A30] p-5 text-[#EAE6DC]">
            <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-2.5">
              <h2 className="sv-font-display text-sm font-bold text-[#EAE6DC]">The Process</h2>
              <span className="text-[11px] font-semibold text-[#9BB59F]">{pathway.stages.length} Stages</span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {pathway.stages.map((st) => {
                const isAct = st.id === activeStage.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectStage(st.id)}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition',
                      isAct
                        ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/10 bg-[#343D43]/40 text-[#C8C3B8] hover:border-[#78977D]/50',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold',
                        isAct ? 'bg-[#9BB59F] text-[#1F2428]' : 'bg-[#1B2126] text-[#9BB59F]',
                      )}
                    >
                      {st.order}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug text-[#EAE6DC]">{st.name}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#C8C3B8]">{st.summary}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step List */}
          <div className="rounded-3xl border border-[#EAE6DC]/20 bg-[#242A30] p-5 text-[#EAE6DC]">
            <h2 className="sv-font-display text-sm font-bold text-[#EAE6DC]">
              Reaction Sequence ({pathway.reactions.length} Steps)
            </h2>
            <div className="mt-2.5 max-h-[250px] space-y-1.5 overflow-y-auto pr-1">
              {pathway.reactions.map((rxn, idx) => {
                const active = idx === reactionIndex;
                return (
                  <button
                    key={rxn.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setExplorationMode('step-by-step');
                      setReactionIndex(idx);
                    }}
                    className={cn(
                      'flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition',
                      active
                        ? 'border-[#B58261] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/10 bg-[#343D43]/50 text-[#C8C3B8] hover:border-[#78977D]',
                    )}
                  >
                    <div>
                      <span className="font-bold">
                        {rxn.stepNumber}. {rxn.title}
                      </span>
                      <p className="mt-0.5 font-mono text-[10px] text-[#9BB59F]">{rxn.equationText}</p>
                    </div>
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4-Level Scientific Explanation + Inputs/Outputs + Visual Reference Blueprint */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#78977D]/45 bg-[#E8E4DA] p-6 text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#496A50] dark:text-[#9BB59F]" />
              <h2 className="sv-font-display text-lg font-extrabold">
                Multi-Level Biochemical Depth
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {([
                { lvl: 1 as DepthLevel, label: 'L1 Beginner' },
                { lvl: 2 as DepthLevel, label: 'L2 Intermediate' },
                { lvl: 3 as DepthLevel, label: 'L3 Advanced' },
                { lvl: 4 as DepthLevel, label: 'L4 Molecular' },
              ]).map((t) => (
                <button
                  key={t.lvl}
                  type="button"
                  onClick={() => setDepthLevel(t.lvl)}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 text-xs font-bold transition',
                    depthLevel === t.lvl
                      ? 'border-[#496A50] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#242A30]/15 bg-[#D9D2C5] text-[#242A30] dark:border-[#EAE6DC]/20 dark:bg-[#343D43] dark:text-[#C8C3B8]',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeReaction && (
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-[#242A30]/10 bg-[#D9D2C5]/75 p-4 dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold">{activeReaction.title}</h3>
                  <Badge variant={activeReaction.direction === 'irreversible' ? 'amber' : 'cyan'}>
                    {activeReaction.direction === 'irreversible' ? 'Irreversible' : 'Reversible'}
                  </Badge>
                </div>
                <p className="mt-1.5 font-mono text-xs font-semibold text-[#303C36] dark:text-[#9BB59F]">
                  {activeReaction.equationText}
                </p>
                <p className="mt-3 text-sm leading-relaxed">
                  {depthLevel === 1 && activeReaction.level1Overview}
                  {depthLevel === 2 && activeReaction.level2Detailed}
                  {depthLevel === 3 && activeReaction.level3Molecular}
                  {depthLevel === 4 && activeReaction.level4Educational}
                </p>
                <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-[#E8E4DA] p-2.5 dark:bg-[#242A30]">
                    <p className="font-bold text-[#8E5634] dark:text-[#D1A284]">Thermodynamics / Regulation</p>
                    <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">{activeReaction.deltaGNote}</p>
                  </div>
                  <div className="rounded-xl bg-[#E8E4DA] p-2.5 dark:bg-[#242A30]">
                    <p className="font-bold text-[#496A50] dark:text-[#9BB59F]">Cofactors & Flux</p>
                    <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">
                      In: {activeReaction.cofactorsIn.join(', ') || 'None'} · Out: {activeReaction.cofactorsOut.join(', ') || 'None'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Biological Importance + Inputs/Outputs */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#78977D]/40 bg-[#EFECE3] p-4 text-xs dark:bg-[#343D43]/40">
                  <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                    Inputs
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                    {pathway.inputsSummary.map((inp) => (
                      <li key={inp}>{inp}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#B58261]/40 bg-[#EFECE3] p-4 text-xs dark:bg-[#343D43]/40">
                  <p className="font-bold uppercase tracking-wider text-[#8E5634] dark:text-[#D1A284]">
                    Outputs
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                    {pathway.outputsSummary.map((outp) => (
                      <li key={outp}>{outp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl border border-[#78977D]/30 bg-[#EFECE3] p-4 text-xs dark:bg-[#303C36]/40">
                <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                  Biological Importance
                </p>
                <p className="mt-1 leading-relaxed text-[#343D43] dark:text-[#C8C3B8]">
                  {pathway.biologicalImportance}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Lower Panel: Dedicated Visual Reference + Regulation + Clinical + ATP Table */}
        <div className="space-y-4 lg:col-span-5">
          {/* Individual Pathway Visual Reference Card */}
          <div className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-5 text-xs text-[#EAE6DC]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="sv-font-display text-sm font-bold text-[#EAE6DC]">
                Individual 3D Visual Reference
              </h3>
              <Badge variant="forest">{pathway.organelleEnvironment}</Badge>
            </div>
            {pathway.visualReference.imageUrl ? (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126]">
                <img
                  src={pathway.visualReference.imageUrl}
                  alt={`${pathway.name} 16:9 scientific visual reference`}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
                <p className="border-t border-[#EAE6DC]/10 bg-[#1B2126] px-3 py-1.5 text-[10px] text-[#9CA3A8]">
                  16:9 Visual Reference Concept — verify exact biochemical stoichiometry in the validated reaction cards & interactive 3D model above.
                </p>
              </div>
            ) : (
              <div className="mt-3">
                <PathwayBlueprintGraphic pathway={pathway} />
              </div>
            )}
            <p className="mt-2 font-semibold text-[#9BB59F]">{pathway.visualReference.environmentTitle}</p>
            <p className="mt-1 text-[#C8C3B8]">{pathway.visualReference.spatialLayout}</p>
            <p className="mt-2 rounded-xl bg-[#343D43]/70 p-2 font-mono text-[11px] text-[#D1A284]">
              Flow: {pathway.visualReference.directionalFlow}
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-[#C8C3B8]">
              {pathway.visualReference.keyVisualCues.map((cue) => (
                <li key={cue}>• {cue}</li>
              ))}
            </ul>
          </div>

          {/* Regulation & Clinical Relevance */}
          <div className="rounded-3xl border border-[#718C9B]/45 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <h3 className="flex items-center gap-1.5 sv-font-display text-sm font-bold">
              <Zap className="h-4 w-4 text-[#8E5634] dark:text-[#D1A284]" /> Regulation & Control Valves
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
              {pathway.regulationSummary.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>

            <h3 className="mt-4 flex items-center gap-1.5 sv-font-display text-sm font-bold">
              <Stethoscope className="h-4 w-4 text-[#496A50] dark:text-[#9BB59F]" /> Clinical & Applied Relevance
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
              {pathway.clinicalRelevance.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          {/* Validated ATP Accounting when present */}
          {pathway.atpAccounting && (
            <div className="rounded-3xl border border-[#B58261]/45 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
              <h3 className="sv-font-display text-sm font-bold">
                Validated Bioenergetic Accounting
              </h3>
              <p className="mt-1 text-[11px] font-semibold text-[#8E5634] dark:text-[#D1A284]">
                {pathway.atpYieldSummary}
              </p>
              <div className="mt-2 space-y-1.5">
                {pathway.atpAccounting.map((row) => (
                  <div key={row.source} className="rounded-xl bg-[#D9D2C5]/75 p-2.5 dark:bg-[#343D43]">
                    <div className="flex items-center justify-between font-bold">
                      <span>{row.source}</span>
                      <span className="text-[#496A50] dark:text-[#9BB59F]">{row.atpEquivalentRange}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#343D43] dark:text-[#C8C3B8]">{row.mechanismNote}</p>
                  </div>
                ))}
              </div>
              {pathway.atpVariabilityExplanation && (
                <p className="mt-2 rounded-xl bg-[#D9D2C5]/50 p-2.5 text-[11px] text-[#343D43] dark:bg-[#1B2126] dark:text-[#C8C3B8]">
                  {pathway.atpVariabilityExplanation}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Common Misconceptions + Interactive Knowledge Check Quiz + References */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#B97C72]/45 bg-[#E8E4DA] p-6 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC] lg:col-span-5">
          <h3 className="flex items-center gap-2 sv-font-display text-base font-extrabold">
            <AlertCircle className="h-4 w-4 text-[#B97C72]" /> Common Biochemical Misconceptions
          </h3>
          <div className="mt-3 space-y-2.5">
            {pathway.commonMisconceptions.map((m, idx) => (
              <div key={idx} className="rounded-2xl border border-[#242A30]/10 bg-[#D9D2C5]/70 p-3 dark:border-[#EAE6DC]/15 dark:bg-[#343D43]/50">
                <p className="font-bold text-[#9A4B42] dark:text-[#E5988E]">Myth: “{m.myth}”</p>
                <p className="mt-1 text-[#242A30] dark:text-[#EAE6DC]">
                  <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Verified Reality:</span> {m.reality}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-[#242A30]/10 pt-3 text-[11px] dark:border-[#EAE6DC]/15">
            <p className="font-bold">Model Scope & Peer-Reviewed Citations</p>
            <p className="mt-1 text-[#343D43] dark:text-[#C8C3B8]">{pathway.simplificationScope}</p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
              {pathway.references.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Short Knowledge Check Quiz */}
        <div className="rounded-3xl border border-[#78977D]/45 bg-[#E8E4DA] p-6 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC] lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 sv-font-display text-base font-extrabold">
              <HelpCircle className="h-4 w-4 text-[#496A50] dark:text-[#9BB59F]" /> Pathway Mastery Knowledge Check
            </h3>
            <Badge variant="forest">{pathway.quizQuestions.length} Questions</Badge>
          </div>
          <div className="mt-3 space-y-4">
            {pathway.quizQuestions.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              const answered = typeof picked === 'number';
              const isCorrect = answered && picked === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#242A30]/10 bg-[#EFECE3] p-4 dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                >
                  <p className="text-sm font-bold">
                    Q{qIdx + 1}. {q.question}
                  </p>
                  <div className="mt-2.5 grid gap-1.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = picked === oIdx;
                      const right = oIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={cn(
                            'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition',
                            !answered && 'border-[#242A30]/15 bg-[#E8E4DA] hover:border-[#496A50] dark:border-[#EAE6DC]/15 dark:bg-[#343D43]',
                            answered && right && 'border-[#78977D] bg-[#78977D]/25 font-bold',
                            answered && chosen && !right && 'border-[#B97C72] bg-[#B97C72]/25 font-bold',
                            answered && !chosen && !right && 'border-[#242A30]/10 opacity-70 dark:border-[#EAE6DC]/10',
                          )}
                        >
                          <span>{opt}</span>
                          {answered && right && <CheckCircle2 className="h-4 w-4 text-[#496A50] dark:text-[#9BB59F]" />}
                          {answered && chosen && !right && <XCircle className="h-4 w-4 text-[#B97C72]" />}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p
                      className={cn(
                        'mt-2.5 rounded-xl p-2.5 text-xs',
                        isCorrect
                          ? 'bg-[#78977D]/20 text-[#242A30] dark:text-[#EAE6DC]'
                          : 'bg-[#B97C72]/20 text-[#242A30] dark:text-[#EAE6DC]',
                      )}
                    >
                      <span className="font-bold">{isCorrect ? 'Correct! ' : 'Review: '}</span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
