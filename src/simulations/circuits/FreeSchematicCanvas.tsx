import { useRef, useState } from 'react';
import {
  getComponentTerminals,
  type CircuitWire,
  type FreeCircuitSolveResult,
  type FreeComponentType,
  type PlacedCircuitComponent,
  type TerminalPoint,
} from './freeCircuitSolver';

interface FreeSchematicCanvasProps {
  components: PlacedCircuitComponent[];
  wires: CircuitWire[];
  result: FreeCircuitSolveResult;
  selectedId: string | null;
  pendingTerminal: TerminalPoint | null;
  wireToolActive: boolean;
  electronFlow: boolean;
  paused?: boolean;
  showVoltages?: boolean;
  onSelectComponent: (id: string | null) => void;
  onMoveComponent: (id: string, x: number, y: number) => void;
  onClickTerminal: (terminal: TerminalPoint) => void;
  onDeleteWire: (wireId: string) => void;
  onToggleSwitch: (id: string) => void;
  onDropNewType?: (type: FreeComponentType, x: number, y: number) => void;
}

const SVG_W = 900;
const SVG_H = 480;

function snapGrid(v: number): number {
  return Math.round(v / 16) * 16;
}

function ComponentSymbol({
  comp,
  active,
  currentA,
  powerW,
  fuseBlown,
}: {
  comp: PlacedCircuitComponent;
  active: boolean;
  currentA: number;
  powerW: number;
  fuseBlown?: boolean;
}) {
  const stroke = active ? '#D1A284' : '#E8E4DA';

  switch (comp.type) {
    case 'battery':
      return (
        <g>
          <line x1="-36" y1="0" x2="-8" y2="0" stroke={stroke} strokeWidth="2.2" />
          <line x1="-8" y1="-15" x2="-8" y2="15" stroke="#B97C72" strokeWidth="3.5" />
          <line x1="8" y1="-8" x2="8" y2="8" stroke="#718C9B" strokeWidth="2.4" />
          <line x1="8" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
          <text x="-15" y="-17" fill="#B97C72" fontSize="10" fontWeight="700">+</text>
        </g>
      );
    case 'dc-supply':
      return (
        <g>
          <line x1="-36" y1="0" x2="-16" y2="0" stroke={stroke} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="16" fill="#242A30" stroke="#B58261" strokeWidth="2.2" />
          <text x="0" y="3.5" textAnchor="middle" fill="#EAE6DC" fontSize="10" fontWeight="700">DC</text>
          <line x1="16" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'resistor':
      return (
        <polyline
          points="-36,0 -22,0 -16,-9 -8,9 0,-9 8,9 16,-9 22,0 36,0"
          fill="none"
          stroke={stroke}
          strokeWidth="2.2"
        />
      );
    case 'potentiometer':
      return (
        <g>
          <polyline
            points="-36,0 -22,0 -16,-9 -8,9 0,-9 8,9 16,-9 22,0 36,0"
            fill="none"
            stroke="#718C9B"
            strokeWidth="2.2"
          />
          <line x1="0" y1="-24" x2="0" y2="-10" stroke="#D1A284" strokeWidth="2.2" />
          <polygon points="-4,-14 4,-14 0,-8" fill="#D1A284" />
        </g>
      );
    case 'led':
      return (
        <g>
          <line x1="-36" y1="0" x2="-12" y2="0" stroke={stroke} strokeWidth="2.2" />
          <polygon
            points="-12,-11 -12,11 10,0"
            fill={active && Math.abs(currentA) > 0.002 ? '#78977D' : '#343D43'}
            stroke="#8AB792"
            strokeWidth="2"
          />
          <line x1="10" y1="-11" x2="10" y2="11" stroke="#8AB792" strokeWidth="2.6" />
          <line x1="10" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
          {active && Math.abs(currentA) > 0.002 && (
            <circle cx="0" cy="0" r="20" fill="rgba(120,151,125,0.25)" stroke="none" />
          )}
        </g>
      );
    case 'bulb':
      return (
        <g>
          <line x1="-36" y1="0" x2="-15" y2="0" stroke={stroke} strokeWidth="2.2" />
          <circle
            cx="0"
            cy="0"
            r="15"
            fill={powerW > 0.02 ? 'rgba(209,162,132,0.36)' : '#242A30'}
            stroke={powerW > 0.02 ? '#D1A284' : '#C8C3B8'}
            strokeWidth="2.2"
          />
          <line x1="-9" y1="-9" x2="9" y2="9" stroke="#C8C3B8" strokeWidth="1.8" />
          <line x1="-9" y1="9" x2="9" y2="-9" stroke="#C8C3B8" strokeWidth="1.8" />
          <line x1="15" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'switch':
      return (
        <g>
          <line x1="-36" y1="0" x2="-14" y2="0" stroke={stroke} strokeWidth="2.2" />
          <circle cx="-14" cy="0" r="3" fill="#B58261" />
          <line
            x1="-14"
            y1="0"
            x2="13"
            y2={comp.closed ? 0 : -14}
            stroke={comp.closed ? '#78977D' : '#B97C72'}
            strokeWidth="2.8"
          />
          <circle cx="14" cy="0" r="3" fill="#B58261" />
          <line x1="14" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'capacitor':
      return (
        <g>
          <line x1="-36" y1="0" x2="-5" y2="0" stroke={stroke} strokeWidth="2.2" />
          <line x1="-5" y1="-13" x2="-5" y2="13" stroke={comp.discharging ? '#D1A284' : '#718C9B'} strokeWidth="3" />
          <line x1="5" y1="-13" x2="5" y2="13" stroke={comp.discharging ? '#D1A284' : '#718C9B'} strokeWidth="3" />
          <line x1="5" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'diode':
      return (
        <g>
          <line x1="-36" y1="0" x2="-10" y2="0" stroke={stroke} strokeWidth="2.2" />
          <polygon points="-10,-10 -10,10 10,0" fill={active ? '#B58261' : '#343D43'} stroke={stroke} strokeWidth="2" />
          <line x1="10" y1="-10" x2="10" y2="10" stroke={stroke} strokeWidth="2.4" />
          <line x1="10" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'transistor':
      return (
        <g>
          <circle cx="4" cy="0" r="20" fill="#242A30" stroke={active ? '#78977D' : '#718C9B'} strokeWidth="2" />
          {/* Base B (-34,0) to base bar (-5,-10..+10) */}
          <line x1="-34" y1="0" x2="-5" y2="0" stroke={stroke} strokeWidth="2.2" />
          <line x1="-5" y1="-11" x2="-5" y2="11" stroke="#D1A284" strokeWidth="3" />
          {/* Collector C (26,-24) */}
          <line x1="-5" y1="-5" x2="26" y2="-24" stroke={stroke} strokeWidth="2.2" />
          {/* Emitter E (26,+24) with NPN outward arrow */}
          <line x1="-5" y1="5" x2="26" y2="24" stroke={stroke} strokeWidth="2.2" />
          <polygon points="10,10 16,18 6,16" fill="#D1A284" />
          <text x="13" y="-17" fill="#9AA3A8" fontSize="8">C</text>
          <text x="13" y="25" fill="#9AA3A8" fontSize="8">E</text>
          <text x="-26" y="-5" fill="#9AA3A8" fontSize="8">B</text>
        </g>
      );
    case 'ammeter':
    case 'voltmeter':
    case 'multimeter': {
      const letter = comp.type === 'ammeter' ? 'A' : comp.type === 'voltmeter' ? 'V' : comp.multimeterMode ?? 'V';
      return (
        <g>
          <line x1="-36" y1="0" x2="-15" y2="0" stroke={stroke} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="15" fill="#242A30" stroke="#718C9B" strokeWidth="2.4" />
          <text x="0" y="4" textAnchor="middle" fill="#EAE6DC" fontSize="12" fontWeight="700">{letter}</text>
          <line x1="15" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    }
    case 'fuse':
      return (
        <g>
          <line x1="-36" y1="0" x2="-16" y2="0" stroke={stroke} strokeWidth="2.2" />
          <rect
            x="-16"
            y="-7"
            width="32"
            height="14"
            rx="4"
            fill={fuseBlown ? 'rgba(185,124,114,0.22)' : '#242A30'}
            stroke={fuseBlown ? '#B97C72' : '#D1A284'}
            strokeWidth="2"
          />
          {!fuseBlown && <line x1="-12" y1="0" x2="12" y2="0" stroke="#D1A284" strokeWidth="1.8" />}
          <line x1="16" y1="0" x2="36" y2="0" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'junction':
      return (
        <g>
          <line x1="-22" y1="0" x2="22" y2="0" stroke={stroke} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="6.5" fill="#B58261" stroke="#E8E4DA" strokeWidth="1.5" />
        </g>
      );
    case 'ground':
      return (
        <g>
          <line x1="0" y1="-18" x2="0" y2="0" stroke="#78977D" strokeWidth="2.4" />
          <line x1="-14" y1="0" x2="14" y2="0" stroke="#78977D" strokeWidth="2.6" />
          <line x1="-9" y1="6" x2="9" y2="6" stroke="#78977D" strokeWidth="2.4" />
          <line x1="-4" y1="12" x2="4" y2="12" stroke="#78977D" strokeWidth="2.2" />
        </g>
      );
  }
}

export function FreeSchematicCanvas({
  components,
  wires,
  result,
  selectedId,
  pendingTerminal,
  wireToolActive,
  electronFlow,
  paused,
  showVoltages = true,
  onSelectComponent,
  onMoveComponent,
  onClickTerminal,
  onDeleteWire,
  onToggleSwitch,
  onDropNewType,
}: FreeSchematicCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [panning, setPanning] = useState<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(
    null,
  );
  const [cursorPt, setCursorPt] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const viewW = SVG_W / zoom;
  const viewH = SVG_H / zoom;
  const viewOriginX = (SVG_W - viewW) / 2 - pan.x;
  const viewOriginY = (SVG_H - viewH) / 2 - pan.y;

  const clientToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 450, y: 240 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.max(40, Math.min(860, viewOriginX + ((clientX - rect.left) / rect.width) * viewW)),
      y: Math.max(40, Math.min(440, viewOriginY + ((clientY - rect.top) / rect.height) * viewH)),
    };
  };

  const viewBoxStr = `${viewOriginX} ${viewOriginY} ${viewW} ${viewH}`;

  const terminalLookup = new Map<string, TerminalPoint>();
  for (const comp of components) {
    for (const term of getComponentTerminals(comp)) {
      terminalLookup.set(`${comp.id}:${term.termIndex}`, term);
    }
  }

  // Highlight any net currently active via pending wire terminal or selected component
  const highlightedNets = new Set<string>();
  if (pendingTerminal) {
    const net = result.terminalNets[`${pendingTerminal.compId}:${pendingTerminal.termIndex}`];
    if (net) highlightedNets.add(net);
  } else if (selectedId) {
    for (const tid of [0, 1, 2]) {
      const net = result.terminalNets[`${selectedId}:${tid}`];
      if (net) highlightedNets.add(net);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#343D43] bg-[#1F252A]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#343D43] bg-[#242A30] px-4 py-2 text-xs text-[#C8C3B8]">
        <span>
          {wireToolActive || pendingTerminal
            ? pendingTerminal
              ? `Wiring from ${pendingTerminal.compId} (${pendingTerminal.name}) — click destination terminal`
              : 'Wire Mode: Click any glowing brass terminal dot to start a conductor wire'
            : 'Drag background to pan • Wheel/+/- to zoom • Drag components • Click wire to remove'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}
            className="rounded border border-[#4A555D] px-2 py-0.5 text-[#E8E4DA] hover:bg-[#343D43]"
          >
            −
          </button>
          <span className="min-w-[44px] text-center font-mono text-[11px]">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
            className="rounded border border-[#4A555D] px-2 py-0.5 text-[#E8E4DA] hover:bg-[#343D43]"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="rounded border border-[#4A555D] px-2 py-0.5 text-[#E8E4DA] hover:bg-[#343D43]"
          >
            Reset View
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={viewBoxStr}
        className="h-[460px] w-full touch-none select-none cursor-grab active:cursor-grabbing"
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.12 : -0.12;
          setZoom((z) => Math.max(0.65, Math.min(1.8, +(z + delta).toFixed(2))));
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const droppedType = e.dataTransfer.getData('text/circuit-component') as FreeComponentType;
          if (droppedType && onDropNewType) {
            const pt = clientToSvg(e.clientX, e.clientY);
            onDropNewType(droppedType, snapGrid(pt.x), snapGrid(pt.y));
          }
        }}
        onPointerDown={(e) => {
          if (e.target === svgRef.current || (e.target as SVGElement).dataset?.bg === '1') {
            onSelectComponent(null);
            setPanning({ startX: e.clientX, startY: e.clientY, origPanX: pan.x, origPanY: pan.y });
          }
        }}
        onPointerMove={(e) => {
          if (panning) {
            const rect = svgRef.current?.getBoundingClientRect();
            const scale = rect ? viewW / rect.width : 1;
            setPan({
              x: panning.origPanX + (e.clientX - panning.startX) * scale,
              y: panning.origPanY + (e.clientY - panning.startY) * scale,
            });
            return;
          }
          const pt = clientToSvg(e.clientX, e.clientY);
          setCursorPt(pt);
          if (draggingId) {
            onMoveComponent(draggingId, snapGrid(pt.x), snapGrid(pt.y));
          }
        }}
        onPointerUp={() => {
          setDraggingId(null);
          setPanning(null);
        }}
      >
        <defs>
          <pattern id="sv-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(200,195,184,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect data-bg="1" x="-500" y="-500" width={SVG_W + 1000} height={SVG_H + 1000} fill="url(#sv-grid)" />

        {/* Wires with connection highlighting and motion beads */}
        {wires.map((w) => {
          const a = terminalLookup.get(`${w.fromCompId}:${w.fromTerm}`);
          const b = terminalLookup.get(`${w.toCompId}:${w.toTerm}`);
          if (!a || !b) return null;
          const midX = (a.x + b.x) / 2;
          const wt = result.wireResults[w.id];
          const active = Boolean(wt?.active);
          const isHighlightedNet = wt ? highlightedNets.has(wt.netRoot) : false;
          const flowSign = (wt?.currentA ?? 0) >= 0 ? 1 : -1;
          const dir = flowSign * (electronFlow ? -1 : 1);
          const forwardPath = `M ${a.x} ${a.y} L ${midX} ${a.y} L ${midX} ${b.y} L ${b.x} ${b.y}`;
          const reversePath = `M ${b.x} ${b.y} L ${midX} ${b.y} L ${midX} ${a.y} L ${a.x} ${a.y}`;
          const beadDur = Math.max(0.55, Math.min(2.6, 1.35 / Math.max(0.08, Math.abs(wt?.currentA ?? 0.1) * 4)));

          return (
            <g
              key={w.id}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteWire(w.id);
              }}
            >
              <path d={forwardPath} fill="none" stroke="transparent" strokeWidth="12" />
              <path
                d={forwardPath}
                fill="none"
                stroke={isHighlightedNet ? '#8AB792' : active ? '#B58261' : '#718C9B'}
                strokeWidth={isHighlightedNet ? '4' : active ? '3' : '2.2'}
                strokeLinejoin="round"
              />
              {active && !paused && (
                <circle r="3.4" fill={electronFlow ? '#7BA3B5' : '#D1A284'}>
                  <animateMotion dur={`${beadDur}s`} repeatCount="indefinite" path={dir >= 0 ? forwardPath : reversePath} />
                </circle>
              )}
              <title>Click wire to remove</title>
            </g>
          );
        })}

        {/* Pending dashed preview wire */}
        {pendingTerminal && cursorPt && (
          <line
            x1={pendingTerminal.x}
            y1={pendingTerminal.y}
            x2={cursorPt.x}
            y2={cursorPt.y}
            stroke="#D1A284"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
        )}

        {/* Placed Components */}
        {components.map((c) => {
          const isSelected = selectedId === c.id;
          const telemetry = result.componentResults[c.id];
          const terms = getComponentTerminals(c);

          return (
            <g key={c.id}>
              <g
                transform={`translate(${c.x}, ${c.y}) rotate(${c.rotationDeg})`}
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSelectComponent(c.id);
                  if (!wireToolActive) setDraggingId(c.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (c.type === 'switch') onToggleSwitch(c.id);
                }}
              >
                {isSelected && (
                  <rect
                    x="-42"
                    y="-28"
                    width="84"
                    height="56"
                    rx="8"
                    fill="rgba(181,130,97,0.12)"
                    stroke="#B58261"
                    strokeDasharray="4 3"
                  />
                )}
                <ComponentSymbol
                  comp={c}
                  active={Boolean(telemetry?.active)}
                  currentA={telemetry?.currentA ?? 0}
                  powerW={telemetry?.powerW ?? 0}
                  fuseBlown={telemetry?.fuseBlown}
                />
              </g>

              <text x={c.x} y={c.y + 34} textAnchor="middle" fill="#E8E4DA" fontSize="10.5" fontWeight="600">
                {c.label}
              </text>
              <text
                x={c.x}
                y={c.y - 30}
                textAnchor="middle"
                fill={telemetry?.fuseBlown ? '#B97C72' : '#9AA3A8'}
                fontSize="9.5"
                fontFamily="ui-monospace, monospace"
              >
                {telemetry ? telemetry.stateSummary : ''}
              </text>

              {terms.map((t) => {
                const isPending =
                  pendingTerminal?.compId === c.id && pendingTerminal.termIndex === t.termIndex;
                const netRoot = result.terminalNets[`${c.id}:${t.termIndex}`];
                const isNetHighlighted = netRoot ? highlightedNets.has(netRoot) : false;
                const nodeV = result.netVoltages[`${c.id}:${t.termIndex}`];
                return (
                  <g
                    key={t.termIndex}
                    className="cursor-crosshair"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClickTerminal(t);
                    }}
                  >
                    <circle
                      cx={t.x}
                      cy={t.y}
                      r={isPending ? 8 : isNetHighlighted ? 7 : 6}
                      fill={isPending ? '#D1A284' : isNetHighlighted ? '#8AB792' : '#B58261'}
                      stroke="#242A30"
                      strokeWidth="1.8"
                    />
                    {showVoltages && nodeV !== undefined && Number.isFinite(nodeV) && (
                      <text
                        x={t.x}
                        y={t.y - 10}
                        textAnchor="middle"
                        fill="#78977D"
                        fontSize="8.5"
                        fontFamily="ui-monospace, monospace"
                      >
                        {nodeV.toFixed(1)}V
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
