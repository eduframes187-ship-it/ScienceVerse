import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Eye,
  EyeOff,
  Gauge,
  Landmark,
  MapPin,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { SCIENCE_3D_MODELS, type SceneNode } from '../visualisations/models3d';
import type { VisualMode } from '../visualisations/ThreeDViewport';
import {
  MUSEUM_EXHIBITS,
  MUSEUM_ZONES,
  type MuseumZoneId,
} from './museum/museumExhibitsData';
import { TOPICS } from '../data/topics';
import { recordModelExplored } from './passportStore';
import { useTheme } from '../hooks/useTheme';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const ThreeDViewport = lazy(() => import('../visualisations/ThreeDViewport'));
const ScienceMuseum3DScene = lazy(() =>
  import('./museum/ScienceMuseum3DScene').then((m) => ({ default: m.ScienceMuseum3DScene })),
);

interface GuidedTour {
  id: string;
  title: string;
  description: string;
  modelIds: string[];
}

const GUIDED_TOURS: GuidedTour[] = [
  {
    id: 'tour-cell',
    title: 'Journey Into Living Systems',
    description: 'Move from eukaryotic cells to DNA double helices, enzymes, and human organs.',
    modelIds: ['bio-cell-3d', 'bio-plant-cell-3d', 'bio-dna-3d', 'bio-enzyme-3d', 'bio-heart-3d'],
  },
  {
    id: 'tour-molecules',
    title: 'Molecular Architecture & Symmetry',
    description: 'See how valence geometry shapes water, methane, ammonia, benzene rings, and NaCl crystals.',
    modelIds: ['mol-water', 'mol-methane', 'mol-ammonia', 'mol-benzene', 'phys-nacl-lattice'],
  },
  {
    id: 'tour-physics',
    title: 'Waves, Fields & Optics Tour',
    description: 'Inspect oscillating E & B vectors, ballistic trajectories, convex refraction, and Bohr shells.',
    modelIds: ['phys-em-wave-3d', 'phys-projectile-3d', 'phys-convex-lens-3d', 'chem-atom-shells'],
  },
];

type QualityMode = 'high' | 'balanced' | 'lite';

class MuseumCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export function ExploreMuseumPage() {
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlModelId = searchParams.get('model');
  const pavilionRef = useRef<HTMLDivElement>(null);

  const [museumView, setMuseumView] = useState<'pavilion' | 'specimens'>(
    () => (urlModelId ? 'specimens' : 'pavilion'),
  );
  const [activeZoneId, setActiveZoneId] = useState<MuseumZoneId>('atrium');
  const [selectedExhibitId, setSelectedExhibitId] = useState<string>(MUSEUM_EXHIBITS[0].id);
  const [pavilionCameraSignal, setPavilionCameraSignal] = useState(0);
  const [pavilionFullscreen, setPavilionFullscreen] = useState(false);

