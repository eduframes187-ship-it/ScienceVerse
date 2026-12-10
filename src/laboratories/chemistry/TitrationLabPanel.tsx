import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  FlaskConical,
  Maximize2,
  Minimize2,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  computeExtendedTitration,
  INDICATOR_SPECS,
  type TitrationAcidType,
  type TitrationIndicatorId,
} from '../labEngines';
import { Badge } from '../../components/Badge';
import { recordExperimentRun } from '../../passport/passportStore';
import { cn } from '../../utils/cn';

const TitrationBench3D = lazy(() =>
  import('./TitrationBench3D').then((m) => ({ default: m.TitrationBench3D })),
);

export function TitrationLabPanel() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [acidType, setAcidType] = useState<TitrationAcidType>('strong-hcl');
  const [indicatorId, setIndicatorId] = useState<TitrationIndicatorId>('phenolphthalein');
  const [acidVolumeMl, setAcidVolumeMl] = useState(25);
  const [acidM, setAcidM] = useState(0.1);
  const [baseM, setBaseM] = useState(0.1);
  const [baseAddedMl, setBaseAddedMl] = useState(0);
  const [unknownMode, setUnknownMode] = useState(false);
  const [unknownGuess, setUnknownGuess] = useState('');
  const [unknownSecretM] = useState(0.12);
  const [learningMode, setLearningMode] = useState<'beginner' | 'advanced'>('beginner');
  const [isStirring, setIsStirring] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [chemLogs, setChemLogs] = useState<Array<{ volMl: number; pH: number; color: string; conc: string }>>([]);

  const effectiveAcidM = unknownMode ? unknownSecretM : acidM;

  const titration = computeExtendedTitration({
    acidType,
    acidConcentrationM: effectiveAcidM,
    acidVolumeMl,
    baseConcentrationM: baseM,
    baseAddedMl,
    indicatorId,
  });

  const titrationCurveData = useMemo(() => {
    return Array.from({ length: 51 }).map((_, vol) => {
      const point = computeExtendedTitration({
        acidType,
        acidConcentrationM: effectiveAcidM,
        acidVolumeMl,
        baseConcentrationM: baseM,
        baseAddedMl: vol,
        indicatorId,
      });
      return { volMl: vol, pH: point.pH };
    });
  }, [acidType, effectiveAcidM, acidVolumeMl, baseM, indicatorId]);

  const addTitrant = (ml: number) => {
    setBaseAddedMl((prev) => Number(Math.min(50, Math.max(0, prev + ml)).toFixed(2)));
  };

  const resetTitration = () => {
    setBaseAddedMl(0);
    setUnknownGuess('');
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      setFullscreen((v) => !v);
    }
  };

  const guessedVal = Number(unknownGuess);
  const guessAccurate =
    unknownMode && Number.isFinite(guessedVal) && Math.abs(guessedVal - unknownSecretM) <= 0.008;

  return (
    <section ref={containerRef} className={cn('space-y-5', fullscreen ? 'bg-[#1B2126] p-4 overflow-auto' : '')}>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 3D Burette + Stirrer Flask Apparatus */}
        <div className="space-y-4 rounded-3xl border border-[#718C9B]/45 bg-[#242A30] p-5 text-[#EAE6DC] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge variant="cyan">Chemistry Virtual Titration Bench</Badge>
              <h2 className="sv-font-display mt-1 text-lg font-bold">
                3D Burette, Pipette &amp; Stirrer Assembly
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLearningMode((m) => (m === 'beginner' ? 'advanced' : 'beginner'))}
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 text-xs font-semibold capitalize"
              >
                Mode: {learningMode}
              </button>
              <button
                type="button"
                onClick={resetTitration}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 text-xs"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle Titration Fullscreen"
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1.5"
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className="h-[340px] overflow-hidden rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126]">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-xs text-[#C8C3B8]">
                  Loading 3D Glassware Bench...
                </div>
              }
            >
              <TitrationBench3D
                baseAddedMl={baseAddedMl}
                acidVolumeMl={acidVolumeMl}
                indicatorHex={titration.indicatorHex}
                pH={titration.pH}
                isStirring={isStirring}
                onDropAdd={(ml) => addTitrant(ml)}
              />
            </Suspense>
          </div>

          {/* Burette Dispensing Controls */}
          <div className="space-y-3 rounded-2xl bg-[#1B2126] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#9BB59F]">
                NaOH Burette Dispensed: <span className="font-mono text-sm text-[#D1A284]">{baseAddedMl.toFixed(2)} mL</span>
              </span>
              <span className="font-mono text-xs text-[#C8C3B8]">
                Equivalence Point: {unknownMode ? 'Hidden (Find via Endpoint!)' : `${titration.equivalenceVolumeMl.toFixed(2)} mL`}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={50}
              step={0.1}
              value={baseAddedMl}
              onChange={(e) => setBaseAddedMl(Number(e.target.value))}
              aria-label="Volume of NaOH added from burette"
              className="w-full accent-[#718C9B]"
            />

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[0.05, 0.5, 1.0, 5.0].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => addTitrant(step)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#718C9B]/40 bg-[#343D43] px-3 py-1.5 font-semibold hover:border-[#D1A284]"
                >
                  <Droplets className="h-3 w-3 text-[#9BB59F]" /> +{step} mL
                </button>
              ))}
              <button
                type="button"
                onClick={() => setIsStirring((s) => !s)}
                className="ml-auto rounded-xl border border-[#EAE6DC]/20 bg-[#303C36] px-3 py-1.5 font-semibold"
              >
                Stirrer: {isStirring ? 'ON' : 'OFF'}
              </button>
            </div>

            {titration.isAtEquivalence && (
              <p className="rounded-xl border border-[#78977D]/50 bg-[#303C36] px-3 py-2 text-xs font-bold text-[#9BB59F]">
                Exact Equivalence Point Reached! Notice steep vertical pH jump &amp; rapid indicator color shift.
              </p>
            )}
          </div>
        </div>

        {/* Right: Solutions, Indicators, Live Curve, Unknown Concentration Solver & Logs */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-3xl border border-[#718C9B]/45 bg-[#E8E4DA] p-5 text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="sv-font-display flex items-center gap-1.5 text-base font-extrabold">
                <FlaskConical className="h-4 w-4 text-[#718C9B]" /> Reagents, Indicator &amp; Setup
              </h3>
              <button
                type="button"
                onClick={() => {
                  setUnknownMode((u) => !u);
                  resetTitration();
                }}
                className={cn(
                  'rounded-xl border px-3 py-1 text-xs font-bold',
                  unknownMode
                    ? 'border-[#B58261] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#242A30]/20 bg-[#D9D2C5] dark:border-[#EAE6DC]/20 dark:bg-[#343D43]',
                )}
              >
                {unknownMode ? 'Challenge: Unknown Acid M' : 'Standard Calibration Mode'}
              </button>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs">
              <label className="block">
                <span className="font-bold">Analyte Acid (in Flask)</span>
                <select
                  value={acidType}
                  onChange={(e) => {
                    setAcidType(e.target.value as TitrationAcidType);
                    resetTitration();
                  }}
                  className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                >
                  <option value="strong-hcl">Strong Acid — HCl (aq)</option>
                  <option value="weak-acetic">Weak Acid — CH₃COOH (pKa 4.74)</option>
                </select>
              </label>

              <label className="block">
                <span className="font-bold">Acid-Base Indicator</span>
                <select
                  value={indicatorId}
                  onChange={(e) => setIndicatorId(e.target.value as TitrationIndicatorId)}
                  className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                >
                  {INDICATOR_SPECS.map((ind) => (
                    <option key={ind.id} value={ind.id}>{ind.name}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-bold">Pipette Volume V_a (mL)</span>
                <select
                  value={acidVolumeMl}
                  onChange={(e) => {
                    setAcidVolumeMl(Number(e.target.value));
                    resetTitration();
                  }}
                  className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                >
                  <option value={10}>10.0 mL</option>
                  <option value={25}>25.0 mL</option>
                  <option value={50}>50.0 mL</option>
                </select>
              </label>

              <label className="block">
                <span className="font-bold">
                  {unknownMode ? 'Titrant Base [NaOH]' : 'Analyte [Acid] (M)'}
                </span>
                <select
                  value={unknownMode ? baseM : acidM}
                  onChange={(e) =>
                    unknownMode ? setBaseM(Number(e.target.value)) : setAcidM(Number(e.target.value))
                  }
                  className="mt-1 w-full rounded-xl border border-[#242A30]/20 bg-[#EFECE3] p-2 font-semibold dark:border-[#EAE6DC]/15 dark:bg-[#1B2126]"
                >
                  <option value={0.05}>0.05 M</option>
                  <option value={0.1}>0.10 M</option>
                  <option value={0.15}>0.15 M</option>
                  <option value={0.2}>0.20 M</option>
                </select>
              </label>
            </div>

            {/* Unknown Concentration Verification */}
            {unknownMode && (
              <div className="mt-3 rounded-2xl border border-[#B58261]/50 bg-[#D9D2C5]/75 p-3 text-xs dark:bg-[#1B2126]">
                <p className="font-bold text-[#8E5634] dark:text-[#D1A284]">
                  Unknown Stoichiometry Check: M_a = (M_b × V_eq) / V_a
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step={0.01}
                    placeholder="Enter M_a (e.g. 0.12)"
                    value={unknownGuess}
                    onChange={(e) => setUnknownGuess(e.target.value)}
                    className="w-40 rounded-lg border border-[#242A30]/20 bg-[#E8E4DA] px-2.5 py-1 font-mono text-xs dark:bg-[#343D43]"
                  />
                  {unknownGuess && (
                    <span className={cn('inline-flex items-center gap-1 font-bold', guessAccurate ? 'text-[#496A50] dark:text-[#9BB59F]' : 'text-[#9A4B42]')}>
                      {guessAccurate && <CheckCircle2 className="h-4 w-4" />}
                      {guessAccurate ? 'Accurate Molarity Verified!' : 'Keep refining near endpoint.'}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Dynamic pH Titration Curve */}
            <div className="mt-4 h-48 w-full rounded-2xl bg-[#EFECE3] p-2 dark:bg-[#1B2126]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={titrationCurveData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="volMl" tick={{ fontSize: 10 }} unit=" mL" />
                  <YAxis domain={[0, 14]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="pH" stroke="#718C9B" strokeWidth={2.5} dot={false} name="Flask pH" />
                  <ReferenceDot x={Math.round(baseAddedMl)} y={titration.pH} r={5} fill="#B58261" stroke="#EAE6DC" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 rounded-xl bg-[#D9D2C5]/60 p-3 text-[11px] dark:bg-[#343D43]/40">
              <p className="font-bold">
                {learningMode === 'beginner' ? 'Beginner Explanation:' : 'Thermodynamic Model & Assumptions:'}
              </p>
              <p className="mt-0.5 leading-relaxed opacity-90">
                {learningMode === 'beginner'
                  ? `Adding basic NaOH neutralizes acidic H⁺ ions inside the conical flask until moles of base equal moles of acid (Indicator: ${titration.indicatorLabel}).`
                  : `Exact charge-balance equilibria at 25 °C (Kw = 1.0×10⁻¹⁴; CH₃COOH Ka = 1.8×10⁻⁵). Assumes ideal dilute activity coefficients (γ = 1) and negligible dissolved atmospheric CO₂.`}
              </p>
            </div>
          </div>

          {/* Titration Log Table */}
          <div className="rounded-3xl border border-[#718C9B]/40 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="sv-font-display text-sm font-bold">Titration Readings Table</h3>
              <button
                type="button"
                onClick={() => {
                  const row = {
                    volMl: baseAddedMl,
                    pH: titration.pH,
                    color: titration.indicatorLabel,
                    conc: `${effectiveAcidM.toFixed(2)} M`,
                  };
                  setChemLogs((p) => [row, ...p.slice(0, 7)]);
                  recordExperimentRun('Chemistry Titration Lab', `${row.volMl} mL NaOH -> pH ${row.pH}`);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#718C9B] px-3 py-1.5 font-bold text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Log Reading
              </button>
            </div>
            <div className="mt-2.5 max-h-40 overflow-auto rounded-xl border border-[#242A30]/10 dark:border-[#EAE6DC]/15">
              {chemLogs.length === 0 ? (
                <p className="p-3 text-[11px] italic opacity-75">
                  Dispense titrant from the 3D burette stopcock or buttons and click Log Reading to build your data table.
                </p>
              ) : (
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-[#D9D2C5] dark:bg-[#1B2126]">
                    <tr>
                      <th className="p-2">V(NaOH)</th>
                      <th className="p-2">pH</th>
                      <th className="p-2">Indicator State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chemLogs.map((l, idx) => (
                      <tr key={idx} className="border-t border-[#242A30]/10 dark:border-[#EAE6DC]/10">
                        <td className="p-2 font-mono">{l.volMl.toFixed(2)} mL</td>
                        <td className="p-2 font-mono font-bold">{l.pH.toFixed(2)}</td>
                        <td className="p-2">{l.color}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
