import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Box,
  Eye,
  EyeOff,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { resolveExplorerModelState, buildExplorerSearchParams } from './explorerUrlState';
import { SCIENCE_3D_MODELS, type SceneNode } from './models3d';
import type { CameraAnglePreset, VisualMode } from './ThreeDViewport';
import type { SubjectId } from '../types/science';
import { useTheme } from '../hooks/useTheme';
import { recordModelExplored } from '../passport/passportStore';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const ThreeDViewport = lazy(() => import('./ThreeDViewport'));

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function Explorer3DPage() {
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedModelId = searchParams.get('model');
  const resolvedUrlState = resolveExplorerModelState(searchParams, SCIENCE_3D_MODELS);
  const urlSyncKey = resolvedUrlState.isRequestedValid ? resolvedUrlState.model.id : '';

  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [selectedModelId, setSelectedModelId] = useState<string>(resolvedUrlState.model.id);
  const [prevUrlSyncKey, setPrevUrlSyncKey] = useState<string>(urlSyncKey);
  const [mode, setMode] = useState<VisualMode>('ball-and-stick');
  const [showLabels, setShowLabels] = useState(true);
  const [selectedNode, setSelectedNode] = useState<SceneNode | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraAnglePreset>('iso');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportWrapRef = useRef<HTMLDivElement>(null);

  if (urlSyncKey !== prevUrlSyncKey) {
    setPrevUrlSyncKey(urlSyncKey);
    const nextModel = resolvedUrlState.model;
    setSelectedModelId(nextModel.id);
    setSelectedNode(null);
    setExplodeFactor(0);
    if (subjectFilter !== 'all' && subjectFilter !== nextModel.subject) {
      setSubjectFilter('all');
    }
  }

  const visibleModels = SCIENCE_3D_MODELS.filter(
    (m) => subjectFilter === 'all' || m.subject === subjectFilter,
  );
  const activeModel =
    SCIENCE_3D_MODELS.find((m) => m.id === selectedModelId) ?? visibleModels[0] ?? SCIENCE_3D_MODELS[0];

  const selectModelWithUrl = (nextModelId: string) => {
    setSelectedModelId(nextModelId);
    setSelectedNode(null);
    setExplodeFactor(0);
    setPrevUrlSyncKey(nextModelId);
    const nextParams = buildExplorerSearchParams({
      existingParams: searchParams,
      modelId: nextModelId,
      models: SCIENCE_3D_MODELS,
    });
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams);
    }
  };

  useEffect(() => {
    if (activeModel) {
      recordModelExplored(activeModel.id);
    }
  }, [activeModel]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && viewportWrapRef.current) {
        await viewportWrapRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Badge variant="cyan">Interactive 3D Science Explorer · Three.js</Badge>
        <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          3D Science Explorer ({SCIENCE_3D_MODELS.length} Interactive Models)
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Explore Biology cells, organs, enzymes & DNA, Chemistry molecules, orbitals & crystals, and Physics EM waves,
          trajectories & lenses with exploded views, camera presets, and click-to-inspect labels.
        </p>
      </div>

      {/* Subject Filter + Model Pills */}
      <div className="space-y-3 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
        <div className="flex flex-wrap gap-2">
          {(['all', 'biology', 'chemistry', 'physics'] as const).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => {
                setSubjectFilter(subj);
                const keepsCurrent = subj === 'all' || activeModel.subject === subj;
                const first = SCIENCE_3D_MODELS.find((m) => subj === 'all' || m.subject === subj);
                if (!keepsCurrent && first) {
                  selectModelWithUrl(first.id);
                }
              }}
              className={cn(
                'rounded-full border px-3.5 py-1 text-xs font-semibold capitalize transition-colors',
                subjectFilter === subj
                  ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#D9D2C5]',
              )}
            >
              {subj === 'all' ? `All Models (${SCIENCE_3D_MODELS.length})` : subj}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[#D9D2C5] pt-3 dark:border-[#3D464E]">
          {visibleModels.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                if (m.id === activeModel.id && requestedModelId === m.id) return;
                selectModelWithUrl(m.id);
              }}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                m.id === activeModel.id
                  ? 'border-[#78977D] bg-[#E0E7DF] text-[#242A30] dark:border-[#78977D] dark:bg-[#303C36] dark:text-[#EAE6DC]'
                  : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#2C3339] dark:text-[#D9D2C5]',
              )}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 3D WebGL Canvas */}
        <div
          ref={viewportWrapRef}
          className={cn(
            'flex flex-col overflow-hidden rounded-3xl border border-[#444F57] bg-[#343D43] text-[#EAE6DC] shadow-md lg:col-span-8',
            isFullscreen && 'fixed inset-0 z-50 rounded-none',
          )}
        >
          {/* Primary Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD7C8] bg-white/90 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Visualisation mode">
              {(
                [
                  { id: 'ball-and-stick', label: 'Solid / Bonds' },
                  { id: 'space-filling', label: 'Space-Filling' },
                  { id: 'wireframe', label: 'Wireframe' },
                ] as const
              ).map((vm) => (
                <button
                  key={vm.id}
                  type="button"
                  onClick={() => setMode(vm.id)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 font-semibold transition-colors',
                    mode === vm.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-[#F3EFE6] text-slate-700 hover:bg-[#E7E0D3] dark:bg-slate-800 dark:text-slate-300',
                  )}
                >
                  {vm.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAnimate((a) => !a)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2DACB] bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-[#FAF7F0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {animate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{animate ? 'Pause' : 'Animate'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2DACB] bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-[#FAF7F0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{showLabels ? 'Labels On' : 'Labels Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCameraPreset('iso');
                  setExplodeFactor(0);
                  setResetSignal((s) => s + 1);
                }}
                aria-label="Reset camera"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2DACB] bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-[#FAF7F0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2DACB] bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-[#FAF7F0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className={cn('relative w-full', isFullscreen ? 'flex-1' : 'h-[430px]')}>
            <WebGLErrorBoundary
              fallback={
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-slate-600 dark:text-slate-300">
                  <AlertCircle className="mb-2 h-6 w-6 text-amber-500" />
                  <p>WebGL 3D rendering is unavailable in this browser context.</p>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-xs font-semibold text-teal-700 dark:text-teal-300">
                    Loading 3D WebGL exhibit…
                  </div>
                }
              >
                <ThreeDViewport
                  model={activeModel}
                  mode={mode}
                  showLabels={showLabels}
                  selectedNodeId={selectedNode?.id ?? null}
                  onSelectNode={setSelectedNode}
                  resetSignal={resetSignal}
                  explodeFactor={explodeFactor}
                  animate={animate}
                  cameraPreset={cameraPreset}
                  isDarkStage={theme === 'dark'}
                />
              </Suspense>
            </WebGLErrorBoundary>
          </div>

          {/* Exploded View & Camera Angle Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DFD7C8] bg-white/90 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex flex-wrap items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <label htmlFor="sv-explode-slider" className="font-semibold text-slate-700 dark:text-slate-200">
                Exploded View:
              </label>
              <input
                id="sv-explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(Number(e.target.value))}
                className="w-28"
              />
              <span className="font-mono text-[11px] text-slate-500">{Math.round(explodeFactor * 100)}%</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Angle:</span>
              {(['iso', 'front', 'top', 'side'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCameraPreset(preset)}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize',
                    cameraPreset === preset
                      ? 'bg-teal-600 text-white'
                      : 'bg-[#F3EFE6] text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Model Info & Component Inspector */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#E6DFD1] bg-white p-5 shadow-sm dark:border-teal-500/20 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between gap-2">
              <Badge
                variant={
                  activeModel.subject === 'biology'
                    ? 'emerald'
                    : activeModel.subject === 'chemistry'
                      ? 'cyan'
                      : 'amber'
                }
                className="capitalize"
              >
                {activeModel.subject}
              </Badge>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{activeModel.category}</span>
            </div>

            <h2 className="sv-font-display mt-3 flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <Box className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <span>{activeModel.name}</span>
            </h2>
            <p className="mt-1 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              {activeModel.formulaOrSubtitle}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeModel.description}
            </p>
          </div>

          {/* Selected Atom / Organelle Inspector */}
          <div className="rounded-2xl border border-[#E6DFD1] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Component Inspector
            </h3>
            {selectedNode ? (
              <div className="mt-2.5 space-y-1.5">
                <p className="text-base font-bold text-amber-700 dark:text-amber-300">{selectedNode.label}</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedNode.description}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Click any 3D structure inside the exhibit (or select below) to inspect its scientific role.
              </p>
            )}

            <div className="mt-3 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pt-2">
              {activeModel.nodes.slice(0, 14).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNode(n)}
                  className={cn(
                    'rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold',
                    selectedNode?.id === n.id
                      ? 'border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                      : 'border-[#E2DACB] bg-[#FAF7F0] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                  )}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-xs leading-relaxed text-orange-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Simplified Model Scope:</strong> {activeModel.limitationNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
