import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Cpu,
  Eye,
  Gauge,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Sliders,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FREE_LAB_EXPERIMENTS,
  solveFreePlacementCircuit,
  type CircuitWire,
  type FreeComponentType,
  type PlacedCircuitComponent,
  type TerminalPoint,
} from './circuits/freeCircuitSolver';
import { FreeSchematicCanvas } from './circuits/FreeSchematicCanvas';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const FreeBench3DScene = lazy(() =>
  import('./circuits/FreeBench3DScene').then((m) => ({ default: m.FreeBench3DScene })),
);

type LearningMode = 'free' | 'guided' | 'challenge' | 'analysis';
type ViewMode = 'schematic' | '3d' | 'split';

interface ToolboxItem {
  type: FreeComponentType;
  label: string;
  shortDesc: string;
  category: 'Sources' | 'Loads & Passive' | 'Control & Safety' | 'Instruments' | 'Routing';
  defaultProps: Partial<PlacedCircuitComponent>;
}

const TOOLBOX_ITEMS: ToolboxItem[] = [
  {
    type: 'battery',
    label: 'DC Battery',
    shortDesc: '9 V cell',
    category: 'Sources',
    defaultProps: { voltageV: 9, resistanceOhm: 0.25 },
  },
  {
    type: 'dc-supply',
    label: 'Adjustable Supply',
    shortDesc: '0–24 V bench',
    category: 'Sources',
    defaultProps: { voltageV: 12, resistanceOhm: 0.1 },
  },
  {
    type: 'resistor',
    label: 'Resistor',
    shortDesc: '100 Ω standard',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 100 },
  },
  {
    type: 'potentiometer',
    label: 'Variable Resistor',
    shortDesc: 'Adjustable wiper',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 500, wiperFraction: 0.5 },
  },
  {
    type: 'led',
    label: 'LED',
    shortDesc: '2.0 V forward drop',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 25 },
  },
  {
    type: 'bulb',
    label: 'Lamp Bulb',
    shortDesc: 'Incandescent load',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 60 },
  },
  {
    type: 'capacitor',
    label: 'Capacitor',
    shortDesc: '1000 µF RC transient',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 0, capacitanceUf: 1000 },
  },
  {
    type: 'diode',
    label: 'Silicon Diode',
    shortDesc: '0.7 V one-way valve',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 2 },
  },
  {
    type: 'transistor',
    label: 'NPN Transistor',
    shortDesc: '3-pin B/C/E active switch',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 30 },
  },
  {
    type: 'switch',
    label: 'SPST Switch',
    shortDesc: 'Open / Close branch',
    category: 'Control & Safety',
    defaultProps: { closed: true, resistanceOhm: 0.02 },
  },
  {
    type: 'fuse',
    label: 'Protection Fuse',
    shortDesc: 'Melts above 1.5 A',
    category: 'Control & Safety',
    defaultProps: { fuseRatingA: 1.5, resistanceOhm: 0.05 },
  },
  {
    type: 'ammeter',
    label: 'Ammeter (Series)',
    shortDesc: 'Measures Current (A)',
    category: 'Instruments',
    defaultProps: { resistanceOhm: 0.05 },
  },
  {
    type: 'voltmeter',
    label: 'Voltmeter (Parallel)',
    shortDesc: 'Measures Voltage (V)',
    category: 'Instruments',
    defaultProps: { resistanceOhm: 1_000_000 },
  },
  {
    type: 'multimeter',
    label: 'Digital Multimeter',
    shortDesc: 'V / A / Ω probe',
    category: 'Instruments',
    defaultProps: { multimeterMode: 'V', resistanceOhm: 1_000_000 },
  },
  {
    type: 'junction',
    label: 'Branch Junction',
    shortDesc: 'Split / Merge nodes',
    category: 'Routing',
    defaultProps: { resistanceOhm: 0.005 },
  },
  {
    type: 'ground',
    label: 'Ground Reference',
    shortDesc: '0 V reference node',
    category: 'Routing',
    defaultProps: { resistanceOhm: 0 },
  },
];

