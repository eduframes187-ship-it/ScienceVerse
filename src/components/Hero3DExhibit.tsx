import { Component, lazy, Suspense, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { SCIENCE_3D_MODELS } from '../visualisations/models3d';
import type { SceneNode } from '../visualisations/models3d';
import { useTheme } from '../hooks/useTheme';
import { cn } from '../utils/cn';

const ThreeDViewport = lazy(() => import('../visualisations/ThreeDViewport'));
const Wave3DInterference = lazy(() =>
  import('../simulations/Wave3DInterference').then((m) => ({ default: m.Wave3DInterference })),
);

const HERO_EXHIBITS = [
  { id: 'bio-dna-3d', label: 'DNA Helix' },
  { id: 'mol-glucose', label: 'Glucose C₆H₁₂O₆' },
  { id: 'wave-3d', label: '3D Wave Field' },
  { id: 'bio-cell-3d', label: 'Animal Cell' },
] as const;

class CanvasGuard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export function Hero3DExhibit() {
  const { theme } = useTheme();
  const [activeId, setActiveId] = useState<string>('mol-glucose');
  const [selectedNode, setSelectedNode] = useState<SceneNode | null>(null);
  const [showLabels, setShowLabels] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);

  const activeModel = useMemo(
    () =>
      SCIENCE_3D_MODELS.find((m) => m.id === activeId) ??
      SCIENCE_3D_MODELS.find((m) => m.id === 'bio-dna-3d') ??
      SCIENCE_3D_MODELS[0],
    [activeId],
  );

  const fallbackView = (
    <div className="flex h-[310px] flex-col items-center justify-center rounded-2xl border border-[#444F57] bg-[#242A30] p-6 text-center text-[#EAE6DC]">
      <Box className="h-8 w-8 text-[#78977D]" />
      <p className="mt-2 text-sm font-bold">Interactive 3D Exhibit</p>
      <p className="mt-1 max-w-xs text-xs text-[#B8B2A6]">
        Launch Explore Mode to inspect 19 interactive Bio, Chem, and Physics models.
      </p>
    </div>
  );

  const isWaveMode = activeId === 'wave-3d';

  return (
    <div className="rounded-3xl border border-[#465159] bg-[#343D43] p-4 text-[#EAE6DC] shadow-lg">
      {/* Top Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#D5E3D7]">
          <Sparkles className="h-3.5 w-3.5 text-[#78977D]" />
          <span>Interactive 3D Stage</span>
        </div>
        <Link
          to={isWaveMode ? '/simulations/physics' : '/explorer-3d'}
          className="inline-flex items-center gap-1 rounded-full border border-[#525F68] bg-[#242A30] px-3 py-1 text-[11px] font-semibold text-[#EAE6DC] hover:border-[#78977D]"
        >
          <span>{isWaveMode ? 'Physics Sims' : '3D Explorer (19)'}</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Exhibit Pill Switcher */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {HERO_EXHIBITS.map((ex) => {
          const isActive = ex.id === activeId;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setActiveId(ex.id);
                setSelectedNode(null);
                setExplodeFactor(0);
              }}
              className={cn(
                'rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors',
                isActive
                  ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#4B565E] bg-[#242A30] text-[#C8C3B8] hover:text-[#EAE6DC]',
              )}
            >
              {ex.label}
            </button>
          );
        })}
      </div>

      {/* 3D Viewport */}
      {isWaveMode ? (
        <CanvasGuard fallback={fallbackView}>
          <Suspense fallback={fallbackView}>
            <Wave3DInterference compact showGuide={false} />
          </Suspense>
        </CanvasGuard>
      ) : (
        <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-[#465159] sm:h-[320px]">
          <CanvasGuard fallback={fallbackView}>
            <Suspense fallback={fallbackView}>
              <ThreeDViewport
                model={activeModel}
                mode="ball-and-stick"
                showLabels={showLabels}
                selectedNodeId={selectedNode?.id ?? null}
                onSelectNode={(n) => setSelectedNode(n)}
                resetSignal={resetSignal}
                explodeFactor={explodeFactor}
                animate={true}
                cameraPreset="iso"
                isDarkStage={theme === 'dark'}
              />
            </Suspense>
          </CanvasGuard>

          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="max-w-[85%] truncate rounded-full border border-[#4D5860] bg-[#242A30]/90 px-3.5 py-1.5 text-[11px] font-medium text-[#EAE6DC] backdrop-blur-sm">
              {selectedNode ? (
                <>
                  <strong className="text-[#D1A284]">{selectedNode.label}:</strong> {selectedNode.description}
                </>
              ) : (
                <span>
                  <strong>{activeModel.name}</strong> · Drag to orbit · Click any structure
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Control Strip */}
      {!isWaveMode && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors',
                showLabels
                  ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#4B565E] bg-[#242A30] text-[#C8C3B8]',
              )}
            >
              {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showLabels ? 'Hide Labels' : 'Labels'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setResetSignal((s) => s + 1);
                setExplodeFactor(0);
                setSelectedNode(null);
              }}
              aria-label="Reset 3D exhibit camera"
              className="inline-flex items-center gap-1 rounded-full border border-[#4B565E] bg-[#242A30] px-3 py-1 text-[11px] font-semibold text-[#C8C3B8] hover:text-[#EAE6DC]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-[11px] font-semibold text-[#C8C3B8]">
            <span>Explode</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={explodeFactor}
              onChange={(e) => setExplodeFactor(Number(e.target.value))}
              aria-label="Explode 3D exhibit structure"
              className="h-1.5 w-20 cursor-pointer accent-[#B58261]"
            />
          </label>
        </div>
      )}
    </div>
  );
}
