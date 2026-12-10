import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { EnzymeComplex, MetaboliteNode } from '../pathwaySchema';

export function SpriteTag({
  text,
  position,
  highlight,
}: {
  text: string;
  position: [number, number, number];
  highlight?: boolean;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 76;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = highlight ? '#303C36' : 'rgba(36, 42, 48, 0.92)';
      ctx.strokeStyle = highlight ? '#B58261' : 'rgba(120, 151, 125, 0.8)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EAE6DC';
      ctx.font = '700 22px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = text.length > 24 ? `${text.slice(0, 22)}…` : text;
      ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, highlight]);

  return (
    <sprite position={position} scale={[1.38, 0.29, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

export function MetaboliteClusterMesh({
  node,
  isSelected,
  isInActiveRxn,
  isolatedDim,
  showLabel,
  molecularScale,
  lowDetail,
  onSelect,
}: {
  node: MetaboliteNode;
  isSelected: boolean;
  isInActiveRxn: boolean;
  isolatedDim: boolean;
  showLabel: boolean;
  molecularScale: number;
  lowDetail?: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const seg = lowDetail ? 10 : 18;
  const opacity = isolatedDim ? 0.16 : 1;
  const transparent = isolatedDim;

  useFrame((state) => {
    if (!groupRef.current) return;
    if (isInActiveRxn) {
      const pulse = 1.15 + Math.sin(state.clock.elapsedTime * 4) * 0.08;
      groupRef.current.scale.setScalar(pulse * molecularScale);
    } else {
      groupRef.current.scale.setScalar((isSelected ? 1.2 : 1.0) * molecularScale);
    }
  });

  const baseColor = isSelected ? '#D1A284' : node.color;

  return (
    <group
      ref={groupRef}
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {node.shapeHint === 'hexose' && (
        <group>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            const r = 0.18;
            return (
              <mesh key={idx} position={[Math.cos(angle) * r, (idx % 2) * 0.04, Math.sin(angle) * r]}>
                <sphereGeometry args={[idx === 5 ? 0.08 : 0.072, seg, seg]} />
                <meshPhysicalMaterial
                  color={idx === 5 ? '#B97C72' : baseColor}
                  roughness={0.28}
                  clearcoat={0.4}
                  transparent={transparent}
                  opacity={opacity}
                />
              </mesh>
            );
          })}
          <mesh>
            <torusGeometry args={[0.17, 0.022, 8, seg]} />
            <meshStandardMaterial color="#D9D2C5" transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      )}

      {(node.shapeHint === 'ring' || node.shapeHint === 'carrier') && (
        <group>
          <mesh>
            <sphereGeometry args={[0.13, seg, seg]} />
            <meshPhysicalMaterial
              color={baseColor}
              roughness={0.25}
              clearcoat={0.45}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0.16, 0.05, 0]}>
            <sphereGeometry args={[0.075, seg, seg]} />
            <meshPhysicalMaterial color="#B58261" roughness={0.3} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[-0.14, -0.04, 0.06]}>
            <sphereGeometry args={[0.07, seg, seg]} />
            <meshPhysicalMaterial color="#718C9B" roughness={0.3} transparent={transparent} opacity={opacity} />
          </mesh>
        </group>
      )}

      {node.shapeHint === 'fatty-acid' && (
        // Realistic hydrocarbon zigzag acyl tail + polar carboxyl head
        <group>
          <mesh position={[-0.22, 0.04, 0]}>
            <sphereGeometry args={[0.1, seg, seg]} />
            <meshPhysicalMaterial color="#B97C72" roughness={0.28} transparent={transparent} opacity={opacity} />
          </mesh>
          {[0, 1, 2, 3, 4].map((c) => (
            <mesh key={c} position={[-0.08 + c * 0.1, (c % 2 === 0 ? 1 : -1) * 0.045, 0]}>
              <sphereGeometry args={[0.068, seg, seg]} />
              <meshPhysicalMaterial color={baseColor} roughness={0.35} transparent={transparent} opacity={opacity} />
            </mesh>
          ))}
        </group>
      )}

      {(node.shapeHint === 'nucleotide' || node.shapeHint === 'polypeptide') && (
        <group>
          {[-0.14, 0, 0.14].map((offset, idx) => (
            <mesh key={idx} position={[offset, idx === 1 ? 0.08 : -0.02, idx === 2 ? 0.05 : 0]}>
              <sphereGeometry args={[idx === 0 ? 0.095 : 0.085, seg, seg]} />
              <meshPhysicalMaterial
                color={idx === 1 ? '#B58261' : baseColor}
                roughness={0.3}
                clearcoat={0.4}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          ))}
        </group>
      )}

      {node.shapeHint === 'triose' && (
        <group>
          {[-0.12, 0, 0.12].map((dx, i) => (
            <mesh key={i} position={[dx, i === 1 ? 0.05 : -0.02, 0]}>
              <sphereGeometry args={[0.082, seg, seg]} />
              <meshPhysicalMaterial color={baseColor} roughness={0.28} clearcoat={0.35} transparent={transparent} opacity={opacity} />
            </mesh>
          ))}
        </group>
      )}

      {(node.shapeHint === 'gas' || node.shapeHint === 'h2o' || node.shapeHint === 'diatomic') && (
        <group>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.095, seg, seg]} />
            <meshPhysicalMaterial color={baseColor} roughness={0.24} clearcoat={0.5} transparent={transparent} opacity={opacity} />
          </mesh>
          <mesh position={[node.shapeHint === 'gas' ? -0.14 : -0.09, node.shapeHint === 'gas' ? 0 : 0.09, 0]}>
            <sphereGeometry args={[0.068, seg, seg]} />
            <meshPhysicalMaterial
              color={node.shapeHint === 'h2o' ? '#E8E4DA' : baseColor}
              roughness={0.28}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
          {node.shapeHint !== 'diatomic' && (
            <mesh position={[node.shapeHint === 'gas' ? 0.14 : 0.09, node.shapeHint === 'gas' ? 0 : 0.09, 0]}>
              <sphereGeometry args={[0.068, seg, seg]} />
              <meshPhysicalMaterial
                color={node.shapeHint === 'h2o' ? '#E8E4DA' : baseColor}
                roughness={0.28}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          )}
        </group>
      )}

      {node.shapeHint === 'ion' && (
        <mesh>
          <octahedronGeometry args={[0.11, 1]} />
          <meshPhysicalMaterial color={baseColor} roughness={0.25} clearcoat={0.5} transparent={transparent} opacity={opacity} />
        </mesh>
      )}

      {(node.shapeHint === 'macromolecule' || node.shapeHint === 'lipid-vesicle') && (
        <mesh>
          <dodecahedronGeometry args={[0.2, 1]} />
          <meshPhysicalMaterial color={baseColor} roughness={0.35} clearcoat={0.25} transparent={transparent} opacity={opacity} />
        </mesh>
      )}

      {(isSelected || isInActiveRxn) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.29, 0.016, 8, 28]} />
          <meshBasicMaterial color={isSelected ? '#D1A284' : '#9BB59F'} />
        </mesh>
      )}

      {!isolatedDim && (showLabel || isSelected || isInActiveRxn) && (
        <SpriteTag text={node.shortLabel} position={[0, 0.36, 0]} highlight={isSelected || isInActiveRxn} />
      )}
    </group>
  );
}

