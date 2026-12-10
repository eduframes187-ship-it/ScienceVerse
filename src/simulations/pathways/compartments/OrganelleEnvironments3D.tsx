import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { OrganelleEnvironment, PathwayCompartment } from '../pathwaySchema';

interface EnvironmentProps {
  environment: OrganelleEnvironment;
  lowDetail?: boolean;
  isDarkStage?: boolean;
  compartments: PathwayCompartment[];
  onSelectCompartment?: (compartmentId: string) => void;
}

function CristaeMitochondrion({ lowDetail, onClick }: { lowDetail?: boolean; onClick?: () => void }) {
  const cristaeCurves = useMemo(() => {
    const outerPts: THREE.Vector3[] = [];
    const innerFoldPts: THREE.Vector3[] = [];
    const steps = lowDetail ? 44 : 88;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      // Organic bean-shaped mitochondrion perimeter centered at (2.2, 0.1)
      const rx = 3.75;
      const rz = 1.95;
      const beanIndent = Math.cos(a) * 0.28 * Math.sin(a * 2);
      const x = 2.2 + Math.cos(a) * rx;
      const z = 0.08 + Math.sin(a) * rz + beanIndent;
      outerPts.push(new THREE.Vector3(x, -0.04, z));
    }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = -0.8 + t * 6.0;
      const ridge = Math.sin(t * Math.PI * 10) * 1.18 * Math.sin(t * Math.PI);
      innerFoldPts.push(new THREE.Vector3(x, -0.02, ridge + 0.08));
    }
    return {
      outerRimCurve: new THREE.CatmullRomCurve3(outerPts, true),
      cristaeSplinePts: innerFoldPts.map((v) => [v.x, v.y, v.z] as [number, number, number]),
    };
  }, [lowDetail]);

  return (
    <group
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Cytosol Workspace Bench (Left) */}
      <mesh position={[-4.8, 0.22, 0.1]} receiveShadow>
        <boxGeometry args={[3.9, 0.16, 4.3]} />
        <meshStandardMaterial color="#27322D" roughness={0.82} opacity={0.92} transparent />
      </mesh>
      <Line
        points={[
          [-6.7, 0.32, -2.0],
          [-2.85, 0.32, -2.0],
          [-2.85, 0.32, 2.2],
          [-6.7, 0.32, 2.2],
          [-6.7, 0.32, -2.0],
        ]}
        color="#78977D"
        lineWidth={1.6}
      />

      {/* Deep Cut-Away Mitochondrion Basin Base */}
      <mesh position={[2.2, -0.58, 0.08]} scale={[2.35, 0.42, 1.3]} receiveShadow>
        <sphereGeometry args={[1.9, lowDetail ? 20 : 40, lowDetail ? 14 : 28]} />
        <meshPhysicalMaterial
          color="#6B4431"
          roughness={0.48}
          clearcoat={0.22}
          transparent
          opacity={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Thick Sculpted Cut-Away Outer Membrane Rim */}
      <mesh>
        <tubeGeometry args={[cristaeCurves.outerRimCurve, lowDetail ? 40 : 80, 0.18, lowDetail ? 8 : 14, true]} />
        <meshPhysicalMaterial color="#8E5B3E" roughness={0.38} clearcoat={0.28} />
      </mesh>

      {/* Warm Amber Matrix Cavity Floor */}
      <mesh position={[2.2, -0.32, 0.08]} scale={[2.12, 0.22, 1.1]} receiveShadow>
        <sphereGeometry args={[1.82, lowDetail ? 18 : 34, lowDetail ? 12 : 20]} />
        <meshStandardMaterial color="#4D2C24" roughness={0.62} />
      </mesh>

      {/* Sculpted Inner Cristae Folding Wall & Baffles */}
      <Line points={cristaeCurves.cristaeSplinePts} color="#D1A284" lineWidth={3.8} />
      {[-0.4, 0.55, 1.5, 2.45, 3.4, 4.35].map((bx, i) => (
        <mesh key={i} position={[bx, -0.14, (i % 2 === 0 ? 1 : -1) * 0.55]} rotation={[0, i % 2 === 0 ? 0.14 : -0.14, 0]}>
          <boxGeometry args={[0.16, 0.32, 1.15]} />
          <meshPhysicalMaterial color="#9E6A4C" roughness={0.42} clearcoat={0.25} />
        </mesh>
      ))}

      {/* Circular Matrix Krebs Cycle Track */}
      <mesh position={[1.45, -0.08, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.048, 10, lowDetail ? 24 : 44]} />
        <meshStandardMaterial color="#EAE6DC" roughness={0.35} opacity={0.8} transparent />
      </mesh>

      {/* Elevated Intermembrane Space Proton Halo Ring */}
      <mesh position={[4.1, 0.08, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.38, 0.07, 10, lowDetail ? 24 : 42]} />
        <meshStandardMaterial color="#718C9B" roughness={0.38} transparent opacity={0.62} />
      </mesh>
    </group>
  );
}

