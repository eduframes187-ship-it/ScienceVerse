import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Beaker,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  FlaskConical,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import {
  balanceChemicalEquation,
  VERIFIED_REACTIONS,
  type ReactionCategory,
} from './reactionBalancer';
import {
  CHEMICAL_SUBSTANCES,
  lookupValidatedMixture,
  VALIDATED_MIXTURES,
} from './reactions/reactionLabDatabase';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const ChemistryBench3DScene = lazy(() =>
  import('./reactions/ChemistryBench3DScene').then((m) => ({ default: m.ChemistryBench3DScene })),
);

const CATEGORIES: Array<'All' | ReactionCategory> = [
  'All',
  'Synthesis',
  'Decomposition',
  'Single Displacement',
  'Double Displacement',
  'Combustion',
  'Neutralisation',
  'Precipitation',
  'Redox',
];

interface NotebookEntry {
  id: string;
  tubeLabel: string;
  subAFormula: string;
  subBFormula: string;
  equation: string;
  summary: string;
  tempDeltaC: string;
}

export function ReactionVisualiserPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [labView, setLabView] = useState<'workbench' | 'balancer'>('workbench');
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Interactive 3D Test Tube Lab State (3 Tubes)
  const [activeTube, setActiveTube] = useState<0 | 1 | 2>(0);
  const [tubeSlots, setTubeSlots] = useState<
    Array<{ subAId: string; subBId: string; mixed: boolean; progress: number }>
  >([
    { subAId: 'pbno32', subBId: 'ki', mixed: true, progress: 1 },
    { subAId: 'zn', subBId: 'hcl', mixed: false, progress: 0 },
    { subAId: 'fe', subBId: 'cuso4', mixed: false, progress: 0 },
  ]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hazardAcknowledged, setHazardAcknowledged] = useState(false);
  const [showHazardModal, setShowHazardModal] = useState(false);
  const [notebook, setNotebook] = useState<NotebookEntry[]>(() => {
    try {
      const saved = localStorage.getItem('scienceverse.reactionNotebook.v1');
      return saved ? (JSON.parse(saved) as NotebookEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scienceverse.reactionNotebook.v1', JSON.stringify(notebook));
    } catch {
      // Ignore storage quota errors
    }
  }, [notebook]);

  // Legacy Matrix Equation Balancer State (Preserved intact)
  const [equationInput, setEquationInput] = useState('Fe + H2O -> Fe3O4 + H2');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ReactionCategory>('All');
  const [selectedExampleId, setSelectedExampleId] = useState(VERIFIED_REACTIONS[2].id);

  const balanceResult = useMemo(() => balanceChemicalEquation(equationInput), [equationInput]);
  const selectedExample =
    VERIFIED_REACTIONS.find((r) => r.id === selectedExampleId) ?? VERIFIED_REACTIONS[0];
  const visibleExamples = VERIFIED_REACTIONS.filter(
    (r) => categoryFilter === 'All' || r.category === categoryFilter,
  );

  const currentTube = tubeSlots[activeTube];
  const subA = CHEMICAL_SUBSTANCES.find((s) => s.id === currentTube.subAId) ?? null;
  const subB = CHEMICAL_SUBSTANCES.find((s) => s.id === currentTube.subBId) ?? null;
  const matchedReaction = useMemo(
    () => lookupValidatedMixture(currentTube.subAId, currentTube.subBId),
    [currentTube.subAId, currentTube.subBId],
  );

  // Smooth progression animation for active reaction
  useEffect(() => {
    if (!currentTube.mixed || !isPlaying || currentTube.progress >= 1) return;
    const id = window.setInterval(() => {
      setTubeSlots((prev) =>
        prev.map((slot, idx) =>
          idx === activeTube ? { ...slot, progress: Math.min(1, Number((slot.progress + 0.08).toFixed(2))) } : slot,
        ),
      );
    }, 120);
    return () => window.clearInterval(id);
  }, [currentTube.mixed, isPlaying, currentTube.progress, activeTube]);

  const setReagent = (slotKey: 'subAId' | 'subBId', nextId: string) => {
    setTubeSlots((prev) =>
      prev.map((slot, idx) =>
        idx === activeTube ? { ...slot, [slotKey]: nextId, mixed: false, progress: 0 } : slot,
      ),
    );
  };

  const triggerMix = () => {
    if (matchedReaction?.isHazardousDemo && !hazardAcknowledged) {
      setShowHazardModal(true);
      return;
    }
    setTubeSlots((prev) =>
      prev.map((slot, idx) => (idx === activeTube ? { ...slot, mixed: true, progress: 0.05 } : slot)),
    );
    setIsPlaying(true);
  };

  const loadSodiumWaterDemo = () => {
    setTubeSlots((prev) =>
      prev.map((slot, idx) =>
        idx === activeTube ? { subAId: 'na', subBId: 'h2o', mixed: false, progress: 0 } : slot,
      ),
    );
    setShowHazardModal(true);
  };

  const resetActiveTube = () => {
    setTubeSlots((prev) =>
      prev.map((slot, idx) => (idx === activeTube ? { ...slot, mixed: false, progress: 0 } : slot)),
    );
  };

  const replayActiveReaction = () => {
    if (matchedReaction?.isHazardousDemo && !hazardAcknowledged) {
      setShowHazardModal(true);
      return;
    }
    setTubeSlots((prev) =>
      prev.map((slot, idx) => (idx === activeTube ? { ...slot, mixed: true, progress: 0.05 } : slot)),
    );
    setIsPlaying(true);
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

  const loadPresetMixture = (a: string, b: string) => {
    if ((a === 'na' && b === 'h2o') || (b === 'na' && a === 'h2o')) {
      loadSodiumWaterDemo();
      return;
    }
    setTubeSlots((prev) =>
      prev.map((slot, idx) => (idx === activeTube ? { subAId: a, subBId: b, mixed: true, progress: 0.08 } : slot)),
    );
    setIsPlaying(true);
  };

  const currentTempC =
    currentTube.mixed && matchedReaction
      ? matchedReaction.startTempC + (matchedReaction.endTempC - matchedReaction.startTempC) * currentTube.progress
      : 22.0;

  const currentPH =
    currentTube.mixed && matchedReaction && currentTube.progress > 0.35
      ? matchedReaction.finalPH
      : subA?.initialPH ?? subB?.initialPH ?? 7.0;

  return (
    <div ref={containerRef} className="mx-auto max-w-7xl space-y-6 bg-[var(--sv-bg)] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Mode Switcher */}
      <div className="rounded-3xl border border-[#718C9B]/45 bg-[#242A30] p-6 text-[#EAE6DC]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="cyan">SCIENCEVERSE · Advanced 3D Chemistry Reaction Laboratory</Badge>
            <h1 className="sv-font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {labView === 'workbench'
                ? 'Interactive 3D Chemical Reaction Workbench'
                : 'Exact Stoichiometric Equation Balancer & 8 Reaction Types'}
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs sm:text-sm text-[#C8C3B8]">
              Combine validated chemical reagents inside 3D test tubes &amp; reaction beakers, observe precipitate
              crystals, gas evolution, metal displacement, and temperature trends, and record observations safely.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#EAE6DC]/20 bg-[#1B2126] p-1">
              <button
                type="button"
                onClick={() => setLabView('workbench')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                  labView === 'workbench' ? 'bg-[#718C9B] text-white' : 'text-[#C8C3B8] hover:text-white',
                )}
              >
                <Beaker className="h-3.5 w-3.5" /> 3D Lab Workbench
              </button>
              <button
                type="button"
                onClick={() => setLabView('balancer')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                  labView === 'balancer' ? 'bg-[#B58261] text-[#1B2126]' : 'text-[#C8C3B8] hover:text-white',
                )}
              >
                <FlaskConical className="h-3.5 w-3.5" /> Equation Balancer
              </button>
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DC]/25 bg-[#1B2126] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#343D43]"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </button>
          </div>
        </div>
      </div>

      {/* Hazardous Demo Modal Gate (Sodium + Water Safety Wall) */}
      {showHazardModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="na-hazard-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-w-lg rounded-3xl border border-[#B97C72] bg-[#242A30] p-6 text-[#EAE6DC] shadow-2xl">
            <div className="flex items-center gap-2 text-[#E5988E]">
              <ShieldAlert className="h-6 w-6 shrink-0" />
              <h2 id="na-hazard-title" className="sv-font-display text-lg font-extrabold">
                HAZARD WARNING — VIRTUAL SIMULATION ONLY
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#D9D2C5]">
              Alkali metal Sodium (Na) reacts violently with Water (2Na + 2H₂O → 2NaOH + H₂), rapidly liberating
              intense heat, flammable hydrogen gas, and corrosive sodium hydroxide spray.
            </p>
            <p className="mt-2 rounded-xl border border-[#B97C72]/40 bg-[#1B2126] p-3 text-xs font-semibold text-[#F4ACA4]">
              This virtual demonstration does NOT provide physical quantities, equipment recipes, or instructions, and
              must NEVER be treated as permission to attempt physically.
            </p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowHazardModal(false)}
                className="rounded-xl border border-[#EAE6DC]/25 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setHazardAcknowledged(true);
                  setShowHazardModal(false);
                  setTubeSlots((prev) =>
                    prev.map((slot, idx) =>
                      idx === activeTube ? { subAId: 'na', subBId: 'h2o', mixed: true, progress: 0.08 } : slot,
                    ),
                  );
                  setIsPlaying(true);
                }}
                className="rounded-xl bg-[#B97C72] px-4 py-2 text-xs font-extrabold text-[#1B2126]"
              >
                Acknowledge Hazard &amp; Run Virtual Demo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: 3D CHEMICAL REACTION WORKBENCH */}
      {labView === 'workbench' && (
        <div className="space-y-6">
          {/* Quick Presets & Special Hazardous Demonstration Trigger */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#718C9B]/40 bg-[#E8E4DA] p-3 text-xs dark:bg-[#242A30]">
            <span className="mr-1 font-bold text-[#242A30] dark:text-[#EAE6DC]">Validated Reactions:</span>
            {VALIDATED_MIXTURES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => loadPresetMixture(m.reactantIds[0], m.reactantIds[1])}
                className={cn(
                  'inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition',
                  m.isHazardousDemo
                    ? 'border-[#B97C72] bg-[#B97C72]/20 text-[#9A4B42] dark:text-[#F4ACA4]'
                    : 'border-[#242A30]/15 bg-[#D9D2C5] text-[#242A30] hover:border-[#718C9B] dark:border-[#EAE6DC]/15 dark:bg-[#343D43] dark:text-[#EAE6DC]',
                )}
              >
                {m.isHazardousDemo && <Flame className="h-3 w-3" />}
                {m.title.split('(')[0].trim()}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Reagent Library & Tube Mixer */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-3xl border border-[#718C9B]/40 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
                <h2 className="sv-font-display text-sm font-bold">Free Chemical Mixing (Tube #{activeTube + 1})</h2>
                <div className="mt-3 space-y-2.5">
                  <label className="block">
                    <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Substance A (Primary)</span>
                    <select
                      value={currentTube.subAId}
                      onChange={(e) => setReagent('subAId', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                    >
                      {CHEMICAL_SUBSTANCES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.formula}, {s.state})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="font-bold text-[#8E5634] dark:text-[#D1A284]">Substance B (Added Reagent)</span>
                    <select
                      value={currentTube.subBId}
                      onChange={(e) => setReagent('subBId', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                    >
                      {CHEMICAL_SUBSTANCES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.formula}, {s.state})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Substance Property Sheet */}
                {subA && (
                  <div className="mt-3 rounded-2xl bg-[#D9D2C5]/75 p-3 dark:bg-[#1B2126]">
                    <div className="flex items-center justify-between font-bold">
                      <span>{subA.name} ({subA.formula})</span>
                      <Badge variant={subA.safetyClass.includes('Hazard') ? 'amber' : 'neutral'}>{subA.safetyClass}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] opacity-85">{subA.propertiesSummary}</p>
                    <p className="mt-1 text-[10px] font-semibold text-[#496A50] dark:text-[#9BB59F]">
                      Molar Mass: {subA.molarMassGmol} g/mol · Initial pH {subA.initialPH}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={triggerMix}
                    className="flex-1 rounded-xl bg-[#718C9B] px-4 py-2 font-bold text-white hover:bg-[#5E7887]"
                  >
                    Mix &amp; Observe Reaction
                  </button>
                  <button
                    type="button"
                    onClick={resetActiveTube}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#242A30]/20 px-3 py-2 font-semibold dark:border-[#EAE6DC]/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>
              </div>

              {/* Dedicated Hazardous Demonstration Card */}
              <div className="rounded-3xl border border-[#B97C72]/55 bg-[#242A30] p-5 text-xs text-[#EAE6DC]">
                <div className="flex items-center gap-2 text-[#E5988E]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <h3 className="sv-font-display text-sm font-bold">Special Demo: Sodium + Water</h3>
                </div>
                <p className="mt-1.5 text-[11px] text-[#C8C3B8]">
                  Inspect `2Na + 2H₂O → 2NaOH + H₂` thermodynamics and hydrogen ignition hazard safely inside a virtual
                  containment vessel.
                </p>
                <button
                  type="button"
                  onClick={loadSodiumWaterDemo}
                  className="mt-3 w-full rounded-xl bg-[#B97C72] px-3 py-2 font-bold text-[#1B2126]"
                >
                  Open Hazardous Virtual Demo (Safety Notice Required)
                </button>
              </div>
            </div>

            {/* Center/Right 3D Bench + Observation Readouts */}
            <div className="space-y-4 lg:col-span-8">
              <div className="overflow-hidden rounded-3xl border border-[#718C9B]/45 bg-[#242A30] text-[#EAE6DC]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/15 bg-[#1B2126] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    {([0, 1, 2] as const).map((idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveTube(idx)}
                        className={cn(
                          'rounded-lg border px-2.5 py-1 text-xs font-bold',
                          activeTube === idx ? 'border-[#B58261] bg-[#303C36]' : 'border-[#EAE6DC]/15 bg-[#343D43]',
                        )}
                      >
                        Tube #{idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#343D43] px-2.5 py-1 font-mono text-[#D1A284]">
                      <Thermometer className="h-3.5 w-3.5" /> {currentTempC.toFixed(1)} °C
                    </span>
                    <span className="rounded-lg bg-[#343D43] px-2.5 py-1 font-mono text-[#9BB59F]">
                      pH {currentPH.toFixed(1)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#78977D] px-2.5 py-1 font-bold text-[#1B2126]"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isPlaying ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={replayActiveReaction}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 font-bold text-[#EAE6DC] hover:bg-[#414C53]"
                    >
                      <RotateCcw className="h-3 w-3" /> Replay
                    </button>
                  </div>
                </div>

                <div className="h-[360px] w-full">
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center bg-[#1B2126] text-xs text-[#C8C3B8]">
                        Loading 3D Chemistry Bench...
                      </div>
                    }
                  >
                    <ChemistryBench3DScene
                      activeTubeIndex={activeTube}
                      subA={subA}
                      subB={subB}
                      reaction={matchedReaction}
                      mixed={currentTube.mixed}
                      isPlaying={isPlaying}
                      progress={currentTube.progress}
                      temperatureC={currentTempC}
                      pH={currentPH}
                      onSelectTube={(idx) => setActiveTube(idx)}
                    />
                  </Suspense>
                </div>
              </div>

              {/* Validated Observation Panel OR Honest Unvalidated Notice */}
              {currentTube.mixed && !matchedReaction ? (
                <div
                  role="alert"
                  className="rounded-3xl border border-[#B58261]/55 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]"
                >
                  <p className="flex items-center gap-2 font-bold text-[#8E5634] dark:text-[#D1A284]">
                    <AlertCircle className="h-4 w-4" />
                    No Validated Reaction Found for {subA?.formula} + {subB?.formula}
                  </p>
                  <p className="mt-1.5 leading-relaxed opacity-90">
                    These two selected substances either show no appreciable spontaneous reaction under ambient aqueous
                    conditions, or validated thermochemical stoichiometry for this arbitrary pair is outside the
                    current lab dataset. Select compatible pairs highlighted in the Validated Reactions strip above.
                  </p>
                </div>
              ) : (
                matchedReaction && (
                  <div className="rounded-3xl border border-[#78977D]/45 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
                    {matchedReaction.isHazardousDemo && (
                      <p className="mb-3 rounded-xl border border-[#B97C72] bg-[#B97C72]/20 p-3 font-bold text-[#9A4B42] dark:text-[#F4ACA4]">
                        {matchedReaction.hazardDisclaimer}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <Badge variant="emerald">{matchedReaction.reactionType}</Badge>
                        <h3 className="sv-font-display mt-1.5 text-base font-extrabold">{matchedReaction.title}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-0.5 text-[11px] font-bold dark:border-[#EAE6DC]/20 dark:bg-[#1B2126]">
                          <button
                            type="button"
                            onClick={() => setExplanationLevel('beginner')}
                            className={cn(
                              'rounded-lg px-2.5 py-1',
                              explanationLevel === 'beginner' ? 'bg-[#242A30] text-[#EAE6DC]' : 'opacity-75',
                            )}
                          >
                            Beginner
                          </button>
                          <button
                            type="button"
                            onClick={() => setExplanationLevel('advanced')}
                            className={cn(
                              'rounded-lg px-2.5 py-1',
                              explanationLevel === 'advanced' ? 'bg-[#718C9B] text-white' : 'opacity-75',
                            )}
                          >
                            Advanced
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNotebook((prev) => [
                              {
                                id: `nb-${Date.now()}`,
                                tubeLabel: `Tube #${activeTube + 1}`,
                                subAFormula: subA?.formula ?? '',
                                subBFormula: subB?.formula ?? '',
                                equation: matchedReaction.balancedEquation,
                                summary: matchedReaction.observableSummary[0],
                                tempDeltaC: `${matchedReaction.startTempC}°C → ${matchedReaction.endTempC}°C`,
                              },
                              ...prev.slice(0, 8),
                            ]);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#78977D] px-3 py-1.5 font-bold text-[#1B2126]"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" /> Record in Notebook
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 rounded-xl bg-[#D9D2C5] px-3 py-2 font-mono text-sm font-bold dark:bg-[#1B2126] dark:text-[#9BB59F]">
                      {matchedReaction.balancedEquation}
                    </p>
                    <p className="mt-2 leading-relaxed">
                      {explanationLevel === 'beginner'
                        ? `Beginner View: When ${subA?.name ?? 'Reagent A'} meets ${subB?.name ?? 'Reagent B'} in a ${matchedReaction.reactionType.toLowerCase()} process, visible change appears (${matchedReaction.observableSummary[0]}) while temperature moves from ${matchedReaction.startTempC}°C to ${matchedReaction.endTempC}°C.`
                        : matchedReaction.scientificExplanation}
                    </p>
                    {explanationLevel === 'advanced' && (
                      <p className="mt-1.5 text-[11px] font-semibold text-[#385362] dark:text-[#9BB4C2]">
                        Reference &amp; Equilibrium Note: {matchedReaction.references.join('; ')} · Final simulated pH {matchedReaction.finalPH.toFixed(1)}
                      </p>
                    )}

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-[#EFECE3] p-3 dark:bg-[#343D43]/40">
                        <p className="font-bold text-[#496A50] dark:text-[#9BB59F]">Observable Changes</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px]">
                          {matchedReaction.observableSummary.map((o) => (
                            <li key={o}>{o}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-2xl bg-[#EFECE3] p-3 dark:bg-[#343D43]/40">
                        <p className="font-bold text-[#8E5634] dark:text-[#D1A284]">Energy &amp; Safety Notes</p>
                        <p className="mt-1 text-[11px] font-semibold">{matchedReaction.energyNote}</p>
                        <p className="mt-1 text-[11px] opacity-85">{matchedReaction.safetyNotes.join(' ')}</p>
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* Digital Experiment Notebook */}
              <div className="rounded-3xl border border-[#718C9B]/40 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
                <div className="flex items-center justify-between">
                  <h3 className="sv-font-display text-sm font-bold">
                    Digital Experiment Notebook ({notebook.length}) · Saved Locally
                  </h3>
                  {notebook.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotebook([])}
                      className="rounded-lg border border-[#242A30]/20 px-2.5 py-0.5 text-[11px] font-semibold hover:bg-[#D9D2C5] dark:border-[#EAE6DC]/20"
                    >
                      Clear Notebook
                    </button>
                  )}
                </div>
                {notebook.length === 0 ? (
                  <p className="mt-1.5 text-[11px] italic opacity-75">
                    Mix validated substances and click Record in Notebook to log reaction evidence.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-1.5">
                    {notebook.map((n) => (
                      <div key={n.id} className="rounded-xl bg-[#D9D2C5] px-3 py-2 dark:bg-[#1B2126]">
                        <div className="flex justify-between font-bold">
                          <span>{n.tubeLabel}: {n.equation}</span>
                          <span className="font-mono text-[#8E5634] dark:text-[#D1A284]">{n.tempDeltaC}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] opacity-85">{n.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: EXACT STOICHIOMETRIC BALANCER & 8 CLASSIFICATION CARDS (PRESERVED INTACT) */}
      {labView === 'balancer' && (
        <div className="space-y-8">
          <section className="space-y-5 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
            <div>
              <label
                htmlFor="sv-reaction-input"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#464D53] dark:text-[#C5BFB3]"
              >
                Enter Chemical Equation (use &ldquo;-&gt;&rdquo; and &ldquo;+&rdquo;, neutral formulas)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="sv-reaction-input"
                  type="text"
                  value={equationInput}
                  onChange={(e) => setEquationInput(e.target.value)}
                  placeholder="e.g. CH4 + O2 -> CO2 + H2O"
                  className="h-11 flex-1 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-4 font-mono text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {['H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'Al + HCl -> AlCl3 + H2'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEquationInput(preset)}
                      className="rounded-xl border border-[#718C9B]/45 bg-[#DFE6EA] px-3 py-2 font-mono text-xs font-semibold text-[#385362] hover:bg-[#3B4A42]/20 dark:bg-[#2A373E] dark:text-[#9BB4C2]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {!balanceResult.ok ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{balanceResult.error}</span>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Balanced Equation (Atoms Conserved)</span>
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-xl">
                    {balanceResult.balancedEquation}
                  </p>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                    <div className="rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#385362] dark:text-[#9BB4C2]">
                        Reactants (Left Side)
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 font-mono text-sm text-[#242A30] dark:text-[#EAE6DC]">
                        {balanceResult.reactants.map((r, i) => (
                          <li key={i}>
                            <strong>{r.coeff}</strong> × {r.formula}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                        Products (Right Side)
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 font-mono text-sm text-[#242A30] dark:text-[#EAE6DC]">
                        {balanceResult.products.map((p, i) => (
                          <li key={i}>
                            <strong>{p.coeff}</strong> × {p.formula}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-[#C8C3B8] dark:border-[#3D464E] lg:col-span-5">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#E8E4DA] text-[#464D53] dark:bg-[#1E2328] dark:text-[#C5BFB3]">
                        <tr>
                          <th className="px-3 py-2">Element</th>
                          <th className="px-3 py-2">Reactants</th>
                          <th className="px-3 py-2">Products</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                        {balanceResult.atomCounts.map((row) => (
                          <tr key={row.element}>
                            <td className="px-3 py-2 font-bold text-[#242A30] dark:text-[#EAE6DC]">{row.element}</td>
                            <td className="px-3 py-2">{row.reactantsCount}</td>
                            <td className="px-3 py-2">{row.productsCount}</td>
                            <td className="px-3 py-2 font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                              Balanced
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                <FlaskConical className="h-5 w-5 text-[#718C9B]" />
                <span>8 Verified Reaction Classifications</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                    categoryFilter === cat
                      ? 'border-[#718C9B] bg-[#303C36] text-white'
                      : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {visibleExamples.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setSelectedExampleId(ex.id);
                    setEquationInput(ex.unbalanced);
                  }}
                  className={cn(
                    'rounded-2xl border p-5 text-left transition-all',
                    selectedExample.id === ex.id
                      ? 'border-[#718C9B] bg-[#DFE6EA] dark:bg-[#2A373E]'
                      : 'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#242A30]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="cyan">{ex.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#385362] dark:text-[#9BB4C2]">
                      Load in Balancer <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">{ex.title}</h3>
                  <p className="mt-1.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {ex.balanced}
                  </p>
                  <p className="mt-2 text-xs text-[#464D53] dark:text-[#C5BFB3]">
                    <strong>Reactants:</strong> {ex.reactantsSummary} · <strong>Products:</strong> {ex.productsSummary}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#525960] dark:text-[#ABA599]">{ex.explanation}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
