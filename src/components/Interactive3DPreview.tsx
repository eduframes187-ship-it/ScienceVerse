import { useMemo, useState } from 'react';
import { Eye, EyeOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '../utils/cn';
import { Badge } from './Badge';

type ModelKey = 'water' | 'methane' | 'dna';

interface AtomNode {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
}

interface BondEdge {
  from: number;
  to: number;
  color?: string;
}

interface ModelSpec {
  key: ModelKey;
  title: string;
  formula: string;
  geometryNote: string;
  limitationNote: string;
  atoms: AtomNode[];
  bonds: BondEdge[];
}

function buildWaterModel(): ModelSpec {
  // O-H bond length ~ 0.96 Å scaled to 70 units; H-O-H bond angle = 104.5°
  const halfAngle = (104.5 * Math.PI) / 360;
  const bondLen = 74;
  return {
    key: 'water',
    title: 'Water Molecule (H₂O)',
    formula: 'Bent geometry · Bond angle ≈ 104.5°',
    geometryNote: 'Two lone pairs on oxygen compress the H–O–H angle below the 109.5° tetrahedral ideal.',
    limitationNote: 'Simplified ball-and-stick representation; electron clouds and hydrogen bonds are omitted.',
    atoms: [
      { id: 'O', label: 'O', x: 0, y: -12, z: 0, radius: 22, color: '#EF4444' },
      {
        id: 'H1',
        label: 'H',
        x: -Math.sin(halfAngle) * bondLen,
        y: Math.cos(halfAngle) * bondLen - 12,
        z: 0,
        radius: 13,
        color: '#E2E8F0',
      },
      {
        id: 'H2',
        label: 'H',
        x: Math.sin(halfAngle) * bondLen,
        y: Math.cos(halfAngle) * bondLen - 12,
        z: 0,
        radius: 13,
        color: '#E2E8F0',
      },
    ],
    bonds: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
    ],
  };
}

function buildMethaneModel(): ModelSpec {
  // Regular tetrahedron vertices scaled to bond length 76 units (~109.47° bond angles)
  const d = 44;
  return {
    key: 'methane',
    title: 'Methane Molecule (CH₄)',
    formula: 'Tetrahedral geometry · Bond angle ≈ 109.5°',
    geometryNote: 'Four equivalent sp³ C–H bonds point toward the vertices of a regular tetrahedron.',
    limitationNote: 'Simplified static ball-and-stick model; vibrational bond motion is not simulated.',
    atoms: [
      { id: 'C', label: 'C', x: 0, y: 0, z: 0, radius: 21, color: '#38BDF8' },
      { id: 'H1', label: 'H', x: d, y: d, z: d, radius: 13, color: '#E2E8F0' },
      { id: 'H2', label: 'H', x: -d, y: -d, z: d, radius: 13, color: '#E2E8F0' },
      { id: 'H3', label: 'H', x: -d, y: d, z: -d, radius: 13, color: '#E2E8F0' },
      { id: 'H4', label: 'H', x: d, y: -d, z: -d, radius: 13, color: '#E2E8F0' },
    ],
    bonds: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 0, to: 3 },
      { from: 0, to: 4 },
    ],
  };
}

function buildDnaHelixModel(): ModelSpec {
  const atoms: AtomNode[] = [];
  const bonds: BondEdge[] = [];
  const steps = 10;
  const r = 46;
  const pitchStep = 18;
  const startY = -((steps - 1) * pitchStep) / 2;

  for (let i = 0; i < steps; i++) {
    const theta = i * 0.62;
    const y = startY + i * pitchStep;
    const x1 = Math.cos(theta) * r;
    const z1 = Math.sin(theta) * r;
    const x2 = Math.cos(theta + Math.PI) * r;
    const z2 = Math.sin(theta + Math.PI) * r;

    const idx1 = atoms.length;
    atoms.push({ id: `A${i}`, label: i % 2 === 0 ? 'A' : 'G', x: x1, y, z: z1, radius: 8.5, color: '#22D3EE' });
    const idx2 = atoms.length;
    atoms.push({ id: `B${i}`, label: i % 2 === 0 ? 'T' : 'C', x: x2, y, z: z2, radius: 8.5, color: '#8B5CF6' });

    bonds.push({ from: idx1, to: idx2, color: 'rgba(148, 163, 184, 0.55)' });
    if (i > 0) {
      bonds.push({ from: idx1 - 2, to: idx1, color: '#22D3EE' });
      bonds.push({ from: idx2 - 2, to: idx2, color: '#8B5CF6' });
    }
  }

  return {
    key: 'dna',
    title: 'DNA Double Helix (Simplified)',
    formula: 'Antiparallel strands · Complementary A–T & G–C pairing',
    geometryNote: 'Two helical sugar-phosphate backbones linked by complementary nitrogenous base pairs.',
    limitationNote: 'Schematic projection showing 10 base-pair steps; major/minor groove asymmetry is simplified.',
    atoms,
    bonds,
  };
}

