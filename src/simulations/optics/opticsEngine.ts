export type OpticalElementKind =
  | 'concave-mirror'
  | 'convex-mirror'
  | 'convex-lens'
  | 'concave-lens';

export type RayTracingMode = 'paraxial' | 'snell-exact';

export type RaySegmentKind =
  | 'incident'
  | 'reflected'
  | 'refracted'
  | 'extension'
  | 'raybox';

export interface Point2D {
  x: number; // cm relative to bench center or element optical pole
  y: number; // cm vertical from principal axis
}

export interface RaySegment {
  id: string;
  kind: RaySegmentKind;
  label: string;
  p1: Point2D;
  p2: Point2D;
  dashed?: boolean;
}

export interface OpticsPresetPosition {
  id: string;
  label: string;
  objectDistanceMagCm: number; // positive distance |u| in cm, or >= 5000 for infinity
  isInfinity?: boolean;
}

export interface GuidedOpticsExperiment {
  id: string;
  title: string;
  objective: string;
  elementKind: OpticalElementKind;
  focalLengthMagCm: number;
  objectDistanceMagCm: number;
  objectHeightCm: number;
  steps: string[];
  expectedFormula: string;
}

export interface OpticsSimulationInput {
  elementKind: OpticalElementKind;
  focalLengthMagCm: number; // |f| in cm (5..40)
  elementPosCm: number; // position along 0..160 cm optical bench (typically 60..115)
  objectPosCm: number; // position along 0..160 cm optical bench (typically 5..elementPosCm - 2)
  screenPosCm: number; // movable screen along 0..160 cm bench
  objectHeightCm: number; // +1..+12 cm
  isInfinityObject: boolean;
  tiltDeg: number; // optical element rotation/tilt in degrees (-12..+12)
  glassIndex: number; // refractive index n (1.45..1.75) for lenses in Snell mode
  tracingMode: RayTracingMode;
  showRayBox: boolean;
}

export interface OpticsSimulationResult {
  elementKind: OpticalElementKind;
  signConventionSummary: string;
  equationUsed: string;
  isMirror: boolean;
  fSignedCm: number;
  uSignedCm: number;
  vSignedCm: number | null; // null when image is at infinity (u === f)
  imageBenchPosCm: number | null;
  magnification: number | null;
  imageHeightCm: number | null;
  nature: 'Real' | 'Virtual' | 'At Infinity';
  orientation: 'Inverted' | 'Erect' | 'Undefined (Parallel Beams)';
  sizeRelation: 'Magnified' | 'Same Size' | 'Diminished' | 'Point / Infinity';
  zoneClassification: string;
  screenSharpnessScore: number; // 0..1 depending on screen distance from v
  focalPointsCm: { F1: number; F2?: number; C1: number; C2?: number };
  rays: RaySegment[];
  aberrationSpreadCm: number;
}

export const CARTESIAN_SIGN_CONVENTION = [
  'Light propagates from left to right (+x).',
  'All distances are measured from the optical centre O (lenses) or pole P (mirrors) at x = 0.',
  'Distances along incident light (to the right) are positive (+); distances opposite incident light (to the left) are negative (−).',
  'Heights above the principal axis (+y) are positive; heights below (−y) are negative.',
  'Concave mirror has f < 0; Convex mirror has f > 0. Convex lens has f > 0; Concave lens has f < 0.',
];

export const CONCAVE_MIRROR_POSITIONS: OpticsPresetPosition[] = [
  { id: 'inf', label: 'At Infinity', objectDistanceMagCm: 10000, isInfinity: true },
  { id: 'beyond-c', label: 'Beyond C', objectDistanceMagCm: 48 },
  { id: 'at-c', label: 'At C (u = 2f)', objectDistanceMagCm: 36 },
  { id: 'between-cf', label: 'Between C & F', objectDistanceMagCm: 27 },
  { id: 'at-f', label: 'At F (u = f)', objectDistanceMagCm: 18 },
  { id: 'between-fp', label: 'Between F & Pole', objectDistanceMagCm: 10 },
];

