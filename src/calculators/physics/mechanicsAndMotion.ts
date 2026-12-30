import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertLengthToMeters,
  convertMassToKg,
  convertSpeedToMs,
  convertTimeToSeconds,
  formatSci,
  parseFiniteNumber,
  parseNonNegativeNumber,
  parsePositiveNumber,
} from '../utils.ts';

const STANDARD_GRAVITY = 9.80665; // m/s^2
const GRAVITATIONAL_CONSTANT = 6.6743e-11; // N·m^2/kg^2 (CODATA 2018/2022)
const TRIG_ZERO_TOLERANCE = 1e-12;

function snapTrigZero(value: number): number {
  return Math.abs(value) < TRIG_ZERO_TOLERANCE ? 0 : value;
}

export const physSpeed: CalculatorDefinition = {
  id: 'phys-speed',
  name: 'Speed Calculator',
  subject: 'physics',
  category: 'Motion',
  description: 'Calculates average scalar speed from total distance traveled and elapsed time.',
  formulaTex: String.raw`v = \frac{d}{t}`,
  variables: [
    { symbol: 'd', meaning: 'Total distance traveled', unit: 'm, km, or cm' },
    { symbol: 't', meaning: 'Time interval', unit: 's, min, or h' },
  ],
  assumptions: 'Scalar path speed averaged over the entire elapsed interval.',
  fields: [
    { name: 'distance', label: 'Distance (d)', type: 'number', unit: 'm', defaultValue: '150', min: '0', step: 'any', getUnit: (inputs) => inputs.distUnit || 'm' },
    {
      name: 'distUnit',
      label: 'Distance Unit',
      type: 'select',
      defaultValue: 'm',
      options: [
        { value: 'm', label: 'Meters (m)' },
        { value: 'km', label: 'Kilometers (km)' },
        { value: 'cm', label: 'Centimeters (cm)' },
      ],
    },
    { name: 'time', label: 'Time (t)', type: 'number', unit: 's', defaultValue: '12', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.timeUnit || 's' },
    {
      name: 'timeUnit',
      label: 'Time Unit',
      type: 'select',
      defaultValue: 's',
      options: [
        { value: 's', label: 'Seconds (s)' },
        { value: 'min', label: 'Minutes (min)' },
        { value: 'h', label: 'Hours (h)' },
      ],
    },
  ],
  presets: [
    { label: '150 m in 12 s', values: { distance: '150', distUnit: 'm', time: '12', timeUnit: 's' } },
    { label: '120 km in 1.5 h (80 km/h)', values: { distance: '120', distUnit: 'km', time: '1.5', timeUnit: 'h' } },
  ],
  calculate: (inputs) => {
    const d = parseNonNegativeNumber(inputs.distance, 'Distance');
    if (!d.ok) return d;
    const t = parsePositiveNumber(inputs.time, 'Time');
    if (!t.ok) return t;
    const distUnit = inputs.distUnit || 'm';
    const timeUnit = inputs.timeUnit || 's';
    const distM = convertLengthToMeters(d.value, distUnit);
    const timeS = convertTimeToSeconds(t.value, timeUnit);
    const v = distM / timeS;
    const vCheck = checkFiniteOutput(v, 'Average Speed');
    if (!vCheck.ok) return vCheck;

    const steps: string[] = [];
    if (distUnit !== 'm' || timeUnit !== 's') {
      steps.push(`Convert to SI: d = ${formatSci(distM, 5)} m, t = ${formatSci(timeS, 5)} s`);
    }
    steps.push(
      `v = d / t = ${formatSci(distM, 5)} m / ${formatSci(timeS, 5)} s = ${formatSci(v, 4)} m/s`,
      `In km/h: ${formatSci(v, 4)} × 3.6 = ${formatSci(v * 3.6, 4)} km/h`,
    );

    return {
      ok: true,
      outputs: [
        { label: 'Average Speed (v)', value: formatSci(v, 4), unit: 'm/s', highlight: true },
        { label: 'In km/h', value: formatSci(v * 3.6, 4), unit: 'km/h' },
      ],
      steps,
      interpretation: `Average scalar speed is ${formatSci(v, 4)} m/s (${formatSci(v * 3.6, 4)} km/h).`,
    };
  },
};

