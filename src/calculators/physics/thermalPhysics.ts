import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertMassToKg,
  formatSci,
  parseFiniteNumber,
  parsePositiveNumber,
} from '../utils.ts';

export const physHeatThermal: CalculatorDefinition = {
  id: 'phys-heat-thermal',
  name: 'Heat and Thermal Energy',
  subject: 'physics',
  category: 'Thermodynamics',
  description:
    'Calculates sensible heat transferred during temperature change (Q = mcΔT) or latent heat during isothermal phase transition (Q = mL), converting to SI units before computation.',
  formulaTex: String.raw`Q = m c \Delta T \quad \text{or} \quad Q = m L`,
  variables: [
    { symbol: 'Q', meaning: 'Thermal energy transferred (+ absorbed, − released in sensible mode)', unit: 'J or kJ' },
    { symbol: 'm', meaning: 'Mass of substance', unit: 'kg or g' },
    { symbol: 'c', meaning: 'Specific heat capacity (sensible mode)', unit: 'J kg⁻¹ K⁻¹' },
    { symbol: 'ΔT', meaning: 'Temperature change T_f − Tᵢ (1 °C change ≡ 1 K change)', unit: 'K or °C diff' },
    { symbol: 'L', meaning: 'Specific latent heat (isothermal phase change)', unit: 'J/kg' },
  ],
  assumptions:
    'Constant specific heat capacity or latent heat over the process, pure substance, negligible work, and zero heat loss to surroundings. Sensible heating (Q = mcΔT) models temperature change without phase change; latent heat (Q = mL) models isothermal phase transition at constant temperature.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'sensible',
      options: [
        { value: 'sensible', label: 'Sensible Heat (Q = mcΔT — Temperature change)' },
        { value: 'latent', label: 'Latent Heat (Q = mL — Isothermal phase change)' },
      ],
    },
    {
      name: 'mass',
      label: 'Mass (m)',
      type: 'number',
      unit: 'kg',
      defaultValue: '2',
      min: '0.0001',
      step: 'any',
      getUnit: (inputs) => inputs.massUnit || 'kg',
    },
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
    {
      name: 'specificHeat',
      label: 'Specific Heat Capacity (c)',
      type: 'number',
      unit: 'J/(kg·K)',
      defaultValue: '4186',
      min: '0.0001',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'sensible') === 'sensible',
    },
    {
      name: 'tInitial',
      label: 'Initial Temperature (Tᵢ)',
      type: 'number',
      unit: '°C or K',
      defaultValue: '20',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'sensible') === 'sensible',
    },
    {
      name: 'tFinal',
      label: 'Final Temperature (T_f)',
      type: 'number',
      unit: '°C or K',
      defaultValue: '30',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'sensible') === 'sensible',
    },
    {
      name: 'latentHeat',
      label: 'Specific Latent Heat (L)',
      type: 'number',
      unit: 'J/kg',
      defaultValue: '334000',
      min: '0.0001',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'sensible') === 'latent',
    },
  ],
  presets: [
    {
      label: 'Heating water (illustrative c ≈ 4186)',
      values: { mode: 'sensible', mass: '2', massUnit: 'kg', specificHeat: '4186', tInitial: '20', tFinal: '30' },
    },
    {
      label: 'Heating aluminium (illustrative c ≈ 900)',
      values: { mode: 'sensible', mass: '0.5', massUnit: 'kg', specificHeat: '900', tInitial: '25', tFinal: '85' },
    },
    {
      label: 'Melting ice (illustrative L ≈ 334,000)',
      values: { mode: 'latent', mass: '1', massUnit: 'kg', latentHeat: '334000' },
    },
  ],
  calculate: (inputs) => {
    const mRes = parsePositiveNumber(inputs.mass, 'Mass');
    if (!mRes.ok) return mRes;

    const massUnit = inputs.massUnit || 'kg';
    const massKg = convertMassToKg(mRes.value, massUnit);
    const massSteps = massUnit !== 'kg' ? [`Convert mass to SI: ${mRes.value} g = ${formatSci(massKg, 5)} kg`] : [];
    const mode = inputs.mode || 'sensible';

    if (mode === 'latent') {
      const lRes = parsePositiveNumber(inputs.latentHeat, 'Specific Latent Heat (L)');
      if (!lRes.ok) return lRes;

      const qJ = massKg * lRes.value;
      const qCheck = checkFiniteOutput(qJ, 'Latent Heat Energy (Q)');
      if (!qCheck.ok) return qCheck;
      const qKj = qJ / 1000;

      return {
        ok: true,
        outputs: [
          { label: 'Latent Heat Energy (Q)', value: formatSci(qJ, 5), unit: 'J', highlight: true },
          { label: 'In Kilojoules (Q)', value: formatSci(qKj, 5), unit: 'kJ', highlight: true },
          { label: 'Thermal Regime', value: 'Isothermal phase change (ΔT = 0)' },
        ],
        steps: [
          ...massSteps,
          `Isothermal phase transition occurs at constant temperature (ΔT = 0), so Q = m · L rather than Q = mcΔT.`,
          `Q = ${formatSci(massKg, 5)} kg × ${lRes.value} J/kg = ${formatSci(qJ, 5)} J (${formatSci(qKj, 5)} kJ)`,
        ],
        interpretation: `Idealized phase transition of ${formatSci(massKg, 4)} kg with L = ${lRes.value} J/kg involves ${formatSci(qJ, 5)} J (${formatSci(qKj, 5)} kJ) at constant temperature.`,
      };
    }

    const cRes = parsePositiveNumber(inputs.specificHeat, 'Specific Heat Capacity (c)');
    if (!cRes.ok) return cRes;
    const tiRes = parseFiniteNumber(inputs.tInitial, 'Initial Temperature');
    if (!tiRes.ok) return tiRes;
    const tfRes = parseFiniteNumber(inputs.tFinal, 'Final Temperature');
    if (!tfRes.ok) return tfRes;

    const deltaT = tfRes.value - tiRes.value;
    const dtCheck = checkFiniteOutput(deltaT, 'Temperature Change (ΔT)');
    if (!dtCheck.ok) return dtCheck;

    const qJ = deltaT === 0 ? 0 : massKg * cRes.value * deltaT;
    const qCheck = checkFiniteOutput(qJ, 'Heat Transferred (Q)');
    if (!qCheck.ok) return qCheck;
    const qKj = qJ === 0 ? 0 : qJ / 1000;

    const direction =
      qJ > 0
        ? 'Energy absorbed (+Q)'
        : qJ < 0
          ? 'Energy released (−Q)'
          : 'No net heat transfer (ΔT = 0)';

    return {
      ok: true,
      outputs: [
        { label: 'Heat Transferred (Q)', value: formatSci(qJ, 5), unit: 'J', highlight: true },
        { label: 'In Kilojoules (Q)', value: formatSci(qKj, 5), unit: 'kJ', highlight: true },
        { label: 'Temperature Change (ΔT)', value: `${deltaT > 0 ? '+' : ''}${formatSci(deltaT, 5)}`, unit: 'K (°C diff)' },
        { label: 'Sign Convention', value: direction },
      ],
      steps: [
        ...massSteps,
        `ΔT = T_f − Tᵢ = ${tfRes.value} − ${tiRes.value} = ${formatSci(deltaT, 5)} K (1 °C difference ≡ 1 K difference)`,
        `Q = m · c · ΔT = ${formatSci(massKg, 5)} kg × ${cRes.value} J/(kg·K) × ${formatSci(deltaT, 5)} K = ${formatSci(qJ, 5)} J (${formatSci(qKj, 5)} kJ)`,
      ],
      interpretation:
        qJ > 0
          ? `Positive Q (${formatSci(qJ, 5)} J) indicates thermal energy is absorbed as temperature rises by ${formatSci(deltaT, 4)} K.`
          : qJ < 0
            ? `Negative Q (${formatSci(qJ, 5)} J) indicates thermal energy is released to the surroundings as temperature drops by ${formatSci(Math.abs(deltaT), 4)} K.`
            : `With ΔT = 0 K, zero sensible heat is transferred (0 J).`,
    };
  },
};

export const THERMAL_PHYSICS_CALCULATORS: CalculatorDefinition[] = [
  physHeatThermal,
];
