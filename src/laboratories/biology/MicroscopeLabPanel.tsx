import { lazy, Suspense, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Move,
  PlusCircle,
  RotateCcw,
  Ruler,
  Sun,
} from 'lucide-react';
import {
  computeCalibratedMeasurement,
  computeMicroscopeReadout,
  MICROSCOPE_SPECIMENS,
  type MicroscopeSpecimen,
} from '../labEngines';
import { Badge } from '../../components/Badge';
import { recordExperimentRun } from '../../passport/passportStore';
import { cn } from '../../utils/cn';

const MicroscopeBench3D = lazy(() =>
  import('./MicroscopeBench3D').then((m) => ({ default: m.MicroscopeBench3D })),
);

function SpecimenSvgGraphics({ shape, isSharp }: { shape: MicroscopeSpecimen['cellShape']; isSharp: boolean }) {
  return (
    <>
      {shape === 'rect-wall' && (
        <g>
          {[-1, 0, 1].map((col) =>
            [-1, 0].map((row) => {
              const x = 130 + col * 62;
              const y = 115 + row * 48;
              return (
                <g key={`${col}-${row}`}>
                  <rect x={x - 28} y={y - 20} width="56" height="40" rx="4" fill="#D4C293" stroke="#7A543E" strokeWidth="3.2" />
                  <circle cx={x + 14} cy={y - 6} r="6.5" fill="#7A422B" />
                  <ellipse cx={x - 6} cy={y + 4} rx="14" ry="10" fill="#E8E4DA" opacity="0.55" />
                </g>
              );
            }),
          )}
        </g>
      )}
      {shape === 'oval-membrane' && (
        <g>
          {[
            { cx: 120, cy: 112, rx: 32, ry: 22 },
            { cx: 175, cy: 142, rx: 28, ry: 24 },
            { cx: 95, cy: 158, rx: 25, ry: 18 },
          ].map((c, idx) => (
            <g key={idx}>
              <ellipse cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} fill="#B8C8D4" stroke="#46657A" strokeWidth="2.5" opacity="0.88" />
              <ellipse cx={c.cx + 4} cy={c.cy - 2} rx="8" ry="6" fill="#2A445C" />
            </g>
          ))}
        </g>
      )}
      {shape === 'filament' && (
        <g>
          <rect x="35" y="102" width="190" height="56" rx="16" fill="#D5DEC8" stroke="#4D6B4F" strokeWidth="3" />
          <line x1="100" y1="102" x2="100" y2="158" stroke="#4D6B4F" strokeWidth="2.5" />
          <line x1="165" y1="102" x2="165" y2="158" stroke="#4D6B4F" strokeWidth="2.5" />
          <path d="M 42 130 Q 68 106, 95 130 T 155 130 T 218 130" fill="none" stroke="#497D51" strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="72" cy="118" r="3" fill="#25422B" />
          <circle cx="132" cy="138" r="3" fill="#25422B" />
        </g>
      )}
      {shape === 'guard-stoma' && (
        <g>
          <ellipse cx="130" cy="130" rx="16" ry="30" fill="#242A30" />
          <path d="M 122 98 C 94 98, 94 162, 122 162 C 110 144, 110 116, 122 98 Z" fill="#6D9B6E" stroke="#304A32" strokeWidth="2.5" />
          <path d="M 138 98 C 166 98, 166 162, 138 162 C 150 144, 150 116, 138 98 Z" fill="#6D9B6E" stroke="#304A32" strokeWidth="2.5" />
          {[108, 130, 150].map((cy, i) => (
            <g key={i}>
              <circle cx="107" cy={cy} r="3" fill="#294D2B" />
              <circle cx="153" cy={cy} r="3" fill="#294D2B" />
            </g>
          ))}
        </g>
      )}
      {shape === 'ciliate' && (
        <g>
          <path d="M 75 135 C 75 95, 175 88, 192 128 C 204 156, 125 174, 75 135 Z" fill="#CBD4D0" stroke="#4A5F6B" strokeWidth="2.8" />
          <ellipse cx="128" cy="128" rx="16" ry="10" fill="#718C9B" opacity="0.8" />
          <circle cx="165" cy="126" r="7" fill="none" stroke="#B58261" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="96" cy="136" r="6" fill="none" stroke="#B58261" strokeWidth="2" strokeDasharray="3 2" />
        </g>
      )}
      {shape === 'erythrocyte' && (
        <g>
          {[
            [90, 105], [140, 115], [175, 95], [105, 150], [168, 152],
          ].map(([x, y], idx) => (
            <g key={idx}>
              <circle cx={x} cy={y} r="14" fill="#C96A62" stroke="#8F3C35" strokeWidth="2" />
              <circle cx={x} cy={y} r="6" fill="#E8A9A3" opacity="0.7" />
            </g>
          ))}
          {/* Segmented Neutrophil */}
          <circle cx="136" cy="148" r="20" fill="#D8D2DF" stroke="#82799B" strokeWidth="2" />
          <circle cx="129" cy="144" r="5" fill="#4A3B69" />
          <circle cx="141" cy="142" r="5.5" fill="#4A3B69" />
          <circle cx="137" cy="155" r="5" fill="#4A3B69" />
        </g>
      )}
      {shape === 'mitotic-root' && (
        <g>
          <rect x="88" y="88" width="84" height="84" rx="6" fill="#DECAC6" stroke="#7A543E" strokeWidth="2.8" />
          {/* Anaphase Separating Chromatids */}
          {[-14, 14].map((dy, pole) => (
            <g key={pole}>
              {[-12, 0, 12].map((dx, c) => (
                <path
                  key={c}
                  d={`M ${130 + dx - 4} ${130 + dy * 1.4} L ${130 + dx} ${130 + dy} L ${130 + dx + 4} ${130 + dy * 1.4}`}
                  fill="none"
                  stroke="#7D2938"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              ))}
            </g>
          ))}
        </g>
      )}
      {shape === 'elodea' && (
        <g>
          <rect x="65" y="92" width="130" height="76" rx="4" fill="#DCE8D6" stroke="#4D6B4F" strokeWidth="3" />
          <line x1="130" y1="92" x2="130" y2="168" stroke="#4D6B4F" strokeWidth="2.5" />
          {[
            [78, 108], [114, 114], [82, 148], [116, 152], [146, 108], [178, 122], [148, 146], [178, 154],
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="8" ry="5.5" fill="#4F8A56" stroke="#2D5432" strokeWidth="1.2" />
          ))}
        </g>
      )}
      {!isSharp && (
        <rect x="0" y="0" width="260" height="260" fill="rgba(220,220,210,0.18)" />
      )}
    </>
  );
}

