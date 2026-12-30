import { ELEMENT_BY_SYMBOL } from '../../data/periodicTable.ts';
import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertMassToGrams,
  convertMassToKg,
  convertVolumeToLiters,
  formatSci,
  parsePositiveNumber,
} from '../utils.ts';
import { parseChemicalFormula } from './formulaParser.ts';

const AVOGADRO = 6.02214076e23; // mol^-1 (exact SI 2019)

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const chemMole: CalculatorDefinition = {
  id: 'chem-mole',
  name: 'Mole & Particle Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Converts sample mass and molar mass into moles and number of elementary entities using Avogadro’s constant.',
  formulaTex: String.raw`n = \frac{m}{M}, \quad N = n \cdot N_A`,
  variables: [
    { symbol: 'm', meaning: 'Sample mass', unit: 'g, mg, or kg' },
    { symbol: 'M', meaning: 'Molar mass', unit: 'g/mol' },
    { symbol: 'N_A', meaning: 'Avogadro constant (6.022 × 10²³)', unit: 'mol⁻¹' },
  ],
  assumptions: 'Chemically pure single-component sample using IUPAC 2019 exact Avogadro constant.',
  fields: [
    {
      name: 'mass',
      label: 'Sample Mass (m)',
      type: 'number',
      unit: 'g',
      defaultValue: '18.015',
      min: '0.0001',
      step: 'any',
      getUnit: (inputs) => inputs.massUnit || 'g',
    },
    {
      name: 'massUnit',
      label: 'Mass Unit',
      type: 'select',
      defaultValue: 'g',
      options: [
        { value: 'g', label: 'Grams (g)' },
        { value: 'mg', label: 'Milligrams (mg)' },
        { value: 'kg', label: 'Kilograms (kg)' },
      ],
    },
    { name: 'molarMass', label: 'Molar Mass (M)', type: 'number', unit: 'g/mol', defaultValue: '18.015', min: '0.001', step: 'any' },
  ],
  presets: [
    { label: '18.015 g H₂O', values: { mass: '18.015', massUnit: 'g', molarMass: '18.015' } },
    { label: '44.01 g CO₂', values: { mass: '44.01', massUnit: 'g', molarMass: '44.01' } },
    { label: '500 mg Aspirin (180.16 g/mol)', values: { mass: '500', massUnit: 'mg', molarMass: '180.16' } },
  ],
  calculate: (inputs) => {
    const mRes = parsePositiveNumber(inputs.mass, 'Sample Mass');
    if (!mRes.ok) return mRes;
    const mmRes = parsePositiveNumber(inputs.molarMass, 'Molar Mass');
    if (!mmRes.ok) return mmRes;

    const massUnit = inputs.massUnit || 'g';
    const massGrams = convertMassToGrams(mRes.value, massUnit);
    const moles = massGrams / mmRes.value;
    const particles = moles * AVOGADRO;
    const mCheck = checkFiniteOutput(moles, 'Amount of Substance');
    if (!mCheck.ok) return mCheck;
    const pCheck = checkFiniteOutput(particles, 'Number of Particles');
    if (!pCheck.ok) return pCheck;

    const steps: string[] = [];
    if (massUnit !== 'g') {
      steps.push(`Convert mass to grams: ${mRes.value} ${massUnit} = ${formatSci(massGrams, 5)} g`);
    }
    steps.push(
      `n = m / M = ${formatSci(massGrams, 5)} g / ${mmRes.value} g·mol⁻¹ = ${formatSci(moles, 5)} mol`,
      `N = n × Nₐ = ${formatSci(moles, 5)} × 6.0221 × 10²³ = ${particles.toExponential(4)}`,
    );

    return {
      ok: true,
      outputs: [
        { label: 'Amount of Substance (n)', value: formatSci(moles, 5), unit: 'mol', highlight: true },
        { label: 'Number of Particles (N)', value: particles.toExponential(4), unit: 'entities', highlight: true },
      ],
      steps,
      interpretation: `${mRes.value} ${massUnit} (${formatSci(massGrams, 4)} g) of a substance with molar mass ${mmRes.value} g/mol corresponds to ${formatSci(moles, 4)} mol.`,
    };
  },
};