export const physVelocity: CalculatorDefinition = {
  id: 'phys-velocity',
  name: 'Average Velocity Calculator',
  subject: 'physics',
  category: 'Motion',
  description: 'Calculates 1D average vector velocity from signed displacement Δx and elapsed time Δt.',
  formulaTex: String.raw`\vec{v}_{\text{avg}} = \frac{\Delta x}{\Delta t}`,
  variables: [
    { symbol: 'Δx', meaning: 'Signed displacement (x_final − x_initial)', unit: 'm' },
    { symbol: 'Δt', meaning: 'Elapsed time', unit: 's' },
  ],
  assumptions: 'One-dimensional rectilinear motion along a fixed signed axis.',
  fields: [
    { name: 'displacement', label: 'Displacement (Δx)', type: 'number', unit: 'm', defaultValue: '-45', step: 'any' },
    { name: 'time', label: 'Elapsed Time (Δt)', type: 'number', unit: 's', defaultValue: '9', min: '0.0001', step: 'any' },
  ],
  presets: [
    { label: 'Return motion (−45 m in 9 s)', values: { displacement: '-45', time: '9' } },
    { label: 'Forward track (+120 m in 8 s)', values: { displacement: '120', time: '8' } },
  ],
  calculate: (inputs) => {
    const dx = parseFiniteNumber(inputs.displacement, 'Displacement');
    if (!dx.ok) return dx;
    const dt = parsePositiveNumber(inputs.time, 'Elapsed Time');
    if (!dt.ok) return dt;
    const v = dx.value / dt.value;
    const vCheck = checkFiniteOutput(v, 'Average Velocity');
    if (!vCheck.ok) return vCheck;
    const dir = v > 0 ? 'Positive direction (+x)' : v < 0 ? 'Negative direction (−x)' : 'Zero net displacement';
    return {
      ok: true,
      outputs: [
        { label: 'Average Velocity', value: formatSci(v, 4), unit: 'm/s', highlight: true },
        { label: 'Direction', value: dir },
      ],
      steps: [`v_avg = Δx / Δt = ${dx.value} m / ${dt.value} s = ${formatSci(v, 4)} m/s`],
      interpretation: `Average velocity is ${formatSci(v, 4)} m/s (${dir}).`,
    };
  },
};

export const physAcceleration: CalculatorDefinition = {
  id: 'phys-acceleration',
  name: 'Acceleration Calculator',
  subject: 'physics',
  category: 'Motion',
  description: 'Calculates uniform linear acceleration and displacement from initial velocity, final velocity, and time.',
  formulaTex: String.raw`a = \frac{v - u}{t}, \quad s = \frac{u + v}{2} t`,
  variables: [
    { symbol: 'u', meaning: 'Initial velocity', unit: 'm/s' },
    { symbol: 'v', meaning: 'Final velocity', unit: 'm/s' },
    { symbol: 't', meaning: 'Time interval', unit: 's' },
  ],
  assumptions: 'Assumes constant (uniform) acceleration along a straight line.',
  fields: [
    { name: 'u', label: 'Initial Velocity (u)', type: 'number', unit: 'm/s', defaultValue: '0', step: 'any' },
    { name: 'v', label: 'Final Velocity (v)', type: 'number', unit: 'm/s', defaultValue: '24', step: 'any' },
    { name: 't', label: 'Time Interval (t)', type: 'number', unit: 's', defaultValue: '6', min: '0.0001', step: 'any' },
  ],
  presets: [
    { label: 'Accelerate 0 → 24 m/s in 6 s', values: { u: '0', v: '24', t: '6' } },
    { label: 'Braking 30 → 0 m/s in 5 s', values: { u: '30', v: '0', t: '5' } },
  ],
  calculate: (inputs) => {
    const u = parseFiniteNumber(inputs.u, 'Initial Velocity');
    if (!u.ok) return u;
    const v = parseFiniteNumber(inputs.v, 'Final Velocity');
    if (!v.ok) return v;
    const t = parsePositiveNumber(inputs.t, 'Time Interval');
    if (!t.ok) return t;

    const a = (v.value - u.value) / t.value;
    const s = ((u.value + v.value) / 2) * t.value;
    const aCheck = checkFiniteOutput(a, 'Acceleration');
    if (!aCheck.ok) return aCheck;
    const sCheck = checkFiniteOutput(s, 'Displacement');
    if (!sCheck.ok) return sCheck;

    return {
      ok: true,
      outputs: [
        { label: 'Acceleration (a)', value: formatSci(a, 4), unit: 'm/s²', highlight: true },
        { label: 'Displacement (s)', value: formatSci(s, 4), unit: 'm' },
      ],
      steps: [
        `a = (v − u) / t = (${v.value} − ${u.value}) / ${t.value} = ${formatSci(a, 4)} m/s²`,
        `s = ½(u + v)t = 0.5 × (${u.value} + ${v.value}) × ${t.value} = ${formatSci(s, 4)} m`,
      ],
      interpretation: `The object accelerates at ${formatSci(a, 4)} m/s² while covering ${formatSci(s, 4)} m.`,
    };
  },
};

