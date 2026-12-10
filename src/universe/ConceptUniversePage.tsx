import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Network } from 'lucide-react';
import { CONCEPT_GRAPH_EDGES, CONCEPT_GRAPH_NODES, type ConceptGraphNode } from './conceptGraph';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

const SUBJECT_STYLES: Record<ConceptGraphNode['subject'], { fill: string; stroke: string; pill: string }> = {
  biology: { fill: '#E1E7E0', stroke: '#4A684F', pill: 'emerald' },
  chemistry: { fill: '#DFE6EA', stroke: '#4D6A79', pill: 'cyan' },
  physics: { fill: '#EBE0D6', stroke: '#8E5E3F', pill: 'amber' },
  interdisciplinary: { fill: '#E5E2EB', stroke: '#625A7A', pill: 'violet' },
};

export function ConceptUniversePage() {
  const [filterSubject, setFilterSubject] = useState<'all' | 'biology' | 'chemistry' | 'physics'>('all');
  const [selectedId, setSelectedId] = useState<string>('node-dna');

  const selectedNode =
    CONCEPT_GRAPH_NODES.find((n) => n.id === selectedId) ?? CONCEPT_GRAPH_NODES[0];

  const connectedEdges = useMemo(
    () => CONCEPT_GRAPH_EDGES.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id),
    [selectedNode.id],
  );

  const neighborIds = useMemo(() => {
    const ids = new Set<string>([selectedNode.id]);
    for (const e of connectedEdges) {
      ids.add(e.from);
      ids.add(e.to);
    }
    return ids;
  }, [selectedNode.id, connectedEdges]);

  const visibleNodes = CONCEPT_GRAPH_NODES.filter(
    (n) => filterSubject === 'all' || n.subject === filterSubject || neighborIds.has(n.id),
  );
  const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));

  return (
    <div className="sv-grid-bg min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="violet">Concept Universe · Knowledge Graph</Badge>
            <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              Visual Scientific Knowledge Graph
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              See how Biology, Chemistry, and Physics unify across cellular pathways, molecular geometry, formulas, and
              3D simulations. Click any node to trace its links and open its learning page.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'biology', 'chemistry', 'physics'] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setFilterSubject(subj)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                  filterSubject === subj
                    ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]',
                )}
              >
                {subj === 'all' ? 'All Disciplines' : subj}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive SVG Graph Canvas */}
          <div className="overflow-x-auto rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-8">
            <svg
              viewBox="0 0 1000 540"
              className="min-w-[680px] w-full"
              role="img"
              aria-label="Interactive Concept Universe knowledge graph"
            >
              {/* Edges */}
              {CONCEPT_GRAPH_EDGES.map((edge, idx) => {
                if (!visibleNodeIds.has(edge.from) || !visibleNodeIds.has(edge.to)) return null;
                const a = CONCEPT_GRAPH_NODES.find((n) => n.id === edge.from);
                const b = CONCEPT_GRAPH_NODES.find((n) => n.id === edge.to);
                if (!a || !b) return null;
                const highlighted = edge.from === selectedNode.id || edge.to === selectedNode.id;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={`e-${idx}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={highlighted ? '#0D9488' : '#CBD5E1'}
                      strokeWidth={highlighted ? 3 : 1.6}
                      strokeDasharray={highlighted ? undefined : '4 3'}
                    />
                    {highlighted && (
                      <text
                        x={mx}
                        y={my - 6}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#0F766E"
                      >
                        {edge.relation}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {visibleNodes.map((node) => {
                const st = SUBJECT_STYLES[node.subject];
                const isSelected = node.id === selectedNode.id;
                const isNeighbor = neighborIds.has(node.id);
                const isPillar = node.kind === 'subject';
                const boxW = isPillar ? 140 : 148;
                const boxH = isPillar ? 48 : 44;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={-boxW / 2}
                      y={-boxH / 2}
                      width={boxW}
                      height={boxH}
                      rx={22}
                      fill={isSelected ? st.stroke : st.fill}
                      stroke={st.stroke}
                      strokeWidth={isSelected ? 3 : isNeighbor ? 2.2 : 1.4}
                      opacity={isNeighbor ? 1 : 0.72}
                    />
                    <text
                      textAnchor="middle"
                      y={-2}
                      fontSize="12"
                      fontWeight="700"
                      fill={isSelected ? '#FFFFFF' : '#0F172A'}
                    >
                      {node.label}
                    </text>
                    <text
                      textAnchor="middle"
                      y={13}
                      fontSize="9.5"
                      fontWeight="600"
                      fill={isSelected ? '#E2E8F0' : '#475569'}
                    >
                      {node.kind}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Concept Inspector */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    selectedNode.subject === 'biology'
                      ? 'emerald'
                      : selectedNode.subject === 'chemistry'
                        ? 'cyan'
                        : 'amber'
                  }
                  className="capitalize"
                >
                  {selectedNode.subject} · {selectedNode.kind}
                </Badge>
                <Network className="h-4 w-4 text-[#718C9B]" />
              </div>

              <h2 className="sv-font-display mt-3 text-2xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {selectedNode.label}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                {selectedNode.summary}
              </p>

              <div className="mt-5">
                <Link
                  to={selectedNode.route}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#303C36] px-5 py-2.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
                >
                  <span>Open Concept Learning Page</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
                Connected Concepts ({connectedEdges.length})
              </h3>
              <div className="mt-3 space-y-2">
                {connectedEdges.map((edge, idx) => {
                  const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
                  const other = CONCEPT_GRAPH_NODES.find((n) => n.id === otherId);
                  if (!other) return null;
                  return (
                    <button
                      key={`conn-${idx}`}
                      type="button"
                      onClick={() => setSelectedId(other.id)}
                      className="flex w-full items-center justify-between rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] px-3.5 py-2.5 text-left text-xs transition-colors hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#2C3339]"
                    >
                      <div>
                        <p className="font-bold text-[#242A30] dark:text-[#EAE6DC]">{other.label}</p>
                        <p className="text-[11px] text-[#385362] dark:text-[#9BB4C2]">{edge.relation}</p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#718C9B]" />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