const MODELS: Record<ModelKey, ModelSpec> = {
  water: buildWaterModel(),
  methane: buildMethaneModel(),
  dna: buildDnaHelixModel(),
};

export function Interactive3DPreview({ className }: { className?: string }) {
  const [selected, setSelected] = useState<ModelKey>('water');
  const [yaw, setYaw] = useState(0.55);
  const [pitch, setPitch] = useState(0.32);
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [lastPointer, setLastPointer] = useState<{ x: number; y: number } | null>(null);

  const model = MODELS[selected];

  const projected = useMemo(() => {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const points = model.atoms.map((atom, index) => {
      // Rotate around Y then X
      const x1 = atom.x * cosY - atom.z * sinY;
      const z1 = atom.x * sinY + atom.z * cosY;
      const y2 = atom.y * cosP - z1 * sinP;
      const z2 = atom.y * sinP + z1 * cosP;

      const perspective = 320 / (320 - z2);
      return {
        index,
        atom,
        sx: 180 + x1 * perspective * zoom,
        sy: 140 + y2 * perspective * zoom,
        depth: z2,
        scale: perspective * zoom,
      };
    });

    const sortedAtoms = [...points].sort((a, b) => a.depth - b.depth);
    return { points, sortedAtoms };
  }, [model, yaw, pitch, zoom]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setLastPointer({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !lastPointer) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    setYaw((prev) => prev + dx * 0.012);
    setPitch((prev) => Math.max(-1.4, Math.min(1.4, prev + dy * 0.012)));
    setLastPointer({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => {
    setDragging(false);
    setLastPointer(null);
  };

  const handleReset = () => {
    setYaw(0.55);
    setPitch(0.32);
    setZoom(1);
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-cyan-500/20 dark:bg-[#0B1222]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select 3D preview model">
          {(
            [
              { key: 'water', label: 'H₂O Water' },
              { key: 'methane', label: 'CH₄ Methane' },
              { key: 'dna', label: 'DNA Helix' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={selected === item.key}
              onClick={() => setSelected(item.key)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                selected === item.key
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in"
            title="Zoom in"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out"
            title="Zoom out"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            aria-label={showLabels ? 'Hide labels' : 'Show labels'}
            title={showLabels ? 'Hide labels' : 'Show labels'}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {showLabels ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset 3D orientation"
            title="Reset view"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2">
          <Badge variant="cyan">Drag to Rotate</Badge>
        </div>
        <svg
          viewBox="0 0 360 280"
          className="h-64 w-full cursor-grab touch-none active:cursor-grabbing sm:h-72"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label={`Interactive 3D projection of ${model.title}`}
        >
          <defs>
            <radialGradient id="sv-viewport-glow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#0E294B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#040814" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="360" height="280" fill="url(#sv-viewport-glow)" />
          {model.bonds.map((bond, idx) => {
            const p1 = projected.points[bond.from];
            const p2 = projected.points[bond.to];
            return (
              <line
                key={`bond-${idx}`}
                x1={p1.sx}
                y1={p1.sy}
                x2={p2.sx}
                y2={p2.sy}
                stroke={bond.color ?? '#94A3B8'}
                strokeWidth={Math.max(2, 3.2 * ((p1.scale + p2.scale) / 2))}
                strokeLinecap="round"
                strokeOpacity="0.85"
              />
            );
          })}
          {projected.sortedAtoms.map(({ index, atom, sx, sy, scale }) => {
            const r = Math.max(4, atom.radius * scale);
            return (
              <g key={`atom-${index}`}>
                <circle
                  cx={sx}
                  cy={sy}
                  r={r}
                  fill={atom.color}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <circle
                  cx={sx - r * 0.28}
                  cy={sy - r * 0.28}
                  r={r * 0.28}
                  fill="#FFFFFF"
                  fillOpacity="0.45"
                />
                {showLabels && (
                  <text
                    x={sx}
                    y={sy + 3.5}
                    textAnchor="middle"
                    fontSize={Math.max(9, 10.5 * scale)}
                    fontWeight="700"
                    fill="#0F172A"
                    style={{ pointerEvents: 'none' }}
                  >
                    {atom.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{model.title}</h4>
          <span className="font-mono text-xs text-cyan-600 dark:text-cyan-400">{model.formula}</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">{model.geometryNote}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Model note: {model.limitationNote} Full WebGL Three.js explorer launches in Version 4.0.
        </p>
      </div>
    </div>
  );
}
