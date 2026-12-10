import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { CircuitLabResult, LabTopology, WorkbenchComponent } from './circuitLabEngine';

interface WorkbenchScene3DProps {
  supplyVoltageV: number;
  switchClosed: boolean;
  topology: LabTopology;
  components: WorkbenchComponent[];
  result: CircuitLabResult;
  selectedId: string | null;
  lowDetail?: boolean;
  onSelectComponent: (id: string) => void;
  onToggleSwitch: () => void;
}

class CircuitCanvasBoundary extends Component<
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

function LabSpriteLabel({ text, position, accent }: { text: string; position: [number, number, number]; accent?: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 68;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(28, 34, 39, 0.94)';
      ctx.strokeStyle = accent ?? '#718C9B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.slice(0, 24), canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, accent]);

  return (
    <sprite position={position} scale={[1.28, 0.27, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function CurrentFlowParticles({
  currentA,
  status,
  topology,
}: {
  currentA: number;
  status: CircuitLabResult['status'];
  topology: LabTopology;
}) {
  const beadsRef = useRef<(THREE.Mesh | null)[]>([]);
  const mainPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-2.6, 0.35, 1.15),
          new THREE.Vector3(-2.6, 0.35, -0.95),
          new THREE.Vector3(2.6, 0.35, -0.95),
          new THREE.Vector3(2.6, 0.35, 1.15),
        ],
        true,
      ),
    [],
  );

  const branchBPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, 0.35, -0.95),
        new THREE.Vector3(-1.5, 0.35, 0.15),
        new THREE.Vector3(1.5, 0.35, 0.15),
        new THREE.Vector3(1.5, 0.35, -0.95),
      ]),
    [],
  );

  const mainPts = useMemo(() => mainPath.getPoints(36).map((v) => [v.x, v.y, v.z] as [number, number, number]), [mainPath]);
  const bPts = useMemo(() => branchBPath.getPoints(20).map((v) => [v.x, v.y, v.z] as [number, number, number]), [branchBPath]);

  const active = status === 'conducting' && currentA > 0.0002;
  const speed = active ? Math.min(2.4, 0.28 + currentA * 3.5) : 0;

  useFrame((state) => {
    if (!active) return;
    const t = state.clock.elapsedTime * speed;
    beadsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const u = (t * 0.22 + idx / 8) % 1;
      mesh.position.copy(mainPath.getPointAt(u));
    });
  });

  const wireColor = status === 'short-circuit' ? '#B97C72' : active ? '#B58261' : '#65727B';

  return (
    <group>
      <Line points={mainPts} color={wireColor} lineWidth={3} />
      {topology !== 'series' && <Line points={bPts} color="#718C9B" lineWidth={2.5} />}
      {active &&
        Array.from({ length: 8 }).map((_, i) => (
          <mesh
            key={i}
            ref={(el) => {
              beadsRef.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshBasicMaterial color="#D1A284" />
          </mesh>
        ))}
    </group>
  );
}

function ComponentMesh3D({
  item,
  telemetryPowerW,
  isConducting,
  isSelected,
  position,
  onSelect,
}: {
  item: WorkbenchComponent;
  telemetryPowerW: number;
  isConducting: boolean;
  isSelected: boolean;
  position: [number, number, number];
  onSelect: () => void;
}) {
  const glowRatio = isConducting ? Math.min(1, telemetryPowerW / 1.5 + 0.25) : 0;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Metallic Soldered Leads into Breadboard Tie-Points */}
      <mesh position={[-0.36, -0.05, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.34, 8]} />
        <meshStandardMaterial color="#D9D2C5" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0.36, -0.05, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.34, 8]} />
        <meshStandardMaterial color="#D9D2C5" metalness={0.7} roughness={0.25} />
      </mesh>

      {item.type === 'resistor' && (
        <group>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.56, 16]} />
            <meshPhysicalMaterial color="#C8B496" roughness={0.38} clearcoat={0.25} />
          </mesh>
          {/* Tolerance & Decade Color Bands */}
          {[-0.14, -0.02, 0.1, 0.2].map((bx, i) => (
            <mesh key={i} rotation={[0, 0, Math.PI / 2]} position={[bx, 0.12, 0]}>
              <cylinderGeometry args={[0.116, 0.116, 0.04, 16]} />
              <meshStandardMaterial color={['#7A422B', '#242A30', '#B58261', '#D4AF37'][i]} />
            </mesh>
          ))}
        </group>
      )}

      {item.type === 'led' && (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.14, 0.15, 0.26, 18]} />
            <meshPhysicalMaterial
              color={item.forwardBiased ? '#B58261' : '#718C9B'}
              roughness={0.18}
              transmission={0.35}
              emissive={item.forwardBiased && isConducting ? '#D1A284' : '#000000'}
              emissiveIntensity={glowRatio * 0.85}
            />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshPhysicalMaterial
              color={item.forwardBiased ? '#B58261' : '#718C9B'}
              emissive={item.forwardBiased && isConducting ? '#D1A284' : '#000000'}
              emissiveIntensity={glowRatio * 0.85}
            />
          </mesh>
        </group>
      )}

      {item.type === 'bulb' && (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.18, 16]} />
            <meshStandardMaterial color="#B58261" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshPhysicalMaterial
              color="#FFF4DC"
              roughness={0.12}
              transparent
              opacity={0.78}
              emissive={isConducting ? '#D1A284' : '#000000'}
              emissiveIntensity={glowRatio}
            />
          </mesh>
        </group>
      )}

      {item.type === 'capacitor' && (
        <group>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.44, 18]} />
            <meshPhysicalMaterial color="#3B4D5B" roughness={0.32} metalness={0.35} clearcoat={0.4} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.03, 18]} />
            <meshStandardMaterial color="#D9D2C5" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      )}

      {(item.type === 'diode' || item.type === 'transistor' || item.type === 'wire') && (
        <group>
          {item.type === 'transistor' ? (
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.28, 12]} />
              <meshStandardMaterial color="#1F2428" roughness={0.5} />
            </mesh>
          ) : (
            <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.12, 0]}>
              <cylinderGeometry args={[item.type === 'wire' ? 0.055 : 0.1, item.type === 'wire' ? 0.055 : 0.1, 0.56, 12]} />
              <meshStandardMaterial color={item.type === 'wire' ? '#B97C72' : '#242A30'} roughness={0.4} />
            </mesh>
          )}
        </group>
      )}

      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <torusGeometry args={[0.42, 0.02, 8, 28]} />
          <meshBasicMaterial color="#9BB59F" />
        </mesh>
      )}

      <LabSpriteLabel text={item.label} position={[0, 0.68, 0]} accent={isSelected ? '#9BB59F' : '#B58261'} />
    </group>
  );
}

