import { useRef, useState } from 'react';
import type { OpticsSimulationInput, OpticsSimulationResult } from './opticsEngine';

interface OpticsRayDiagram2DProps {
  input: OpticsSimulationInput;
  result: OpticsSimulationResult;
  showRays: boolean;
  onChangeObjectPos: (cm: number) => void;
  onChangeElementPos: (cm: number) => void;
  onChangeScreenPos: (cm: number) => void;
}

const SVG_W = 900;
const SVG_H = 380;
const AXIS_Y = 190;
const CM_MIN = 0;
const CM_MAX = 160;

function cmToSvgX(cm: number): number {
  return 32 + ((cm - CM_MIN) / (CM_MAX - CM_MIN)) * (SVG_W - 64);
}

function svgXToCm(px: number): number {
  const cm = CM_MIN + ((px - 32) / (SVG_W - 64)) * (CM_MAX - CM_MIN);
  return Math.max(CM_MIN + 2, Math.min(CM_MAX - 2, Math.round(cm)));
}

function hToSvgY(hCm: number): number {
  return AXIS_Y - hCm * 10;
}

export function OpticsRayDiagram2D({
  input,
  result,
  showRays,
  onChangeObjectPos,
  onChangeElementPos,
  onChangeScreenPos,
}: OpticsRayDiagram2DProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<'object' | 'element' | 'screen' | null>(null);

  const clientToCm = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return 80;
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * SVG_W;
    return svgXToCm(px);
  };

  const elemX = cmToSvgX(input.elementPosCm);
  const objX = input.isInfinityObject ? cmToSvgX(8) : cmToSvgX(input.objectPosCm);
  const scrX = cmToSvgX(input.screenPosCm);
  const isLens = input.elementKind === 'convex-lens' || input.elementKind === 'concave-lens';

  return (
    <div className="overflow-hidden rounded-2xl border border-[#343D43] bg-[#1D2328]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#343D43] bg-[#242A30] px-4 py-2 text-xs text-[#C8C3B8]">
        <span>
          Drag the <strong className="text-[#D1A284]">Object</strong>,{' '}
          <strong className="text-[#718C9B]">Lens/Mirror</strong>, or{' '}
          <strong className="text-[#78977D]">Screen</strong> directly along the 0–160 cm bench scale.
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10.5px]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-3 bg-[#D1A284]" /> Incident
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-3 bg-[#78977D]" /> Reflected
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-3 bg-[#7BA3B5]" /> Refracted
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-0.5 w-3 border-t-2 border-dashed border-[#82799B]" /> Virtual Ext
          </span>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="h-[360px] w-full touch-none select-none"
        onPointerMove={(e) => {
          if (!dragging) return;
          const cm = clientToCm(e.clientX);
          if (dragging === 'object') {
            onChangeObjectPos(Math.min(input.elementPosCm - 4, Math.max(4, cm)));
          } else if (dragging === 'element') {
            onChangeElementPos(Math.max(input.objectPosCm + 6, Math.min(132, cm)));
          } else if (dragging === 'screen') {
            onChangeScreenPos(cm);
          }
        }}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
      >
        {/* Principal Axis */}
        <line x1="20" y1={AXIS_Y} x2={SVG_W - 20} y2={AXIS_Y} stroke="#4C5861" strokeWidth="1.5" strokeDasharray="6 4" />

        {/* Graduated Optical Bench Ruler */}
        <rect x="28" y={SVG_H - 42} width={SVG_W - 56} height="22" rx="4" fill="#2B333A" stroke="#434E56" />
        {Array.from({ length: 17 }).map((_, i) => {
          const cm = i * 10;
          const tx = cmToSvgX(cm);
          return (
            <g key={cm}>
              <line x1={tx} y1={SVG_H - 42} x2={tx} y2={SVG_H - 33} stroke="#C8C3B8" strokeWidth="1.2" />
              <text x={tx} y={SVG_H - 25} textAnchor="middle" fill="#C8C3B8" fontSize="9.5" fontFamily="monospace">
                {cm}
              </text>
            </g>
          );
        })}

        {/* Focal & Curvature Ticks */}
        {[
          { label: 'F1', cm: result.focalPointsCm.F1, col: '#B58261' },
          { label: result.isMirror ? 'C' : '2F1', cm: result.focalPointsCm.C1, col: '#78977D' },
          ...(result.focalPointsCm.F2 !== undefined
            ? [{ label: 'F2', cm: result.focalPointsCm.F2, col: '#B58261' }]
            : []),
          ...(result.focalPointsCm.C2 !== undefined
            ? [{ label: '2F2', cm: result.focalPointsCm.C2, col: '#78977D' }]
            : []),
        ].map((fpt) => {
          if (fpt.cm < 0 || fpt.cm > 160) return null;
          const fx = cmToSvgX(fpt.cm);
          return (
            <g key={fpt.label}>
              <circle cx={fx} cy={AXIS_Y} r="4.5" fill={fpt.col} />
              <text x={fx} y={AXIS_Y + 18} textAnchor="middle" fill={fpt.col} fontSize="11" fontWeight="700">
                {fpt.label}
              </text>
            </g>
          );
        })}

        {/* Dynamic Rays */}
        {showRays &&
          result.rays.map((ray) => {
            const color =
              ray.kind === 'incident'
                ? '#D1A284'
                : ray.kind === 'reflected'
                  ? '#78977D'
                  : ray.kind === 'refracted'
                    ? '#7BA3B5'
                    : ray.kind === 'extension'
                      ? '#82799B'
                      : '#B58261';
            return (
              <line
                key={ray.id}
                x1={cmToSvgX(ray.p1.x)}
                y1={hToSvgY(ray.p1.y)}
                x2={cmToSvgX(ray.p2.x)}
                y2={hToSvgY(ray.p2.y)}
                stroke={color}
                strokeWidth={ray.kind === 'raybox' ? '1.3' : '2.1'}
                strokeDasharray={ray.dashed ? '6 4' : undefined}
                opacity={ray.kind === 'raybox' ? 0.72 : 0.95}
              />
            );
          })}

        {/* Draggable Optical Element */}
        <g
          transform={`translate(${elemX}, ${AXIS_Y}) rotate(${input.tiltDeg})`}
          className="cursor-ew-resize"
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging('element');
          }}
        >
          {isLens ? (
            input.elementKind === 'convex-lens' ? (
              <path
                d="M 0 -105 Q 24 0 0 105 Q -24 0 0 -105 Z"
                fill="rgba(123,163,181,0.28)"
                stroke="#7BA3B5"
                strokeWidth="2.4"
              />
            ) : (
              <path
                d="M -14 -105 Q 4 0 -14 105 L 14 105 Q -4 0 14 -105 Z"
                fill="rgba(123,163,181,0.28)"
                stroke="#7BA3B5"
                strokeWidth="2.4"
              />
            )
          ) : input.elementKind === 'concave-mirror' ? (
            <>
              <path d="M -8 -105 Q 18 0 -8 105" fill="none" stroke="#E8E4DA" strokeWidth="4" />
              <path d="M -4 -105 Q 22 0 -4 105" fill="none" stroke="#5A636A" strokeWidth="3" strokeDasharray="3 3" />
            </>
          ) : (
            <>
              <path d="M 8 -105 Q -18 0 8 105" fill="none" stroke="#E8E4DA" strokeWidth="4" />
              <path d="M 12 -105 Q -14 0 12 105" fill="none" stroke="#5A636A" strokeWidth="3" strokeDasharray="3 3" />
            </>
          )}
          <text x="0" y="-116" textAnchor="middle" fill="#7BA3B5" fontSize="11" fontWeight="700">
            {isLens ? 'O' : 'P'} ({input.elementPosCm}cm)
          </text>
        </g>

        {/* Draggable Object Arrow */}
        <g
          className="cursor-ew-resize"
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging('object');
          }}
        >
          <line
            x1={objX}
            y1={AXIS_Y}
            x2={objX}
            y2={hToSvgY(input.objectHeightCm)}
            stroke="#D1A284"
            strokeWidth="3.5"
          />
          <polygon
            points={`${objX - 6},${hToSvgY(input.objectHeightCm) + 10} ${objX + 6},${hToSvgY(input.objectHeightCm) + 10} ${objX},${hToSvgY(input.objectHeightCm)}`}
            fill="#D1A284"
          />
          <text x={objX} y={hToSvgY(input.objectHeightCm) - 10} textAnchor="middle" fill="#D1A284" fontSize="11" fontWeight="700">
            {input.isInfinityObject ? 'Obj @ ∞' : `Object`}
          </text>
        </g>

        {/* Formed Image Arrow */}
        {result.imageBenchPosCm !== null &&
          result.imageHeightCm !== null &&
          result.imageBenchPosCm > -20 &&
          result.imageBenchPosCm < 180 && (
            <g>
              <line
                x1={cmToSvgX(result.imageBenchPosCm)}
                y1={AXIS_Y}
                x2={cmToSvgX(result.imageBenchPosCm)}
                y2={hToSvgY(result.imageHeightCm)}
                stroke={result.nature === 'Virtual' ? '#82799B' : '#78977D'}
                strokeWidth="3"
                strokeDasharray={result.nature === 'Virtual' ? '5 3' : undefined}
              />
              <text
                x={cmToSvgX(result.imageBenchPosCm)}
                y={hToSvgY(result.imageHeightCm) + (result.imageHeightCm >= 0 ? -10 : 18)}
                textAnchor="middle"
                fill={result.nature === 'Virtual' ? '#A49BC0' : '#8AB792'}
                fontSize="11"
                fontWeight="700"
              >
                {result.nature} Img
              </text>
            </g>
          )}

        {/* Draggable Screen Marker */}
        <g
          className="cursor-ew-resize"
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging('screen');
          }}
        >
          <rect x={scrX - 4} y={AXIS_Y - 82} width="8" height="164" rx="2" fill="#E8E4DA" opacity="0.88" />
          <text x={scrX} y={AXIS_Y + 98} textAnchor="middle" fill="#E8E4DA" fontSize="10.5" fontWeight="700">
            Screen ({input.screenPosCm}cm)
          </text>
        </g>
      </svg>
    </div>
  );
}
