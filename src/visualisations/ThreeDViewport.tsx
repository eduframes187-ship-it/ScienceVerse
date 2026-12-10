import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Science3DModel, SceneNode } from './models3d';

export type VisualMode = 'ball-and-stick' | 'space-filling' | 'wireframe';
export type CameraAnglePreset = 'iso' | 'front' | 'top' | 'side';

interface ThreeDViewportProps {
  model: Science3DModel;
  mode: VisualMode;
  showLabels: boolean;
  selectedNodeId: string | null;
  onSelectNode: (node: SceneNode) => void;
  resetSignal: number;
  explodeFactor?: number; // 0..1
  animate?: boolean;
  cameraPreset?: CameraAnglePreset;
  isDarkStage?: boolean;
}

const CAMERA_POSITIONS: Record<CameraAnglePreset, [number, number, number]> = {
  iso: [0, 1.5, 5.4],
  front: [0, 0, 5.8],
  top: [0, 5.8, 0.01],
  side: [5.8, 0.4, 0],
};

function SpriteLabel({ text, position }: { text: string; position: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(24, 32, 44, 0.88)';
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(10, 8, 236, 48, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 33, 212);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={position} scale={[1.02, 0.25, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function getExplodedPos(node: SceneNode, explodeFactor: number): [number, number, number] {
  const scale = node.explodeScale ?? 1;
  if (explodeFactor <= 0 || scale === 0) return node.position;
  const mult = 1 + explodeFactor * 0.75 * scale;
  return [node.position[0] * mult, node.position[1] * mult, node.position[2] * mult];
}

function SceneContent({
  model,
  mode,
  showLabels,
  selectedNodeId,
  onSelectNode,
  resetSignal,
  explodeFactor = 0,
  animate = true,
  cameraPreset = 'iso',
}: ThreeDViewportProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (controlsRef.current) {
      const targetPos = CAMERA_POSITIONS[cameraPreset];
      controlsRef.current.object.position.set(targetPos[0], targetPos[1], targetPos[2]);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetSignal, cameraPreset]);

  useFrame((_, delta) => {
    if (!animate || !groupRef.current) return;
    if (model.animateHint === 'spin' || model.animateHint === 'wave') {
      groupRef.current.rotation.y += delta * 0.22;
    }
  });

  const explodedPositions = useMemo(
    () => model.nodes.map((node) => getExplodedPos(node, explodeFactor)),
    [model.nodes, explodeFactor],
  );

  const studioParticles = useMemo(() => {
    const pts: Array<[number, number, number, number]> = [];
    for (let i = 0; i < 24; i++) {
      const a = i * 1.37;
      const r = 3.1 + (i % 4) * 0.55;
      pts.push([
        Math.cos(a) * r,
        Math.sin(i * 0.91) * 2.2,
        Math.sin(a) * r * 0.7 - 0.6,
        0.035 + (i % 3) * 0.015,
      ]);
    }
    return pts;
  }, []);

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[6, 8, 7]} intensity={1.35} color="#F4EFE6" />
      <directionalLight position={[-6, -2, 5]} intensity={0.5} color="#A6BCC8" />
      <pointLight
        position={[4, -4, -4]}
        intensity={0.55}
        color={model.subject === 'chemistry' ? '#B58261' : model.subject === 'biology' ? '#78977D' : '#718C9B'}
      />

      {/* Subtle ambient dust particles in soft muted tone */}
      {model.subject === 'chemistry' &&
        studioParticles.map(([px, py, pz, pr], idx) => (
          <mesh key={`dust-${idx}`} position={[px, py, pz]}>
            <sphereGeometry args={[pr, 10, 10]} />
            <meshBasicMaterial color="#D9D2C5" transparent opacity={0.18} />
          </mesh>
        ))}

      <group ref={groupRef}>
        {/* Bonds / Vectors */}
        {mode !== 'space-filling' &&
          model.bonds.map((bond, i) => {
            const p1 = explodedPositions[bond.from];
            const p2 = explodedPositions[bond.to];
            if (bond.order === 2) {
              const offset = 0.08;
              return (
                <group key={`${model.id}-b-${i}`}>
                  <Line
                    points={[
                      [p1[0], p1[1] + offset, p1[2]],
                      [p2[0], p2[1] + offset, p2[2]],
                    ]}
                    color={bond.color ?? (model.subject === 'chemistry' ? '#E2E8F0' : '#64748B')}
                    lineWidth={2.5}
                  />
                  <Line
                    points={[
                      [p1[0], p1[1] - offset, p1[2]],
                      [p2[0], p2[1] - offset, p2[2]],
                    ]}
                    color={bond.color ?? (model.subject === 'chemistry' ? '#E2E8F0' : '#64748B')}
                    lineWidth={2.5}
                  />
                </group>
              );
            }
            return (
              <Line
                key={`${model.id}-b-${i}`}
                points={[p1, p2]}
                color={bond.color ?? (model.subject === 'chemistry' ? '#E2E8F0' : '#64748B')}
                lineWidth={2.5}
              />
            );
          })}

        {/* 3D Nodes with Glossy Physical Clearcoat Material */}
        {model.nodes.map((node, idx) => {
          const pos = explodedPositions[idx];
          const isShell = Boolean(node.transparent);
          const isSelected = selectedNodeId === node.id;
          const radiusScale = mode === 'space-filling' && !isShell ? 1.8 : 1;
          const r = node.radius * radiusScale;
          const isRoseChem =
            model.subject === 'chemistry' && (node.color.toUpperCase() === '#EF4444' || node.label === 'O');
          const resolvedColor = isSelected ? '#B58261' : isRoseChem ? '#B97C72' : node.color;

          return (
            <group key={`${model.id}-${node.id}`} position={pos} rotation={node.rotation ?? [0, 0, 0]}>
              <mesh
                scale={node.scale ?? [1, 1, 1]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNode(node);
                }}
              >
                {node.shape === 'box' ? (
                  <boxGeometry args={[r * 1.6, r * 1.6, r * 1.6]} />
                ) : node.shape === 'cylinder' ? (
                  <cylinderGeometry args={[r * 0.7, r * 0.85, r * 1.8, 24]} />
                ) : node.shape === 'torus' ? (
                  <torusGeometry args={[r, 0.045, 16, 48]} />
                ) : (
                  <sphereGeometry args={[r, 32, 32]} />
                )}
                <meshPhysicalMaterial
                  color={resolvedColor}
                  wireframe={
                    mode === 'wireframe' ||
                    (isShell && node.shape !== 'torus' && node.opacity !== undefined && node.opacity < 0.3)
                  }
                  transparent={isShell}
                  opacity={node.opacity ?? 1}
                  roughness={isShell ? 0.32 : 0.24}
                  metalness={0.08}
                  clearcoat={isShell ? 0.25 : 0.55}
                  clearcoatRoughness={0.2}
                  reflectivity={0.6}
                />
              </mesh>

              {showLabels && !(node.opacity !== undefined && node.opacity < 0.3) && (
                <SpriteLabel text={node.label} position={[0, r + 0.24, 0]} />
              )}
            </group>
          );
        })}
      </group>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={12}
      />
    </>
  );
}

export default function ThreeDViewport(props: ThreeDViewportProps) {
  const bgHex = props.isDarkStage
    ? '#1D2227'
    : props.model.subject === 'chemistry'
      ? '#2C343B'
      : props.model.subject === 'biology'
        ? '#2A342F'
        : '#242A30';

  return (
    <Canvas
      camera={{ position: [0, 1.5, 5.4], fov: 45 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      dpr={[1, 2]}
    >
      <color attach="background" args={[bgHex]} />
      <SceneContent {...props} />
    </Canvas>
  );
}
