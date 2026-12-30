import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertPressureToKpa,
  convertTempToKelvin,
  formatSci,
  parseFiniteNumber,
  parsePositiveNumber,
} from '../utils.ts';
import { GAS_CONSTANT_SI } from './chemHelpers.ts';

export const chemGasLaws: CalculatorDefinition = {
  id: 'chem-gas-laws',
  name: 'Ideal Gas Law Calculator',
  subject: 'chemistry',
  category: 'Physical Chemistry',
  description: 'Solves pressure (kPa), volume (L), moles (mol), or temperature (K) using PV = nRT.',
  formulaTex: String.raw`PV = nRT \quad (R = 8.3145\,\mathrm{J\cdot mol^{-1}\cdot K^{-1}})`,
  variables: [
    { symbol: 'P', meaning: 'Absolute pressure', unit: 'kPa (1 kPa·L = 1 J)' },
    { symbol: 'V', meaning: 'Gas volume', unit: 'L' },
    { symbol: 'n', meaning: 'Amount of gas', unit: 'mol' },
    { symbol: 'T', meaning: 'Absolute temperature', unit: 'K' },
  ],
  assumptions: 'Ideal gas behavior (point particles, elastic collisions, negligible intermolecular forces).',
  fields: [
    {
      name: 'solveFor',
      label: 'Solve For',
      type: 'select',
      defaultValue: 'V',
      options: [
        { value: 'V', label: 'Volume V (L)' },
        { value: 'P', label: 'Pressure P (kPa)' },
        { value: 'n', label: 'Moles n (mol)' },
        { value: 'T', label: 'Temperature T (K)' },
      ],
    },
    { name: 'p', label: 'Pressure (P)', type: 'number', unit: 'kPa', defaultValue: '101.325', min: '0.001', step: 'any', getUnit: (inputs) => inputs.pUnit || 'kPa', visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'P' },
    {
      name: 'pUnit',
      label: 'Pressure Unit',
      type: 'select',
      defaultValue: 'kPa',
      visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'P',
      options: [
        { value: 'kPa', label: 'Kilopascals (kPa)' },
        { value: 'atm', label: 'Atmospheres (atm)' },
        { value: 'bar', label: 'Bar' },
        { value: 'Pa', label: 'Pascals (Pa)' },
      ],
    },
    { name: 'v', label: 'Volume (V)', type: 'number', unit: 'L', defaultValue: '22.414', min: '0.001', step: 'any', visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'V' },
    { name: 'n', label: 'Moles (n)', type: 'number', unit: 'mol', defaultValue: '1', min: '0.0001', step: 'any', visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'n' },
    { name: 't', label: 'Temperature (T)', type: 'number', unit: 'K', defaultValue: '273.15', step: 'any', getUnit: (inputs) => (inputs.tUnit === 'C' ? '°C' : 'K'), visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'T' },
    {
      name: 'tUnit',
      label: 'Temperature Unit',
      type: 'select',
      defaultValue: 'K',
      visibleWhen: (inputs) => (inputs.solveFor || 'V') !== 'T',
      options: [
        { value: 'K', label: 'Kelvin (K)' },
        { value: 'C', label: 'Celsius (°C)' },
      ],
    },
  ],
  presets: [
    { label: 'STP Molar Volume (1 atm, 0 °C)', values: { solveFor: 'V', p: '1', pUnit: 'atm', n: '1', t: '0', tUnit: 'C' } },
    { label: '25 °C gas cylinder (2 mol in 10 L)', values: { solveFor: 'P', v: '10', n: '2', t: '25', tUnit: 'C' } },
  ],
  calculate: (inputs) => {
    const target = inputs.solveFor || 'V';
    const pUnit = inputs.pUnit || 'kPa';
    const tUnit = inputs.tUnit || 'K';

    let pKpa = 0;
    if (target !== 'P') {
      const pRes = parsePositiveNumber(inputs.p, 'Pressure P');
      if (!pRes.ok) return pRes;
      pKpa = convertPressureToKpa(pRes.value, pUnit);
      const pkCheck = checkFiniteOutput(pKpa, 'Pressure (kPa)');
      if (!pkCheck.ok) return pkCheck;
    }

    const vRes = target === 'V' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.v, 'Volume V');
    if (!vRes.ok) return vRes;
    const nRes = target === 'n' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.n, 'Moles n');
    if (!nRes.ok) return nRes;

    let tKelvin = 0;
    if (target !== 'T') {
      const tRes = parseFiniteNumber(inputs.t, 'Temperature T');
      if (!tRes.ok) return tRes;
      tKelvin = convertTempToKelvin(tRes.value, tUnit);
      if (tKelvin <= 0) {
        return { ok: false, error: 'Absolute temperature must exceed 0 K (−273.15 °C).' };
      }
    }

    const convSteps: string[] = [];
    if (target !== 'P' && pUnit !== 'kPa') {
      convSteps.push(`Convert pressure: ${inputs.p} ${pUnit} = ${formatSci(pKpa, 5)} kPa`);
    }
    if (target !== 'T' && tUnit === 'C') {
      convSteps.push(`Convert temperature: ${inputs.t} °C + 273.15 = ${formatSci(tKelvin, 5)} K`);
    }

    // Note: 1 kPa * 1 L = 1 J, so P(kPa) * V(L) = n * R(J/mol/K) * T(K)
    if (target === 'V') {
      const v = (nRes.value * GAS_CONSTANT_SI * tKelvin) / pKpa;
      const vCheck = checkFiniteOutput(v, 'Volume');
      if (!vCheck.ok) return vCheck;
      return {
        ok: true,
        outputs: [{ label: 'Volume (V)', value: formatSci(v, 5), unit: 'L', highlight: true }],
        steps: [...convSteps, `V = nRT / P = (${nRes.value} × 8.3145 × ${formatSci(tKelvin, 5)}) / ${formatSci(pKpa, 5)} = ${formatSci(v, 5)} L`],
        interpretation: `At ${formatSci(pKpa, 4)} kPa and ${formatSci(tKelvin, 4)} K, ${nRes.value} mol of ideal gas occupies ${formatSci(v, 4)} L.`,
      };
    }
    if (target === 'P') {
      const p = (nRes.value * GAS_CONSTANT_SI * tKelvin) / vRes.value;
      const pCheck = checkFiniteOutput(p, 'Pressure');
      if (!pCheck.ok) return pCheck;
      return {
        ok: true,
        outputs: [
          { label: 'Pressure (P)', value: formatSci(p, 5), unit: 'kPa', highlight: true },
          { label: 'In Atmospheres', value: formatSci(p / 101.325, 4), unit: 'atm' },
        ],
        steps: [...convSteps, `P = nRT / V = (${nRes.value} × 8.3145 × ${formatSci(tKelvin, 5)}) / ${vRes.value} = ${formatSci(p, 5)} kPa`],
        interpretation: `The gas exerts ${formatSci(p, 4)} kPa (${formatSci(p / 101.325, 4)} atm).`,
      };
    }
    if (target === 'n') {
      const n = (pKpa * vRes.value) / (GAS_CONSTANT_SI * tKelvin);
      const nCheck = checkFiniteOutput(n, 'Moles');
      if (!nCheck.ok) return nCheck;
      return {
        ok: true,
        outputs: [{ label: 'Moles (n)', value: formatSci(n, 5), unit: 'mol', highlight: true }],
        steps: [...convSteps, `n = PV / RT = (${formatSci(pKpa, 5)} × ${vRes.value}) / (8.3145 × ${formatSci(tKelvin, 5)}) = ${formatSci(n, 5)} mol`],
        interpretation: `The container holds ${formatSci(n, 4)} moles of ideal gas.`,
      };
    }

    const t = (pKpa * vRes.value) / (nRes.value * GAS_CONSTANT_SI);
    const tCheck = checkFiniteOutput(t, 'Temperature');
    if (!tCheck.ok) return tCheck;
    return {
      ok: true,
      outputs: [
        { label: 'Temperature (T)', value: formatSci(t, 5), unit: 'K', highlight: true },
        { label: 'In Celsius', value: (t - 273.15).toFixed(2), unit: '°C' },
      ],
      steps: [...convSteps, `T = PV / nR = (${formatSci(pKpa, 5)} × ${vRes.value}) / (${nRes.value} × 8.3145) = ${formatSci(t, 5)} K`],
      interpretation: `The required absolute temperature is ${formatSci(t, 4)} K (${(t - 273.15).toFixed(2)} °C).`,
    };
  },
};

export const GAS_LAWS_CALCULATORS: CalculatorDefinition[] = [
  chemGasLaws,
];
