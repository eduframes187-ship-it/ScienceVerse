import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  formatSci,
  parseFiniteNumber,
  parseNonNegativeNumber,
  parsePositiveNumber,
} from '../utils.ts';
import { GAS_CONSTANT_SI, parsePositiveIntegerValue, formatSignedDelta } from './chemHelpers.ts';

function formatRateConstantUnits(overallOrder: number): string {
  switch (overallOrder) {
    case 0:
      return 'mol/(L·s)';
    case 1:
      return 's⁻¹';
    case 2:
      return 'L/(mol·s)';
    case 3:
      return 'L²/(mol²·s)';
    default:
      return `(mol·L⁻¹)^(${1 - overallOrder})·s⁻¹`;
  }
}

function parseNonNegativeInt(
  raw: string | undefined,
  label: string,
  maxAllowed = 20,
): { ok: true; value: number } | { ok: false; error: string } {
  const res = parseNonNegativeNumber(raw, label);
  if (!res.ok) return res;
  if (!Number.isInteger(res.value)) {
    return {
      ok: false,
      error: `${label} must be a non-negative integer (0, 1, 2, …).`,
    };
  }
  if (res.value > maxAllowed) {
    return {
      ok: false,
      error: `${label} exceeds the supported reaction order range (0–${maxAllowed}).`,
    };
  }
  return res;
}

function parsePositiveIntCoeff(
  raw: string | undefined,
  label: string,
): { ok: true; value: number } | { ok: false; error: string } {
  return parsePositiveIntegerValue(raw, label, 50, 'for a balanced reaction');
}

function describeEquilibriumMagnitude(k: number): string {
  if (k > 100) return 'Products strongly favoured (K ≫ 1)';
  if (k > 2) return 'Products favoured (K > 1)';
  if (k < 0.01) return 'Reactants strongly favoured (K ≪ 1)';
  if (k < 0.5) return 'Reactants favoured (K < 1)';
  return 'Neither side strongly favoured (K ≈ 1; appreciable reactants and products)';
}

function computeMassActionQuotient(inputs: Record<string, string>) {
  const a = parsePositiveIntCoeff(inputs.coeffA, 'Coefficient a');
  if (!a.ok) return a;
  const b = parsePositiveIntCoeff(inputs.coeffB, 'Coefficient b');
  if (!b.ok) return b;
  const c = parsePositiveIntCoeff(inputs.coeffC, 'Coefficient c');
  if (!c.ok) return c;
  const d = parsePositiveIntCoeff(inputs.coeffD, 'Coefficient d');
  if (!d.ok) return d;

  const concA = parsePositiveNumber(inputs.concA, 'Concentration [A]');
  if (!concA.ok) return concA;
  const concB = parsePositiveNumber(inputs.concB, 'Concentration [B]');
  if (!concB.ok) return concB;
  const concC = parsePositiveNumber(inputs.concC, 'Concentration [C]');
  if (!concC.ok) return concC;
  const concD = parsePositiveNumber(inputs.concD, 'Concentration [D]');
  if (!concD.ok) return concD;

  const termA = Math.pow(concA.value, a.value);
  const termB = Math.pow(concB.value, b.value);
  const termC = Math.pow(concC.value, c.value);
  const termD = Math.pow(concD.value, d.value);
  const numerator = termC * termD;
  const denominator = termA * termB;
  const quotient = numerator / denominator;

  for (const [label, val] of [
    ['[A]^a', termA],
    ['[B]^b', termB],
    ['[C]^c', termC],
    ['[D]^d', termD],
    ['Numerator', numerator],
    ['Denominator', denominator],
    ['Mass-action ratio', quotient],
  ] as const) {
    const check = checkFiniteOutput(val, label);
    if (!check.ok) return check;
    if (val <= 0) {
      return {
        ok: false as const,
        error: `${label} underflowed below positive floating-point precision. Reduce exponent or adjust concentration magnitudes.`,
      };
    }
  }

  return {
    ok: true as const,
    a: a.value,
    b: b.value,
    c: c.value,
    d: d.value,
    concA: concA.value,
    concB: concB.value,
    concC: concC.value,
    concD: concD.value,
    numerator,
    denominator,
    quotient,
  };
}

