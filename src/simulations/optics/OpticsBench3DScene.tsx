import { Component, Suspense, useMemo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OpticsSimulationInput, OpticsSimulationResult } from './opticsEngine';

interface OpticsBench3DSceneProps {
  input: OpticsSimulationInput;
  result: OpticsSimulationResult;
  showRays: boolean;
  showLabels?: boolean;
  lowDetail?: boolean;
}

class Optics3DBoundary extends Component<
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

/** Maps optical bench cm (0..160 cm) into 3D X world coords (-6.4 .. +6.4) */
function cmToX(cm: number): number {
  return (cm - 80) / 12.5;
}

/** Maps height cm (-12..+12) into 3D Y elevation centered on the optical axis (y=1.15) */
function heightToY(hCm: number): number {
  return 1.15 + hCm * 0.11;
}

function BenchBadge({
  text,
  position,
  accent,
}: {
  text: string;
  position: [number, number, number];
  accent?: string;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 56;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(26, 32, 37, 0.92)';
      ctx.strokeStyle = accent ?? '#718C9B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.slice(0, 22), canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, accent]);

  return (
    <sprite position={position} scale={[1.15, 0.25, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function OpticalElementMesh({
  kind,
  xCm,
  tiltDeg,
  fMag,
}: {
  kind: OpticsSimulationInput['elementKind'];
  xCm: number;
  tiltDeg: number;
  fMag: number;
}) {
  const wx = cmToX(xCm);
  const rotZ = (-tiltDeg * Math.PI) / 180;
  const curvatureScale = Math.max(0.55, Math.min(1.6, 18 / fMag));
  const isLens = kind === 'convex-lens' || kind === 'concave-lens';

  return (
    <group position={[wx, 0, 0]}>
      {/* Sliding optical mount carriage */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.42, 0.22, 0.52]} />
        <meshStandardMaterial color="#343D43" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.72, 14]} />
        <meshStandardMaterial color="#B58261" metalness={0.7} roughness={0.28} />
      </mesh>

      {/* Tilting glass/mirror assembly centered on optical axis */}
      <group position={[0, 1.15, 0]} rotation={[0, 0, rotZ]}>
        {/* Brass outer gimbal ring */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.92, 0.035, 12, 36]} />
          <meshStandardMaterial color="#B58261" metalness={0.72} roughness={0.3} />
        </mesh>

        {isLens ? (
          kind === 'convex-lens' ? (
            <mesh scale={[0.16 * curvatureScale, 1, 1]}>
              <sphereGeometry args={[0.88, 24, 20]} />
              <meshPhysicalMaterial
                color="#A6C4D1"
                transmission={0.78}
                transparent
                opacity={0.78}
                roughness={0.08}
                ior={1.52}
              />
            </mesh>
          ) : (
            <group>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.88, 0.88, 0.16, 28, 1, true]} />
                <meshPhysicalMaterial
                  color="#9EBBC9"
                  transparent
                  opacity={0.58}
                  roughness={0.1}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh scale={[0.06, 0.96, 0.96]}>
                <sphereGeometry args={[0.86, 18, 16]} />
                <meshStandardMaterial color="#83A5B5" transparent opacity={0.45} roughness={0.12} />
              </mesh>
            </group>
          )
        ) : (
          /* Spherical mirror bowl */
          <group>
            <mesh
              rotation={[0, 0, kind === 'concave-mirror' ? Math.PI / 2 : -Math.PI / 2]}
              scale={[0.88, 0.14 * curvatureScale, 0.88]}
            >
              <cylinderGeometry args={[0.95, 0.95, 0.25, 28]} />
              <meshStandardMaterial color="#D8DEE2" metalness={0.95} roughness={0.08} />
            </mesh>
            {/* Non-reflective charcoal backing plate */}
            <mesh position={[kind === 'concave-mirror' ? 0.08 : -0.08, 0, 0]}>
              <cylinderGeometry args={[0.88, 0.88, 0.04, 24]} />
              <meshStandardMaterial color="#242A30" roughness={0.7} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export function OpticsBench3DScene({
  input,
  result,
  showRays,
  showLabels = true,
  lowDetail,
}: OpticsBench3DSceneProps) {
  const objX = input.isInfinityObject ? cmToX(6) : cmToX(input.objectPosCm);
  const objTopY = heightToY(input.objectHeightCm);
  const screenX = cmToX(input.screenPosCm);

  const fallback = (
    <div className="flex h-[430px] items-center justify-center rounded-2xl border border-[#343D43] bg-[#1F252A] p-6 text-sm text-[#D9D2C5]">
      3D Optical Bench fallback active — inspect 2D Ray Tracer for precision geometry.
    </div>
  );

  return (
    <Optics3DBoundary fallback={fallback}>
      <div className="h-[430px] w-full overflow-hidden rounded-2xl border border-[#343D43] bg-[#1A2025]">
        <Canvas camera={{ position: [0, 3.2, 8.8], fov: 40 }} dpr={lowDetail ? 1 : [1, 1.75]}>
          <color attach="background" args={['#1A2025']} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[5, 9, 6]} intensity={1.35} />
          <pointLight position={[-6, 4, 3]} intensity={0.5} color="#D1A284" />

          <Suspense fallback={null}>
            {/* Laboratory Optical Table */}
            <mesh position={[0, -0.2, 0]} receiveShadow>
              <boxGeometry args={[15, 0.28, 4.4]} />
              <meshStandardMaterial color="#242A30" roughness={0.8} />
            </mesh>

            {/* Precision Anodized Optical Bench Rail (0..160 cm) */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[13.2, 0.14, 0.34]} />
              <meshStandardMaterial color="#343D43" metalness={0.55} roughness={0.35} />
            </mesh>

            {/* Engraved Metric Scale Strip */}
            <mesh position={[0, 0.095, 0]}>
              <boxGeometry args={[12.8, 0.012, 0.16]} />
              <meshStandardMaterial color="#E5DFD3" roughness={0.4} />
            </mesh>

            {/* Principal Optical Axis Line */}
            <Line
              points={[
                new THREE.Vector3(-6.4, 1.15, 0),
                new THREE.Vector3(6.4, 1.15, 0),
              ]}
              color="#718C9B"
              lineWidth={1.2}
              dashed
              dashSize={0.18}
              gapSize={0.12}
            />

            {/* Focal & Curvature Marker Posts */}
            {[
              { label: 'F1', cm: result.focalPointsCm.F1, color: '#B58261' },
              { label: 'C1/2F', cm: result.focalPointsCm.C1, color: '#78977D' },
              ...(result.focalPointsCm.F2 !== undefined
                ? [{ label: 'F2', cm: result.focalPointsCm.F2, color: '#B58261' }]
                : []),
              ...(result.focalPointsCm.C2 !== undefined
                ? [{ label: '2F2', cm: result.focalPointsCm.C2, color: '#78977D' }]
                : []),
            ].map((mk) => {
              if (mk.cm < 0 || mk.cm > 160) return null;
              const mx = cmToX(mk.cm);
              return (
                <group key={mk.label} position={[mx, 0.15, 0.28]}>
                  <mesh position={[0, 0.18, 0]}>
                    <cylinderGeometry args={[0.02, 0.02, 0.36, 10]} />
                    <meshStandardMaterial color={mk.color} />
                  </mesh>
                  {showLabels && (
                    <BenchBadge text={`${mk.label} (${mk.cm.toFixed(0)}cm)`} position={[0, 0.45, 0]} accent={mk.color} />
                  )}
                </group>
              );
            })}

            {/* Illuminated Object / Ray-Box Mount */}
            <group position={[objX, 0, 0]}>
              <mesh position={[0, 0.16, 0]}>
                <boxGeometry args={[0.38, 0.2, 0.45]} />
                <meshStandardMaterial color="#343D43" metalness={0.45} roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.035, 0.04, 0.85, 12]} />
                <meshStandardMaterial color="#B58261" metalness={0.6} />
              </mesh>
              {/* Luminous vertical arrow stem + tip */}
              <Line
                points={[
                  new THREE.Vector3(0, 1.15, 0),
                  new THREE.Vector3(0, objTopY, 0),
                ]}
                color="#D1A284"
                lineWidth={4}
              />
              <mesh position={[0, objTopY, 0]}>
                <coneGeometry args={[0.075, 0.18, 12]} />
                <meshStandardMaterial color="#D1A284" emissive="#B58261" emissiveIntensity={0.85} />
              </mesh>
              {showLabels && (
                <BenchBadge
                  text={input.isInfinityObject ? 'Object @ ∞' : `Object (${input.objectPosCm.toFixed(0)}cm)`}
                  position={[0, Math.max(1.8, objTopY + 0.35), 0]}
                  accent="#D1A284"
                />
              )}
            </group>

            {/* Primary Spherical Lens or Mirror */}
            <OpticalElementMesh
              kind={input.elementKind}
              xCm={input.elementPosCm}
              tiltDeg={input.tiltDeg}
              fMag={input.focalLengthMagCm}
            />
            {showLabels && (
              <BenchBadge
                text={`${input.elementKind.replace('-', ' ')} (${input.elementPosCm.toFixed(0)}cm)`}
                position={[cmToX(input.elementPosCm), 2.38, 0]}
                accent="#718C9B"
              />
            )}

            {/* Movable Ground-Glass Screen */}
            <group position={[screenX, 0, 0]}>
              <mesh position={[0, 0.16, 0]}>
                <boxGeometry args={[0.36, 0.2, 0.48]} />
                <meshStandardMaterial color="#343D43" metalness={0.45} />
              </mesh>
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[0.04, 1.55, 1.35]} />
                <meshStandardMaterial color="#EAE6DC" roughness={0.75} />
              </mesh>
              {/* Crisp projected spot if real image matches screen */}
              {result.nature === 'Real' && result.imageHeightCm !== null && (
                <mesh
                  position={[-0.025, heightToY(result.imageHeightCm), 0]}
                  rotation={[0, Math.PI / 2, 0]}
                >
                  <circleGeometry args={[Math.max(0.05, 0.22 - result.screenSharpnessScore * 0.15), 18]} />
                  <meshBasicMaterial
                    color={result.screenSharpnessScore > 0.75 ? '#D1A284' : '#B58261'}
                    transparent
                    opacity={0.25 + result.screenSharpnessScore * 0.72}
                  />
                </mesh>
              )}
              {showLabels && (
                <BenchBadge
                  text={`Screen (${input.screenPosCm.toFixed(0)}cm)`}
                  position={[0, 2.15, 0]}
                  accent="#78977D"
                />
              )}
            </group>

            {/* Virtual / Real Formed Image Arrow */}
            {result.imageBenchPosCm !== null &&
              result.imageHeightCm !== null &&
              Math.abs(result.imageBenchPosCm) < 220 && (
                <group position={[cmToX(result.imageBenchPosCm), 0, 0]}>
                  <Line
                    points={[
                      new THREE.Vector3(0, 1.15, 0),
                      new THREE.Vector3(0, heightToY(result.imageHeightCm), 0),
                    ]}
                    color={result.nature === 'Virtual' ? '#82799B' : '#78977D'}
                    lineWidth={3.2}
                    dashed={result.nature === 'Virtual'}
                    dashSize={0.12}
                    gapSize={0.08}
                  />
                  {showLabels && (
                    <BenchBadge
                      text={`${result.nature} Image`}
                      position={[0, heightToY(result.imageHeightCm) + (result.imageHeightCm >= 0 ? 0.28 : -0.28), 0]}
                      accent={result.nature === 'Virtual' ? '#82799B' : '#78977D'}
                    />
                  )}
                </group>
              )}

            {/* Dynamic 3D Light Rays */}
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
                  <Line
                    key={ray.id}
                    points={[
                      new THREE.Vector3(cmToX(ray.p1.x), heightToY(ray.p1.y), 0),
                      new THREE.Vector3(cmToX(ray.p2.x), heightToY(ray.p2.y), 0),
                    ]}
                    color={color}
                    lineWidth={ray.kind === 'raybox' ? 1.3 : 2.1}
                    dashed={Boolean(ray.dashed)}
                    dashSize={0.16}
                    gapSize={0.1}
                  />
                );
              })}

            <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.05} minDistance={3.5} maxDistance={15} />
          </Suspense>
        </Canvas>
      </div>
    </Optics3DBoundary>
  );
}