export const chemMolarity: CalculatorDefinition = {
  id: 'chem-molarity',
  name: 'Molarity Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Calculates molar concentration (mol/L) from moles of solute and solution volume.',
  formulaTex: String.raw`c = \frac{n}{V}`,
  variables: [
    { symbol: 'n', meaning: 'Moles of solute', unit: 'mol' },
    { symbol: 'V', meaning: 'Total solution volume', unit: 'L (or mL)' },
  ],
  assumptions: 'Uniform homogeneous solution using total final solution volume at standard laboratory temperature.',
  fields: [
    { name: 'moles', label: 'Moles of Solute (n)', type: 'number', unit: 'mol', defaultValue: '0.5', min: '0.0001', step: 'any' },
    {
      name: 'volume',
      label: 'Solution Volume (V)',
      type: 'number',
      unit: 'mL',
      defaultValue: '250',
      min: '0.0001',
      step: 'any',
      getUnit: (inputs) => inputs.volUnit || 'mL',
    },
    {
      name: 'volUnit',
      label: 'Volume Unit',
      type: 'select',
      defaultValue: 'mL',
      options: [
        { value: 'L', label: 'Liters (L)' },
        { value: 'mL', label: 'Milliliters (mL)' },
      ],
    },
  ],
  presets: [
    { label: '0.5 mol in 250 mL (2.0 M)', values: { moles: '0.5', volume: '250', volUnit: 'mL' } },
    { label: '0.15 mol in 1.5 L (0.1 M)', values: { moles: '0.15', volume: '1.5', volUnit: 'L' } },
  ],
  calculate: (inputs) => {
    const nRes = parsePositiveNumber(inputs.moles, 'Moles of Solute');
    if (!nRes.ok) return nRes;
    const vRes = parsePositiveNumber(inputs.volume, 'Solution Volume');
    if (!vRes.ok) return vRes;

    const volL = convertVolumeToLiters(vRes.value, inputs.volUnit || 'mL');
    const molarity = nRes.value / volL;
    const molCheck = checkFiniteOutput(molarity, 'Molarity');
    if (!molCheck.ok) return molCheck;

    return {
      ok: true,
      outputs: [
        { label: 'Molarity (M)', value: formatSci(molarity, 4), unit: 'mol/L', highlight: true },
        { label: 'Volume in Liters', value: formatSci(volL, 4), unit: 'L' },
      ],
      steps: [
        `Volume in L: V = ${formatSci(volL, 4)} L`,
        `c = n / V = ${nRes.value} mol / ${formatSci(volL, 4)} L = ${formatSci(molarity, 4)} mol/L`,
      ],
      interpretation: `The solution concentration is ${formatSci(molarity, 4)} M (mol/L).`,
    };
  },
};

export const chemMolality: CalculatorDefinition = {
  id: 'chem-molality',
  name: 'Molality Calculator',
  subject: 'chemistry',
  category: 'Physical Chemistry',
  description: 'Calculates molal concentration (moles of solute per kilogram of pure solvent), independent of temperature.',
  formulaTex: String.raw`b = \frac{n_{\text{solute}}}{m_{\text{solvent}}}`,
  variables: [
    { symbol: 'n', meaning: 'Moles of solute', unit: 'mol' },
    { symbol: 'm_solvent', meaning: 'Mass of solvent', unit: 'kg (or g)' },
  ],
  assumptions: 'Uses mass of pure solvent only (excluding solute mass); remains invariant across temperature changes.',
  fields: [
    { name: 'moles', label: 'Moles of Solute (n)', type: 'number', unit: 'mol', defaultValue: '0.25', min: '0.0001', step: 'any' },
    {
      name: 'solventMass',
      label: 'Mass of Solvent',
      type: 'number',
      unit: 'g',
      defaultValue: '500',
      min: '0.001',
      step: 'any',
      getUnit: (inputs) => inputs.massUnit || 'g',
    },
    {
      name: 'massUnit',
      label: 'Solvent Mass Unit',
      type: 'select',
      defaultValue: 'g',
      options: [
        { value: 'kg', label: 'Kilograms (kg)' },
        { value: 'g', label: 'Grams (g)' },
      ],
    },
  ],
  presets: [
    { label: '0.25 mol in 500 g solvent (0.5 m)', values: { moles: '0.25', solventMass: '500', massUnit: 'g' } },
    { label: '1.2 mol in 2.0 kg solvent (0.6 m)', values: { moles: '1.2', solventMass: '2', massUnit: 'kg' } },
  ],
  calculate: (inputs) => {
    const nRes = parsePositiveNumber(inputs.moles, 'Moles of Solute');
    if (!nRes.ok) return nRes;
    const mRes = parsePositiveNumber(inputs.solventMass, 'Mass of Solvent');
    if (!mRes.ok) return mRes;

    const massKg = convertMassToKg(mRes.value, inputs.massUnit || 'g');
    const molality = nRes.value / massKg;
    const molCheck = checkFiniteOutput(molality, 'Molality');
    if (!molCheck.ok) return molCheck;

    return {
      ok: true,
      outputs: [
        { label: 'Molality (b)', value: formatSci(molality, 4), unit: 'mol/kg', highlight: true },
      ],
      steps: [
        `Solvent mass in kg: ${formatSci(massKg, 4)} kg`,
        `b = ${nRes.value} mol / ${formatSci(massKg, 4)} kg = ${formatSci(molality, 4)} mol/kg`,
      ],
      interpretation: `Molality is ${formatSci(molality, 4)} mol/kg (m), useful for boiling-point elevation and freezing-point depression.`,
    };
  },
};