function ChloroplastCutaway({ lowDetail, onClick }: { lowDetail?: boolean; onClick?: () => void }) {
  const thylakoidPositions: [number, number][] = [
    [-3.1, -0.7],
    [-2.0, 0.65],
    [-1.1, -0.55],
  ];
  const outerRimCurve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = lowDetail ? 40 : 80;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 5.2, -0.04, Math.sin(a) * 2.65));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  }, [lowDetail]);

  return (
    <group
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Double-Membrane Chloroplast Cut-Away Capsule */}
      <mesh position={[0, -0.62, 0]} scale={[2.68, 0.48, 1.44]} receiveShadow>
        <sphereGeometry args={[2.0, lowDetail ? 20 : 38, lowDetail ? 14 : 26]} />
        <meshPhysicalMaterial
          color="#3A5941"
          roughness={0.4}
          clearcoat={0.32}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Thick Sculpted Outer Envelope Cutaway Rim */}
      <mesh>
        <tubeGeometry args={[outerRimCurve, lowDetail ? 38 : 76, 0.18, lowDetail ? 8 : 14, true]} />
        <meshPhysicalMaterial color="#588B5D" roughness={0.36} clearcoat={0.32} />
      </mesh>
      {/* Aqueous Stroma Bed */}
      <mesh position={[0, -0.32, 0]} scale={[2.45, 0.28, 1.28]} receiveShadow>
        <sphereGeometry args={[1.9, lowDetail ? 18 : 32, lowDetail ? 12 : 20]} />
        <meshStandardMaterial color="#253E2C" roughness={0.68} />
      </mesh>
      {/* Stacked Thylakoid Grana Columns */}
      {thylakoidPositions.map(([gx, gz], colIdx) => (
        <group key={colIdx} position={[gx, 0, gz]}>
          {[0, 1, 2, 3, 4].map((disk) => (
            <mesh key={disk} position={[0, -0.14 + disk * 0.2, 0]}>
              <cylinderGeometry args={[0.56, 0.6, 0.13, lowDetail ? 14 : 24]} />
              <meshPhysicalMaterial color="#659B69" roughness={0.32} clearcoat={0.38} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Stromal Lamellae Interconnects */}
      <Line
        points={[
          [-3.1, 0.22, -0.7],
          [-2.0, 0.26, 0.65],
          [-1.1, 0.22, -0.55],
        ]}
        color="#9BB59F"
        lineWidth={2.8}
      />
      {/* Calvin Cycle Stroma Track */}
      <mesh position={[2.4, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.068, 10, lowDetail ? 24 : 42]} />
        <meshStandardMaterial color="#718C9B" roughness={0.38} />
      </mesh>
      {/* Directional Incident Solar Photon Beams */}
      {[-3.4, -2.5, -1.6].map((xPos, i) => (
        <Line
          key={i}
          points={[
            [xPos - 0.9, 2.3, -0.4 + i * 0.35],
            [xPos, 0.68, -0.4 + i * 0.35],
          ]}
          color="#D1A284"
          lineWidth={1.8}
          dashed
          dashSize={0.22}
          gapSize={0.14}
        />
      ))}
    </group>
  );
}

function ThylakoidMembraneSlice({ lowDetail }: { lowDetail?: boolean }) {
  return (
    <group>
      {/* Thylakoid Lumen Compartment (Acidic Interior) */}
      <mesh position={[0, -0.82, 0]} receiveShadow>
        <boxGeometry args={[10.2, 1.1, 3.8]} />
        <meshStandardMaterial color="#254A53" roughness={0.65} transparent opacity={0.55} />
      </mesh>
      {/* Cardiolipin/Galactolipid Bilayer Sheet */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.36, 3.9]} />
        <meshPhysicalMaterial color="#4D7E55" roughness={0.38} clearcoat={0.25} />
      </mesh>
      {/* Lipid Bilayer Edge Spheres */}
      {Array.from({ length: lowDetail ? 12 : 20 }).map((_, idx) => {
        const x = -4.8 + idx * (9.6 / (lowDetail ? 11 : 19));
        return (
          <group key={idx} position={[x, -0.05, 1.92]}>
            <mesh position={[0, 0.17, 0]}>
              <sphereGeometry args={[0.085, 8, 8]} />
              <meshStandardMaterial color="#A3C79D" />
            </mesh>
            <mesh position={[0, -0.17, 0]}>
              <sphereGeometry args={[0.085, 8, 8]} />
              <meshStandardMaterial color="#A3C79D" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function ReplicationForkScene({ lowDetail }: { lowDetail?: boolean }) {
  const stemCount = lowDetail ? 10 : 18;
  return (
    <group>
      {/* Intact Parental dsDNA Double Helix (Left) */}
      {Array.from({ length: stemCount }).map((_, idx) => {
        const x = -5.4 + idx * 0.26;
        const a = idx * 0.52;
        const y1 = Math.sin(a) * 0.65 + 0.4;
        const z1 = Math.cos(a) * 0.65;
        const y2 = -Math.sin(a) * 0.65 + 0.4;
        const z2 = -Math.cos(a) * 0.65;
        return (
          <group key={idx}>
            <mesh position={[x, y1, z1]}>
              <sphereGeometry args={[0.095, 10, 10]} />
              <meshStandardMaterial color="#718C9B" />
            </mesh>
            <mesh position={[x, y2, z2]}>
              <sphereGeometry args={[0.095, 10, 10]} />
              <meshStandardMaterial color="#B58261" />
            </mesh>
            <Line
              points={[
                [x, y1, z1],
                [x, y2, z2],
              ]}
              color="#D9D2C5"
              lineWidth={1.6}
            />
          </group>
        );
      })}
      {/* Leading & Lagging Separated Template Arms (Right Fork) */}
      <Line
        points={[
          [-0.9, 0.4, 0],
          [1.6, 1.15, -0.65],
          [4.8, 1.4, -0.9],
        ]}
        color="#718C9B"
        lineWidth={3.2}
      />
      <Line
        points={[
          [-0.9, 0.4, 0],
          [1.6, -0.55, 0.75],
          [4.8, -0.85, 1.1],
        ]}
        color="#B58261"
        lineWidth={3.2}
      />
      {/* Nascent Okazaki Fragments (Lagging Strand Segments) */}
      {[0.4, 2.2, 3.9].map((ox, i) => (
        <Line
          key={i}
          points={[
            [ox, -0.78, 0.92],
            [ox + 1.15, -0.85, 1.02],
          ]}
          color="#78977D"
          lineWidth={4}
        />
      ))}
    </group>
  );
}

function TranscriptionSpliceScene() {
  return (
    <group>
      {/* Coding & Template DNA Strands Opening Into a Transcription Bubble */}
      <Line
        points={[
          [-5.5, 0.4, -0.3],
          [-2.4, 0.4, -0.3],
          [0, 1.25, -0.95],
          [2.4, 0.4, -0.3],
          [5.5, 0.4, -0.3],
        ]}
        color="#718C9B"
        lineWidth={3}
      />
      <Line
        points={[
          [-5.5, 0.4, 0.3],
          [-2.4, 0.4, 0.3],
          [0, -0.45, 0.95],
          [2.4, 0.4, 0.3],
          [5.5, 0.4, 0.3],
        ]}
        color="#82799B"
        lineWidth={3}
      />
      {/* Emerging RNA Ribbon + Exon/Intron Lariat Arc */}
      <Line
        points={[
          [-0.5, 0.4, 0],
          [0.8, 0.7, 0.9],
          [2.8, 0.2, 1.3],
          [4.8, 0.6, 0.8],
        ]}
        color="#B58261"
        lineWidth={3.5}
      />
      {/* Nuclear Envelope Frame */}
      <mesh position={[0, -0.85, 0]} receiveShadow>
        <boxGeometry args={[11.2, 0.22, 4.2]} />
        <meshStandardMaterial color="#343D43" roughness={0.7} />
      </mesh>
    </group>
  );
}

function RibosomeERScene() {
  return (
    <group>
      {/* Cytosol + ER Cisternal Folding Sheets */}
      <mesh position={[-1.0, -0.75, 0]} receiveShadow>
        <boxGeometry args={[11.0, 0.24, 4.2]} />
        <meshStandardMaterial color="#303C36" roughness={0.75} />
      </mesh>
      {/* Folded ER / Golgi Sheet */}
      {[-0.4, 0.2, 0.8].map((zOff, i) => (
        <mesh key={i} position={[3.2, -0.1, zOff]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[2.5, 0.14, 0.36]} />
          <meshPhysicalMaterial color="#82799B" roughness={0.4} clearcoat={0.2} transparent opacity={0.72} />
        </mesh>
      ))}
      {/* Continuous mRNA Strand Threading the Ribosome A-P-E Cradle */}
      <Line
        points={[
          [-5.2, 0.38, 0],
          [-1.5, 0.38, 0.15],
          [1.6, 0.38, 0.15],
          [4.5, 0.25, 0],
        ]}
        color="#B58261"
        lineWidth={3.2}
      />
    </group>
  );
}

function SignallingMembraneScene({ lowDetail }: { lowDetail?: boolean }) {
  const count = lowDetail ? 14 : 24;
  return (
    <group>
      {/* Plasma Membrane Phospholipid Bilayer Wall Separating Extracellular (Top/Left) & Intracellular */}
      <mesh position={[0, 1.35, 0]} receiveShadow>
        <boxGeometry args={[10.8, 0.34, 3.8]} />
        <meshPhysicalMaterial
          color="#465763"
          roughness={0.35}
          clearcoat={0.2}
          transparent
          opacity={0.72}
        />
      </mesh>
      {/* Bilayer Polar Phosphate Heads */}
      {Array.from({ length: count }).map((_, idx) => {
        const x = -5.0 + idx * (10.0 / (count - 1));
        return (
          <group key={idx} position={[x, 1.35, 1.85]}>
            <mesh position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#D9D2C5" />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#D9D2C5" />
            </mesh>
          </group>
        );
      })}
      {/* Intracellular Cytosol Platform */}
      <mesh position={[0, -0.95, 0]} receiveShadow>
        <boxGeometry args={[10.8, 0.24, 4.0]} />
        <meshStandardMaterial color="#2A323A" roughness={0.75} />
      </mesh>
      {/* Nuclear Target Dome (Bottom Right) */}
      <mesh position={[3.8, -0.82, -0.4]} scale={[1.4, 0.55, 1.2]}>
        <sphereGeometry args={[1.0, lowDetail ? 14 : 24, lowDetail ? 10 : 18]} />
        <meshPhysicalMaterial color="#58516B" roughness={0.45} transparent opacity={0.78} />
      </mesh>
    </group>
  );
}

function DualHepatocyteOrShuttle({ isUrea, lowDetail }: { isUrea?: boolean; lowDetail?: boolean }) {
  return (
    <group>
      {/* Left Chamber: Mitochondrial Matrix / Carnitine Acyl Portal */}
      <mesh position={[-2.9, -0.58, 0]} scale={[1.45, 0.45, 1.25]}>
        <sphereGeometry args={[1.8, lowDetail ? 18 : 28, lowDetail ? 12 : 20]} />
        <meshPhysicalMaterial
          color={isUrea ? '#7A543E' : '#6A4E3C'}
          roughness={0.45}
          transparent
          opacity={0.72}
        />
      </mesh>
      {/* Right Chamber: Cytosol Compartment / Lipid Droplet */}
      <mesh position={[2.8, -0.65, 0]} receiveShadow>
        <boxGeometry args={[4.6, 0.26, 4.0]} />
        <meshStandardMaterial color={isUrea ? '#303C36' : '#3B362C'} roughness={0.7} />
      </mesh>
      {/* Membrane Carrier Bridge Cylinder */}
      <mesh position={[0, -0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 1.35, 14]} />
        <meshPhysicalMaterial color="#B58261" roughness={0.3} clearcoat={0.4} />
      </mesh>
    </group>
  );
}

function CytosolBench({ isFermentation, isDarkStage }: { isFermentation?: boolean; isDarkStage?: boolean }) {
  const baseColor = isDarkStage ? '#26312D' : '#303C36';
  return (
    <group>
      <mesh position={[0, -0.78, 0]} receiveShadow>
        <boxGeometry args={[11.2, 0.24, 4.4]} />
        <meshStandardMaterial color={baseColor} roughness={0.75} />
      </mesh>
      {isFermentation ? (
        // Closed Anaerobic NAD+/NADH Recycling Ring
        <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45, 0.055, 10, 36]} />
          <meshStandardMaterial color="#B58261" roughness={0.4} />
        </mesh>
      ) : (
        // Outer Mitochondrial Entry Portal on Far Right
        <mesh position={[4.6, -0.1, 0]} scale={[0.9, 0.65, 1.3]}>
          <sphereGeometry args={[1.15, 20, 16]} />
          <meshPhysicalMaterial color="#7A543E" roughness={0.45} transparent opacity={0.68} />
        </mesh>
      )}
    </group>
  );
}

function CristaeCloseUp({ lowDetail }: { lowDetail?: boolean }) {
  return (
    <group>
      {/* Matrix Lower Aqueous Pool */}
      <mesh position={[0, -0.82, 0]} receiveShadow>
        <boxGeometry args={[10.6, 0.34, 4.1]} />
        <meshStandardMaterial color="#472B29" roughness={0.7} />
      </mesh>
      {/* Cardiolipin-Rich Cristae Inner Membrane Slab */}
      <mesh position={[0, 0.0, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.34, 3.8]} />
        <meshPhysicalMaterial color="#8A5E42" roughness={0.38} clearcoat={0.28} />
      </mesh>
      {/* Intermembrane Space High-Proton Zone Tint */}
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[10.2, 0.9, 3.6]} />
        <meshStandardMaterial color="#4A5F6B" transparent opacity={0.14} />
      </mesh>
      {/* Krebs Ring Indicator on Left if Krebs/OxPhos */}
      <mesh position={[-2.2, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.045, 10, lowDetail ? 20 : 34]} />
        <meshStandardMaterial color="#B58261" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function OrganelleEnvironments3D({
  environment,
  lowDetail,
  isDarkStage,
  compartments,
  onSelectCompartment,
}: EnvironmentProps) {
  const firstComp = compartments[0]?.id;
  const triggerSelect = () => {
    if (firstComp && onSelectCompartment) onSelectCompartment(firstComp);
  };

  switch (environment) {
    case 'mitochondrion-full':
      return <CristaeMitochondrion lowDetail={lowDetail} onClick={triggerSelect} />;
    case 'mitochondrion-cristae':
      return <CristaeCloseUp lowDetail={lowDetail} />;
    case 'fermentation-cytosol':
      return <CytosolBench isFermentation isDarkStage={isDarkStage} />;
    case 'cytosol-glycolysis':
      return <CytosolBench isFermentation={false} isDarkStage={isDarkStage} />;
    case 'chloroplast-full':
      return <ChloroplastCutaway lowDetail={lowDetail} onClick={triggerSelect} />;
    case 'thylakoid-closeup':
      return <ThylakoidMembraneSlice lowDetail={lowDetail} />;
    case 'dna-replication-fork':
      return <ReplicationForkScene lowDetail={lowDetail} />;
    case 'transcription-splice':
      return <TranscriptionSpliceScene />;
    case 'ribosome-er-golgi':
      return <RibosomeERScene />;
    case 'lipid-shuttle':
      return <DualHepatocyteOrShuttle isUrea={false} lowDetail={lowDetail} />;
    case 'hepatocyte-urea-bridge':
      return <DualHepatocyteOrShuttle isUrea lowDetail={lowDetail} />;
    case 'signalling-membrane':
      return <SignallingMembraneScene lowDetail={lowDetail} />;
    default:
      return <CristaeMitochondrion lowDetail={lowDetail} />;
  }
}