export const chemEquilibrium: CalculatorDefinition = {
  id: 'chem-equilibrium',
  name: 'Chemical Equilibrium Calculator',
  subject: 'chemistry',
  category: 'Physical Chemistry',
  description:
    'Computes equilibrium constant Kc, reaction quotient Qc vs. Kc shift direction, 1:1 ICE-table equilibrium composition, and thermodynamic K from ΔG°.',
  formulaTex: String.raw`K_c = \frac{[\mathrm{C}]_{\mathrm{eq}}^c [\mathrm{D}]_{\mathrm{eq}}^d}{[\mathrm{A}]_{\mathrm{eq}}^a [\mathrm{B}]_{\mathrm{eq}}^b}`,
  getFormulaTex: (inputs) => {
    switch (inputs.mode || 'kc') {
      case 'qc':
        return String.raw`Q_c = \frac{[\mathrm{C}]^c [\mathrm{D}]^d}{[\mathrm{A}]^a [\mathrm{B}]^b}`;
      case 'ice':
        return String.raw`\mathrm{A} \rightleftharpoons \mathrm{B}: \quad K_c = \frac{B_0 + x}{A_0 - x}, \quad x = \frac{K_c A_0 - B_0}{K_c + 1}`;
      case 'gibbs':
        return String.raw`\Delta G^\circ = -RT\ln K \implies K = \exp\!\left(-\frac{\Delta G^\circ}{RT}\right)`;
      case 'kc':
      default:
        return String.raw`K_c = \frac{[\mathrm{C}]_{\mathrm{eq}}^c [\mathrm{D}]_{\mathrm{eq}}^d}{[\mathrm{A}]_{\mathrm{eq}}^a [\mathrm{B}]_{\mathrm{eq}}^b}`;
    }
  },
  variables: [
    { symbol: 'a, b, c, d', meaning: 'Balanced positive integer coefficients (aA + bB ⇌ cC + dD)', unit: 'integer' },
    { symbol: '[X]', meaning: 'Molar concentration referenced to c° = 1 mol/L (aqueous/gaseous)', unit: 'mol/L' },
    { symbol: 'Kc, Qc', meaning: 'Equilibrium constant & instantaneous reaction quotient', unit: 'dimensionless (ref. 1 M)' },
    { symbol: 'A₀, B₀, x', meaning: 'Initial concentrations and 1:1 ICE reaction extent (A ⇌ B)', unit: 'mol/L' },
    { symbol: 'ΔG°, R, T', meaning: 'Standard Gibbs energy change, 8.3145 J·mol⁻¹·K⁻¹, temperature', unit: 'kJ/mol, K' },
  ],
  assumptions:
    'Dynamic equilibrium occurs when forward and reverse reaction rates become equal (K reflects reaction extent at fixed T, never speed). Catalysts lower activation barriers for both directions equally without changing K, whereas changing T alters K. Pure solids and pure liquids have unit activity (1) and are excluded from Kc/Qc; molar Kc approximates thermodynamic activity K. Mode C is a simplified 1:1 A ⇌ B ICE model. Mode D uses standard ΔG° (fixing K), distinct from instantaneous ΔG = ΔG° + RT ln Q.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'kc',
      options: [
        { value: 'kc', label: 'Mode A: Equilibrium Constant (Kc)' },
        { value: 'qc', label: 'Mode B: Reaction Quotient (Qc) & Shift' },
        { value: 'ice', label: 'Mode C: 1:1 ICE Table (A ⇌ B)' },
        { value: 'gibbs', label: 'Mode D: K from Standard ΔG°' },
      ],
    },
    {
      name: 'coeffA',
      label: 'Reactant Coefficient (a)',
      type: 'number',
      unit: 'integer',
      defaultValue: '1',
      min: '1',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'coeffB',
      label: 'Reactant Coefficient (b)',
      type: 'number',
      unit: 'integer',
      defaultValue: '2',
      min: '1',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'coeffC',
      label: 'Product Coefficient (c)',
      type: 'number',
      unit: 'integer',
      defaultValue: '1',
      min: '1',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'coeffD',
      label: 'Product Coefficient (d)',
      type: 'number',
      unit: 'integer',
      defaultValue: '1',
      min: '1',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'concA',
      label: 'Equilibrium [A]eq',
      getLabel: (inputs) => ((inputs.mode || 'kc') === 'qc' ? 'Current Reactant [A]' : 'Equilibrium Reactant [A]eq'),
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.5',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'concB',
      label: 'Equilibrium [B]eq',
      getLabel: (inputs) => ((inputs.mode || 'kc') === 'qc' ? 'Current Reactant [B]' : 'Equilibrium Reactant [B]eq'),
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.5',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'concC',
      label: 'Equilibrium [C]eq',
      getLabel: (inputs) => ((inputs.mode || 'kc') === 'qc' ? 'Current Product [C]' : 'Equilibrium Product [C]eq'),
      type: 'number',
      unit: 'mol/L',
      defaultValue: '1.0',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'concD',
      label: 'Equilibrium [D]eq',
      getLabel: (inputs) => ((inputs.mode || 'kc') === 'qc' ? 'Current Product [D]' : 'Equilibrium Product [D]eq'),
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.5',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'kc' || (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'knownKc',
      label: 'Reference Equilibrium Constant (Kc)',
      type: 'number',
      unit: 'optional',
      placeholder: 'e.g. 4.0',
      defaultValue: '',
      min: '1e-30',
      step: 'any',
      required: false,
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'qc',
    },
    {
      name: 'initA',
      label: 'Initial [A]₀ (1:1 A ⇌ B)',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '1.0',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'ice',
    },
    {
      name: 'initB',
      label: 'Initial [B]₀ (1:1 A ⇌ B)',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'ice',
    },
    {
      name: 'iceKc',
      label: 'Equilibrium Constant (Kc for A ⇌ B)',
      type: 'number',
      unit: 'dimensionless',
      defaultValue: '4',
      min: '1e-30',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'ice',
    },
    {
      name: 'deltaG',
      label: 'Standard Gibbs Free Energy Change (ΔG°)',
      type: 'number',
      unit: 'kJ/mol',
      defaultValue: '-5.708',
      step: 'any',
      getUnit: (inputs) => inputs.deltaGUnit || 'kJ/mol',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'gibbs',
    },
    {
      name: 'deltaGUnit',
      label: 'ΔG° Unit',
      type: 'select',
      defaultValue: 'kJ/mol',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'gibbs',
      options: [
        { value: 'kJ/mol', label: 'Kilojoules per mole (kJ/mol)' },
        { value: 'J/mol', label: 'Joules per mole (J/mol)' },
      ],
    },
    {
      name: 'tempK',
      label: 'Absolute Temperature (T)',
      type: 'number',
      unit: 'K',
      defaultValue: '298.15',
      min: '0.01',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'kc') === 'gibbs',
    },
  ],
  presets: [
    {
      label: 'Illustrative ICE (product-favoured, Kc = 4)',
      values: { mode: 'ice', initA: '1.0', initB: '0', iceKc: '4' },
    },
    {
      label: 'Illustrative ICE (reactant-favoured, Kc = 0.25)',
      values: { mode: 'ice', initA: '1.0', initB: '0', iceKc: '0.25' },
    },
    {
      label: 'Illustrative Qc < Kc (forward shift)',
      values: {
        mode: 'qc',
        coeffA: '1',
        coeffB: '1',
        coeffC: '1',
        coeffD: '1',
        concA: '1.0',
        concB: '1.0',
        concC: '0.5',
        concD: '0.5',
        knownKc: '4',
      },
    },
    {
      label: 'Illustrative ΔG° = −5.708 kJ/mol at 298.15 K (K ≈ 10)',
      values: { mode: 'gibbs', deltaG: '-5.708', deltaGUnit: 'kJ/mol', tempK: '298.15' },
    },
  ],
  calculate: (inputs) => {
    const mode = inputs.mode || 'kc';

    if (mode === 'ice') {
      const a0Res = parseNonNegativeNumber(inputs.initA, 'Initial [A]₀');
      if (!a0Res.ok) return a0Res;
      const b0Res = parseNonNegativeNumber(inputs.initB, 'Initial [B]₀');
      if (!b0Res.ok) return b0Res;
      const kcRes = parsePositiveNumber(inputs.iceKc, 'Equilibrium Constant (Kc)');
      if (!kcRes.ok) return kcRes;

      const a0 = a0Res.value;
      const b0 = b0Res.value;
      const kc = kcRes.value;
      const total = a0 + b0;

      if (total <= 0) {
        return {
          ok: false,
          error: 'At least one initial species must be present (A₀ + B₀ > 0) for equilibrium to establish.',
        };
      }

      let x = 0;
      let aEq = 0;
      let bEq = 0;
      if (kc > 1) {
        const invKc = 1 / kc;
        x = (a0 - b0 * invKc) / (1 + invKc);
        aEq = (total * invKc) / (1 + invKc);
        bEq = total / (1 + invKc);
      } else {
        x = (kc * a0 - b0) / (kc + 1);
        aEq = total / (kc + 1);
        bEq = (kc * total) / (kc + 1);
      }

      for (const [label, val] of [
        ['Reaction extent x', x],
        ['Equilibrium [A]eq', aEq],
        ['Equilibrium [B]eq', bEq],
      ] as const) {
        const finiteCheck = checkFiniteOutput(val, label);
        if (!finiteCheck.ok) return finiteCheck;
      }

      if (aEq <= 0 || bEq <= 0 || a0 - x < -1e-12 * total || b0 + x < -1e-12 * total) {
        return {
          ok: false,
          error: 'Calculated equilibrium concentrations underflowed precision or violated physical non-negative concentration bounds. Adjust Kc or initial concentrations.',
        };
      }

      const direction =
        Math.abs(x) <= 1e-12 * total
          ? 'Already at equilibrium (x = 0)'
          : x > 0
            ? 'Net forward conversion (A → B)'
            : 'Net reverse conversion (B → A)';

      return {
        ok: true,
        outputs: [
          { label: 'Reaction Extent (x)', value: formatSci(x, 4), unit: 'mol/L', highlight: true },
          { label: 'Equilibrium [A]eq', value: formatSci(aEq, 4), unit: 'mol/L', highlight: true },
          { label: 'Equilibrium [B]eq', value: formatSci(bEq, 4), unit: 'mol/L', highlight: true },
          { label: 'Shift Direction', value: direction },
        ],
        table: {
          title: 'ICE Table (Simplified 1:1 Model: A ⇌ B)',
          headers: ['Species', 'Initial (mol/L)', 'Change (mol/L)', 'Equilibrium (mol/L)'],
          rows: [
            ['A', formatSci(a0, 4), formatSignedDelta(-x), formatSci(aEq, 4)],
            ['B', formatSci(b0, 4), formatSignedDelta(x), formatSci(bEq, 4)],
          ],
        },
        steps: [
          `Simplified 1:1 equilibrium model A ⇌ B: Kc = [B]eq / [A]eq = (B₀ + x) / (A₀ − x) = ${formatSci(kc, 4)}`,
          `Solve for reaction extent: x = (Kc·A₀ − B₀) / (Kc + 1) = (${formatSci(kc, 4)}·${a0} − ${b0}) / (${formatSci(kc, 4)} + 1) = ${formatSci(x, 4)} mol/L`,
          `[A]eq = A₀ − x = ${a0} − (${formatSci(x, 4)}) = ${formatSci(aEq, 4)} mol/L`,
          `[B]eq = B₀ + x = ${b0} + (${formatSci(x, 4)}) = ${formatSci(bEq, 4)} mol/L (ratio [B]eq/[A]eq = ${formatSci(bEq / aEq, 4)})`,
        ],
        interpretation: `Starting from [A]₀ = ${a0} mol/L and [B]₀ = ${b0} mol/L (Kc = ${formatSci(kc, 4)}), the 1:1 system reaches [A]eq = ${formatSci(aEq, 4)} mol/L and [B]eq = ${formatSci(bEq, 4)} mol/L. ${describeEquilibriumMagnitude(kc)}.`,
      };
    }

    if (mode === 'gibbs') {
      const dgRes = parseFiniteNumber(inputs.deltaG, 'Standard Gibbs Free Energy Change (ΔG°)');
      if (!dgRes.ok) return dgRes;
      const tRes = parsePositiveNumber(inputs.tempK, 'Absolute Temperature (T)');
      if (!tRes.ok) return tRes;

      const dgUnit = inputs.deltaGUnit || 'kJ/mol';
      const deltaGJ = dgUnit === 'kJ/mol' ? dgRes.value * 1000 : dgRes.value;
      const rt = GAS_CONSTANT_SI * tRes.value;
      const rtCheck = checkFiniteOutput(rt, 'RT');
      if (!rtCheck.ok || rt <= 0) {
        return { ok: false, error: 'RT product is outside positive finite range.' };
      }

      const exponent = -deltaGJ / rt;
      if (!Number.isFinite(exponent) || exponent > 700 || exponent < -700) {
        return {
          ok: false,
          error:
            'Exponent −ΔG°/(RT) exceeds safe IEEE-754 bounds (±700), which would overflow or underflow K to 0 or Infinity.',
        };
      }

      const k = Math.exp(exponent);
      const kCheck = checkFiniteOutput(k, 'Equilibrium Constant (K)');
      if (!kCheck.ok || k <= 0) {
        return { ok: false, error: 'Calculated equilibrium constant K is outside positive finite range.' };
      }

      const favorNote =
        Math.abs(deltaGJ) <= 1e-6
          ? 'ΔG° = 0 → K = 1 (standard reactants and products equally favoured)'
          : deltaGJ < 0
            ? 'ΔG° < 0 → K > 1 (products thermodynamically favoured at standard state)'
            : 'ΔG° > 0 → K < 1 (reactants thermodynamically favoured at standard state)';

      return {
        ok: true,
        outputs: [
          { label: 'Equilibrium Constant (K)', value: formatSci(k, 4), unit: 'dimensionless', highlight: true },
          { label: 'ln(K) = −ΔG° / (RT)', value: exponent.toFixed(4) },
          { label: 'RT Thermal Energy', value: formatSci(rt, 5), unit: 'J/mol' },
          { label: 'Thermodynamic Tendency', value: favorNote, highlight: true },
        ],
        steps: [
          ...(dgUnit === 'kJ/mol' ? [`Convert ΔG° to J/mol: ${dgRes.value} kJ/mol × 1000 = ${formatSci(deltaGJ, 5)} J/mol`] : []),
          `Compute RT = 8.314462618 J·mol⁻¹·K⁻¹ × ${tRes.value} K = ${formatSci(rt, 5)} J/mol`,
          `ln(K) = −ΔG° / (RT) = −(${formatSci(deltaGJ, 5)}) / ${formatSci(rt, 5)} = ${exponent.toFixed(5)}`,
          `K = exp(${exponent.toFixed(5)}) = ${formatSci(k, 4)}`,
        ],
        interpretation: `At ${tRes.value} K, ΔG° = ${dgRes.value} ${dgUnit} yields K = ${formatSci(k, 4)} (${describeEquilibriumMagnitude(k)}). Note that ΔG° is a fixed standard-state quantity determining K, whereas the actual instantaneous driving force is ΔG = ΔG° + RT ln(Q).`,
      };
    }

    // Mode A (Kc) and Mode B (Qc)
    const expr = computeMassActionQuotient(inputs);
    if (!expr.ok) return expr;

    const isQc = mode === 'qc';
    const symbol = isQc ? 'Qc' : 'Kc';

    if (isQc) {
      const knownKcRaw = (inputs.knownKc ?? '').trim();
      let shiftText = 'Unknown (supply Kc to determine direction)';
      let kcStep = 'Kc was not provided: Qc alone describes only the instantaneous ratio and cannot establish reaction direction unless compared with Kc at the same temperature.';
      const extraOutputs: Array<{ label: string; value: string; unit?: string; highlight?: boolean }> = [];

      if (knownKcRaw !== '') {
        const kcRefRes = parsePositiveNumber(knownKcRaw, 'Reference Equilibrium Constant (Kc)');
        if (!kcRefRes.ok) return kcRefRes;
        const kcRef = kcRefRes.value;
        const tol = 1e-9 * Math.max(expr.quotient, kcRef);

        if (Math.abs(expr.quotient - kcRef) <= tol) {
          shiftText = 'At equilibrium (Qc = Kc; no net shift)';
        } else if (expr.quotient < kcRef) {
          shiftText = 'Net forward reaction (Qc < Kc → shifts toward products)';
        } else {
          shiftText = 'Net reverse reaction (Qc > Kc → shifts toward reactants)';
        }

        extraOutputs.push({ label: 'Reference Kc', value: formatSci(kcRef, 4), unit: 'dimensionless' });
        kcStep = `Compare Qc (${formatSci(expr.quotient, 4)}) against Kc (${formatSci(kcRef, 4)}): ${shiftText}.`;
      }

      return {
        ok: true,
        outputs: [
          { label: 'Reaction Quotient (Qc)', value: formatSci(expr.quotient, 4), unit: 'dimensionless', highlight: true },
          { label: 'Numerator ([C]^c · [D]^d)', value: formatSci(expr.numerator, 4) },
          { label: 'Denominator ([A]^a · [B]^b)', value: formatSci(expr.denominator, 4) },
          ...extraOutputs,
          { label: 'Reaction Direction', value: shiftText, highlight: true },
        ],
        steps: [
          `Numerator (current [C]^${expr.c} · [D]^${expr.d}) = (${expr.concC})^${expr.c} × (${expr.concD})^${expr.d} = ${formatSci(expr.numerator, 4)}`,
          `Denominator (current [A]^${expr.a} · [B]^${expr.b}) = (${expr.concA})^${expr.a} × (${expr.concB})^${expr.b} = ${formatSci(expr.denominator, 4)}`,
          `Qc = ${formatSci(expr.numerator, 4)} / ${formatSci(expr.denominator, 4)} = ${formatSci(expr.quotient, 4)}`,
          kcStep,
        ],
        interpretation:
          knownKcRaw !== ''
            ? `With current concentrations giving Qc = ${formatSci(expr.quotient, 4)}, ${shiftText.charAt(0).toLowerCase()}${shiftText.slice(1)}. Remember pure solids and liquids are omitted from the expression.`
            : `Current reaction quotient Qc = ${formatSci(expr.quotient, 4)}. Enter the reference equilibrium constant Kc at the same temperature to determine whether the net reaction proceeds forward or in reverse.`,
      };
    }

    return {
      ok: true,
      outputs: [
        { label: 'Equilibrium Constant (Kc)', value: formatSci(expr.quotient, 4), unit: 'dimensionless', highlight: true },
        { label: 'Numerator ([C]^c · [D]^d)', value: formatSci(expr.numerator, 4) },
        { label: 'Denominator ([A]^a · [B]^b)', value: formatSci(expr.denominator, 4) },
        { label: 'Equilibrium Position', value: describeEquilibriumMagnitude(expr.quotient), highlight: true },
      ],
      steps: [
        `Numerator ([C]^${expr.c} · [D]^${expr.d}) = (${expr.concC})^${expr.c} × (${expr.concD})^${expr.d} = ${formatSci(expr.numerator, 4)}`,
        `Denominator ([A]^${expr.a} · [B]^${expr.b}) = (${expr.concA})^${expr.a} × (${expr.concB})^${expr.b} = ${formatSci(expr.denominator, 4)}`,
        `${symbol} = ${formatSci(expr.numerator, 4)} / ${formatSci(expr.denominator, 4)} = ${formatSci(expr.quotient, 4)} (concentrations referenced to c° = 1 mol/L; pure solids & liquids excluded).`,
      ],
      interpretation: `At this temperature, ${symbol} = ${formatSci(expr.quotient, 4)} (${describeEquilibriumMagnitude(expr.quotient)}). Changing temperature alters Kc, whereas adding a catalyst speeds equilibration without shifting Kc.`,
    };
  },
};

