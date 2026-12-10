import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { PathwayDefinition, ViewScaleMode } from './pathwaySchema';
import { OrganelleEnvironments3D } from './compartments/OrganelleEnvironments3D';
import { EnzymeComplexMesh, MetaboliteClusterMesh, ReactionFluxBeam } from './molecules/MetaboliteMeshes3D';
import { PathwayFluxAnimations3D } from './animations/PathwayFluxAnimations3D';

export type SelectedBioObject =
  | { type: 'metabolite'; id: string }
  | { type: 'enzyme'; id: string }
  | { type: 'compartment'; id: string }
  | null;

interface OrganelleBioScene3DProps {
  pathway: PathwayDefinition;
  activeStageId: string;
  activeReactionIndex: number;
  selectedObject: SelectedBioObject;
  viewMode: ViewScaleMode;
  isolateSelected: boolean;
  showLabels: boolean;
  showAdvancedComplexes: boolean;
  isPlaying: boolean;
  speedMultiplier: number;
  cameraFocusPos: [number, number, number];
  cameraFocusTarget: [number, number, number];
  cameraSignal: number;
  lowDetail?: boolean;
  isDarkStage?: boolean;
  onSelectObject: (obj: SelectedBioObject) => void;
}

class BioCanvasErrorBoundary extends Component<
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