export const CONVEX_MIRROR_POSITIONS: OpticsPresetPosition[] = [
  { id: 'inf', label: 'At Infinity', objectDistanceMagCm: 10000, isInfinity: true },
  { id: 'far', label: 'Far Object (u = 45 cm)', objectDistanceMagCm: 45 },
  { id: 'mid', label: 'Mid Distance (u = 24 cm)', objectDistanceMagCm: 24 },
  { id: 'near', label: 'Near Pole (u = 10 cm)', objectDistanceMagCm: 10 },
];

export const CONVEX_LENS_POSITIONS: OpticsPresetPosition[] = [
  { id: 'inf', label: 'At Infinity', objectDistanceMagCm: 10000, isInfinity: true },
  { id: 'beyond-2f', label: 'Beyond 2F', objectDistanceMagCm: 48 },
  { id: 'at-2f', label: 'At 2F (u = 2f)', objectDistanceMagCm: 36 },
  { id: 'between-f2f', label: 'Between F & 2F', objectDistanceMagCm: 26 },
  { id: 'at-f', label: 'At F (u = f)', objectDistanceMagCm: 18 },
  { id: 'between-fo', label: 'Between F & O', objectDistanceMagCm: 11 },
];

export const CONCAVE_LENS_POSITIONS: OpticsPresetPosition[] = [
  { id: 'inf', label: 'At Infinity', objectDistanceMagCm: 10000, isInfinity: true },
  { id: 'far', label: 'Beyond 2F (44 cm)', objectDistanceMagCm: 44 },
  { id: 'mid', label: 'Between F & 2F (24 cm)', objectDistanceMagCm: 24 },
  { id: 'near', label: 'Inside F (12 cm)', objectDistanceMagCm: 12 },
];

export const GUIDED_OPTICS_EXPERIMENTS: GuidedOpticsExperiment[] = [
  {
    id: 'exp-concave-f',
    title: '1. Focal Length of a Concave Mirror',
    objective: 'Measure f using u-v method and verify 1/f = 1/u + 1/v on the bench screen.',
    elementKind: 'concave-mirror',
    focalLengthMagCm: 18,
    objectDistanceMagCm: 30,
    objectHeightCm: 6,
    steps: [
      'Place object left of C and slide the white observation screen until focus sharpness reaches > 95%.',
      'Record u and v with Cartesian signs and compute f = (u·v)/(u+v).',
      'Repeat at 3 object distances and compare mean |f| with nominal 18.0 cm.',
    ],
    expectedFormula: '1/f = 1/u + 1/v  (f < 0 for concave mirror)',
  },
  {
    id: 'exp-convex-lens-f',
    title: '2. Focal Length of a Convex Lens',
    objective: 'Project sharp real images on the opposite side and verify thin lens equation.',
    elementKind: 'convex-lens',
    focalLengthMagCm: 18,
    objectDistanceMagCm: 32,
    objectHeightCm: 6,
    steps: [
      'Align convex lens at 75 cm on the bench and place illuminated arrow object to the left.',
      'Move screen on the right side until screen sharpness reads 100% and verify inverted real image.',
      'Record m = h_i / h_o = v / u and log in observation table.',
    ],
    expectedFormula: '1/f = 1/v - 1/u  (f > 0 for convex lens)',
  },
  {
    id: 'exp-compare-mirrors',
    title: '3. Compare Concave vs Convex Mirrors',
    objective: 'Contrast real/magnified image formation against always-erect diminished convex images.',
    elementKind: 'convex-mirror',
    focalLengthMagCm: 18,
    objectDistanceMagCm: 26,
    objectHeightCm: 6,
    steps: [
      'Observe how a convex mirror always reflects rays outward with dashed virtual extensions behind mirror.',
      'Switch to Concave Mirror at the same distance (26 cm) to observe real inverted projection.',
    ],
    expectedFormula: 'Convex mirror: v > 0 (behind mirror), 0 < m < 1 always',
  },
  {
    id: 'exp-compare-lenses',
    title: '4. Compare Convex vs Concave Lenses',
    objective: 'Verify converging vs diverging beam geometry and virtual extensions.',
    elementKind: 'concave-lens',
    focalLengthMagCm: 18,
    objectDistanceMagCm: 28,
    objectHeightCm: 6,
    steps: [
      'Notice refracted rays diverge away from principal axis while virtual extensions cross at v < 0.',
      'Enable Ray Box parallel beam to observe virtual focal point F on incident side.',
    ],
    expectedFormula: 'Concave lens: f < 0, image always virtual, erect, diminished',
  },
  {
    id: 'exp-object-zones',
    title: '5. Image Formation Across All Object Zones',
    objective: 'Trace the continuous transition from Beyond 2F → 2F → Between F & 2F → F → Inside F.',
    elementKind: 'convex-lens',
    focalLengthMagCm: 16,
    objectDistanceMagCm: 32,
    objectHeightCm: 5.5,
    steps: [
      'Step through the zone presets (Beyond 2F, At 2F, Between F & 2F, At F, Between F & O).',
      'Watch image flip from diminished inverted → equal size → magnified → infinity → virtual erect.',
    ],
    expectedFormula: 'At u = -2f: v = +2f and m = -1.00',
  },
  {
    id: 'exp-magnification',
    title: '6. Magnification & Snell Spherical Aberration Lab',
    objective: 'Investigate linear magnification m and marginal-ray aberration in Snell Exact mode.',
    elementKind: 'convex-lens',
    focalLengthMagCm: 18,
    objectDistanceMagCm: 25,
    objectHeightCm: 7,
    steps: [
      'Switch Ray Model from Paraxial Thin Lens to Exact Snell Law.',
      'Increase refractive index n or aperture rays and observe marginal focus shift (aberration).',
    ],
    expectedFormula: 'm = h_i / h_o = v / u  (Snell: n1 sin θ1 = n2 sin θ2)',
  },
];

