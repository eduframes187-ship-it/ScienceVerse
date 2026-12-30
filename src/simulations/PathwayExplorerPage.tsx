import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ADVANCED_PATHWAYS } from './pathways/pathwayCatalog';
import { buildPathwaySearchParams, resolvePathwayUrlState } from './pathways/pathwayUrlState';
import type { PathwayCategory, ViewScaleMode } from './pathways/pathwaySchema';
import { CANONICAL_PATHWAY_CATEGORIES } from './pathways/learning/pathwayTracker';
import {
  getPathwayVisualMode,
  getRelatedPathways,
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
  type AtlasProgressState,
} from './pathways/learning/pathwayProgressStore';
import { PathwayAssessmentSection } from './pathways/learning/PathwayAssessmentSection';
import type { SelectedBioObject } from './pathways/OrganelleBioScene3D';
import {
  PathwayAtlasHeaderSection,
  type LibraryScope,
} from './pathways/components/PathwayAtlasHeaderSection';
import { PathwayInspectorSidebar } from './pathways/components/PathwayInspectorSidebar';
import { PathwayLearningDetailsSection } from './pathways/components/PathwayLearningDetailsSection';
import {
  PathwayStagePanel,
  type StagePresentation,
} from './pathways/components/PathwayStagePanel';
import { useTheme } from '../hooks/useTheme';

function resolveDefaultPresentation(mode: PathwayVisualMode, lowDetail: boolean): StagePresentation {
  if (lowDetail) return 'diagram';
  if (mode === 'diagram') return 'diagram';
  if (mode === 'hybrid') return 'split';
  return '3d';
}