export const chemMolecularMass: CalculatorDefinition = {
  id: 'chem-molecular-mass',
  name: 'Molecular Mass Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Parses chemical formulas (including parentheses and dot/asterisk hydrates) using our verified 118-element IUPAC dataset.',
  formulaTex: String.raw`M = \sum_{i} \nu_i A_i`,
  variables: [
    { symbol: 'νᵢ', meaning: 'Atom count of element i in formula', unit: 'integer' },
    { symbol: 'Aᵢ', meaning: 'Standard atomic weight of element i', unit: 'g/mol' },
  ],
  assumptions: 'Computes formula weight from standard IUPAC terrestrial isotopic atomic masses.',
  fields: [
    {
      name: 'formula',
      label: 'Chemical Formula',
      type: 'text',
      placeholder: 'e.g. C6H12O6, Ca(OH)2, or CuSO4·5H2O',
      defaultValue: 'C6H12O6',
    },
  ],
  presets: [
    { label: 'Water (H2O)', values: { formula: 'H2O' } },
    { label: 'Glucose (C6H12O6)', values: { formula: 'C6H12O6' } },
    { label: 'Copper Sulfate Pentahydrate (CuSO4·5H2O)', values: { formula: 'CuSO4·5H2O' } },
    { label: 'Iron(III) Sulfate Fe2(SO4)3', values: { formula: 'Fe2(SO4)3' } },
  ],
  calculate: (inputs) => {
    const parsed = parseChemicalFormula(inputs.formula || '');
    if (!parsed.ok) return parsed;

    return {
      ok: true,
      outputs: [
        { label: 'Molar Mass (M)', value: parsed.totalMass.toFixed(3), unit: 'g/mol', highlight: true },
        ...parsed.elements.map((el) => ({
          label: `${el.name} (${el.symbol} × ${el.count})`,
          value: el.subtotalMass.toFixed(3),
          unit: 'g/mol',
        })),
      ],
      steps: parsed.elements.map(
        (el) => `${el.symbol}: ${el.count} × ${el.atomicMass} g/mol = ${el.subtotalMass.toFixed(3)} g/mol`,
      ),
      interpretation: `Total molar mass of ${inputs.formula.trim()} is ${parsed.totalMass.toFixed(3)} g/mol.`,
    };
  },
};

export const chemPercentComp: CalculatorDefinition = {
  id: 'chem-percent-comp',
  name: 'Percentage Composition Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Determines the mass percentage of every element in a chemical compound from its formula.',
  formulaTex: String.raw`\%\,\text{Element}_i = \frac{\nu_i A_i}{M_{\text{total}}} \times 100\%`,
  variables: [
    { symbol: 'M_total', meaning: 'Total molar mass of compound', unit: 'g/mol' },
  ],
  assumptions: 'Assumes pure stoichiometric formula without moisture or isotopic enrichment.',
  fields: [
    { name: 'formula', label: 'Chemical Formula', type: 'text', placeholder: 'e.g. H2SO4', defaultValue: 'H2SO4' },
  ],
  presets: [
    { label: 'Sulfuric Acid (H2SO4)', values: { formula: 'H2SO4' } },
    { label: 'Ethanol (C2H5OH)', values: { formula: 'C2H5OH' } },
  ],
  calculate: (inputs) => {
    const parsed = parseChemicalFormula(inputs.formula || '');
    if (!parsed.ok) return parsed;

    return {
      ok: true,
      outputs: [
        { label: 'Total Molar Mass', value: parsed.totalMass.toFixed(3), unit: 'g/mol' },
        ...parsed.elements.map((el) => ({
          label: `% ${el.name} (${el.symbol})`,
          value: ((el.subtotalMass / parsed.totalMass) * 100).toFixed(2),
          unit: '%',
          highlight: true,
        })),
      ],
      steps: parsed.elements.map(
        (el) =>
          `% ${el.symbol} = (${el.subtotalMass.toFixed(3)} / ${parsed.totalMass.toFixed(3)}) × 100% = ${((el.subtotalMass / parsed.totalMass) * 100).toFixed(2)}%`,
      ),
      interpretation: `Mass percentages sum to 100% across all constituent elements in ${inputs.formula.trim()}.`,
    };
  },
};

