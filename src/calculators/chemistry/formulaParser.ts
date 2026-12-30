import { ELEMENT_BY_SYMBOL } from '../../data/periodicTable.ts';

export interface FormulaElementCount {
  symbol: string;
  name: string;
  count: number;
  atomicMass: number;
  subtotalMass: number;
}

export type FormulaParseResult =
  | {
      ok: true;
      totalMass: number;
      elements: FormulaElementCount[];
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Parses standard chemical formulas with nested parentheses and hydrate adducts,
 * e.g. H2O, C6H12O6, Ca(OH)2, Fe2(SO4)3, CuSO4·5H2O, Na2CO3•10H2O, MgSO4*7H2O.
 */
function parseFormulaSegment(formula: string): { ok: true; counts: Record<string, number> } | { ok: false; error: string } {
  if (!formula) {
    return { ok: false, error: 'Formula segment cannot be empty.' };
  }

  let idx = 0;

  function parseGroup(): Record<string, number> | string {
    const counts: Record<string, number> = {};

    while (idx < formula.length) {
      const ch = formula[idx];

      if (ch === ')' || ch === ']') {
        return counts;
      }

      if (ch === '(' || ch === '[') {
        const closing = ch === '(' ? ')' : ']';
        idx += 1;
        const inner = parseGroup();
        if (typeof inner === 'string') return inner;
        if (idx >= formula.length || formula[idx] !== closing) {
          return `Unclosed "${ch}" bracket in formula.`;
        }
        if (Object.keys(inner).length === 0) {
          return `Empty "${ch}${closing}" group is not allowed in chemical formulas.`;
        }
        idx += 1;
        const mult = parseMultiplier();
        if (typeof mult === 'string') return mult;
        for (const [sym, cnt] of Object.entries(inner)) {
          counts[sym] = (counts[sym] ?? 0) + cnt * mult;
        }
        continue;
      }

      if (ch >= 'A' && ch <= 'Z') {
        let sym = ch;
        idx += 1;
        while (idx < formula.length && formula[idx] >= 'a' && formula[idx] <= 'z') {
          sym += formula[idx];
          idx += 1;
        }
        if (!ELEMENT_BY_SYMBOL[sym]) {
          return `Unknown element symbol "${sym}". Check capitalization (e.g., NaCl, Fe2O3).`;
        }
        const mult = parseMultiplier();
        if (typeof mult === 'string') return mult;
        counts[sym] = (counts[sym] ?? 0) + mult;
        continue;
      }

      return `Unexpected character "${ch}" at position ${idx + 1}.`;
    }

    return counts;
  }

  function parseMultiplier(): number | string {
    const start = idx;
    while (idx < formula.length && formula[idx] >= '0' && formula[idx] <= '9') {
      idx += 1;
    }
    if (idx === start) return 1;
    const parsed = Number(formula.slice(start, idx));
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return `Subscript multiplier must be a positive integer greater than 0 (found "${formula.slice(start, idx)}").`;
    }
    return parsed;
  }

  const result = parseGroup();
  if (typeof result === 'string') {
    return { ok: false, error: result };
  }
  if (idx < formula.length) {
    return { ok: false, error: `Unexpected closing bracket "${formula[idx]}".` };
  }
  if (Object.keys(result).length === 0) {
    return { ok: false, error: 'Formula must contain at least one valid chemical element.' };
  }

  return { ok: true, counts: result };
}

export function parseChemicalFormula(rawFormula: string): FormulaParseResult {
  const formula = rawFormula.trim().replace(/\s+/g, '');
  if (!formula) {
    return { ok: false, error: 'Please enter a chemical formula such as H2O, C6H12O6, or CuSO4·5H2O.' };
  }

  const segments = formula.split(/[·•*]/);
  if (segments.some((s) => s.length === 0)) {
    return {
      ok: false,
      error: `Invalid hydrate notation "${rawFormula.trim()}". Use format like CuSO4·5H2O without empty adduct segments.`,
    };
  }

  const combinedCounts: Record<string, number> = {};

  for (const segment of segments) {
    const leadingMatch = segment.match(/^(\d+)(.+)$/);
    let multiplier = 1;
    let body = segment;

    if (leadingMatch) {
      if (segments.length === 1) {
        return {
          ok: false,
          error: `Unexpected leading coefficient "${leadingMatch[1]}" in chemical formula "${segment}".`,
        };
      }
      const parsedMult = Number(leadingMatch[1]);
      if (!Number.isInteger(parsedMult) || parsedMult <= 0) {
        return {
          ok: false,
          error: `Hydrate multiplier must be a positive integer greater than 0 (found "${leadingMatch[1]}" in "${segment}").`,
        };
      }
      multiplier = parsedMult;
      body = leadingMatch[2];
    }

    const parsedSeg = parseFormulaSegment(body);
    if (!parsedSeg.ok) return parsedSeg;

    for (const [sym, cnt] of Object.entries(parsedSeg.counts)) {
      combinedCounts[sym] = (combinedCounts[sym] ?? 0) + cnt * multiplier;
    }
  }

  const entries = Object.entries(combinedCounts);
  if (entries.length === 0) {
    return { ok: false, error: 'Formula must contain at least one valid chemical element.' };
  }

  let totalMass = 0;
  const elements: FormulaElementCount[] = entries.map(([symbol, count]) => {
    const el = ELEMENT_BY_SYMBOL[symbol];
    const subtotalMass = el.atomicMass * count;
    totalMass += subtotalMass;
    return {
      symbol,
      name: el.name,
      count,
      atomicMass: el.atomicMass,
      subtotalMass,
    };
  });

  if (!Number.isFinite(totalMass)) {
    return { ok: false, error: 'Calculated molar mass exceeds finite numerical limits.' };
  }

  return { ok: true, totalMass, elements };
}
