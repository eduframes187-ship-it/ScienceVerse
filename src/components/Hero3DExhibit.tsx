import { Component, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import type { SceneNode, Science3DModel } from '../visualisations/models3d';
import { useTheme } from '../hooks/useTheme';
import { cn } from '../utils/cn';

const ThreeDViewport = lazy(() => import('../visualisations/ThreeDViewport'));
const Wave3DInterference = lazy(() =>
  import('../simulations/Wave3DInterference').then((m) => ({ default: m.Wave3DInterference })),
);

const HERO_EXHIBITS = [
  { id: 'bio-dna-3d', label: 'DNA Helix', subtitle: 'B-DNA Double Helix · Sugar-phosphate backbone & base pairs' },
  { id: 'mol-glucose', label: 'Glucose C₆H₁₂O₆', subtitle: 'α-D-Glucose Ring (C₆H₁₂O₆ Simplified) · Hexose ring atoms' },
  { id: 'wave-3d', label: '3D Wave Field', subtitle: 'Two-Source 3D Wave Interference · Phase & nodal patterns' },
  { id: 'bio-cell-3d', label: 'Animal Cell', subtitle: 'Eukaryotic Animal Cell · Nucleus, mitochondria & ER' },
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
  const [live3DActive, setLive3DActive] = useState(false);
  const [models, setModels] = useState<Science3DModel[] | null>(null);
  const [modelLoadError, setModelLoadError] = useState(false);
  const [selectedNode, setSelectedNode] = useState<SceneNode | null>(null);
  const [showLabels, setShowLabels] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    if (!live3DActive || models) return;
    let cancelled = false;
    import('../visualisations/models3d')
      .then((mod) => {
        if (!cancelled) setModels(mod.SCIENCE_3D_MODELS);
      })
      .catch(() => {
        if (!cancelled) setModelLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [live3DActive, models]);

  const activeMeta = useMemo(
    () => HERO_EXHIBITS.find((e) => e.id === activeId) ?? HERO_EXHIBITS[1],
    [activeId],
  );

  const activeModel = useMemo(
    () =>
      models?.find((m) => m.id === activeId) ??
      models?.find((m) => m.id === 'bio-dna-3d') ??
      models?.[0] ??
      null,
    [models, activeId],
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
                setLive3DActive(true);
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

      {/* 3D Viewport — defers heavy Three.js/R3F chunk loading until user activates the 3D stage */}
      {!live3DActive ? (
        <button
          type="button"
          onClick={() => setLive3DActive(true)}
          aria-label={`Launch interactive 3D exhibit for ${activeMeta.label}`}
          className="group relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#465159] bg-gradient-to-b from-[#242A30] to-[#1D2328] p-5 text-center transition-colors hover:border-[#78977D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78977D] sm:h-[320px]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 220 120"
            className="mb-3 h-28 w-48 opacity-85 transition-transform duration-300 group-hover:scale-105"
          >
            <polygon
              points="110,16 146,36 146,76 110,96 74,76 74,36"
              fill="none"
              stroke="#78977D"
              strokeWidth="2.4"
            />
            <line x1="110" y1="16" x2="110" y2="4" stroke="#718C9B" strokeWidth="2" />
            <line x1="146" y1="36" x2="168" y2="24" stroke="#B58261" strokeWidth="2" />
            <line x1="74" y1="76" x2="52" y2="88" stroke="#82799B" strokeWidth="2" />
            <circle cx="110" cy="16" r="5" fill="#9BB59F" />
            <circle cx="146" cy="36" r="5" fill="#718C9B" />
            <circle cx="146" cy="76" r="5" fill="#9BB59F" />
            <circle cx="110" cy="96" r="5" fill="#D1A284" />
            <circle cx="74" cy="76" r="5" fill="#718C9B" />
            <circle cx="74" cy="36" r="5" fill="#9BB59F" />
            <circle cx="168" cy="24" r="4" fill="#D1A284" />
            <circle cx="52" cy="88" r="4" fill="#B9B0CF" />
          </svg>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#78977D]/70 bg-[#303C36] px-4 py-1.5 text-xs font-bold text-[#EAE6DC] shadow">
            <Box className="h-3.5 w-3.5 text-[#9BB59F]" />
            <span>Load Interactive 3D Stage</span>
          </span>
          <p className="mt-2.5 max-w-xs text-[11px] text-[#B8B2A6]">
            {activeMeta.subtitle}
          </p>
        </button>
      ) : isWaveMode ? (
        <CanvasGuard fallback={fallbackView}>
          <Suspense fallback={fallbackView}>
            <Wave3DInterference compact showGuide={false} />
          </Suspense>
        </CanvasGuard>
      ) : modelLoadError ? (
        fallbackView
      ) : !activeModel ? (
        fallbackView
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
        <div className="mt-3 flex flex-wrap items-center justify-start gap-3 sm:gap-4 lg:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLive3DActive(true);
                setShowLabels((v) => !v);
              }}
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
                setLive3DActive(true);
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
              onChange={(e) => {
                setLive3DActive(true);
                setExplodeFactor(Number(e.target.value));
              }}
              aria-label="Explode 3D exhibit structure"
              className="h-1.5 w-20 cursor-pointer accent-[#B58261]"
            />
          </label>
        </div>
      )}
    </div>
  );
}