export const chemDilution: CalculatorDefinition = {
  id: 'chem-dilution',
  name: 'Dilution Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Solves stock volume required (V₁) or resulting concentration (C₂) using solute mole conservation.',
  formulaTex: String.raw`C_1 V_1 = C_2 V_2`,
  variables: [
    { symbol: 'C₁, C₂', meaning: 'Initial and final molar concentrations', unit: 'mol/L' },
    { symbol: 'V₁, V₂', meaning: 'Initial and final volumes (same volume unit)', unit: 'mL or L' },
  ],
  assumptions: 'Assumes solute mole conservation and additive solution volumes during dilute laboratory dilution.',
  fields: [
    {
      name: 'solveFor',
      label: 'Solve For',
      type: 'select',
      defaultValue: 'V1',
      options: [
        { value: 'V1', label: 'Stock volume needed (V₁)' },
        { value: 'C2', label: 'Final concentration (C₂)' },
      ],
    },
    { name: 'c1', label: 'Stock Concentration (C₁)', type: 'number', unit: 'mol/L', defaultValue: '2.0', min: '0.0001', step: 'any' },
    {
      name: 'volUnit',
      label: 'Volume Unit',
      type: 'select',
      defaultValue: 'mL',
      options: [
        { value: 'mL', label: 'Milliliters (mL)' },
        { value: 'L', label: 'Liters (L)' },
      ],
    },
    {
      name: 'v2',
      label: 'Final Total Volume (V₂)',
      type: 'number',
      unit: 'mL',
      defaultValue: '500',
      min: '0.0001',
      step: 'any',
      getUnit: (inputs) => inputs.volUnit || 'mL',
    },
    {
      name: 'third',
      label: 'Target Concentration (C₂)',
      type: 'number',
      unit: 'mol/L',
      defaultValue: '0.25',
      min: '0.0001',
      step: 'any',
      getLabel: (inputs) =>
        (inputs.solveFor || 'V1') === 'C2' ? 'Stock Volume Used (V₁)' : 'Target Concentration (C₂)',
      getUnit: (inputs) =>
        (inputs.solveFor || 'V1') === 'C2' ? inputs.volUnit || 'mL' : 'mol/L',
    },
  ],
  presets: [
    { label: 'Prepare 500 mL of 0.25 M from 2.0 M', values: { solveFor: 'V1', c1: '2.0', volUnit: 'mL', v2: '500', third: '0.25' } },
    { label: 'Dilute 0.25 L of 6.0 M to 2.0 L', values: { solveFor: 'C2', c1: '6.0', volUnit: 'L', v2: '2.0', third: '0.25' } },
  ],
  calculate: (inputs) => {
    const c1Res = parsePositiveNumber(inputs.c1, 'Stock Concentration C₁');
    if (!c1Res.ok) return c1Res;
    const v2Res = parsePositiveNumber(inputs.v2, 'Final Volume V₂');
    if (!v2Res.ok) return v2Res;
    const volUnit = inputs.volUnit || 'mL';
    const solveFor = inputs.solveFor || 'V1';
    const thirdRes = parsePositiveNumber(
      inputs.third,
      solveFor === 'V1' ? 'Target Concentration C₂' : 'Stock Volume V₁',
    );
    if (!thirdRes.ok) return thirdRes;

    if (solveFor === 'V1') {
      const c2 = thirdRes.value;
      if (c2 > c1Res.value) {
        return { ok: false, error: 'Target concentration C₂ cannot exceed stock concentration C₁ for a dilution.' };
      }
      const rawV1 = (c2 * v2Res.value) / c1Res.value;
      const v1Check = checkFiniteOutput(rawV1, 'Required Stock Volume');
      if (!v1Check.ok) return v1Check;
      const v1 = Math.min(rawV1, v2Res.value);
      const solventDiff = v2Res.value - v1;
      const solventToAdd = Math.abs(solventDiff) <= 1e-12 * v2Res.value ? 0 : solventDiff;
      return {
        ok: true,
        outputs: [
          { label: 'Required Stock Volume (V₁)', value: formatSci(v1, 4), unit: volUnit, highlight: true },
          { label: 'Solvent to Add', value: formatSci(solventToAdd, 4), unit: volUnit },
        ],
        steps: [
          `V₁ = (C₂ × V₂) / C₁ = (${c2} × ${v2Res.value}) / ${c1Res.value} = ${formatSci(v1, 4)} ${volUnit}`,
          `Add ${formatSci(solventToAdd, 4)} ${volUnit} solvent to reach ${v2Res.value} ${volUnit} total.`,
        ],
        interpretation: `Dilute ${formatSci(v1, 4)} ${volUnit} of ${c1Res.value} M stock to ${v2Res.value} ${volUnit} total to prepare ${c2} M solution.`,
      };
    }

    const v1 = thirdRes.value;
    if (v1 > v2Res.value) {
      return { ok: false, error: 'Final volume V₂ must be greater than or equal to stock volume V₁.' };
    }
    const c2 = (c1Res.value * v1) / v2Res.value;
    const c2Check = checkFiniteOutput(c2, 'Final Concentration');
    if (!c2Check.ok) return c2Check;
    return {
      ok: true,
      outputs: [{ label: 'Final Concentration (C₂)', value: formatSci(c2, 4), unit: 'mol/L', highlight: true }],
      steps: [`C₂ = (C₁ × V₁) / V₂ = (${c1Res.value} × ${v1}) / ${v2Res.value} = ${formatSci(c2, 4)} mol/L`],
      interpretation: `Diluting ${v1} ${volUnit} of ${c1Res.value} M stock to ${v2Res.value} ${volUnit} produces ${formatSci(c2, 4)} M.`,
    };
  },
};

