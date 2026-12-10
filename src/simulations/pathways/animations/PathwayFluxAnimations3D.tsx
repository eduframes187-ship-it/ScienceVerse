import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { PathwayAnimationMode } from '../pathwaySchema';

interface FluxProps {
  mode: PathwayAnimationMode;
  isPlaying: boolean;
  speedMultiplier: number;
  lowDetail?: boolean;
}

export function PathwayFluxAnimations3D({ mode, isPlaying, speedMultiplier, lowDetail }: FluxProps) {
  const ionRefs = useRef<(THREE.Mesh | null)[]>([]);
  const electronRef = useRef<THREE.Mesh>(null);
  const ionCount = lowDetail ? 4 : 7;

  const carrierCurve = useMemo(() => {
    if (mode === 'photolysis-z-scheme') {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.0, 0.35, -0.4),
        new THREE.Vector3(-1.5, 0.72, 0.1),
        new THREE.Vector3(0.0, 0.35, -0.2),
        new THREE.Vector3(1.8, 0.85, 0.2),
        new THREE.Vector3(3.4, 0.55, 0.0),
      ]);
    }
    if (mode === 'membrane-signalling') {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, 2.15, 0.2),
        new THREE.Vector3(-1.4, 1.35, 0.2),
        new THREE.Vector3(0.2, 0.45, 0.1),
        new THREE.Vector3(2.1, -0.1, 0.0),
        new THREE.Vector3(3.8, -0.6, -0.35),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.3, 0.45, -0.7),
      new THREE.Vector3(3.0, 0.4, 0.1),
      new THREE.Vector3(3.8, 0.48, -0.35),
      new THREE.Vector3(4.5, 0.36, 0.35),
      new THREE.Vector3(5.2, 0.32, 0.1),
    ]);
  }, [mode]);

  const carrierPts = useMemo(
    () => carrierCurve.getPoints(28).map((v) => [v.x, v.y, v.z] as [number, number, number]),
    [carrierCurve],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime * speedMultiplier;
    if (electronRef.current) {
      const u = isPlaying ? (t * 0.28) % 1 : 0.35;
      electronRef.current.position.copy(carrierCurve.getPointAt(u));
    }
    ionRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const phase = isPlaying ? (t * 0.45 + idx / ionCount) % 1 : (idx / ionCount) * 0.9;
      if (mode === 'chemiosmosis') {
        const isReverseReturn = idx % 3 === 2;
        if (isReverseReturn) {
          mesh.position.set(5.65 + (idx % 2) * 0.16, 1.0 - phase * 1.45, 0.25);
        } else {
          mesh.position.set(2.4 + (idx % 4) * 0.9, -0.3 + phase * 1.35, idx % 2 === 0 ? -0.4 : 0.35);
        }
      } else if (mode === 'photolysis-z-scheme') {
        // Proton pumping into acid lumen then efflux through CF0CF1
        mesh.position.set(-2.2 + (idx % 4) * 1.35, 0.85 - phase * 1.45, (idx % 2 === 0 ? 1 : -1) * 0.35);
      } else if (mode === 'carnitine-acyl' || mode === 'urea-bridge') {
        // Bidirectional shuttle across inner membrane bridge at x=0
        const dir = idx % 2 === 0 ? 1 : -1;
        mesh.position.set(dir * (-1.3 + phase * 2.6), 0.1 + Math.sin(phase * Math.PI) * 0.35, (idx % 3 - 1) * 0.25);
      } else if (mode === 'membrane-signalling') {
        // Intracellular second messenger / Ca2+ pulse wave from membrane toward nucleus
        mesh.position.set(-1.2 + phase * 4.8, 0.7 - phase * 1.15, ((idx % 3) - 1) * 0.32);
      } else if (mode === 'replication-fork' || mode === 'transcription-splice' || mode === 'translation-elongation') {
        mesh.position.set(-1.6 + phase * 4.2, 0.55 + Math.sin(phase * Math.PI) * 0.22, ((idx % 2) - 0.5) * 0.5);
      } else {
        mesh.position.set(-3.2 + phase * 6.4, 0.3 + Math.sin(phase * Math.PI) * 0.25, ((idx % 3) - 1) * 0.35);
      }
    });
  });

  return (
    <group>
      {(mode === 'chemiosmosis' || mode === 'photolysis-z-scheme' || mode === 'membrane-signalling') && (
        <>
          <Line
            points={carrierPts}
            color={mode === 'membrane-signalling' ? '#82799B' : '#B58261'}
            lineWidth={2}
            dashed
            dashSize={0.22}
            gapSize={0.14}
          />
          <mesh ref={electronRef}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshBasicMaterial color="#EAE6DC" />
          </mesh>
        </>
      )}

      {Array.from({ length: ionCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ionRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.062, 10, 10]} />
          <meshBasicMaterial
            color={
              mode === 'photolysis-z-scheme' || mode === 'chemiosmosis'
                ? '#D1A284'
                : mode === 'membrane-signalling'
                ? '#82799B'
                : '#78977D'
            }
          />
        </mesh>
      ))}
    </group>
  );
}
