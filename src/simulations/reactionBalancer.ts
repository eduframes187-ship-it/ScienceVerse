import { parseChemicalFormula } from '../calculators/chemistry/formulaParser.ts';

export type ReactionCategory =
  | 'Synthesis'
  | 'Decomposition'
  | 'Single Displacement'
  | 'Double Displacement'
  | 'Combustion'
  | 'Neutralisation'
  | 'Precipitation'
  | 'Redox';

export interface VerifiedReactionExample {
  id: string;
  title: string;
  category: ReactionCategory;
  unbalanced: string;
  balanced: string;
  reactantsSummary: string;
  productsSummary: string;
  explanation: string;
}

export const VERIFIED_REACTIONS: VerifiedReactionExample[] = [
  {
    id: 'rxn-synth',
    title: 'Formation of Water (Synthesis)',
    category: 'Synthesis',
    unbalanced: 'H2 + O2 -> H2O',
    balanced: '2 H2 + O2 -> 2 H2O',
    reactantsSummary: 'Hydrogen gas (H₂) + Oxygen gas (O₂)',
    productsSummary: 'Liquid/gaseous Water (H₂O)',
    explanation: 'Two diatomic elements combine into a single compound while conserving 4 H and 2 O atoms.',
  },
  {
    id: 'rxn-decomp',
    title: 'Thermal Decomposition of Limestone',
    category: 'Decomposition',
    unbalanced: 'CaCO3 -> CaO + CO2',
    balanced: 'CaCO3 -> CaO + CO2',
    reactantsSummary: 'Calcium carbonate (CaCO₃)',
    productsSummary: 'Calcium oxide (CaO) + Carbon dioxide (CO₂)',
    explanation: 'Heating splits one ionic carbonate into a metal oxide and carbon dioxide gas.',
  },
  {
    id: 'rxn-single-disp',
    title: 'Iron + Steam Displacement',
    category: 'Single Displacement',
    unbalanced: 'Fe + H2O -> Fe3O4 + H2',
    balanced: '3 Fe + 4 H2O -> Fe3O4 + 4 H2',
    reactantsSummary: 'Solid Iron (Fe) + Steam (H₂O)',
    productsSummary: 'Iron(II,III) oxide (Fe₃O₄) + Hydrogen gas (H₂)',
    explanation: 'Iron reduces water at elevated temperatures, displacing hydrogen gas.',
  },
  {
    id: 'rxn-double-disp',
    title: 'Silver Nitrate + Sodium Chloride',
    category: 'Double Displacement',
    unbalanced: 'AgNO3 + NaCl -> AgCl + NaNO3',
    balanced: 'AgNO3 + NaCl -> AgCl + NaNO3',
    reactantsSummary: 'Aqueous AgNO₃ + Aqueous NaCl',
    productsSummary: 'Solid AgCl precipitate + Aqueous NaNO₃',
    explanation: 'Cations and anions exchange partners, driving precipitation of insoluble AgCl.',
  },
  {
    id: 'rxn-combustion',
    title: 'Complete Combustion of Methane',
    category: 'Combustion',
    unbalanced: 'CH4 + O2 -> CO2 + H2O',
    balanced: 'CH4 + 2 O2 -> CO2 + 2 H2O',
    reactantsSummary: 'Methane (CH₄) + Excess Oxygen (O₂)',
    productsSummary: 'Carbon dioxide (CO₂) + Water vapor (H₂O)',
    explanation: 'Hydrocarbon oxidation with sufficient O₂ yields CO₂ and H₂O exothermically.',
  },
  {
    id: 'rxn-neutralisation',
    title: 'Sulfuric Acid + Sodium Hydroxide',
    category: 'Neutralisation',
    unbalanced: 'H2SO4 + NaOH -> Na2SO4 + H2O',
    balanced: 'H2SO4 + 2 NaOH -> Na2SO4 + 2 H2O',
    reactantsSummary: 'Sulfuric acid (H₂SO₄) + Sodium hydroxide (NaOH)',
    productsSummary: 'Sodium sulfate (Na₂SO₄) + Water (H₂O)',
    explanation: 'Diprotic H₂SO₄ donates two protons neutralized by two equivalents of OH⁻.',
  },
  {
    id: 'rxn-precip',
    title: 'Lead(II) Nitrate + Potassium Iodide',
    category: 'Precipitation',
    unbalanced: 'Pb(NO3)2 + KI -> PbI2 + KNO3',
    balanced: 'Pb(NO3)2 + 2 KI -> PbI2 + 2 KNO3',
    reactantsSummary: 'Colorless Pb(NO₃)₂(aq) + KI(aq)',
    productsSummary: 'Bright yellow PbI₂(s) precipitate + KNO₃(aq)',
    explanation: 'Mixing two soluble salts forms insoluble yellow lead(II) iodide crystals.',
  },
  {
    id: 'rxn-redox',
    title: 'Iron(III) Oxide + Carbon Monoxide (Smelting)',
    category: 'Redox',
    unbalanced: 'Fe2O3 + CO -> Fe + CO2',
    balanced: 'Fe2O3 + 3 CO -> 2 Fe + 3 CO2',
    reactantsSummary: 'Hematite (Fe₂O₃) + Carbon monoxide (CO)',
    productsSummary: 'Metallic Iron (Fe) + Carbon dioxide (CO₂)',
    explanation: 'Fe³⁺ is reduced to elemental Fe (0) while carbon in CO (+2) is oxidized to CO₂ (+4).',
  },
];

