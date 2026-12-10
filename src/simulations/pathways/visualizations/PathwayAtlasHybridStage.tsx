import type { PathwayDefinition } from '../pathwaySchema';
import type { SelectedBioObject } from '../OrganelleBioScene3D';
import type { PathwayVisualMode } from '../learning/pathwayAtlasEngine';

interface HybridStageProps {
  pathway: PathwayDefinition;
  activeReactionIndex: number;
  selectedObject: SelectedBioObject;
  showLabels: boolean;
  isPlaying: boolean;
  onSelectObject: (obj: SelectedBioObject) => void;
  onSelectReactionIndex: (idx: number) => void;
}

/**
 * Interactive precision SVG biochemical pathway diagram used for:
 * - 'diagram' mode pathways (metabolite/enzymatic conversion clarity)
 * - 'hybrid' mode synchronized split panel alongside 3D organelle cutaway
 * - low-detail / reduced-motion accessible fallback
 */
export function PathwayAtlasHybridStage({
  pathway,
  activeReactionIndex,
  selectedObject,
  showLabels,
  isPlaying,
  onSelectObject,
  onSelectReactionIndex,
}: HybridStageProps) {
  const reactions = pathway.reactions;
  const isCyclic =
    pathway.id === 'krebs-3d' || pathway.id === 'calvin-3d' || pathway.id === 'urea-cycle-3d';
  const rxnCount = Math.max(1, reactions.length);
  const activeRxn = reactions[activeReactionIndex] ?? reactions[0];

  const getReactionXY = (idx: number): { x: number; y: number } => {
    if (isCyclic) {
      const angle = (idx / rxnCount) * Math.PI * 2 - Math.PI / 2;
      return {
        x: 340 + Math.cos(angle) * 145,
        y: 195 + Math.sin(angle) * 110,
      };
    }
    const cols = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(rxnCount * 1.4))));
    const row = Math.floor(idx / cols);
    const colInRow = idx % cols;
    const col = row % 2 === 0 ? colInRow : cols - 1 - colInRow;
    const xSpacing = cols > 1 ? 470 / (cols - 1) : 0;
    const rowsTotal = Math.ceil(rxnCount / cols);
    const ySpacing = rowsTotal > 1 ? 210 / (rowsTotal - 1) : 0;
    return {
      x: 105 + col * xSpacing,
      y: 85 + row * ySpacing,
    };
  };

  return (
    <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl border border-[#78977D]/45 bg-[#1B2126] p-3 text-[#EAE6DC]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#78977D]/50 bg-[#303C36] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C7DACB]">
            {isCyclic ? 'Cyclic Metabolic Map' : 'Precision Biochemical Map'}
          </span>
          <span className="text-xs font-semibold text-[#C8C3B8]">
            {pathway.compartments.map((c) => c.name).join(' · ')}
          </span>
        </div>
        {activeRxn && (
          <span className="font-mono text-[11px] font-semibold text-[#D1A284]">
            Step {activeRxn.stepNumber}/{reactions.length} · Click any node to inspect
          </span>
        )}
      </div>

      <svg
        viewBox="0 0 680 390"
        className="h-[360px] w-full select-none sm:h-[420px]"
        role="img"
        aria-label={`${pathway.name} interactive biochemical pathway diagram`}
      >
        <defs>
          <radialGradient id={`atlas-glow-${pathway.id}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#303C36" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1B2126" stopOpacity="0.95" />
          </radialGradient>
          <marker
            id="atlas-arrow-active"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#D1A284" />
          </marker>
          <marker
            id="atlas-arrow-muted"
            markerWidth="7"
            markerHeight="7"
            refX="5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,1 L6,3.5 L0,6 Z" fill="#78977D" />
          </marker>
        </defs>

        <rect x="4" y="4" width="672" height="382" rx="18" fill={`url(#atlas-glow-${pathway.id})`} />

        {/* Compartment Boundary Ring */}
        <ellipse
          cx="340"
          cy="195"
          rx="298"
          ry="158"
          fill="#242A30"
          fillOpacity="0.55"
          stroke={pathway.organelleEnvironment.includes('chloroplast') ? '#78977D' : '#718C9B'}
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Reaction Edges */}
        {reactions.map((rxn, idx) => {
          const nextIdx = (idx + 1) % rxnCount;
          if (!isCyclic && idx === rxnCount - 1) return null;
          const p1 = getReactionXY(idx);
          const p2 = getReactionXY(nextIdx);
          const isCurrent = idx === activeReactionIndex;
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          const enzyme = pathway.enzymes.find((e) => e.id === rxn.enzymeId);
          return (
            <g key={`edge-${rxn.id}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isCurrent ? '#D1A284' : '#78977D'}
                strokeWidth={isCurrent ? 3.2 : 1.75}
                strokeOpacity={isCurrent ? 0.95 : 0.45}
                markerEnd={isCurrent ? 'url(#atlas-arrow-active)' : 'url(#atlas-arrow-muted)'}
              />
              {showLabels && enzyme && (
                <g
                  className="cursor-pointer"
                  onClick={() => {
                    onSelectReactionIndex(idx);
                    onSelectObject({ type: 'enzyme', id: enzyme.id });
                  }}
                >
                  <rect
                    x={midX - 42}
                    y={midY - 10}
                    width="84"
                    height="18"
                    rx="9"
                    fill={
                      selectedObject?.type === 'enzyme' && selectedObject.id === enzyme.id
                        ? '#B58261'
                        : '#2C343A'
                    }
                    stroke={isCurrent ? '#D1A284' : '#586670'}
                    strokeWidth="1"
                  />
                  <text
                    x={midX}
                    y={midY + 2}
                    textAnchor="middle"
                    fill="#EAE6DC"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {enzyme.shortLabel.slice(0, 14)}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Reaction & Primary Substrate/Product Nodes */}
        {reactions.map((rxn, idx) => {
          const { x, y } = getReactionXY(idx);
          const isCurrent = idx === activeReactionIndex;
          const primaryMetId = rxn.productIds[0] ?? rxn.reactantIds[0];
          const primaryMet = pathway.metabolites.find((m) => m.id === primaryMetId);
          const isMetSelected =
            selectedObject?.type === 'metabolite' && selectedObject.id === primaryMetId;

          return (
            <g
              key={rxn.id}
              className="cursor-pointer"
              onClick={() => {
                onSelectReactionIndex(idx);
                if (primaryMet) {
                  onSelectObject({ type: 'metabolite', id: primaryMet.id });
                }
              }}
            >
              {isCurrent && isPlaying && (
                <circle
                  cx={x}
                  cy={y}
                  r="26"
                  fill="none"
                  stroke="#D1A284"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                  opacity="0.7"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isCurrent ? 21 : 17}
                fill={
                  isMetSelected
                    ? '#B58261'
                    : isCurrent
                      ? '#303C36'
                      : '#242A30'
                }
                stroke={isCurrent ? '#D1A284' : '#78977D'}
                strokeWidth={isCurrent ? 2.8 : 1.6}
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fill="#EAE6DC"
                fontSize={isCurrent ? '11.5' : '10'}
                fontWeight="800"
              >
                {rxn.stepNumber}
              </text>

              {showLabels && (
                <g>
                  <rect
                    x={x - 54}
                    y={y + 23}
                    width="108"
                    height="26"
                    rx="7"
                    fill="#161B1F"
                    fillOpacity="0.9"
                    stroke={isCurrent ? '#D1A284' : '#404A52'}
                    strokeWidth="0.8"
                  />
                  <text
                    x={x}
                    y={y + 34}
                    textAnchor="middle"
                    fill="#EAE6DC"
                    fontSize="8.8"
                    fontWeight="700"
                  >
                    {(primaryMet?.shortLabel ?? rxn.title).slice(0, 18)}
                  </text>
                  <text
                    x={x}
                    y={y + 44}
                    textAnchor="middle"
                    fill="#9BB59F"
                    fontSize="7.5"
                  >
                    {(primaryMet?.formula || rxn.cofactorsOut[0] || rxn.direction).slice(0, 18)}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Bottom Cofactor Legend */}
        <text x="20" y="376" fill="#B8B2A6" fontSize="9" fontWeight="600">
          {pathway.overallEquation.slice(0, 95)}
        </text>
      </svg>
    </div>
  );
}

export function PathwayCardThumbnail({
  pathway,
  visualMode,
}: {
  pathway: PathwayDefinition;
  visualMode: PathwayVisualMode;
}) {
  const isChloroplast = pathway.organelleEnvironment.includes('chloroplast');
  const isGenetics =
    pathway.organelleEnvironment === 'dna-replication-fork' ||
    pathway.organelleEnvironment === 'transcription-splice' ||
    pathway.organelleEnvironment === 'ribosome-er-golgi';

  const strokeAccent = isChloroplast ? '#78977D' : isGenetics ? '#82799B' : '#B58261';
  const nodeCount = Math.min(5, Math.max(3, pathway.stages.length));

  return (
    <div className="relative h-20 w-full overflow-hidden rounded-xl border border-[#3D464E] bg-[#1E2429]">
      <svg viewBox="0 0 220 80" className="h-full w-full" aria-hidden="true">
        <ellipse
          cx="110"
          cy="42"
          rx="94"
          ry="31"
          fill="#242A30"
          stroke={strokeAccent}
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
        {Array.from({ length: nodeCount }).map((_, idx) => {
          const x = 42 + (idx * 136) / Math.max(1, nodeCount - 1);
          const y = 42 + (idx % 2 === 0 ? -9 : 9);
          return (
            <g key={idx}>
              {idx > 0 && (
                <line
                  x1={42 + ((idx - 1) * 136) / Math.max(1, nodeCount - 1)}
                  y1={42 + ((idx - 1) % 2 === 0 ? -9 : 9)}
                  x2={x}
                  y2={y}
                  stroke={strokeAccent}
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                />
              )}
              <circle cx={x} cy={y} r="7.5" fill="#303C36" stroke={strokeAccent} strokeWidth="1.4" />
            </g>
          );
        })}
      </svg>
      <span className="absolute right-2 top-1.5 rounded-full bg-[#242A30]/90 px-2 py-0.5 text-[9px] font-bold text-[#D9D2C5] ring-1 ring-[#EAE6DC]/15">
        {visualMode === 'full-3d' ? '3D' : visualMode === 'hybrid' ? '3D + Map' : 'Diagram'}
      </span>
    </div>
  );
}
