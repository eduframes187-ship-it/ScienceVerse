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
 * Parses standard chemical formulas with nested parentheses, e.g. H2O, C6H12O6, Ca(OH)2, Fe2(SO4)3.
 */
export function parseChemicalFormula(rawFormula: string): FormulaParseResult {
  const formula = rawFormula.trim().replace(/\s+/g, '');
  if (!formula) {
    return { ok: false, error: 'Please enter a chemical formula such as H2O or C6H12O6.' };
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
        idx += 1;
        const mult = parseMultiplier();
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
        counts[sym] = (counts[sym] ?? 0) + mult;
        continue;
      }

      return `Unexpected character "${ch}" at position ${idx + 1}.`;
    }

    return counts;
  }

  function parseMultiplier(): number {
    const start = idx;
    while (idx < formula.length && formula[idx] >= '0' && formula[idx] <= '9') {
      idx += 1;
    }
    if (idx === start) return 1;
    const parsed = Number(formula.slice(start, idx));
    return parsed > 0 ? parsed : 1;
  }

  const result = parseGroup();
  if (typeof result === 'string') {
    return { ok: false, error: result };
  }
  if (idx < formula.length) {
    return { ok: false, error: `Unexpected closing bracket "${formula[idx]}".` };
  }

  const entries = Object.entries(result);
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

  return { ok: true, totalMass, elements };
}
