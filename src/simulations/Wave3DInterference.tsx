import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface Wave3DInterferenceProps {
  frequencyHz?: number;
  sourceSeparation?: number;
  amplitude?: number;
  showGuide?: boolean;
  compact?: boolean;
}

class WaveCanvasGuard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function WaveSurfaceMesh({
  frequencyHz,
  sourceSeparation,
  amplitude,
}: {
  frequencyHz: number;
  sourceSeparation: number;
  amplitude: number;
}) {
  const geomRef = useRef<THREE.PlaneGeometry>(null);

  const segments = 56;
  const width = 7.4;
  const depth = 5.4;

  // Initialize vertex color buffer once
  const initialColors = useMemo(() => {
    const count = (segments + 1) * (segments + 1);
    return new Float32Array(count * 3);
  }, []);

  useEffect(() => {
    const geom = geomRef.current;
    if (!geom) return;
    geom.setAttribute('color', new THREE.BufferAttribute(initialColors, 3));
  }, [initialColors]);

  useFrame(({ clock }) => {
    const geom = geomRef.current;
    if (!geom) return;
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const col = geom.attributes.color as THREE.BufferAttribute | undefined;
    if (!col) return;

    const t = clock.getElapsedTime();
    const k = 1.6 + frequencyHz * 0.7;
    const omega = frequencyHz * 2.2;
    const sx = sourceSeparation * 0.5;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      const d1 = Math.sqrt((x + sx) * (x + sx) + y * y) + 0.08;
      const d2 = Math.sqrt((x - sx) * (x - sx) + y * y) + 0.08;

      const att1 = 1 / (1 + d1 * 0.42);
      const att2 = 1 / (1 + d2 * 0.42);

      const z =
        amplitude *
        0.38 *
        (Math.sin(k * d1 - omega * t) * att1 + Math.sin(k * d2 - omega * t) * att2);

      pos.setZ(i, z);

      // Muted teal troughs -> slate mid -> warm copper/coral crests (zero neon glare)
      const norm = Math.max(-1, Math.min(1, z / (0.62 * Math.max(0.4, amplitude))));
      let r = 0.44;
      let g = 0.55;
      let b = 0.61;
      if (norm > 0) {
        r = 0.48 + norm * 0.25;
        g = 0.54 - norm * 0.04;
        b = 0.56 - norm * 0.16;
      } else {
        const neg = -norm;
        r = 0.2 + (1 - neg) * 0.18;
        g = 0.26 + (1 - neg) * 0.22;
        b = 0.3 + (1 - neg) * 0.25;
      }
      col.setXYZ(i, r, g, b);
    }

    pos.needsUpdate = true;
    col.needsUpdate = true;
    geom.computeVertexNormals();
  });

  const sOffset = sourceSeparation * 0.5;

  return (
    <group rotation={[-Math.PI / 2.65, 0, 0]} position={[0, -0.25, 0]}>
      <mesh>
        <planeGeometry ref={geomRef} args={[width, depth, segments, segments]} />
        <meshPhysicalMaterial
          vertexColors
          roughness={0.28}
          metalness={0.08}
          clearcoat={0.45}
          clearcoatRoughness={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Two restrained copper wave emitters */}
      <mesh position={[-sOffset, 0, 0.22]}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color="#B58261" emissive="#8A5E42" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[sOffset, 0, 0.22]}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color="#B58261" emissive="#8A5E42" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

export function Wave3DInterference({
  frequencyHz = 2.0,
  sourceSeparation = 2.4,
  amplitude = 1.0,
  showGuide = true,
  compact = false,
}: Wave3DInterferenceProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setPhase((p) => p + 0.16);
    }, 55);
    return () => window.clearInterval(id);
  }, []);

  // Synchronized 2D cross-section path between Source 1 and Source 2
  const slicePath = useMemo(() => {
    const pts: string[] = [];
    const k = 1.6 + frequencyHz * 0.7;
    const sx = sourceSeparation * 0.5;
    for (let i = 0; i <= 72; i++) {
      const t = i / 72;
      const x = -3.6 + t * 7.2;
      const d1 = Math.abs(x + sx) + 0.12;
      const d2 = Math.abs(x - sx) + 0.12;
      const y =
        amplitude *
        14 *
        (Math.sin(k * d1 - phase * frequencyHz) / (1 + d1 * 0.45) +
          Math.sin(k * d2 - phase * frequencyHz) / (1 + d2 * 0.45));
      const px = (t * 280).toFixed(1);
      const py = (34 - y).toFixed(1);
      pts.push(`${i === 0 ? 'M' : 'L'}${px},${py}`);
    }
    return pts.join(' ');
  }, [frequencyHz, sourceSeparation, amplitude, phase]);

  const fallback = (
    <div className="flex h-full items-center justify-center rounded-2xl bg-[#08122E] p-6 text-xs text-cyan-200">
      3D Wave Surface Preview (Enable WebGL for interactive heightfield)
    </div>
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#444F57] bg-[#242A30] shadow-md ${
        compact ? 'h-[300px] sm:h-[320px]' : 'h-[380px] sm:h-[430px]'
      }`}
    >
      <WaveCanvasGuard fallback={fallback}>
        <Suspense fallback={fallback}>
          <Canvas camera={{ position: [0, 3.6, 5.2], fov: 44 }} dpr={[1, 1.75]}>
            <color attach="background" args={['#242A30']} />
            <ambientLight intensity={0.62} />
            <directionalLight position={[4, 7, 5]} intensity={1.2} color="#EFECE3" />
            <pointLight position={[-4, 3, -3]} intensity={0.6} color="#718C9B" />
            <pointLight position={[4, 3, 2]} intensity={0.55} color="#B58261" />
            <WaveSurfaceMesh
              frequencyHz={frequencyHz}
              sourceSeparation={sourceSeparation}
              amplitude={amplitude}
            />
            <OrbitControls enableDamping dampingFactor={0.08} minDistance={3.5} maxDistance={11} />
          </Canvas>
        </Suspense>
      </WaveCanvasGuard>

      {/* Top-right translucent Observation Guide */}
      {showGuide && (
        <div className="pointer-events-none absolute right-3 top-3 hidden max-w-[235px] rounded-2xl border border-[#48535B] bg-[#242A30]/85 p-3 text-[11px] leading-snug text-[#EAE6DC] backdrop-blur-md sm:block">
          <p className="font-bold text-[#9BB4C2]">Observation Guide</p>
          <ul className="mt-1.5 space-y-1 text-[#C8C3B8]">
            <li>• Notice nodal lines where waves cancel out cleanly.</li>
            <li>• Increase frequency to tighten wavelength (λ = v / f).</li>
            <li>• Compare 3D crests with the 2D cross-section below.</li>
          </ul>
        </div>
      )}

      {/* Bottom-left live 2D Slice (Source 1 to Source 2) */}
      <div className="pointer-events-none absolute bottom-3 left-3 w-[220px] rounded-2xl border border-[#48535B] bg-[#242A30]/90 p-2.5 backdrop-blur-md sm:w-[270px]">
        <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#D9D2C5]">
          <span>2D Slice (Source 1 → Source 2)</span>
          <span className="font-mono text-[#D1A284]">f = {frequencyHz.toFixed(1)} Hz</span>
        </div>
        <svg viewBox="0 0 280 68" className="h-14 w-full">
          <line x1="0" y1="34" x2="280" y2="34" stroke="rgba(200,195,184,0.35)" strokeDasharray="4 4" />
          <path d={slicePath} fill="none" stroke="#718C9B" strokeWidth="2.2" />
        </svg>
      </div>
    </div>
  );
}