export const physForce: CalculatorDefinition = {
  id: 'phys-force',
  name: 'Force Calculator (Newton’s 2nd Law)',
  subject: 'physics',
  category: 'Mechanics',
  description: 'Calculates net force required to accelerate a constant-mass object.',
  formulaTex: String.raw`F_{\text{net}} = m \cdot a`,
  variables: [
    { symbol: 'm', meaning: 'Mass', unit: 'kg or g' },
    { symbol: 'a', meaning: 'Acceleration', unit: 'm/s²' },
  ],
  assumptions: 'Applies to constant-mass classical bodies in an inertial reference frame.',
  fields: [
    { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '12', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.massUnit || 'kg' },
    {
      name: 'massUnit',
      label: 'Mass Unit',
      type: 'select',
      defaultValue: 'kg',
      options: [
        { value: 'kg', label: 'Kilograms (kg)' },
        { value: 'g', label: 'Grams (g)' },
      ],
    },
    { name: 'accel', label: 'Acceleration (a)', type: 'number', unit: 'm/s²', defaultValue: '3.5', step: 'any' },
  ],
  presets: [
    { label: '12 kg at 3.5 m/s² (42 N)', values: { mass: '12', massUnit: 'kg', accel: '3.5' } },
    { label: '500 g puck at 4 m/s² (2 N)', values: { mass: '500', massUnit: 'g', accel: '4' } },
  ],
  calculate: (inputs) => {
    const m = parsePositiveNumber(inputs.mass, 'Mass');
    if (!m.ok) return m;
    const a = parseFiniteNumber(inputs.accel, 'Acceleration');
    if (!a.ok) return a;
    const massUnit = inputs.massUnit || 'kg';
    const massKg = convertMassToKg(m.value, massUnit);
    const f = massKg * a.value;
    const fCheck = checkFiniteOutput(f, 'Net Force');
    if (!fCheck.ok) return fCheck;
    const steps: string[] = [];
    if (massUnit !== 'kg') steps.push(`Convert mass to kg: ${m.value} g = ${formatSci(massKg, 5)} kg`);
    steps.push(`F = m × a = ${formatSci(massKg, 5)} kg × ${a.value} m/s² = ${formatSci(f, 4)} N`);
    return {
      ok: true,
      outputs: [{ label: 'Net Force (F)', value: formatSci(f, 4), unit: 'N', highlight: true }],
      steps,
      interpretation: `A net force of ${formatSci(f, 4)} N acts on the ${formatSci(massKg, 4)} kg body.`,
    };
  },
};

export const physWork: CalculatorDefinition = {
  id: 'phys-work',
  name: 'Mechanical Work Calculator',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Calculates mechanical work done by a constant force applied at angle θ relative to displacement.',
  formulaTex: String.raw`W = F \cdot d \cdot \cos\theta`,
  variables: [
    { symbol: 'F', meaning: 'Constant force magnitude', unit: 'N' },
    { symbol: 'd', meaning: 'Displacement magnitude', unit: 'm' },
    { symbol: 'θ', meaning: 'Angle between force and displacement', unit: 'degrees' },
  ],
  assumptions: 'Assumes constant force magnitude and direction along a straight displacement vector.',
  fields: [
    { name: 'force', label: 'Force (F)', type: 'number', unit: 'N', defaultValue: '50', min: '0', step: 'any' },
    { name: 'distance', label: 'Displacement (d)', type: 'number', unit: 'm', defaultValue: '8', min: '0', step: 'any' },
    { name: 'angle', label: 'Angle (θ)', type: 'number', unit: 'deg', defaultValue: '0', step: 'any' },
  ],
  presets: [
    { label: 'Parallel push (0°, 400 J)', values: { force: '50', distance: '8', angle: '0' } },
    { label: 'Angled pull (60°, 200 J)', values: { force: '50', distance: '8', angle: '60' } },
    { label: 'Perpendicular (90°, 0 J)', values: { force: '50', distance: '8', angle: '90' } },
  ],
  calculate: (inputs) => {
    const f = parseNonNegativeNumber(inputs.force, 'Force');
    if (!f.ok) return f;
    const d = parseNonNegativeNumber(inputs.distance, 'Displacement');
    if (!d.ok) return d;
    const theta = parseFiniteNumber(inputs.angle, 'Angle');
    if (!theta.ok) return theta;

    const rad = (theta.value * Math.PI) / 180;
    const cosTheta = snapTrigZero(Math.cos(rad));
    const w = cosTheta === 0 ? 0 : f.value * d.value * cosTheta;
    const wCheck = checkFiniteOutput(w, 'Work Done');
    if (!wCheck.ok) return wCheck;

    return {
      ok: true,
      outputs: [{ label: 'Work Done (W)', value: formatSci(w, 4), unit: 'J', highlight: true }],
      steps: [
        `cos(${theta.value}°) = ${cosTheta.toFixed(4)}`,
        `W = ${f.value} × ${d.value} × ${cosTheta.toFixed(4)} = ${formatSci(w, 4)} J`,
      ],
      interpretation: `Work transferred is ${formatSci(w, 4)} J (${w > 0 ? 'positive work adds energy' : w < 0 ? 'negative work removes energy' : 'zero work done perpendicular to motion'}).`,
    };
  },
};