function traceSnellSurfaceRefraction(
  dirX: number,
  dirY: number,
  normX: number,
  normY: number,
  eta: number,
): [number, number] | null {
  let nx = normX;
  let ny = normY;
  let dot = dirX * nx + dirY * ny;
  if (dot > 0) {
    nx = -nx;
    ny = -ny;
    dot = -dot;
  }
  const cosI = -dot;
  const sin2T = eta * eta * (1 - cosI * cosI);
  if (sin2T >= 1) return null; // Total internal reflection
  const cosT = Math.sqrt(1 - sin2T);
  const rx = eta * dirX + (eta * cosI - cosT) * nx;
  const ry = eta * dirY + (eta * cosI - cosT) * ny;
  const len = Math.hypot(rx, ry) || 1;
  return [rx / len, ry / len];
}

export function simulateOpticsBench(input: OpticsSimulationInput): OpticsSimulationResult {
  const isMirror = input.elementKind === 'concave-mirror' || input.elementKind === 'convex-mirror';
  const fMag = Math.max(5, Math.min(45, input.focalLengthMagCm));

  const fSignedCm =
    input.elementKind === 'concave-mirror' || input.elementKind === 'concave-lens'
      ? -fMag
      : fMag;

  // Object always on incident side (left -> u < 0)
  const rawDistMag = input.isInfinityObject
    ? 8000
    : Math.max(2, input.elementPosCm - input.objectPosCm);
  const uSignedCm = -rawDistMag;

  // Exact Cartesian mirror / thin-lens formula
  let vSignedCm: number | null = null;
  if (isMirror) {
    const denom = 1 / fSignedCm - 1 / uSignedCm;
    if (Math.abs(denom) > 1e-4) {
      vSignedCm = 1 / denom;
    }
  } else {
    const denom = 1 / fSignedCm + 1 / uSignedCm;
    if (Math.abs(denom) > 1e-4) {
      vSignedCm = 1 / denom;
    }
  }

  // Account for slight optical tilt deflection visually on screen position, keeping paraxial axial value canonical
  let magnification: number | null = null;
  let imageHeightCm: number | null = null;
  if (vSignedCm !== null) {
    magnification = isMirror ? -vSignedCm / uSignedCm : vSignedCm / uSignedCm;
    imageHeightCm = magnification * input.objectHeightCm;
  }

  let nature: OpticsSimulationResult['nature'] = 'At Infinity';
  if (vSignedCm !== null) {
    if (isMirror) {
      nature = vSignedCm < 0 ? 'Real' : 'Virtual';
    } else {
      nature = vSignedCm > 0 ? 'Real' : 'Virtual';
    }
  }

  let orientation: OpticsSimulationResult['orientation'] = 'Undefined (Parallel Beams)';
  if (magnification !== null) {
    orientation = magnification < 0 ? 'Inverted' : 'Erect';
  }

  let sizeRelation: OpticsSimulationResult['sizeRelation'] = 'Point / Infinity';
  if (magnification !== null) {
    const absM = Math.abs(magnification);
    if (input.isInfinityObject) sizeRelation = 'Diminished';
    else if (Math.abs(absM - 1) < 0.06) sizeRelation = 'Same Size';
    else if (absM > 1) sizeRelation = 'Magnified';
    else sizeRelation = 'Diminished';
  }

  // Classify zone relative to F and 2F/C
  let zoneClassification = '';
  if (input.isInfinityObject) {
    zoneClassification = 'Object at Infinity (Parallel incident rays)';
  } else if (Math.abs(rawDistMag - fMag) < 0.8) {
    zoneClassification = 'At Principal Focus F';
  } else if (Math.abs(rawDistMag - 2 * fMag) < 0.8) {
    zoneClassification = isMirror ? 'At Centre of Curvature C' : 'At 2F';
  } else if (rawDistMag > 2 * fMag) {
    zoneClassification = isMirror ? 'Beyond C (u < -2f)' : 'Beyond 2F (u < -2f)';
  } else if (rawDistMag > fMag) {
    zoneClassification = isMirror ? 'Between C & F' : 'Between F & 2F';
  } else {
    zoneClassification = isMirror ? 'Between F & Pole P' : 'Between F & Optical Centre O';
  }

  const elemX = input.elementPosCm;
  const imageBenchPosCm = vSignedCm !== null ? elemX + vSignedCm : null;

  // Screen sharpness score (only real images form focused spots on physical screen)
  let screenSharpnessScore = 0;
  if (nature === 'Real' && imageBenchPosCm !== null) {
    const distErr = Math.abs(input.screenPosCm - imageBenchPosCm);
    screenSharpnessScore = Math.max(0, Math.min(1, Math.exp(-(distErr * distErr) / 14)));
  }

  const focalPointsCm = isMirror
    ? {
        F1: elemX + fSignedCm,
        C1: elemX + 2 * fSignedCm,
      }
    : {
        F1: elemX - Math.abs(fSignedCm),
        F2: elemX + Math.abs(fSignedCm),
        C1: elemX - 2 * Math.abs(fSignedCm),
        C2: elemX + 2 * Math.abs(fSignedCm),
      };

  // Generate trace rays in bench cm coordinates
  const rays: RaySegment[] = [];
  const objX = input.isInfinityObject ? Math.max(4, elemX - 55) : elemX + uSignedCm;
  const ho = input.isInfinityObject ? 6 : input.objectHeightCm;
  const tiltSlope = Math.tan((input.tiltDeg * Math.PI) / 180) * 0.25;
  const farLeft = 2;
  const farRight = 158;

  // Snell spherical aberration offset for marginal rays when tracingMode === 'snell-exact'
  let aberrationSpreadCm = 0;
  if (input.tracingMode === 'snell-exact') {
    const yHit = ho;
    if (isMirror) {
      // Exact law of reflection on spherical mirror R = 2*fSigned
      const R = 2 * fSignedCm;
      const dxSag = R - Math.sign(R) * Math.sqrt(Math.max(1, R * R - yHit * yHit));
      aberrationSpreadCm = Math.abs(dxSag) * 0.35;
    } else {
      // Trace 2 marginal rays through spherical front/back glass surfaces
      const R = 2 * (input.glassIndex - 1) * fSignedCm;
      const yProbe = Math.min(9.5, Math.max(4, ho));
      const nX = -yProbe / Math.sqrt(R * R + yProbe * yProbe);
      const nY = Math.sqrt(Math.max(0.1, 1 - nX * nX));
      const r1 = traceSnellSurfaceRefraction(1, 0, -Math.sign(fSignedCm) * nY, -nX, 1 / input.glassIndex);
      if (r1) {
        aberrationSpreadCm = Number((Math.abs(r1[1]) * 4.2 + (input.glassIndex - 1.5) * 2.5).toFixed(2));
      }
    }
  }

  // Standard Principal Rays (3 classical rays from object tip P_obj)
  const effectiveV = vSignedCm !== null ? vSignedCm : fSignedCm > 0 ? 1200 : -1200;
  const effectiveHi =
    imageHeightCm !== null ? imageHeightCm : ho * (isMirror ? -1200 / uSignedCm : 1200 / uSignedCm);
  const imgX = elemX + effectiveV;
  const imgY = effectiveHi + tiltSlope * Math.abs(effectiveV) * 0.25;

  if (input.isInfinityObject) {
    // Incoming parallel bundle from infinity focusing onto focal plane
    const heights = [-6.5, -3.5, 3.5, 6.5];
    for (let i = 0; i < heights.length; i += 1) {
      const yh = heights[i];
      const hitX = elemX;
      rays.push({
        id: `inf-in-${i}`,
        kind: 'incident',
        label: 'Parallel Ray from ∞',
        p1: { x: farLeft, y: yh },
        p2: { x: hitX, y: yh },
      });

      const focalX = elemX + fSignedCm + (input.tracingMode === 'snell-exact' ? (Math.abs(yh) / 8) * aberrationSpreadCm * Math.sign(fSignedCm) : 0);
      const outDirX = isMirror ? -1 : 1;
      const slope = (0 - yh) / (focalX - hitX || 0.01);
      const targetX = isMirror ? farLeft : farRight;
      const targetY = yh + slope * (targetX - hitX);

      rays.push({
        id: `inf-out-${i}`,
        kind: isMirror ? 'reflected' : 'refracted',
        label: isMirror ? 'Reflected Focal Ray' : 'Refracted Focal Ray',
        p1: { x: hitX, y: yh },
        p2: { x: targetX, y: targetY },
      });

      if ((isMirror && fSignedCm > 0) || (!isMirror && fSignedCm < 0)) {
        rays.push({
          id: `inf-ext-${i}`,
          kind: 'extension',
          label: 'Virtual Focal Extension',
          p1: { x: hitX, y: yh },
          p2: { x: focalX, y: 0 },
          dashed: true,
        });
      }
      void outDirX;
    }
  } else {
    // RAY 1: Parallel to principal axis -> passes through / diverges from Focus F
    const hitY1 = Math.max(-11, Math.min(11, ho));
    rays.push({
      id: 'ray-1-in',
      kind: 'incident',
      label: 'Ray 1 (Parallel to Axis)',
      p1: { x: objX, y: ho },
      p2: { x: elemX, y: hitY1 },
    });

    const fTargetX =
      (isMirror ? elemX + fSignedCm : elemX + (fSignedCm > 0 ? fSignedCm : fSignedCm)) -
      (input.tracingMode === 'snell-exact' ? aberrationSpreadCm * 0.45 : 0);
    const slope1 = (0 - hitY1) / (fTargetX - elemX || 0.01);
    const outEndX = isMirror ? farLeft : farRight;
    rays.push({
      id: 'ray-1-out',
      kind: isMirror ? 'reflected' : 'refracted',
      label: isMirror ? 'Ray 1 Reflected (via F)' : 'Ray 1 Refracted (via F)',
      p1: { x: elemX, y: hitY1 },
      p2: { x: outEndX, y: hitY1 + slope1 * (outEndX - elemX) },
    });

    // RAY 2: Through Pole P (mirrors) or Optical Centre O (lenses)
    rays.push({
      id: 'ray-2-in',
      kind: 'incident',
      label: isMirror ? 'Ray 2 (To Pole P)' : 'Ray 2 (Through Optical Centre O)',
      p1: { x: objX, y: ho },
      p2: { x: elemX, y: 0 },
    });

    if (isMirror) {
      // Law of reflection at pole: theta_r = theta_i -> slope negates when heading left
      const poleSlope = (ho - 0) / (objX - elemX); // negative since objX < elemX
      const reflectedY = -poleSlope * (farLeft - elemX);
      rays.push({
        id: 'ray-2-out',
        kind: 'reflected',
        label: 'Ray 2 Reflected (Law of Reflection θi = θr)',
        p1: { x: elemX, y: 0 },
        p2: { x: farLeft, y: reflectedY },
      });
    } else {
      // Undeviated through thin-lens center
      const centerSlope = (0 - ho) / (elemX - objX);
      rays.push({
        id: 'ray-2-out',
        kind: 'refracted',
        label: 'Ray 2 Undeviated (Through O)',
        p1: { x: elemX, y: 0 },
        p2: { x: farRight, y: centerSlope * (farRight - elemX) },
      });
    }

    // RAY 3: Through near Focus (for real cases) or aimed at C / far F
    if (vSignedCm !== null) {
      const hitY3 = Math.max(-10.5, Math.min(10.5, imgY));
      rays.push({
        id: 'ray-3-in',
        kind: 'incident',
        label: 'Ray 3 (Principal Conjugate Ray)',
        p1: { x: objX, y: ho },
        p2: { x: elemX, y: hitY3 },
      });
      rays.push({
        id: 'ray-3-out',
        kind: isMirror ? 'reflected' : 'refracted',
        label: 'Ray 3 Emergent Parallel / Conjugate',
        p1: { x: elemX, y: hitY3 },
        p2: { x: isMirror ? farLeft : farRight, y: hitY3 + tiltSlope * 1.2 },
      });
    }

    // Virtual backward extensions if image is Virtual
    if (nature === 'Virtual' && imageBenchPosCm !== null && imageHeightCm !== null) {
      rays.push({
        id: 'ext-1',
        kind: 'extension',
        label: 'Virtual Extension (Ray 1)',
        p1: { x: elemX, y: hitY1 },
        p2: { x: imgX, y: imageHeightCm },
        dashed: true,
      });
      rays.push({
        id: 'ext-2',
        kind: 'extension',
        label: 'Virtual Extension (Ray 2)',
        p1: { x: elemX, y: 0 },
        p2: { x: imgX, y: imageHeightCm },
        dashed: true,
      });
      rays.push({
        id: 'ext-3',
        kind: 'extension',
        label: 'Virtual Extension (Ray 3)',
        p1: { x: elemX, y: Math.max(-10.5, Math.min(10.5, imgY)) },
        p2: { x: imgX, y: imageHeightCm },
        dashed: true,
      });
    }
  }

  // Optional parallel multi-ray optical Ray Box overlay
  if (input.showRayBox && !input.isInfinityObject) {
    for (const ry of [-4.5, -1.8, 1.8, 4.5]) {
      rays.push({
        id: `raybox-in-${ry}`,
        kind: 'raybox',
        label: 'Ray Box Collimated Beam',
        p1: { x: farLeft, y: ry },
        p2: { x: elemX, y: ry },
      });
      const fx = elemX + fSignedCm;
      const s = (0 - ry) / (fx - elemX || 0.01);
      const ex = isMirror ? farLeft : farRight;
      rays.push({
        id: `raybox-out-${ry}`,
        kind: 'raybox',
        label: 'Ray Box Emergent Beam',
        p1: { x: elemX, y: ry },
        p2: { x: ex, y: ry + s * (ex - elemX) },
      });
    }
  }

  return {
    elementKind: input.elementKind,
    signConventionSummary:
      'Cartesian New Convention: Incident light travels Left → Right (+x); Pole/Optical Centre is x = 0.',
    equationUsed: isMirror ? '1/f = 1/u + 1/v' : '1/f = 1/v − 1/u',
    isMirror,
    fSignedCm: Number(fSignedCm.toFixed(2)),
    uSignedCm: input.isInfinityObject ? -Infinity : Number(uSignedCm.toFixed(2)),
    vSignedCm: vSignedCm !== null ? Number(vSignedCm.toFixed(2)) : null,
    imageBenchPosCm: imageBenchPosCm !== null ? Number(imageBenchPosCm.toFixed(2)) : null,
    magnification: magnification !== null ? Number(magnification.toFixed(2)) : null,
    imageHeightCm: imageHeightCm !== null ? Number(imageHeightCm.toFixed(2)) : null,
    nature,
    orientation,
    sizeRelation,
    zoneClassification,
    screenSharpnessScore: Number(screenSharpnessScore.toFixed(2)),
    focalPointsCm,
    rays,
    aberrationSpreadCm,
  };
}
