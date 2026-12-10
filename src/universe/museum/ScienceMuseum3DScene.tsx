import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MUSEUM_EXHIBITS, MUSEUM_ZONES, type MuseumZoneId } from './museumExhibitsData';

interface ScienceMuseum3DSceneProps {
  activeZoneId: MuseumZoneId;
  selectedExhibitId: string | null;
  quality: 'high' | 'balanced' | 'lite';
  animate: boolean;
  cameraSignal: number;
  onSelectExhibit: (id: string) => void;
  onSelectZone: (zoneId: MuseumZoneId) => void;
}

class PavilionCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function MuseumLabelTag({ text, position, accent }: { text: string; position: [number, number, number]; accent: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(28, 34, 39, 0.92)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.slice(0, 26), canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, accent]);

  return (
    <sprite position={position} scale={[1.85, 0.37, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function AtriumCameraRig({
  activeZoneId,
  cameraSignal,
}: {
  activeZoneId: MuseumZoneId;
  cameraSignal: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const zone = MUSEUM_ZONES.find((z) => z.id === activeZoneId) ?? MUSEUM_ZONES[0];
  const targetPos = useRef(new THREE.Vector3(...zone.cameraPos));
  const lookAt = useRef(new THREE.Vector3(...zone.cameraTarget));
  const flying = useRef(false);

  useEffect(() => {
    targetPos.current.set(...zone.cameraPos);
    lookAt.current.set(...zone.cameraTarget);
    flying.current = true;
  }, [zone.cameraPos, zone.cameraTarget, cameraSignal]);

  useFrame((state, delta) => {
    if (!flying.current || !controlsRef.current) return;
    const k = Math.min(1, delta * 3.2);
    state.camera.position.lerp(targetPos.current, k);
    controlsRef.current.target.lerp(lookAt.current, k);
    controlsRef.current.update();
    if (state.camera.position.distanceTo(targetPos.current) < 0.08) {
      flying.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.075}
      minDistance={3.5}
      maxDistance={26}
      maxPolarAngle={Math.PI * 0.48}
      onStart={() => {
        flying.current = false;
      }}
    />
  );
}

/** Monumental Centerpiece Rotating DNA Helix Sculpture + Atrium Ramp */
function MonumentalDnaSculpture({ animate, onClick }: { animate: boolean; onClick: () => void }) {
  const helixRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (animate && helixRef.current) {
      helixRef.current.rotation.y += delta * 0.45;
    }
  });
  return (
    <group
      position={[0, 0.2, -0.4]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Travertine Circular Plinth */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.5, 1.7, 0.4, 32]} />
        <meshStandardMaterial color="#D9D2C5" roughness={0.65} />
      </mesh>
      <group ref={helixRef} position={[0, 0.5, 0]}>
        {Array.from({ length: 16 }).map((_, idx) => {
          const y = idx * 0.24;
          const a = idx * 0.45;
          const r = 0.72;
          return (
            <group key={idx} position={[0, y, 0]}>
              <mesh position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshPhysicalMaterial color="#78977D" clearcoat={0.4} roughness={0.28} />
              </mesh>
              <mesh position={[-Math.cos(a) * r, 0, -Math.sin(a) * r]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshPhysicalMaterial color="#B58261" clearcoat={0.4} roughness={0.28} />
              </mesh>
              <Line
                points={[
                  [Math.cos(a) * r, 0, Math.sin(a) * r],
                  [-Math.cos(a) * r, 0, -Math.sin(a) * r],
                ]}
                color="#EAE6DC"
                lineWidth={2}
              />
            </group>
          );
        })}
      </group>
      <MuseumLabelTag text="Central DNA Atrium" position={[0, 4.75, 0]} accent="#78977D" />
    </group>
  );
}

/** Kinetic Newton's Cradle Sculpture in Physics Wing */
function KineticNewtonsCradle({ animate, onClick }: { animate: boolean; onClick: () => void }) {
  const leftBall = useRef<THREE.Group>(null);
  const rightBall = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!animate) return;
    const s = Math.sin(state.clock.elapsedTime * 3.1);
    if (leftBall.current) leftBall.current.rotation.z = s > 0 ? -s * 0.42 : 0;
    if (rightBall.current) rightBall.current.rotation.z = s < 0 ? -s * 0.42 : 0;
  });

  return (
    <group
      position={[-6.4, 2.25, -5.6]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Plinth */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.0, 0.7, 1.3]} />
        <meshStandardMaterial color="#343D43" roughness={0.5} />
      </mesh>
      {/* Brushed Brass Frame */}
      <Line
        points={[
          [-0.85, 0, -0.45],
          [-0.85, 1.35, -0.45],
          [0.85, 1.35, -0.45],
          [0.85, 0, -0.45],
        ]}
        color="#B58261"
        lineWidth={3}
      />
      {/* Left Swinging Pendulum Sphere */}
      <group ref={leftBall} position={[-0.5, 1.35, 0]}>
        <Line points={[[0, 0, 0], [0, -0.85, 0]]} color="#D9D2C5" lineWidth={1.5} />
        <mesh position={[0, -0.9, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#C8C3B8" metalness={0.8} roughness={0.18} />
        </mesh>
      </group>
      {/* Middle 3 Static Spheres */}
      {[-0.22, 0.06, 0.34].map((x, idx) => (
        <group key={idx} position={[x, 1.35, 0]}>
          <Line points={[[0, 0, 0], [0, -0.85, 0]]} color="#D9D2C5" lineWidth={1.5} />
          <mesh position={[0, -0.9, 0]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#C8C3B8" metalness={0.8} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Right Swinging Pendulum Sphere */}
      <group ref={rightBall} position={[0.62, 1.35, 0]}>
        <Line points={[[0, 0, 0], [0, -0.85, 0]]} color="#D9D2C5" lineWidth={1.5} />
        <mesh position={[0, -0.9, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#C8C3B8" metalness={0.8} roughness={0.18} />
        </mesh>
      </group>
      <MuseumLabelTag text="Physics: Newton's Cradle" position={[0, 2.0, 0]} accent="#B58261" />
    </group>
  );
}

/** North Astronomy Sky Dome with Orbiting Solar System & Black Hole Disk */
function PlanetariumDomeHall({ animate, onClick }: { animate: boolean; onClick: () => void }) {
  const orbitRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (animate && orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.35;
    }
  });
  return (
    <group
      position={[0, 2.2, -7.8]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Planetarium Half-Dome Vault */}
      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[3.1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color="#1B2126" roughness={0.8} side={THREE.BackSide} />
      </mesh>
      {/* Glowing Solar Sphere + Accretion Ring */}
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.45, 22, 22]} />
        <meshBasicMaterial color="#D1A284" />
      </mesh>
      <group ref={orbitRef} position={[0, 1.1, 0]}>
        {[1.1, 1.75, 2.4].map((r, i) => (
          <group key={i}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.015, 8, 40]} />
              <meshBasicMaterial color="#718C9B" transparent opacity={0.45} />
            </mesh>
            <mesh position={[Math.cos(i * 2.1) * r, 0, Math.sin(i * 2.1) * r]}>
              <sphereGeometry args={[0.14 + i * 0.03, 14, 14]} />
              <meshPhysicalMaterial color={['#718C9B', '#B58261', '#82799B'][i]} clearcoat={0.3} />
            </mesh>
          </group>
        ))}
      </group>
      <MuseumLabelTag text="Astronomy Sky Dome" position={[0, 3.05, 0]} accent="#82799B" />
    </group>
  );
}

/** Earth & Environmental Science Wing (Rotating Globe + Volcano Cone) */
function EarthGalleryInstallations({ animate, onClick }: { animate: boolean; onClick: () => void }) {
  const globeRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (animate && globeRef.current) globeRef.current.rotation.y += delta * 0.3;
  });
  return (
    <group
      position={[6.4, 2.25, -5.6]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.1, 0.7, 1.4]} />
        <meshStandardMaterial color="#303C36" roughness={0.6} />
      </mesh>
      <mesh ref={globeRef} position={[-0.4, 0.65, 0]}>
        <sphereGeometry args={[0.62, 24, 24]} />
        <meshPhysicalMaterial color="#4A6E7A" roughness={0.35} clearcoat={0.4} />
      </mesh>
      {/* Volcano Cross-Section Cone */}
      <mesh position={[0.65, 0.35, 0.1]}>
        <coneGeometry args={[0.42, 0.65, 18, 1, true]} />
        <meshStandardMaterial color="#7A543E" roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.65, 0.62, 0.1]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshBasicMaterial color="#D1A284" />
      </mesh>
      <MuseumLabelTag text="Earth & Tectonics" position={[0, 1.65, 0]} accent="#78977D" />
    </group>
  );
}