export const chemStoichiometry: CalculatorDefinition = {
  id: 'chem-stoichiometry',
  name: 'Stoichiometry Reaction Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Converts known reactant mass into theoretical product moles and mass using balanced coefficients.',
  formulaTex: String.raw`n_B = n_A \cdot \frac{\nu_B}{\nu_A}, \quad m_B = n_B \cdot M_B`,
  variables: [
    { symbol: 'ν_A, ν_B', meaning: 'Balanced stoichiometric coefficients', unit: 'mol ratio' },
    { symbol: 'M_A, M_B', meaning: 'Molar masses of reactant A and product B', unit: 'g/mol' },
  ],
  assumptions: 'Assumes 100% theoretical conversion with all other reactants present in excess.',
  fields: [
    { name: 'massA', label: 'Known Reactant Mass (m_A)', type: 'number', unit: 'g', defaultValue: '10', min: '0.0001', step: 'any' },
    { name: 'molarA', label: 'Reactant Molar Mass (M_A)', type: 'number', unit: 'g/mol', defaultValue: '2.016', min: '0.001', step: 'any' },
    { name: 'coeffA', label: 'Reactant Coefficient (ν_A)', type: 'number', unit: 'ratio', defaultValue: '2', min: '1', step: '1' },
    { name: 'molarB', label: 'Product Molar Mass (M_B)', type: 'number', unit: 'g/mol', defaultValue: '18.015', min: '0.001', step: 'any' },
    { name: 'coeffB', label: 'Product Coefficient (ν_B)', type: 'number', unit: 'ratio', defaultValue: '2', min: '1', step: '1' },
  ],
  presets: [
    { label: '2H₂ + O₂ → 2H₂O (10 g H₂)', values: { massA: '10', molarA: '2.016', coeffA: '2', molarB: '18.015', coeffB: '2' } },
    { label: 'CH₄ + 2O₂ → CO₂ (16.04 g CH₄)', values: { massA: '16.04', molarA: '16.04', coeffA: '1', molarB: '44.01', coeffB: '1' } },
  ],
  calculate: (inputs) => {
    const mA = parsePositiveNumber(inputs.massA, 'Reactant Mass');
    if (!mA.ok) return mA;
    const mmA = parsePositiveNumber(inputs.molarA, 'Reactant Molar Mass');
    if (!mmA.ok) return mmA;
    const cA = parsePositiveNumber(inputs.coeffA, 'Reactant Coefficient');
    if (!cA.ok) return cA;
    const mmB = parsePositiveNumber(inputs.molarB, 'Product Molar Mass');
    if (!mmB.ok) return mmB;
    const cB = parsePositiveNumber(inputs.coeffB, 'Product Coefficient');
    if (!cB.ok) return cB;

    const molesA = mA.value / mmA.value;
    const molesB = molesA * (cB.value / cA.value);
    const massB = molesB * mmB.value;
    for (const [label, val] of [
      ['Moles of Reactant A', molesA],
      ['Theoretical Moles of B', molesB],
      ['Theoretical Mass of B', massB],
    ] as const) {
      const check = checkFiniteOutput(val, label);
      if (!check.ok) return check;
    }

    return {
      ok: true,
      outputs: [
        { label: 'Moles of Reactant A', value: formatSci(molesA, 4), unit: 'mol' },
        { label: 'Theoretical Moles of B', value: formatSci(molesB, 4), unit: 'mol', highlight: true },
        { label: 'Theoretical Mass of B', value: formatSci(massB, 4), unit: 'g', highlight: true },
      ],
      steps: [
        `n_A = ${mA.value} / ${mmA.value} = ${formatSci(molesA, 4)} mol`,
        `n_B = ${formatSci(molesA, 4)} × (${cB.value} / ${cA.value}) = ${formatSci(molesB, 4)} mol`,
        `m_B = ${formatSci(molesB, 4)} × ${mmB.value} = ${formatSci(massB, 4)} g`,
      ],
      interpretation: `Assuming complete conversion with excess other reactants, ${mA.value} g of A yields ${formatSci(massB, 4)} g of B.`,
    };
  },
};

