import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertConcToMolar,
  formatSci,
  parseFiniteNumber,
  parsePositiveNumber,
} from '../utils.ts';

const WATER_KW_25C = 1.0e-14;
const TWO_SQRT_KW_25C = 2e-7; // 2 * sqrt(Kw) at 25 °C

function formatConcDisplayUnit(unit: string | undefined): string {
  if (!unit) return 'mol/L';
  return unit === 'uM' ? 'µM' : unit;
}

export const chemPh: CalculatorDefinition = {
  id: 'chem-ph',
  name: 'pH & pOH Calculator',
  subject: 'chemistry',
  category: 'Acids and Bases',
  description:
    'Computes equilibrium pH, pOH, [H⁺], and [OH⁻] at 25 °C from analytical strong monoprotic acid or strong monoprotic base concentration, including water auto-ionization for dilute solutions.',
  formulaTex: String.raw`[\mathrm{H}^+]_{\text{eq}} = \frac{C_a + \sqrt{C_a^2 + 4K_w}}{2}, \quad \mathrm{pH} = -\log_{10}[\mathrm{H}^+]_{\text{eq}}, \quad \mathrm{pH} + \mathrm{pOH} = 14`,
  variables: [
    { symbol: 'Cₐ / C_b', meaning: 'Analytical added strong monoprotic acid or base concentration', unit: 'mol/L' },
    { symbol: 'K_w', meaning: 'Water auto-ionization constant at 25 °C (1.0 × 10⁻¹⁴)', unit: 'mol²/L²' },
  ],
  assumptions:
    'Treats input as analytical molar concentration of a completely dissociated strong monoprotic acid (H⁺) or base (OH⁻) in pure water at 25 °C (Kw = 1.0 × 10⁻¹⁴, activity coefficients ≈ 1). Weak-acid/weak-base Ka/Kb equilibria and high ionic strength activity effects are not modeled.',
  fields: [
    {
      name: 'species',
      label: 'Added Strong Species Concentration',
      type: 'select',
      defaultValue: 'H',
      options: [
        { value: 'H', label: 'Strong monoprotic acid / [H⁺] added (Cₐ)' },
        { value: 'OH', label: 'Strong monoprotic base / [OH⁻] added (C_b)' },
      ],
    },
    {
      name: 'concentration',
      label: 'Analytical Molar Concentration',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.001',
      min: '1e-14',
      step: 'any',
      getUnit: (inputs) => formatConcDisplayUnit(inputs.concUnit),
    },
    {
      name: 'concUnit',
      label: 'Concentration Unit',
      type: 'select',
      defaultValue: 'mol/L',
      options: [
        { value: 'mol/L', label: 'Molar (mol/L or M)' },
        { value: 'mM', label: 'Millimolar (mM)' },
        { value: 'uM', label: 'Micromolar (µM)' },
      ],
    },
  ],
  presets: [
    { label: '0.001 M H⁺ (pH 3)', values: { species: 'H', concentration: '0.001', concUnit: 'mol/L' } },
    { label: '0.01 M OH⁻ (pH 12)', values: { species: 'OH', concentration: '0.01', concUnit: 'mol/L' } },
    { label: '10 mM Strong Acid (pH 2)', values: { species: 'H', concentration: '10', concUnit: 'mM' } },
  ],
  calculate: (inputs) => {
    const cRes = parsePositiveNumber(inputs.concentration, 'Concentration');
    if (!cRes.ok) return cRes;

    const isH = (inputs.species || 'H') === 'H';
    const concUnit = inputs.concUnit || 'mol/L';
    const concDisplayUnit = formatConcDisplayUnit(concUnit);
    const cAdded = convertConcToMolar(cRes.value, concUnit);
    // Include water auto-ionization via exact charge-balance quadratic [X] = (c + sqrt(c^2 + 4Kw)) / 2
    const eqPrimary = 0.5 * (cAdded + Math.hypot(cAdded, TWO_SQRT_KW_25C));
    const pPrimary = -Math.log10(eqPrimary);
    const pH = isH ? pPrimary : 14 - pPrimary;
    const pOH = 14 - pH;
    const hConc = isH ? eqPrimary : WATER_KW_25C / eqPrimary;
    const ohConc = isH ? WATER_KW_25C / eqPrimary : eqPrimary;

    for (const [label, val] of [
      ['pH', pH],
      ['pOH', pOH],
      ['[H⁺]', hConc],
      ['[OH⁻]', ohConc],
    ] as const) {
      const finiteCheck = checkFiniteOutput(val, label);
      if (!finiteCheck.ok) return finiteCheck;
    }

    const nature =
      pH < 6.9995 ? 'Acidic' : pH > 7.0005 ? 'Basic (Alkaline)' : 'Neutral (effectively pure water)';

    const steps: string[] = [];
    if (concUnit !== 'mol/L') {
      steps.push(`Convert concentration to mol/L: ${cRes.value} ${concDisplayUnit} = ${formatSci(cAdded, 4)} mol/L`);
    }
    if (cAdded < 1e-5) {
      steps.push(
        isH
          ? `Account for water auto-ionization (Kw = 1.0 × 10⁻¹⁴): [H⁺] = ½(${cAdded} + √(${cAdded}² + 4·Kw)) = ${hConc.toExponential(4)} mol/L`
          : `Account for water auto-ionization (Kw = 1.0 × 10⁻¹⁴): [OH⁻] = ½(${cAdded} + √(${cAdded}² + 4·Kw)) = ${ohConc.toExponential(4)} mol/L`,
      );
    }
    steps.push(
      isH
        ? `pH = −log₁₀(${cAdded < 1e-5 ? hConc.toExponential(4) : formatSci(cAdded, 4)}) = ${pH.toFixed(3)}`
        : `pOH = −log₁₀(${cAdded < 1e-5 ? ohConc.toExponential(4) : formatSci(cAdded, 4)}) = ${pOH.toFixed(3)}`,
      `pH + pOH = 14.000 → pH = ${pH.toFixed(3)}, pOH = ${pOH.toFixed(3)}`,
    );

    return {
      ok: true,
      outputs: [
        { label: 'pH', value: pH.toFixed(3), highlight: true },
        { label: 'pOH', value: pOH.toFixed(3) },
        { label: '[H⁺]', value: hConc.toExponential(3), unit: 'mol/L' },
        { label: '[OH⁻]', value: ohConc.toExponential(3), unit: 'mol/L' },
        { label: 'Solution Nature', value: nature, highlight: true },
      ],
      steps,
      interpretation: `At 25 °C, a pH of ${pH.toFixed(3)} indicates ${nature.startsWith('Acidic') ? 'an' : 'a'} ${nature.toLowerCase()} aqueous solution.`,
    };
  },
};