export const physEnergy: CalculatorDefinition = {
  id: 'phys-energy',
  name: 'Total Mechanical Energy Calculator',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Computes combined kinetic and gravitational potential energy near Earth’s surface.',
  formulaTex: String.raw`E_{\text{mech}} = \tfrac{1}{2}mv^2 + mgh`,
  variables: [
    { symbol: 'm', meaning: 'Mass', unit: 'kg' },
    { symbol: 'v', meaning: 'Speed', unit: 'm/s' },
    { symbol: 'h', meaning: 'Height above reference', unit: 'm' },
  ],
  assumptions: 'Uses standard gravity g = 9.80665 m/s² near Earth’s surface.',
  fields: [
    { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '5', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.massUnit || 'kg' },
    {
      name: 'massUnit',
      label: 'Mass Unit',
      type: 'select',
      defaultValue: 'kg',
      options: [
        { value: 'kg', label: 'Kilograms (kg)' },
        { value: 'g', label: 'Grams (g)' },
      ],
    },
    { name: 'speed', label: 'Speed (v)', type: 'number', unit: 'm/s', defaultValue: '6', min: '0', step: 'any', getUnit: (inputs) => inputs.speedUnit || 'm/s' },
    {
      name: 'speedUnit',
      label: 'Speed Unit',
      type: 'select',
      defaultValue: 'm/s',
      options: [
        { value: 'm/s', label: 'Meters/second (m/s)' },
        { value: 'km/h', label: 'Kilometers/hour (km/h)' },
      ],
    },
    { name: 'height', label: 'Height (h)', type: 'number', unit: 'm', defaultValue: '10', step: 'any', getUnit: (inputs) => inputs.heightUnit || 'm' },
    {
      name: 'heightUnit',
      label: 'Height Unit',
      type: 'select',
      defaultValue: 'm',
      options: [
        { value: 'm', label: 'Meters (m)' },
        { value: 'cm', label: 'Centimeters (cm)' },
      ],
    },
  ],
  presets: [
    { label: '5 kg at 6 m/s, 10 m height', values: { mass: '5', massUnit: 'kg', speed: '6', speedUnit: 'm/s', height: '10', heightUnit: 'm' } },
    { label: '2 kg drone at 36 km/h, 50 m', values: { mass: '2', massUnit: 'kg', speed: '36', speedUnit: 'km/h', height: '50', heightUnit: 'm' } },
  ],
  calculate: (inputs) => {
    const m = parsePositiveNumber(inputs.mass, 'Mass');
    if (!m.ok) return m;
    const v = parseNonNegativeNumber(inputs.speed, 'Speed');
    if (!v.ok) return v;
    const h = parseFiniteNumber(inputs.height, 'Height');
    if (!h.ok) return h;

    const massKg = convertMassToKg(m.value, inputs.massUnit || 'kg');
    const speedMs = convertSpeedToMs(v.value, inputs.speedUnit || 'm/s');
    const heightM = convertLengthToMeters(h.value, inputs.heightUnit || 'm');

    const ke = 0.5 * massKg * speedMs * speedMs;
    const pe = massKg * STANDARD_GRAVITY * heightM;
    const total = ke + pe;
    const totCheck = checkFiniteOutput(total, 'Total Mechanical Energy');
    if (!totCheck.ok) return totCheck;

    return {
      ok: true,
      outputs: [
        { label: 'Total Mechanical Energy', value: formatSci(total, 4), unit: 'J', highlight: true },
        { label: 'Kinetic Energy (KE)', value: formatSci(ke, 4), unit: 'J' },
        { label: 'Potential Energy (PE)', value: formatSci(pe, 4), unit: 'J' },
      ],
      steps: [
        `KE = ½ × ${formatSci(massKg, 4)} kg × (${formatSci(speedMs, 4)} m/s)² = ${formatSci(ke, 4)} J`,
        `PE = ${formatSci(massKg, 4)} kg × 9.80665 × ${formatSci(heightM, 4)} m = ${formatSci(pe, 4)} J`,
        `E_mech = KE + PE = ${formatSci(total, 4)} J`,
      ],
      interpretation: `Total mechanical energy relative to h = 0 is ${formatSci(total, 4)} J.`,
    };
  },
};