  const [query, setQuery] = useState('');
  const [activeTourId, setActiveTourId] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(
    () => (urlModelId && SCIENCE_3D_MODELS.some((m) => m.id === urlModelId) ? urlModelId : 'bio-dna-3d'),
  );
  const [mode, setMode] = useState<VisualMode>('ball-and-stick');
  const [showLabels, setShowLabels] = useState(true);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [selectedNode, setSelectedNode] = useState<SceneNode | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [quality, setQuality] = useState<QualityMode>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'lite';
    }
    return 'balanced';
  });
  const [animate, setAnimate] = useState(quality !== 'lite');

  const activeTour = GUIDED_TOURS.find((t) => t.id === activeTourId) ?? null;

  const filteredModels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCIENCE_3D_MODELS.filter((m) => {
      if (activeTour && !activeTour.modelIds.includes(m.id)) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.formulaOrSubtitle.toLowerCase().includes(q)
      );
    });
  }, [query, activeTour]);

  const activeModel =
    SCIENCE_3D_MODELS.find((m) => m.id === selectedId) ?? filteredModels[0] ?? SCIENCE_3D_MODELS[0];

  useEffect(() => {
    recordModelExplored(activeModel.id);
  }, [activeModel.id]);

  const selectExhibit = (id: string) => {
    setSelectedId(id);
    setSelectedNode(null);
    setExplodeFactor(0);
    setSearchParams({ model: id }, { replace: true });
  };

  const relatedTopics = useMemo(
    () => TOPICS.filter((t) => t.subject === activeModel.subject).slice(0, 3),
    [activeModel.subject],
  );

  const webglFallback = (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl bg-slate-100 p-6 text-center dark:bg-slate-900">
      <Box className="h-9 w-9 text-teal-600 dark:text-cyan-400" />
      <p className="mt-2 font-bold text-slate-900 dark:text-white">{activeModel.name}</p>
      <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-300">{activeModel.description}</p>
    </div>
  );

  const activeZone = MUSEUM_ZONES.find((z) => z.id === activeZoneId) ?? MUSEUM_ZONES[0];
  const zoneExhibits = MUSEUM_EXHIBITS.filter((ex) =>
    activeZoneId === 'atrium' ? true : ex.zoneId === activeZoneId,
  );
  const activeExhibit =
    MUSEUM_EXHIBITS.find((ex) => ex.id === selectedExhibitId) ?? zoneExhibits[0] ?? MUSEUM_EXHIBITS[0];

  const handleSelectZone = (zoneId: MuseumZoneId) => {
    setActiveZoneId(zoneId);
    const firstEx = MUSEUM_EXHIBITS.find((e) => e.zoneId === zoneId);
    if (firstEx) setSelectedExhibitId(firstEx.id);
    setPavilionCameraSignal((s) => s + 1);
  };

  const togglePavilionFullscreen = async () => {
    try {
      if (!document.fullscreenElement && pavilionRef.current) {
        await pavilionRef.current.requestFullscreen();
        setPavilionFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setPavilionFullscreen(false);
      }
    } catch {
      setPavilionFullscreen((v) => !v);
    }
  };

  return (
    <div className="sv-grid-bg min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="emerald">SCIENCEVERSE Discovery Pavilion · Interactive 3D Science Museum</Badge>
            <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              {museumView === 'pavilion' ? '3D Science Exhibit Museum Pavilion' : 'Guided 3D Specimen Explorer'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Walk through all seven exhibition halls inside our multi-level limestone museum atrium, or switch into the
              close-up Molecular &amp; Anatomical Specimen Lab. Every inspected exhibit stamps your Science Passport.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#78977D]/40 bg-[#E8E4DA] p-1 dark:bg-[#242A30]">
              <button
                type="button"
                onClick={() => setMuseumView('pavilion')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                  museumView === 'pavilion'
                    ? 'bg-[#303C36] text-[#EAE6DC]'
                    : 'text-[#343D43] hover:text-[#242A30] dark:text-[#C8C3B8]',
                )}
              >
                <Landmark className="h-3.5 w-3.5" /> 3D Museum Pavilion
              </button>
              <button
                type="button"
                onClick={() => setMuseumView('specimens')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                  museumView === 'specimens'
                    ? 'bg-[#B58261] text-[#1F2428]'
                    : 'text-[#343D43] hover:text-[#242A30] dark:text-[#C8C3B8]',
                )}
              >
                <Box className="h-3.5 w-3.5" /> 3D Specimen Lab
              </button>
            </div>
            <Link
              to="/passport"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#242A30] px-4 py-2 text-xs font-semibold text-[#EAE6DC] hover:bg-[#303C36]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D1A284]" />
              <span>Science Passport</span>
            </Link>
          </div>
        </div>

        {/* Multi-Level 3D Architectural Museum Pavilion */}
        {museumView === 'pavilion' && (
          <section className="space-y-4">
            {/* Hall Navigation Bar */}
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#78977D]/40 bg-[#242A30] p-3 text-[#EAE6DC]">
              {MUSEUM_ZONES.map((zone) => {
                const isAct = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone.id)}
                    className={cn(
                      'rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                      isAct
                        ? 'border-[#B58261] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/15 bg-[#343D43]/60 text-[#C8C3B8] hover:border-[#78977D]',
                    )}
                  >
                    {zone.name}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <div
                ref={pavilionRef}
                className={cn(
                  'flex flex-col overflow-hidden rounded-3xl border border-[#78977D]/45 bg-[#1F262B] text-[#EAE6DC] lg:col-span-8',
                  pavilionFullscreen ? 'fixed inset-2 z-50' : '',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC]/15 bg-[#192024] px-4 py-2.5">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B58261]">
                      {activeZone.floorLevel}
                    </span>
                    <h2 className="sv-font-display text-sm font-bold text-[#EAE6DC]">{activeZone.name}</h2>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAnimate((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 text-xs font-semibold"
                    >
                      {animate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {animate ? 'Pause' : 'Play'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectZone('atrium')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 text-xs font-semibold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Overview
                    </button>
                    <button
                      type="button"
                      onClick={togglePavilionFullscreen}
                      aria-label="Toggle Museum Fullscreen"
                      className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1.5"
                    >
                      {pavilionFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div className={cn('relative w-full', pavilionFullscreen ? 'flex-1' : 'h-[450px] sm:h-[500px]')}>
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center bg-[#1F262B] text-xs text-[#C8C3B8]">
                        Entering SCIENCEVERSE 3D Architectural Atrium...
                      </div>
                    }
                  >
                    <ScienceMuseum3DScene
                      activeZoneId={activeZoneId}
                      selectedExhibitId={selectedExhibitId}
                      quality={quality}
                      animate={animate}
                      cameraSignal={pavilionCameraSignal}
                      onSelectExhibit={(id) => setSelectedExhibitId(id)}
                      onSelectZone={(z) => handleSelectZone(z)}
                    />
                  </Suspense>
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126]/90 px-4 py-2 text-xs text-[#C8C3B8] backdrop-blur-sm">
                    <span className="font-bold text-[#9BB59F]">{activeZone.name}: </span>
                    {activeZone.tagline}
                  </div>
                </div>
              </div>

              {/* Curator Info & Interactive Exhibit Launcher */}
              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-3xl border border-[#78977D]/45 bg-[#E8E4DA] p-5 text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                    Gallery Curator Guide
                  </p>
                  <h3 className="sv-font-display mt-1 text-lg font-extrabold">{activeZone.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#343D43] dark:text-[#C8C3B8]">
                    {activeZone.architectureNote}
                  </p>
                  <ul className="mt-3 space-y-1 text-xs">
                    {activeZone.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B58261]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exhibit Plinths in Hall */}
                <div className="rounded-3xl border border-[#B58261]/45 bg-[#242A30] p-5 text-[#EAE6DC]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#D1A284]">
                    Selected Hall Installation
                  </p>
                  <h4 className="mt-1 text-base font-extrabold text-[#EAE6DC]">{activeExhibit.title}</h4>
                  <p className="mt-1 text-xs text-[#C8C3B8]">{activeExhibit.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={activeExhibit.targetRoute}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#B58261] px-3.5 py-2 text-xs font-bold text-[#1F2428] hover:bg-[#D1A284]"
                    >
                      <span>{activeExhibit.interactiveAction}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {activeExhibit.modelId && (
                      <button
                        type="button"
                        onClick={() => {
                          selectExhibit(activeExhibit.modelId!);
                          setMuseumView('specimens');
                        }}
                        className="rounded-xl border border-[#EAE6DC]/25 bg-[#343D43] px-3 py-2 text-xs font-semibold text-[#EAE6DC] hover:border-[#9BB59F]"
                      >
                        Inspect 3D Model
                      </button>
                    )}
                  </div>

                  <div className="mt-4 border-t border-[#EAE6DC]/15 pt-3">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C8C3B8]">
                      Installations in Gallery
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {zoneExhibits.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => {
                            setSelectedExhibitId(ex.id);
                            if (activeZoneId === 'atrium') setActiveZoneId(ex.zoneId);
                            setPavilionCameraSignal((s) => s + 1);
                          }}
                          className={cn(
                            'rounded-lg border px-2.5 py-1 text-[11px] font-semibold',
                            ex.id === activeExhibit.id
                              ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                              : 'border-[#EAE6DC]/15 bg-[#343D43]/60 text-[#C8C3B8]',
                          )}
                        >
                          {ex.title.split('&')[0].trim()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Search + Guided Tours + Graphics Quality Bar (Specimen Lab View) */}
        {museumView === 'specimens' && (
          <>
            <section className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
          <div className="grid gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search exhibits (DNA, cell, heart, benzene, EM wave)…"
                aria-label="Search interactive museum exhibits"
                className="h-10 w-full rounded-full border border-[#C8C3B8] bg-[#E8E4DA] pl-10 pr-4 text-xs text-[#242A30] focus:border-[#78977D] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 md:col-span-6 md:justify-end">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#525960] dark:text-[#ABA599]">
                <Gauge className="h-3.5 w-3.5" />
                Graphics:
              </span>
              {(['high', 'balanced', 'lite'] as const).map((qLevel) => (
                <button
                  key={qLevel}
                  type="button"
                  onClick={() => {
                    setQuality(qLevel);
                    if (qLevel === 'lite') setAnimate(false);
                  }}
                  className={cn(
                    'rounded-full border px-3 py-1 text-[11px] font-semibold capitalize transition-colors',
                    quality === qLevel
                      ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#D9D2C5]',
                  )}
                >
                  {qLevel === 'lite' ? 'Lite (Static)' : qLevel}
                </button>
              ))}
            </div>
          </div>

          {/* Guided Tour Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Guided Tours:
            </span>
            <button
              type="button"
              onClick={() => setActiveTourId('all')}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                activeTourId === 'all'
                  ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#D9D2C5]',
              )}
            >
              All Exhibits ({SCIENCE_3D_MODELS.length})
            </button>
            {GUIDED_TOURS.map((tour) => (
              <button
                key={tour.id}
                type="button"
                onClick={() => {
                  setActiveTourId(tour.id);
                  if (tour.modelIds[0]) selectExhibit(tour.modelIds[0]);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  activeTourId === tour.id
                    ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#D9D2C5]',
                )}
              >
                <MapPin className="h-3 w-3" />
                <span>{tour.title}</span>
              </button>
            ))}
          </div>

          {activeTour && (
            <p className="rounded-2xl bg-[#DFE7DF] px-4 py-2 text-xs text-[#2A3B2D] dark:bg-[#29362E] dark:text-[#C4D9C7]">
              <strong>Tour Focus:</strong> {activeTour.description}
            </p>
          )}
        </section>

        {/* Main Museum Floor */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Exhibit Catalog */}
          <aside className="space-y-2 lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Exhibits ({filteredModels.length})
            </p>
            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {filteredModels.map((model) => {
                const isSelected = model.id === activeModel.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => selectExhibit(model.id)}
                    className={cn(
                      'w-full rounded-2xl border p-3.5 text-left transition-all',
                      isSelected
                        ? 'border-[#78977D] bg-[#E1E7E0] ring-1 ring-[#78977D]/40 dark:border-[#78977D] dark:bg-[#2A352E]'
                        : 'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#242A30]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          model.subject === 'biology'
                            ? 'emerald'
                            : model.subject === 'chemistry'
                              ? 'violet'
                              : 'orange'
                        }
                        className="capitalize"
                      >
                        {model.subject}
                      </Badge>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {model.nodes.length} parts
                      </span>
                    </div>
                    <p className="sv-font-display mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      {model.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{model.formulaOrSubtitle}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Interactive 3D Stage & Annotations */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-3xl border border-[#444F57] bg-[#343D43] p-4 text-[#EAE6DC] shadow-md">
              <div className="relative h-[360px] w-full overflow-hidden rounded-2xl sm:h-[420px]">
                {quality === 'lite' && !animate ? (
                  <MuseumCanvasBoundary fallback={webglFallback}>
                    <Suspense fallback={webglFallback}>
                      <ThreeDViewport
                        model={activeModel}
                        mode={mode}
                        showLabels={showLabels}
                        selectedNodeId={selectedNode?.id ?? null}
                        onSelectNode={(n) => setSelectedNode(n)}
                        resetSignal={resetSignal}
                        explodeFactor={explodeFactor}
                        animate={false}
                        isDarkStage={theme === 'dark'}
                      />
                    </Suspense>
                  </MuseumCanvasBoundary>
                ) : (
                  <MuseumCanvasBoundary fallback={webglFallback}>
                    <Suspense fallback={webglFallback}>
                      <ThreeDViewport
                        model={activeModel}
                        mode={mode}
                        showLabels={showLabels}
                        selectedNodeId={selectedNode?.id ?? null}
                        onSelectNode={(n) => setSelectedNode(n)}
                        resetSignal={resetSignal}
                        explodeFactor={explodeFactor}
                        animate={animate}
                        isDarkStage={theme === 'dark'}
                      />
                    </Suspense>
                  </MuseumCanvasBoundary>
                )}
              </div>

              {/* Exhibit Controls on Dark Slate Stage */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#48535B] pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['ball-and-stick', 'space-filling', 'wireframe'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-colors',
                        mode === m
                          ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                          : 'border-[#4D5860] bg-[#242A30] text-[#C8C3B8] hover:text-[#EAE6DC]',
                      )}
                    >
                      {m.replace('-', ' ')}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAnimate((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#4D5860] bg-[#242A30] px-3 py-1 text-xs font-semibold text-[#EAE6DC] hover:border-[#718C9B]"
                  >
                    {animate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{animate ? 'Pause' : 'Rotate'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLabels((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#4D5860] bg-[#242A30] px-3 py-1 text-xs font-semibold text-[#EAE6DC] hover:border-[#718C9B]"
                  >
                    {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>Labels</span>
                  </button>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#C8C3B8]">
                    <span>Explode</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={explodeFactor}
                      onChange={(e) => setExplodeFactor(Number(e.target.value))}
                      className="w-20 accent-[#B58261]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSignal((s) => s + 1);
                      setExplodeFactor(0);
                      setSelectedNode(null);
                    }}
                    aria-label="Reset camera"
                    className="inline-flex items-center gap-1 rounded-full border border-[#4D5860] bg-[#242A30] px-2.5 py-1 text-xs font-semibold text-[#EAE6DC] hover:border-[#718C9B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Annotations + Related Concepts */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30]">
                <h2 className="sv-font-display text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  {selectedNode ? `Selected Part: ${selectedNode.label}` : activeModel.name}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                  {selectedNode ? selectedNode.description : activeModel.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeModel.nodes.slice(0, 8).map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNode(node)}
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
                        selectedNode?.id === node.id
                          ? 'border-[#B58261] bg-[#EBE0D6] text-[#4A3020] dark:bg-[#3B2E26] dark:text-[#E2C6B3]'
                          : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] dark:border-[#3D464E] dark:bg-[#2C3339] dark:text-[#D9D2C5]',
                      )}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>

                <p className="mt-4 rounded-xl bg-[#EBE0D6] p-2.5 text-[11px] text-[#4A3020] dark:bg-[#3B2E26] dark:text-[#E2C6B3]">
                  <strong>Model Scope:</strong> {activeModel.limitationNote}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30]">
                <h2 className="sv-font-display text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  Related Scientific Concepts
                </h2>
                <div className="mt-3 space-y-2">
                  {relatedTopics.map((topic) => (
                    <Link
                      key={topic.id}
                      to={`/topic/${topic.subject}/${topic.slug}`}
                      className="flex items-center justify-between rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] px-3.5 py-2.5 text-xs font-semibold text-[#242A30] transition-colors hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#2C3339] dark:text-[#EAE6DC]"
                    >
                      <span>{topic.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#78977D]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
