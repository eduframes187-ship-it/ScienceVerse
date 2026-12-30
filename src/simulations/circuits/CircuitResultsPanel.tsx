import { Component, lazy, Suspense, type ReactNode } from 'react';
import { Activity, Gauge, Layers } from 'lucide-react';
import type { FreeCircuitSolveResult, PlacedCircuitComponent } from './freeCircuitSolver';
import type { RecordedRow } from './circuitBuilderTypes';
import { cn } from '../../utils/cn';

const CircuitAnalysisCharts = lazy(() =>
  import('./CircuitAnalysisCharts').then((m) => ({ default: m.CircuitAnalysisCharts })),
);

class AnalysisChartsErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface CircuitResultsPanelProps {
  result: FreeCircuitSolveResult;
  components: PlacedCircuitComponent[];
  selectedId: string | null;
  explanationLevel: 'beginner' | 'advanced';
  hasCapacitor: boolean;
  analysisChartsOpen: boolean;
  resultsLog: RecordedRow[];
  onSelectComponent: (id: string) => void;
  onToggleAnalysisCharts: () => void;
  onClearLog: () => void;
}

export function CircuitResultsPanel({
  result,
  components,
  selectedId,
  explanationLevel,
  hasCapacitor,
  analysisChartsOpen,
  resultsLog,
  onSelectComponent,
  onToggleAnalysisCharts,
  onClearLog,
}: CircuitResultsPanelProps) {
  return (
    <>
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

      {/* Lower Analysis Drawer: Component Matrix + Lazy Charts + Lab Table */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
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
                    onClick={() => onSelectComponent(cr.id)}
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

        <div className="min-w-0 rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm lg:col-span-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
              <Activity className="h-4 w-4 text-[#B58261]" />
              {hasCapacitor ? 'RC Charging Transient (V_C vs t)' : 'Steady-State Power Envelope'}
            </h3>
            <button
              type="button"
              aria-expanded={analysisChartsOpen}
              onClick={onToggleAnalysisCharts}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors',
                analysisChartsOpen
                  ? 'border-[#4A555D] bg-[#242A30] text-[#E8E4DA] hover:bg-[#343D43]'
                  : 'border-[#718C9B] bg-[#DFE7EA] text-[#1F2C33] hover:bg-[#D2DFE4]',
              )}
            >
              {analysisChartsOpen ? 'Hide Charts' : 'Open Analysis Charts'}
            </button>
          </div>

          {analysisChartsOpen ? (
            <AnalysisChartsErrorBoundary
              fallback={
                <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-[#B97C72]/50 bg-[#FAF8F4] p-4 text-center text-xs text-[#612E28]">
                  <p className="font-semibold">Unable to load analysis charts cleanly.</p>
                  <p className="mt-1 text-[11px] text-[#5B646B]">
                    All nodal KCL/KVL calculations in the table remain live and accurate.
                  </p>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="flex h-44 items-center justify-center rounded-xl border border-[#D4CEC2] bg-[#FAF8F4] text-xs font-medium text-[#5B646B]">
                    Loading transient &amp; power analysis charts...
                  </div>
                }
              >
                <CircuitAnalysisCharts
                  components={components}
                  totalSourceCurrentA={result.totalSourceCurrentA}
                />
              </Suspense>
            </AnalysisChartsErrorBoundary>
          ) : (
            <div className="flex min-h-[11rem] flex-col justify-between rounded-xl border border-dashed border-[#B8B2A6] bg-[#FAF8F4] p-4 text-xs text-[#4B535A]">
              <p className="leading-relaxed">
                Transient voltage and steady-state power graphs load on demand so the 2D/3D circuit workspace stays responsive.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD2] pt-3">
                <span className="font-mono text-[11px] font-semibold text-[#242A30]">
                  I = {result.totalSourceCurrentA.toFixed(3)} A · P = {result.totalSourcePowerW.toFixed(2)} W
                </span>
                <button
                  type="button"
                  onClick={onToggleAnalysisCharts}
                  className="rounded-lg bg-[#242A30] px-3 py-1.5 text-[11px] font-semibold text-[#E8E4DA] hover:bg-[#343D43]"
                >
                  Load Charts
                </button>
              </div>
            </div>
          )}

          {resultsLog.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#D4CEC2] bg-[#FAF8F4] p-2 text-[11px]">
              <div className="mb-1 flex items-center justify-between font-bold text-[#242A30]">
                <span className="inline-flex items-center gap-1">
                  <Gauge className="h-3.5 w-3.5 text-[#78977D]" /> Saved Observations ({resultsLog.length})
                </span>
                <button
                  type="button"
                  onClick={onClearLog}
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
    </>
  );
}