export const physPower: CalculatorDefinition = {
  id: 'phys-power',
  name: 'Mechanical Power Calculator',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Calculates average power from mechanical work or energy transferred over a time interval.',
  formulaTex: String.raw`P = \frac{W}{t}`,
  variables: [
    { symbol: 'W', meaning: 'Work or energy transferred', unit: 'J' },
    { symbol: 't', meaning: 'Elapsed time', unit: 's' },
  ],
  assumptions: 'Computes scalar time-averaged mechanical power across the interval Δt.',
  fields: [
    { name: 'work', label: 'Work / Energy (W)', type: 'number', unit: 'J', defaultValue: '2400', step: 'any' },
    { name: 'time', label: 'Time (t)', type: 'number', unit: 's', defaultValue: '8', min: '0.0001', step: 'any' },
  ],
  presets: [
    { label: '2400 J in 8 s (300 W)', values: { work: '2400', time: '8' } },
    { label: '150 kJ motor lift in 60 s', values: { work: '150000', time: '60' } },
  ],
  calculate: (inputs) => {
    const w = parseFiniteNumber(inputs.work, 'Work / Energy');
    if (!w.ok) return w;
    const t = parsePositiveNumber(inputs.time, 'Time');
    if (!t.ok) return t;
    const p = w.value / t.value;
    const pCheck = checkFiniteOutput(p, 'Average Power');
    if (!pCheck.ok) return pCheck;
    return {
      ok: true,
      outputs: [
        { label: 'Average Power (P)', value: formatSci(p, 4), unit: 'W', highlight: true },
        { label: 'In Kilowatts', value: formatSci(p / 1000, 4), unit: 'kW' },
      ],
      steps: [`P = W / t = ${w.value} J / ${t.value} s = ${formatSci(p, 4)} W`],
      interpretation: `Energy is transferred at an average rate of ${formatSci(p, 4)} watts (J/s).`,
    };
  },
};

export const physMomentum: CalculatorDefinition = {
  id: 'phys-momentum',
  name: 'Linear Momentum Calculator',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Calculates linear momentum p = mv for a moving mass.',
  formulaTex: String.raw`\vec{p} = m \vec{v}`,
  variables: [
    { symbol: 'm', meaning: 'Mass', unit: 'kg' },
    { symbol: 'v', meaning: 'Velocity', unit: 'm/s' },
  ],
  assumptions: 'Non-relativistic classical regime (|v| ≪ c).',
  fields: [
    { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '4', min: '0.0001', step: 'any' },
    { name: 'velocity', label: 'Velocity (v)', type: 'number', unit: 'm/s', defaultValue: '15', step: 'any' },
  ],
  presets: [
    { label: '4 kg ball at 15 m/s', values: { mass: '4', velocity: '15' } },
    { label: '1200 kg car at −10 m/s', values: { mass: '1200', velocity: '-10' } },
  ],
  calculate: (inputs) => {
    const m = parsePositiveNumber(inputs.mass, 'Mass');
    if (!m.ok) return m;
    const v = parseFiniteNumber(inputs.velocity, 'Velocity');
    if (!v.ok) return v;
    const p = m.value * v.value;
    const pCheck = checkFiniteOutput(p, 'Momentum');
    if (!pCheck.ok) return pCheck;
    return {
      ok: true,
      outputs: [{ label: 'Momentum (p)', value: formatSci(p, 4), unit: 'kg·m/s', highlight: true }],
      steps: [`p = m × v = ${m.value} kg × ${v.value} m/s = ${formatSci(p, 4)} kg·m/s`],
      interpretation: `Linear momentum is ${formatSci(p, 4)} kg·m/s (or N·s).`,
    };
  },
};

