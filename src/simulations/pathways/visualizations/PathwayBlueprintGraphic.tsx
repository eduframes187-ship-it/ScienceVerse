import type { PathwayDefinition } from '../pathwaySchema';

/**
 * Generates an independent 16:9 SCIENCEVERSE vector architectural schematic
 * for pathways whose bespoke raster image generation is awaiting quota.
 */
export function PathwayBlueprintGraphic({ pathway }: { pathway: PathwayDefinition }) {
  const stageCount = pathway.stages.length;
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#78977D]/40 bg-[#1B2126] p-3 text-[#EAE6DC]">
      <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label={`${pathway.name} 16:9 architectural blueprint`}>
        <defs>
          <linearGradient id={`bg-${pathway.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E252A" />
            <stop offset="100%" stopColor="#26312D" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="640" height="360" rx="14" fill={`url(#bg-${pathway.id})`} />
        {/* Cellular Environment Schematic */}
        <ellipse
          cx="225"
          cy="195"
          rx="185"
          ry="112"
          fill="#242A30"
          stroke={pathway.organelleEnvironment.includes('chloroplast') ? '#588B5D' : '#8A5E42'}
          strokeWidth="3"
          strokeDasharray={pathway.organelleEnvironment === 'signalling-membrane' ? '8 5' : undefined}
        />
        <text x="26" y="34" fill="#9BB59F" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">
          SCIENCEVERSE • {pathway.catalogNumber > 0 ? `#${pathway.catalogNumber}` : 'FLAGSHIP'} • {pathway.organelleEnvironment.toUpperCase()}
        </text>
        <text x="26" y="58" fill="#EAE6DC" fontSize="18" fontWeight="800" fontFamily="Georgia, serif">
          {pathway.name.split('(')[0].trim()}
        </text>

        {/* Stage Flow Nodes inside Organelle Schematic */}
        {pathway.stages.map((st, idx) => {
          const x = 90 + (idx * 250) / Math.max(1, stageCount - 1);
          const y = 195 + (idx % 2 === 0 ? -24 : 26);
          return (
            <g key={st.id}>
              {idx > 0 && (
                <line
                  x1={90 + ((idx - 1) * 250) / Math.max(1, stageCount - 1)}
                  y1={195 + ((idx - 1) % 2 === 0 ? -24 : 26)}
                  x2={x}
                  y2={y}
                  stroke="#B58261"
                  strokeWidth="2.5"
                />
              )}
              <circle cx={x} cy={y} r="22" fill="#303C36" stroke="#78977D" strokeWidth="2.5" />
              <text x={x} y={y + 4} textAnchor="middle" fill="#EAE6DC" fontSize="12" fontWeight="800">
                {st.order}
              </text>
              <text x={x} y={y + 38} textAnchor="middle" fill="#D9D2C5" fontSize="9.5" fontWeight="600">
                {st.compartmentName}
              </text>
            </g>
          );
        })}

        {/* Right Side Info Card */}
        <rect x="435" y="72" width="182" height="248" rx="12" fill="#242A30" stroke="#78977D" strokeOpacity="0.45" />
        <text x="450" y="96" fill="#9BB59F" fontSize="11" fontWeight="700">KEY METABOLITES & ENZYMES</text>
        {pathway.metabolites.slice(0, 4).map((m, i) => (
          <text key={m.id} x="450" y={118 + i * 20} fill="#EAE6DC" fontSize="10">
            • {m.shortLabel}
          </text>
        ))}
        <text x="450" y="216" fill="#D1A284" fontSize="11" fontWeight="700">PRIMARY ENZYMES</text>
        {pathway.enzymes.slice(0, 3).map((e, i) => (
          <text key={e.id} x="450" y={238 + i * 20} fill="#C8C3B8" fontSize="10">
            ▸ {e.shortLabel}
          </text>
        ))}
        <text x="26" y="340" fill="#9CA3A8" fontSize="9.5">
          Interactive 3D Scene Active Above · Diagrammatic Architectural Reference
        </text>
      </svg>
    </div>
  );
}
