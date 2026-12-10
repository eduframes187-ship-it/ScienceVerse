import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  getComponentTerminals,
  type CircuitWire,
  type FreeCircuitSolveResult,
  type PlacedCircuitComponent,
} from './freeCircuitSolver';

interface FreeBench3DSceneProps {
  components: PlacedCircuitComponent[];
  wires: CircuitWire[];
  result: FreeCircuitSolveResult;
  selectedId: string | null;
  electronFlow: boolean;
  paused?: boolean;
  showLabels?: boolean;
  lowDetail?: boolean;
  onSelectComponent: (id: string) => void;
  onToggleSwitch: (id: string) => void;
}

class Bench3DBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Converts 2D workspace coordinate (40..860 x 40..440) onto the 3D breadboard plane. */
function toWorld(x: number, y: number): [number, number] {
  return [(x - 450) / 86, (y - 240) / 86];
}

function MeterReadoutTag({
  title,
  value,
  position,
  accent,
}: {
  title: string;
  value: string;
  position: [number, number, number];
  accent?: string;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 84;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(26, 32, 37, 0.94)';
      ctx.strokeStyle = accent ?? '#718C9B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#B8C2C7';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title.slice(0, 22), canvas.width / 2, 28);

      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 24px ui-monospace, monospace';
      ctx.fillText(value.slice(0, 18), canvas.width / 2, 58);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [title, value, accent]);

  return (
    <sprite position={position} scale={[1.18, 0.36, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function WireCurrentParticles({
  curvePoints,
  currentA,
  electronFlow,
  paused,
  lowDetail,
}: {
  curvePoints: THREE.Vector3[];
  currentA: number;
  electronFlow: boolean;
  paused?: boolean;
  lowDetail?: boolean;
}) {
  const count = lowDetail ? 2 : 4;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const phaseRef = useRef(0);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(curvePoints), [curvePoints]);

  useFrame((_, delta) => {
    const absI = Math.abs(currentA);
    if (absI < 0.0004) return;
    const sign = (currentA >= 0 ? 1 : -1) * (electronFlow ? -1 : 1);
    const speed = Math.min(0.65, 0.14 + Math.min(absI, 1.5) * 0.34);
    if (!paused) {
      phaseRef.current += delta * speed * sign;
    }
    const tBase = phaseRef.current;

    for (let i = 0; i < count; i += 1) {
      const mesh = refs.current[i];
      if (!mesh) continue;
      let u = (tBase + i / count) % 1;
      if (u < 0) u += 1;
      const pt = curve.getPointAt(u);
      mesh.position.copy(pt);
    }
  });

  if (Math.abs(currentA) < 0.0004) return null;

  return (
    <group>
      {Array.from({ length: count }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial
            color={electronFlow ? '#7BA3B5' : '#D1A284'}
            emissive={electronFlow ? '#3D6475' : '#9B6542'}
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}
    </group>
  );
}

function ComponentMesh3D({
  comp,
  currentA,
  voltageDropV,
  powerW,
  fuseBlown,
  selected,
  showLabels,
  onSelect,
  onToggleSwitch,
}: {
  comp: PlacedCircuitComponent;
  currentA: number;
  voltageDropV: number;
  powerW: number;
  fuseBlown?: boolean;
  selected: boolean;
  showLabels?: boolean;
  onSelect: () => void;
  onToggleSwitch: () => void;
}) {
  const [wx, wz] = toWorld(comp.x, comp.y);
  const rotY = (-comp.rotationDeg * Math.PI) / 180;
  const absI = Math.abs(currentA);
  const absV = Math.abs(voltageDropV);

  const highlightRing = selected ? (
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.38, 0.44, 32]} />
      <meshBasicMaterial color="#B58261" />
    </mesh>
  ) : null;

  const badgeAccent =
    comp.type === 'battery' || comp.type === 'dc-supply'
      ? '#B58261'
      : comp.type === 'ammeter' || comp.type === 'voltmeter' || comp.type === 'multimeter'
        ? '#718C9B'
        : '#78977D';

  const readoutText = useMemo(() => {
    if (comp.type === 'ammeter') return `${absI.toFixed(3)} A`;
    if (comp.type === 'voltmeter') return `${absV.toFixed(2)} V`;
    if (comp.type === 'multimeter') {
      if (comp.multimeterMode === 'A') return `${absI.toFixed(3)} A`;
      if (comp.multimeterMode === 'Ω') {
        return absI > 1e-5 ? `${(absV / absI).toFixed(1)} Ω` : 'OPEN';
      }
      return `${absV.toFixed(2)} V`;
    }
    if (comp.type === 'dc-supply' || comp.type === 'battery') return `${comp.voltageV.toFixed(1)} V`;
    if (comp.type === 'fuse') return fuseBlown ? 'BLOWN' : `${(comp.fuseRatingA ?? 1.5).toFixed(1)} A`;
    if (comp.type === 'switch') return comp.closed ? 'CLOSED' : 'OPEN';
    if (comp.type === 'capacitor') {
      return `${comp.discharging ? 'DISCH' : 'CHG'} ${Math.round(comp.capacitanceUf ?? 100)}µF`;
    }
    if (comp.type === 'transistor') {
      return absI > 0.0005 ? `ON Ic=${absI.toFixed(3)}A` : 'CUTOFF';
    }
    return absI > 0.0005 ? `${absI.toFixed(2)} A` : `${Math.round(comp.resistanceOhm)} Ω`;
  }, [comp, absI, absV, fuseBlown]);

  return (
    <group
      position={[wx, 0, wz]}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (comp.type === 'switch') {
          onToggleSwitch();
        }
        onSelect();
      }}
    >
      {highlightRing}

      {/* Terminal pins aligned with 2D schematic terminals */}
      {comp.type === 'transistor' ? (
        <>
          <mesh position={[0.3, 0.05, -0.28]}>
            <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
            <meshStandardMaterial color="#C8C3B8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.3, 0.05, 0.28]}>
            <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
            <meshStandardMaterial color="#C8C3B8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[-0.39, 0.05, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
            <meshStandardMaterial color="#B58261" metalness={0.85} roughness={0.2} />
          </mesh>
        </>
      ) : (
        comp.type !== 'ground' &&
        comp.type !== 'junction' && (
          <>
            <mesh position={[-0.41, 0.05, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.12, 10]} />
              <meshStandardMaterial color="#B58261" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0.41, 0.05, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.12, 10]} />
              <meshStandardMaterial color="#B58261" metalness={0.75} roughness={0.28} />
            </mesh>
            {comp.type === 'potentiometer' && (
              <mesh position={[0, 0.05, -0.28]}>
                <cylinderGeometry args={[0.025, 0.025, 0.12, 10]} />
                <meshStandardMaterial color="#D1A284" metalness={0.8} roughness={0.25} />
              </mesh>
            )}
          </>
        )
      )}

      {(comp.type === 'battery' || comp.type === 'dc-supply') && (
        <group>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.68, 0.44, 0.48]} />
            <meshStandardMaterial color={comp.type === 'dc-supply' ? '#343D43' : '#2C3339'} metalness={0.35} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.28, 0.25]}>
            <boxGeometry args={[0.42, 0.18, 0.02]} />
            <meshStandardMaterial color="#1C2328" />
          </mesh>
          <mesh position={[0.24, 0.48, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.07, 12]} />
            <meshStandardMaterial color="#B97C72" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[-0.24, 0.48, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.07, 12]} />
            <meshStandardMaterial color="#718C9B" metalness={0.4} roughness={0.35} />
          </mesh>
        </group>
      )}

      {comp.type === 'resistor' && (
        <group>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.095, 0.095, 0.44, 16]} />
            <meshStandardMaterial color="#D2BE9E" roughness={0.52} />
          </mesh>
          {[-0.12, -0.02, 0.08].map((bx, i) => (
            <mesh key={i} position={[bx, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.098, 0.098, 0.045, 16]} />
              <meshStandardMaterial color={i === 0 ? '#8B4513' : i === 1 ? '#242A30' : '#B58261'} />
            </mesh>
          ))}
        </group>
      )}

      {comp.type === 'potentiometer' && (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.46, 0.18, 0.42]} />
            <meshStandardMaterial color="#465661" metalness={0.3} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <cylinderGeometry args={[0.14, 0.15, 0.14, 18]} />
            <meshStandardMaterial color="#B58261" metalness={0.55} roughness={0.32} />
          </mesh>
        </group>
      )}

      {comp.type === 'led' && (
        <group>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.14, 0.15, 0.24, 18]} />
            <meshStandardMaterial
              color={absI > 0.002 ? '#8AB792' : '#4E5D52'}
              emissive={absI > 0.002 ? '#78977D' : '#111614'}
              emissiveIntensity={Math.min(1.4, absI * 45)}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial
              color={absI > 0.002 ? '#A8CCA4' : '#58675B'}
              emissive={absI > 0.002 ? '#78977D' : '#000000'}
              emissiveIntensity={Math.min(1.5, absI * 55)}
              roughness={0.2}
            />
          </mesh>
        </group>
      )}

      {comp.type === 'bulb' && (
        <group>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.14, 16]} />
            <meshStandardMaterial color="#7C858B" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.2, 20, 16]} />
            <meshStandardMaterial
              color={powerW > 0.01 ? '#E6C296' : '#9AA3A8'}
              emissive={powerW > 0.01 ? '#C78A57' : '#000000'}
              emissiveIntensity={Math.min(1.8, powerW * 0.45)}
              transparent
              opacity={0.9}
              roughness={0.18}
            />
          </mesh>
        </group>
      )}

      {comp.type === 'switch' && (
        <group>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.56, 0.07, 0.28]} />
            <meshStandardMaterial color="#343D43" roughness={0.6} />
          </mesh>
          <mesh
            position={[-0.04, comp.closed ? 0.12 : 0.22, 0]}
            rotation={[0, 0, comp.closed ? 0 : 0.52]}
          >
            <boxGeometry args={[0.42, 0.04, 0.06]} />
            <meshStandardMaterial color="#B58261" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      )}

      {comp.type === 'capacitor' && (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.36, 18]} />
            <meshStandardMaterial color="#485E6B" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.41, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.02, 18]} />
            <meshStandardMaterial color="#C8C3B8" metalness={0.75} roughness={0.2} />
          </mesh>
        </group>
      )}

      {comp.type === 'diode' && (
        <group>
          <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.36, 14]} />
            <meshStandardMaterial color="#242A30" roughness={0.45} />
          </mesh>
          <mesh position={[0.11, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.104, 0.104, 0.06, 14]} />
            <meshStandardMaterial color="#C8C3B8" />
          </mesh>
        </group>
      )}

      {comp.type === 'transistor' && (
        <group>
          {/* TO-92 D-shaped BJT housing */}
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.26, 16, 1, false, 0, Math.PI * 1.4]} />
            <meshStandardMaterial color="#20262B" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial
              color={absI > 0.001 ? '#78977D' : '#58675B'}
              emissive={absI > 0.001 ? '#78977D' : '#000000'}
              emissiveIntensity={absI > 0.001 ? 0.6 : 0}
            />
          </mesh>
        </group>
      )}

      {(comp.type === 'ammeter' || comp.type === 'voltmeter' || comp.type === 'multimeter') && (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.56, 0.4, 0.42]} />
            <meshStandardMaterial color="#343D43" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.26, 0.22]}>
            <boxGeometry args={[0.4, 0.2, 0.02]} />
            <meshStandardMaterial color="#181F24" />
          </mesh>
        </group>
      )}

      {comp.type === 'fuse' && (
        <group>
          <mesh position={[0, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.42, 14]} />
            <meshStandardMaterial
              color={fuseBlown ? '#B97C72' : '#D9D2C5'}
              transparent
              opacity={0.72}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[fuseBlown ? 0.005 : 0.014, fuseBlown ? 0.005 : 0.014, 0.36, 8]} />
            <meshStandardMaterial color={fuseBlown ? '#5C2C25' : '#D1A284'} />
          </mesh>
        </group>
      )}

      {comp.type === 'junction' && (
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.1, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#B58261" metalness={0.75} roughness={0.28} />
        </mesh>
      )}

      {comp.type === 'ground' && (
        <group>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.18, 12]} />
            <meshStandardMaterial color="#78977D" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
            <meshStandardMaterial color="#78977D" />
          </mesh>
        </group>
      )}

      {showLabels !== false && (
        <MeterReadoutTag
          title={comp.label}
          value={readoutText}
          position={[0, comp.type === 'battery' || comp.type === 'dc-supply' ? 0.78 : 0.62, 0]}
          accent={badgeAccent}
        />
      )}
    </group>
  );
}