export const physKineticEnergy: CalculatorDefinition = {
  id: 'phys-kinetic-energy',
  name: 'Kinetic Energy Calculator',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Calculates translational kinetic energy from mass and speed.',
  formulaTex: String.raw`\mathrm{KE} = \frac{1}{2} m v^2`,
  variables: [
    { symbol: 'm', meaning: 'Mass', unit: 'kg or g' },
    { symbol: 'v', meaning: 'Speed', unit: 'm/s or km/h' },
  ],
  assumptions: 'Classical translational kinetic energy for v ≪ c.',
  fields: [
    { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '2', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.massUnit || 'kg' },
    {
      name: 'massUnit',
      label: 'Mass Unit',
      type: 'select',
      defaultValue: 'kg',
      options: [
        { value: 'kg', label: 'Kilograms (kg)' },
        { value: 'g', label: 'Grams (g)' },
      ],
    },
    { name: 'speed', label: 'Speed (v)', type: 'number', unit: 'm/s', defaultValue: '10', min: '0', step: 'any', getUnit: (inputs) => inputs.speedUnit || 'm/s' },
    {
      name: 'speedUnit',
      label: 'Speed Unit',
      type: 'select',
      defaultValue: 'm/s',
      options: [
        { value: 'm/s', label: 'Meters/second (m/s)' },
        { value: 'km/h', label: 'Kilometers/hour (km/h)' },
      ],
    },
  ],
  presets: [
    { label: '2 kg at 10 m/s (100 J)', values: { mass: '2', massUnit: 'kg', speed: '10', speedUnit: 'm/s' } },
    { label: '1500 kg car at 72 km/h', values: { mass: '1500', massUnit: 'kg', speed: '72', speedUnit: 'km/h' } },
  ],
  calculate: (inputs) => {
    const m = parsePositiveNumber(inputs.mass, 'Mass');
    if (!m.ok) return m;
    const v = parseNonNegativeNumber(inputs.speed, 'Speed');
    if (!v.ok) return v;
    const massUnit = inputs.massUnit || 'kg';
    const speedUnit = inputs.speedUnit || 'm/s';
    const massKg = convertMassToKg(m.value, massUnit);
    const speedMs = convertSpeedToMs(v.value, speedUnit);
    const ke = 0.5 * massKg * speedMs * speedMs;
    const keCheck = checkFiniteOutput(ke, 'Kinetic Energy');
    if (!keCheck.ok) return keCheck;
    const steps: string[] = [];
    if (massUnit !== 'kg' || speedUnit !== 'm/s') {
      steps.push(`Convert to SI: m = ${formatSci(massKg, 5)} kg, v = ${formatSci(speedMs, 5)} m/s`);
    }
    steps.push(`KE = 0.5 × ${formatSci(massKg, 5)} × (${formatSci(speedMs, 5)})² = ${formatSci(ke, 4)} J`);
    return {
      ok: true,
      outputs: [{ label: 'Kinetic Energy (KE)', value: formatSci(ke, 4), unit: 'J', highlight: true }],
      steps,
      interpretation: `Translational kinetic energy is ${formatSci(ke, 4)} J (doubling speed quadruples KE).`,
    };
  },
};

export const physPotentialEnergy: CalculatorDefinition = {
  id: 'phys-potential-energy',
  name: 'Gravitational Potential Energy',
  subject: 'physics',
  category: 'Force and Energy',
  description: 'Calculates gravitational potential energy near Earth’s surface relative to a chosen zero height.',
  formulaTex: String.raw`\mathrm{PE}_g = m g h`,
  variables: [
    { symbol: 'm', meaning: 'Mass', unit: 'kg or g' },
    { symbol: 'g', meaning: 'Gravitational field strength (9.80665)', unit: 'm/s²' },
    { symbol: 'h', meaning: 'Vertical height', unit: 'm or cm' },
  ],
  assumptions: 'Uniform gravitational field near a planetary surface; potential energy measured relative to h = 0.',
  fields: [
    { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '10', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.massUnit || 'kg' },
    {
      name: 'massUnit',
      label: 'Mass Unit',
      type: 'select',
      defaultValue: 'kg',
      options: [
        { value: 'kg', label: 'Kilograms (kg)' },
        { value: 'g', label: 'Grams (g)' },
      ],
    },
    { name: 'height', label: 'Height (h)', type: 'number', unit: 'm', defaultValue: '5', step: 'any', getUnit: (inputs) => inputs.heightUnit || 'm' },
    {
      name: 'heightUnit',
      label: 'Height Unit',
      type: 'select',
      defaultValue: 'm',
      options: [
        { value: 'm', label: 'Meters (m)' },
        { value: 'cm', label: 'Centimeters (cm)' },
      ],
    },
    { name: 'gravity', label: 'Gravity (g)', type: 'number', unit: 'm/s²', defaultValue: '9.80665', min: '0.01', step: 'any' },
  ],
  presets: [
    { label: '10 kg lifted 5 m on Earth', values: { mass: '10', massUnit: 'kg', height: '5', heightUnit: 'm', gravity: '9.80665' } },
    { label: '50 kg at 2 m on Moon (1.62 m/s²)', values: { mass: '50', massUnit: 'kg', height: '2', heightUnit: 'm', gravity: '1.62' } },
  ],
  calculate: (inputs) => {
    const m = parsePositiveNumber(inputs.mass, 'Mass');
    if (!m.ok) return m;
    const h = parseFiniteNumber(inputs.height, 'Height');
    if (!h.ok) return h;
    const g = parsePositiveNumber(inputs.gravity, 'Gravity');
    if (!g.ok) return g;
    const massKg = convertMassToKg(m.value, inputs.massUnit || 'kg');
    const heightM = convertLengthToMeters(h.value, inputs.heightUnit || 'm');
    const pe = massKg * g.value * heightM;
    const peCheck = checkFiniteOutput(pe, 'Potential Energy');
    if (!peCheck.ok) return peCheck;
    return {
      ok: true,
      outputs: [{ label: 'Potential Energy (PE)', value: formatSci(pe, 4), unit: 'J', highlight: true }],
      steps: [`PE = ${formatSci(massKg, 5)} kg × ${g.value} m/s² × ${formatSci(heightM, 5)} m = ${formatSci(pe, 4)} J`],
      interpretation: `Gravitational potential energy relative to reference h = 0 is ${formatSci(pe, 4)} J.`,
    };
  },
};

