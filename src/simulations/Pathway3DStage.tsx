import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { BiologicalPathway } from './biologicalPathwaysData';

interface Pathway3DStageProps {
  pathway: BiologicalPathway;
  activeStepIndex: number;
  isPlaying: boolean;
  detailedMode: boolean;
  isDarkStage: boolean;
  onSelectStep: (index: number) => void;
}

class StageErrorBoundary extends Component<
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

function SpriteTag({
  text,
  position,
  isDark,
  highlight,
}: {
  text: string;
  position: [number, number, number];
  isDark: boolean;
  highlight: boolean;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const radius = 18;
      ctx.fillStyle = highlight
        ? '#059669'
        : isDark
          ? 'rgba(15, 23, 42, 0.9)'
          : 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = highlight
        ? '#6EE7B7'
        : isDark
          ? 'rgba(16, 185, 129, 0.45)'
          : 'rgba(5, 150, 105, 0.45)';
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(radius, 8);
      ctx.lineTo(canvas.width - radius, 8);
      ctx.quadraticCurveTo(canvas.width - 8, 8, canvas.width - 8, radius);
      ctx.lineTo(canvas.width - 8, canvas.height - radius);
      ctx.quadraticCurveTo(
        canvas.width - 8,
        canvas.height - 8,
        canvas.width - radius,
        canvas.height - 8,
      );
      ctx.lineTo(radius, canvas.height - 8);
      ctx.quadraticCurveTo(8, canvas.height - 8, 8, canvas.height - radius);
      ctx.lineTo(8, radius);
      ctx.quadraticCurveTo(8, 8, radius, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = highlight ? '#FFFFFF' : isDark ? '#ECFDF5' : '#0F172A';
      ctx.font = '700 26px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const trimmed = text.length > 26 ? `${text.slice(0, 24)}…` : text;
      ctx.fillText(trimmed, canvas.width / 2, canvas.height / 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [text, isDark, highlight]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return (
    <sprite position={position} scale={[2.35, 0.54, 1]}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

function PathwayScene({
  pathway,
  activeStepIndex,
  isPlaying,
  detailedMode,
  isDarkStage,
  onSelectStep,
  resetCounter,
}: Pathway3DStageProps & { resetCounter: number }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const particleRef = useRef<THREE.Mesh>(null);
  const secondaryParticleRef = useRef<THREE.Mesh>(null);
  const activeRingRef = useRef<THREE.Mesh>(null);

  const isCyclic = pathway.id === 'krebs-cycle' || pathway.id === 'calvin-cycle';

  const stagePositions = useMemo<[number, number, number][]>(() => {
    const count = pathway.steps.length;
    if (isCyclic) {
      return pathway.steps.map((_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        return [Math.cos(angle) * 2.5, Math.sin(angle) * 1.45, Math.sin(angle * 2) * 0.35];
      });
    }
    const span = Math.max(1, count - 1);
    return pathway.steps.map((_, i) => {
      const t = i / span;
      const x = -3.1 + t * 6.2;
      const y = Math.sin(t * Math.PI) * 0.65 - 0.15;
      const z = (i % 2 === 0 ? 1 : -1) * 0.35;
      return [x, y, z];
    });
  }, [pathway.steps, isCyclic]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [pathway.id, resetCounter]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (activeRingRef.current) {
      const scale = isPlaying ? 1 + Math.sin(t * 4) * 0.08 : 1.02;
      activeRingRef.current.scale.set(scale, scale, scale);
    }

    if (stagePositions.length < 2) return;
    const fromIdx = activeStepIndex % stagePositions.length;
    const toIdx = isCyclic
      ? (activeStepIndex + 1) % stagePositions.length
      : Math.min(stagePositions.length - 1, activeStepIndex + 1);

    const p1 = new THREE.Vector3(...stagePositions[fromIdx]);
    const p2 = new THREE.Vector3(...stagePositions[toIdx]);
    const alpha = isPlaying ? (t * 0.7) % 1 : 0.5;

    if (particleRef.current) {
      particleRef.current.position.lerpVectors(p1, p2, alpha);
      particleRef.current.position.y += Math.sin(alpha * Math.PI) * 0.35;
    }
    if (secondaryParticleRef.current) {
      const beta = (alpha + 0.5) % 1;
      secondaryParticleRef.current.position.lerpVectors(p1, p2, beta);
      secondaryParticleRef.current.position.y += Math.sin(beta * Math.PI) * 0.25;
    }
  });

  const activePos = stagePositions[activeStepIndex] ?? [0, 0, 0];

  return (
    <>
      <ambientLight intensity={isDarkStage ? 0.6 : 0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.3} />
      <pointLight position={[-4, -3, 4]} intensity={0.45} color="#10B981" />

      {/* Connecting catalytic reaction links */}
      {stagePositions.map((pos, idx) => {
        const hasNext = isCyclic || idx < stagePositions.length - 1;
        if (!hasNext) return null;
        const nextPos = stagePositions[(idx + 1) % stagePositions.length];
        const a = new THREE.Vector3(...pos);
        const b = new THREE.Vector3(...nextPos);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const len = dir.length();
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir.clone().normalize(),
        );
        const isCurrentLink = idx === activeStepIndex;
        return (
          <mesh key={`link-${idx}`} position={mid} quaternion={quat}>
            <cylinderGeometry args={[isCurrentLink ? 0.07 : 0.045, isCurrentLink ? 0.07 : 0.045, len, 16]} />
            <meshStandardMaterial
              color={isCurrentLink ? '#10B981' : isDarkStage ? '#334155' : '#CBD5E1'}
              emissive={isCurrentLink ? '#059669' : '#000000'}
              emissiveIntensity={isCurrentLink ? 0.45 : 0}
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {/* 3D Catalytic Stage Complexes + Cofactor Satellites */}
      {pathway.steps.map((step, idx) => {
        const pos = stagePositions[idx];
        const active = idx === activeStepIndex;
        const nodeColor = active
          ? '#10B981'
          : idx < activeStepIndex
            ? '#0D9488'
            : isDarkStage
              ? '#475569'
              : '#94A3B8';

        return (
          <group key={step.id} position={pos}>
            <mesh onClick={() => onSelectStep(idx)}>
              <sphereGeometry args={[active ? 0.56 : 0.42, 32, 32]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={active ? '#059669' : '#000000'}
                emissiveIntensity={active ? 0.35 : 0}
                roughness={0.22}
                metalness={0.18}
              />
            </mesh>

            {/* Inner substrate core shown in detailed scientific mode */}
            {detailedMode && (
              <mesh position={[0, -0.58, 0.25]}>
                <torusGeometry args={[0.16, 0.05, 12, 24]} />
                <meshStandardMaterial color="#F59E0B" roughness={0.3} />
              </mesh>
            )}

            <SpriteTag
              text={`${step.stepNumber}. ${step.title}`}
              position={[0, active ? 0.95 : 0.78, 0]}
              isDark={isDarkStage}
              highlight={active}
            />
          </group>
        );
      })}

      {/* Halo Ring on active complex */}
      <mesh ref={activeRingRef} position={activePos} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[0.74, 0.04, 16, 48]} />
        <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={0.6} />
      </mesh>

      {/* Moving metabolite & electron energy packets */}
      <mesh ref={particleRef}>
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.85} />
      </mesh>
      <mesh ref={secondaryParticleRef}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#06B6D4" emissive="#0891B2" emissiveIntensity={0.75} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={3.5}
        maxDistance={12}
      />
    </>
  );
}

export function Pathway3DStage(props: Pathway3DStageProps) {
  const [resetCounter, setResetCounter] = useState(0);

  const fallback = (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 text-center text-xs text-slate-600 dark:text-slate-300">
      <p className="font-semibold text-emerald-700 dark:text-emerald-300">
        3D Pathway Stage Unavailable in Current Browser Context
      </p>
      <p className="mt-1">Use the interactive stage sequence below to step through enzymes and cofactors.</p>
    </div>
  );

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-2xl border border-[#444F57] bg-[#242A30] sm:h-[360px]">
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
        <span className="rounded-lg border border-[#4D5860] bg-[#343D43]/90 px-2.5 py-1 text-[10px] font-semibold text-[#EAE6DC]">
          3D Catalytic Flow · Copper = Metabolite · Teal = Electron Carrier
        </span>
      </div>
      <button
        type="button"
        onClick={() => setResetCounter((c) => c + 1)}
        className="absolute right-3 top-3 z-10 rounded-lg border border-[#4D5860] bg-[#343D43]/90 px-2.5 py-1 text-[10px] font-semibold text-[#EAE6DC] hover:bg-[#3E4950]"
      >
        Reset Camera
      </button>

      <StageErrorBoundary fallback={fallback}>
        <Suspense fallback={<div className="flex h-full items-center justify-center text-xs text-[#C8C3B8]">Loading 3D pathway stage…</div>}>
          <Canvas camera={{ position: [0, 0.8, 7.2], fov: 46 }} dpr={[1, 1.75]}>
            <color attach="background" args={[props.isDarkStage ? '#1E2328' : '#28332E']} />
            <PathwayScene {...props} resetCounter={resetCounter} />
          </Canvas>
        </Suspense>
      </StageErrorBoundary>
    </div>
  );
}
