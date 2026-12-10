import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface TitrationBench3DProps {
  baseAddedMl: number; // 0..50
  acidVolumeMl: number; // 10..50
  indicatorHex: string;
  pH: number;
  isStirring: boolean;
  onDropAdd: (ml: number) => void;
}

class TitrationCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function MeterTag({ text, position }: { text: string; position: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(28, 34, 39, 0.94)';
      ctx.strokeStyle = '#718C9B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 21px system-ui, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text]);

  return (
    <sprite position={position} scale={[1.25, 0.28, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function SpinningStirBar({ active }: { active: boolean }) {
  const barRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (active && barRef.current) {
      barRef.current.rotation.y += delta * 12;
    }
  });
  return (
    <mesh ref={barRef} position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.035, 0.22, 6, 12]} />
      <meshStandardMaterial color="#F2EFE7" roughness={0.25} />
    </mesh>
  );
}

export function TitrationBench3D({
  baseAddedMl,
  acidVolumeMl,
  indicatorHex,
  pH,
  isStirring,
  onDropAdd,
}: TitrationBench3DProps) {
  const buretteFillRatio = Math.max(0.04, (50 - baseAddedMl) / 50);
  const flaskFillHeight = Math.min(0.82, 0.22 + ((acidVolumeMl + baseAddedMl) / 100) * 0.58);

  return (
    <TitrationCanvasBoundary
      fallback={
        <div className="flex h-full min-h-[290px] items-center justify-center rounded-2xl bg-[#242A30] p-4 text-xs text-[#C8C3B8]">
          3D Titration Bench Fallback Active — Live Curve &amp; Burette Controls Functional.
        </div>
      }
    >
      <div className="h-full w-full">
        <Canvas dpr={[1, 1.5]} camera={{ position: [2.6, 2.5, 4.4], fov: 42 }}>
          <color attach="background" args={['#1B2126']} />
          <ambientLight intensity={0.78} />
          <directionalLight position={[5, 8, 6]} intensity={1.35} color="#FFF8EC" />
          <directionalLight position={[-4, 4, -3]} intensity={0.45} color="#718C9B" />

          <Suspense fallback={null}>
            <OrbitControls enableDamping dampingFactor={0.08} minDistance={2.5} maxDistance={8.5} />

            {/* Laboratory Chemical Benchtop */}
            <mesh position={[0, -0.15, 0]} receiveShadow>
              <boxGeometry args={[7.2, 0.24, 4.6]} />
              <meshStandardMaterial color="#272F36" roughness={0.78} />
            </mesh>

            {/* Retort Stand Base & Vertical Rod */}
            <mesh position={[-0.75, 0.04, -0.25]}>
              <boxGeometry args={[1.2, 0.14, 1.6]} />
              <meshStandardMaterial color="#343D43" roughness={0.5} />
            </mesh>
            <mesh position={[-1.05, 1.85, -0.25]}>
              <cylinderGeometry args={[0.045, 0.045, 3.6, 14]} />
              <meshStandardMaterial color="#C8C3B8" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Burette Clamp Arm */}
            <mesh position={[-0.52, 2.35, -0.05]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, 1.1, 12]} />
              <meshStandardMaterial color="#B58261" metalness={0.6} roughness={0.3} />
            </mesh>

            {/* Graduated Glass Burette + Dynamic Liquid Column */}
            <group position={[0, 2.35, 0.1]}>
              <mesh>
                <cylinderGeometry args={[0.11, 0.11, 2.1, 18, 1, true]} />
                <meshPhysicalMaterial color="#CFE3EA" transparent opacity={0.34} roughness={0.1} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, -1.05 + buretteFillRatio * 1.05, 0]}>
                <cylinderGeometry args={[0.085, 0.085, buretteFillRatio * 2.05, 16]} />
                <meshPhysicalMaterial color="#9EC4D0" transparent opacity={0.65} roughness={0.15} />
              </mesh>
              {/* Stopcock Valve (Click to Dispense +0.5 mL) */}
              <group
                position={[0, -1.16, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  onDropAdd(0.5);
                }}
              >
                <mesh>
                  <cylinderGeometry args={[0.05, 0.03, 0.22, 12]} />
                  <meshStandardMaterial color="#D9D2C5" />
                </mesh>
                <mesh position={[0.12, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <boxGeometry args={[0.24, 0.06, 0.06]} />
                  <meshStandardMaterial color="#B58261" />
                </mesh>
              </group>
            </group>

            {/* Magnetic Stirrer Plate Base + Conical Flask */}
            <group position={[0, 0, 0.1]}>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[1.25, 0.18, 1.25]} />
                <meshStandardMaterial color="#343D43" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.48, 0.48, 0.03, 24]} />
                <meshStandardMaterial color="#E8E4DA" roughness={0.35} />
              </mesh>
              <SpinningStirBar active={isStirring} />

              {/* Erlenmeyer Glass Wall */}
              <mesh position={[0, 0.62, 0]}>
                <cylinderGeometry args={[0.14, 0.5, 0.85, 24, 1, true]} />
                <meshPhysicalMaterial color="#DDEAF0" transparent opacity={0.32} roughness={0.08} side={THREE.DoubleSide} />
              </mesh>
              {/* Dynamic Indicator Solution Inside Flask */}
              <mesh position={[0, 0.22 + flaskFillHeight / 2, 0]}>
                <cylinderGeometry args={[0.28, 0.47, flaskFillHeight, 24]} />
                <meshPhysicalMaterial color={indicatorHex} transparent opacity={0.78} roughness={0.15} />
              </mesh>
            </group>

            {/* Volumetric Pipette Rest (Left Foreground) */}
            <group position={[-1.9, 0.18, 0.7]} rotation={[0, 0.15, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.04, 0.04, 1.45, 14]} />
                <meshPhysicalMaterial color="#CFE3EA" transparent opacity={0.55} />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <sphereGeometry args={[0.1, 14, 14]} />
                <meshPhysicalMaterial color="#9EC4D0" transparent opacity={0.65} />
              </mesh>
            </group>

            {/* Digital pH Meter & Electrode (Right Side) */}
            <group position={[1.75, 0.35, -0.3]}>
              <mesh>
                <boxGeometry args={[0.95, 0.68, 0.75]} />
                <meshStandardMaterial color="#2C353C" roughness={0.5} />
              </mesh>
              <MeterTag text={`pH ${pH.toFixed(2)}`} position={[0, 0.62, 0.1]} />
            </group>
          </Suspense>
        </Canvas>
      </div>
    </TitrationCanvasBoundary>
  );
}