export const physProjectile: CalculatorDefinition = {
  id: 'phys-projectile',
  name: 'Projectile Motion Calculator',
  subject: 'physics',
  category: 'Motion',
  description: 'Calculates time of flight, maximum height, and horizontal range over flat ground without air drag.',
  formulaTex: String.raw`T = \frac{2 v_0 \sin\theta}{g}, \quad H = \frac{(v_0 \sin\theta)^2}{2g}, \quad R = \frac{v_0^2 \sin 2\theta}{g}`,
  variables: [
    { symbol: 'v₀', meaning: 'Launch speed', unit: 'm/s or km/h' },
    { symbol: 'θ', meaning: 'Launch angle above horizontal', unit: 'degrees (0–90)' },
  ],
  assumptions: 'Flat launch/landing elevation, uniform g = 9.80665 m/s², negligible air resistance.',
  fields: [
    { name: 'v0', label: 'Launch Speed (v₀)', type: 'number', unit: 'm/s', defaultValue: '20', min: '0.001', step: 'any', getUnit: (inputs) => inputs.speedUnit || 'm/s' },
    {
      name: 'speedUnit',
      label: 'Speed Unit',
      type: 'select',
      defaultValue: 'm/s',
      options: [
        { value: 'm/s', label: 'Meters/second (m/s)' },
        { value: 'km/h', label: 'Kilometers/hour (km/h)' },
      ],
    },
    { name: 'angle', label: 'Launch Angle (θ)', type: 'number', unit: 'deg', defaultValue: '45', min: '0', step: 'any' },
  ],
  presets: [
    { label: '45° max range (20 m/s)', values: { v0: '20', speedUnit: 'm/s', angle: '45' } },
    { label: 'Vertical toss (90°, 20 m/s)', values: { v0: '20', speedUnit: 'm/s', angle: '90' } },
  ],
  calculate: (inputs) => {
    const v0 = parsePositiveNumber(inputs.v0, 'Launch Speed');
    if (!v0.ok) return v0;
    const deg = parseNonNegativeNumber(inputs.angle, 'Launch Angle');
    if (!deg.ok) return deg;
    if (deg.value > 90) return { ok: false, error: 'Launch angle θ must be between 0° and 90°.' };

    const speedUnit = inputs.speedUnit || 'm/s';
    const v0Ms = convertSpeedToMs(v0.value, speedUnit);
    const rad = (deg.value * Math.PI) / 180;
    const cosTheta = snapTrigZero(Math.cos(rad));
    const sinTheta = snapTrigZero(Math.sin(rad));
    const vx = cosTheta === 0 ? 0 : v0Ms * cosTheta;
    const vy = sinTheta === 0 ? 0 : v0Ms * sinTheta;
    const tFlight = (2 * vy) / STANDARD_GRAVITY;
    const maxH = (vy * vy) / (2 * STANDARD_GRAVITY);
    const range = vx === 0 || vy === 0 ? 0 : (2 * vx * vy) / STANDARD_GRAVITY;

    for (const [label, val] of [
      ['Horizontal Range', range],
      ['Maximum Height', maxH],
      ['Time of Flight', tFlight],
    ] as const) {
      const finiteCheck = checkFiniteOutput(val, label);
      if (!finiteCheck.ok) return finiteCheck;
    }

    return {
      ok: true,
      outputs: [
        { label: 'Horizontal Range (R)', value: formatSci(range, 4), unit: 'm', highlight: true },
        { label: 'Maximum Height (H)', value: formatSci(maxH, 4), unit: 'm', highlight: true },
        { label: 'Time of Flight (T)', value: formatSci(tFlight, 4), unit: 's', highlight: true },
        { label: 'Initial Components (vx, vy)', value: `${formatSci(vx, 4)}, ${formatSci(vy, 4)}`, unit: 'm/s' },
      ],
      steps: [
        ...(speedUnit !== 'm/s' ? [`Convert speed: ${v0.value} ${speedUnit} = ${formatSci(v0Ms, 4)} m/s`] : []),
        `v_x = ${formatSci(v0Ms, 4)} cos(${deg.value}°) = ${formatSci(vx, 4)} m/s,  v_y = ${formatSci(v0Ms, 4)} sin(${deg.value}°) = ${formatSci(vy, 4)} m/s`,
        `T = 2·v_y / g = ${formatSci(tFlight, 4)} s`,
        `H = v_y² / (2g) = ${formatSci(maxH, 4)} m,  R = v_x · T = ${formatSci(range, 4)} m`,
      ],
      interpretation: `Under vacuum conditions, the projectile reaches ${formatSci(maxH, 4)} m peak height and lands ${formatSci(range, 4)} m downrange after ${formatSci(tFlight, 4)} s.`,
    };
  },
};

