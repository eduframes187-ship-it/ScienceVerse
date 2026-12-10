import { ELEMENT_BY_SYMBOL } from '../../data/periodicTable.ts';
import type { CalculatorDefinition } from '../types.ts';
import { formatSci, parsePositiveNumber } from '../utils.ts';
import { parseChemicalFormula } from './formulaParser.ts';

const AVOGADRO = 6.02214076e23; // mol^-1 (exact SI 2019)
const GAS_CONSTANT_SI = 8.314462618; // J·mol^-1·K^-1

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

export const CHEMISTRY_CALCULATORS: CalculatorDefinition[] = [
  {
    id: 'chem-mole',
    name: 'Mole & Particle Calculator',
    subject: 'chemistry',
    category: 'Stoichiometry',
    description: 'Converts sample mass and molar mass into moles and number of elementary entities using Avogadro’s constant.',
    formulaTex: String.raw`n = \frac{m}{M}, \quad N = n \cdot N_A`,
    variables: [
      { symbol: 'm', meaning: 'Sample mass', unit: 'g' },
      { symbol: 'M', meaning: 'Molar mass', unit: 'g/mol' },
      { symbol: 'N_A', meaning: 'Avogadro constant (6.022 × 10²³)', unit: 'mol⁻¹' },
    ],
    fields: [
      { name: 'mass', label: 'Sample Mass (m)', type: 'number', unit: 'g', defaultValue: '18.015', min: '0.0001', step: 'any' },
      { name: 'molarMass', label: 'Molar Mass (M)', type: 'number', unit: 'g/mol', defaultValue: '18.015', min: '0.001', step: 'any' },
    ],
    presets: [
      { label: '18.015 g H₂O', values: { mass: '18.015', molarMass: '18.015' } },
      { label: '44.01 g CO₂', values: { mass: '44.01', molarMass: '44.01' } },
    ],
    calculate: (inputs) => {
      const mRes = parsePositiveNumber(inputs.mass, 'Sample Mass');
      if (!mRes.ok) return mRes;
      const mmRes = parsePositiveNumber(inputs.molarMass, 'Molar Mass');
      if (!mmRes.ok) return mmRes;

      const moles = mRes.value / mmRes.value;
      const particles = moles * AVOGADRO;

      return {
        ok: true,
        outputs: [
          { label: 'Amount of Substance (n)', value: formatSci(moles, 5), unit: 'mol', highlight: true },
          { label: 'Number of Particles (N)', value: particles.toExponential(4), unit: 'entities', highlight: true },
        ],
        steps: [
          `n = m / M = ${mRes.value} g / ${mmRes.value} g·mol⁻¹ = ${formatSci(moles, 5)} mol`,
          `N = n × Nₐ = ${formatSci(moles, 5)} × 6.0221 × 10²³ = ${particles.toExponential(4)}`,
        ],
        interpretation: `${mRes.value} g of a substance with molar mass ${mmRes.value} g/mol corresponds to ${formatSci(moles, 4)} mol.`,
      };
    },
  },
  {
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
    fields: [
      { name: 'moles', label: 'Moles of Solute (n)', type: 'number', unit: 'mol', defaultValue: '0.5', min: '0.0001', step: 'any' },
      { name: 'volume', label: 'Solution Volume (V)', type: 'number', unit: 'value', defaultValue: '250', min: '0.0001', step: 'any' },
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
    calculate: (inputs) => {
      const nRes = parsePositiveNumber(inputs.moles, 'Moles of Solute');
      if (!nRes.ok) return nRes;
      const vRes = parsePositiveNumber(inputs.volume, 'Solution Volume');
      if (!vRes.ok) return vRes;

      const volL = (inputs.volUnit || 'mL') === 'mL' ? vRes.value / 1000 : vRes.value;
      const molarity = nRes.value / volL;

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
  },
  {
    id: 'chem-molality',
    name: 'Molality Calculator',
    subject: 'chemistry',
    category: 'Physical Chemistry',
    description: 'Calculates molal concentration (moles of solute per kilogram of pure solvent), independent of temperature.',
    formulaTex: String.raw`b = \frac{n_{\text{solute}}}{m_{\text{solvent}}}`,
    variables: [
      { symbol: 'n', meaning: 'Moles of solute', unit: 'mol' },
      { symbol: 'm_solvent', meaning: 'Mass of solvent', unit: 'kg' },
    ],
    fields: [
      { name: 'moles', label: 'Moles of Solute (n)', type: 'number', unit: 'mol', defaultValue: '0.25', min: '0.0001', step: 'any' },
      { name: 'solventMass', label: 'Mass of Solvent', type: 'number', unit: 'value', defaultValue: '500', min: '0.001', step: 'any' },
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
    calculate: (inputs) => {
      const nRes = parsePositiveNumber(inputs.moles, 'Moles of Solute');
      if (!nRes.ok) return nRes;
      const mRes = parsePositiveNumber(inputs.solventMass, 'Mass of Solvent');
      if (!mRes.ok) return mRes;

      const massKg = (inputs.massUnit || 'g') === 'g' ? mRes.value / 1000 : mRes.value;
      const molality = nRes.value / massKg;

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
  },
  {
    id: 'chem-molecular-mass',
    name: 'Molecular Mass Calculator',
    subject: 'chemistry',
    category: 'Stoichiometry',
    description: 'Parses chemical formulas (including parentheses) using our verified 118-element IUPAC dataset.',
    formulaTex: String.raw`M = \sum_{i} \nu_i A_i`,
    variables: [
      { symbol: 'νᵢ', meaning: 'Atom count of element i in formula', unit: 'integer' },
      { symbol: 'Aᵢ', meaning: 'Standard atomic weight of element i', unit: 'g/mol' },
    ],
    fields: [
      { name: 'formula', label: 'Chemical Formula', type: 'text', placeholder: 'e.g. C6H12O6 or Ca(OH)2', defaultValue: 'C6H12O6' },
    ],
    presets: [
      { label: 'Water (H2O)', values: { formula: 'H2O' } },
      { label: 'Glucose (C6H12O6)', values: { formula: 'C6H12O6' } },
      { label: 'Calcium Hydroxide Ca(OH)2', values: { formula: 'Ca(OH)2' } },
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
  },
  {
    id: 'chem-percent-comp',
    name: 'Percentage Composition Calculator',
    subject: 'chemistry',
    category: 'Stoichiometry',
    description: 'Determines the mass percentage of every element in a chemical compound from its formula.',
    formulaTex: String.raw`\%\,\text{Element}_i = \frac{\nu_i A_i}{M_{\text{total}}} \times 100\%`,
    variables: [
      { symbol: 'M_total', meaning: 'Total molar mass of compound', unit: 'g/mol' },
    ],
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
  },
  {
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
      { name: 'v2', label: 'Final Total Volume (V₂)', type: 'number', unit: 'mL', defaultValue: '500', min: '0.0001', step: 'any' },
      { name: 'third', label: 'Target C₂ (if solving V₁) or Stock V₁ (if solving C₂)', type: 'number', unit: 'mol/L or mL', defaultValue: '0.25', min: '0.0001', step: 'any' },
    ],
    calculate: (inputs) => {
      const c1Res = parsePositiveNumber(inputs.c1, 'Stock Concentration C₁');
      if (!c1Res.ok) return c1Res;
      const v2Res = parsePositiveNumber(inputs.v2, 'Final Volume V₂');
      if (!v2Res.ok) return v2Res;
      const thirdRes = parsePositiveNumber(inputs.third, 'Target / Stock Input');
      if (!thirdRes.ok) return thirdRes;

      if ((inputs.solveFor || 'V1') === 'V1') {
        const c2 = thirdRes.value;
        if (c2 > c1Res.value) {
          return { ok: false, error: 'Target concentration C₂ cannot exceed stock concentration C₁ for a dilution.' };
        }
        const v1 = (c2 * v2Res.value) / c1Res.value;
        return {
          ok: true,
          outputs: [
            { label: 'Required Stock Volume (V₁)', value: formatSci(v1, 4), unit: 'mL', highlight: true },
            { label: 'Solvent to Add', value: formatSci(v2Res.value - v1, 4), unit: 'mL' },
          ],
          steps: [
            `V₁ = (C₂ × V₂) / C₁ = (${c2} × ${v2Res.value}) / ${c1Res.value} = ${formatSci(v1, 4)} mL`,
            `Add ${formatSci(v2Res.value - v1, 4)} mL solvent to reach ${v2Res.value} mL total.`,
          ],
          interpretation: `Dilute ${formatSci(v1, 4)} mL of ${c1Res.value} M stock to ${v2Res.value} mL total to prepare ${c2} M solution.`,
        };
      }

      const v1 = thirdRes.value;
      if (v1 > v2Res.value) {
        return { ok: false, error: 'Final volume V₂ must be greater than or equal to stock volume V₁.' };
      }
      const c2 = (c1Res.value * v1) / v2Res.value;
      return {
        ok: true,
        outputs: [{ label: 'Final Concentration (C₂)', value: formatSci(c2, 4), unit: 'mol/L', highlight: true }],
        steps: [`C₂ = (C₁ × V₁) / V₂ = (${c1Res.value} × ${v1}) / ${v2Res.value} = ${formatSci(c2, 4)} mol/L`],
        interpretation: `Diluting ${v1} mL of ${c1Res.value} M stock to ${v2Res.value} mL produces ${formatSci(c2, 4)} M.`,
      };
    },
  },
  {
    id: 'chem-ph',
    name: 'pH & pOH Calculator',
    subject: 'chemistry',
    category: 'Acids and Bases',
    description: 'Computes pH, pOH, [H⁺], and [OH⁻] for dilute aqueous solutions at 25 °C (298.15 K).',
    formulaTex: String.raw`\mathrm{pH} = -\log_{10}[\mathrm{H}^+], \quad \mathrm{pH} + \mathrm{pOH} = 14`,
    variables: [
      { symbol: '[H⁺]', meaning: 'Hydrogen/hydronium ion concentration', unit: 'mol/L' },
      { symbol: '[OH⁻]', meaning: 'Hydroxide ion concentration', unit: 'mol/L' },
    ],
    assumptions: 'Dilute aqueous solution at 25 °C (Kw = 1.0 × 10⁻¹⁴) with activity coefficient ≈ 1.',
    fields: [
      {
        name: 'species',
        label: 'Known Ion Concentration',
        type: 'select',
        defaultValue: 'H',
        options: [
          { value: 'H', label: '[H⁺] (Strong acid / hydronium)' },
          { value: 'OH', label: '[OH⁻] (Strong base / hydroxide)' },
        ],
      },
      { name: 'concentration', label: 'Molar Concentration', type: 'number', unit: 'mol/L', defaultValue: '0.001', min: '1e-14', step: 'any' },
    ],
    presets: [
      { label: '0.001 M H⁺ (pH 3)', values: { species: 'H', concentration: '0.001' } },
      { label: '0.01 M OH⁻ (pH 12)', values: { species: 'OH', concentration: '0.01' } },
    ],
    calculate: (inputs) => {
      const cRes = parsePositiveNumber(inputs.concentration, 'Concentration');
      if (!cRes.ok) return cRes;

      const isH = (inputs.species || 'H') === 'H';
      const pH = isH ? -Math.log10(cRes.value) : 14 + Math.log10(cRes.value);
      const pOH = 14 - pH;
      const hConc = Math.pow(10, -pH);
      const ohConc = Math.pow(10, -pOH);
      const nature = pH < 6.95 ? 'Acidic' : pH > 7.05 ? 'Basic (Alkaline)' : 'Neutral';

      return {
        ok: true,
        outputs: [
          { label: 'pH', value: pH.toFixed(3), highlight: true },
          { label: 'pOH', value: pOH.toFixed(3) },
          { label: '[H⁺]', value: hConc.toExponential(3), unit: 'mol/L' },
          { label: '[OH⁻]', value: ohConc.toExponential(3), unit: 'mol/L' },
          { label: 'Solution Nature', value: nature, highlight: true },
        ],
        steps: [
          isH
            ? `pH = −log₁₀(${cRes.value}) = ${pH.toFixed(3)}`
            : `pOH = −log₁₀(${cRes.value}) = ${pOH.toFixed(3)}`,
          `pH + pOH = 14.000 → pH = ${pH.toFixed(3)}, pOH = ${pOH.toFixed(3)}`,
        ],
        interpretation: `At 25 °C, a pH of ${pH.toFixed(2)} indicates a ${nature.toLowerCase()} aqueous solution.`,
      };
    },
  },
  {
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
      { name: 'p', label: 'Pressure P (if known)', type: 'number', unit: 'kPa', defaultValue: '101.325', min: '0.001', step: 'any' },
      { name: 'v', label: 'Volume V (if known)', type: 'number', unit: 'L', defaultValue: '22.414', min: '0.001', step: 'any' },
      { name: 'n', label: 'Moles n (if known)', type: 'number', unit: 'mol', defaultValue: '1', min: '0.0001', step: 'any' },
      { name: 't', label: 'Temperature T (if known)', type: 'number', unit: 'K', defaultValue: '273.15', min: '0.01', step: 'any' },
    ],
    calculate: (inputs) => {
      const target = inputs.solveFor || 'V';
      const pRes = target === 'P' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.p, 'Pressure P');
      if (!pRes.ok) return pRes;
      const vRes = target === 'V' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.v, 'Volume V');
      if (!vRes.ok) return vRes;
      const nRes = target === 'n' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.n, 'Moles n');
      if (!nRes.ok) return nRes;
      const tRes = target === 'T' ? { ok: true as const, value: 0 } : parsePositiveNumber(inputs.t, 'Temperature T');
      if (!tRes.ok) return tRes;

      // Note: 1 kPa * 1 L = 1 J, so P(kPa) * V(L) = n * R(J/mol/K) * T(K)
      if (target === 'V') {
        const v = (nRes.value * GAS_CONSTANT_SI * tRes.value) / pRes.value;
        return {
          ok: true,
          outputs: [{ label: 'Volume (V)', value: formatSci(v, 5), unit: 'L', highlight: true }],
          steps: [`V = nRT / P = (${nRes.value} × 8.3145 × ${tRes.value}) / ${pRes.value} = ${formatSci(v, 5)} L`],
          interpretation: `At ${pRes.value} kPa and ${tRes.value} K, ${nRes.value} mol of ideal gas occupies ${formatSci(v, 4)} L.`,
        };
      }
      if (target === 'P') {
        const p = (nRes.value * GAS_CONSTANT_SI * tRes.value) / vRes.value;
        return {
          ok: true,
          outputs: [
            { label: 'Pressure (P)', value: formatSci(p, 5), unit: 'kPa', highlight: true },
            { label: 'In Atmospheres', value: formatSci(p / 101.325, 4), unit: 'atm' },
          ],
          steps: [`P = nRT / V = (${nRes.value} × 8.3145 × ${tRes.value}) / ${vRes.value} = ${formatSci(p, 5)} kPa`],
          interpretation: `The gas exerts ${formatSci(p, 4)} kPa (${formatSci(p / 101.325, 4)} atm).`,
        };
      }
      if (target === 'n') {
        const n = (pRes.value * vRes.value) / (GAS_CONSTANT_SI * tRes.value);
        return {
          ok: true,
          outputs: [{ label: 'Moles (n)', value: formatSci(n, 5), unit: 'mol', highlight: true }],
          steps: [`n = PV / RT = (${pRes.value} × ${vRes.value}) / (8.3145 × ${tRes.value}) = ${formatSci(n, 5)} mol`],
          interpretation: `The container holds ${formatSci(n, 4)} moles of ideal gas.`,
        };
      }

      const t = (pRes.value * vRes.value) / (nRes.value * GAS_CONSTANT_SI);
      return {
        ok: true,
        outputs: [
          { label: 'Temperature (T)', value: formatSci(t, 5), unit: 'K', highlight: true },
          { label: 'In Celsius', value: (t - 273.15).toFixed(2), unit: '°C' },
        ],
        steps: [`T = PV / nR = (${pRes.value} × ${vRes.value}) / (${nRes.value} × 8.3145) = ${formatSci(t, 5)} K`],
        interpretation: `The required absolute temperature is ${formatSci(t, 4)} K (${(t - 273.15).toFixed(2)} °C).`,
      };
    },
  },
  {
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
    fields: [
      { name: 'massA', label: 'Known Reactant Mass (m_A)', type: 'number', unit: 'g', defaultValue: '10', min: '0.0001', step: 'any' },
      { name: 'molarA', label: 'Reactant Molar Mass (M_A)', type: 'number', unit: 'g/mol', defaultValue: '2.016', min: '0.001', step: 'any' },
      { name: 'coeffA', label: 'Reactant Coefficient (ν_A)', type: 'number', unit: 'ratio', defaultValue: '2', min: '1', step: '1' },
      { name: 'molarB', label: 'Product Molar Mass (M_B)', type: 'number', unit: 'g/mol', defaultValue: '18.015', min: '0.001', step: 'any' },
      { name: 'coeffB', label: 'Product Coefficient (ν_B)', type: 'number', unit: 'ratio', defaultValue: '2', min: '1', step: '1' },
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
  },
  {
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
        label: 'Experimental Molar Mass (optional, for Molecular Formula)',
        type: 'number',
        unit: 'g/mol',
        placeholder: '180.16',
        defaultValue: '180.16',
      },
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
      for (const part of parts) {
        const [symRaw, valRaw] = part.split(':').map((s) => s.trim());
        const el = ELEMENT_BY_SYMBOL[symRaw];
        if (!el) return { ok: false, error: `Unknown element "${symRaw}" in "${part}".` };
        const val = Number(valRaw);
        if (!Number.isFinite(val) || val <= 0) {
          return { ok: false, error: `Mass/percentage for ${symRaw} must be a positive number.` };
        }
        items.push({ symbol: symRaw, mass: val, moles: val / el.atomicMass });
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

      const outputs = [
        { label: 'Empirical Formula', value: empiricalFormula, highlight: true },
        { label: 'Empirical Formula Mass', value: empiricalMass.toFixed(3), unit: 'g/mol' },
      ];

      const expMassRaw = (inputs.targetMolarMass || '').trim();
      let molecularNote = '';
      if (expMassRaw) {
        const expMass = Number(expMassRaw);
        if (Number.isFinite(expMass) && expMass > 0) {
          const mult = Math.max(1, Math.round(expMass / empiricalMass));
          const molFormula = items
            .map((item, idx) => `${item.symbol}${subscripts[idx] * mult === 1 ? '' : subscripts[idx] * mult}`)
            .join('');
          outputs.push({ label: `Molecular Formula (×${mult})`, value: molFormula, highlight: true });
          molecularNote = ` Dividing ${expMass} g/mol by ${empiricalMass.toFixed(2)} g/mol gives factor n ≈ ${mult} (${molFormula}).`;
        }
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
  },
  {
    id: 'chem-limiting-reagent',
    name: 'Limiting Reagent Calculator',
    subject: 'chemistry',
    category: 'Stoichiometry',
    description: 'Identifies the limiting reactant, excess reactant remaining, and theoretical product yield for aA + bB → cC.',
    formulaTex: String.raw`\text{Limiting} = \arg\min\left(\frac{n_A}{a},\, \frac{n_B}{b}\right)`,
    variables: [
      { symbol: 'a, b, c', meaning: 'Balanced stoichiometric coefficients', unit: 'dimensionless' },
    ],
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

      const limiting = Math.abs(extentA - extentB) < 1e-9 ? 'Stoichiometric match (both consumed)' : extentA < extentB ? 'Reactant A' : 'Reactant B';
      const molesC = minExtent * c.value;
      const massC = molesC * mmC.value;
      const excessMassA = (nA - minExtent * a.value) * mmA.value;
      const excessMassB = (nB - minExtent * b.value) * mmB.value;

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
  },
];