export function EnzymeComplexMesh({
  enzyme,
  isSelected,
  isActiveEnzyme,
  isolatedDim,
  isPlaying,
  speedMultiplier,
  showLabel,
  onSelect,
}: {
  enzyme: EnzymeComplex;
  isSelected: boolean;
  isActiveEnzyme: boolean;
  isolatedDim: boolean;
  isPlaying: boolean;
  speedMultiplier: number;
  showLabel: boolean;
  onSelect: () => void;
}) {
  const rotorRef = useRef<THREE.Group>(null);
  const color = isSelected ? '#D1A284' : enzyme.color;
  const opacity = isolatedDim ? 0.16 : 1;

  useFrame((_, delta) => {
    if ((enzyme.isRotor || enzyme.isHelicase) && rotorRef.current && isPlaying) {
      rotorRef.current.rotation.y += delta * 2.1 * speedMultiplier;
    }
  });

  return (
    <group
      position={enzyme.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {enzyme.isRotor ? (
        <group>
          <mesh>
            <cylinderGeometry args={[0.24, 0.26, 0.42, 14]} />
            <meshPhysicalMaterial color="#8A5E42" roughness={0.3} clearcoat={0.4} transparent={isolatedDim} opacity={opacity} />
          </mesh>
          <group ref={rotorRef}>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.45, 12]} />
              <meshStandardMaterial color="#D9D2C5" metalness={0.25} roughness={0.3} transparent={isolatedDim} opacity={opacity} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.22, -0.58, Math.sin(a) * 0.22]}>
                  <sphereGeometry args={[0.125, 14, 14]} />
                  <meshPhysicalMaterial
                    color={i % 2 === 0 ? '#B58261' : '#78977D'}
                    roughness={0.25}
                    clearcoat={0.5}
                    transparent={isolatedDim}
                    opacity={opacity}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      ) : enzyme.isHelicase ? (
        // Hexameric Toroidal Helicase Unwinding Ring
        <group ref={rotorRef}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.3, 0.11, 12, 24]} />
            <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.4} transparent={isolatedDim} opacity={opacity} />
          </mesh>
        </group>
      ) : enzyme.isRibosome ? (
        // Large 60S + Small 40S Ribosomal Subunit Dock
        <group>
          <mesh position={[0, 0.22, 0]} scale={[1.25, 0.85, 0.95]}>
            <sphereGeometry args={[0.34, 18, 16]} />
            <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.25} transparent={isolatedDim} opacity={opacity} />
          </mesh>
          <mesh position={[0, -0.18, 0]} scale={[1.1, 0.65, 0.9]}>
            <sphereGeometry args={[0.26, 16, 14]} />
            <meshPhysicalMaterial color="#718C9B" roughness={0.35} clearcoat={0.25} transparent={isolatedDim} opacity={opacity} />
          </mesh>
        </group>
      ) : enzyme.isReceptor ? (
        // Transmembrane Receptor Dimer / 7-TM Bundle
        <group>
          {[-0.12, 0.12].map((dx, i) => (
            <mesh key={i} position={[dx, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.72, 14]} />
              <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.45} transparent={isolatedDim} opacity={opacity} />
            </mesh>
          ))}
          <mesh position={[0, 0.42, 0]}>
            <torusGeometry args={[0.16, 0.045, 8, 20]} />
            <meshStandardMaterial color="#D9D2C5" transparent={isolatedDim} opacity={opacity} />
          </mesh>
        </group>
      ) : enzyme.isMembraneComplex ? (
        <group>
          <mesh>
            <cylinderGeometry args={[0.18, 0.21, 0.56, 14]} />
            <meshPhysicalMaterial
              color={color}
              roughness={0.28}
              clearcoat={0.45}
              emissive={isActiveEnzyme ? color : '#000000'}
              emissiveIntensity={isActiveEnzyme ? 0.3 : 0}
              transparent={isolatedDim}
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.17, 14, 14]} />
            <meshPhysicalMaterial color={color} roughness={0.26} clearcoat={0.45} transparent={isolatedDim} opacity={opacity} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <sphereGeometry args={[0.14, 14, 14]} />
            <meshPhysicalMaterial color={color} roughness={0.26} clearcoat={0.45} transparent={isolatedDim} opacity={opacity} />
          </mesh>
        </group>
      ) : (
        <group scale={isActiveEnzyme || isSelected ? 1.2 : 1.0}>
          <mesh position={[-0.08, 0.03, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.3} transparent={isolatedDim} opacity={opacity} />
          </mesh>
          <mesh position={[0.08, -0.02, 0.04]}>
            <sphereGeometry args={[0.105, 12, 12]} />
            <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.3} transparent={isolatedDim} opacity={opacity} />
          </mesh>
        </group>
      )}

      {(isSelected || isActiveEnzyme) && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.14, 0]}>
          <torusGeometry args={[enzyme.isRotor || enzyme.isRibosome ? 0.42 : 0.26, 0.014, 8, 24]} />
          <meshBasicMaterial color={isSelected ? '#D1A284' : '#78977D'} />
        </mesh>
      )}

      {!isolatedDim && (showLabel || isSelected || isActiveEnzyme) && (
        <SpriteTag
          text={enzyme.shortLabel}
          position={[0, enzyme.isRotor || enzyme.isRibosome ? 0.52 : 0.38, 0]}
          highlight={isSelected || isActiveEnzyme}
        />
      )}
    </group>
  );
}

