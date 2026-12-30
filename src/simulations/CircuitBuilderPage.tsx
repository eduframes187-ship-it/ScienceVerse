import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  FREE_LAB_EXPERIMENTS,
  solveFreePlacementCircuit,
  type CircuitWire,
  type FreeComponentType,
  type PlacedCircuitComponent,
  type TerminalPoint,
} from './circuits/freeCircuitSolver';
import { FreeSchematicCanvas } from './circuits/FreeSchematicCanvas';
import {
  TOOLBOX_ITEMS,
  type LearningMode,
  type RecordedRow,
  type ViewMode,
} from './circuits/circuitBuilderTypes';
import { CircuitBuilderHeader } from './circuits/CircuitBuilderHeader';
import { CircuitToolboxSidebar } from './circuits/CircuitToolboxSidebar';
import { CircuitWorkspaceControls } from './circuits/CircuitWorkspaceControls';
import { CircuitResultsPanel } from './circuits/CircuitResultsPanel';
import { cn } from '../utils/cn';

const FreeBench3DScene = lazy(() =>
  import('./circuits/FreeBench3DScene').then((m) => ({ default: m.FreeBench3DScene })),
);

export function CircuitBuilderPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [learningMode, setLearningMode] = useState<LearningMode>('guided');
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activePresetId, setActivePresetId] = useState(FREE_LAB_EXPERIMENTS[0].id);
  const [analysisChartsOpen, setAnalysisChartsOpen] = useState(false);

  const initialPreset = FREE_LAB_EXPERIMENTS[0];
  const [components, setComponents] = useState<PlacedCircuitComponent[]>(() =>
    initialPreset.components.map((c) => ({ ...c })),
  );
  const [wires, setWires] = useState<CircuitWire[]>(() =>
    initialPreset.wires.map((w) => ({ ...w })),
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    initialPreset.components[0]?.id ?? null,
  );
  const [pendingTerminal, setPendingTerminal] = useState<TerminalPoint | null>(null);
  const [wireToolActive, setWireToolActive] = useState(false);
  const [electronFlow, setElectronFlow] = useState(false);
  const [showVoltages, setShowVoltages] = useState(true);
  const [lowDetail, setLowDetail] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(1.2);
  const [simRunning, setSimRunning] = useState(true);
  const [resultsLog, setResultsLog] = useState<RecordedRow[]>(() => {
    try {
      const saved = localStorage.getItem('scienceverse.circuitLog.v1');
      return saved ? (JSON.parse(saved) as RecordedRow[]) : [];
    } catch {
      return [];
    }
  });
  const [hasSavedWorkspace, setHasSavedWorkspace] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem('scienceverse.savedCircuit.v1'));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scienceverse.circuitLog.v1', JSON.stringify(resultsLog));
    } catch {
      // Ignore storage quota errors
    }
  }, [resultsLog]);

  const saveWorkspaceLocally = () => {
    try {
      localStorage.setItem(
        'scienceverse.savedCircuit.v1',
        JSON.stringify({ components, wires }),
      );
      setHasSavedWorkspace(true);
    } catch {
      // Ignore quota errors
    }
  };

  const loadWorkspaceLocally = () => {
    try {
      const raw = localStorage.getItem('scienceverse.savedCircuit.v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        components: PlacedCircuitComponent[];
        wires: CircuitWire[];
      };
      if (Array.isArray(parsed.components) && Array.isArray(parsed.wires)) {
        setComponents(parsed.components);
        setWires(parsed.wires);
        setSelectedId(parsed.components[0]?.id ?? null);
        setLearningMode('free');
      }
    } catch {
      // Ignore malformed JSON
    }
  };

  const hasCapacitor = useMemo(
    () => components.some((c) => c.type === 'capacitor'),
    [components],
  );

  useEffect(() => {
    if (!simRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((t) => (t > 20 ? 20 : +(t + 0.1).toFixed(2)));
    }, 100);
    return () => window.clearInterval(id);
  }, [simRunning]);

  const result = useMemo(
    () =>
      solveFreePlacementCircuit({
        components,
        wires,
        elapsedSeconds,
        durationForEnergySec: 10,
      }),
    [components, wires, elapsedSeconds],
  );

  const selectedComp = useMemo(
    () => components.find((c) => c.id === selectedId) ?? null,
    [components, selectedId],
  );

  const activePreset = useMemo(
    () => FREE_LAB_EXPERIMENTS.find((p) => p.id === activePresetId) ?? FREE_LAB_EXPERIMENTS[0],
    [activePresetId],
  );

  const loadPreset = (presetId: string, nextMode?: LearningMode) => {
    const preset = FREE_LAB_EXPERIMENTS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    if (nextMode) setLearningMode(nextMode);
    setComponents(preset.components.map((c) => ({ ...c })));
    setWires(preset.wires.map((w) => ({ ...w })));
    setSelectedId(preset.components[0]?.id ?? null);
    setPendingTerminal(null);
    setElapsedSeconds(0.2);
    setSimRunning(true);
  };

  const clearWorkspace = () => {
    setComponents([]);
    setWires([]);
    setSelectedId(null);
    setPendingTerminal(null);
    setLearningMode('free');
  };

  const handleSelectLearningMode = (mode: LearningMode) => {
    setLearningMode(mode);
    if (mode === 'challenge') {
      loadPreset('challenge-led-fuse', 'challenge');
      setAnalysisChartsOpen(false);
    } else if (mode === 'analysis') {
      setAnalysisChartsOpen(true);
    } else {
      setAnalysisChartsOpen(false);
    }
  };

  const addComponent = (type: FreeComponentType, x?: number, y?: number) => {
    const template = TOOLBOX_ITEMS.find((t) => t.type === type);
    const id = `${type}-${Date.now().toString(36).slice(-4)}`;
    const count = components.filter((c) => c.type === type).length + 1;
    const nextComp: PlacedCircuitComponent = {
      id,
      type,
      label: `${template?.label.split(' ')[0] ?? type} ${count}`,
      x: x ?? 200 + ((components.length * 48) % 480),
      y: y ?? 140 + (Math.floor((components.length * 48) / 480) * 80) % 240,
      rotationDeg: 0,
      voltageV: template?.defaultProps.voltageV ?? 0,
      resistanceOhm: template?.defaultProps.resistanceOhm ?? 100,
      wiperFraction: template?.defaultProps.wiperFraction,
      capacitanceUf: template?.defaultProps.capacitanceUf,
      closed: template?.defaultProps.closed,
      fuseRatingA: template?.defaultProps.fuseRatingA,
      multimeterMode: template?.defaultProps.multimeterMode,
    };
    setComponents((prev) => [...prev, nextComp]);
    setSelectedId(id);
  };

  const moveComponent = (id: string, x: number, y: number) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, x, y } : c)));
  };

  const updateSelected = (patch: Partial<PlacedCircuitComponent>) => {
    if (!selectedId) return;
    setComponents((prev) => prev.map((c) => (c.id === selectedId ? { ...c, ...patch } : c)));
  };

  const rotateSelected = () => {
    if (!selectedComp) return;
    const nextRot = (((selectedComp.rotationDeg + 90) % 360) as 0 | 90 | 180 | 270);
    updateSelected({ rotationDeg: nextRot });
  };

  const duplicateSelected = () => {
    if (!selectedComp) return;
    const id = `${selectedComp.type}-${Date.now().toString(36).slice(-4)}`;
    const copy: PlacedCircuitComponent = {
      ...selectedComp,
      id,
      label: `${selectedComp.label}*`,
      x: Math.min(820, selectedComp.x + 48),
      y: Math.min(400, selectedComp.y + 48),
    };
    setComponents((prev) => [...prev, copy]);
    setSelectedId(id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setComponents((prev) => prev.filter((c) => c.id !== selectedId));
    setWires((prev) => prev.filter((w) => w.fromCompId !== selectedId && w.toCompId !== selectedId));
    setSelectedId(null);
    setPendingTerminal(null);
  };

  const toggleSwitch = (id: string) => {
    setComponents((prev) =>
      prev.map((c) => (c.id === id && c.type === 'switch' ? { ...c, closed: !c.closed } : c)),
    );
  };

  const handleClickTerminal = (term: TerminalPoint) => {
    if (!pendingTerminal) {
      setPendingTerminal(term);
      return;
    }
    if (pendingTerminal.compId === term.compId && pendingTerminal.termIndex === term.termIndex) {
      setPendingTerminal(null);
      return;
    }
    if (pendingTerminal.compId === term.compId) {
      setPendingTerminal(term);
      return;
    }
    const duplicate = wires.some(
      (w) =>
        (w.fromCompId === pendingTerminal.compId &&
          w.fromTerm === pendingTerminal.termIndex &&
          w.toCompId === term.compId &&
          w.toTerm === term.termIndex) ||
        (w.toCompId === pendingTerminal.compId &&
          w.toTerm === pendingTerminal.termIndex &&
          w.fromCompId === term.compId &&
          w.fromTerm === term.termIndex),
    );
    if (!duplicate) {
      const wireId = `w-${Date.now().toString(36).slice(-5)}-${wires.length}`;
      setWires((prev) => [
        ...prev,
        {
          id: wireId,
          fromCompId: pendingTerminal.compId,
          fromTerm: pendingTerminal.termIndex,
          toCompId: term.compId,
          toTerm: term.termIndex,
        },
      ]);
    }
    setPendingTerminal(null);
  };

  const deleteWire = (wireId: string) => {
    setWires((prev) => prev.filter((w) => w.id !== wireId));
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const recordSnapshot = () => {
    setResultsLog((prev) => [
      {
        id: `${Date.now()}`,
        label:
          learningMode === 'free'
            ? `Custom (${components.length} parts)`
            : activePreset.title,
        status: result.status,
        sourceCurrentA: result.totalSourceCurrentA,
        powerW: result.totalSourcePowerW,
        reqOhm:
          result.equivalentResistanceOhm !== null
            ? `${result.equivalentResistanceOhm.toFixed(1)} Ω`
            : 'N/A',
      },
      ...prev.slice(0, 9),
    ]);
  };

  const challengePassed = useMemo(() => {
    if (learningMode !== 'challenge') return null;
    const target = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'challenge-led-fuse');
    return target?.checkPass ? target.checkPass(result, components) : null;
  }, [learningMode, result, components]);

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--sv-bg)] pb-16 text-[var(--sv-ink)]">
      <CircuitBuilderHeader
        status={result.status}
        viewMode={viewMode}
        learningMode={learningMode}
        activePresetId={activePresetId}
        isFullscreen={isFullscreen}
        onSetViewMode={setViewMode}
        onToggleFullscreen={toggleFullscreen}
        onSelectLearningMode={handleSelectLearningMode}
        onLoadPreset={loadPreset}
        onClearWorkspace={clearWorkspace}
      />

      <div className="mx-auto mt-6 grid max-w-[1440px] gap-6 px-4 text-[#242A30] sm:px-6 lg:grid-cols-12 lg:px-8">
        <CircuitToolboxSidebar
          wireToolActive={wireToolActive}
          selectedComp={selectedComp}
          result={result}
          onToggleWireTool={() => {
            setWireToolActive((v) => !v);
            setPendingTerminal(null);
          }}
          onAddComponent={(type) => addComponent(type)}
          onUpdateSelected={updateSelected}
          onRotateSelected={rotateSelected}
          onDuplicateSelected={duplicateSelected}
          onDeleteSelected={deleteSelected}
          onToggleSwitch={toggleSwitch}
          onSwitchCapacitorMode={(currentlyDischarging, initialVoltage) => {
            setElapsedSeconds(0.05);
            setSimRunning(true);
            updateSelected({
              discharging: !currentlyDischarging,
              initialCapVoltageV: initialVoltage ?? 9,
            });
          }}
        />

        <main className="min-w-0 space-y-5 lg:col-span-9">
          {(learningMode === 'guided' || learningMode === 'challenge') && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] px-4 py-3 text-xs text-[#242A30]">
              <div>
                <div className="font-bold text-[#242A30]">{activePreset.title}</div>
                <div className="text-[#5B646B]">{activePreset.goalSummary}</div>
              </div>
              {learningMode === 'challenge' && (
                <div
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold',
                    challengePassed
                      ? 'bg-[#303C36] text-[#E8E4DA]'
                      : 'bg-[#E5D7CE] text-[#6E3E26]',
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {challengePassed ? 'Challenge Passed!' : 'Adjust circuit to meet objective'}
                </div>
              )}
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="rounded-2xl border border-[#B97C72] bg-[#F2E4E1] px-4 py-3 text-xs text-[#612E28]">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4 text-[#9B4D42]" /> Circuit Diagnostic Alerts
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <CircuitWorkspaceControls
            electronFlow={electronFlow}
            showVoltages={showVoltages}
            simRunning={simRunning}
            hasCapacitor={hasCapacitor}
            elapsedSeconds={elapsedSeconds}
            explanationLevel={explanationLevel}
            hasSavedWorkspace={hasSavedWorkspace}
            lowDetail={lowDetail}
            onToggleElectronFlow={() => setElectronFlow((v) => !v)}
            onToggleShowVoltages={() => setShowVoltages((v) => !v)}
            onToggleSimRunning={() => setSimRunning((v) => !v)}
            onReplay={() => {
              setElapsedSeconds(0);
              setSimRunning(true);
            }}
            onSetExplanationLevel={setExplanationLevel}
            onSaveWorkspace={saveWorkspaceLocally}
            onLoadWorkspace={loadWorkspaceLocally}
            onToggleLowDetail={() => setLowDetail((v) => !v)}
            onRecordSnapshot={recordSnapshot}
          />

          {/* Synchronized Workspace Canvas + 3D Breadboard */}
          <div className={cn('grid gap-4', viewMode === 'split' ? 'xl:grid-cols-2' : 'grid-cols-1')}>
            {(viewMode === 'schematic' || viewMode === 'split') && (
              <FreeSchematicCanvas
                components={components}
                wires={wires}
                result={result}
                selectedId={selectedId}
                pendingTerminal={pendingTerminal}
                wireToolActive={wireToolActive}
                electronFlow={electronFlow}
                paused={!simRunning}
                showVoltages={showVoltages}
                onSelectComponent={setSelectedId}
                onMoveComponent={moveComponent}
                onClickTerminal={handleClickTerminal}
                onDeleteWire={deleteWire}
                onToggleSwitch={toggleSwitch}
                onDropNewType={(t, x, y) => addComponent(t, x, y)}
              />
            )}

            {(viewMode === '3d' || viewMode === 'split') && (
              <Suspense
                fallback={
                  <div className="flex h-[460px] items-center justify-center rounded-2xl border border-[#343D43] bg-[#242A30] text-sm text-[#C8C3B8]">
                    Loading 3D Electronics Workbench...
                  </div>
                }
              >
                <FreeBench3DScene
                  components={components}
                  wires={wires}
                  result={result}
                  selectedId={selectedId}
                  electronFlow={electronFlow}
                  paused={!simRunning}
                  showLabels={showVoltages}
                  lowDetail={lowDetail}
                  onSelectComponent={setSelectedId}
                  onToggleSwitch={toggleSwitch}
                />
              </Suspense>
            )}
          </div>

          <CircuitResultsPanel
            result={result}
            components={components}
            selectedId={selectedId}
            explanationLevel={explanationLevel}
            hasCapacitor={hasCapacitor}
            analysisChartsOpen={analysisChartsOpen}
            resultsLog={resultsLog}
            onSelectComponent={setSelectedId}
            onToggleAnalysisCharts={() => setAnalysisChartsOpen((v) => !v)}
            onClearLog={() => setResultsLog([])}
          />
        </main>
      </div>
    </div>
  );
}
