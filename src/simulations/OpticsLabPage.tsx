import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  CARTESIAN_SIGN_CONVENTION,
  CONCAVE_LENS_POSITIONS,
  CONCAVE_MIRROR_POSITIONS,
  CONVEX_LENS_POSITIONS,
  CONVEX_MIRROR_POSITIONS,
  GUIDED_OPTICS_EXPERIMENTS,
  simulateOpticsBench,
  type OpticalElementKind,
  type OpticsSimulationInput,
  type RayTracingMode,
} from './optics/opticsEngine';
import { OpticsRayDiagram2D } from './optics/OpticsRayDiagram2D';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const OpticsBench3DScene = lazy(() =>
  import('./optics/OpticsBench3DScene').then((m) => ({ default: m.OpticsBench3DScene })),
);

type ViewLayout = 'split' | '3d' | '2d';

interface ObservationRow {
  id: string;
  elementLabel: string;
  uSigned: string;
  vSigned: string;
  calculatedFCm: number | null;
  mValue: string;
  nature: string;
}

const ELEMENT_OPTIONS: { id: OpticalElementKind; label: string; sub: string }[] = [
  { id: 'concave-mirror', label: 'Concave Mirror', sub: 'Converging (f < 0)' },
  { id: 'convex-mirror', label: 'Convex Mirror', sub: 'Diverging (f > 0)' },
  { id: 'convex-lens', label: 'Convex Lens', sub: 'Converging (f > 0)' },
  { id: 'concave-lens', label: 'Concave Lens', sub: 'Diverging (f < 0)' },
];

