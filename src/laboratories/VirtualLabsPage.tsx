import { lazy, Suspense, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, FlaskConical, Flame, Gauge, Microscope, ShieldAlert, type LucideIcon } from 'lucide-react';
import {
  buildVirtualLabSearchParams,
  resolveVirtualLabState,
  VIRTUAL_LAB_DEFINITIONS,
  type VirtualLabId,
} from './labUrlState';
import { MicroscopeLabPanel } from './biology/MicroscopeLabPanel';
import { TitrationLabPanel } from './chemistry/TitrationLabPanel';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const CircuitBuilderPage = lazy(() =>
  import('../simulations/CircuitBuilderPage').then((m) => ({ default: m.CircuitBuilderPage })),
);
const ReactionVisualiserPage = lazy(() =>
  import('../simulations/ReactionVisualiserPage').then((m) => ({ default: m.ReactionVisualiserPage })),
);
const OpticsLabPage = lazy(() =>
  import('../simulations/OpticsLabPage').then((m) => ({ default: m.OpticsLabPage })),
);

const LAB_ICONS: Record<VirtualLabId, LucideIcon> = {
  biology: Microscope,
  chemistry: FlaskConical,
  reactions: Flame,
  physics: Gauge,
  optics: Eye,
};

export function VirtualLabsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const resolvedLabState = resolveVirtualLabState(searchParams);
  const urlLabKey = resolvedLabState.isRequestedValid ? resolvedLabState.labId : '';
  const [tab, setTab] = useState<VirtualLabId>(resolvedLabState.labId);
  const [prevLabKey, setPrevLabKey] = useState<string>(urlLabKey);

  if (urlLabKey !== prevLabKey) {
    setPrevLabKey(urlLabKey);
    setTab(resolvedLabState.labId);
  }

  const handleSelectLab = (nextLab: VirtualLabId) => {
    setTab(nextLab);
    setPrevLabKey(nextLab);
    const nextParams = buildVirtualLabSearchParams({
      existingParams: searchParams,
      labId: nextLab,
    });
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue">Three Independent 3D Virtual Laboratories</Badge>
          <Badge variant="amber">Simulated Scientific Data</Badge>
        </div>
        <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
          SCIENCEVERSE Virtual Scientific Laboratories
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#464D53] dark:text-[#C5BFB3]">
          Switch cleanly between the 3D Biology Compound Microscope Lab, 3D Chemistry Acid–Base Titration Lab, and 3D
          Physics Electronics &amp; Breadboard Circuit Lab. Each bench renders its own authentic 3D apparatus, math solver,
          beginner/advanced explanations, and live data log.
        </p>
      </div>

      {/* Safety & Simulation Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#B58261]/40 bg-[#B58261]/10 p-4 text-xs leading-relaxed text-[#7A422B] dark:text-[#D1A284]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Simulated Measurements &amp; Laboratory Safety:</strong> All pH curves, optical micrometers, and
          circuit currents shown are mathematically simulated educational outputs. Physical laboratory experiments always
          require safety goggles, proper ventilation, insulated bench equipment, and qualified supervision.
        </p>
      </div>

      {/* Lab Selector Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select virtual laboratory">
        {VIRTUAL_LAB_DEFINITIONS.map((item) => {
          const Icon = LAB_ICONS[item.id];
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => handleSelectLab(item.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-colors',
                tab === item.id
                  ? 'border-[#B58261] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] hover:bg-[#E8E4DA] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#C5BFB3]',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'biology' && <MicroscopeLabPanel />}

      {tab === 'chemistry' && <TitrationLabPanel />}

      {tab === 'reactions' && (
        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#718C9B]/40 bg-[#242A30] p-12 text-center text-sm text-[#C8C3B8]">
              Loading 3D Chemical Reaction Laboratory...
            </div>
          }
        >
          <ReactionVisualiserPage />
        </Suspense>
      )}

      {tab === 'physics' && (
        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#718C9B]/40 bg-[#242A30] p-12 text-center text-sm text-[#C8C3B8]">
              Loading 3D Physics Circuit Lab Workbench...
            </div>
          }
        >
          <CircuitBuilderPage />
        </Suspense>
      )}

      {tab === 'optics' && (
        <Suspense
          fallback={
            <div className="rounded-3xl border border-[#718C9B]/40 bg-[#242A30] p-12 text-center text-sm text-[#C8C3B8]">
              Loading 3D Optics Laboratory...
            </div>
          }
        >
          <OpticsLabPage />
        </Suspense>
      )}
    </div>
  );
}
