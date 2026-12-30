import { ClipboardCheck, Eye, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CircuitWorkspaceControlsProps {
  electronFlow: boolean;
  showVoltages: boolean;
  simRunning: boolean;
  hasCapacitor: boolean;
  elapsedSeconds: number;
  explanationLevel: 'beginner' | 'advanced';
  hasSavedWorkspace: boolean;
  lowDetail: boolean;
  onToggleElectronFlow: () => void;
  onToggleShowVoltages: () => void;
  onToggleSimRunning: () => void;
  onReplay: () => void;
  onSetExplanationLevel: (level: 'beginner' | 'advanced') => void;
  onSaveWorkspace: () => void;
  onLoadWorkspace: () => void;
  onToggleLowDetail: () => void;
  onRecordSnapshot: () => void;
}

export function CircuitWorkspaceControls({
  electronFlow,
  showVoltages,
  simRunning,
  hasCapacitor,
  elapsedSeconds,
  explanationLevel,
  hasSavedWorkspace,
  lowDetail,
  onToggleElectronFlow,
  onToggleShowVoltages,
  onToggleSimRunning,
  onReplay,
  onSetExplanationLevel,
  onSaveWorkspace,
  onLoadWorkspace,
  onToggleLowDetail,
  onRecordSnapshot,
}: CircuitWorkspaceControlsProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] px-4 py-2.5 text-xs text-[#242A30]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleElectronFlow}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold',
              electronFlow
                ? 'border-[#718C9B] bg-[#242A30] text-[#E8E4DA]'
                : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30]',
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            {electronFlow ? 'Flow: Electron (− → +)' : 'Flow: Conventional (+ → −)'}
          </button>

          <button
            type="button"
            onClick={onToggleShowVoltages}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-semibold text-[#242A30]"
          >
            <Eye className="h-3.5 w-3.5" />
            {showVoltages ? 'Node Potentials ON' : 'Node Potentials OFF'}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSimRunning}
              className="inline-flex items-center gap-1 rounded-lg bg-[#242A30] px-2.5 py-1 font-semibold text-[#E8E4DA]"
            >
              {simRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {simRunning ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-1 font-semibold text-[#242A30]"
              title="Replay transient & carrier simulation"
            >
              <RotateCcw className="h-3 w-3" /> Replay{hasCapacitor ? ` t=${elapsedSeconds.toFixed(1)}s` : ''}
            </button>
            <div className="inline-flex rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onSetExplanationLevel('beginner')}
                className={cn(
                  'rounded px-2 py-0.5',
                  explanationLevel === 'beginner' ? 'bg-[#242A30] text-[#E8E4DA]' : 'text-[#4B535A]',
                )}
              >
                Beginner
              </button>
              <button
                type="button"
                onClick={() => onSetExplanationLevel('advanced')}
                className={cn(
                  'rounded px-2 py-0.5',
                  explanationLevel === 'advanced' ? 'bg-[#718C9B] text-white' : 'text-[#4B535A]',
                )}
              >
                Advanced
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveWorkspace}
            className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30] hover:bg-[#DFDCD2]"
          >
            Save Circuit
          </button>
          {hasSavedWorkspace && (
            <button
              type="button"
              onClick={onLoadWorkspace}
              className="rounded-lg border border-[#78977D] bg-[#DFE7DF] px-2.5 py-1 font-semibold text-[#2A3B2D]"
            >
              Load Saved
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLowDetail}
            className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30]"
          >
            {lowDetail ? 'Standard 3D' : '3D Detail: High'}
          </button>
          <button
            type="button"
            onClick={onRecordSnapshot}
            className="inline-flex items-center gap-1 rounded-lg bg-[#303C36] px-3 py-1 font-semibold text-[#E8E4DA] hover:bg-[#3B4A43]"
          >
            <ClipboardCheck className="h-3.5 w-3.5" /> Record Data
          </button>
        </div>
      </div>

      {electronFlow && (
        <div className="rounded-2xl border border-[#718C9B]/45 bg-[#242A30] px-4 py-2.5 text-xs text-[#E8E4DA]">
          <strong className="text-[#7BA3B5]">Electron Flow Layer (− → +):</strong> Physical free electrons move away from the negative battery terminal and enter the positive terminal—opposite the historical Conventional Current (+ → −) arrows used in circuit equations.
        </div>
      )}
    </>
  );
}