export function OpticsLabPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState<OpticsSimulationInput>({
    elementKind: 'convex-lens',
    focalLengthMagCm: 18,
    elementPosCm: 76,
    objectPosCm: 44, // |u| = 32 cm -> real inverted magnified image
    screenPosCm: 117,
    objectHeightCm: 6,
    isInfinityObject: false,
    tiltDeg: 0,
    glassIndex: 1.52,
    tracingMode: 'paraxial',
    showRayBox: false,
  });

  const [viewLayout, setViewLayout] = useState<ViewLayout>('split');
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [showRays, setShowRays] = useState(true);
  const [beamPaused, setBeamPaused] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [lowDetail, setLowDetail] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeExpId, setActiveExpId] = useState<string>(GUIDED_OPTICS_EXPERIMENTS[1].id);
  const [observations, setObservations] = useState<ObservationRow[]>(() => {
    try {
      const saved = localStorage.getItem('scienceverse.opticsLog.v1');
      return saved ? (JSON.parse(saved) as ObservationRow[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scienceverse.opticsLog.v1', JSON.stringify(observations));
    } catch {
      // Ignore storage quota errors
    }
  }, [observations]);

  const result = useMemo(() => simulateOpticsBench(input), [input]);

  const zonePresets = useMemo(() => {
    switch (input.elementKind) {
      case 'concave-mirror':
        return CONCAVE_MIRROR_POSITIONS;
      case 'convex-mirror':
        return CONVEX_MIRROR_POSITIONS;
      case 'convex-lens':
        return CONVEX_LENS_POSITIONS;
      case 'concave-lens':
        return CONCAVE_LENS_POSITIONS;
    }
  }, [input.elementKind]);

  const activeExperiment =
    GUIDED_OPTICS_EXPERIMENTS.find((e) => e.id === activeExpId) ?? GUIDED_OPTICS_EXPERIMENTS[0];

  const loadExperiment = (expId: string) => {
    const exp = GUIDED_OPTICS_EXPERIMENTS.find((e) => e.id === expId);
    if (!exp) return;
    setActiveExpId(exp.id);
    const elemPos = exp.elementKind.includes('mirror') ? 96 : 75;
    setInput((prev) => ({
      ...prev,
      elementKind: exp.elementKind,
      focalLengthMagCm: exp.focalLengthMagCm,
      elementPosCm: elemPos,
      objectPosCm: Math.max(8, elemPos - exp.objectDistanceMagCm),
      objectHeightCm: exp.objectHeightCm,
      isInfinityObject: false,
      tiltDeg: 0,
      screenPosCm: exp.elementKind === 'concave-mirror' ? 40 : 120,
      tracingMode: exp.id === 'exp-magnification' ? 'snell-exact' : prev.tracingMode,
    }));
  };

  const applyZonePreset = (distMag: number, isInf?: boolean) => {
    if (isInf) {
      setInput((prev) => ({ ...prev, isInfinityObject: true }));
      return;
    }
    const scaledDist = Math.round((distMag / 18) * input.focalLengthMagCm);
    const desiredElem = Math.max(60, Math.min(115, input.elementPosCm));
    const clampedObj = Math.max(4, desiredElem - scaledDist);
    setInput((prev) => ({
      ...prev,
      isInfinityObject: false,
      elementPosCm: desiredElem,
      objectPosCm: clampedObj,
    }));
  };

  const focusScreenToImage = () => {
    if (result.nature === 'Real' && result.imageBenchPosCm !== null) {
      const clamped = Math.max(2, Math.min(158, Math.round(result.imageBenchPosCm)));
      setInput((prev) => ({ ...prev, screenPosCm: clamped }));
    }
  };

  const resetLab = () => {
    loadExperiment(activeExpId);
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

  const logObservation = () => {
    let fExp: number | null = null;
    if (result.vSignedCm !== null && Number.isFinite(result.uSignedCm)) {
      fExp = result.isMirror
        ? Number(((result.uSignedCm * result.vSignedCm) / (result.uSignedCm + result.vSignedCm)).toFixed(2))
        : Number(((result.uSignedCm * result.vSignedCm) / (result.uSignedCm - result.vSignedCm)).toFixed(2));
    }

    setObservations((prev) => [
      {
        id: `${Date.now()}`,
        elementLabel: input.elementKind.replace('-', ' '),
        uSigned: Number.isFinite(result.uSignedCm) ? `${result.uSignedCm.toFixed(1)} cm` : '−∞',
        vSigned: result.vSignedCm !== null ? `${result.vSignedCm.toFixed(1)} cm` : '∞',
        calculatedFCm: fExp,
        mValue: result.magnification !== null ? result.magnification.toFixed(2) : '∞',
        nature: `${result.nature}, ${result.orientation}`,
      },
      ...prev.slice(0, 9),
    ]);
  };

  const meanAbsF = useMemo(() => {
    const valid = observations.map((o) => o.calculatedFCm).filter((v): v is number => v !== null);
    if (valid.length === 0) return null;
    return +(valid.reduce((a, b) => a + Math.abs(b), 0) / valid.length).toFixed(2);
  }, [observations]);

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--sv-bg)] pb-16 text-[var(--sv-ink)]">
      {/* Dark Optical Instrumentation Header */}
      <section className="sv-lab-header-transition relative overflow-hidden px-4 pb-20 pt-7 text-[#E8E4DA] sm:px-6 lg:px-8">
        <div className="relative z-10 mx-auto max-w-[1440px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                to="/physics"
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#718C9B] hover:text-[#E8E4DA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Physics Learning Centre
              </Link>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#E8E4DA] sm:text-3xl">
                  Interactive 3D Optics Laboratory
                </h1>
                <Badge variant="amber">Spherical Mirrors &amp; Thin Lenses</Badge>
                <Badge variant="cyan">
                  {input.tracingMode === 'snell-exact' ? "Snell's Law & Law of Reflection" : 'Paraxial Tracer'}
                </Badge>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm text-[#C8C3B8]">
                Slide lenses, mirrors, light objects, and the focusing screen along an optical bench. Inspect real vs virtual rays using Cartesian sign conventions in synchronized 3D &amp; 2D.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['split', '3d', '2d'] as ViewLayout[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewLayout(mode)}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                    viewLayout === mode
                      ? 'border-[#B58261] bg-[#B58261] text-[#1D2328]'
                      : 'border-[#4A555D] bg-[#2F373E] text-[#E8E4DA] hover:bg-[#343D43]',
                  )}
                >
                  {mode === 'split' ? 'Synchronized Split' : mode === '3d' ? '3D Optical Bench' : '2D Ray Diagram'}
                </button>
              ))}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#4A555D] bg-[#2F373E] px-3 py-1.5 text-xs font-medium text-[#E8E4DA] hover:bg-[#343D43]"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </button>
            </div>
          </div>

          {/* 4 Optical Component Selector Cards */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {ELEMENT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  const elemPos = opt.id.includes('mirror') ? 96 : 75;
                  setInput((prev) => ({
                    ...prev,
                    elementKind: opt.id,
                    elementPosCm: elemPos,
                    objectPosCm: Math.min(elemPos - 10, prev.objectPosCm),
                  }));
                }}
                className={cn(
                  'rounded-xl border px-3.5 py-2.5 text-left transition-all',
                  input.elementKind === opt.id
                    ? 'border-[#B58261] bg-[#343D43] shadow-sm'
                    : 'border-[#3E4850] bg-[#293036] hover:border-[#718C9B]',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#E8E4DA]">{opt.label}</span>
                  <span className="font-mono text-[11px] text-[#D1A284]">{opt.sub}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Optics Laboratory Grid */}
      <div className="mx-auto mt-6 grid max-w-[1440px] gap-6 px-4 text-[#242A30] sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Bench Control Drawer */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
                <Sliders className="h-4 w-4 text-[#B58261]" /> Optical Controls
              </h2>
              <button
                type="button"
                onClick={resetLab}
                className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 text-[11px] font-semibold text-[#242A30] hover:bg-[#DFDCD2]"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            {/* Object Zone Quick Presets */}
            <div className="mb-4">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B646B]">
                Object Position Zone
              </div>
              <div className="flex flex-wrap gap-1.5">
                {zonePresets.map((zp) => (
                  <button
                    key={zp.id}
                    type="button"
                    onClick={() => applyZonePreset(zp.objectDistanceMagCm, zp.isInfinity)}
                    className={cn(
                      'rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors',
                      (zp.isInfinity && input.isInfinityObject) ||
                        (!input.isInfinityObject &&
                          Math.abs(
                            input.elementPosCm -
                              input.objectPosCm -
                              Math.round((zp.objectDistanceMagCm / 18) * input.focalLengthMagCm),
                          ) <= 2)
                        ? 'border-[#242A30] bg-[#242A30] text-[#E8E4DA]'
                        : 'border-[#D4CEC2] bg-[#E8E4DA] text-[#242A30] hover:border-[#718C9B]',
                    )}
                  >
                    {zp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Focal Length |f|</span>
                  <span className="font-mono font-bold">{input.focalLengthMagCm} cm</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={36}
                  step={1}
                  value={input.focalLengthMagCm}
                  onChange={(e) => setInput((p) => ({ ...p, focalLengthMagCm: Number(e.target.value) }))}
                  className="w-full accent-[#B58261]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Object Position</span>
                  <span className="font-mono font-bold">
                    {input.isInfinityObject ? '∞' : `${input.objectPosCm} cm (|u|=${input.elementPosCm - input.objectPosCm} cm)`}
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={Math.max(8, input.elementPosCm - 4)}
                  step={1}
                  disabled={input.isInfinityObject}
                  value={input.objectPosCm}
                  onChange={(e) => setInput((p) => ({ ...p, isInfinityObject: false, objectPosCm: Number(e.target.value) }))}
                  className="w-full accent-[#D1A284]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Object Height (h_o)</span>
                  <span className="font-mono font-bold">+{input.objectHeightCm} cm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={input.objectHeightCm}
                  onChange={(e) => setInput((p) => ({ ...p, objectHeightCm: Number(e.target.value) }))}
                  className="w-full accent-[#718C9B]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>{result.isMirror ? 'Mirror Position (P)' : 'Lens Position (O)'}</span>
                  <span className="font-mono font-bold">{input.elementPosCm} cm</span>
                </div>
                <input
                  type="range"
                  min={Math.max(40, input.objectPosCm + 6)}
                  max={130}
                  step={1}
                  value={input.elementPosCm}
                  onChange={(e) => setInput((p) => ({ ...p, elementPosCm: Number(e.target.value) }))}
                  className="w-full accent-[#718C9B]"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Screen Position</span>
                  <span className="font-mono font-bold">{input.screenPosCm} cm</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={156}
                  step={1}
                  value={input.screenPosCm}
                  onChange={(e) => setInput((p) => ({ ...p, screenPosCm: Number(e.target.value) }))}
                  className="w-full accent-[#78977D]"
                />
              </label>

              <button
                type="button"
                disabled={result.nature !== 'Real'}
                onClick={focusScreenToImage}
                className={cn(
                  'w-full rounded-lg py-1.5 text-xs font-bold transition-colors',
                  result.nature === 'Real'
                    ? 'bg-[#303C36] text-[#E8E4DA] hover:bg-[#3B4A43]'
                    : 'cursor-not-allowed bg-[#D9D2C5] text-[#6B7278]',
                )}
              >
                {result.nature === 'Real'
                  ? `Snap Screen to Sharp Focus (${result.imageBenchPosCm?.toFixed(1)} cm)`
                  : 'Virtual / ∞ Image Cannot Form on Screen'}
              </button>

              <label className="block pt-1">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Mount Tilt Angle</span>
                  <span className="font-mono font-bold">{input.tiltDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={input.tiltDeg}
                  onChange={(e) => setInput((p) => ({ ...p, tiltDeg: Number(e.target.value) }))}
                  className="w-full accent-[#B58261]"
                />
              </label>

              {/* Tracing Physics Model */}
              <div className="border-t border-[#D4CEC2] pt-2.5">
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B646B]">
                  Ray Physics Engine
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['paraxial', 'snell-exact'] as RayTracingMode[]).map((tm) => (
                    <button
                      key={tm}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, tracingMode: tm }))}
                      className={cn(
                        'rounded-lg border py-1.5 text-[11px] font-semibold',
                        input.tracingMode === tm
                          ? 'border-[#242A30] bg-[#242A30] text-[#E8E4DA]'
                          : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30]',
                      )}
                    >
                      {tm === 'paraxial' ? 'Paraxial Thin' : 'Snell / Reflection'}
                    </button>
                  ))}
                </div>
                {input.tracingMode === 'snell-exact' && !result.isMirror && (
                  <label className="mt-2 block">
                    <div className="mb-1 flex justify-between font-medium">
                      <span>Crown Glass Index (n)</span>
                      <span className="font-mono font-bold">{input.glassIndex.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={1.45}
                      max={1.75}
                      step={0.01}
                      value={input.glassIndex}
                      onChange={(e) => setInput((p) => ({ ...p, glassIndex: Number(e.target.value) }))}
                      className="w-full accent-[#718C9B]"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Cartesian Sign Convention Reference Card */}
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#242A30]">
              <Compass className="h-3.5 w-3.5 text-[#718C9B]" /> Cartesian Sign Convention
            </h3>
            <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#464D53]">
              {CARTESIAN_SIGN_CONVENTION.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main Simulation Column */}
        <main className="space-y-5 lg:col-span-9">
          {/* Guided Experiment Switcher */}
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#242A30]">
                <BookOpen className="h-3.5 w-3.5 text-[#78977D]" /> Guided Optics Experiments
              </h2>
              <span className="font-mono text-[11px] font-semibold text-[#6A452C]">
                {activeExperiment.expectedFormula}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GUIDED_OPTICS_EXPERIMENTS.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => loadExperiment(exp.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                    activeExpId === exp.id
                      ? 'border-[#303C36] bg-[#303C36] text-[#E8E4DA]'
                      : 'border-[#D4CEC2] bg-[#E8E4DA] text-[#242A30] hover:border-[#718C9B]',
                  )}
                >
                  {exp.title}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#4B535A]">
              <strong>Objective:</strong> {activeExperiment.objective} — {activeExperiment.steps[0]}
            </p>
          </div>

          {/* Toggle & Tool Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] px-4 py-2.5 text-xs text-[#242A30]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRays((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-semibold text-[#242A30] hover:bg-[#DFDCD2]"
              >
                {showRays ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {showRays ? 'Rays Visible' : 'Rays Hidden'}
              </button>
              <button
                type="button"
                onClick={() => setBeamPaused((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#242A30] px-2.5 py-1 font-semibold text-[#E8E4DA]"
              >
                {beamPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                {beamPaused ? 'Resume Rays' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBeamPaused(false);
                  setShowRays(false);
                  window.setTimeout(() => setShowRays(true), 120);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-semibold text-[#242A30] hover:bg-[#DFDCD2]"
              >
                <RotateCcw className="h-3 w-3" /> Replay Trace
              </button>
              <button
                type="button"
                onClick={() => setInput((p) => ({ ...p, showRayBox: !p.showRayBox }))}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold',
                  input.showRayBox
                    ? 'border-[#B58261] bg-[#242A30] text-[#E8E4DA]'
                    : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30]',
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                {input.showRayBox ? 'Ray Box Beam ON' : 'Ray Box Beam OFF'}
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
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30] hover:bg-[#DFDCD2]"
              >
                {showLabels ? '3D Labels ON' : '3D Labels OFF'}
              </button>
              <button
                type="button"
                onClick={() => setLowDetail((v) => !v)}
                className="rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 font-medium text-[#242A30] hover:bg-[#DFDCD2]"
              >
                {lowDetail ? 'Standard 3D' : 'High 3D Quality'}
              </button>
            </div>

            <button
              type="button"
              onClick={logObservation}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#303C36] px-3 py-1.5 font-semibold text-[#E8E4DA] hover:bg-[#3B4A43]"
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Record Observation
            </button>
          </div>

          {/* Synchronized 3D Optical Bench + 2D Ray Diagram */}
          <div className="space-y-4">
            {(viewLayout === '3d' || viewLayout === 'split') && (
              <Suspense
                fallback={
                  <div className="flex h-[430px] items-center justify-center rounded-2xl border border-[#343D43] bg-[#1A2025] text-sm text-[#C8C3B8]">
                    Loading 3D Optical Laboratory...
                  </div>
                }
              >
                <OpticsBench3DScene
                  input={input}
                  result={result}
                  showRays={showRays}
                  showLabels={showLabels}
                  lowDetail={lowDetail}
                />
              </Suspense>
            )}

            {(viewLayout === '2d' || viewLayout === 'split') && (
              <OpticsRayDiagram2D
                input={input}
                result={result}
                showRays={showRays}
                onChangeObjectPos={(cm) => setInput((p) => ({ ...p, isInfinityObject: false, objectPosCm: cm }))}
                onChangeElementPos={(cm) => setInput((p) => ({ ...p, elementPosCm: cm }))}
                onChangeScreenPos={(cm) => setInput((p) => ({ ...p, screenPosCm: cm }))}
              />
            )}
          </div>

          {/* Live Geometrical Optics Readout Strip */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Signed Object u</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#D1A284]">
                {Number.isFinite(result.uSignedCm) ? `${result.uSignedCm.toFixed(1)} cm` : '−∞'}
              </div>
              <div className="text-[10.5px] text-[#9AA3A8]">f = {result.fSignedCm > 0 ? `+${result.fSignedCm}` : result.fSignedCm} cm</div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Signed Image v</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#7BA3B5]">
                {result.vSignedCm !== null ? `${result.vSignedCm > 0 ? `+${result.vSignedCm.toFixed(1)}` : result.vSignedCm.toFixed(1)} cm` : 'At Infinity (∞)'}
              </div>
              <div className="text-[10.5px] text-[#9AA3A8]">{result.equationUsed}</div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Magnification m</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#78977D]">
                {result.magnification !== null ? `${result.magnification > 0 ? `+${result.magnification.toFixed(2)}` : result.magnification.toFixed(2)}×` : '∞'}
              </div>
              <div className="text-[10.5px] text-[#9AA3A8]">
                h_i = {result.imageHeightCm !== null ? `${result.imageHeightCm.toFixed(2)} cm` : '∞'}
              </div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Image Characteristics</div>
              <div className="mt-1 text-sm font-bold text-[#EAE6DC]">
                {result.nature} • {result.orientation}
              </div>
              <div className="text-[11px] text-[#D1A284]">{result.sizeRelation}</div>
            </div>
            <div className="rounded-xl border border-[#343D43] bg-[#242A30] p-3.5 text-[#E8E4DA]">
              <div className="text-[11px] uppercase tracking-wider text-[#9AA3A8]">Screen Clarity</div>
              <div className="mt-1 font-mono text-lg font-bold text-[#8AB792]">
                {Math.round(result.screenSharpnessScore * 100)}% Focus
              </div>
              <div className="text-[10.5px] text-[#9AA3A8]">
                {input.tracingMode === 'snell-exact' ? `Aberration Δ=${result.aberrationSpreadCm} cm` : result.zoneClassification}
              </div>
            </div>
          </div>

          {/* Digital Observation Table & Automated Experiment Report */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-7">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
                  <Sparkles className="h-4 w-4 text-[#B58261]" /> Digital Observation Table ({observations.length}) · Saved Locally
                </h3>
                {observations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setObservations([])}
                    className="rounded border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-0.5 text-[11px] font-semibold text-[#8E4940]"
                  >
                    Clear Table
                  </button>
                )}
              </div>
              {observations.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#C8C3B8] bg-[#FAF8F4] p-4 text-xs text-[#5B646B]">
                  No observations logged yet. Move the object or lens to any test position and click{' '}
                  <strong>Record Observation</strong> to compute experimental focal length <em>f</em> and build your report.
                </p>
              ) : (
                <div className="max-h-52 overflow-auto rounded-xl border border-[#D4CEC2] bg-[#FAF8F4]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#E8E4DA] text-[11px] uppercase text-[#4B535A]">
                      <tr>
                        <th className="px-3 py-2">Element</th>
                        <th className="px-3 py-2">u</th>
                        <th className="px-3 py-2">v</th>
                        <th className="px-3 py-2">Calc f</th>
                        <th className="px-3 py-2">m</th>
                        <th className="px-3 py-2">Nature</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DDD2] font-mono text-[11px]">
                      {observations.map((row) => (
                        <tr key={row.id}>
                          <td className="px-3 py-1.5 font-sans font-semibold capitalize">{row.elementLabel}</td>
                          <td className="px-3 py-1.5">{row.uSigned}</td>
                          <td className="px-3 py-1.5">{row.vSigned}</td>
                          <td className="px-3 py-1.5 text-[#303C36]">
                            {row.calculatedFCm !== null ? `${row.calculatedFCm} cm` : '—'}
                          </td>
                          <td className="px-3 py-1.5">{row.mValue}</td>
                          <td className="px-3 py-1.5 font-sans">{row.nature}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-5">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[#242A30]">
                <FileText className="h-4 w-4 text-[#718C9B]" /> Optical Lab Report Summary
              </h3>
              <div className="space-y-2 rounded-xl border border-[#D4CEC2] bg-[#FAF8F4] p-3 text-xs text-[#343D43]">
                <div>
                  <strong>Active Zone:</strong> {result.zoneClassification}
                </div>
                <div>
                  <strong>Equation Verification:</strong>{' '}
                  <span className="font-mono">{result.equationUsed}</span>
                </div>
                <div>
                  <strong>Trials Logged:</strong> {observations.length} measurements
                </div>
                <div>
                  <strong>Mean Measured |f|:</strong>{' '}
                  <span className="font-mono font-bold text-[#303C36]">
                    {meanAbsF !== null ? `${meanAbsF} cm (Nominal: ${input.focalLengthMagCm} cm)` : 'Awaiting observations'}
                  </span>
                </div>
                <div className="border-t border-[#E2DDD2] pt-2 text-[11px] text-[#5B646B]">
                  {explanationLevel === 'beginner'
                    ? `Beginner Summary: Light from the ${input.isInfinityObject ? 'distant object' : 'arrow tip'} interacts with the ${input.elementKind.replace('-', ' ')} to form a ${result.nature.toLowerCase()}, ${result.orientation.toLowerCase()} image (${result.sizeRelation.toLowerCase()}).`
                    : `Advanced Formula Substitution: Using ${result.equationUsed} with Cartesian signs f = ${result.fSignedCm} cm and u = ${Number.isFinite(result.uSignedCm) ? `${result.uSignedCm} cm` : '−∞'} yields v = ${result.vSignedCm ?? '∞'} cm and m = ${result.magnification ?? '∞'} (${input.tracingMode === 'snell-exact' ? `Snell aberration Δ=${result.aberrationSpreadCm} cm` : 'Paraxial approximation'}).`}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