/** Science History Armillary Sphere Plinth (South Balcony) */
function HistoryArmillaryPlinth({ animate, onClick }: { animate: boolean; onClick: () => void }) {
  const ringRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (animate && ringRef.current) ringRef.current.rotation.y += delta * 0.25;
  });
  return (
    <group
      position={[0, 0.2, 6.2]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.75, 0.9, 0.8, 24]} />
        <meshStandardMaterial color="#5A4535" roughness={0.6} />
      </mesh>
      <group ref={ringRef} position={[0, 1.35, 0]}>
        <mesh rotation={[0.4, 0.2, 0]}>
          <torusGeometry args={[0.65, 0.04, 10, 32]} />
          <meshStandardMaterial color="#D1A284" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh rotation={[-0.6, 0.8, 0]}>
          <torusGeometry args={[0.52, 0.035, 10, 28]} />
          <meshStandardMaterial color="#B58261" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>
      <MuseumLabelTag text="Science History Wing" position={[0, 2.35, 0]} accent="#D1A284" />
    </group>
  );
}

export function ScienceMuseum3DScene({
  activeZoneId,
  selectedExhibitId,
  quality,
  animate,
  cameraSignal,
  onSelectExhibit,
  onSelectZone,
}: ScienceMuseum3DSceneProps) {
  const isLite = quality === 'lite';
  const periodicColors = ['#78977D', '#718C9B', '#B58261', '#82799B'];

  const fallback = (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#78977D]/40 bg-[#242A30] p-6 text-center text-[#EAE6DC]">
      <p className="text-sm font-bold">3D Architectural Pavilion Unavailable — Floor Guide &amp; Exhibits Active</p>
      <p className="mt-1 text-xs text-[#C8C3B8]">
        Select any Exhibition Zone below to launch full interactive SCIENCEVERSE modules.
      </p>
    </div>
  );

  return (
    <PavilionCanvasBoundary fallback={fallback}>
      <div className="h-full w-full">
        <Canvas
          dpr={isLite ? [1, 1] : [1, 1.5]}
          camera={{ position: [0, 9.2, 16.5], fov: 46 }}
          gl={{ antialias: !isLite, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#1F262B']} />
          <fog attach="fog" args={['#1F262B', 22, 46]} />
          <ambientLight intensity={0.78} color="#F2EFE7" />
          <directionalLight position={[10, 16, 12]} intensity={1.4} color="#FFF8EC" />
          <directionalLight position={[-10, 12, -8]} intensity={0.55} color="#718C9B" />
          <pointLight position={[0, 6.5, -1]} intensity={0.65} color="#D1A284" />

          <Suspense fallback={null}>
            <AtriumCameraRig activeZoneId={activeZoneId} cameraSignal={cameraSignal} />

            {/* Ground Limestone Floor */}
            <mesh position={[0, 0, 0]} receiveShadow>
              <boxGeometry args={[22, 0.35, 22]} />
              <meshStandardMaterial color="#DFDCD2" roughness={0.72} />
            </mesh>
            {/* Central Dark Charcoal Carpeted Oculus Inlay */}
            <mesh position={[0, 0.185, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.2, 4.6, 48]} />
              <meshStandardMaterial color="#343D43" roughness={0.85} />
            </mesh>

            {/* Floor 2 Upper Mezzanine Observation Balconies (Left, Right, North Bridge) */}
            <mesh position={[-6.4, 2.0, -4.8]}>
              <boxGeometry args={[5.8, 0.25, 6.2]} />
              <meshStandardMaterial color="#C8C3B8" roughness={0.6} />
            </mesh>
            <mesh position={[6.4, 2.0, -4.8]}>
              <boxGeometry args={[5.8, 0.25, 6.2]} />
              <meshStandardMaterial color="#C8C3B8" roughness={0.6} />
            </mesh>
            <mesh position={[0, 2.0, -7.8]}>
              <boxGeometry args={[7.4, 0.25, 3.8]} />
              <meshStandardMaterial color="#242A30" roughness={0.65} />
            </mesh>
            {/* Glass Mezzanine Balustrades */}
            {[-3.5, 3.5].map((bx, i) => (
              <mesh key={i} position={[bx, 2.45, -4.8]}>
                <boxGeometry args={[0.06, 0.72, 6.1]} />
                <meshPhysicalMaterial color="#8BA6B3" transparent opacity={0.35} roughness={0.1} />
              </mesh>
            ))}

            {/* Architectural Atrium Glass & Brushed Metal Skylight Ribs */}
            {[-6, -2, 2, 6].map((zRib, i) => (
              <mesh key={i} position={[0, 6.8, zRib]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.11, 0.11, 18.6, 12]} />
                <meshStandardMaterial color="#343D43" metalness={0.5} roughness={0.35} />
              </mesh>
            ))}

            {/* Spiral Ramp Stairs Connecting Atrium Floor to Level 2 Balcony */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const t = idx / 11;
              const a = -0.9 + t * Math.PI * 0.9;
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(a) * 3.8, 0.28 + t * 1.75, -3.5 + Math.sin(a) * 1.8]}
                  rotation={[0, -a, 0]}
                >
                  <boxGeometry args={[0.85, 0.1, 0.45]} />
                  <meshStandardMaterial color="#B58261" roughness={0.55} />
                </mesh>
              );
            })}

            {/* Center Atrium Monumental DNA */}
            <MonumentalDnaSculpture
              animate={animate}
              onClick={() => {
                onSelectZone('atrium');
                onSelectExhibit('ex-atrium-helix');
              }}
            />

            {/* Biology Wing Installations (West Floor 1) */}
            <group
              position={[-6.4, 0.2, -1.2]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone('biology');
                onSelectExhibit('ex-bio-cell');
              }}
            >
              <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[2.5, 0.7, 2.2]} />
                <meshStandardMaterial color="#303C36" roughness={0.65} />
              </mesh>
              {/* Walkable Cell Cutaway Sphere */}
              <mesh position={[0, 1.15, 0]} scale={[1.45, 0.65, 1.05]}>
                <sphereGeometry args={[0.75, 22, 16]} />
                <meshPhysicalMaterial color="#78977D" clearcoat={0.3} roughness={0.35} />
              </mesh>
              <MuseumLabelTag text="Biology: Cell & Pathways" position={[0, 2.2, 0]} accent="#78977D" />
            </group>

            {/* Illuminated Periodic Table Wall (East Wing Chemistry) */}
            <group
              position={[6.4, 0.2, -1.2]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone('chemistry');
                onSelectExhibit('ex-chem-ptable');
              }}
            >
              <mesh position={[2.2, 1.5, 0]}>
                <boxGeometry args={[0.25, 2.6, 4.6]} />
                <meshStandardMaterial color="#242A30" roughness={0.5} />
              </mesh>
              {/* Periodic Tiles Array */}
              {Array.from({ length: 18 }).map((_, cIdx) =>
                Array.from({ length: 4 }).map((__, rIdx) => (
                  <mesh key={`${cIdx}-${rIdx}`} position={[2.04, 0.9 + rIdx * 0.42, -1.7 + cIdx * 0.2]}>
                    <boxGeometry args={[0.04, 0.3, 0.14]} />
                    <meshBasicMaterial color={periodicColors[(cIdx + rIdx) % periodicColors.length]} />
                  </mesh>
                )),
              )}
              {/* Giant Benzene Hexagon Molecular Ring Sculpture */}
              <mesh position={[0, 1.15, 0.3]} rotation={[0.45, 0.4, 0]}>
                <torusGeometry args={[0.68, 0.11, 10, 6]} />
                <meshPhysicalMaterial color="#B58261" roughness={0.28} clearcoat={0.45} />
              </mesh>
              <MuseumLabelTag text="Chemistry: 118 Elements" position={[0, 2.55, 0]} accent="#718C9B" />
            </group>

            {/* Physics Upper Wing */}
            <KineticNewtonsCradle
              animate={animate}
              onClick={() => {
                onSelectZone('physics');
                onSelectExhibit('ex-phys-cradle');
              }}
            />

            {/* Astronomy Sky Dome */}
            <PlanetariumDomeHall
              animate={animate}
              onClick={() => {
                onSelectZone('astronomy');
                onSelectExhibit('ex-astro-solar');
              }}
            />

            {/* Earth & Environment Wing */}
            <EarthGalleryInstallations
              animate={animate}
              onClick={() => {
                onSelectZone('earth');
                onSelectExhibit('ex-earth-globe');
              }}
            />

            {/* History Armillary Sphere */}
            <HistoryArmillaryPlinth
              animate={animate}
              onClick={() => {
                onSelectZone('history');
                onSelectExhibit('ex-hist-astrolabe');
              }}
            />

            {/* Clickable Highlight Halo around Selected Exhibit */}
            {MUSEUM_EXHIBITS.filter((ex) => ex.id === selectedExhibitId).map((ex) => (
              <mesh key={ex.id} position={[ex.position[0], ex.position[1] - 0.85, ex.position[2]]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.15, 0.04, 8, 32]} />
                <meshBasicMaterial color="#D1A284" />
              </mesh>
            ))}
          </Suspense>
        </Canvas>
      </div>
    </PavilionCanvasBoundary>
  );
}
