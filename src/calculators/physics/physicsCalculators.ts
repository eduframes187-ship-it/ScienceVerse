import type { CalculatorDefinition } from '../types.ts';
import { formatSci, parseFiniteNumber, parseNonNegativeNumber, parsePositiveNumber } from '../utils.ts';

const STANDARD_GRAVITY = 9.80665; // m/s^2
const GRAVITATIONAL_CONSTANT = 6.6743e-11; // N·m^2/kg^2 (CODATA 2018/2022)

export const PHYSICS_CALCULATORS: CalculatorDefinition[] = [
  {
    id: 'phys-speed',
    name: 'Speed Calculator',
    subject: 'physics',
    category: 'Motion',
    description: 'Calculates average scalar speed from total distance traveled and elapsed time.',
    formulaTex: String.raw`v = \frac{d}{t}`,
    variables: [
      { symbol: 'd', meaning: 'Total distance traveled', unit: 'm' },
      { symbol: 't', meaning: 'Time interval', unit: 's' },
    ],
    fields: [
      { name: 'distance', label: 'Distance (d)', type: 'number', unit: 'm', defaultValue: '150', min: '0', step: 'any' },
      { name: 'time', label: 'Time (t)', type: 'number', unit: 's', defaultValue: '12', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const d = parseNonNegativeNumber(inputs.distance, 'Distance');
      if (!d.ok) return d;
      const t = parsePositiveNumber(inputs.time, 'Time');
      if (!t.ok) return t;
      const v = d.value / t.value;
      return {
        ok: true,
        outputs: [
          { label: 'Average Speed (v)', value: formatSci(v, 4), unit: 'm/s', highlight: true },
          { label: 'In km/h', value: formatSci(v * 3.6, 4), unit: 'km/h' },
        ],
        steps: [`v = d / t = ${d.value} m / ${t.value} s = ${formatSci(v, 4)} m/s`, `In km/h: ${formatSci(v, 4)} × 3.6 = ${formatSci(v * 3.6, 4)} km/h`],
        interpretation: `Average scalar speed is ${formatSci(v, 4)} m/s (${formatSci(v * 3.6, 4)} km/h).`,
      };
    },
  },
  {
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
    fields: [
      { name: 'displacement', label: 'Displacement (Δx)', type: 'number', unit: 'm', defaultValue: '-45', step: 'any' },
      { name: 'time', label: 'Elapsed Time (Δt)', type: 'number', unit: 's', defaultValue: '9', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const dx = parseFiniteNumber(inputs.displacement, 'Displacement');
      if (!dx.ok) return dx;
      const dt = parsePositiveNumber(inputs.time, 'Elapsed Time');
      if (!dt.ok) return dt;
      const v = dx.value / dt.value;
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
  },
  {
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
    calculate: (inputs) => {
      const u = parseFiniteNumber(inputs.u, 'Initial Velocity');
      if (!u.ok) return u;
      const v = parseFiniteNumber(inputs.v, 'Final Velocity');
      if (!v.ok) return v;
      const t = parsePositiveNumber(inputs.t, 'Time Interval');
      if (!t.ok) return t;

      const a = (v.value - u.value) / t.value;
      const s = ((u.value + v.value) / 2) * t.value;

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
  },
  {
    id: 'phys-force',
    name: 'Force Calculator (Newton’s 2nd Law)',
    subject: 'physics',
    category: 'Mechanics',
    description: 'Calculates net force required to accelerate a constant-mass object.',
    formulaTex: String.raw`F_{\text{net}} = m \cdot a`,
    variables: [
      { symbol: 'm', meaning: 'Mass', unit: 'kg' },
      { symbol: 'a', meaning: 'Acceleration', unit: 'm/s²' },
    ],
    fields: [
      { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '12', min: '0.0001', step: 'any' },
      { name: 'accel', label: 'Acceleration (a)', type: 'number', unit: 'm/s²', defaultValue: '3.5', step: 'any' },
    ],
    calculate: (inputs) => {
      const m = parsePositiveNumber(inputs.mass, 'Mass');
      if (!m.ok) return m;
      const a = parseFiniteNumber(inputs.accel, 'Acceleration');
      if (!a.ok) return a;
      const f = m.value * a.value;
      return {
        ok: true,
        outputs: [{ label: 'Net Force (F)', value: formatSci(f, 4), unit: 'N', highlight: true }],
        steps: [`F = m × a = ${m.value} kg × ${a.value} m/s² = ${formatSci(f, 4)} N`],
        interpretation: `A net force of ${formatSci(f, 4)} N acts on the ${m.value} kg body.`,
      };
    },
  },
  {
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
    fields: [
      { name: 'force', label: 'Force (F)', type: 'number', unit: 'N', defaultValue: '50', min: '0', step: 'any' },
      { name: 'distance', label: 'Displacement (d)', type: 'number', unit: 'm', defaultValue: '8', min: '0', step: 'any' },
      { name: 'angle', label: 'Angle (θ)', type: 'number', unit: 'deg', defaultValue: '0', step: 'any' },
    ],
    calculate: (inputs) => {
      const f = parseNonNegativeNumber(inputs.force, 'Force');
      if (!f.ok) return f;
      const d = parseNonNegativeNumber(inputs.distance, 'Displacement');
      if (!d.ok) return d;
      const theta = parseFiniteNumber(inputs.angle, 'Angle');
      if (!theta.ok) return theta;

      const rad = (theta.value * Math.PI) / 180;
      const w = f.value * d.value * Math.cos(rad);
      return {
        ok: true,
        outputs: [{ label: 'Work Done (W)', value: formatSci(w, 4), unit: 'J', highlight: true }],
        steps: [
          `cos(${theta.value}°) = ${Math.cos(rad).toFixed(4)}`,
          `W = ${f.value} × ${d.value} × ${Math.cos(rad).toFixed(4)} = ${formatSci(w, 4)} J`,
        ],
        interpretation: `Work transferred is ${formatSci(w, 4)} J (${w > 0 ? 'positive work adds energy' : w < 0 ? 'negative work removes energy' : 'zero work done perpendicular to motion'}).`,
      };
    },
  },
  {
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
      { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '5', min: '0.0001', step: 'any' },
      { name: 'speed', label: 'Speed (v)', type: 'number', unit: 'm/s', defaultValue: '6', min: '0', step: 'any' },
      { name: 'height', label: 'Height (h)', type: 'number', unit: 'm', defaultValue: '10', step: 'any' },
    ],
    calculate: (inputs) => {
      const m = parsePositiveNumber(inputs.mass, 'Mass');
      if (!m.ok) return m;
      const v = parseNonNegativeNumber(inputs.speed, 'Speed');
      if (!v.ok) return v;
      const h = parseFiniteNumber(inputs.height, 'Height');
      if (!h.ok) return h;

      const ke = 0.5 * m.value * v.value * v.value;
      const pe = m.value * STANDARD_GRAVITY * h.value;
      const total = ke + pe;
      return {
        ok: true,
        outputs: [
          { label: 'Total Mechanical Energy', value: formatSci(total, 4), unit: 'J', highlight: true },
          { label: 'Kinetic Energy (KE)', value: formatSci(ke, 4), unit: 'J' },
          { label: 'Potential Energy (PE)', value: formatSci(pe, 4), unit: 'J' },
        ],
        steps: [
          `KE = ½ × ${m.value} × ${v.value}² = ${formatSci(ke, 4)} J`,
          `PE = ${m.value} × 9.80665 × ${h.value} = ${formatSci(pe, 4)} J`,
          `E_mech = KE + PE = ${formatSci(total, 4)} J`,
        ],
        interpretation: `Total mechanical energy relative to h = 0 is ${formatSci(total, 4)} J.`,
      };
    },
  },
  {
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
    fields: [
      { name: 'work', label: 'Work / Energy (W)', type: 'number', unit: 'J', defaultValue: '2400', step: 'any' },
      { name: 'time', label: 'Time (t)', type: 'number', unit: 's', defaultValue: '8', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const w = parseFiniteNumber(inputs.work, 'Work / Energy');
      if (!w.ok) return w;
      const t = parsePositiveNumber(inputs.time, 'Time');
      if (!t.ok) return t;
      const p = w.value / t.value;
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
  },
  {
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
    calculate: (inputs) => {
      const m = parsePositiveNumber(inputs.mass, 'Mass');
      if (!m.ok) return m;
      const v = parseFiniteNumber(inputs.velocity, 'Velocity');
      if (!v.ok) return v;
      const p = m.value * v.value;
      return {
        ok: true,
        outputs: [{ label: 'Momentum (p)', value: formatSci(p, 4), unit: 'kg·m/s', highlight: true }],
        steps: [`p = m × v = ${m.value} kg × ${v.value} m/s = ${formatSci(p, 4)} kg·m/s`],
        interpretation: `Linear momentum is ${formatSci(p, 4)} kg·m/s (or N·s).`,
      };
    },
  },
  {
    id: 'phys-kinetic-energy',
    name: 'Kinetic Energy Calculator',
    subject: 'physics',
    category: 'Force and Energy',
    description: 'Calculates translational kinetic energy from mass and speed.',
    formulaTex: String.raw`\mathrm{KE} = \frac{1}{2} m v^2`,
    variables: [
      { symbol: 'm', meaning: 'Mass', unit: 'kg' },
      { symbol: 'v', meaning: 'Speed', unit: 'm/s' },
    ],
    assumptions: 'Classical translational kinetic energy for v ≪ c.',
    fields: [
      { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '2', min: '0.0001', step: 'any' },
      { name: 'speed', label: 'Speed (v)', type: 'number', unit: 'm/s', defaultValue: '10', min: '0', step: 'any' },
    ],
    calculate: (inputs) => {
      const m = parsePositiveNumber(inputs.mass, 'Mass');
      if (!m.ok) return m;
      const v = parseNonNegativeNumber(inputs.speed, 'Speed');
      if (!v.ok) return v;
      const ke = 0.5 * m.value * v.value * v.value;
      return {
        ok: true,
        outputs: [{ label: 'Kinetic Energy (KE)', value: formatSci(ke, 4), unit: 'J', highlight: true }],
        steps: [`KE = 0.5 × ${m.value} × (${v.value})² = ${formatSci(ke, 4)} J`],
        interpretation: `Translational kinetic energy is ${formatSci(ke, 4)} J (doubling speed quadruples KE).`,
      };
    },
  },
  {
    id: 'phys-potential-energy',
    name: 'Gravitational Potential Energy',
    subject: 'physics',
    category: 'Force and Energy',
    description: 'Calculates gravitational potential energy near Earth’s surface relative to a chosen zero height.',
    formulaTex: String.raw`\mathrm{PE}_g = m g h`,
    variables: [
      { symbol: 'm', meaning: 'Mass', unit: 'kg' },
      { symbol: 'g', meaning: 'Gravitational field strength (9.80665)', unit: 'm/s²' },
      { symbol: 'h', meaning: 'Vertical height', unit: 'm' },
    ],
    fields: [
      { name: 'mass', label: 'Mass (m)', type: 'number', unit: 'kg', defaultValue: '10', min: '0.0001', step: 'any' },
      { name: 'height', label: 'Height (h)', type: 'number', unit: 'm', defaultValue: '5', step: 'any' },
      { name: 'gravity', label: 'Gravity (g)', type: 'number', unit: 'm/s²', defaultValue: '9.80665', min: '0.01', step: 'any' },
    ],
    calculate: (inputs) => {
      const m = parsePositiveNumber(inputs.mass, 'Mass');
      if (!m.ok) return m;
      const h = parseFiniteNumber(inputs.height, 'Height');
      if (!h.ok) return h;
      const g = parsePositiveNumber(inputs.gravity, 'Gravity');
      if (!g.ok) return g;
      const pe = m.value * g.value * h.value;
      return {
        ok: true,
        outputs: [{ label: 'Potential Energy (PE)', value: formatSci(pe, 4), unit: 'J', highlight: true }],
        steps: [`PE = ${m.value} × ${g.value} × ${h.value} = ${formatSci(pe, 4)} J`],
        interpretation: `Gravitational potential energy relative to reference h = 0 is ${formatSci(pe, 4)} J.`,
      };
    },
  },
  {
    id: 'phys-ohms-law',
    name: 'Ohm’s Law Calculator',
    subject: 'physics',
    category: 'Electricity',
    description: 'Solves voltage (V), current (I), or resistance (R) in an ohmic DC component.',
    formulaTex: String.raw`V = I \cdot R`,
    variables: [
      { symbol: 'V', meaning: 'Potential difference (voltage)', unit: 'V' },
      { symbol: 'I', meaning: 'Electric current', unit: 'A' },
      { symbol: 'R', meaning: 'Electrical resistance', unit: 'Ω' },
    ],
    assumptions: 'Applies to linear ohmic conductors at constant temperature.',
    fields: [
      {
        name: 'solveFor',
        label: 'Solve For',
        type: 'select',
        defaultValue: 'I',
        options: [
          { value: 'I', label: 'Current I (A)' },
          { value: 'V', label: 'Voltage V (V)' },
          { value: 'R', label: 'Resistance R (Ω)' },
        ],
      },
      { name: 'v', label: 'Voltage V (if known)', type: 'number', unit: 'V', defaultValue: '12', min: '0', step: 'any' },
      { name: 'i', label: 'Current I (if known)', type: 'number', unit: 'A', defaultValue: '0.5', min: '0.0001', step: 'any' },
      { name: 'r', label: 'Resistance R (if known)', type: 'number', unit: 'Ω', defaultValue: '24', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const target = inputs.solveFor || 'I';
      if (target === 'I') {
        const v = parseNonNegativeNumber(inputs.v, 'Voltage');
        if (!v.ok) return v;
        const r = parsePositiveNumber(inputs.r, 'Resistance');
        if (!r.ok) return r;
        const i = v.value / r.value;
        return {
          ok: true,
          outputs: [{ label: 'Current (I)', value: formatSci(i, 4), unit: 'A', highlight: true }],
          steps: [`I = V / R = ${v.value} V / ${r.value} Ω = ${formatSci(i, 4)} A`],
          interpretation: `A ${v.value} V potential across ${r.value} Ω drives ${formatSci(i, 4)} A of current.`,
        };
      }
      if (target === 'V') {
        const i = parseNonNegativeNumber(inputs.i, 'Current');
        if (!i.ok) return i;
        const r = parsePositiveNumber(inputs.r, 'Resistance');
        if (!r.ok) return r;
        const v = i.value * r.value;
        return {
          ok: true,
          outputs: [{ label: 'Voltage (V)', value: formatSci(v, 4), unit: 'V', highlight: true }],
          steps: [`V = I × R = ${i.value} A × ${r.value} Ω = ${formatSci(v, 4)} V`],
          interpretation: `Maintaining ${i.value} A through ${r.value} Ω requires ${formatSci(v, 4)} V.`,
        };
      }
      const v = parseNonNegativeNumber(inputs.v, 'Voltage');
      if (!v.ok) return v;
      const i = parsePositiveNumber(inputs.i, 'Current');
      if (!i.ok) return i;
      const r = v.value / i.value;
      return {
        ok: true,
        outputs: [{ label: 'Resistance (R)', value: formatSci(r, 4), unit: 'Ω', highlight: true }],
        steps: [`R = V / I = ${v.value} V / ${i.value} A = ${formatSci(r, 4)} Ω`],
        interpretation: `The equivalent ohmic resistance is ${formatSci(r, 4)} Ω.`,
      };
    },
  },
  {
    id: 'phys-electrical-power',
    name: 'Electrical Power Calculator',
    subject: 'physics',
    category: 'Electricity',
    description: 'Calculates DC electrical power and energy dissipated per minute from voltage and current.',
    formulaTex: String.raw`P = V \cdot I = I^2 R = \frac{V^2}{R}`,
    variables: [
      { symbol: 'V', meaning: 'Voltage', unit: 'V' },
      { symbol: 'I', meaning: 'Current', unit: 'A' },
    ],
    fields: [
      { name: 'voltage', label: 'Voltage (V)', type: 'number', unit: 'V', defaultValue: '12', min: '0', step: 'any' },
      { name: 'current', label: 'Current (I)', type: 'number', unit: 'A', defaultValue: '2', min: '0', step: 'any' },
    ],
    calculate: (inputs) => {
      const v = parseNonNegativeNumber(inputs.voltage, 'Voltage');
      if (!v.ok) return v;
      const i = parseNonNegativeNumber(inputs.current, 'Current');
      if (!i.ok) return i;
      const p = v.value * i.value;
      return {
        ok: true,
        outputs: [
          { label: 'Electrical Power (P)', value: formatSci(p, 4), unit: 'W', highlight: true },
          { label: 'Energy per Minute', value: formatSci(p * 60, 4), unit: 'J' },
        ],
        steps: [`P = V × I = ${v.value} V × ${i.value} A = ${formatSci(p, 4)} W`],
        interpretation: `The load transfers electrical energy at ${formatSci(p, 4)} W (${formatSci(p * 60, 4)} J every 60 s).`,
      };
    },
  },
  {
    id: 'phys-resistance',
    name: 'Series & Parallel Resistance',
    subject: 'physics',
    category: 'Electricity',
    description: 'Computes both series and parallel equivalent resistances for any list of positive resistor values.',
    formulaTex: String.raw`R_{\text{series}} = \sum R_i, \quad \frac{1}{R_{\text{parallel}}} = \sum \frac{1}{R_i}`,
    variables: [
      { symbol: 'Rᵢ', meaning: 'Individual resistor values', unit: 'Ω' },
    ],
    fields: [
      { name: 'resistors', label: 'Resistor Values (comma-separated, Ω)', type: 'text', placeholder: 'e.g. 6, 6, 12', defaultValue: '6, 6' },
    ],
    calculate: (inputs) => {
      const vals = (inputs.resistors || '')
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n));
      if (vals.length === 0 || vals.some((n) => n <= 0)) {
        return { ok: false, error: 'Enter comma-separated positive resistance values in ohms (e.g., 6, 6).' };
      }

      const rSeries = vals.reduce((a, b) => a + b, 0);
      const invSum = vals.reduce((a, b) => a + 1 / b, 0);
      const rParallel = 1 / invSum;

      return {
        ok: true,
        outputs: [
          { label: 'Series Equivalent (R_series)', value: formatSci(rSeries, 4), unit: 'Ω', highlight: true },
          { label: 'Parallel Equivalent (R_parallel)', value: formatSci(rParallel, 4), unit: 'Ω', highlight: true },
        ],
        steps: [
          `Series: ${vals.join(' + ')} = ${formatSci(rSeries, 4)} Ω`,
          `Parallel: 1 / (${vals.map((v) => `1/${v}`).join(' + ')}) = ${formatSci(rParallel, 4)} Ω`,
        ],
        interpretation: `Parallel resistance (${formatSci(rParallel, 4)} Ω) is always smaller than the smallest branch resistor.`,
      };
    },
  },
  {
    id: 'phys-wave-speed',
    name: 'Wave Speed Calculator',
    subject: 'physics',
    category: 'Waves and Sound',
    description: 'Calculates wave propagation speed from frequency and wavelength.',
    formulaTex: String.raw`v = f \cdot \lambda`,
    variables: [
      { symbol: 'f', meaning: 'Frequency', unit: 'Hz' },
      { symbol: 'λ', meaning: 'Wavelength', unit: 'm' },
    ],
    fields: [
      { name: 'freq', label: 'Frequency (f)', type: 'number', unit: 'Hz', defaultValue: '440', min: '0.0001', step: 'any' },
      { name: 'wavelength', label: 'Wavelength (λ)', type: 'number', unit: 'm', defaultValue: '0.78', min: '0.000001', step: 'any' },
    ],
    calculate: (inputs) => {
      const f = parsePositiveNumber(inputs.freq, 'Frequency');
      if (!f.ok) return f;
      const lam = parsePositiveNumber(inputs.wavelength, 'Wavelength');
      if (!lam.ok) return lam;
      const v = f.value * lam.value;
      return {
        ok: true,
        outputs: [
          { label: 'Wave Speed (v)', value: formatSci(v, 4), unit: 'm/s', highlight: true },
          { label: 'Period (T = 1/f)', value: formatSci(1 / f.value, 4), unit: 's' },
        ],
        steps: [`v = f × λ = ${f.value} Hz × ${lam.value} m = ${formatSci(v, 4)} m/s`],
        interpretation: `The wave propagates at ${formatSci(v, 4)} m/s with period ${formatSci(1 / f.value, 4)} s.`,
      };
    },
  },
  {
    id: 'phys-frequency',
    name: 'Frequency Calculator',
    subject: 'physics',
    category: 'Waves and Sound',
    description: 'Determines wave frequency either from period T (f = 1/T) or from speed and wavelength (f = v/λ).',
    formulaTex: String.raw`f = \frac{1}{T} = \frac{v}{\lambda}`,
    variables: [
      { symbol: 'T', meaning: 'Oscillation period', unit: 's' },
      { symbol: 'v, λ', meaning: 'Wave speed and wavelength', unit: 'm/s, m' },
    ],
    fields: [
      {
        name: 'mode',
        label: 'Calculation Mode',
        type: 'select',
        defaultValue: 'wave',
        options: [
          { value: 'wave', label: 'From Wave Speed & Wavelength (v / λ)' },
          { value: 'period', label: 'From Period (1 / T)' },
        ],
      },
      { name: 'a', label: 'Wave Speed v (m/s) or Period T (s)', type: 'number', unit: 'm/s or s', defaultValue: '343', min: '1e-12', step: 'any' },
      { name: 'b', label: 'Wavelength λ (for wave mode)', type: 'number', unit: 'm', defaultValue: '0.78', min: '1e-12', step: 'any' },
    ],
    calculate: (inputs) => {
      const a = parsePositiveNumber(inputs.a, 'Primary Input');
      if (!a.ok) return a;
      if ((inputs.mode || 'wave') === 'period') {
        const f = 1 / a.value;
        return {
          ok: true,
          outputs: [{ label: 'Frequency (f)', value: formatSci(f, 4), unit: 'Hz', highlight: true }],
          steps: [`f = 1 / T = 1 / ${a.value} s = ${formatSci(f, 4)} Hz`],
          interpretation: `An oscillation period of ${a.value} s corresponds to ${formatSci(f, 4)} cycles per second (Hz).`,
        };
      }
      const b = parsePositiveNumber(inputs.b, 'Wavelength');
      if (!b.ok) return b;
      const f = a.value / b.value;
      return {
        ok: true,
        outputs: [{ label: 'Frequency (f)', value: formatSci(f, 4), unit: 'Hz', highlight: true }],
        steps: [`f = v / λ = ${a.value} / ${b.value} = ${formatSci(f, 4)} Hz`],
        interpretation: `Wave frequency is ${formatSci(f, 4)} Hz.`,
      };
    },
  },
  {
    id: 'phys-wavelength',
    name: 'Wavelength Calculator',
    subject: 'physics',
    category: 'Waves and Sound',
    description: 'Computes wavelength λ from propagation speed and wave frequency.',
    formulaTex: String.raw`\lambda = \frac{v}{f}`,
    variables: [
      { symbol: 'v', meaning: 'Wave speed (e.g. 343 m/s sound, 2.998×10⁸ m/s light)', unit: 'm/s' },
      { symbol: 'f', meaning: 'Frequency', unit: 'Hz' },
    ],
    fields: [
      { name: 'speed', label: 'Wave Speed (v)', type: 'number', unit: 'm/s', defaultValue: '343', min: '0.0001', step: 'any' },
      { name: 'freq', label: 'Frequency (f)', type: 'number', unit: 'Hz', defaultValue: '686', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const v = parsePositiveNumber(inputs.speed, 'Wave Speed');
      if (!v.ok) return v;
      const f = parsePositiveNumber(inputs.freq, 'Frequency');
      if (!f.ok) return f;
      const lam = v.value / f.value;
      return {
        ok: true,
        outputs: [{ label: 'Wavelength (λ)', value: formatSci(lam, 4), unit: 'm', highlight: true }],
        steps: [`λ = v / f = ${v.value} / ${f.value} = ${formatSci(lam, 4)} m`],
        interpretation: `Successive wave crests are separated by ${formatSci(lam, 4)} m.`,
      };
    },
  },
  {
    id: 'phys-lens',
    name: 'Thin Lens Formula Calculator',
    subject: 'physics',
    category: 'Optics',
    description: 'Finds image distance, lateral magnification, and image nature using the thin lens equation.',
    formulaTex: String.raw`\frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i}, \quad m = -\frac{d_i}{d_o}`,
    variables: [
      { symbol: 'f', meaning: 'Focal length (+ converging, − diverging)', unit: 'cm or m' },
      { symbol: 'd_o', meaning: 'Object distance (> 0)', unit: 'cm or m' },
      { symbol: 'd_i', meaning: 'Image distance', unit: 'cm or m' },
    ],
    assumptions: 'Thin lens paraxial approximation using standard Cartesian sign conventions.',
    fields: [
      { name: 'focal', label: 'Focal Length (f)', type: 'number', unit: 'cm', defaultValue: '15', step: 'any' },
      { name: 'do', label: 'Object Distance (d_o)', type: 'number', unit: 'cm', defaultValue: '30', min: '0.001', step: 'any' },
    ],
    calculate: (inputs) => {
      const f = parseFiniteNumber(inputs.focal, 'Focal Length');
      if (!f.ok) return f;
      if (f.value === 0) return { ok: false, error: 'Focal length f cannot be zero.' };
      const dObj = parsePositiveNumber(inputs.do, 'Object Distance');
      if (!dObj.ok) return dObj;

      const invDi = 1 / f.value - 1 / dObj.value;
      if (Math.abs(invDi) < 1e-12) {
        return {
          ok: true,
          outputs: [
            { label: 'Image Distance (d_i)', value: '∞ (at infinity)', highlight: true },
            { label: 'Image Type', value: 'Parallel emerging rays (object at focal point)' },
          ],
          steps: [`1/d_i = 1/${f.value} − 1/${dObj.value} = 0 → d_i → ∞`],
          interpretation: 'When placed exactly at the focal length of a converging lens, rays emerge parallel.',
        };
      }

      const dImg = 1 / invDi;
      const mag = -dImg / dObj.value;
      const nature = dImg > 0 ? 'Real' : 'Virtual';
      const orient = mag < 0 ? 'Inverted' : 'Upright';

      return {
        ok: true,
        outputs: [
          { label: 'Image Distance (d_i)', value: formatSci(dImg, 4), unit: 'cm', highlight: true },
          { label: 'Magnification (m)', value: formatSci(mag, 4), unit: '×', highlight: true },
          { label: 'Image Nature', value: `${nature}, ${orient}` },
        ],
        steps: [
          `1/d_i = 1/${f.value} − 1/${dObj.value} = ${invDi.toFixed(5)} cm⁻¹`,
          `d_i = ${formatSci(dImg, 4)} cm,  m = −d_i / d_o = ${formatSci(mag, 4)}`,
        ],
        interpretation: `Forms a ${nature.toLowerCase()}, ${orient.toLowerCase()} image with |m| = ${formatSci(Math.abs(mag), 3)}×.`,
      };
    },
  },
  {
    id: 'phys-mirror',
    name: 'Spherical Mirror Formula Calculator',
    subject: 'physics',
    category: 'Optics',
    description: 'Computes image distance, radius of curvature, and magnification for concave (+) and convex (−) mirrors.',
    formulaTex: String.raw`\frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i}, \quad R = 2f`,
    variables: [
      { symbol: 'f', meaning: 'Focal length (+ concave, − convex)', unit: 'cm' },
      { symbol: 'd_o', meaning: 'Object distance (> 0)', unit: 'cm' },
    ],
    assumptions: 'Paraxial rays reflecting from a spherical mirror with negligible spherical aberration.',
    fields: [
      { name: 'focal', label: 'Focal Length (f)', type: 'number', unit: 'cm', defaultValue: '10', step: 'any' },
      { name: 'do', label: 'Object Distance (d_o)', type: 'number', unit: 'cm', defaultValue: '25', min: '0.001', step: 'any' },
    ],
    calculate: (inputs) => {
      const f = parseFiniteNumber(inputs.focal, 'Focal Length');
      if (!f.ok) return f;
      if (f.value === 0) return { ok: false, error: 'Focal length f cannot be zero.' };
      const dObj = parsePositiveNumber(inputs.do, 'Object Distance');
      if (!dObj.ok) return dObj;

      const invDi = 1 / f.value - 1 / dObj.value;
      if (Math.abs(invDi) < 1e-12) {
        return {
          ok: true,
          outputs: [{ label: 'Image Distance (d_i)', value: '∞ (parallel reflected rays)', highlight: true }],
          steps: [`1/d_i = 1/${f.value} − 1/${dObj.value} = 0`],
          interpretation: 'Object sits at the focal point, producing parallel reflected rays.',
        };
      }
      const dImg = 1 / invDi;
      const mag = -dImg / dObj.value;
      const nature = dImg > 0 ? 'Real (in front of mirror)' : 'Virtual (behind mirror)';
      const orient = mag < 0 ? 'Inverted' : 'Upright';

      return {
        ok: true,
        outputs: [
          { label: 'Image Distance (d_i)', value: formatSci(dImg, 4), unit: 'cm', highlight: true },
          { label: 'Magnification (m)', value: formatSci(mag, 4), unit: '×' },
          { label: 'Radius of Curvature (R)', value: formatSci(2 * f.value, 4), unit: 'cm' },
          { label: 'Image Nature', value: `${nature}, ${orient}`, highlight: true },
        ],
        steps: [
          `1/d_i = 1/${f.value} − 1/${dObj.value} = ${invDi.toFixed(5)} cm⁻¹`,
          `d_i = ${formatSci(dImg, 4)} cm,  m = −(${formatSci(dImg, 4)}) / ${dObj.value} = ${formatSci(mag, 4)}`,
        ],
        interpretation: `The spherical mirror forms a ${orient.toLowerCase()} ${dImg > 0 ? 'real' : 'virtual'} image at d_i = ${formatSci(dImg, 4)} cm.`,
      };
    },
  },
  {
    id: 'phys-projectile',
    name: 'Projectile Motion Calculator',
    subject: 'physics',
    category: 'Motion',
    description: 'Calculates time of flight, maximum height, and horizontal range over flat ground without air drag.',
    formulaTex: String.raw`T = \frac{2 v_0 \sin\theta}{g}, \quad H = \frac{(v_0 \sin\theta)^2}{2g}, \quad R = \frac{v_0^2 \sin 2\theta}{g}`,
    variables: [
      { symbol: 'v₀', meaning: 'Launch speed', unit: 'm/s' },
      { symbol: 'θ', meaning: 'Launch angle above horizontal', unit: 'degrees (0–90)' },
    ],
    assumptions: 'Flat launch/landing elevation, uniform g = 9.80665 m/s², negligible air resistance.',
    fields: [
      { name: 'v0', label: 'Launch Speed (v₀)', type: 'number', unit: 'm/s', defaultValue: '20', min: '0.001', step: 'any' },
      { name: 'angle', label: 'Launch Angle (θ)', type: 'number', unit: 'deg', defaultValue: '45', min: '0', step: 'any' },
    ],
    calculate: (inputs) => {
      const v0 = parsePositiveNumber(inputs.v0, 'Launch Speed');
      if (!v0.ok) return v0;
      const deg = parseNonNegativeNumber(inputs.angle, 'Launch Angle');
      if (!deg.ok) return deg;
      if (deg.value > 90) return { ok: false, error: 'Launch angle θ must be between 0° and 90°.' };

      const rad = (deg.value * Math.PI) / 180;
      const vx = v0.value * Math.cos(rad);
      const vy = v0.value * Math.sin(rad);
      const tFlight = (2 * vy) / STANDARD_GRAVITY;
      const maxH = (vy * vy) / (2 * STANDARD_GRAVITY);
      const range = (v0.value * v0.value * Math.sin(2 * rad)) / STANDARD_GRAVITY;

      return {
        ok: true,
        outputs: [
          { label: 'Horizontal Range (R)', value: formatSci(range, 4), unit: 'm', highlight: true },
          { label: 'Maximum Height (H)', value: formatSci(maxH, 4), unit: 'm', highlight: true },
          { label: 'Time of Flight (T)', value: formatSci(tFlight, 4), unit: 's', highlight: true },
          { label: 'Initial Components (vx, vy)', value: `${formatSci(vx, 4)}, ${formatSci(vy, 4)}`, unit: 'm/s' },
        ],
        steps: [
          `v_x = ${v0.value} cos(${deg.value}°) = ${formatSci(vx, 4)} m/s,  v_y = ${v0.value} sin(${deg.value}°) = ${formatSci(vy, 4)} m/s`,
          `T = 2·v_y / g = ${formatSci(tFlight, 4)} s`,
          `H = v_y² / (2g) = ${formatSci(maxH, 4)} m,  R = v_x · T = ${formatSci(range, 4)} m`,
        ],
        interpretation: `Under vacuum conditions, the projectile reaches ${formatSci(maxH, 4)} m peak height and lands ${formatSci(range, 4)} m downrange after ${formatSci(tFlight, 4)} s.`,
      };
    },
  },
  {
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

      const force = (GRAVITATIONAL_CONSTANT * m1.value * m2.value) / (r.value * r.value);
      return {
        ok: true,
        outputs: [{ label: 'Gravitational Force (F)', value: formatSci(force, 4), unit: 'N', highlight: true }],
        steps: [
          `F = (6.6743×10⁻¹¹ × ${m1.value} × ${m2.value}) / (${r.value})² = ${formatSci(force, 4)} N`,
        ],
        interpretation: `Both bodies attract each other with equal and opposite gravitational force of ${formatSci(force, 4)} N.`,
      };
    },
  },
];