export const chemEmpiricalFormula: CalculatorDefinition = {
  id: 'chem-empirical-formula',
  name: 'Empirical & Molecular Formula Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Finds simplest whole-number empirical formula from elemental mass or percentage inputs.',
  formulaTex: String.raw`n_i = \frac{m_i}{A_i}, \quad \text{Ratio}_i = \frac{n_i}{\min(n)}`,
  variables: [
    { symbol: 'mᵢ', meaning: 'Mass or mass percentage of element i', unit: 'g or %' },
  ],
  assumptions: 'Rounds mole ratios within ±0.08 tolerance using small multipliers (1–6); verify noisy experimental data.',
  fields: [
    {
      name: 'composition',
      label: 'Element Mass or % Pairs',
      type: 'text',
      placeholder: 'C:40.0, H:6.7, O:53.3',
      defaultValue: 'C:40.0, H:6.7, O:53.3',
    },
    {
      name: 'targetMolarMass',
      label: 'Experimental Molar Mass (for Molecular Formula)',
      type: 'number',
      unit: 'g/mol',
      placeholder: '180.16',
      defaultValue: '180.16',
      required: false,
    },
  ],
  presets: [
    { label: 'Glucose (C:40, H:6.7, O:53.3 → 180.16)', values: { composition: 'C:40.0, H:6.7, O:53.3', targetMolarMass: '180.16' } },
    { label: 'Water mass ratio (H:11.19, O:88.81)', values: { composition: 'H:11.19, O:88.81', targetMolarMass: '18.015' } },
  ],
  calculate: (inputs) => {
    const parts = (inputs.composition || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) {
      return { ok: false, error: 'Enter at least one Element:Value pair (e.g., C:40.0, H:6.7, O:53.3).' };
    }

    const items: Array<{ symbol: string; mass: number; moles: number }> = [];
    const seenSymbols = new Set<string>();

    for (const part of parts) {
      const colonSegments = part.split(':');
      if (colonSegments.length !== 2) {
        return {
          ok: false,
          error: `Invalid pair "${part}". Enter comma-separated Element:Mass pairs such as C:40.0, H:6.7, O:53.3.`,
        };
      }
      const symRaw = colonSegments[0].trim();
      const valRaw = colonSegments[1].trim();
      if (!symRaw || !valRaw) {
        return {
          ok: false,
          error: `Missing element symbol or mass in "${part}". Use Element:Mass format (e.g., C:40.0).`,
        };
      }
      const el = ELEMENT_BY_SYMBOL[symRaw];
      if (!el) return { ok: false, error: `Unknown element "${symRaw}" in "${part}".` };
      if (seenSymbols.has(symRaw)) {
        return {
          ok: false,
          error: `Duplicate element "${symRaw}" in composition list. Combine masses into a single ${symRaw}:value entry.`,
        };
      }
      seenSymbols.add(symRaw);

      const valRes = parsePositiveNumber(valRaw, `Mass/percentage for ${symRaw}`);
      if (!valRes.ok) return valRes;
      items.push({ symbol: symRaw, mass: valRes.value, moles: valRes.value / el.atomicMass });
    }

    const minMoles = Math.min(...items.map((i) => i.moles));
    const baseRatios = items.map((i) => i.moles / minMoles);

    let bestFactor = 1;
    for (let f = 1; f <= 6; f++) {
      if (baseRatios.every((r) => Math.abs(r * f - Math.round(r * f)) <= 0.08 * f)) {
        bestFactor = f;
        break;
      }
    }

    let subscripts = baseRatios.map((r) => Math.max(1, Math.round(r * bestFactor)));
    const divisor = subscripts.reduce((acc, n) => gcd(acc, n));
    subscripts = subscripts.map((n) => n / divisor);

    const empiricalFormula = items
      .map((item, idx) => `${item.symbol}${subscripts[idx] === 1 ? '' : subscripts[idx]}`)
      .join('');
    const empiricalMass = items.reduce(
      (sum, item, idx) => sum + ELEMENT_BY_SYMBOL[item.symbol].atomicMass * subscripts[idx],
      0,
    );
    const empCheck = checkFiniteOutput(empiricalMass, 'Empirical Formula Mass');
    if (!empCheck.ok) return empCheck;

    const outputs = [
      { label: 'Empirical Formula', value: empiricalFormula, highlight: true },
      { label: 'Empirical Formula Mass', value: empiricalMass.toFixed(3), unit: 'g/mol' },
    ];

    const expMassRaw = (inputs.targetMolarMass || '').trim();
    let molecularNote = '';
    if (expMassRaw) {
      const expRes = parsePositiveNumber(expMassRaw, 'Experimental Molar Mass');
      if (!expRes.ok) return expRes;
      const expMass = expRes.value;
      const ratio = expMass / empiricalMass;
      if (expMass < empiricalMass * 0.85) {
        return {
          ok: false,
          error: `Experimental molar mass (${expMass} g/mol) cannot be smaller than empirical formula mass (${empiricalMass.toFixed(3)} g/mol).`,
        };
      }
      const mult = Math.round(ratio);
      if (mult < 1 || Math.abs(ratio - mult) > 0.25) {
        return {
          ok: false,
          error: `Experimental molar mass (${expMass} g/mol) is not near a positive whole-number multiple of empirical mass (${empiricalMass.toFixed(3)} g/mol; ratio ${ratio.toFixed(2)}).`,
        };
      }
      const molFormula = items
        .map((item, idx) => `${item.symbol}${subscripts[idx] * mult === 1 ? '' : subscripts[idx] * mult}`)
        .join('');
      outputs.push({ label: `Molecular Formula (×${mult})`, value: molFormula, highlight: true });
      molecularNote = ` Dividing ${expMass} g/mol by ${empiricalMass.toFixed(2)} g/mol gives factor n ≈ ${mult} (${molFormula}).`;
    }

    return {
      ok: true,
      outputs,
      steps: items.map(
        (item, idx) =>
          `${item.symbol}: ${item.mass} / ${ELEMENT_BY_SYMBOL[item.symbol].atomicMass} = ${item.moles.toFixed(4)} mol → ratio ${baseRatios[idx].toFixed(3)} → subscript ${subscripts[idx]}`,
      ),
      interpretation: `Simplest whole-number ratio gives empirical formula ${empiricalFormula}.${molecularNote}`,
    };
  },
};