interface RecordedRow {
  id: string;
  label: string;
  status: string;
  sourceCurrentA: number;
  powerW: number;
  reqOhm: string;
}

export function CircuitBuilderPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [learningMode, setLearningMode] = useState<LearningMode>('guided');
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [activePresetId, setActivePresetId] = useState(FREE_LAB_EXPERIMENTS[0].id);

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

  const chartData = useMemo(() => {
    const pts: { t: number; vC: number; pW: number }[] = [];
    const cap = components.find((c) => c.type === 'capacitor');
    const src = components.find((c) => c.type === 'battery' || c.type === 'dc-supply');
    const totalR = Math.max(
      10,
      components
        .filter((c) => c.type === 'resistor' || c.type === 'bulb' || c.type === 'potentiometer')
        .reduce((acc, c) => acc + c.resistanceOhm, 0) || 100,
    );
    const vSupply = src?.voltageV ?? cap?.initialCapVoltageV ?? 9;
    const cFarads = ((cap?.capacitanceUf ?? 1000) * 1e-6);
    const tau = Math.max(0.05, totalR * cFarads);

    for (let i = 0; i <= 10; i += 1) {
      const t = +(i * 0.25).toFixed(2);
      const vC = cap
        ? cap.discharging
          ? +(vSupply * Math.exp(-t / tau)).toFixed(2)
          : +(vSupply * (1 - Math.exp(-t / tau))).toFixed(2)
        : vSupply;
      const iT = cap ? (vSupply / totalR) * Math.exp(-t / tau) : result.totalSourceCurrentA;
      pts.push({ t, vC, pW: +(vSupply * iT).toFixed(2) });
    }
    return pts;
  }, [components, result.totalSourceCurrentA]);

  // Challenge auto-evaluation
  const challengePassed = useMemo(() => {
    if (learningMode !== 'challenge') return null;
    const target = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'challenge-led-fuse');
    return target?.checkPass ? target.checkPass(result, components) : null;
  }, [learningMode, result, components]);

  const statusVariant =
    result.status === 'solved'
      ? 'emerald'
      : result.status === 'short-circuit' || result.status === 'fuse-blown'
        ? 'orange'
        : 'amber';

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--sv-bg)] pb-16 text-[var(--sv-ink)]">
      {/* Dark Charcoal Instrumentation Header */}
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
                <Badge variant={statusVariant}>{result.status.toUpperCase()}</Badge>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm text-[#C8C3B8]">
                Drag or place any component anywhere on the canvas, snap custom conductor wires between terminals, and inspect synchronized 2D schematic &amp; 3D breadboard physics.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode('schematic')}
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
                onClick={() => setViewMode('3d')}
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
                onClick={() => setViewMode('split')}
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
                onClick={toggleFullscreen}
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
                  onClick={() => {
                    setLearningMode(m.id);
                    if (m.id === 'challenge') {
                      loadPreset('challenge-led-fuse', 'challenge');
                    }
                  }}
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
                    loadPreset(exp.id, exp.mode === 'challenge' ? 'challenge' : 'guided')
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
                onClick={clearWorkspace}
                className="inline-flex items-center gap-1 rounded-lg border border-[#B97C72]/60 bg-[#2F2526] px-2.5 py-1 text-xs font-medium text-[#E8C5BF] hover:bg-[#402E30]"
              >
                <Trash2 className="h-3 w-3" /> Blank Canvas
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Grid */}
      <div className="mx-auto mt-6 grid max-w-[1440px] gap-6 px-4 text-[#242A30] sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Column 1: Component Toolbox (16 real components) */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
                <Cpu className="h-4 w-4 text-[#718C9B]" /> Component Toolbox
              </h2>
              <button
                type="button"
                onClick={() => {
                  setWireToolActive((v) => !v);
                  setPendingTerminal(null);
                }}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors',
                  wireToolActive
                    ? 'bg-[#B58261] text-[#1D2328]'
                    : 'bg-[#242A30] text-[#E8E4DA] hover:bg-[#343D43]',
                )}
              >
                {wireToolActive ? 'Wiring ON' : 'Wire Tool'}
              </button>
            </div>
            <p className="mb-3 text-[11px] text-[#5B646B]">
              Click any item or drag it directly onto the Schematic grid to insert. Click brass terminals to connect wires.
            </p>

            <div className="grid max-h-[540px] grid-cols-2 gap-2 overflow-y-auto pr-1">
              {TOOLBOX_ITEMS.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/circuit-component', item.type);
                  }}
                  onClick={() => addComponent(item.type)}
                  className="flex flex-col items-start rounded-xl border border-[#D4CEC2] bg-[#E8E4DA] p-2.5 text-left transition hover:border-[#718C9B] hover:bg-[#DFDCD2]"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-xs font-bold text-[#242A30]">{item.label}</span>
                    <Plus className="h-3 w-3 text-[#718C9B]" />
                  </div>
                  <span className="mt-0.5 text-[10px] text-[#5B646B]">{item.shortDesc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Component Inspector */}
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
              <Sliders className="h-4 w-4 text-[#B58261]" /> Component Inspector
            </h3>

            {selectedComp ? (
              <div className="mt-3 space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-[#E8E4DA] px-3 py-2">
                  <div>
                    <div className="font-bold text-[#242A30]">{selectedComp.label}</div>
                    <div className="text-[11px] uppercase tracking-wider text-[#5B646B]">
                      {selectedComp.type} • Rot {selectedComp.rotationDeg}°
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={rotateSelected}
                      title="Rotate 90°"
                      className="rounded border border-[#C8C3B8] bg-[#F3F0E9] p-1.5 text-[#242A30] hover:bg-[#DFDCD2]"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={duplicateSelected}
                      title="Duplicate component"
                      className="rounded border border-[#C8C3B8] bg-[#F3F0E9] p-1.5 text-[#242A30] hover:bg-[#DFDCD2]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={deleteSelected}
                      title="Delete component"
                      className="rounded border border-[#B97C72]/60 bg-[#F3F0E9] p-1.5 text-[#8E4940] hover:bg-[#EED9D6]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {(selectedComp.type === 'battery' || selectedComp.type === 'dc-supply') && (
                  <label className="block">
                    <div className="mb-1 flex justify-between font-medium">
                      <span>Source Voltage</span>
                      <span className="font-mono font-bold">{selectedComp.voltageV.toFixed(1)} V</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      step={0.5}
                      value={selectedComp.voltageV}
                      onChange={(e) => updateSelected({ voltageV: Number(e.target.value) })}
                      className="w-full accent-[#B58261]"
                    />
                  </label>
                )}

                {(selectedComp.type === 'resistor' ||
                  selectedComp.type === 'potentiometer' ||
                  selectedComp.type === 'bulb') && (
                  <label className="block">
                    <div className="mb-1 flex justify-between font-medium">
                      <span>Resistance</span>
                      <span className="font-mono font-bold">{selectedComp.resistanceOhm} Ω</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={1000}
                      step={5}
                      value={selectedComp.resistanceOhm}
                      onChange={(e) => updateSelected({ resistanceOhm: Number(e.target.value) })}
                      className="w-full accent-[#718C9B]"
                    />
                  </label>
                )}

                {selectedComp.type === 'potentiometer' && (
                  <label className="block">
                    <div className="mb-1 flex justify-between font-medium">
                      <span>Wiper Position</span>
                      <span className="font-mono font-bold">
                        {Math.round((selectedComp.wiperFraction ?? 0.5) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={selectedComp.wiperFraction ?? 0.5}
                      onChange={(e) => updateSelected({ wiperFraction: Number(e.target.value) })}
                      className="w-full accent-[#718C9B]"
                    />
                  </label>
                )}

                {selectedComp.type === 'capacitor' && (
                  <div className="space-y-2">
                    <label className="block">
                      <div className="mb-1 flex justify-between font-medium">
                        <span>Capacitance</span>
                        <span className="font-mono font-bold">
                          {selectedComp.capacitanceUf ?? 1000} µF
                        </span>
                      </div>
                      <input
                        type="range"
                        min={100}
                        max={5000}
                        step={100}
                        value={selectedComp.capacitanceUf ?? 1000}
                        onChange={(e) => updateSelected({ capacitanceUf: Number(e.target.value) })}
                        className="w-full accent-[#718C9B]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setElapsedSeconds(0.05);
                        setSimRunning(true);
                        updateSelected({
                          discharging: !selectedComp.discharging,
                          initialCapVoltageV: selectedComp.initialCapVoltageV ?? 9,
                        });
                      }}
                      className={cn(
                        'w-full rounded-lg py-1.5 text-xs font-bold transition-colors',
                        selectedComp.discharging
                          ? 'bg-[#B58261] text-[#1D2328]'
                          : 'bg-[#242A30] text-[#E8E4DA]',
                      )}
                    >
                      {selectedComp.discharging
                        ? 'Mode: Discharging Stored V_C (Switch to Charge)'
                        : 'Mode: Charging (Switch to Discharge)'}
                    </button>
                  </div>
                )}

                {selectedComp.type === 'fuse' && (
                  <label className="block">
                    <div className="mb-1 flex justify-between font-medium">
                      <span>Max Current Rating</span>
                      <span className="font-mono font-bold">
                        {(selectedComp.fuseRatingA ?? 1.5).toFixed(2)} A
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={3}
                      step={0.1}
                      value={selectedComp.fuseRatingA ?? 1.5}
                      onChange={(e) => updateSelected({ fuseRatingA: Number(e.target.value) })}
                      className="w-full accent-[#B97C72]"
                    />
                  </label>
                )}

                {selectedComp.type === 'switch' && (
                  <button
                    type="button"
                    onClick={() => toggleSwitch(selectedComp.id)}
                    className={cn(
                      'w-full rounded-lg py-2 text-xs font-bold transition-colors',
                      selectedComp.closed
                        ? 'bg-[#303C36] text-[#E8E4DA]'
                        : 'bg-[#B97C72] text-[#1F252A]',
                    )}
                  >
                    {selectedComp.closed ? 'Switch CLOSED (Click to Open)' : 'Switch OPEN (Click to Close)'}
                  </button>
                )}

                {(selectedComp.type === 'ammeter' ||
                  selectedComp.type === 'voltmeter' ||
                  selectedComp.type === 'multimeter') && (
                  <p className="rounded-lg border border-[#718C9B]/35 bg-[#E0E7EA] p-2 text-[11px] text-[#2B3D47]">
                    {selectedComp.type === 'ammeter'
                      ? 'Correct Placement: Connect an Ammeter IN SERIES so loop current passes through its 10 mΩ shunt without shorting the source.'
                      : selectedComp.type === 'voltmeter'
                        ? 'Correct Placement: Connect a Voltmeter IN PARALLEL across two nodes so its 10 MΩ input reads potential difference without drawing branch current.'
                        : 'Digital Multimeter adapts resistance automatically: V mode = 10 MΩ parallel probe; A mode = 10 mΩ series current shunt; Ω mode = ΔV/I.'}
                  </p>
                )}

                {selectedComp.type === 'multimeter' && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['V', 'A', 'Ω'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateSelected({ multimeterMode: mode })}
                        className={cn(
                          'rounded-lg border py-1.5 font-mono text-xs font-bold',
                          (selectedComp.multimeterMode ?? 'V') === mode
                            ? 'border-[#242A30] bg-[#242A30] text-[#E8E4DA]'
                            : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30]',
                        )}
                      >
                        Mode: {mode}
                      </button>
                    ))}
                  </div>
                )}

                {result.componentResults[selectedComp.id] && (
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#D4CEC2] bg-[#E8E4DA] p-2.5 font-mono text-[11px]">
                    <div>
                      <span className="text-[#5B646B]">Voltage Drop</span>
                      <div className="font-bold text-[#242A30]">
                        {Math.abs(result.componentResults[selectedComp.id].voltageDropV).toFixed(2)} V
                      </div>
                    </div>
                    <div>
                      <span className="text-[#5B646B]">Branch Current</span>
                      <div className="font-bold text-[#242A30]">
                        {Math.abs(result.componentResults[selectedComp.id].currentA).toFixed(3)} A
                      </div>
                    </div>
                    <div>
                      <span className="text-[#5B646B]">Power</span>
                      <div className="font-bold text-[#242A30]">
                        {result.componentResults[selectedComp.id].powerW.toFixed(3)} W
                      </div>
                    </div>
                    <div>
                      <span className="text-[#5B646B]">State</span>
                      <div className="font-bold text-[#303C36]">
                        {result.componentResults[selectedComp.id].stateSummary}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#5B646B]">
                Select any component in the Schematic or 3D workbench to inspect or modify its values.
              </p>
            )}
          </div>
        </aside>

        {/* Column 2 & 3: Main Circuit Workspace + Live Instruments */}
        <main className="space-y-5 lg:col-span-9">
          {/* Guided / Challenge / Fault Alert Banner */}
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

          {/* Synchronized Workspace Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] px-4 py-2.5 text-xs text-[#242A30]">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setElectronFlow((v) => !v)}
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
                onClick={() => setShowVoltages((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-semibold text-[#242A30]"
              >
                <Eye className="h-3.5 w-3.5" />
                {showVoltages ? 'Node Potentials ON' : 'Node Potentials OFF'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSimRunning((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#242A30] px-2.5 py-1 font-semibold text-[#E8E4DA]"
                >
                  {simRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {simRunning ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElapsedSeconds(0);
                    setSimRunning(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-1 font-semibold text-[#242A30]"
                  title="Replay transient & carrier simulation"
                >
                  <RotateCcw className="h-3 w-3" /> Replay{hasCapacitor ? ` t=${elapsedSeconds.toFixed(1)}s` : ''}
                </button>
                <div className="inline-flex rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setExplanationLevel('beginner')}
                    className={cn(
                      'rounded px-2 py-0.5',
                      explanationLevel === 'beginner' ? 'bg-[#242A30] text-[#E8E4DA]' : 'text-[#4B535A]',
                    )}
                  >
                    Beginner
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplanationLevel('advanced')}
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
                onClick={saveWorkspaceLocally}
                className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30] hover:bg-[#DFDCD2]"
              >
                Save Circuit
              </button>
              {hasSavedWorkspace && (
                <button
                  type="button"
                  onClick={loadWorkspaceLocally}
                  className="rounded-lg border border-[#78977D] bg-[#DFE7DF] px-2.5 py-1 font-semibold text-[#2A3B2D]"
                >
                  Load Saved
                </button>
              )}
              <button
                type="button"
                onClick={() => setLowDetail((v) => !v)}
                className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30]"
              >
                {lowDetail ? 'Standard 3D' : '3D Detail: High'}
              </button>
              <button
                type="button"
                onClick={recordSnapshot}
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

          {/* Live Telemetry & KCL / KVL Verification Strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Source Current</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#D1A284]">
                {result.totalSourceCurrentA.toFixed(3)} A
              </div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Equiv. Resistance</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#718C9B]">
                {result.equivalentResistanceOhm !== null
                  ? `${result.equivalentResistanceOhm.toFixed(1)} Ω`
                  : 'Open / Non-linear'}
              </div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Total Power</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#78977D]">
                {result.totalSourcePowerW.toFixed(2)} W
              </div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Energy (10s window)</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#E8E4DA]">
                {result.totalEnergyJ.toFixed(1)} J
              </div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">KCL / KVL Residual</div>
              <div className="mt-1 font-mono text-sm font-bold text-[#8AB792]">
                {result.kclMaxErrorA.toExponential(1)} A / {result.kvlSampleResidualV.toExponential(1)} V
              </div>
            </div>
          </div>

          {/* Lower Analysis Drawer: Component Matrix + Graph + Lab Table */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-7">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
                  <Layers className="h-4 w-4 text-[#718C9B]" /> Live Nodal Telemetry (V, I, R, P)
                </h3>
                <span className="text-[11px] text-[#5B646B]">
                  {explanationLevel === 'beginner'
                    ? result.status === 'solved'
                      ? `Electricity leaves the + terminal (${result.totalSourceCurrentA.toFixed(3)} A), shares voltage drops across loads totaling ${result.equivalentResistanceOhm ?? 'mixed'} Ω, and returns cleanly to Ground.`
                      : 'Complete a continuous closed wire loop between + and − terminals with switches closed to allow steady DC current.'
                    : result.explanation}
                </span>
              </div>
              <div className="max-h-60 overflow-auto rounded-xl border border-[#D4CEC2] bg-[#FAF8F4]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#E8E4DA] text-[11px] uppercase text-[#4B535A]">
                    <tr>
                      <th className="px-3 py-2">Part</th>
                      <th className="px-3 py-2">ΔV (V)</th>
                      <th className="px-3 py-2">I (A)</th>
                      <th className="px-3 py-2">Power (W)</th>
                      <th className="px-3 py-2">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DDD2] font-mono text-[11px]">
                    {Object.values(result.componentResults).map((cr) => (
                      <tr
                        key={cr.id}
                        onClick={() => setSelectedId(cr.id)}
                        className={cn(
                          'cursor-pointer hover:bg-[#EFECE4]',
                          selectedId === cr.id && 'bg-[#E5DFD3]',
                        )}
                      >
                        <td className="px-3 py-1.5 font-sans font-semibold text-[#242A30]">
                          {cr.label}
                        </td>
                        <td className="px-3 py-1.5">{Math.abs(cr.voltageDropV).toFixed(2)}</td>
                        <td className="px-3 py-1.5">{Math.abs(cr.currentA).toFixed(3)}</td>
                        <td className="px-3 py-1.5">{cr.powerW.toFixed(3)}</td>
                        <td className="px-3 py-1.5 text-[#303C36]">{cr.stateSummary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-5">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[#242A30]">
                <Activity className="h-4 w-4 text-[#B58261]" />
                {hasCapacitor ? 'RC Charging Transient (V_C vs t)' : 'Steady-State Power Envelope'}
              </h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D4CEC2" />
                    <XAxis dataKey="t" tick={{ fontSize: 10 }} unit="s" />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="vC"
                      name="Voltage (V)"
                      stroke="#718C9B"
                      strokeWidth={2.2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="pW"
                      name="Power (W)"
                      stroke="#B58261"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {resultsLog.length > 0 && (
                <div className="mt-3 rounded-xl border border-[#D4CEC2] bg-[#FAF8F4] p-2 text-[11px]">
                  <div className="mb-1 flex items-center justify-between font-bold text-[#242A30]">
                    <span className="inline-flex items-center gap-1">
                      <Gauge className="h-3.5 w-3.5 text-[#78977D]" /> Saved Observations ({resultsLog.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setResultsLog([])}
                      className="text-[10px] font-semibold text-[#8E4940] hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  {resultsLog.slice(0, 3).map((row) => (
                    <div key={row.id} className="flex justify-between font-mono text-[10.5px] text-[#4B535A]">
                      <span>{row.label}</span>
                      <span>
                        {row.sourceCurrentA.toFixed(3)} A • {row.reqOhm}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