export const chemKinetics: CalculatorDefinition = {
  id: 'chem-kinetics',
  name: 'Chemical Kinetics Calculator',
  subject: 'chemistry',
  category: 'Physical Chemistry',
  description:
    'Computes average reaction rates, empirical rate constants k with order-aware units, 0th/1st/2nd-order integrated decay, half-life, and Arrhenius temperature dependence.',
  formulaTex: String.raw`\text{Rate}_{\mathrm{avg}} = -\frac{\Delta[\mathrm{A}]}{\Delta t}`,
  getFormulaTex: (inputs) => {
    switch (inputs.mode || 'rate') {
      case 'ratelaw':
        return String.raw`\text{Rate} = k[\mathrm{A}]^m[\mathrm{B}]^n \implies k = \frac{\text{Rate}}{[\mathrm{A}]^m[\mathrm{B}]^n}`;
      case 'integrated': {
        const order = inputs.kineticsOrder || '1';
        if (order === '0') return String.raw`[\mathrm{A}]_t = [\mathrm{A}]_0 - kt`;
        if (order === '2') return String.raw`\frac{1}{[\mathrm{A}]_t} = \frac{1}{[\mathrm{A}]_0} + kt`;
        return String.raw`\ln\!\left(\frac{[\mathrm{A}]_t}{[\mathrm{A}]_0}\right) = -kt`;
      }
      case 'halflife': {
        const order = inputs.kineticsOrder || '1';
        if (order === '0') return String.raw`t_{1/2} = \frac{[\mathrm{A}]_0}{2k}`;
        if (order === '2') return String.raw`t_{1/2} = \frac{1}{k[\mathrm{A}]_0}`;
        return String.raw`t_{1/2} = \frac{\ln 2}{k}`;
      }
      case 'arrhenius':
        return (inputs.arrheniusForm || 'single') === 'twoT'
          ? String.raw`\ln\!\left(\frac{k_2}{k_1}\right) = -\frac{E_a}{R}\left(\frac{1}{T_2} - \frac{1}{T_1}\right)`
          : String.raw`k = A\exp\!\left(-\frac{E_a}{RT}\right)`;
      case 'rate':
      default:
        return (inputs.speciesRole || 'reactant') === 'product'
          ? String.raw`\text{Rate}_{\mathrm{avg}} = \frac{\Delta[\mathrm{P}]}{\Delta t}`
          : String.raw`\text{Rate}_{\mathrm{avg}} = -\frac{\Delta[\mathrm{A}]}{\Delta t}`;
    }
  },
  variables: [
    { symbol: 'Δ[A]/Δt, k', meaning: 'Average rate vs. rate constant k (units (mol/L)^(1−r)·s⁻¹)', unit: 'mol/(L·s), order-dep.' },
    { symbol: 'm, n, r', meaning: 'Experimental reaction orders (overall r = m + n)', unit: 'integer ≥ 0' },
    { symbol: '[A]₀, [A]t, t₁/₂', meaning: 'Initial & remaining concentration, half-life', unit: 'mol/L, s' },
    { symbol: 'Ea, A, R, T', meaning: 'Activation energy, pre-exponential factor, 8.3145 J/(mol·K), temp', unit: 'kJ/mol, K' },
  ],
  assumptions:
    'Reaction rate depends on composition and temperature, whereas rate constant k depends on temperature/catalyst (not concentration). Average rate −Δ[A]/Δt differs from instantaneous tangent rate d[A]/dt. Empirical orders m, n (not all reactions have integer orders) come from experiment, not balanced stoichiometry. Integrated rate laws and half-lives assume constant temperature and a single dominating rate law. Simple Arrhenius assumes constant Ea and A across the modeled temperature interval rather than complex multi-step curvature.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'rate',
      options: [
        { value: 'rate', label: 'Mode A: Average Reaction Rate' },
        { value: 'ratelaw', label: 'Mode B: Rate Law & Rate Constant (k)' },
        { value: 'integrated', label: 'Mode C: Integrated Rate Laws' },
        { value: 'halflife', label: 'Mode D: Half-Life (t₁/₂)' },
        { value: 'arrhenius', label: 'Mode E: Arrhenius Equation' },
      ],
    },
    {
      name: 'speciesRole',
      label: 'Tracked Species Convention',
      type: 'select',
      defaultValue: 'reactant',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'rate',
      options: [
        { value: 'reactant', label: 'Reactant Consumption (−Δ[A]/Δt)' },
        { value: 'product', label: 'Product Formation (+Δ[P]/Δt)' },
      ],
    },
    {
      name: 'cInit',
      label: 'Initial Concentration',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.80',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'rate',
    },
    {
      name: 'cFinal',
      label: 'Final Concentration',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.50',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'rate',
    },
    {
      name: 'elapsedTime',
      label: 'Elapsed Time (Δt)',
      type: 'number',
      unit: 's',
      defaultValue: '30',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'rate',
    },
    {
      name: 'measuredRate',
      label: 'Measured Reaction Rate',
      type: 'number',
      unit: 'mol/(L·s)',
      defaultValue: '0.025',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'ratelaw',
    },
    {
      name: 'concA',
      label: 'Reactant Concentration [A]',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.50',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'ratelaw',
    },
    {
      name: 'concB',
      label: 'Reactant Concentration [B]',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '1.0',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'ratelaw',
    },
    {
      name: 'orderM',
      label: 'Experimental Order in [A] (m)',
      type: 'number',
      unit: 'integer ≥ 0',
      defaultValue: '1',
      min: '0',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'ratelaw',
    },
    {
      name: 'orderN',
      label: 'Experimental Order in [B] (n)',
      type: 'number',
      unit: 'integer ≥ 0',
      defaultValue: '0',
      min: '0',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'ratelaw',
    },
    {
      name: 'kineticsOrder',
      label: 'Reaction Order',
      type: 'select',
      defaultValue: '1',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'integrated' || (inputs.mode || 'rate') === 'halflife',
      options: [
        { value: '0', label: 'Zero order (0th)' },
        { value: '1', label: 'First order (1st)' },
        { value: '2', label: 'Second order (2nd)' },
      ],
    },
    {
      name: 'conc0',
      label: 'Initial Concentration ([A]₀)',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '1.0',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'integrated' ||
        ((inputs.mode || 'rate') === 'halflife' && (inputs.kineticsOrder || '1') !== '1'),
    },
    {
      name: 'rateConst',
      label: 'Rate Constant (k)',
      type: 'number',
      unit: 's⁻¹',
      defaultValue: '0.05',
      min: '0',
      step: 'any',
      getUnit: (inputs) => formatRateConstantUnits(Number(inputs.kineticsOrder || '1')),
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'integrated' || (inputs.mode || 'rate') === 'halflife',
    },
    {
      name: 'decayTime',
      label: 'Elapsed Time (t)',
      type: 'number',
      unit: 's',
      defaultValue: '20',
      min: '0',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'integrated',
    },
    {
      name: 'arrheniusForm',
      label: 'Arrhenius Calculation Form',
      type: 'select',
      defaultValue: 'single',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'arrhenius',
      options: [
        { value: 'single', label: 'Single Temperature: k = A exp(−Ea / RT)' },
        { value: 'twoT', label: 'Two Temperatures: k₂ from k₁, T₁, T₂' },
      ],
    },
    {
      name: 'actEnergy',
      label: 'Activation Energy (Ea)',
      type: 'number',
      unit: 'kJ/mol',
      defaultValue: '50',
      min: '0',
      step: 'any',
      getUnit: (inputs) => inputs.eaUnit || 'kJ/mol',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'arrhenius',
    },
    {
      name: 'eaUnit',
      label: 'Activation Energy Unit',
      type: 'select',
      defaultValue: 'kJ/mol',
      visibleWhen: (inputs) => (inputs.mode || 'rate') === 'arrhenius',
      options: [
        { value: 'kJ/mol', label: 'Kilojoules per mole (kJ/mol)' },
        { value: 'J/mol', label: 'Joules per mole (J/mol)' },
      ],
    },
    {
      name: 'freqFactor',
      label: 'Pre-Exponential Factor (A)',
      type: 'number',
      unit: 'k units',
      defaultValue: '1e11',
      min: '1e-300',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'arrhenius' && (inputs.arrheniusForm || 'single') === 'single',
    },
    {
      name: 'tempK',
      label: 'Absolute Temperature (T)',
      type: 'number',
      unit: 'K',
      defaultValue: '298.15',
      min: '0.01',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'arrhenius' && (inputs.arrheniusForm || 'single') === 'single',
    },
    {
      name: 'rateK1',
      label: 'Reference Rate Constant (k₁)',
      type: 'number',
      unit: 'k units',
      defaultValue: '0.01',
      min: '1e-300',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'arrhenius' && (inputs.arrheniusForm || 'single') === 'twoT',
    },
    {
      name: 'temp1K',
      label: 'Reference Temperature (T₁)',
      type: 'number',
      unit: 'K',
      defaultValue: '298.15',
      min: '0.01',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'arrhenius' && (inputs.arrheniusForm || 'single') === 'twoT',
    },
    {
      name: 'temp2K',
      label: 'Target Temperature (T₂)',
      type: 'number',
      unit: 'K',
      defaultValue: '318.15',
      min: '0.01',
      step: 'any',
      visibleWhen: (inputs) =>
        (inputs.mode || 'rate') === 'arrhenius' && (inputs.arrheniusForm || 'single') === 'twoT',
    },
  ],
  presets: [
    {
      label: 'Mode A: Reactant 0.80 → 0.50 M over 30 s',
      values: { mode: 'rate', speciesRole: 'reactant', cInit: '0.80', cFinal: '0.50', elapsedTime: '30' },
    },
    {
      label: 'Mode B: 1st-order Rate Law (Rate 0.025, [A] 0.50 M)',
      values: { mode: 'ratelaw', measuredRate: '0.025', concA: '0.50', concB: '1.0', orderM: '1', orderN: '0' },
    },
    {
      label: 'Mode C: 1st-order decay (k = 0.05 s⁻¹, t = 20 s)',
      values: { mode: 'integrated', kineticsOrder: '1', conc0: '1.0', rateConst: '0.05', decayTime: '20' },
    },
    {
      label: 'Mode D: 1st-order half-life (k = 0.01 s⁻¹)',
      values: { mode: 'halflife', kineticsOrder: '1', rateConst: '0.01' },
    },
    {
      label: 'Mode E: Arrhenius T-jump (Ea = 50 kJ/mol, 298 → 318 K)',
      values: {
        mode: 'arrhenius',
        arrheniusForm: 'twoT',
        actEnergy: '50',
        eaUnit: 'kJ/mol',
        rateK1: '0.01',
        temp1K: '298.15',
        temp2K: '318.15',
      },
    },
  ],
  calculate: (inputs) => {
    const mode = inputs.mode || 'rate';

    if (mode === 'rate') {
      const role = inputs.speciesRole || 'reactant';
      const c0Res = parseNonNegativeNumber(inputs.cInit, 'Initial Concentration');
      if (!c0Res.ok) return c0Res;
      const cfRes = parseNonNegativeNumber(inputs.cFinal, 'Final Concentration');
      if (!cfRes.ok) return cfRes;
      const dtRes = parsePositiveNumber(inputs.elapsedTime, 'Elapsed Time (Δt)');
      if (!dtRes.ok) return dtRes;

      const c0 = c0Res.value;
      const cf = cfRes.value;
      const dt = dtRes.value;
      const deltaC = cf - c0;

      if (role === 'reactant' && cf > c0) {
        return {
          ok: false,
          error:
            'For reactant consumption (−Δ[A]/Δt), final concentration cannot exceed initial concentration. Switch to Product formation if concentration increased.',
        };
      }
      if (role === 'product' && cf < c0) {
        return {
          ok: false,
          error:
            'For product formation (+Δ[P]/Δt), final concentration cannot be below initial concentration. Switch to Reactant consumption if concentration decreased.',
        };
      }

      const avgRate = (role === 'reactant' ? -deltaC : deltaC) / dt;
      const rateCheck = checkFiniteOutput(avgRate, 'Average Reaction Rate');
      if (!rateCheck.ok) return rateCheck;

      return {
        ok: true,
        outputs: [
          { label: 'Average Reaction Rate', value: formatSci(avgRate, 5), unit: 'mol/(L·s)', highlight: true },
          { label: 'Concentration Change (ΔC)', value: formatSignedDelta(deltaC), unit: 'mol/L' },
        ],
        steps: [
          `ΔC = C_final − C_initial = ${cf} − ${c0} = ${formatSignedDelta(deltaC)} mol/L`,
          role === 'reactant'
            ? `Reactant convention Rate = −Δ[A]/Δt = −(${formatSignedDelta(deltaC)}) / ${dt} s = ${formatSci(avgRate, 5)} mol/(L·s)`
            : `Product convention Rate = +Δ[P]/Δt = (${formatSignedDelta(deltaC)}) / ${dt} s = ${formatSci(avgRate, 5)} mol/(L·s)`,
        ],
        interpretation: `The reported positive average rate (${formatSci(avgRate, 4)} mol L⁻¹ s⁻¹) measures average change over Δt = ${dt} s; unlike a constant instantaneous slope d[X]/dt at one moment, rates generally vary as concentrations change.`,
      };
    }

    if (mode === 'ratelaw') {
      const rateRes = parseNonNegativeNumber(inputs.measuredRate, 'Measured Reaction Rate');
      if (!rateRes.ok) return rateRes;
      const aRes = parseNonNegativeNumber(inputs.concA, 'Concentration [A]');
      if (!aRes.ok) return aRes;
      const bRes = parseNonNegativeNumber(inputs.concB, 'Concentration [B]');
      if (!bRes.ok) return bRes;
      const mRes = parseNonNegativeInt(inputs.orderM, 'Order m');
      if (!mRes.ok) return mRes;
      const nRes = parseNonNegativeInt(inputs.orderN, 'Order n');
      if (!nRes.ok) return nRes;

      const m = mRes.value;
      const n = nRes.value;
      const overall = m + n;

      if ((m > 0 && aRes.value === 0) || (n > 0 && bRes.value === 0)) {
        return {
          ok: false,
          error:
            'Concentration denominator [A]^m·[B]^n equals zero because a species with positive order (m > 0 or n > 0) has zero concentration, leaving k = Rate / 0 undefined.',
        };
      }

      const termA = m === 0 ? 1 : Math.pow(aRes.value, m);
      const termB = n === 0 ? 1 : Math.pow(bRes.value, n);
      const denom = termA * termB;
      const dCheck = checkFiniteOutput(denom, 'Concentration Factor [A]^m·[B]^n');
      if (!dCheck.ok || denom <= 0) {
        return {
          ok: false,
          error: 'Concentration denominator [A]^m·[B]^n is zero or outside positive finite floating-point range; k is undefined.',
        };
      }

      const k = rateRes.value / denom;
      const kCheck = checkFiniteOutput(k, 'Rate Constant (k)');
      if (!kCheck.ok) return kCheck;

      const kUnit = formatRateConstantUnits(overall);
      const formulaUnit = `(mol·L⁻¹)^(${1 - overall})·s⁻¹`;

      return {
        ok: true,
        outputs: [
          { label: 'Rate Constant (k)', value: formatSci(k, 5), unit: kUnit, highlight: true },
          { label: 'Overall Reaction Order (r)', value: `${overall}`, unit: 'dimensionless', highlight: true },
          { label: 'Concentration Factor ([A]^m·[B]^n)', value: formatSci(denom, 4) },
        ],
        steps: [
          `Overall order r = m + n = ${m} + ${n} = ${overall} → k units = ${formulaUnit} (simplified: ${kUnit})`,
          `[A]^${m}·[B]^${n} = (${m === 0 ? 1 : `${aRes.value}^${m}`}) × (${n === 0 ? 1 : `${bRes.value}^${n}`}) = ${formatSci(denom, 4)}`,
          `k = Rate / ([A]^m·[B]^n) = ${rateRes.value} / ${formatSci(denom, 4)} = ${formatSci(k, 5)} ${kUnit}`,
        ],
        interpretation: `Empirical rate constant k = ${formatSci(k, 4)} ${kUnit} for overall order ${overall}. Rate laws and orders m, n must be determined experimentally (stoichiometric coefficients do not establish reaction orders, and not all reactions follow integer orders).`,
      };
    }

    if (mode === 'integrated') {
      const order = inputs.kineticsOrder || '1';
      const orderNum = Number(order);
      const kUnit = formatRateConstantUnits(orderNum);
      const a0Res = parsePositiveNumber(inputs.conc0, 'Initial Concentration ([A]₀)');
      if (!a0Res.ok) return a0Res;
      const kRes = parseNonNegativeNumber(inputs.rateConst, 'Rate Constant (k)');
      if (!kRes.ok) return kRes;
      const tRes = parseNonNegativeNumber(inputs.decayTime, 'Elapsed Time (t)');
      if (!tRes.ok) return tRes;

      const a0 = a0Res.value;
      const k = kRes.value;
      const t = tRes.value;
      const kt = k * t;
      const ktCheck = checkFiniteOutput(kt, 'k·t');
      if (!ktCheck.ok) return ktCheck;

      let aT = 0;
      let eqStep = '';
      if (order === '0') {
        const diff = a0 - kt;
        if (Math.abs(diff) <= 1e-12 * a0) {
          aT = 0;
          eqStep = `[A]t = [A]₀ − kt = ${a0} − ${formatSci(kt, 5)} = 0 mol/L (exact zero-order depletion endpoint)`;
        } else if (diff < 0) {
          const tDeplete = a0 / k;
          return {
            ok: false,
            error: `Reactant depleted before t = ${t} s (zero-order depletion time [A]₀/k = ${formatSci(tDeplete, 4)} s). Concentration cannot become negative.`,
          };
        } else {
          aT = diff;
          eqStep = `Zero-order: [A]t = ${a0} − (${k} × ${t}) = ${formatSci(aT, 5)} mol/L`;
        }
      } else if (order === '2') {
        const invA0 = 1 / a0;
        const invAt = invA0 + kt;
        const invCheck = checkFiniteOutput(invAt, '1/[A]t');
        if (!invCheck.ok || invAt <= 0) {
          return { ok: false, error: 'Calculated 1/[A]t leaves positive finite precision.' };
        }
        aT = 1 / invAt;
        const atCheck = checkFiniteOutput(aT, '[A]t');
        if (!atCheck.ok || aT <= 0) {
          return { ok: false, error: 'Calculated [A]t underflowed below positive finite precision.' };
        }
        eqStep = `Second-order: 1/[A]t = 1/${a0} + (${k} × ${t}) = ${formatSci(invAt, 5)} L/mol → [A]t = ${formatSci(aT, 5)} mol/L`;
      } else {
        if (kt > 700) {
          return {
            ok: false,
            error:
              'Dimensionless decay kt exceeds 700, underflowing exp(−kt) below IEEE-754 positive precision (~10⁻³⁰⁴). Reduce k·t.',
          };
        }
        aT = a0 * Math.exp(-kt);
        const atCheck = checkFiniteOutput(aT, '[A]t');
        if (!atCheck.ok || aT <= 0) {
          return { ok: false, error: 'First-order concentration [A]t underflowed positive precision.' };
        }
        eqStep = `First-order: [A]t = ${a0} × exp(−${k} × ${t}) = ${formatSci(aT, 5)} mol/L`;
      }

      const deltaC = aT - a0;
      const pct = (aT / a0) * 100;

      return {
        ok: true,
        outputs: [
          { label: 'Remaining Concentration ([A]t)', value: formatSci(aT, 5), unit: 'mol/L', highlight: true },
          { label: 'Concentration Change (Δ[A])', value: formatSignedDelta(deltaC), unit: 'mol/L', highlight: true },
          { label: 'Percent Remaining', value: `${pct.toFixed(2)}%` },
        ],
        steps: [
          `Order = ${order} (k = ${k} ${kUnit}), elapsed time t = ${t} s → kt = ${formatSci(kt, 5)}`,
          eqStep,
          `Δ[A] = [A]t − [A]₀ = ${formatSignedDelta(deltaC)} mol/L (${pct.toFixed(2)}% remaining)`,
        ],
        interpretation: `After ${t} s under ${order === '0' ? 'zero' : order === '2' ? 'second' : 'first'}-order kinetics, ${formatSci(aT, 4)} mol/L remains (${pct.toFixed(1)}% of initial [A]₀). Assumes constant temperature and single-order behavior throughout.`,
      };
    }

    if (mode === 'halflife') {
      const order = inputs.kineticsOrder || '1';
      const orderNum = Number(order);
      const kUnit = formatRateConstantUnits(orderNum);
      const kRes = parseNonNegativeNumber(inputs.rateConst, 'Rate Constant (k)');
      if (!kRes.ok) return kRes;

      let a0 = 0;
      if (order !== '1') {
        const a0Res = parsePositiveNumber(inputs.conc0, 'Initial Concentration ([A]₀)');
        if (!a0Res.ok) return a0Res;
        a0 = a0Res.value;
      }

      if (kRes.value === 0) {
        return {
          ok: true,
          outputs: [
            { label: 'Half-Life (t₁/₂)', value: '∞ (No reaction; k = 0)', highlight: true },
            { label: 'Order Dependence', value: order === '1' ? 'Independent of [A]₀' : order === '0' ? '∝ [A]₀' : '∝ 1/[A]₀' },
          ],
          steps: [
            `Rate constant k = 0 ${kUnit}: reactant does not decay under this rate law.`,
            'Division by k = 0 corresponds physically to an infinite half-life (t₁/₂ → ∞) rather than a finite time.',
          ],
          interpretation:
            'When k = 0, no forward reaction proceeds so the initial concentration never drops by half (t₁/₂ → ∞).',
        };
      }

      const k = kRes.value;
      let tHalf = 0;
      let formulaStep = '';
      if (order === '0') {
        tHalf = a0 / (2 * k);
        formulaStep = `t₁/₂ = [A]₀ / (2k) = ${a0} / (2 × ${k}) = ${formatSci(tHalf, 5)} s`;
      } else if (order === '2') {
        tHalf = 1 / (k * a0);
        formulaStep = `t₁/₂ = 1 / (k[A]₀) = 1 / (${k} × ${a0}) = ${formatSci(tHalf, 5)} s`;
      } else {
        tHalf = Math.LN2 / k;
        formulaStep = `t₁/₂ = ln(2) / k = 0.69315 / ${k} = ${formatSci(tHalf, 5)} s (independent of [A]₀)`;
      }

      const thCheck = checkFiniteOutput(tHalf, 'Half-Life (t₁/₂)');
      if (!thCheck.ok || tHalf <= 0) {
        return { ok: false, error: 'Calculated half-life is outside positive finite numerical range.' };
      }

      const convenientOutputs: Array<{ label: string; value: string; unit?: string; highlight?: boolean }> = [
        { label: 'Half-Life (t₁/₂)', value: formatSci(tHalf, 5), unit: 's', highlight: true },
      ];
      if (tHalf >= 3600) {
        convenientOutputs.push({ label: 'Equivalent in Hours', value: formatSci(tHalf / 3600, 4), unit: 'h' });
      } else if (tHalf >= 60) {
        convenientOutputs.push({ label: 'Equivalent in Minutes', value: formatSci(tHalf / 60, 4), unit: 'min' });
      }
      convenientOutputs.push({
        label: 'Concentration Dependence',
        value: order === '1' ? 'Constant (independent of [A]₀)' : order === '0' ? 'Shortens as [A]₀ drops (∝ [A]₀)' : 'Lengthens as [A]₀ drops (∝ 1/[A]₀)',
      });

      return {
        ok: true,
        outputs: convenientOutputs,
        steps: [
          formulaStep,
          ...(tHalf >= 60 ? [`Unit conversion: ${formatSci(tHalf, 5)} s = ${formatSci(tHalf / 60, 4)} min (${formatSci(tHalf / 3600, 4)} h)`] : []),
        ],
        interpretation: `At this rate constant, half of [A]₀ decays in ${formatSci(tHalf, 4)} s. ${order === '1' ? 'First-order half-life stays constant over successive half-lives.' : order === '0' ? 'Zero-order half-life decreases proportionally as [A]₀ decreases.' : 'Second-order half-life doubles whenever concentration is halved.'}`,
      };
    }

    // Mode E: Arrhenius Equation (Single-T or Two-T)
    const subForm = inputs.arrheniusForm || 'single';
    const eaRes = parseNonNegativeNumber(inputs.actEnergy, 'Activation Energy (Ea)');
    if (!eaRes.ok) return eaRes;
    const eaUnit = inputs.eaUnit || 'kJ/mol';
    const eaJ = eaUnit === 'kJ/mol' ? eaRes.value * 1000 : eaRes.value;
    const eaCheck = checkFiniteOutput(eaJ, 'Activation Energy (J/mol)');
    if (!eaCheck.ok) return eaCheck;

    if (subForm === 'twoT') {
      const k1Res = parsePositiveNumber(inputs.rateK1, 'Reference Rate Constant (k₁)');
      if (!k1Res.ok) return k1Res;
      const t1Res = parsePositiveNumber(inputs.temp1K, 'Reference Temperature (T₁)');
      if (!t1Res.ok) return t1Res;
      const t2Res = parsePositiveNumber(inputs.temp2K, 'Target Temperature (T₂)');
      if (!t2Res.ok) return t2Res;

      const invDiff = 1 / t2Res.value - 1 / t1Res.value;
      const lnRatio = -(eaJ / GAS_CONSTANT_SI) * invDiff;
      const lnK2 = Math.log(k1Res.value) + lnRatio;

      for (const [label, val] of [
        ['ln(k₂/k₁)', lnRatio],
        ['ln(k₂)', lnK2],
      ] as const) {
        const check = checkFiniteOutput(val, label);
        if (!check.ok) return check;
      }

      if (lnRatio > 700 || lnRatio < -700 || lnK2 > 700 || lnK2 < -700) {
        return {
          ok: false,
          error: `Exponential argument exceeds safe IEEE-754 bounds (±700; ln(k₂/k₁) = ${lnRatio.toFixed(2)}), preventing overflow or underflow to 0/Infinity.`,
        };
      }

      const ratio = Math.exp(lnRatio);
      const k2 = Math.exp(lnK2);
      const k2Check = checkFiniteOutput(k2, 'Rate Constant (k₂)');
      if (!k2Check.ok || k2 <= 0) {
        return { ok: false, error: 'Adjusted rate constant k₂ is outside positive finite precision.' };
      }

      return {
        ok: true,
        outputs: [
          { label: 'Adjusted Rate Constant (k₂)', value: formatSci(k2, 5), highlight: true },
          { label: 'Ratio (k₂ / k₁)', value: formatSci(ratio, 5), unit: '× factor', highlight: true },
          { label: 'ln(k₂ / k₁)', value: lnRatio.toFixed(4) },
        ],
        steps: [
          ...(eaUnit === 'kJ/mol' ? [`Convert Ea = ${eaRes.value} kJ/mol = ${formatSci(eaJ, 5)} J/mol`] : []),
          `1/T₂ − 1/T₁ = 1/${t2Res.value} − 1/${t1Res.value} = ${invDiff.toExponential(5)} K⁻¹`,
          `ln(k₂/k₁) = −(${formatSci(eaJ, 5)} / ${GAS_CONSTANT_SI}) × (${invDiff.toExponential(5)}) = ${lnRatio.toFixed(5)}`,
          `k₂ = k₁ × exp(${lnRatio.toFixed(5)}) = ${k1Res.value} × ${formatSci(ratio, 5)} = ${formatSci(k2, 5)}`,
        ],
        interpretation: `Changing temperature from ${t1Res.value} K to ${t2Res.value} K alters k by ×${formatSci(ratio, 4)} while Ea stays ${eaRes.value} ${eaUnit}. Increasing T raises thermal energy (fewer barrier changes), whereas a catalyst lowers Ea itself.`,
      };
    }

    // Single-T Arrhenius: k = A exp(-Ea / RT)
    const aRes = parsePositiveNumber(inputs.freqFactor, 'Pre-Exponential Factor (A)');
    if (!aRes.ok) return aRes;
    const tRes = parsePositiveNumber(inputs.tempK, 'Absolute Temperature (T)');
    if (!tRes.ok) return tRes;

    const rt = GAS_CONSTANT_SI * tRes.value;
    const exponent = -eaJ / rt;
    const lnK = Math.log(aRes.value) + exponent;

    for (const [label, val] of [
      ['RT', rt],
      ['−Ea/(RT)', exponent],
      ['ln(k)', lnK],
    ] as const) {
      const check = checkFiniteOutput(val, label);
      if (!check.ok) return check;
    }

    if (lnK > 700 || lnK < -700 || exponent < -740) {
      return {
        ok: false,
        error: `Arrhenius exponent leaves safe IEEE-754 bounds (−Ea/RT = ${exponent.toFixed(2)}, ln k = ${lnK.toFixed(2)}), preventing overflow or underflow to 0/Infinity.`,
      };
    }

    const kVal = Math.exp(lnK);
    const expFactor = Math.exp(exponent);
    const kCheck = checkFiniteOutput(kVal, 'Rate Constant (k)');
    if (!kCheck.ok || kVal <= 0) {
      return { ok: false, error: 'Calculated Arrhenius rate constant is outside positive finite range.' };
    }

    return {
      ok: true,
      outputs: [
        { label: 'Rate Constant (k)', value: formatSci(kVal, 5), unit: 'same units as A', highlight: true },
        { label: 'Arrhenius Exponent (−Ea / RT)', value: exponent.toFixed(4) },
        { label: 'Boltzmann Fraction exp(−Ea / RT)', value: formatSci(expFactor, 4) },
      ],
      steps: [
        ...(eaUnit === 'kJ/mol' ? [`Convert Ea = ${eaRes.value} kJ/mol = ${formatSci(eaJ, 5)} J/mol`] : []),
        `RT = ${GAS_CONSTANT_SI} J·mol⁻¹·K⁻¹ × ${tRes.value} K = ${formatSci(rt, 5)} J/mol`,
        `Exponent = −Ea / RT = −${formatSci(eaJ, 5)} / ${formatSci(rt, 5)} = ${exponent.toFixed(5)}`,
        `k = A exp(${exponent.toFixed(5)}) = ${formatSci(aRes.value, 4)} × ${formatSci(expFactor, 4)} = ${formatSci(kVal, 5)}`,
      ],
      interpretation: `At ${tRes.value} K, fraction exp(−Ea/RT) = ${formatSci(expFactor, 4)} of collisions clear the ${eaRes.value} ${eaUnit} barrier. Assumes A and Ea are roughly temperature-independent (simple empirical Arrhenius).`,
    };
  },
};

export const EQUILIBRIUM_AND_KINETICS_CALCULATORS: CalculatorDefinition[] = [
  chemEquilibrium,
  chemKinetics,
];