export function FreeBench3DScene({
  components,
  wires,
  result,
  selectedId,
  electronFlow,
  paused,
  showLabels = true,
  lowDetail,
  onSelectComponent,
  onToggleSwitch,
}: FreeBench3DSceneProps) {
  const terminalMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    for (const c of components) {
      for (const t of getComponentTerminals(c)) {
        map.set(`${c.id}:${t.termIndex}`, { x: t.x, y: t.y });
      }
    }
    return map;
  }, [components]);

  const fallback = (
    <div className="flex h-full min-h-[380px] items-center justify-center rounded-2xl border border-[#343D43] bg-[#242A30] p-6 text-center text-sm text-[#D9D2C5]">
      3D Bench fallback active — inspect Schematic Canvas for full circuit geometry.
    </div>
  );

  return (
    <Bench3DBoundary fallback={fallback}>
      <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-[#343D43] bg-[#1D2328]">
        <Canvas camera={{ position: [0, 6.2, 5.4], fov: 42 }} dpr={lowDetail ? 1 : [1, 1.75]}>
          <color attach="background" args={['#1D2328']} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[6, 10, 5]} intensity={1.3} />
          <pointLight position={[-5, 5, -4]} intensity={0.45} color="#B58261" />

          <Suspense fallback={null}>
            {/* Electronics Lab Workbench */}
            <mesh position={[0, -0.22, 0]} receiveShadow>
              <boxGeometry args={[12.5, 0.32, 7.2]} />
              <meshStandardMaterial color="#242A30" roughness={0.82} />
            </mesh>

            {/* Warm Ivory Solderless Breadboard Surface */}
            <mesh position={[0, -0.03, 0]} receiveShadow>
              <boxGeometry args={[10.4, 0.08, 5.4]} />
              <meshStandardMaterial color="#E5DFD3" roughness={0.58} />
            </mesh>

            {/* Breadboard Power Rails */}
            <mesh position={[0, 0.015, -2.42]}>
              <boxGeometry args={[9.9, 0.012, 0.08]} />
              <meshStandardMaterial color="#B97C72" />
            </mesh>
            <mesh position={[0, 0.015, 2.42]}>
              <boxGeometry args={[9.9, 0.012, 0.08]} />
              <meshStandardMaterial color="#718C9B" />
            </mesh>

            {/* Synchronized 3D Components */}
            {components.map((c) => {
              const cr = result.componentResults[c.id];
              return (
                <ComponentMesh3D
                  key={c.id}
                  comp={c}
                  currentA={cr?.currentA ?? 0}
                  voltageDropV={cr?.voltageDropV ?? 0}
                  powerW={cr?.powerW ?? 0}
                  fuseBlown={cr?.fuseBlown}
                  selected={selectedId === c.id}
                  showLabels={showLabels}
                  onSelect={() => onSelectComponent(c.id)}
                  onToggleSwitch={() => onToggleSwitch(c.id)}
                />
              );
            })}

            {/* Synchronized 3D Jumper Wires + Live Charge Particles */}
            {wires.map((w) => {
              const pA = terminalMap.get(`${w.fromCompId}:${w.fromTerm}`);
              const pB = terminalMap.get(`${w.toCompId}:${w.toTerm}`);
              if (!pA || !pB) return null;
              const [ax, az] = toWorld(pA.x, pA.y);
              const [bx, bz] = toWorld(pB.x, pB.y);
              const midX = (ax + bx) / 2;
              const midZ = (az + bz) / 2;
              const span = Math.hypot(bx - ax, bz - az);
              const arch = Math.min(0.68, 0.16 + span * 0.14);

              const pts = [
                new THREE.Vector3(ax, 0.09, az),
                new THREE.Vector3(midX, arch, midZ),
                new THREE.Vector3(bx, 0.09, bz),
              ];
              const wt = result.wireResults[w.id];
              const active = Boolean(wt?.active);

              return (
                <group key={w.id}>
                  <Line
                    points={pts}
                    color={active ? '#B58261' : '#718C9B'}
                    lineWidth={active ? 3.2 : 2.1}
                  />
                  {wt && (
                    <WireCurrentParticles
                      curvePoints={pts}
                      currentA={wt.currentA}
                      electronFlow={electronFlow}
                      paused={paused}
                      lowDetail={lowDetail}
                    />
                  )}
                </group>
              );
            })}

            <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} minDistance={2.8} maxDistance={14} />
          </Suspense>
        </Canvas>
      </div>
    </Bench3DBoundary>
  );
}
