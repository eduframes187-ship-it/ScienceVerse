import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Info } from 'lucide-react';
import {
  computeSnellsRefraction,
  G_SI,
  simulateFreeFall,
  simulateNewtonsLaw,
  simulatePendulumAndShm,
  simulateProjectile,
  simulateWave,
} from './physicsSimEngines';
import { MathFormula } from '../components/MathFormula';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const Wave3DInterference = lazy(() =>
  import('./Wave3DInterference').then((m) => ({ default: m.Wave3DInterference })),
);

type SimTab = 'projectile' | 'freefall' | 'newton' | 'pendulum' | 'wave' | 'optics';

const SIM_TABS: Array<{ id: SimTab; label: string }> = [
  { id: 'projectile', label: 'Projectile Motion' },
  { id: 'freefall', label: 'Free Fall' },
  { id: 'newton', label: 'Newton’s Laws' },
  { id: 'pendulum', label: 'Pendulum & SHM' },
  { id: 'wave', label: 'Wave Propagation' },
  { id: 'optics', label: 'Optics & Lenses' },
];

export function PhysicsSimCentrePage() {
  const [tab, setTab] = useState<SimTab>('projectile');

  // Projectile
  const [v0, setV0] = useState(25);
  const [angle, setAngle] = useState(45);

  // Free fall
  const [fallHeight, setFallHeight] = useState(50);
  const [gravity, setGravity] = useState(G_SI);

  // Newton's law
  const [massKg, setMassKg] = useState(5);
  const [appliedN, setAppliedN] = useState(30);
  const [muK, setMuK] = useState(0.2);

  // Pendulum
  const [lengthM, setLengthM] = useState(1.2);
  const [ampDeg, setAmpDeg] = useState(12);

  // Wave
  const [waveAmp, setWaveAmp] = useState(1.0);
  const [waveFreq, setWaveFreq] = useState(2.0);
  const [wavelength, setWavelength] = useState(3.0);
  const [sourceSeparation, setSourceSeparation] = useState(2.4);

  // Optics & Lenses
  const [n1, setN1] = useState(1.0);
  const [n2, setN2] = useState(1.5);
  const [incDeg, setIncDeg] = useState(35);
  const [lensFocal, setLensFocal] = useState(15);
  const [lensDo, setLensDo] = useState(30);

  const proj = useMemo(() => simulateProjectile(v0, angle), [v0, angle]);
  const fall = useMemo(() => simulateFreeFall(fallHeight, gravity), [fallHeight, gravity]);
  const newton = useMemo(() => simulateNewtonsLaw(massKg, appliedN, muK), [massKg, appliedN, muK]);
  const shm = useMemo(() => simulatePendulumAndShm(lengthM, ampDeg), [lengthM, ampDeg]);
  const wave = useMemo(() => simulateWave(waveAmp, waveFreq, wavelength), [waveAmp, waveFreq, wavelength]);
  const snell = useMemo(() => computeSnellsRefraction(n1, n2, incDeg), [n1, n2, incDeg]);

  const lensInvDi = 1 / lensFocal - 1 / lensDo;
  const lensDi = Math.abs(lensInvDi) < 1e-6 ? null : 1 / lensInvDi;

  return (
    <div className="sv-physics-wash min-h-screen">
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="violet">Version 5.0 · Physics Simulation Centre</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
            Interactive Physics Simulations
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#464D53] dark:text-[#C5BFB3]">
            Adjust physical parameters and inspect live graphs, SI equations, and explicit model assumptions.
          </p>
        </div>

        <Link
          to="/simulations/circuits"
          className="rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-500/20 dark:text-violet-300"
        >
          Open Interactive Circuit Builder →
        </Link>
      </div>

      {/* Simulation Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Physics simulations">
        {SIM_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
              tab === t.id
                ? 'border-violet-500 bg-violet-600 text-white'
                : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] hover:bg-[#E8E4DA] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PROJECTILE MOTION */}
      {tab === 'projectile' && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30] lg:col-span-8">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
              <Activity className="h-4 w-4 text-[#718C9B]" />
              <span>Projectile Trajectory y(x)</span>
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={proj.points}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="x" unit=" m" tick={{ fontSize: 11 }} />
                  <YAxis unit=" m" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="y" stroke="#22D3EE" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-xl bg-[#E8E4DA] p-3 dark:bg-[#1E2328]">
                <p className="text-[#525960]">Range (R)</p>
                <p className="font-mono text-base font-bold text-[#385362] dark:text-[#9BB4C2]">
                  {proj.range.toFixed(2)} m
                </p>
              </div>
              <div className="rounded-xl bg-[#E8E4DA] p-3 dark:bg-[#1E2328]">
                <p className="text-[#525960]">Max Height (H)</p>
                <p className="font-mono text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  {proj.maxHeight.toFixed(2)} m
                </p>
              </div>
              <div className="rounded-xl bg-[#E8E4DA] p-3 dark:bg-[#1E2328]">
                <p className="text-[#525960]">Flight Time (T)</p>
                <p className="font-mono text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  {proj.tFlight.toFixed(2)} s
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
            <MathFormula tex={String.raw`y(x) = x\tan\theta - \frac{g x^2}{2 v_0^2 \cos^2\theta}`} displayMode />
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold">
                <span>Launch Speed (v₀)</span>
                <span className="font-mono">{v0} m/s</span>
              </label>
              <input type="range" min={5} max={60} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold">
                <span>Launch Angle (θ)</span>
                <span className="font-mono">{angle}°</span>
              </label>
              <input type="range" min={5} max={85} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
            </div>
            <p className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Assumes flat terrain, uniform g = 9.80665 m/s², and negligible air resistance.</span>
            </p>
          </div>
        </section>
      )}

      {/* FREE FALL */}
      {tab === 'freefall' && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30] lg:col-span-8">
            <h2 className="mb-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">Height y(t) & Speed v(t)</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={fall.points}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="t" unit=" s" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="height" name="Height (m)" stroke="#22D3EE" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="speed" name="Speed (m/s)" stroke="#8B5CF6" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-[#464D53] dark:text-[#C5BFB3]">
              Impact Time: <strong className="font-mono">{fall.impactTime.toFixed(2)} s</strong> · Impact Speed:{' '}
              <strong className="font-mono">{fall.impactSpeed.toFixed(2)} m/s</strong>
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
            <MathFormula tex={String.raw`y(t) = h_0 - \tfrac{1}{2}gt^2, \quad v(t) = gt`} displayMode />
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold">
                <span>Initial Height (h₀)</span>
                <span className="font-mono">{fallHeight} m</span>
              </label>
              <input type="range" min={5} max={200} value={fallHeight} onChange={(e) => setFallHeight(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Gravitational Field (g)</label>
              <select
                value={gravity}
                onChange={(e) => setGravity(Number(e.target.value))}
                className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 text-xs dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
              >
                <option value={G_SI}>Earth (9.81 m/s²)</option>
                <option value={1.62}>Moon (1.62 m/s²)</option>
                <option value={3.72}>Mars (3.72 m/s²)</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* NEWTON'S LAWS */}
      {tab === 'newton' && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30] lg:col-span-8">
            <h2 className="mb-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">Velocity vs Time under Friction</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={newton.points}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="t" unit=" s" tick={{ fontSize: 11 }} />
                  <YAxis unit=" m/s" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="velocity" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-[#464D53] dark:text-[#C5BFB3]">
              Kinetic Friction: <strong className="font-mono">{newton.frictionMax.toFixed(2)} N</strong> · Net Force:{' '}
              <strong className="font-mono">{newton.netForce.toFixed(2)} N</strong> · Acceleration:{' '}
              <strong className="font-mono text-[#385362] dark:text-[#9BB4C2]">{newton.accel.toFixed(2)} m/s²</strong>
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
            <MathFormula tex={String.raw`a = \frac{\max(0,\, F_{\text{app}} - \mu_k mg)}{m}`} displayMode />
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold"><span>Mass (m)</span><span className="font-mono">{massKg} kg</span></label>
              <input type="range" min={1} max={30} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold"><span>Applied Force (F)</span><span className="font-mono">{appliedN} N</span></label>
              <input type="range" min={0} max={100} value={appliedN} onChange={(e) => setAppliedN(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold"><span>Friction Coeff (μ_k)</span><span className="font-mono">{muK}</span></label>
              <input type="range" min={0} max={0.8} step={0.05} value={muK} onChange={(e) => setMuK(Number(e.target.value))} className="w-full" />
            </div>
          </div>
        </section>
      )}

      {/* PENDULUM & SHM */}
      {tab === 'pendulum' && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30] lg:col-span-8">
            <h2 className="mb-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">Simple Pendulum Angular Oscillation θ(t)</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={shm.points}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="t" unit=" s" tick={{ fontSize: 11 }} />
                  <YAxis unit="°" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="angleDeg" stroke="#10B981" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-[#464D53] dark:text-[#C5BFB3]">
              Period (T): <strong className="font-mono">{shm.period.toFixed(3)} s</strong> · Frequency (f):{' '}
              <strong className="font-mono">{shm.frequency.toFixed(3)} Hz</strong>
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
            <MathFormula tex={String.raw`T = 2\pi\sqrt{\frac{L}{g}}`} displayMode />
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold"><span>String Length (L)</span><span className="font-mono">{lengthM} m</span></label>
              <input type="range" min={0.2} max={4} step={0.1} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs font-semibold"><span>Small-Angle Amplitude (θ₀)</span><span className="font-mono">{ampDeg}°</span></label>
              <input type="range" min={2} max={15} step={1} value={ampDeg} onChange={(e) => setAmpDeg(Number(e.target.value))} className="w-full" />
            </div>
            <p className="text-xs text-[#525960] dark:text-[#ABA599]">
              Small-angle SHM approximation holds accurately within ~15° of equilibrium.
            </p>
          </div>
        </section>
      )}

      {/* WAVE PROPAGATION & 3D INTERFERENCE */}
      {tab === 'wave' && (
        <section className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <Suspense
                fallback={
                  <div className="flex h-[380px] items-center justify-center rounded-3xl bg-[#08122E] text-xs text-cyan-200">
                    Loading 3D Wave Interference Studio…
                  </div>
                }
              >
                <Wave3DInterference
                  frequencyHz={waveFreq}
                  sourceSeparation={sourceSeparation}
                  amplitude={waveAmp}
                />
              </Suspense>

              <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30]">
                <h2 className="mb-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  1D Harmonic Wave Profile y(x)
                </h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={wave.points}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="x" unit=" m" tick={{ fontSize: 11 }} />
                      <YAxis domain={[-2.2, 2.2]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="y" stroke="#38BDF8" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-3 text-xs text-[#464D53] dark:text-[#C5BFB3]">
                  Wave Speed (v = fλ):{' '}
                  <strong className="font-mono text-[#385362] dark:text-[#9BB4C2]">
                    {wave.speed.toFixed(2)} m/s
                  </strong>
                </p>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
              <MathFormula
                tex={String.raw`y(x) = A\sin\left(\frac{2\pi x}{\lambda}\right), \quad v = f\lambda`}
                displayMode
              />
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Amplitude (A)</span>
                  <span className="font-mono">{waveAmp} m</span>
                </label>
                <input
                  type="range"
                  min={0.3}
                  max={1.8}
                  step={0.1}
                  value={waveAmp}
                  onChange={(e) => setWaveAmp(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Frequency (f)</span>
                  <span className="font-mono">{waveFreq} Hz</span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.25}
                  value={waveFreq}
                  onChange={(e) => setWaveFreq(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Wavelength (λ)</span>
                  <span className="font-mono">{wavelength} m</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={wavelength}
                  onChange={(e) => setWavelength(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 flex justify-between text-xs font-semibold">
                  <span>2-Source Separation (d)</span>
                  <span className="font-mono">{sourceSeparation.toFixed(1)} m</span>
                </label>
                <input
                  type="range"
                  min={0.8}
                  max={4.0}
                  step={0.2}
                  value={sourceSeparation}
                  onChange={(e) => setSourceSeparation(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* OPTICS: REFLECTION, REFRACTION & THIN LENS */}
      {tab === 'optics' && (
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Snell's Law Interactive */}
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30]">
            <h2 className="text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">Reflection & Snell’s Law Refraction</h2>
            <div className="rounded-xl bg-slate-950 p-3">
              <svg viewBox="0 0 320 200" className="w-full" role="img" aria-label="Interactive Snell law refraction ray diagram">
                <rect width="320" height="200" fill="#040814" rx="10" />
                <rect x="10" y="100" width="300" height="90" fill="#0C4A6E" fillOpacity="0.45" />
                <line x1="10" y1="100" x2="310" y2="100" stroke="#38BDF8" strokeWidth="1.5" />
                <line x1="160" y1="15" x2="160" y2="185" stroke="#64748B" strokeDasharray="4 4" />
                {/* Incident Ray */}
                <line
                  x1={160 - 80 * Math.sin((incDeg * Math.PI) / 180)}
                  y1={100 - 80 * Math.cos((incDeg * Math.PI) / 180)}
                  x2="160"
                  y2="100"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                />
                {/* Reflected Ray */}
                <line
                  x1="160"
                  y1="100"
                  x2={160 + 80 * Math.sin((incDeg * Math.PI) / 180)}
                  y2={100 - 80 * Math.cos((incDeg * Math.PI) / 180)}
                  stroke="#F472B6"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
                {/* Refracted Ray */}
                {!snell.totalInternalReflection && snell.refractedDeg !== null && (
                  <line
                    x1="160"
                    y1="100"
                    x2={160 + 80 * Math.sin((snell.refractedDeg * Math.PI) / 180)}
                    y2={100 + 80 * Math.cos((snell.refractedDeg * Math.PI) / 180)}
                    stroke="#22D3EE"
                    strokeWidth="2.5"
                  />
                )}
              </svg>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="font-semibold">n₁ ({n1.toFixed(2)})</label>
                <input type="range" min={1.0} max={2.0} step={0.05} value={n1} onChange={(e) => setN1(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="font-semibold">n₂ ({n2.toFixed(2)})</label>
                <input type="range" min={1.0} max={2.0} step={0.05} value={n2} onChange={(e) => setN2(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="font-semibold">θ₁ ({incDeg}°)</label>
                <input type="range" min={5} max={85} step={1} value={incDeg} onChange={(e) => setIncDeg(Number(e.target.value))} className="w-full" />
              </div>
            </div>
            <p className="text-xs text-[#464D53] dark:text-[#C5BFB3]">
              {snell.totalInternalReflection
                ? `Total Internal Reflection! (Critical angle = ${snell.criticalDeg}°)`
                : `Refracted angle θ₂ = ${snell.refractedDeg}° · Reflected angle = ${snell.reflectedDeg}°`}
            </p>
          </div>

          {/* Thin Lens Diagram */}
          <div className="space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-violet-500/20 dark:bg-[#242A30]">
            <h2 className="text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">Thin Converging Lens Ray Diagram</h2>
            <div className="rounded-xl bg-slate-950 p-3">
              <svg viewBox="0 0 320 200" className="w-full" role="img" aria-label="Interactive thin lens ray diagram">
                <rect width="320" height="200" fill="#040814" rx="10" />
                <line x1="10" y1="100" x2="310" y2="100" stroke="#64748B" strokeWidth="1.2" />
                <ellipse cx="160" cy="100" rx="8" ry="62" fill="#0EA5E9" fillOpacity="0.25" stroke="#38BDF8" strokeWidth="2" />
                <line x1={160 - lensDo * 2} y1="100" x2={160 - lensDo * 2} y2="62" stroke="#34D399" strokeWidth="3" />
                {lensDi !== null && lensDi > 0 && (
                  <>
                    <line x1={160 - lensDo * 2} y1="62" x2="160" y2="62" stroke="#FBBF24" strokeWidth="1.5" />
                    <line x1="160" y1="62" x2={Math.min(305, 160 + lensDi * 2)} y2={100 + 38 * (lensDi / lensDo)} stroke="#FBBF24" strokeWidth="1.5" />
                    <line x1={160 - lensDo * 2} y1="62" x2={Math.min(305, 160 + lensDi * 2)} y2={100 + 38 * (lensDi / lensDo)} stroke="#F472B6" strokeWidth="1.5" />
                    <line
                      x1={Math.min(305, 160 + lensDi * 2)}
                      y1="100"
                      x2={Math.min(305, 160 + lensDi * 2)}
                      y2={100 + 38 * (lensDi / lensDo)}
                      stroke="#F87171"
                      strokeWidth="3"
                    />
                  </>
                )}
              </svg>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold">Focal Length f ({lensFocal} cm)</label>
                <input type="range" min={8} max={30} value={lensFocal} onChange={(e) => setLensFocal(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="font-semibold">Object Distance d₀ ({lensDo} cm)</label>
                <input type="range" min={10} max={60} value={lensDo} onChange={(e) => setLensDo(Number(e.target.value))} className="w-full" />
              </div>
            </div>
            <p className="text-xs text-[#464D53] dark:text-[#C5BFB3]">
              {lensDi === null
                ? 'Object at focal point → image at infinity.'
                : `Image distance dᵢ = ${lensDi.toFixed(1)} cm (${lensDi > 0 ? 'Real & Inverted' : 'Virtual & Upright'})`}
            </p>
          </div>
        </section>
      )}
    </div>
    </div>
  );
}