export const physGravity: CalculatorDefinition = {
  id: 'phys-gravity',
  name: 'Universal Gravitational Force',
  subject: 'physics',
  category: 'Mechanics',
  description: 'Computes mutual Newtonian gravitational attraction between two point masses or spherical bodies.',
  formulaTex: String.raw`F = G \frac{m_1 m_2}{r^2} \quad (G = 6.6743 \times 10^{-11}\,\mathrm{N\cdot m^2/kg^2})`,
  variables: [
    { symbol: 'm₁, m₂', meaning: 'Masses of the two bodies', unit: 'kg' },
    { symbol: 'r', meaning: 'Center-to-center separation distance', unit: 'm' },
  ],
  assumptions: 'Assumes point masses or spherically symmetric non-overlapping bodies in Newtonian mechanics.',
  fields: [
    { name: 'm1', label: 'Mass 1 (m₁)', type: 'number', unit: 'kg', defaultValue: '5.972e24', min: '1e-30', step: 'any' },
    { name: 'm2', label: 'Mass 2 (m₂)', type: 'number', unit: 'kg', defaultValue: '70', min: '1e-30', step: 'any' },
    { name: 'r', label: 'Distance (r)', type: 'number', unit: 'm', defaultValue: '6.371e6', min: '1e-12', step: 'any' },
  ],
  presets: [
    { label: '70 kg person on Earth surface', values: { m1: '5.972e24', m2: '70', r: '6.371e6' } },
    { label: 'Earth–Moon attraction', values: { m1: '5.972e24', m2: '7.342e22', r: '3.844e8' } },
  ],
  calculate: (inputs) => {
    const m1 = parsePositiveNumber(inputs.m1, 'Mass 1');
    if (!m1.ok) return m1;
    const m2 = parsePositiveNumber(inputs.m2, 'Mass 2');
    if (!m2.ok) return m2;
    const r = parsePositiveNumber(inputs.r, 'Distance');
    if (!r.ok) return r;

    const force = GRAVITATIONAL_CONSTANT * (m1.value / r.value) * (m2.value / r.value);
    const fCheck = checkFiniteOutput(force, 'Gravitational Force');
    if (!fCheck.ok) return fCheck;
    if (force <= 0) {
      return {
        ok: false,
        error: 'Calculated gravitational force underflowed positive floating-point precision. Adjust extreme mass/distance magnitudes.',
      };
    }
    return {
      ok: true,
      outputs: [{ label: 'Gravitational Force (F)', value: formatSci(force, 4), unit: 'N', highlight: true }],
      steps: [
        `F = (6.6743×10⁻¹¹ × ${m1.value} × ${m2.value}) / (${r.value})² = ${formatSci(force, 4)} N`,
      ],
      interpretation: `Both bodies attract each other with equal and opposite gravitational force of ${formatSci(force, 4)} N.`,
    };
  },
};

export const MECHANICS_AND_MOTION_CALCULATORS: CalculatorDefinition[] = [
  physSpeed,
  physVelocity,
  physAcceleration,
  physForce,
  physWork,
  physEnergy,
  physPower,
  physMomentum,
  physKineticEnergy,
  physPotentialEnergy,
  physProjectile,
  physGravity,
];