export const chemBufferPh: CalculatorDefinition = {
  id: 'chem-buffer-ph',
  name: 'Buffer pH Calculator',
  subject: 'chemistry',
  category: 'Acids and Bases',
  description:
    'Estimates dilute aqueous buffer pH, pKa from Ka, or required conjugate acid/base ratio using the Henderson–Hasselbalch approximation.',
  formulaTex: String.raw`\mathrm{pH} = \mathrm{p}K_a + \log_{10}\!\left(\frac{[\mathrm{A}^-]}{[\mathrm{HA}]}\right)`,
  getFormulaTex: (inputs) => {
    switch (inputs.mode || 'pka') {
      case 'ka':
        return String.raw`\mathrm{p}K_a = -\log_{10}(K_a), \quad \mathrm{pH} = \mathrm{p}K_a + \log_{10}\!\left(\frac{[\mathrm{A}^-]}{[\mathrm{HA}]}\right)`;
      case 'base':
        return String.raw`[\mathrm{A}^-] = [\mathrm{HA}] \cdot 10^{\mathrm{pH} - \mathrm{p}K_a}`;
      case 'acid':
        return String.raw`[\mathrm{HA}] = \frac{[\mathrm{A}^-]}{10^{\mathrm{pH} - \mathrm{p}K_a}}`;
      case 'pka':
      default:
        return String.raw`\mathrm{pH} = \mathrm{p}K_a + \log_{10}\!\left(\frac{[\mathrm{A}^-]}{[\mathrm{HA}]}\right)`;
    }
  },
  variables: [
    { symbol: 'pKₐ', meaning: '−log₁₀(Kₐ) of weak acid HA at fixed T', unit: 'dimensionless' },
    { symbol: 'Kₐ', meaning: 'Acid dissociation constant (Mode B)', unit: 'mol/L' },
    { symbol: '[A⁻]', meaning: 'Conjugate base molarity (same unit as [HA])', unit: 'mol/L, mM, or µM' },
    { symbol: '[HA]', meaning: 'Weak acid molarity in the same solution', unit: 'mol/L, mM, or µM' },
  ],
  assumptions:
    'Henderson–Hasselbalch is an equilibrium approximation assuming a weak acid HA and conjugate base A⁻ present together in the same sufficiently dilute aqueous solution at fixed temperature, with equilibrium established, activity coefficients neglected (concentrations used rather than thermodynamic activities), and water auto-ionization or secondary equilibria excluded.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'pka',
      options: [
        { value: 'pka', label: 'Mode A: Buffer pH from pKₐ' },
        { value: 'ka', label: 'Mode B: Buffer pH from Kₐ' },
        { value: 'base', label: 'Mode C: Required Conjugate Base [A⁻]' },
        { value: 'acid', label: 'Mode D: Required Weak Acid [HA]' },
      ],
    },
    {
      name: 'pka',
      label: 'Weak Acid pKₐ',
      type: 'number',
      unit: 'dimensionless',
      defaultValue: '4.76',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'pka') !== 'ka',
    },
    {
      name: 'ka',
      label: 'Acid Dissociation Constant (Kₐ)',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '1.75e-5',
      min: '1e-30',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'pka') === 'ka',
    },
    {
      name: 'targetPh',
      label: 'Target Buffer pH',
      type: 'number',
      unit: 'pH scale',
      defaultValue: '4.76',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'pka') === 'base' || (inputs.mode || 'pka') === 'acid',
    },
    {
      name: 'concUnit',
      label: 'Shared Concentration Unit',
      type: 'select',
      defaultValue: 'mol/L',
      options: [
        { value: 'mol/L', label: 'Molar (mol/L or M)' },
        { value: 'mM', label: 'Millimolar (mM)' },
        { value: 'uM', label: 'Micromolar (µM)' },
      ],
    },
    {
      name: 'baseConc',
      label: 'Conjugate Base Concentration ([A⁻])',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.10',
      min: '1e-12',
      step: 'any',
      getUnit: (inputs) => formatConcDisplayUnit(inputs.concUnit),
      visibleWhen: (inputs) => (inputs.mode || 'pka') !== 'base',
    },
    {
      name: 'acidConc',
      label: 'Weak Acid Concentration ([HA])',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.10',
      min: '1e-12',
      step: 'any',
      getUnit: (inputs) => formatConcDisplayUnit(inputs.concUnit),
      visibleWhen: (inputs) => (inputs.mode || 'pka') !== 'acid',
    },
  ],
  presets: [
    {
      label: 'Acetic acid / acetate (pKa ≈ 4.76, equal conc.)',
      values: { mode: 'pka', pka: '4.76', concUnit: 'mol/L', baseConc: '0.10', acidConc: '0.10' },
    },
    {
      label: 'Acidic acetate buffer (ratio 0.1, pH ≈ 3.76)',
      values: { mode: 'pka', pka: '4.76', concUnit: 'mol/L', baseConc: '0.01', acidConc: '0.10' },
    },
    {
      label: 'Basic acetate buffer (ratio 10, pH ≈ 5.76)',
      values: { mode: 'pka', pka: '4.76', concUnit: 'mol/L', baseConc: '0.10', acidConc: '0.01' },
    },
    {
      label: 'Phosphate buffer (illustrative pKa₂ ≈ 7.21)',
      values: { mode: 'pka', pka: '7.21', concUnit: 'mol/L', baseConc: '0.10', acidConc: '0.10' },
    },
  ],
  calculate: (inputs) => {
    const mode = inputs.mode || 'pka';
    const concUnit = formatConcDisplayUnit(inputs.concUnit);

    let resolvedPka = 0;
    const steps: string[] = [];

    if (mode === 'ka') {
      const kaRes = parsePositiveNumber(inputs.ka, 'Acid Dissociation Constant (Kₐ)');
      if (!kaRes.ok) return kaRes;
      if (kaRes.value < 1e-50 || kaRes.value > 1e15) {
        return {
          ok: false,
          error: 'Kₐ is outside the supported aqueous equilibrium range (10⁻⁵⁰ to 10¹⁵ mol/L).',
        };
      }
      resolvedPka = -Math.log10(kaRes.value);
      const pkaCheck = checkFiniteOutput(resolvedPka, 'Calculated pKₐ');
      if (!pkaCheck.ok) return pkaCheck;
      steps.push(`Convert Kₐ to pKₐ: pKₐ = −log₁₀(${kaRes.value}) = ${resolvedPka.toFixed(3)}`);
    } else {
      const pkaRes = parseFiniteNumber(inputs.pka, 'Weak Acid pKₐ');
      if (!pkaRes.ok) return pkaRes;
      if (pkaRes.value < -15 || pkaRes.value > 50) {
        return {
          ok: false,
          error: 'Weak acid pKₐ must lie within a realistic finite chemical range (−15 to 50).',
        };
      }
      resolvedPka = pkaRes.value;
    }

    if (mode === 'base' || mode === 'acid') {
      const phRes = parseFiniteNumber(inputs.targetPh, 'Target Buffer pH');
      if (!phRes.ok) return phRes;
      if (phRes.value < -2 || phRes.value > 16) {
        return {
          ok: false,
          error: 'Target buffer pH must be within a physical aqueous range (−2 to 16).',
        };
      }

      const delta = phRes.value - resolvedPka;
      if (Math.abs(delta) > 50) {
        return {
          ok: false,
          error: 'Difference |pH − pKₐ| exceeds ±50; the required concentration ratio would overflow or underflow floating-point precision.',
        };
      }

      const ratio = Math.pow(10, delta);
      const ratioCheck = checkFiniteOutput(ratio, 'Base-to-Acid Ratio');
      if (!ratioCheck.ok || ratio <= 0) {
        return { ok: false, error: 'Required base-to-acid ratio is outside valid positive finite range.' };
      }

      const knownLabel = mode === 'base' ? 'Weak Acid Concentration ([HA])' : 'Conjugate Base Concentration ([A⁻])';
      const knownRes = parsePositiveNumber(mode === 'base' ? inputs.acidConc : inputs.baseConc, knownLabel);
      if (!knownRes.ok) return knownRes;

      const solvedConc = mode === 'base' ? knownRes.value * ratio : knownRes.value / ratio;
      if (!Number.isFinite(solvedConc) || solvedConc <= 0) {
        return {
          ok: false,
          error: 'Solved concentration overflows or underflows finite positive numerical precision. Adjust concentration magnitude or target pH.',
        };
      }

      const baseVal = mode === 'base' ? solvedConc : knownRes.value;
      const acidVal = mode === 'base' ? knownRes.value : solvedConc;
      const totalConc = baseVal + acidVal;
      const totCheck = checkFiniteOutput(totalConc, 'Total Buffer Concentration');
      if (!totCheck.ok) return totCheck;

      const rangeNote =
        Math.abs(delta) <= 1
          ? 'Within the typical practical buffering guideline of pKₐ ± 1.'
          : 'Outside the typical practical buffering guideline (pKₐ ± 1); buffering against added acid or base will be asymmetric.';

      if (mode === 'base') {
        steps.push(
          `Rearrange Henderson–Hasselbalch: [A⁻]/[HA] = 10^(pH − pKₐ) = 10^(${phRes.value} − ${resolvedPka.toFixed(3)}) = ${formatSci(ratio, 4)}`,
          `[A⁻] = [HA] × ${formatSci(ratio, 4)} = ${knownRes.value} ${concUnit} × ${formatSci(ratio, 4)} = ${formatSci(solvedConc, 4)} ${concUnit}`,
          `Total buffer concentration [HA] + [A⁻] = ${formatSci(totalConc, 4)} ${concUnit} (equal concentration units cancel in the ratio).`,
        );
        return {
          ok: true,
          outputs: [
            { label: 'Required Conjugate Base ([A⁻])', value: formatSci(solvedConc, 4), unit: concUnit, highlight: true },
            { label: 'Base-to-Acid Ratio ([A⁻]/[HA])', value: formatSci(ratio, 4), highlight: true },
            { label: 'Total Buffer Conc. ([HA] + [A⁻])', value: formatSci(totalConc, 4), unit: concUnit },
          ],
          steps,
          interpretation: `Preparing a pH ${phRes.value.toFixed(2)} buffer from ${knownRes.value} ${concUnit} [HA] requires ${formatSci(solvedConc, 4)} ${concUnit} [A⁻] (total ${formatSci(totalConc, 4)} ${concUnit}). Buffer capacity depends on total concentration as well as ratio; this target is ${rangeNote.charAt(0).toLowerCase()}${rangeNote.slice(1)}`,
        };
      }

      steps.push(
        `Rearrange Henderson–Hasselbalch: [A⁻]/[HA] = 10^(pH − pKₐ) = 10^(${phRes.value} − ${resolvedPka.toFixed(3)}) = ${formatSci(ratio, 4)}`,
        `[HA] = [A⁻] / ${formatSci(ratio, 4)} = ${knownRes.value} ${concUnit} / ${formatSci(ratio, 4)} = ${formatSci(solvedConc, 4)} ${concUnit}`,
        `Total buffer concentration [HA] + [A⁻] = ${formatSci(totalConc, 4)} ${concUnit} (equal concentration units cancel in the ratio).`,
      );
      return {
        ok: true,
        outputs: [
          { label: 'Required Weak Acid ([HA])', value: formatSci(solvedConc, 4), unit: concUnit, highlight: true },
          { label: 'Base-to-Acid Ratio ([A⁻]/[HA])', value: formatSci(ratio, 4), highlight: true },
          { label: 'Total Buffer Conc. ([HA] + [A⁻])', value: formatSci(totalConc, 4), unit: concUnit },
        ],
        steps,
        interpretation: `Preparing a pH ${phRes.value.toFixed(2)} buffer from ${knownRes.value} ${concUnit} [A⁻] requires ${formatSci(solvedConc, 4)} ${concUnit} [HA] (total ${formatSci(totalConc, 4)} ${concUnit}). Buffer capacity increases with total concentration; ${rangeNote.charAt(0).toLowerCase()}${rangeNote.slice(1)}`,
      };
    }

    // Mode A (from pKa) and Mode B (from Ka)
    const baseRes = parsePositiveNumber(inputs.baseConc, 'Conjugate Base Concentration ([A⁻])');
    if (!baseRes.ok) return baseRes;
    const acidRes = parsePositiveNumber(inputs.acidConc, 'Weak Acid Concentration ([HA])');
    if (!acidRes.ok) return acidRes;

    const ratio = baseRes.value / acidRes.value;
    const ratioCheck = checkFiniteOutput(ratio, 'Base-to-Acid Ratio');
    if (!ratioCheck.ok || ratio <= 0) {
      return { ok: false, error: 'Concentration ratio [A⁻]/[HA] must be finite and positive.' };
    }

    const logRatio = Math.log10(ratio);
    const bufferPh = resolvedPka + logRatio;
    const phCheck = checkFiniteOutput(bufferPh, 'Buffer pH');
    if (!phCheck.ok) return phCheck;

    const totalConc = baseRes.value + acidRes.value;
    const totCheck = checkFiniteOutput(totalConc, 'Total Buffer Concentration');
    if (!totCheck.ok) return totCheck;

    const deltaFromPka = Math.abs(bufferPh - resolvedPka);
    const rangeGuideline =
      deltaFromPka <= 1
        ? 'Inside the practical ~pKₐ ± 1 buffering range'
        : 'Outside the typical ~pKₐ ± 1 buffering guideline';

    steps.push(
      `Compute concentration ratio (shared ${concUnit} units cancel): [A⁻]/[HA] = ${baseRes.value} / ${acidRes.value} = ${formatSci(ratio, 4)}`,
      `Substitute into Henderson–Hasselbalch: pH = ${resolvedPka.toFixed(3)} + log₁₀(${formatSci(ratio, 4)}) = ${resolvedPka.toFixed(3)} + (${logRatio >= 0 ? '+' : ''}${logRatio.toFixed(3)}) = ${bufferPh.toFixed(3)}`,
      `Total buffer concentration [HA] + [A⁻] = ${formatSci(totalConc, 4)} ${concUnit}.`,
    );

    const outputs = [
      ...(mode === 'ka' ? [{ label: 'Calculated pKₐ', value: resolvedPka.toFixed(3) }] : []),
      { label: 'Estimated Buffer pH', value: bufferPh.toFixed(3), highlight: true },
      { label: 'Base-to-Acid Ratio ([A⁻]/[HA])', value: formatSci(ratio, 4), highlight: true },
      { label: 'Total Buffer Conc. ([HA] + [A⁻])', value: formatSci(totalConc, 4), unit: concUnit },
    ];

    return {
      ok: true,
      outputs,
      steps,
      interpretation: `Approximate buffer pH ≈ ${bufferPh.toFixed(2)} (displaying ${bufferPh.toFixed(3)} from concentration ratio ${formatSci(ratio, 4)}). ${rangeGuideline} (a practical rule of thumb rather than a strict law), and overall buffer capacity scales with total concentration (${formatSci(totalConc, 4)} ${concUnit}), not ratio alone.`,
    };
  },
};

export const ACIDS_BASES_BUFFERS_CALCULATORS: CalculatorDefinition[] = [
  chemPh,
  chemBufferPh,
];
