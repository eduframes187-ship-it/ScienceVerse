import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  formatSci,
  parseFiniteNumber,
  parsePositiveNumber,
} from '../utils.ts';
import { GAS_CONSTANT_SI, parsePositiveIntegerValue, formatSignedDelta } from './chemHelpers.ts';

const FARADAY_SI = 96485.33212; // C·mol^-1 (exact CODATA/SI 2019)

export const chemElectrochemistry: CalculatorDefinition = {
  id: 'chem-electrochemistry',
  name: 'Electrochemistry Calculator',
  subject: 'chemistry',
  category: 'Electrochemistry',
  description:
    'Computes standard cell potential E°cell vs. SHE, standard Gibbs free energy ΔG° = −nFE°cell, logarithmic equilibrium constant ln K / log₁₀ K, and non-standard Nernst potential.',
  formulaTex: String.raw`E^\circ_{\mathrm{cell}} = E^\circ_{\mathrm{cathode}} - E^\circ_{\mathrm{anode}}`,
  getFormulaTex: (inputs) => {
    switch (inputs.mode || 'cell') {
      case 'gibbs':
        return String.raw`\Delta G^\circ = -n F E^\circ_{\mathrm{cell}} \quad (F = 96485.33212\,\mathrm{C\cdot mol^{-1}})`;
      case 'eq':
        return String.raw`\ln K = \frac{n F E^\circ_{\mathrm{cell}}}{R T}, \quad \log_{10} K = \frac{\ln K}{\ln 10}`;
      case 'nernst':
        return String.raw`E = E^\circ - \frac{R T}{n F}\ln Q`;
      case 'cell':
      default:
        return String.raw`E^\circ_{\mathrm{cell}} = E^\circ_{\mathrm{cathode}} - E^\circ_{\mathrm{anode}}`;
    }
  },
  variables: [
    { symbol: 'E°cathode, E°anode', meaning: 'Standard reduction potentials vs. SHE (1 M, 1 bar)', unit: 'V' },
    { symbol: 'E°cell, E', meaning: 'Standard and non-standard cell potentials', unit: 'V' },
    { symbol: 'n', meaning: 'Positive integer moles of electrons transferred per reaction', unit: 'mol e⁻' },
    { symbol: 'F', meaning: 'Faraday constant (96485.33212)', unit: 'C/mol' },
    { symbol: 'ΔG°, T, Q', meaning: 'Standard Gibbs energy, temperature (K), reaction quotient', unit: 'kJ/mol, K, ratio' },
  ],
  assumptions:
    'Standard potentials E° are reduction half-cell potentials measured at 1 M / 1 bar relative to the Standard Hydrogen Electrode (SHE, E° = 0 V). E°cell = E°cathode − E°anode requires reduction potentials at both electrodes (subtraction accounts for anode oxidation). Positive E°cell (ΔG° < 0) indicates thermodynamic spontaneity under standard conditions, not reaction rate (kinetics/activation barriers govern speed). Nernst E treats activities as dilute molar/pressure ratios (Q > 0) at specified T without assuming 298.15 K.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'cell',
      options: [
        { value: 'cell', label: 'Mode A: Standard Cell Potential (E°cell)' },
        { value: 'gibbs', label: 'Mode B: Gibbs Free Energy (ΔG° = −nFE°cell)' },
        { value: 'eq', label: 'Mode C: Equilibrium Constant (ln K & log₁₀ K)' },
        { value: 'nernst', label: 'Mode D: Nernst Equation (Non-Standard E)' },
      ],
    },
    {
      name: 'eCathode',
      label: 'Cathode Std. Reduction Potential (E°cathode)',
      type: 'number',
      unit: 'V (reduction)',
      defaultValue: '0.34',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'cell') === 'cell',
    },
    {
      name: 'eAnode',
      label: 'Anode Std. Reduction Potential (E°anode)',
      type: 'number',
      unit: 'V (reduction)',
      defaultValue: '-0.76',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'cell') === 'cell',
    },
    {
      name: 'eCellInput',
      label: 'Standard Cell Potential (E°cell)',
      getLabel: (inputs) =>
        (inputs.mode || 'cell') === 'nernst'
          ? 'Standard Cell Potential (E°)'
          : 'Standard Cell Potential (E°cell)',
      type: 'number',
      unit: 'V',
      defaultValue: '1.10',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'cell') !== 'cell',
    },
    {
      name: 'electrons',
      label: 'Electrons Transferred (n)',
      type: 'number',
      unit: 'positive integer',
      defaultValue: '2',
      min: '1',
      step: '1',
      visibleWhen: (inputs) => (inputs.mode || 'cell') !== 'cell',
    },
    {
      name: 'tempK',
      label: 'Absolute Temperature (T)',
      type: 'number',
      unit: 'K',
      defaultValue: '298.15',
      min: '0.01',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'cell') === 'eq' || (inputs.mode || 'cell') === 'nernst',
    },
    {
      name: 'reactionQ',
      label: 'Reaction Quotient (Q)',
      type: 'number',
      unit: 'dimensionless (> 0)',
      defaultValue: '1',
      min: '1e-300',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'cell') === 'nernst',
    },
  ],
  presets: [
    {
      label: 'Daniell cell E°cell (Cu²⁺/Cu +0.34 V vs Zn²⁺/Zn −0.76 V)',
      values: { mode: 'cell', eCathode: '0.34', eAnode: '-0.76' },
    },
    {
      label: 'Daniell cell ΔG° (E° = 1.10 V, n = 2)',
      values: { mode: 'gibbs', eCellInput: '1.10', electrons: '2' },
    },
    {
      label: 'Daniell cell K at 298.15 K (E° = 1.10 V, n = 2)',
      values: { mode: 'eq', eCellInput: '1.10', electrons: '2', tempK: '298.15' },
    },
    {
      label: 'Nernst (Q = 0.01, E° = 1.10 V, n = 2, 298.15 K)',
      values: { mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '0.01' },
    },
  ],
  calculate: (inputs) => {
    const mode = inputs.mode || 'cell';

    if (mode === 'cell') {
      const ecRes = parseFiniteNumber(inputs.eCathode, 'Cathode Std. Reduction Potential (E°cathode)');
      if (!ecRes.ok) return ecRes;
      const eaRes = parseFiniteNumber(inputs.eAnode, 'Anode Std. Reduction Potential (E°anode)');
      if (!eaRes.ok) return eaRes;

      const eCell = ecRes.value - eaRes.value;
      const eCheck = checkFiniteOutput(eCell, 'Standard Cell Potential (E°cell)');
      if (!eCheck.ok) return eCheck;

      const favorability =
        Math.abs(eCell) <= 1e-12
          ? 'Standard-state balance (E°cell = 0 V → ΔG° = 0)'
          : eCell > 0
            ? 'Thermodynamically spontaneous under standard conditions (E°cell > 0)'
            : 'Thermodynamically non-spontaneous under standard conditions (E°cell < 0)';

      return {
        ok: true,
        outputs: [
          { label: 'Standard Cell Potential (E°cell)', value: formatSci(eCell, 5), unit: 'V', highlight: true },
          { label: 'Thermodynamic Feasibility', value: favorability, highlight: true },
        ],
        steps: [
          'Sign convention: enter standard REDUCTION potentials vs. SHE for both electrodes (do not negate anode value beforehand).',
          `E°cell = E°cathode − E°anode = (${ecRes.value} V) − (${eaRes.value} V) = ${formatSci(eCell, 5)} V`,
        ],
        interpretation: `${favorability}. Note that E°cell reflects standard thermodynamics relative to SHE, not reaction speed—high activation energy or overpotential can still make a positive-E° cell kinetically slow.`,
      };
    }

    const e0Res = parseFiniteNumber(inputs.eCellInput, 'Standard Cell Potential (E°)');
    if (!e0Res.ok) return e0Res;
    const nRes = parsePositiveIntegerValue(
      inputs.electrons,
      'Electrons Transferred (n)',
      1000,
      'of transferred electrons',
    );
    if (!nRes.ok) return nRes;

    const e0 = e0Res.value;
    const n = nRes.value;

    if (mode === 'gibbs') {
      const dgJ = -n * FARADAY_SI * e0;
      const dgKj = dgJ / 1000;
      const jCheck = checkFiniteOutput(dgJ, 'Standard Gibbs Energy ΔG° (J/mol)');
      if (!jCheck.ok) return jCheck;
      const kjCheck = checkFiniteOutput(dgKj, 'Standard Gibbs Energy ΔG° (kJ/mol)');
      if (!kjCheck.ok) return kjCheck;

      const signMeaning =
        Math.abs(dgJ) <= 1e-9
          ? 'ΔG° = 0 (standard-state balance; K = 1)'
          : dgJ < 0
            ? 'ΔG° < 0 (spontaneous forward reaction at standard state; kinetics govern rate)'
            : 'ΔG° > 0 (non-spontaneous forward reaction at standard state; requires external work)';

      return {
        ok: true,
        outputs: [
          { label: 'Standard Gibbs Energy (ΔG°)', value: formatSci(dgKj, 5), unit: 'kJ/mol', highlight: true },
          { label: 'Standard Gibbs Energy (J/mol)', value: formatSci(dgJ, 6), unit: 'J/mol' },
          { label: 'Thermodynamic Interpretation', value: signMeaning, highlight: true },
        ],
        steps: [
          `Use Faraday constant F = ${FARADAY_SI} C·mol⁻¹ and n = ${n} mol e⁻`,
          `ΔG° = −nFE°cell = −(${n}) × ${FARADAY_SI} × (${e0} V) = ${formatSci(dgJ, 6)} J/mol`,
          `Convert to kJ/mol: ${formatSci(dgJ, 6)} / 1000 = ${formatSci(dgKj, 5)} kJ/mol`,
        ],
        interpretation: `${signMeaning}. Standard ΔG° characterizes reactants and products in their standard states, not instantaneous kinetics.`,
      };
    }

    const tRes = parsePositiveNumber(inputs.tempK, 'Absolute Temperature (T)');
    if (!tRes.ok) return tRes;
    const tempK = tRes.value;
    const rt = GAS_CONSTANT_SI * tempK;
    const rtCheck = checkFiniteOutput(rt, 'RT');
    if (!rtCheck.ok || rt <= 0) {
      return { ok: false, error: 'RT thermal energy is outside positive finite numerical range.' };
    }

    if (mode === 'eq') {
      const nfe = n * FARADAY_SI * e0;
      const lnK = nfe / rt;
      const log10K = lnK / Math.LN10;

      for (const [label, val] of [
        ['nFE°cell', nfe],
        ['ln K', lnK],
        ['log₁₀ K', log10K],
      ] as const) {
        const check = checkFiniteOutput(val, label);
        if (!check.ok) return check;
      }

      const safeFloat64 = lnK >= -700 && lnK <= 700;
      let kDisplay: string;
      let representableNote: string;

      if (safeFloat64) {
        const kVal = Math.exp(lnK);
        const kCheck = checkFiniteOutput(kVal, 'Equilibrium Constant (K)');
        if (!kCheck.ok || kVal <= 0) {
          return { ok: false, error: 'Calculated equilibrium constant K left positive finite range.' };
        }
        kDisplay = kVal >= 1e5 || kVal < 1e-3 ? kVal.toExponential(4) : formatSci(kVal, 5);
        representableNote = 'Safely representable as a finite 64-bit floating-point number.';
      } else {
        const expInt = Math.floor(log10K);
        const mantissa = Math.pow(10, log10K - expInt);
        const sciRepr = `${mantissa.toFixed(4)} × 10^(${expInt})`;
        kDisplay = `Omitted from Float64 (${sciRepr})`;
        representableNote =
          lnK > 700
            ? `Direct exp(ln K) overflows IEEE-754 max (~1.8 × 10³⁰⁸); logarithmic magnitude is ~${sciRepr}.`
            : `Direct exp(ln K) underflows IEEE-754 positive range (~2.2 × 10⁻³⁰⁸); logarithmic magnitude is ~${sciRepr}.`;
      }

      return {
        ok: true,
        outputs: [
          { label: 'Natural Log (ln K)', value: lnK.toFixed(4), highlight: true },
          { label: 'Base-10 Log (log₁₀ K)', value: log10K.toFixed(4), highlight: true },
          { label: 'Equilibrium Constant (K)', value: kDisplay, unit: 'dimensionless' },
          { label: 'Numerical Representability', value: representableNote },
        ],
        steps: [
          `RT = ${GAS_CONSTANT_SI} J·mol⁻¹·K⁻¹ × ${tempK} K = ${formatSci(rt, 6)} J/mol`,
          `ln K = nFE°cell / (RT) = (${n} × ${FARADAY_SI} × ${e0}) / ${formatSci(rt, 6)} = ${lnK.toFixed(5)}`,
          `log₁₀ K = ln K / ln(10) = ${log10K.toFixed(5)}`,
          safeFloat64
            ? `K = exp(${lnK.toFixed(5)}) = ${kDisplay}`
            : `Skipped direct Math.exp(ln K) because |ln K| > 700; expressed via log₁₀ K = ${log10K.toFixed(4)}.`,
        ],
        interpretation: `At ${tempK} K, E°cell = ${e0} V (n = ${n}) gives ln K = ${lnK.toFixed(3)} (log₁₀ K = ${log10K.toFixed(3)}). ${representableNote}`,
      };
    }

    // Mode D: Nernst equation E = E° - (RT/nF) ln Q
    const qRes = parsePositiveNumber(inputs.reactionQ, 'Reaction Quotient (Q)');
    if (!qRes.ok) return qRes;
    const qVal = qRes.value;
    const lnQ = Math.log(qVal);
    const lnCheck = checkFiniteOutput(lnQ, 'ln(Q)');
    if (!lnCheck.ok) return lnCheck;

    const rtOverNf = rt / (n * FARADAY_SI);
    const correction = -rtOverNf * lnQ;
    const eCellNonStd = e0 + correction;

    for (const [label, val] of [
      ['RT / (nF)', rtOverNf],
      ['Nernst Correction', correction],
      ['Cell Potential (E)', eCellNonStd],
    ] as const) {
      const check = checkFiniteOutput(val, label);
      if (!check.ok) return check;
    }

    const qEffect =
      Math.abs(lnQ) <= 1e-12
        ? 'Q = 1 (standard activity ratio): ln Q = 0, so E equals standard potential E°.'
        : qVal < 1
          ? 'Q < 1 (reactants exceed standard ratio relative to products): ln Q < 0 raises E above E°.'
          : 'Q > 1 (products exceed standard ratio relative to reactants): ln Q > 0 lowers E below E° (reaches E = 0 at equilibrium Q = K).';

    return {
      ok: true,
      outputs: [
        { label: 'Non-Standard Cell Potential (E)', value: formatSci(eCellNonStd, 5), unit: 'V', highlight: true },
        { label: 'Nernst Shift (−(RT/nF) ln Q)', value: formatSignedDelta(correction), unit: 'V', highlight: true },
        { label: 'ln(Q)', value: lnQ.toFixed(4) },
        { label: 'RT / (nF) Slope', value: formatSci(rtOverNf, 5), unit: 'V' },
      ],
      steps: [
        `Compute thermal voltage factor RT/(nF) = (${GAS_CONSTANT_SI} × ${tempK}) / (${n} × ${FARADAY_SI}) = ${formatSci(rtOverNf, 5)} V`,
        `Compute ln(Q) = ln(${inputs.reactionQ}) = ${lnQ.toFixed(5)}`,
        `Nernst correction = −(RT/nF) ln(Q) = ${formatSignedDelta(correction)} V`,
        `E = E° + Nernst correction = ${e0} + (${formatSignedDelta(correction)}) = ${formatSci(eCellNonStd, 5)} V`,
      ],
      interpretation: `Under these non-standard conditions (${tempK} K, Q = ${formatSci(qVal, 4)}), cell potential is E = ${formatSci(eCellNonStd, 5)} V compared with standard E° = ${e0} V. ${qEffect}`,
    };
  },
};

export const ELECTROCHEMISTRY_CALCULATORS: CalculatorDefinition[] = [
  chemElectrochemistry,
];
