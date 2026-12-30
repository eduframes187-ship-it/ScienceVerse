import { lazy, Suspense, type RefObject } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Focus,
  Gauge,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type {
  BiochemicalReaction,
  PathwayDefinition,
  PathwayStageGroup,
  ViewScaleMode,
} from '../pathwaySchema';
import type { AtlasPathwayStatus } from '../learning/pathwayProgressStore';
import type { SelectedBioObject } from '../OrganelleBioScene3D';
import { PathwayAtlasHybridStage } from '../visualizations/PathwayAtlasHybridStage';
import { cn } from '../../../utils/cn';

const OrganelleBioScene3D = lazy(() =>
  import('../OrganelleBioScene3D').then((m) => ({ default: m.OrganelleBioScene3D })),
);

export type StagePresentation = 'split' | '3d' | 'diagram';
const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

interface PathwayStagePanelProps {
  pathway: PathwayDefinition;
  activeStage: PathwayStageGroup;
  activeReaction: BiochemicalReaction | undefined;
  reactionIndex: number;
  selectedObject: SelectedBioObject;
  explorationMode: 'step-by-step' | 'free-explore';
  isPlaying: boolean;
  speed: number;
  stagePresentation: StagePresentation;
  viewMode: ViewScaleMode;
  showLabels: boolean;
  isolateSelected: boolean;
  lowDetail: boolean;
  isFullscreen: boolean;
  isDark: boolean;
  showVerticalStages: boolean;
  pathwayStatus: AtlasPathwayStatus;
  cameraFocusPos: [number, number, number];
  cameraFocusTarget: [number, number, number];
  cameraSignal: number;
  stageContainerRef: RefObject<HTMLDivElement | null>;
  onToggleExplorationMode: () => void;
  onTogglePlay: () => void;
  onStep: (delta: -1 | 1) => void;
  onReplay: () => void;
  onSelectSpeed: (speed: number) => void;
  onSelectStagePresentation: (mode: StagePresentation) => void;
  onSelectViewMode: (mode: ViewScaleMode) => void;
  onToggleLabels: () => void;
  onToggleIsolate: () => void;
  onToggleLowDetail: () => void;
  onResetCamera: () => void;
  onToggleFullscreen: () => void;
  onToggleVerticalStages: () => void;
  onSelectObject: (obj: SelectedBioObject) => void;
  onSelectReactionIndex: (idx: number) => void;
  onSelectStage: (stageId: string) => void;
  onMarkExplored: () => void;
}

export function PathwayStagePanel({
  pathway,
  activeStage,
  activeReaction,
  reactionIndex,
  selectedObject,
  explorationMode,
  isPlaying,
  speed,
  stagePresentation,
  viewMode,
  showLabels,
  isolateSelected,
  lowDetail,
  isFullscreen,
  isDark,
  showVerticalStages,
  pathwayStatus,
  cameraFocusPos,
  cameraFocusTarget,
  cameraSignal,
  stageContainerRef,
  onToggleExplorationMode,
  onTogglePlay,
  onStep,
  onReplay,
  onSelectSpeed,
  onSelectStagePresentation,
  onSelectViewMode,
  onToggleLabels,
  onToggleIsolate,
  onToggleLowDetail,
  onResetCamera,
  onToggleFullscreen,
  onToggleVerticalStages,
  onSelectObject,
  onSelectReactionIndex,
  onSelectStage,
  onMarkExplored,
}: PathwayStagePanelProps) {
  return (
    <div
      ref={stageContainerRef}
      className={cn(
        'min-w-0 overflow-hidden rounded-3xl border border-[#78977D]/45 bg-[#242A30] text-[#EAE6DC] shadow-sm',
        isFullscreen ? 'flex h-screen flex-col' : 'lg:col-span-8',
      )}
    >
      {/* Unified Exploration Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleExplorationMode}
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
            onClick={onTogglePlay}
            disabled={lowDetail}
            className="inline-flex items-center gap-1 rounded-xl bg-[#78977D] px-3 py-1.5 text-xs font-bold text-[#141A16] hover:bg-[#8DAD92] disabled:opacity-45"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => onStep(-1)}
            aria-label="Previous reaction step"
            className="rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
            title="Step backward"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onStep(1)}
            aria-label="Next reaction step"
            className="rounded-xl border border-[#EAE6DC]/20 bg-[#343D43] p-1.5 hover:border-[#9BB59F]"
            title="Step forward"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onReplay}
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
                onClick={() => onSelectSpeed(sp)}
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
                onClick={() => onSelectStagePresentation(modeOpt.id)}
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
                onClick={() => onSelectViewMode(vm)}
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
            onClick={onToggleLabels}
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
            onClick={onToggleIsolate}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold',
              isolateSelected ? 'border-[#B58261] bg-[#B58261]/25' : 'border-[#EAE6DC]/20 bg-[#343D43]',
            )}
          >
            <Focus className="h-3 w-3" /> Isolate
          </button>

          <button
            type="button"
            onClick={onToggleLowDetail}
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
            onClick={onResetCamera}
            className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2 py-1 text-[11px] font-semibold hover:border-[#9BB59F]"
          >
            Reset Camera
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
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
                  onSelectObject={onSelectObject}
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
              onSelectObject={onSelectObject}
              onSelectReactionIndex={onSelectReactionIndex}
            />
          )}
        </div>

        {/* Active Reaction HUD Strip (non-intrusive) */}
        {activeReaction && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-2.5">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B58261]">
                Step {activeReaction.stepNumber} / {pathway.reactions.length} · {activeStage.compartmentName}
              </p>
              <p className="text-xs font-bold text-[#EAE6DC]">{activeReaction.title}</p>
            </div>
            <div className="min-w-0 flex flex-wrap items-center gap-3">
              <p className="break-words font-mono text-[11px] font-semibold text-[#9BB59F]">
                {activeReaction.equationText}
              </p>
              <button
                type="button"
                onClick={onMarkExplored}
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
            onClick={onToggleVerticalStages}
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
                onClick={() => onSelectStage(st.id)}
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
                  onClick={() => onSelectStage(st.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs',
                    isAct
                      ? 'border-[#D1A284] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#EAE6DC]/10 bg-[#242A30] text-[#C8C3B8] hover:border-[#78977D]/60',
                  )}
                >
                  <div className="min-w-0">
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
  );
}
