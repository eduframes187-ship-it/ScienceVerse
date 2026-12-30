import { type SolverBridgeResult, makeRef, runCalculatorHelper } from './solverFormatters.ts';

export function runBiologySolvers(norm: string, lower: string): SolverBridgeResult | null {
  // 15. Hardy-Weinberg Equilibrium (supports p, q, and q²; preserves negative & >1 validation errors)
  if (/\bhardy[-\s]*weinberg\b/i.test(lower)) {
    const q2Match = norm.match(/\bq\^?2\s*(?:=|:|is)?\s*(-?\d+(?:\.\d+)?)/i);
    const pMatch = norm.match(/\bp\s*(?:=|:|is)?\s*(-?\d+(?:\.\d+)?)/i);
    const qMatch = norm.match(/\bq\s*(?:=|:|is)?\s*(-?\d+(?:\.\d+)?)/i);

    if (q2Match) {
      return runCalculatorHelper('bio-hardy-weinberg', { mode: 'q2', value: q2Match[1] }, 'Hardy-Weinberg Equilibrium');
    }
    if (pMatch) {
      return runCalculatorHelper('bio-hardy-weinberg', { mode: 'p', value: pMatch[1] }, 'Hardy-Weinberg Equilibrium');
    }
    if (qMatch) {
      const qVal = Number(qMatch[1]);
      if (!Number.isFinite(qVal) || qVal < 0 || qVal > 1) {
        return {
          status: 'error',
          solverName: 'Hardy-Weinberg Equilibrium',
          subject: 'biology',
          error: 'Frequency must be between 0 and 1.',
          reference: makeRef(
            'Hardy-Weinberg Equilibrium',
            '/tools/calculators?subject=biology&calc=bio-hardy-weinberg',
            'Calculator',
            'biology',
          ),
        };
      }
      const pDerived = Number((1 - qVal).toFixed(10));
      return runCalculatorHelper(
        'bio-hardy-weinberg',
        { mode: 'p', value: String(pDerived) },
        'Hardy-Weinberg Equilibrium',
        [`Derive dominant allele frequency: p = 1 − q = 1 − ${qVal} = ${pDerived}`],
      );
    }

    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      return {
        status: 'missing-inputs',
        solverName: 'Hardy-Weinberg Equilibrium Calculator',
        subject: 'biology',
        missingFields: ['Allele frequency p (0–1), recessive allele frequency q (0–1), or q² (0–1)'],
        message: 'Provide p, q, or q² (between 0 and 1).',
        reference: makeRef(
          'Hardy-Weinberg Equilibrium',
          '/tools/calculators?subject=biology&calc=bio-hardy-weinberg',
          'Calculator',
          'biology',
        ),
      };
    }
  }

  return null;
}