interface Fraction {
  num: bigint;
  den: bigint;
}

function absBig(n: bigint): bigint {
  return n < 0n ? -n : n;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

function makeFrac(num: bigint, den = 1n): Fraction {
  if (den === 0n) throw new Error('Division by zero');
  if (num === 0n) return { num: 0n, den: 1n };
  const sign = den < 0n ? -1n : 1n;
  const g = gcdBig(num, den);
  return { num: (num * sign) / g, den: absBig(den) / g };
}

function subFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den - b.num * a.den, a.den * b.den);
}

function mulFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.num, a.den * b.den);
}

function divFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den, a.den * b.num);
}

export interface AtomCountRow {
  element: string;
  reactantsCount: number;
  productsCount: number;
}

export type BalanceResult =
  | {
      ok: true;
      balancedEquation: string;
      reactants: Array<{ coeff: number; formula: string }>;
      products: Array<{ coeff: number; formula: string }>;
      atomCounts: AtomCountRow[];
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Exact rational-matrix chemical equation balancer for neutral molecular/ionic formulas
 * separated by '+' and '->' (or '='). Rejects ionic charge notation or ambiguous nullspaces cleanly.
 */
export function balanceChemicalEquation(rawEquation: string): BalanceResult {
  const cleaned = rawEquation.replace(/→/g, '->').replace(/=/g, '->').trim();
  const sides = cleaned.split('->');
  if (sides.length !== 2) {
    return { ok: false, error: 'Use a single "->" arrow separating reactants and products (e.g. Fe + O2 -> Fe2O3).' };
  }

  const stripLeadingCoeff = (term: string) => term.trim().replace(/^\d+\s*/, '');
  const leftTerms = sides[0].split('+').map(stripLeadingCoeff).filter(Boolean);
  const rightTerms = sides[1].split('+').map(stripLeadingCoeff).filter(Boolean);

  if (leftTerms.length === 0 || rightTerms.length === 0) {
    return { ok: false, error: 'Both reactant and product sides must contain at least one chemical formula.' };
  }

  if (/[+-]$|\^/.test(cleaned)) {
    return {
      ok: false,
      error: 'Charged half-reactions with superscripts/electrons are not supported by this neutral-formula balancer.',
    };
  }

  const allTerms = [...leftTerms, ...rightTerms];
  const parsedTerms: Array<Record<string, number>> = [];
  const elementSet = new Set<string>();

  for (const term of allTerms) {
    const parsed = parseChemicalFormula(term);
    if (!parsed.ok) {
      return { ok: false, error: `Invalid formula "${term}": ${parsed.error}` };
    }
    const map: Record<string, number> = {};
    for (const el of parsed.elements) {
      map[el.symbol] = el.count;
      elementSet.add(el.symbol);
    }
    parsedTerms.push(map);
  }

  const elements = Array.from(elementSet);
  const numCols = allTerms.length;
  const numRows = elements.length;

  // Build rational matrix M * x = 0: reactants positive, products negative
  const matrix: Fraction[][] = elements.map((sym) =>
    allTerms.map((_, colIdx) => {
      const count = BigInt(parsedTerms[colIdx][sym] ?? 0);
      return makeFrac(colIdx < leftTerms.length ? count : -count, 1n);
    }),
  );

  // Reduced Row Echelon Form (RREF)
  let pivotRow = 0;
  const pivotCols: number[] = [];
  for (let col = 0; col < numCols && pivotRow < numRows; col++) {
    let sel = -1;
    for (let r = pivotRow; r < numRows; r++) {
      if (matrix[r][col].num !== 0n) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue;

    [matrix[pivotRow], matrix[sel]] = [matrix[sel], matrix[pivotRow]];
    const pivotVal = matrix[pivotRow][col];
    for (let c = col; c < numCols; c++) {
      matrix[pivotRow][c] = divFrac(matrix[pivotRow][c], pivotVal);
    }
    for (let r = 0; r < numRows; r++) {
      if (r !== pivotRow && matrix[r][col].num !== 0n) {
        const factor = matrix[r][col];
        for (let c = col; c < numCols; c++) {
          matrix[r][c] = subFrac(matrix[r][c], mulFrac(factor, matrix[pivotRow][c]));
        }
      }
    }
    pivotCols.push(col);
    pivotRow += 1;
  }

  const freeCols = [];
  for (let c = 0; c < numCols; c++) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }

  if (freeCols.length === 0) {
    return {
      ok: false,
      error: 'No non-zero stoichiometric solution exists (check that both sides share the exact same elements).',
    };
  }
  if (freeCols.length > 1) {
    return {
      ok: false,
      error: 'Equation has multiple independent solutions (underdetermined system); enter a single elementary reaction.',
    };
  }

  // Solve with free variable = 1
  const freeCol = freeCols[0];
  const vec: Fraction[] = Array.from({ length: numCols }, () => makeFrac(0n, 1n));
  vec[freeCol] = makeFrac(1n, 1n);
  for (let r = 0; r < pivotCols.length; r++) {
    const pCol = pivotCols[r];
    vec[pCol] = makeFrac(-matrix[r][freeCol].num, matrix[r][freeCol].den);
  }

  // Scale fractions to smallest positive integers
  let lcmDen = 1n;
  for (const f of vec) {
    lcmDen = (lcmDen * f.den) / gcdBig(lcmDen, f.den);
  }
  let ints = vec.map((f) => (f.num * lcmDen) / f.den);
  if (ints[0] < 0n) ints = ints.map((v) => -v);

  if (ints.some((v) => v <= 0n)) {
    return {
      ok: false,
      error: 'Cannot balance with positive coefficients — verify reactant and product formulas.',
    };
  }

  let overallGcd = ints[0];
  for (const v of ints) overallGcd = gcdBig(overallGcd, v);
  const coeffs = ints.map((v) => Number(v / overallGcd));

  const reactants = leftTerms.map((formula, i) => ({ coeff: coeffs[i], formula }));
  const products = rightTerms.map((formula, i) => ({ coeff: coeffs[leftTerms.length + i], formula }));

  const formatSide = (items: Array<{ coeff: number; formula: string }>) =>
    items.map((it) => (it.coeff === 1 ? it.formula : `${it.coeff} ${it.formula}`)).join(' + ');

  const atomCounts: AtomCountRow[] = elements.map((sym) => {
    const rSum = reactants.reduce((acc, item, idx) => acc + item.coeff * (parsedTerms[idx][sym] ?? 0), 0);
    const pSum = products.reduce(
      (acc, item, idx) => acc + item.coeff * (parsedTerms[leftTerms.length + idx][sym] ?? 0),
      0,
    );
    return { element: sym, reactantsCount: rSum, productsCount: pSum };
  });

  return {
    ok: true,
    balancedEquation: `${formatSide(reactants)} -> ${formatSide(products)}`,
    reactants,
    products,
    atomCounts,
  };
}