function CameraController({
  focusPos,
  focusTarget,
  cameraSignal,
}: {
  focusPos: [number, number, number];
  focusTarget: [number, number, number];
  cameraSignal: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3(...focusPos));
  const desiredTarget = useRef(new THREE.Vector3(...focusTarget));
  const animatingRef = useRef(false);

  useEffect(() => {
    desiredPos.current.set(...focusPos);
    desiredTarget.current.set(...focusTarget);
    animatingRef.current = true;
  }, [focusPos, focusTarget, cameraSignal]);

  useFrame((state, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 3.8);
    state.camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();
    if (state.camera.position.distanceTo(desiredPos.current) < 0.06) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.075}
      minDistance={1.9}
      maxDistance={18.5}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

export function OrganelleBioScene3D({
  pathway,
  activeStageId,
  activeReactionIndex,
  selectedObject,
  viewMode,
  isolateSelected,
  showLabels,
  showAdvancedComplexes,
  isPlaying,
  speedMultiplier,
  cameraFocusPos,
  cameraFocusTarget,
  cameraSignal,
  lowDetail,
  isDarkStage,
  onSelectObject,
}: OrganelleBioScene3DProps) {
  const activeReaction = pathway.reactions[activeReactionIndex] ?? pathway.reactions[0];
  const metaboliteMap = useMemo(() => new Map(pathway.metabolites.map((m) => [m.id, m])), [pathway.metabolites]);
  const molecularScale = viewMode === 'molecular' ? 1.24 : viewMode === 'overview' ? 0.94 : 1.04;

  const reactionBeams = useMemo(() => {
    const beams: { id: string; from: [number, number, number]; to: [number, number, number]; active: boolean }[] = [];
    pathway.reactions.forEach((rxn, idx) => {
      const fromNode = metaboliteMap.get(rxn.reactantIds[0]);
      const toNode = metaboliteMap.get(rxn.productIds[0]);
      if (fromNode && toNode) {
        beams.push({
          id: rxn.id,
          from: fromNode.position,
          to: toNode.position,
          active: idx === activeReactionIndex,
        });
      }
    });
    return beams;
  }, [pathway.reactions, metaboliteMap, activeReactionIndex]);

  const fallbackUI = (
    <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-[#78977D]/30 bg-[#242A30] p-6 text-center text-[#EAE6DC]">
      <p className="text-sm font-semibold">3D WebGL Renderer Unavailable — Accessible Step Sequence Active</p>
      <p className="mt-2 max-w-md text-xs text-[#C8C3B8]">
        Your device or browser restricted WebGL contexts. Use the Stage Breakdown, L1–L4 Depth tabs, Visual Reference card,
        and Knowledge Check below for complete verified pathway study.
      </p>
    </div>
  );

  return (
    <BioCanvasErrorBoundary fallback={fallbackUI}>
      <div className="h-full w-full">
        <Canvas
          dpr={lowDetail ? [1, 1] : [1, 1.5]}
          camera={{ position: cameraFocusPos, fov: 44 }}
          gl={{ antialias: !lowDetail, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[isDarkStage ? '#192024' : '#242A30']} />
          <ambientLight intensity={0.72} color="#EAE6DC" />
          <directionalLight position={[6, 9, 6]} intensity={1.35} color="#FFF8EC" />
          <directionalLight position={[-6, 4, -5]} intensity={0.55} color="#78977D" />
          <pointLight position={[3, 2, 2]} intensity={0.45} color="#B58261" />

          <Suspense fallback={null}>
            <CameraController focusPos={cameraFocusPos} focusTarget={cameraFocusTarget} cameraSignal={cameraSignal} />

            {/* Dedicated 3D Cellular Organelle / Membrane Environment */}
            <OrganelleEnvironments3D
              environment={pathway.organelleEnvironment}
              lowDetail={lowDetail}
              isDarkStage={isDarkStage}
              compartments={pathway.compartments}
              onSelectCompartment={(id) => onSelectObject({ type: 'compartment', id })}
            />

            {/* Reaction Connections */}
            {reactionBeams
              .filter((b) => !isolateSelected || b.active)
              .map((b) => (
                <ReactionFluxBeam
                  key={b.id}
                  from={b.from}
                  to={b.to}
                  isPlaying={isPlaying && b.active}
                  speedMultiplier={speedMultiplier}
                  color={b.active ? '#D1A284' : '#5E7466'}
                />
              ))}

            {/* Biochemical Flux Animations (H+ gradient, photolysis, replication/transcription/signalling) */}
            <PathwayFluxAnimations3D
              mode={pathway.animationMode}
              isPlaying={isPlaying}
              speedMultiplier={speedMultiplier}
              lowDetail={lowDetail}
            />

            {/* Metabolites, Nucleotides, Lipids & Macromolecules */}
            {pathway.metabolites.map((m) => {
              const isSelected = selectedObject?.type === 'metabolite' && selectedObject.id === m.id;
              const isInActiveRxn = Boolean(
                activeReaction && (activeReaction.reactantIds.includes(m.id) || activeReaction.productIds.includes(m.id)),
              );
              const isolatedDim =
                isolateSelected &&
                !isSelected &&
                !(selectedObject?.type === 'enzyme' && isInActiveRxn) &&
                (!selectedObject ? !isInActiveRxn : selectedObject.type !== 'metabolite' && !isInActiveRxn);
              return (
                <MetaboliteClusterMesh
                  key={m.id}
                  node={m}
                  isSelected={isSelected}
                  isInActiveRxn={isInActiveRxn || m.stageId === activeStageId}
                  isolatedDim={isolatedDim}
                  showLabel={showLabels && viewMode !== 'overview'}
                  molecularScale={molecularScale}
                  lowDetail={lowDetail}
                  onSelect={() => onSelectObject({ type: 'metabolite', id: m.id })}
                />
              );
            })}

            {/* Enzymes, Complexes, Receptors, Ribosomes & Helicases */}
            {showAdvancedComplexes &&
              pathway.enzymes.map((e) => {
                const isSelected = selectedObject?.type === 'enzyme' && selectedObject.id === e.id;
                const isActiveEnzyme = activeReaction?.enzymeId === e.id;
                const isolatedDim = isolateSelected && !isSelected && (!selectedObject ? !isActiveEnzyme : true);
                return (
                  <EnzymeComplexMesh
                    key={e.id}
                    enzyme={e}
                    isSelected={isSelected}
                    isActiveEnzyme={isActiveEnzyme}
                    isolatedDim={isolatedDim}
                    isPlaying={isPlaying}
                    speedMultiplier={speedMultiplier}
                    showLabel={showLabels && viewMode !== 'overview'}
                    onSelect={() => onSelectObject({ type: 'enzyme', id: e.id })}
                  />
                );
              })}
          </Suspense>
        </Canvas>
      </div>
    </BioCanvasErrorBoundary>
  );
}