export function MicroscopeLabPanel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [specimenId, setSpecimenId] = useState(MICROSCOPE_SPECIMENS[0].id);
  const [objective, setObjective] = useState<4 | 10 | 40 | 100>(10);
  const [focusOffset, setFocusOffset] = useState(0);
  const [illumination, setIllumination] = useState(82);
  const [slideX, setSlideX] = useState(0);
  const [slideY, setSlideY] = useState(0);
  const [reticleFrac, setReticleFrac] = useState(0.22);
  const [showLabels, setShowLabels] = useState(true);
  const [learningMode, setLearningMode] = useState<'beginner' | 'advanced'>('beginner');
  const [fullscreen, setFullscreen] = useState(false);
  const [bioLogs, setBioLogs] = useState<string[]>([]);

  const specimen = MICROSCOPE_SPECIMENS.find((s) => s.id === specimenId) ?? MICROSCOPE_SPECIMENS[0];
  const scopeReadout = computeMicroscopeReadout(10, objective, specimen);
  const caliper = computeCalibratedMeasurement(scopeReadout.fovUm, reticleFrac);
  const cellScale = Math.min(2.3, Math.max(0.42, objective / 22));
  const isSharp = Math.abs(focusOffset) <= 1;

  const handleReset = () => {
    setObjective(10);
    setFocusOffset(0);
    setIllumination(82);
    setSlideX(0);
    setSlideY(0);
    setReticleFrac(0.22);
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

  return (
    <section ref={containerRef} className={cn('space-y-5', fullscreen ? 'bg-[#1B2126] p-4 overflow-auto' : '')}>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 3D Compound Microscope + Ocular Field View */}
        <div className="space-y-4 rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-5 text-[#EAE6DC] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge variant="emerald">Biology Virtual Microscope Lab</Badge>
              <h2 className="sv-font-display mt-1 text-lg font-bold">
                3D Optical Stage &amp; Calibrated Ocular Reticle ({scopeReadout.totalMag}×)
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
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] px-2.5 py-1 text-xs"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle Microscope Fullscreen"
                className="rounded-lg border border-[#EAE6DC]/20 bg-[#343D43] p-1.5"
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Side-by-Side 3D Instrument + Ocular FOV */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-[290px] overflow-hidden rounded-2xl border border-[#EAE6DC]/15 bg-[#1B2126]">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-xs text-[#C8C3B8]">
                    Loading 3D Microscope Bench...
                  </div>
                }
              >
                <MicroscopeBench3D
                  objective={objective}
                  slideX={slideX}
                  slideY={slideY}
                  focusOffset={focusOffset}
                  illumination={illumination}
                  onSelectObjective={(m) => setObjective(m)}
                />
              </Suspense>
            </div>

            {/* Calibrated Ocular Field of View */}
            <div className="relative flex items-center justify-center rounded-2xl border border-[#EAE6DC]/15 bg-[#11161A] p-3">
              <svg
                viewBox="0 0 260 260"
                className="h-64 w-64 rounded-full border-4 border-[#343D43] shadow-inner"
                style={{
                  filter: `blur(${Math.abs(focusOffset) * 0.55}px) brightness(${0.45 + (illumination / 100) * 0.7})`,
                }}
                role="img"
                aria-label={`Microscope ocular view of ${specimen.name} at ${scopeReadout.totalMag}x`}
              >
                <defs>
                  <clipPath id="ocularClip">
                    <circle cx="130" cy="130" r="126" />
                  </clipPath>
                </defs>
                <circle cx="130" cy="130" r="126" fill="#F0ECE1" />
                <g clipPath="url(#ocularClip)">
                  <g
                    transform={`translate(${130 + slideX * 2.2}, ${130 + slideY * 2.2}) scale(${cellScale}) translate(-130, -130)`}
                  >
                    <SpecimenSvgGraphics shape={specimen.cellShape} isSharp={isSharp} />
                  </g>
                  {/* Calibrated Eyepiece Reticle Divisions (10 Divisions across FOV) */}
                  <line x1="20" y1="130" x2="240" y2="130" stroke="#242A30" strokeOpacity="0.45" strokeWidth="1" />
                  {Array.from({ length: 11 }).map((_, idx) => (
                    <line
                      key={idx}
                      x1={20 + idx * 22}
                      y1="125"
                      x2={20 + idx * 22}
                      y2="135"
                      stroke="#242A30"
                      strokeOpacity="0.55"
                      strokeWidth="1.2"
                    />
                  ))}
                  {/* Interactive Caliper Span Overlay */}
                  <line
                    x1="130"
                    y1="215"
                    x2={130 + reticleFrac * 180}
                    y2="215"
                    stroke="#B58261"
                    strokeWidth="2.8"
                  />
                  <rect x="122" y="220" width="95" height="18" rx="4" fill="#242A30" opacity="0.88" />
                  <text x="169" y="232" textAnchor="middle" fill="#EAE6DC" fontSize="9.5" fontWeight="700">
                    {caliper.measuredUm} µm
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <p className="rounded-xl bg-[#1B2126] px-3 py-2 text-[11px] text-[#9CA3A8]">
            <strong>Optical Disclosure:</strong> Specimen graphics use multi-scale calibrated procedural vectors tied mathematically to FOV ({scopeReadout.fovUm.toFixed(0)} µm at {scopeReadout.totalMag}×); magnification switches do not fabricate higher raw photographic pixel resolution.
          </p>

          {/* Microscope Instrument Control Strip */}
          <div className="grid gap-3 rounded-2xl bg-[#1B2126] p-4 sm:grid-cols-2">
            <div>
              <span className="text-xs font-bold text-[#9BB59F]">Objective Lens (Revolving Turret)</span>
              <div className="mt-1.5 flex gap-1.5">
                {([4, 10, 40, 100] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setObjective(m)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-bold',
                      objective === m
                        ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                        : 'border-[#EAE6DC]/15 bg-[#343D43] text-[#C8C3B8]',
                    )}
                  >
                    {m}×
                  </button>
                ))}
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs">
                  <span>Coarse / Fine Focus</span>
                  <span className="font-mono text-[#D1A284]">{isSharp ? 'Sharp Focus' : `Offset ${focusOffset}`}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  value={focusOffset}
                  onChange={(e) => setFocusOffset(Number(e.target.value))}
                  aria-label="Microscope focus adjustment"
                  className="mt-1 w-full accent-[#78977D]"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="inline-flex items-center gap-1"><Sun className="h-3 w-3 text-[#D1A284]" /> Illumination</span>
                  <span className="font-mono">{illumination}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={illumination}
                  onChange={(e) => setIllumination(Number(e.target.value))}
                  aria-label="Condenser illumination"
                  className="mt-1 w-full accent-[#B58261]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="block">
                  <span className="inline-flex items-center gap-1 text-[11px]"><Move className="h-3 w-3" /> Stage X</span>
                  <input
                    type="range"
                    min={-18}
                    max={18}
                    value={slideX}
                    onChange={(e) => setSlideX(Number(e.target.value))}
                    className="w-full accent-[#718C9B]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px]">Stage Y</span>
                  <input
                    type="range"
                    min={-18}
                    max={18}
                    value={slideY}
                    onChange={(e) => setSlideY(Number(e.target.value))}
                    className="w-full accent-[#718C9B]"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Specimen Library, Calibration Ruler, Guide & Logs */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#78977D]/45 bg-[#E8E4DA] p-5 text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <h3 className="sv-font-display text-sm font-bold">Specimen Slide Tray ({MICROSCOPE_SPECIMENS.length})</h3>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {MICROSCOPE_SPECIMENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSpecimenId(s.id)}
                  className={cn(
                    'rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition',
                    specimenId === s.id
                      ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#242A30]/15 bg-[#D9D2C5] hover:border-[#78977D] dark:border-[#EAE6DC]/15 dark:bg-[#343D43]',
                  )}
                >
                  <span className="block">{s.name.split('(')[0].trim()}</span>
                  <span className="text-[10px] opacity-75">{s.category} · {s.actualSizeUm} µm</span>
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-[#D9D2C5]/75 p-3.5 text-xs dark:bg-[#1B2126]">
              <p className="font-bold text-[#496A50] dark:text-[#9BB59F]">
                {learningMode === 'beginner' ? 'Beginner Explanation' : 'Advanced Cytology Notes'}
              </p>
              <p className="mt-1 leading-relaxed">
                {learningMode === 'beginner' ? specimen.beginnerNote : specimen.advancedNote}
              </p>
              <p className="mt-2 text-[11px] opacity-80">Staining: {specimen.staining}</p>
            </div>

            {/* Calibration Ruler */}
            <div className="mt-3 rounded-2xl border border-[#B58261]/40 bg-[#EFECE3] p-3 text-xs dark:bg-[#343D43]/40">
              <div className="flex items-center justify-between font-bold">
                <span className="inline-flex items-center gap-1"><Ruler className="h-3.5 w-3.5 text-[#B58261]" /> Caliper Micrometer</span>
                <span className="font-mono text-[#8E5634] dark:text-[#D1A284]">{caliper.measuredUm} µm</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.85}
                step={0.01}
                value={reticleFrac}
                onChange={(e) => setReticleFrac(Number(e.target.value))}
                aria-label="Micrometer caliper span"
                className="mt-1.5 w-full accent-[#B58261]"
              />
              <p className="text-[10px] opacity-75">
                FOV Diameter: {scopeReadout.fovUm.toFixed(0)} µm (1 reticle division = {caliper.ocularTickUm} µm)
              </p>
            </div>

            {/* Scientific Structure Labels */}
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Structure Identification</span>
                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#496A50] dark:text-[#9BB59F]"
                >
                  {showLabels ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {showLabels ? 'Hide' : 'Show'}
                </button>
              </div>
              {showLabels && (
                <div className="mt-1.5 space-y-1 text-[11px]">
                  {specimen.labels.map((l) => (
                    <div key={l.name} className="rounded-lg bg-[#D9D2C5]/60 px-2.5 py-1.5 dark:bg-[#343D43]/60">
                      <span className="font-bold">{l.name}:</span> {l.role}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step-by-Step Procedure & Observation History */}
          <div className="rounded-3xl border border-[#78977D]/40 bg-[#E8E4DA] p-5 text-xs text-[#242A30] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <div className="flex items-center justify-between">
              <h3 className="sv-font-display text-sm font-bold">Lab Log &amp; Observations</h3>
              <button
                type="button"
                onClick={() => {
                  const entry = `${specimen.name.split('(')[0].trim()} at ${scopeReadout.totalMag}× (FOV ${scopeReadout.fovUm.toFixed(0)} µm · Measured ${caliper.measuredUm} µm)`;
                  setBioLogs((p) => [entry, ...p.slice(0, 6)]);
                  recordExperimentRun('Biology Microscope Lab', entry);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#78977D] px-3 py-1.5 font-bold text-[#1B2126]"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Record Observation
              </button>
            </div>
            <ol className="mt-2 list-decimal space-y-0.5 pl-4 text-[11px] text-[#343D43] dark:text-[#C8C3B8]">
              <li>Start at low power (4× or 10×) to center your specimen with Stage X/Y.</li>
              <li>Dial Coarse/Fine Focus until Focus Offset reaches Sharp Focus.</li>
              <li>Calibrate cell width using the Ocular Micrometer caliper and record observations.</li>
            </ol>
            <div className="mt-2.5 space-y-1">
              {bioLogs.length === 0 ? (
                <p className="text-[11px] italic opacity-70">No logged observations yet.</p>
              ) : (
                bioLogs.map((log, i) => (
                  <p key={i} className="rounded-lg bg-[#D9D2C5] px-2.5 py-1 text-[11px] dark:bg-[#343D43]">
                    {log}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