export function PathwayExplorerPage() {
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const resolvedUrlState = resolvePathwayUrlState(searchParams, ADVANCED_PATHWAYS);
  const urlPathwayKey = resolvedUrlState.isRequestedValid ? resolvedUrlState.pathway.id : '';

  const stageSectionRef = useRef<HTMLElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);

  const [categoryFilter, setCategoryFilter] = useState<'All' | PathwayCategory>('All');
  const [libraryScope, setLibraryScope] = useState<LibraryScope>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLibraryBrowser, setShowLibraryBrowser] = useState(true);
  const [pathwayId, setPathwayId] = useState<string>(resolvedUrlState.pathway.id);
  const [prevUrlPathwayKey, setPrevUrlPathwayKey] = useState<string>(urlPathwayKey);
  const [reactionIndex, setReactionIndex] = useState(0);
  const [selectedObject, setSelectedObject] = useState<SelectedBioObject>(
    resolvedUrlState.pathway.metabolites[0]
      ? { type: 'metabolite', id: resolvedUrlState.pathway.metabolites[0].id }
      : null,
  );
  const [viewMode, setViewMode] = useState<ViewScaleMode>('cellular');
  const [explorationMode, setExplorationMode] = useState<'step-by-step' | 'free-explore'>('step-by-step');
  const [isolateSelected, setIsolateSelected] = useState(false);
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
    resolveDefaultPresentation(getPathwayVisualMode(resolvedUrlState.pathway), false),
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
    resolvedUrlState.pathway.reactions[0]?.cameraPos ?? resolvedUrlState.pathway.cameraViews.cellular.pos,
  );
  const [cameraFocusTarget, setCameraFocusTarget] = useState<[number, number, number]>(
    resolvedUrlState.pathway.reactions[0]?.cameraTarget ?? resolvedUrlState.pathway.cameraViews.cellular.target,
  );

  if (urlPathwayKey !== prevUrlPathwayKey) {
    setPrevUrlPathwayKey(urlPathwayKey);
    const target = resolvedUrlState.pathway;
    setPathwayId(target.id);
    setReactionIndex(0);
    setIsolateSelected(false);
    setStagePresentation(resolveDefaultPresentation(getPathwayVisualMode(target), lowDetail));
    setSelectedObject(target.metabolites[0] ? { type: 'metabolite', id: target.metabolites[0].id } : null);
    setCameraFocusPos(target.reactions[0]?.cameraPos ?? target.cameraViews.cellular.pos);
    setCameraFocusTarget(target.reactions[0]?.cameraTarget ?? target.cameraViews.cellular.target);
    setCameraSignal((s) => s + 1);
    if (categoryFilter !== 'All' && categoryFilter !== target.category) {
      setCategoryFilter('All');
    }
    if (libraryScope !== 'all') {
      setLibraryScope('all');
    }
    if (searchQuery.trim() && !searchAtlasPathways([target], searchQuery, 'All').length) {
      setSearchQuery('');
    }
  }

  useEffect(() => {
    setAtlasProgress((prev) => recordAtlasPathwayOpened(prev, pathway.id));
  }, [pathway.id]);

  useEffect(() => {
    if (!activeReaction) return;
    setAtlasProgress((prev) =>
      recordAtlasReactionVisited(prev, pathway.id, activeReaction.id, pathway.reactions.length),
    );
  }, [pathway.id, activeReaction, pathway.reactions.length]);

  useEffect(() => {
    if (!activeReaction || explorationMode === 'free-explore') return;
    setCameraFocusPos(activeReaction.cameraPos);
    setCameraFocusTarget(activeReaction.cameraTarget);
  }, [activeReaction, explorationMode]);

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
    setPrevUrlPathwayKey(found.id);
    setReactionIndex(0);
    setIsolateSelected(false);
    setStagePresentation(resolveDefaultPresentation(getPathwayVisualMode(found), lowDetail));
    setSelectedObject(found.metabolites[0] ? { type: 'metabolite', id: found.metabolites[0].id } : null);
    setCameraFocusPos(found.reactions[0]?.cameraPos ?? found.cameraViews.cellular.pos);
    setCameraFocusTarget(found.reactions[0]?.cameraTarget ?? found.cameraViews.cellular.target);
    setCameraSignal((s) => s + 1);
    if (categoryFilter !== 'All' && categoryFilter !== found.category) {
      setCategoryFilter('All');
    }
    if (libraryScope !== 'all') {
      setLibraryScope('all');
    }
    if (searchQuery.trim() && !searchAtlasPathways([found], searchQuery, 'All').length) {
      setSearchQuery('');
    }
    const nextParams = buildPathwaySearchParams({
      existingParams: searchParams,
      pathwayId: found.id,
      pathways: ADVANCED_PATHWAYS,
    });
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams);
    }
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
      <PathwayAtlasHeaderSection
        totalCount={ADVANCED_PATHWAYS.length}
        canonicalCount={canonicalCount}
        completedModulesCount={completedModulesCount}
        pathway={pathway}
        showcaseRespiration={showcaseRespiration}
        visualMode={visualMode}
        pathwayStatus={pathwayStatus}
        atlasProgress={atlasProgress}
        showLibraryBrowser={showLibraryBrowser}
        searchQuery={searchQuery}
        libraryScope={libraryScope}
        categoryFilter={categoryFilter}
        categoryCounts={categoryCounts}
        filteredPathways={filteredPathways}
        getCardVisualMode={getPathwayVisualMode}
        onToggleLibraryBrowser={() => setShowLibraryBrowser((v) => !v)}
        onResetProgress={() => setAtlasProgress(resetAtlasProgress())}
        onToggleFavourite={(id) => setAtlasProgress((prev) => toggleAtlasFavourite(prev, id))}
        onSelectPathway={handleSelectPathway}
        onSearchQueryChange={setSearchQuery}
        onLibraryScopeChange={setLibraryScope}
        onCategoryFilterChange={setCategoryFilter}
      />

      <section ref={stageSectionRef} aria-label="Interactive 3D Biology Pathway Atlas Stage" className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          <PathwayStagePanel
            pathway={pathway}
            activeStage={activeStage}
            activeReaction={activeReaction}
            reactionIndex={reactionIndex}
            selectedObject={selectedObject}
            explorationMode={explorationMode}
            isPlaying={isPlaying}
            speed={speed}
            stagePresentation={stagePresentation}
            viewMode={viewMode}
            showLabels={showLabels}
            isolateSelected={isolateSelected}
            lowDetail={lowDetail}
            isFullscreen={isFullscreen}
            isDark={isDark}
            showVerticalStages={showVerticalStages}
            pathwayStatus={pathwayStatus}
            cameraFocusPos={cameraFocusPos}
            cameraFocusTarget={cameraFocusTarget}
            cameraSignal={cameraSignal}
            stageContainerRef={stageContainerRef}
            onToggleExplorationMode={() =>
              setExplorationMode((m) => (m === 'step-by-step' ? 'free-explore' : 'step-by-step'))
            }
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onStep={handleStep}
            onReplay={handleReplay}
            onSelectSpeed={setSpeed}
            onSelectStagePresentation={setStagePresentation}
            onSelectViewMode={handleSelectViewMode}
            onToggleLabels={() => setShowLabels((v) => !v)}
            onToggleIsolate={() => setIsolateSelected((v) => !v)}
            onToggleLowDetail={handleToggleLowDetail}
            onResetCamera={handleResetCamera}
            onToggleFullscreen={toggleFullscreen}
            onToggleVerticalStages={() => setShowVerticalStages((v) => !v)}
            onSelectObject={(obj) => setSelectedObject(obj)}
            onSelectReactionIndex={(idx) => {
              setIsPlaying(false);
              setReactionIndex(idx);
            }}
            onSelectStage={handleSelectStage}
            onMarkExplored={() => setAtlasProgress((prev) => markAtlasExplorationCompleted(prev, pathway.id))}
          />

          <PathwayInspectorSidebar
            pathway={pathway}
            reactionIndex={reactionIndex}
            selectedObject={selectedObject}
            onSelectObject={setSelectedObject}
            onSelectReactionIndex={(idx) => {
              setIsPlaying(false);
              setReactionIndex(idx);
            }}
          />
        </div>
      </section>

      <PathwayLearningDetailsSection
        pathway={pathway}
        activeReaction={activeReaction}
        relatedPathways={relatedPathways}
        onSelectPathway={handleSelectPathway}
      />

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