export function WorkbenchScene3D({
  supplyVoltageV,
  switchClosed,
  topology,
  components,
  result,
  selectedId,
  lowDetail,
  onSelectComponent,
  onToggleSwitch,
}: WorkbenchScene3DProps) {
  const layoutPositions = useMemo<[number, number, number][]>(() => {
    return components.map((c, idx) => {
      if (topology === 'parallel' || (topology === 'mixed' && c.branch === 'branch-b')) {
        const isSecond = topology === 'mixed' ? c.branch === 'branch-b' : idx % 2 === 1;
        return [-1.2 + idx * 1.15, 0.25, isSecond ? 0.15 : -0.95];
      }
      return [-1.3 + (idx % 4) * 1.1, 0.25, -0.95];
    });
  }, [components, topology]);

  const fallback = (
    <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-[#78977D]/40 bg-[#242A30] p-6 text-center text-[#EAE6DC]">
      <p className="text-sm font-bold">3D Workbench Renderer Unavailable — Live 2D Schematic & Meters Active</p>
      <p className="mt-1 text-xs text-[#C8C3B8]">
        All circuit solver physics, oscilloscope traces, and experiment tables remain 100% functional below.
      </p>
    </div>
  );

  return (
    <CircuitCanvasBoundary fallback={fallback}>
      <div className="h-full w-full">
        <Canvas dpr={lowDetail ? [1, 1] : [1, 1.5]} camera={{ position: [0.4, 4.4, 6.2], fov: 44 }}>
          <color attach="background" args={['#1B2126']} />
          <ambientLight intensity={0.75} color="#EAE6DC" />
          <directionalLight position={[5, 8, 5]} intensity={1.35} color="#FFF8EC" />
          <directionalLight position={[-5, 4, -4]} intensity={0.5} color="#718C9B" />

          <Suspense fallback={null}>
            <OrbitControls enableDamping dampingFactor={0.08} minDistance={2.8} maxDistance={12.5} />

            {/* Electronics Lab Workbench Tabletop */}
            <mesh position={[0, -0.25, 0]} receiveShadow>
              <boxGeometry args={[10.8, 0.28, 6.4]} />
              <meshStandardMaterial color="#272F36" roughness={0.78} />
            </mesh>

            {/* Central Solderless Breadboard */}
            <group position={[0, 0.05, -0.2]}>
              <mesh>
                <boxGeometry args={[6.2, 0.24, 3.2]} />
                <meshPhysicalMaterial color="#DFDCD2" roughness={0.42} clearcoat={0.18} />
              </mesh>
              {/* Copper/Teal Power Rails */}
              <mesh position={[0, 0.125, -1.3]}>
                <boxGeometry args={[5.9, 0.015, 0.05]} />
                <meshStandardMaterial color="#B58261" />
              </mesh>
              <mesh position={[0, 0.125, 1.3]}>
                <boxGeometry args={[5.9, 0.015, 0.05]} />
                <meshStandardMaterial color="#718C9B" />
              </mesh>
              {/* Center DIP Valley Groove */}
              <mesh position={[0, 0.12, 0]}>
                <boxGeometry args={[5.9, 0.02, 0.22]} />
                <meshStandardMaterial color="#A8A399" />
              </mesh>
            </group>

            {/* Adjustable DC Bench Power Supply (Back Left) */}
            <group position={[-3.9, 0.75, -1.7]}>
              <mesh>
                <boxGeometry args={[2.1, 1.35, 1.45]} />
                <meshStandardMaterial color="#343D43" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.2, 0.74]}>
                <boxGeometry args={[1.4, 0.55, 0.04]} />
                <meshBasicMaterial color="#1A2B26" />
              </mesh>
              <LabSpriteLabel text={`DC Supply ${supplyVoltageV.toFixed(1)} V`} position={[0, 0.92, 0]} accent="#B58261" />
            </group>

            {/* 2-Channel Digital Oscilloscope (Back Right) */}
            <group position={[3.8, 0.8, -1.7]}>
              <mesh>
                <boxGeometry args={[2.3, 1.45, 1.55]} />
                <meshStandardMaterial color="#343D43" roughness={0.5} />
              </mesh>
              <mesh position={[-0.25, 0.15, 0.79]}>
                <boxGeometry args={[1.35, 0.85, 0.04]} />
                <meshBasicMaterial color="#182429" />
              </mesh>
              <LabSpriteLabel text={`Ammeter ${result.totalCurrentA.toFixed(3)} A`} position={[0, 0.96, 0]} accent="#718C9B" />
            </group>

            {/* Interactive SPST Knife Switch on Workbench */}
            <group
              position={[-2.6, 0.24, 1.15]}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSwitch();
              }}
            >
              <mesh>
                <boxGeometry args={[0.72, 0.12, 0.42]} />
                <meshStandardMaterial color="#242A30" />
              </mesh>
              <mesh position={[0.12, switchClosed ? 0.1 : 0.28, 0]} rotation={[0, 0, switchClosed ? 0 : 0.52]}>
                <boxGeometry args={[0.45, 0.06, 0.08]} />
                <meshStandardMaterial color={switchClosed ? '#78977D' : '#B97C72'} metalness={0.5} roughness={0.3} />
              </mesh>
              <LabSpriteLabel text={switchClosed ? 'Switch: CLOSED' : 'Switch: OPEN'} position={[0, 0.52, 0]} accent={switchClosed ? '#78977D' : '#B97C72'} />
            </group>

            {/* Current Flow Animation & Wires */}
            <CurrentFlowParticles currentA={result.totalCurrentA} status={result.status} topology={topology} />

            {/* Breadboard Components */}
            {components.map((comp, idx) => {
              const tel = result.components.find((c) => c.id === comp.id);
              return (
                <ComponentMesh3D
                  key={comp.id}
                  item={comp}
                  telemetryPowerW={tel?.powerW ?? 0}
                  isConducting={result.status === 'conducting'}
                  isSelected={selectedId === comp.id}
                  position={layoutPositions[idx] ?? [0, 0.25, 0]}
                  onSelect={() => onSelectComponent(comp.id)}
                />
              );
            })}
          </Suspense>
        </Canvas>
      </div>
    </CircuitCanvasBoundary>
  );
}
