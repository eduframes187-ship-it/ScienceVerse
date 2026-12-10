import type { TopicDiagramId } from '../types/science';

export function TopicDiagram({
  diagramId,
  caption,
}: {
  diagramId: TopicDiagramId;
  caption?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-4 dark:border-cyan-500/20">
      <div className="mx-auto max-w-xl">
        {diagramId === 'eukaryotic-cell' && (
          <svg viewBox="0 0 420 230" className="w-full" role="img" aria-label="Simplified eukaryotic cell diagram">
            <rect width="420" height="230" fill="#040814" rx="12" />
            {/* Plasma Membrane */}
            <ellipse cx="210" cy="115" rx="165" ry="92" fill="#0F172A" stroke="#22D3EE" strokeWidth="3" />
            {/* Nucleus */}
            <circle cx="155" cy="112" r="42" fill="#312E81" stroke="#8B5CF6" strokeWidth="2.5" />
            <circle cx="155" cy="112" r="14" fill="#6366F1" />
            <text x="155" y="142" textAnchor="middle" fill="#E0E7FF" fontSize="10" fontWeight="700">Nucleus</text>
            {/* ER */}
            <path d="M 197 92 Q 225 90 220 115 Q 215 135 196 135" fill="none" stroke="#38BDF8" strokeWidth="3" />
            <text x="234" y="96" fill="#BAE6FD" fontSize="9">ER</text>
            {/* Mitochondrion */}
            <ellipse cx="290" cy="88" rx="34" ry="16" fill="#7F1D1D" stroke="#F87171" strokeWidth="2" />
            <path d="M 264 88 Q 275 80 285 88 Q 295 96 305 88 Q 312 83 316 88" fill="none" stroke="#FCA5A5" strokeWidth="1.5" />
            <text x="290" y="114" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontWeight="700">Mitochondrion</text>
            {/* Golgi */}
            <path d="M 255 145 Q 285 138 310 148 M 258 154 Q 285 147 307 157" fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round" />
            <text x="282" y="172" textAnchor="middle" fill="#6EE7B7" fontSize="9" fontWeight="700">Golgi Apparatus</text>
            {/* Ribosomes */}
            <circle cx="95" cy="85" r="3" fill="#FBBF24" />
            <circle cx="106" cy="155" r="3" fill="#FBBF24" />
            <circle cx="235" cy="165" r="3" fill="#FBBF24" />
            <text x="95" y="75" textAnchor="middle" fill="#FDE68A" fontSize="9">Ribosomes</text>
            <text x="210" y="18" textAnchor="middle" fill="#67E8F9" fontSize="10">Plasma Membrane (Phospholipid Bilayer)</text>
          </svg>
        )}

        {diagramId === 'dna-central-dogma' && (
          <svg viewBox="0 0 420 190" className="w-full" role="img" aria-label="Central Dogma flow diagram">
            <rect width="420" height="190" fill="#040814" rx="12" />
            <rect x="28" y="65" width="95" height="62" rx="10" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
            <text x="75" y="92" textAnchor="middle" fill="#67E8F9" fontSize="12" fontWeight="700">DNA</text>
            <text x="75" y="110" textAnchor="middle" fill="#94A3B8" fontSize="9">Replication</text>
            <text x="145" y="88" textAnchor="middle" fill="#38BDF8" fontSize="14">→</text>
            <text x="145" y="106" textAnchor="middle" fill="#BAE6FD" fontSize="8">Transcription</text>
            <rect x="168" y="65" width="95" height="62" rx="10" fill="#0F172A" stroke="#3B82F6" strokeWidth="2" />
            <text x="215" y="92" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="700">mRNA</text>
            <text x="215" y="110" textAnchor="middle" fill="#94A3B8" fontSize="9">Codons (A,U,G,C)</text>
            <text x="285" y="88" textAnchor="middle" fill="#A78BFA" fontSize="14">→</text>
            <text x="285" y="106" textAnchor="middle" fill="#DDD6FE" fontSize="8">Translation</text>
            <rect x="308" y="65" width="95" height="62" rx="10" fill="#0F172A" stroke="#8B5CF6" strokeWidth="2" />
            <text x="355" y="92" textAnchor="middle" fill="#C4B5FD" fontSize="12" fontWeight="700">Protein</text>
            <text x="355" y="110" textAnchor="middle" fill="#94A3B8" fontSize="9">Polypeptide Chain</text>
          </svg>
        )}

        {diagramId === 'cellular-respiration-flow' && (
          <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Cellular respiration stages diagram">
            <rect width="420" height="200" fill="#040814" rx="12" />
            {[
              { x: 75, t: '1. Glycolysis', sub: 'Cytosol · 2 ATP', c: '#10B981' },
              { x: 210, t: '2. Krebs Cycle', sub: 'Matrix · NADH/FADH₂', c: '#06B6D4' },
              { x: 345, t: '3. ETC + ATP Synth.', sub: 'Inner Memb. · O₂→H₂O', c: '#8B5CF6' },
            ].map((s, i) => (
              <g key={s.t}>
                <rect x={s.x - 56} y="65" width="112" height="72" rx="10" fill="#0F172A" stroke={s.c} strokeWidth="2" />
                <text x={s.x} y="95" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700">{s.t}</text>
                <text x={s.x} y="115" textAnchor="middle" fill={s.c} fontSize="9">{s.sub}</text>
                {i < 2 && <text x={s.x + 67} y="104" textAnchor="middle" fill="#94A3B8" fontSize="14">→</text>}
              </g>
            ))}
          </svg>
        )}

        {diagramId === 'photosynthesis-calvin' && (
          <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Photosynthesis light and Calvin cycle diagram">
            <rect width="420" height="200" fill="#040814" rx="12" />
            <rect x="35" y="55" width="150" height="90" rx="12" fill="#064E3B" fillOpacity="0.4" stroke="#10B981" strokeWidth="2" />
            <text x="110" y="83" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">Light Reactions</text>
            <text x="110" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="9">Thylakoid · H₂O → O₂</text>
            <text x="110" y="122" textAnchor="middle" fill="#FDE68A" fontSize="9">Produces ATP + NADPH</text>
            <text x="210" y="104" textAnchor="middle" fill="#22D3EE" fontSize="15">→</text>
            <rect x="235" y="55" width="150" height="90" rx="12" fill="#1E3A8A" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
            <text x="310" y="83" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">Calvin Cycle</text>
            <text x="310" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="9">Stroma · CO₂ Fixation</text>
            <text x="310" y="122" textAnchor="middle" fill="#6EE7B7" fontSize="9">Produces G3P / Glucose</text>
          </svg>
        )}

        {diagramId === 'atomic-orbitals' && (
          <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Ionic vs covalent bonding comparison">
            <rect width="420" height="200" fill="#040814" rx="12" />
            <rect x="30" y="45" width="165" height="110" rx="12" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
            <text x="112" y="72" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">Ionic Bond (NaCl)</text>
            <circle cx="80" cy="112" r="16" fill="#0284C7" />
            <text x="80" y="116" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="700">Na⁺</text>
            <circle cx="145" cy="112" r="20" fill="#059669" />
            <text x="145" y="116" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="700">Cl⁻</text>
            <rect x="225" y="45" width="165" height="110" rx="12" fill="#0F172A" stroke="#8B5CF6" strokeWidth="2" />
            <text x="307" y="72" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="700">Covalent Bond (H₂)</text>
            <circle cx="288" cy="112" r="22" fill="#7C3AED" fillOpacity="0.3" stroke="#A78BFA" strokeWidth="2" />
            <circle cx="326" cy="112" r="22" fill="#7C3AED" fillOpacity="0.3" stroke="#A78BFA" strokeWidth="2" />
            <text x="307" y="116" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">Shared e⁻</text>
          </svg>
        )}

        {diagramId === 'acid-base-ph-scale' && (
          <svg viewBox="0 0 420 150" className="w-full" role="img" aria-label="pH scale 0 to 14 diagram">
            <rect width="420" height="150" fill="#040814" rx="12" />
            <defs>
              <linearGradient id="sv-ph-bar" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="50%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <rect x="35" y="55" width="350" height="24" rx="8" fill="url(#sv-ph-bar)" />
            <text x="40" y="102" fill="#FCA5A5" fontSize="10" fontWeight="700">pH 0 (Acidic)</text>
            <text x="210" y="102" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">pH 7 (Neutral @ 25 °C)</text>
            <text x="380" y="102" textAnchor="end" fill="#C4B5FD" fontSize="10" fontWeight="700">pH 14 (Basic)</text>
          </svg>
        )}

        {diagramId === 'free-body-forces' && (
          <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Free body diagram showing normal, gravity, and applied force">
            <rect width="420" height="200" fill="#040814" rx="12" />
            <line x1="60" y1="145" x2="360" y2="145" stroke="#64748B" strokeWidth="2" />
            <rect x="175" y="95" width="70" height="50" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <text x="210" y="124" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">m</text>
            {/* Forces */}
            <line x1="210" y1="95" x2="210" y2="38" stroke="#34D399" strokeWidth="3" />
            <text x="220" y="48" fill="#6EE7B7" fontSize="10">Normal (N)</text>
            <line x1="210" y1="145" x2="210" y2="188" stroke="#F87171" strokeWidth="3" />
            <text x="220" y="182" fill="#FCA5A5" fontSize="10">Weight (mg)</text>
            <line x1="245" y1="120" x2="325" y2="120" stroke="#22D3EE" strokeWidth="3" />
            <text x="285" y="112" textAnchor="middle" fill="#67E8F9" fontSize="10">F_net = ma</text>
          </svg>
        )}

        {diagramId === 'wave-refraction' && (
          <svg viewBox="0 0 420 200" className="w-full" role="img" aria-label="Snell law refraction diagram">
            <rect width="420" height="200" fill="#040814" rx="12" />
            <rect x="20" y="100" width="380" height="80" fill="#0C4A6E" fillOpacity="0.4" />
            <line x1="20" y1="100" x2="400" y2="100" stroke="#38BDF8" strokeWidth="2" />
            <line x1="210" y1="25" x2="210" y2="175" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="115" y1="30" x2="210" y2="100" stroke="#FBBF24" strokeWidth="2.5" />
            <line x1="210" y1="100" x2="265" y2="170" stroke="#22D3EE" strokeWidth="2.5" />
            <text x="120" y="75" fill="#FDE68A" fontSize="10">n₁ (θ₁)</text>
            <text x="255" y="145" fill="#67E8F9" fontSize="10">n₂ &gt; n₁ (θ₂ &lt; θ₁)</text>
          </svg>
        )}
      </div>
      {caption && <figcaption className="mt-3 text-center text-xs text-slate-300">{caption}</figcaption>}
    </figure>
  );
}
