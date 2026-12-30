import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  formatSci,
  parseNonNegativeNumber,
  parsePositiveNumber,
} from '../utils.ts';

export const physOhmsLaw: CalculatorDefinition = {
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
    { name: 'v', label: 'Voltage (V)', type: 'number', unit: 'V', defaultValue: '12', min: '0', step: 'any', visibleWhen: (inputs) => (inputs.solveFor || 'I') !== 'V' },
    { name: 'i', label: 'Current (I)', type: 'number', unit: 'A', defaultValue: '0.5', min: '0.0001', step: 'any', visibleWhen: (inputs) => (inputs.solveFor || 'I') !== 'I' },
    { name: 'r', label: 'Resistance (R)', type: 'number', unit: 'Ω', defaultValue: '24', min: '0.0001', step: 'any', visibleWhen: (inputs) => (inputs.solveFor || 'I') !== 'R' },
  ],
  presets: [
    { label: '12 V across 24 Ω (0.5 A)', values: { solveFor: 'I', v: '12', r: '24' } },
    { label: '2.5 A through 40 Ω (100 V)', values: { solveFor: 'V', i: '2.5', r: '40' } },
    { label: '9 V at 0.02 A LED (450 Ω)', values: { solveFor: 'R', v: '9', i: '0.02' } },
  ],
  calculate: (inputs) => {
    const target = inputs.solveFor || 'I';
    if (target === 'I') {
      const v = parseNonNegativeNumber(inputs.v, 'Voltage');
      if (!v.ok) return v;
      const r = parsePositiveNumber(inputs.r, 'Resistance');
      if (!r.ok) return r;
      const i = v.value / r.value;
      const iCheck = checkFiniteOutput(i, 'Current');
      if (!iCheck.ok) return iCheck;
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
      const vCheck = checkFiniteOutput(v, 'Voltage');
      if (!vCheck.ok) return vCheck;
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
    const rCheck = checkFiniteOutput(r, 'Resistance');
    if (!rCheck.ok) return rCheck;
    return {
      ok: true,
      outputs: [{ label: 'Resistance (R)', value: formatSci(r, 4), unit: 'Ω', highlight: true }],
      steps: [`R = V / I = ${v.value} V / ${i.value} A = ${formatSci(r, 4)} Ω`],
      interpretation: `The equivalent ohmic resistance is ${formatSci(r, 4)} Ω.`,
    };
  },
};

export const physElectricalPower: CalculatorDefinition = {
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
  assumptions: 'Steady-state DC electrical load with resistive power conversion P = VI.',
  fields: [
    { name: 'voltage', label: 'Voltage (V)', type: 'number', unit: 'V', defaultValue: '12', min: '0', step: 'any' },
    { name: 'current', label: 'Current (I)', type: 'number', unit: 'A', defaultValue: '2', min: '0', step: 'any' },
  ],
  presets: [
    { label: '12 V, 2 A (24 W load)', values: { voltage: '12', current: '2' } },
    { label: '230 V, 4.35 A (1 kW heater)', values: { voltage: '230', current: '4.35' } },
  ],
  calculate: (inputs) => {
    const v = parseNonNegativeNumber(inputs.voltage, 'Voltage');
    if (!v.ok) return v;
    const i = parseNonNegativeNumber(inputs.current, 'Current');
    if (!i.ok) return i;
    const p = v.value * i.value;
    const eMin = p * 60;
    const pCheck = checkFiniteOutput(p, 'Electrical Power');
    if (!pCheck.ok) return pCheck;
    const eCheck = checkFiniteOutput(eMin, 'Energy per Minute');
    if (!eCheck.ok) return eCheck;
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
};

export const physResistance: CalculatorDefinition = {
  id: 'phys-resistance',
  name: 'Series & Parallel Resistance',
  subject: 'physics',
  category: 'Electricity',
  description: 'Computes both series and parallel equivalent resistances for any list of positive resistor values.',
  formulaTex: String.raw`R_{\text{series}} = \sum R_i, \quad \frac{1}{R_{\text{parallel}}} = \sum \frac{1}{R_i}`,
  variables: [
    { symbol: 'Rᵢ', meaning: 'Individual resistor values', unit: 'Ω' },
  ],
  assumptions: 'Ideal lumped ohmic resistors connected across ideal zero-resistance conductors.',
  fields: [
    { name: 'resistors', label: 'Resistor Values (comma-separated, Ω)', type: 'text', placeholder: 'e.g. 6, 6, 12', defaultValue: '6, 6' },
  ],
  presets: [
    { label: 'Equal pair (6 Ω, 6 Ω)', values: { resistors: '6, 6' } },
    { label: 'Three branches (10 Ω, 20 Ω, 30 Ω)', values: { resistors: '10, 20, 30' } },
  ],
  calculate: (inputs) => {
    const rawTokens = (inputs.resistors || '').split(',').map((s) => s.trim());
    if (rawTokens.length === 0 || rawTokens.every((t) => t === '')) {
      return { ok: false, error: 'Enter comma-separated positive resistance values in ohms (e.g., 6, 6).' };
    }

    const vals: number[] = [];
    for (const token of rawTokens) {
      if (token === '') {
        return {
          ok: false,
          error: 'Empty entry found in resistor list. Remove extra commas (e.g., 6, 6, 12).',
        };
      }
      const parsed = parsePositiveNumber(token, `Resistor value "${token}"`);
      if (!parsed.ok) return parsed;
      vals.push(parsed.value);
    }

    const rSeries = vals.reduce((a, b) => a + b, 0);
    const invSum = vals.reduce((a, b) => a + 1 / b, 0);
    const rParallel = 1 / invSum;
    const seriesCheck = checkFiniteOutput(rSeries, 'Series Equivalent Resistance');
    if (!seriesCheck.ok) return seriesCheck;
    const parallelCheck = checkFiniteOutput(rParallel, 'Parallel Equivalent Resistance');
    if (!parallelCheck.ok) return parallelCheck;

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
};

export const ELECTRICITY_CALCULATORS: CalculatorDefinition[] = [
  physOhmsLaw,
  physElectricalPower,
  physResistance,
];