export const chemLimitingReagent: CalculatorDefinition = {
  id: 'chem-limiting-reagent',
  name: 'Limiting Reagent Calculator',
  subject: 'chemistry',
  category: 'Stoichiometry',
  description: 'Identifies the limiting reactant, excess reactant remaining, and theoretical product yield for aA + bB → cC.',
  formulaTex: String.raw`\text{Limiting} = \arg\min\left(\frac{n_A}{a},\, \frac{n_B}{b}\right)`,
  variables: [
    { symbol: 'a, b, c', meaning: 'Balanced stoichiometric coefficients', unit: 'dimensionless' },
  ],
  assumptions: 'Assumes complete irreversible forward reaction for aA + bB → cC with balanced coefficients.',
  fields: [
    { name: 'massA', label: 'Reactant A Mass', type: 'number', unit: 'g', defaultValue: '10', min: '0.0001', step: 'any' },
    { name: 'molarA', label: 'Reactant A Molar Mass', type: 'number', unit: 'g/mol', defaultValue: '2.016', min: '0.001', step: 'any' },
    { name: 'coeffA', label: 'Reactant A Coeff (a)', type: 'number', unit: 'mol', defaultValue: '2', min: '1', step: '1' },
    { name: 'massB', label: 'Reactant B Mass', type: 'number', unit: 'g', defaultValue: '64', min: '0.0001', step: 'any' },
    { name: 'molarB', label: 'Reactant B Molar Mass', type: 'number', unit: 'g/mol', defaultValue: '31.998', min: '0.001', step: 'any' },
    { name: 'coeffB', label: 'Reactant B Coeff (b)', type: 'number', unit: 'mol', defaultValue: '1', min: '1', step: '1' },
    { name: 'molarC', label: 'Product C Molar Mass', type: 'number', unit: 'g/mol', defaultValue: '18.015', min: '0.001', step: 'any' },
    { name: 'coeffC', label: 'Product C Coeff (c)', type: 'number', unit: 'mol', defaultValue: '2', min: '1', step: '1' },
  ],
  presets: [
    { label: '2H₂ + O₂ → 2H₂O (10 g H₂, 64 g O₂)', values: { massA: '10', molarA: '2.016', coeffA: '2', massB: '64', molarB: '31.998', coeffB: '1', molarC: '18.015', coeffC: '2' } },
    { label: 'N₂ + 3H₂ → 2NH₃ (28 g N₂, 10 g H₂)', values: { massA: '28.014', molarA: '28.014', coeffA: '1', massB: '10', molarB: '2.016', coeffB: '3', molarC: '17.031', coeffC: '2' } },
  ],
  calculate: (inputs) => {
    const mA = parsePositiveNumber(inputs.massA, 'Reactant A Mass');
    if (!mA.ok) return mA;
    const mmA = parsePositiveNumber(inputs.molarA, 'Reactant A Molar Mass');
    if (!mmA.ok) return mmA;
    const a = parsePositiveNumber(inputs.coeffA, 'Coeff a');
    if (!a.ok) return a;
    const mB = parsePositiveNumber(inputs.massB, 'Reactant B Mass');
    if (!mB.ok) return mB;
    const mmB = parsePositiveNumber(inputs.molarB, 'Reactant B Molar Mass');
    if (!mmB.ok) return mmB;
    const b = parsePositiveNumber(inputs.coeffB, 'Coeff b');
    if (!b.ok) return b;
    const mmC = parsePositiveNumber(inputs.molarC, 'Product C Molar Mass');
    if (!mmC.ok) return mmC;
    const c = parsePositiveNumber(inputs.coeffC, 'Coeff c');
    if (!c.ok) return c;

    const nA = mA.value / mmA.value;
    const nB = mB.value / mmB.value;
    const extentA = nA / a.value;
    const extentB = nB / b.value;
    const minExtent = Math.min(extentA, extentB);
    const maxExtent = Math.max(extentA, extentB);

    const isStoichiometricMatch =
      maxExtent > 0 && Math.abs(extentA - extentB) <= 1e-9 * maxExtent;
    const limiting = isStoichiometricMatch
      ? 'Stoichiometric match (both consumed)'
      : extentA < extentB
        ? 'Reactant A'
        : 'Reactant B';
    const molesC = minExtent * c.value;
    const massC = molesC * mmC.value;
    const excessMassA = isStoichiometricMatch ? 0 : Math.max(0, (nA - minExtent * a.value) * mmA.value);
    const excessMassB = isStoichiometricMatch ? 0 : Math.max(0, (nB - minExtent * b.value) * mmB.value);

    for (const [label, val] of [
      ['Product Moles', molesC],
      ['Theoretical Yield', massC],
      ['Excess A', excessMassA],
      ['Excess B', excessMassB],
    ] as const) {
      const check = checkFiniteOutput(val, label);
      if (!check.ok) return check;
    }

    return {
      ok: true,
      outputs: [
        { label: 'Limiting Reagent', value: limiting, highlight: true },
        { label: 'Theoretical Yield (Product C)', value: formatSci(massC, 4), unit: 'g', highlight: true },
        { label: 'Product Moles', value: formatSci(molesC, 4), unit: 'mol' },
        { label: 'Excess A Remaining', value: formatSci(Math.max(0, excessMassA), 4), unit: 'g' },
        { label: 'Excess B Remaining', value: formatSci(Math.max(0, excessMassB), 4), unit: 'g' },
      ],
      steps: [
        `Reaction extent from A: n_A / a = ${formatSci(nA, 4)} / ${a.value} = ${formatSci(extentA, 4)}`,
        `Reaction extent from B: n_B / b = ${formatSci(nB, 4)} / ${b.value} = ${formatSci(extentB, 4)}`,
        `Minimum extent = ${formatSci(minExtent, 4)} → Theoretical C = ${formatSci(minExtent * c.value, 4)} mol = ${formatSci(massC, 4)} g`,
      ],
      interpretation: `${limiting} limits the reaction to ${formatSci(massC, 4)} g of product C.`,
    };
  },
};

export const STOICHIOMETRY_AND_SOLUTIONS_CALCULATORS: CalculatorDefinition[] = [
  chemMole,
  chemMolarity,
  chemMolality,
  chemMolecularMass,
  chemPercentComp,
  chemDilution,
  chemStoichiometry,
  chemEmpiricalFormula,
  chemLimitingReagent,
];