export function ReactionFluxBeam({
  from,
  to,
  isPlaying,
  speedMultiplier,
  color,
}: {
  from: [number, number, number];
  to: [number, number, number];
  isPlaying: boolean;
  speedMultiplier: number;
  color: string;
}) {
  const particleRef = useRef<THREE.Mesh>(null);
  const mid: [number, number, number] = [
    (from[0] + to[0]) / 2,
    Math.max(from[1], to[1]) + 0.36,
    (from[2] + to[2]) / 2,
  ];
  const curve = useMemo(
    () => new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(...mid), new THREE.Vector3(...to)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [from[0], from[1], from[2], to[0], to[1], to[2]],
  );
  const points = useMemo(() => curve.getPoints(22).map((v) => [v.x, v.y, v.z] as [number, number, number]), [curve]);

  useFrame((state) => {
    if (!particleRef.current) return;
    const t = isPlaying ? (state.clock.elapsedTime * 0.65 * speedMultiplier) % 1 : 0.5;
    const pos = curve.getPointAt(t);
    particleRef.current.position.copy(pos);
  });

  return (
    <group>
      <Line points={points} color={color} lineWidth={2.4} />
      <mesh ref={particleRef}>
        <sphereGeometry args={[0.068, 12, 12]} />
        <meshBasicMaterial color="#EAE6DC" />
      </mesh>
    </group>
  );
}
