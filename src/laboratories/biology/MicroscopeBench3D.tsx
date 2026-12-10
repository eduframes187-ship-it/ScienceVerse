import { Component, Suspense, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface MicroscopeBench3DProps {
  objective: 4 | 10 | 40 | 100;
  slideX: number; // -20..20
  slideY: number; // -20..20
  focusOffset: number; // -10..10
  illumination: number; // 20..100
  onSelectObjective: (mag: 4 | 10 | 40 | 100) => void;
}

class ScopeCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

const OBJECTIVE_ANGLES: Record<4 | 10 | 40 | 100, number> = {
  4: 0,
  10: Math.PI / 2,
  40: Math.PI,
  100: (3 * Math.PI) / 2,
};

function TurretAssembly({
  objective,
  onSelectObjective,
}: {
  objective: 4 | 10 | 40 | 100;
  onSelectObjective: (m: 4 | 10 | 40 | 100) => void;
}) {
  const turretRef = useRef<THREE.Group>(null);
  const desiredY = OBJECTIVE_ANGLES[objective];

  useFrame((_, delta) => {
    if (!turretRef.current) return;
    turretRef.current.rotation.y = THREE.MathUtils.lerp(turretRef.current.rotation.y, desiredY, Math.min(1, delta * 5));
  });

  const objectives: { mag: 4 | 10 | 40 | 100; angle: number; color: string; len: number }[] = [
    { mag: 4, angle: 0, color: '#B97C72', len: 0.42 },
    { mag: 10, angle: -Math.PI / 2, color: '#D1A284', len: 0.56 },
    { mag: 40, angle: -Math.PI, color: '#718C9B', len: 0.72 },
    { mag: 100, angle: -(3 * Math.PI) / 2, color: '#EAE6DC', len: 0.82 },
  ];

  return (
    <group ref={turretRef} position={[0, 2.3, 0.25]}>
      {/* Revolving Nosepiece Wheel */}
      <mesh>
        <cylinderGeometry args={[0.38, 0.42, 0.16, 20]} />
        <meshStandardMaterial color="#343D43" metalness={0.6} roughness={0.3} />
      </mesh>
      {objectives.map((obj) => (
        <group
          key={obj.mag}
          rotation={[0, obj.angle, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObjective(obj.mag);
          }}
        >
          <mesh position={[0, -obj.len / 2 - 0.05, 0.22]} rotation={[0.12, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.06, obj.len, 14]} />
            <meshStandardMaterial color="#C8C3B8" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, -obj.len * 0.7, 0.24]} rotation={[0.12, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
            <meshBasicMaterial color={obj.color} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function MicroscopeBench3D({
  objective,
  slideX,
  slideY,
  focusOffset,
  illumination,
  onSelectObjective,
}: MicroscopeBench3DProps) {
  const stageHeight = 1.05 + focusOffset * 0.018;
  const lightIntensity = illumination / 100;

  return (
    <ScopeCanvasBoundary
      fallback={
        <div className="flex h-full min-h-[260px] items-center justify-center rounded-2xl bg-[#242A30] p-4 text-xs text-[#C8C3B8]">
          3D Microscope Stage Fallback Active — Use Ocular Field-of-View right beside.
        </div>
      }
    >
      <div className="h-full w-full">
        <Canvas dpr={[1, 1.5]} camera={{ position: [2.6, 2.6, 3.8], fov: 40 }}>
          <color attach="background" args={['#1B2126']} />
          <ambientLight intensity={0.72} />
          <directionalLight position={[4, 7, 5]} intensity={1.3} color="#FFF8EC" />
          <directionalLight position={[-4, 3, -4]} intensity={0.45} color="#78977D" />

          <Suspense fallback={null}>
            <OrbitControls enableDamping dampingFactor={0.08} minDistance={2.5} maxDistance={7.5} />

            {/* Lab Bench Tabletop */}
            <mesh position={[0, -0.15, 0]} receiveShadow>
              <boxGeometry args={[6.4, 0.24, 4.4]} />
              <meshStandardMaterial color="#27322D" roughness={0.8} />
            </mesh>

            {/* Microscope Heavy Base Foot */}
            <mesh position={[0, 0.14, 0.05]}>
              <boxGeometry args={[1.45, 0.24, 1.85]} />
              <meshStandardMaterial color="#343D43" roughness={0.45} metalness={0.35} />
            </mesh>

            {/* Abbe Condenser & Illuminator Beam */}
            <mesh position={[0, 0.3, 0.45]}>
              <cylinderGeometry args={[0.24, 0.28, 0.14, 20]} />
              <meshStandardMaterial color="#1F2428" />
            </mesh>
            <mesh position={[0, 0.38, 0.45]}>
              <circleGeometry args={[0.18, 20]} />
              <meshBasicMaterial color="#F5E8C8" transparent opacity={0.3 + 0.7 * lightIntensity} />
            </mesh>

            {/* Inclined Curved Microscope Arm Spine */}
            <mesh position={[0, 1.38, -0.58]} rotation={[-0.12, 0, 0]}>
              <boxGeometry args={[0.38, 2.35, 0.46]} />
              <meshStandardMaterial color="#2C353C" roughness={0.42} metalness={0.4} />
            </mesh>
            {/* Top Arm Overhang */}
            <mesh position={[0, 2.48, -0.1]}>
              <boxGeometry args={[0.42, 0.28, 1.15]} />
              <meshStandardMaterial color="#343D43" roughness={0.4} metalness={0.4} />
            </mesh>

            {/* Coarse & Fine Focus Knobs (Right/Left Sides) */}
            <mesh position={[0.26, 0.75, -0.55]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.14, 18]} />
              <meshStandardMaterial color="#B58261" metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0.34, 0.75, -0.55]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.11, 0.11, 0.14, 16]} />
              <meshStandardMaterial color="#EAE6DC" metalness={0.6} roughness={0.25} />
            </mesh>

            {/* Binocular Eyepiece Head (10x Oculars) */}
            <group position={[0, 2.85, 0.18]} rotation={[0.55, 0, 0]}>
              <mesh position={[-0.16, 0.3, 0]}>
                <cylinderGeometry args={[0.1, 0.11, 0.56, 16]} />
                <meshStandardMaterial color="#242A30" metalness={0.5} roughness={0.3} />
              </mesh>
              <mesh position={[0.16, 0.3, 0]}>
                <cylinderGeometry args={[0.1, 0.11, 0.56, 16]} />
                <meshStandardMaterial color="#242A30" metalness={0.5} roughness={0.3} />
              </mesh>
            </group>

            {/* Revolving Nosepiece & Clickable Objectives */}
            <TurretAssembly objective={objective} onSelectObjective={onSelectObjective} />

            {/* Mechanical X-Y Stage & Glass Prepared Slide */}
            <group position={[0, stageHeight, 0.36]}>
              <mesh>
                <boxGeometry args={[1.35, 0.08, 1.15]} />
                <meshStandardMaterial color="#1F2428" roughness={0.5} />
              </mesh>
              {/* Slide Panning Plate */}
              <group position={[slideX * 0.012, 0.06, slideY * 0.012]}>
                <mesh>
                  <boxGeometry args={[0.85, 0.025, 0.3]} />
                  <meshPhysicalMaterial color="#CFE3EA" transparent opacity={0.68} roughness={0.12} />
                </mesh>
                {/* Stained Cover Slip Specimen */}
                <mesh position={[0, 0.018, 0]}>
                  <boxGeometry args={[0.26, 0.01, 0.22]} />
                  <meshStandardMaterial color="#78977D" transparent opacity={0.75} />
                </mesh>
              </group>
            </group>
          </Suspense>
        </Canvas>
      </div>
    </ScopeCanvasBoundary>
  );
}
