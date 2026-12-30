import { Link } from 'react-router-dom';
import { ArrowLeft, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { FREE_LAB_EXPERIMENTS, type FreeCircuitSolveResult } from './freeCircuitSolver';
import type { LearningMode, ViewMode } from './circuitBuilderTypes';
import { Badge } from '../../components/Badge';
import { cn } from '../../utils/cn';

interface CircuitBuilderHeaderProps {
  status: FreeCircuitSolveResult['status'];
  viewMode: ViewMode;
  learningMode: LearningMode;
  activePresetId: string;
  isFullscreen: boolean;
  onSetViewMode: (mode: ViewMode) => void;
  onToggleFullscreen: () => void;
  onSelectLearningMode: (mode: LearningMode) => void;
  onLoadPreset: (presetId: string, nextMode?: LearningMode) => void;
  onClearWorkspace: () => void;
}

export function CircuitBuilderHeader({
  status,
  viewMode,
  learningMode,
  activePresetId,
  isFullscreen,
  onSetViewMode,
  onToggleFullscreen,
  onSelectLearningMode,
  onLoadPreset,
  onClearWorkspace,
}: CircuitBuilderHeaderProps) {
  const statusVariant =
    status === 'solved'
      ? 'emerald'
      : status === 'short-circuit' || status === 'fuse-blown'
        ? 'orange'
        : 'amber';

  return (
    <section className="sv-lab-header-transition relative overflow-hidden px-4 pb-20 pt-7 text-[#E8E4DA] sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/physics"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#718C9B] hover:text-[#E8E4DA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Physics Learning Centre
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-2xl font-bold tracking-tight text-[#E8E4DA] sm:text-3xl">
                Free-Placement DC Circuit Builder
              </h1>
              <Badge variant="cyan">MNA KCL/KVL Solver</Badge>
              <Badge variant={statusVariant}>{status.toUpperCase()}</Badge>
            </div>
            <p className="mt-1.5 max-w-3xl text-sm text-[#C8C3B8]">
              Drag or place any component anywhere on the canvas, snap custom conductor wires between terminals, and inspect synchronized 2D schematic &amp; 3D breadboard physics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSetViewMode('schematic')}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                viewMode === 'schematic'
                  ? 'border-[#B58261] bg-[#B58261] text-[#1D2328]'
                  : 'border-[#4A555D] bg-[#2F373E] text-[#E8E4DA] hover:bg-[#343D43]',
              )}
            >
              Schematic View
            </button>
            <button
              type="button"
              onClick={() => onSetViewMode('3d')}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                viewMode === '3d'
                  ? 'border-[#B58261] bg-[#B58261] text-[#1D2328]'
                  : 'border-[#4A555D] bg-[#2F373E] text-[#E8E4DA] hover:bg-[#343D43]',
              )}
            >
              Physical 3D View
            </button>
            <button
              type="button"
              onClick={() => onSetViewMode('split')}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                viewMode === 'split'
                  ? 'border-[#B58261] bg-[#B58261] text-[#1D2328]'
                  : 'border-[#4A555D] bg-[#2F373E] text-[#E8E4DA] hover:bg-[#343D43]',
              )}
            >
              Synchronized Split
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A555D] bg-[#2F373E] px-3 py-1.5 text-xs font-medium text-[#E8E4DA] hover:bg-[#343D43]"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {isFullscreen ? 'Exit Full' : 'Fullscreen'}
            </button>
          </div>
        </div>

        {/* Learning Modes & Preset Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#343D43] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'free', label: 'Free Build Mode' },
                { id: 'guided', label: 'Guided Experiments' },
                { id: 'challenge', label: 'Challenge Mode' },
                { id: 'analysis', label: 'Circuit Analysis Mode' },
              ] as { id: LearningMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectLearningMode(m.id)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  learningMode === m.id
                    ? 'bg-[#718C9B] text-[#181E23]'
                    : 'bg-[#2F373E] text-[#C8C3B8] hover:bg-[#3A434B]',
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FREE_LAB_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() =>
                  onLoadPreset(exp.id, exp.mode === 'challenge' ? 'challenge' : 'guided')
                }
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                  activePresetId === exp.id && learningMode !== 'free'
                    ? 'border-[#78977D] bg-[#303C36] text-[#E8E4DA]'
                    : 'border-[#434E56] bg-[#2B3339] text-[#C8C3B8] hover:border-[#718C9B]',
                )}
              >
                {exp.title}
              </button>
            ))}
            <button
              type="button"
              onClick={onClearWorkspace}
              className="inline-flex items-center gap-1 rounded-lg border border-[#B97C72]/60 bg-[#2F2526] px-2.5 py-1 text-xs font-medium text-[#E8C5BF] hover:bg-[#402E30]"
            >
              <Trash2 className="h-3 w-3" /> Blank Canvas
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
