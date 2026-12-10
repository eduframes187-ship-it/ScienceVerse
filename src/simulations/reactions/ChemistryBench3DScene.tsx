import { Component, Suspense, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ChemicalSubstance, ValidatedMixtureReaction } from './reactionLabDatabase';

interface ChemistryBench3DProps {
  activeTubeIndex: 0 | 1 | 2;
  subA: ChemicalSubstance | null;
  subB: ChemicalSubstance | null;
  reaction: ValidatedMixtureReaction | null;
  mixed: boolean;
  isPlaying: boolean;
  progress: number; // 0..1
  temperatureC: number;
  pH: number;
  onSelectTube: (idx: 0 | 1 | 2) => void;
}

class ChemCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function GlassTag({ text, position, accent }: { text: string; position: [number, number, number]; accent?: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(28, 34, 39, 0.94)';
      ctx.strokeStyle = accent ?? '#718C9B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 20px system-ui, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.slice(0, 22), canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, accent]);

  return (
    <sprite position={position} scale={[1.25, 0.28, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function ReactionEffects3D({
  reaction,
  mixed,
  isPlaying,
  progress,
}: {
  reaction: ValidatedMixtureReaction;
  mixed: boolean;
  isPlaying: boolean;
  progress: number;
}) {
  const bubbleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const flakeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const burstRef = useRef<THREE.Mesh>(null);
  const sodiumRef = useRef<THREE.Mesh>(null);

  const showGas =
    mixed &&
    (reaction.visualEffect === 'gas-evolution' ||
      reaction.visualEffect === 'catalytic-decomposition' ||
      reaction.visualEffect === 'sodium-water-burst');
  const showPrecip =
    mixed &&
    (reaction.visualEffect === 'precipitation' || reaction.visualEffect === 'metal-displacement');

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (showGas && isPlaying) {
      bubbleRefs.current.forEach((m, i) => {
        if (!m) return;
        const p = (t * 0.9 + i * 0.14) % 1;
        m.position.set(Math.sin(i * 2.1 + t * 2) * 0.12, 0.35 + p * 0.9, Math.cos(i * 1.7) * 0.12);
      });
    }
    if (showPrecip && isPlaying) {
      flakeRefs.current.forEach((m, i) => {
        if (!m) return;
        const drop = Math.min(1, progress * 1.15 + (i % 3) * 0.08);
        const y = 0.72 - drop * 0.42;
        m.position.set(Math.cos(i * 1.9) * 0.13, Math.max(0.28, y), Math.sin(i * 1.4) * 0.13);
      });
    }
    if (reaction.visualEffect === 'sodium-water-burst' && mixed && isPlaying) {
      if (sodiumRef.current) {
        sodiumRef.current.position.set(Math.sin(t * 9) * 0.11, 0.85, Math.cos(t * 11) * 0.11);
      }
      if (burstRef.current) {
        const s = 0.4 + Math.abs(Math.sin(t * 7)) * 0.55;
        burstRef.current.scale.setScalar(s);
      }
    }
  });

  if (!mixed) return null;

  return (
    <group>
      {showGas &&
        Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={`b-${i}`}
            ref={(el) => {
              bubbleRefs.current[i] = el;
            }}
            position={[0, 0.5, 0]}
          >
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#EAE6DC" transparent opacity={0.75} />
          </mesh>
        ))}

      {showPrecip &&
        Array.from({ length: 14 }).map((_, i) => (
          <mesh
            key={`p-${i}`}
            ref={(el) => {
              flakeRefs.current[i] = el;
            }}
            position={[0, 0.5, 0]}
          >
            <dodecahedronGeometry args={[0.032, 0]} />
            <meshStandardMaterial color={reaction.precipitateHex ?? '#E3B93B'} roughness={0.4} />
          </mesh>
        ))}

      {reaction.visualEffect === 'sodium-water-burst' && (
        <group>
          <mesh ref={sodiumRef} position={[0, 0.85, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#D9D2C5" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh ref={burstRef} position={[0, 1.0, 0]}>
            <sphereGeometry args={[0.25, 14, 14]} />
            <meshBasicMaterial color="#E09145" transparent opacity={0.45} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function ChemistryBench3DScene({
  activeTubeIndex,
  subA,
  subB,
  reaction,
  mixed,
  isPlaying,
  progress,
  temperatureC,
  pH,
  onSelectTube,
}: ChemistryBench3DProps) {
  const activeLiquidHex = useMemo(() => {
    if (mixed && reaction) {
      return progress > 0.35 ? reaction.finalHex : reaction.initialHex;
    }
    return subA?.appearanceColor ?? subB?.appearanceColor ?? '#B8D4DE';
  }, [mixed, reaction, progress, subA, subB]);

  const fillHeight = mixed ? 0.65 : subA && subB ? 0.62 : subA || subB ? 0.36 : 0;

  return (
    <ChemCanvasBoundary
      fallback={
        <div className="flex h-full min-h-[320px] items-center justify-center rounded-2xl bg-[#242A30] p-4 text-xs text-[#C8C3B8]">
          3D Chemistry Lab Fallback Active — Use Reagent Controls &amp; Observation Notebook.
        </div>
      }
    >
      <div className="h-full w-full">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0.4, 2.7, 5.2], fov: 42 }}>
          <color attach="background" args={['#1B2126']} />
          <ambientLight intensity={0.76} />
          <directionalLight position={[5, 8, 5]} intensity={1.35} color="#FFF8EC" />
          <directionalLight position={[-5, 4, -4]} intensity={0.45} color="#718C9B" />

          <Suspense fallback={null}>
            <OrbitControls enableDamping dampingFactor={0.08} minDistance={2.8} maxDistance={9.5} />

            {/* Laboratory Chemical Benchtop */}
            <mesh position={[0, -0.15, 0]} receiveShadow>
              <boxGeometry args={[9.2, 0.24, 4.8]} />
              <meshStandardMaterial color="#272F36" roughness={0.78} />
            </mesh>

            {/* Wooden Test Tube Rack Holding 3 Interactive Test Tubes (Left/Center) */}
            <group position={[-1.4, 0, -0.35]}>
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[2.3, 0.14, 0.72]} />
                <meshStandardMaterial color="#6A4E3C" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.88, 0]}>
                <boxGeometry args={[2.3, 0.08, 0.68]} />
                <meshStandardMaterial color="#6A4E3C" roughness={0.65} />
              </mesh>
              {([-0.7, 0, 0.7] as const).map((tx, idx) => {
                const isSelected = activeTubeIndex === idx;
                return (
                  <group
                    key={idx}
                    position={[tx, 0.75, 0]}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTube(idx as 0 | 1 | 2);
                    }}
                  >
                    <mesh>
                      <cylinderGeometry args={[0.14, 0.14, 1.25, 16, 1, true]} />
                      <meshPhysicalMaterial
                        color={isSelected ? '#E6F2F5' : '#C8DCE3'}
                        transparent
                        opacity={0.36}
                        roughness={0.08}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                    {isSelected && fillHeight > 0 && (
                      <mesh position={[0, -0.58 + fillHeight * 0.45, 0]}>
                        <cylinderGeometry args={[0.115, 0.115, fillHeight * 0.9, 14]} />
                        <meshPhysicalMaterial color={activeLiquidHex} transparent opacity={0.82} roughness={0.18} />
                      </mesh>
                    )}
                    {isSelected && (
                      <mesh position={[0, -0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
                        <torusGeometry args={[0.2, 0.02, 8, 20]} />
                        <meshBasicMaterial color="#B58261" />
                      </mesh>
                    )}
                  </group>
                );
              })}
              <GlassTag text={`Active: Tube #${activeTubeIndex + 1}`} position={[0, 1.65, 0]} accent="#B58261" />
            </group>

            {/* Primary Observation Beaker Stage (Center Foreground) */}
            <group position={[0.45, 0, 0.45]}>
              <mesh position={[0, 0.56, 0]}>
                <cylinderGeometry args={[0.38, 0.36, 1.05, 22, 1, true]} />
                <meshPhysicalMaterial color="#DDEAF0" transparent opacity={0.32} roughness={0.08} side={THREE.DoubleSide} />
              </mesh>
              {fillHeight > 0 && (
                <mesh position={[0, 0.08 + (fillHeight * 0.72) / 2, 0]}>
                  <cylinderGeometry args={[0.34, 0.34, fillHeight * 0.72, 20]} />
                  <meshPhysicalMaterial color={activeLiquidHex} transparent opacity={0.82} roughness={0.15} />
                </mesh>
              )}
              {/* Glass Stirring Rod */}
              <mesh position={[0.12, 0.72, 0.05]} rotation={[0.12, 0, -0.22]}>
                <cylinderGeometry args={[0.02, 0.02, 1.45, 10]} />
                <meshPhysicalMaterial color="#EAE6DC" transparent opacity={0.7} />
              </mesh>
              {reaction && <ReactionEffects3D reaction={reaction} mixed={mixed} isPlaying={isPlaying} progress={progress} />}
            </group>

            {/* Reagent Bottles Shelf (Back Right) */}
            <group position={[2.25, 0, -1.05]}>
              {[-0.55, 0, 0.55].map((bx, i) => (
                <group key={i} position={[bx, 0.4, 0]}>
                  <mesh>
                    <cylinderGeometry args={[0.18, 0.18, 0.72, 14]} />
                    <meshPhysicalMaterial color={['#7A543E', '#3B4D5B', '#4D6B4F'][i]} roughness={0.28} clearcoat={0.4} />
                  </mesh>
                  <mesh position={[0, 0.42, 0]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.16, 12]} />
                    <meshStandardMaterial color="#1B2126" />
                  </mesh>
                </group>
              ))}
              <GlassTag text="Reagent Shelf" position={[0, 1.05, 0]} accent="#78977D" />
            </group>

            {/* Digital Balance & Thermometer / pH Instrument Console (Right Foreground) */}
            <group position={[2.35, 0.18, 0.55]}>
              <mesh>
                <boxGeometry args={[1.3, 0.32, 0.95]} />
                <meshStandardMaterial color="#343D43" roughness={0.5} />
              </mesh>
              <GlassTag
                text={`${temperatureC.toFixed(1)} °C · pH ${pH.toFixed(1)}`}
                position={[0, 0.55, 0]}
                accent={temperatureC > 35 ? '#B97C72' : temperatureC < 18 ? '#718C9B' : '#9BB59F'}
              />
            </group>
          </Suspense>
        </Canvas>
      </div>
    </ChemCanvasBoundary>
  );
}
