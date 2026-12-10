import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Box, FlaskConical, ZoomIn, ZoomOut } from 'lucide-react';
import { SCIENTIFIC_SCALES } from './scaleHierarchy';
import { SCIENCE_3D_MODELS, type SceneNode } from '../visualisations/models3d';
import { recordScaleExplored } from './passportStore';
import { useTheme } from '../hooks/useTheme';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const ThreeDViewport = lazy(() => import('../visualisations/ThreeDViewport'));

export function InsideSciencePage() {
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialScaleId = searchParams.get('scale');

  const [scaleIdx, setScaleIdx] = useState<number>(() => {
    const found = SCIENTIFIC_SCALES.findIndex((s) => s.id === initialScaleId);
    return found >= 0 ? found : 3; // Default: Cellular Level (~10^-5 m)
  });
  const [selectedNode, setSelectedNode] = useState<SceneNode | null>(null);

  const activeScale = SCIENTIFIC_SCALES[scaleIdx] ?? SCIENTIFIC_SCALES[0];

  useEffect(() => {
    recordScaleExplored(activeScale.id);
    setSelectedNode(null);
  }, [activeScale.id]);

  const linkedModel = useMemo(
    () => SCIENCE_3D_MODELS.find((m) => m.id === activeScale.linked3DModelId) ?? null,
    [activeScale.linked3DModelId],
  );

  const selectScale = (idx: number) => {
    const clamped = Math.max(0, Math.min(SCIENTIFIC_SCALES.length - 1, idx));
    setScaleIdx(clamped);
    setSearchParams({ scale: SCIENTIFIC_SCALES[clamped].id }, { replace: true });
  };

  return (
    <div className="sv-biology-wash min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="emerald">Inside the Science · 7 Powers of 10</Badge>
            <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              Navigate From Organism to Atom
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Step continuously across biological and physical orders of magnitude—inspecting real scale dimensions,
              observation instruments, and interactive 3D models at each magnification stop.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={scaleIdx <= 0}
              onClick={() => selectScale(scaleIdx - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8C3B8] bg-[#EFECE3] px-4 py-2 text-xs font-semibold text-[#242A30] hover:border-[#78977D] disabled:opacity-40 dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
              <span>Step Up (Larger)</span>
            </button>
            <button
              type="button"
              disabled={scaleIdx >= SCIENTIFIC_SCALES.length - 1}
              onClick={() => selectScale(scaleIdx + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#303C36] px-4 py-2 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42] disabled:opacity-40"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              <span>Zoom Deeper (Smaller)</span>
            </button>
          </div>
        </div>

        {/* Interactive Scale Ladder */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
          <div className="grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {SCIENTIFIC_SCALES.map((sc, i) => {
              const active = i === scaleIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => selectScale(i)}
                  className={cn(
                    'flex flex-col justify-between rounded-2xl border p-3 text-left transition-all',
                    active
                      ? 'border-[#78977D] bg-[#DFE7DF] ring-2 ring-[#78977D]/30 dark:border-[#78977D] dark:bg-[#303C36]'
                      : 'border-[#C8C3B8] bg-[#E8E4DA] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#2C3339]',
                  )}
                >
                  <span className="font-mono text-[10px] font-bold text-[#3A5A3E] dark:text-[#9BB59F]">
                    10^{sc.exponentMeters} m
                  </span>
                  <span className="sv-font-display mt-1 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">
                    {sc.title.replace(' Level', '')}
                  </span>
                  <span className="mt-1 text-[10px] text-[#525960] dark:text-[#ABA599]">Scale #{sc.order}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Scale Inspector + Linked 3D Model */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="emerald">{activeScale.approxSizeLabel}</Badge>
              <span className="font-mono text-xs font-semibold text-[#525960] dark:text-[#ABA599]">
                Scale {activeScale.order} of 7
              </span>
            </div>

            <h2 className="sv-font-display text-2xl font-extrabold text-[#242A30] dark:text-[#EAE6DC]">
              {activeScale.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{activeScale.summary}</p>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
                Representative Structures
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#242A30] dark:text-[#EAE6DC]">
                {activeScale.keyStructures.map((item) => (
                  <li key={item} className="rounded-xl bg-[#E1E7E0] px-3 py-2 font-medium dark:bg-[#303C36]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-3.5 text-xs dark:border-[#3D464E] dark:bg-[#1E2328]">
              <p className="font-semibold text-[#525960] dark:text-[#ABA599]">Observation Instrument</p>
              <p className="mt-1 font-bold text-[#242A30] dark:text-[#EAE6DC]">{activeScale.observationTool}</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                to={activeScale.linkedTopicRoute}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#303C36] px-4 py-2.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
              >
                <span>Open Concept Page</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {activeScale.linkedLabRoute && (
                <Link
                  to={activeScale.linkedLabRoute}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2.5 text-xs font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#EAE6DC]"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-[#78977D]" />
                  <span>Open Microscope Lab</span>
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#444F57] bg-[#343D43] p-5 text-[#EAE6DC] shadow-md lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span className="sv-font-display text-sm font-bold text-slate-900 dark:text-white">
                  {linkedModel ? `Interactive 3D Model · ${linkedModel.name}` : 'Scale Model View'}
                </span>
              </div>
              {linkedModel && (
                <Link
                  to={`/explore?model=${linkedModel.id}`}
                  className="text-xs font-semibold text-teal-700 hover:underline dark:text-cyan-400"
                >
                  Open Full Exhibit →
                </Link>
              )}
            </div>

            {linkedModel ? (
              <div className="relative h-[360px] w-full overflow-hidden rounded-2xl">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center bg-slate-100 text-xs text-slate-600 dark:bg-slate-900">
                      Loading scale 3D model…
                    </div>
                  }
                >
                  <ThreeDViewport
                    model={linkedModel}
                    mode="ball-and-stick"
                    showLabels={true}
                    selectedNodeId={selectedNode?.id ?? null}
                    onSelectNode={(n) => setSelectedNode(n)}
                    resetSignal={scaleIdx}
                    animate={true}
                    isDarkStage={theme === 'dark'}
                  />
                </Suspense>
              </div>
            ) : (
              <div className="flex h-[360px] items-center justify-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                Select an adjacent scale to view a linked 3D structure.
              </div>
            )}

            {selectedNode && (
              <div className="mt-3 rounded-2xl border border-emerald-500/30 bg-emerald-50 p-3 text-xs text-slate-800 dark:bg-emerald-950/30 dark:text-emerald-100">
                <strong>{selectedNode.label}:</strong> {selectedNode.description}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
