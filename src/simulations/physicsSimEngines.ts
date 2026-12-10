export const G_SI = 9.80665;

export function simulateProjectile(v0: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = v0 * Math.cos(rad);
  const vy = v0 * Math.sin(rad);
  const tFlight = Math.max(0.05, (2 * vy) / G_SI);
  const maxHeight = (vy * vy) / (2 * G_SI);
  const range = vx * tFlight;

  const points: Array<{ x: number; y: number; t: number }> = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = (tFlight * i) / steps;
    const x = Number((vx * t).toFixed(2));
    const y = Math.max(0, Number((vy * t - 0.5 * G_SI * t * t).toFixed(2)));
    points.push({ x, y, t: Number(t.toFixed(2)) });
  }
  return { points, tFlight, maxHeight, range };
}

export function simulateFreeFall(initialHeightM: number, g = G_SI) {
  const impactTime = Math.sqrt((2 * initialHeightM) / g);
  const impactSpeed = g * impactTime;
  const points: Array<{ t: number; height: number; speed: number }> = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = (impactTime * i) / steps;
    const height = Math.max(0, Number((initialHeightM - 0.5 * g * t * t).toFixed(2)));
    const speed = Number((g * t).toFixed(2));
    points.push({ t: Number(t.toFixed(2)), height, speed });
  }
  return { points, impactTime, impactSpeed };
}

export function simulateNewtonsLaw(massKg: number, appliedForceN: number, muKinetic: number) {
  const normal = massKg * G_SI;
  const frictionMax = muKinetic * normal;
  const netForce = Math.max(0, appliedForceN - frictionMax);
  const accel = netForce / massKg;

  const points: Array<{ t: number; velocity: number; distance: number }> = [];
  for (let t = 0; t <= 10; t += 1) {
    points.push({
      t,
      velocity: Number((accel * t).toFixed(2)),
      distance: Number((0.5 * accel * t * t).toFixed(2)),
    });
  }
  return { points, frictionMax, netForce, accel };
}

export function simulatePendulumAndShm(lengthM: number, amplitudeDeg: number) {
  const omega = Math.sqrt(G_SI / lengthM);
  const period = (2 * Math.PI) / omega;
  const points: Array<{ t: number; angleDeg: number; omegaDegS: number }> = [];
  const totalT = Math.max(4, period * 2);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = (totalT * i) / steps;
    const angle = amplitudeDeg * Math.cos(omega * t);
    const vel = -amplitudeDeg * omega * Math.sin(omega * t);
    points.push({
      t: Number(t.toFixed(2)),
      angleDeg: Number(angle.toFixed(2)),
      omegaDegS: Number(vel.toFixed(2)),
    });
  }
  return { points, period, frequency: 1 / period };
}

export function simulateWave(amplitude: number, frequencyHz: number, wavelengthM: number, phaseRad = 0) {
  const speed = frequencyHz * wavelengthM;
  const maxX = wavelengthM * 3;
  const points: Array<{ x: number; y: number }> = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const x = (maxX * i) / steps;
    const y = amplitude * Math.sin((2 * Math.PI * x) / wavelengthM - phaseRad);
    points.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(3)) });
  }
  return { points, speed };
}

export function computeSnellsRefraction(n1: number, n2: number, incidentDeg: number) {
  const rad1 = (incidentDeg * Math.PI) / 180;
  const sinTheta2 = (n1 * Math.sin(rad1)) / n2;
  const criticalDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;

  if (sinTheta2 > 1) {
    return {
      totalInternalReflection: true,
      refractedDeg: null,
      reflectedDeg: incidentDeg,
      criticalDeg: criticalDeg ? Number(criticalDeg.toFixed(2)) : null,
    };
  }
  const refractedDeg = (Math.asin(sinTheta2) * 180) / Math.PI;
  return {
    totalInternalReflection: false,
    refractedDeg: Number(refractedDeg.toFixed(2)),
    reflectedDeg: incidentDeg,
    criticalDeg: criticalDeg ? Number(criticalDeg.toFixed(2)) : null,
  };
}
