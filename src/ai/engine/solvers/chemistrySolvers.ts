import { parseChemicalFormula } from '../../../calculators/chemistry/formulaParser.ts';
import { balanceChemicalEquation } from '../../../simulations/reactionBalancer.ts';
import { lookupValidatedMixture } from '../../../simulations/reactions/reactionLabDatabase.ts';
import { normalizeSubscriptsOnly } from '../knowledgeRetriever.ts';
import {
  type ConvertedQuantity,
  SCI_NUM,
  extractConcWithUnitM,
  extractKelvinTemp,
  extractLabeledSciNumber,
  extractStrictEqualsNumber,
  extractTimeSeconds,
  extractUnitNumber,
  parseSciLiteral,
} from './quantityExtractors.ts';
import {
  type SolverBridgeResult,
  makeCalcIdRef,
  makeRef,
  runCalculatorHelper,
} from './solverFormatters.ts';

const SUBSTANCE_PATTERNS: Array<{ id: string; regex: RegExp }> = [
  { id: 'na', regex: /\b(?:sodium|metallic sodium|na)\b/i },
  { id: 'h2o', regex: /\b(?:water|distilled water|h2o)\b/i },
  { id: 'hcl', regex: /\b(?:hydrochloric acid|hcl)\b/i },
  { id: 'naoh', regex: /\b(?:sodium hydroxide|naoh)\b/i },
  { id: 'cuso4', regex: /\b(?:copper\(ii\)\s*sulfate|copper sulfate|cuso4)\b/i },
  { id: 'fe', regex: /\b(?:iron|fe)\b/i },
  { id: 'zn', regex: /\b(?:zinc|zn)\b/i },
  { id: 'caco3', regex: /\b(?:calcium carbonate|caco3)\b/i },
  { id: 'mg', regex: /\b(?:magnesium|mg)\b/i },
  { id: 'agno3', regex: /\b(?:silver nitrate|agno3)\b/i },
  { id: 'nacl', regex: /\b(?:sodium chloride|nacl)\b/i },
  { id: 'ki', regex: /\b(?:potassium iodide|ki)\b/i },
  { id: 'nh4cl', regex: /\b(?:ammonium chloride|nh4cl)\b/i },
  { id: 'h2o2', regex: /\b(?:hydrogen peroxide|h2o2)\b/i },
];

export function extractCandidateEquation(raw: string): string | null {
  const cleaned = normalizeSubscriptsOnly(raw)
    .replace(/\$/g, '')
    .replace(/\\rightarrow|\\longrightarrow|\\to/g, '->')
    .replace(/_\{?([0-9]+)\}?/g, '$1')
    .replace(/^(?:explain|balance|please balance|solve)\s+(?:the\s+)?(?:chemical\s+)?(?:equation\s*:?)?\s*/i, '')
    .replace(/\s+stoichiometry\.?$/i, '')
    .trim();

  const eqMatch = cleaned.match(/([A-Za-z0-9()[\]\s+]+(?:->|→|=>|=)[A-Za-z0-9()[\]\s+]+)/);
  if (!eqMatch) return null;

  const candidate = eqMatch[1]
    .replace(/→|=>|=/g, '->')
    .replace(/\b\d+\s+(?=[A-Z])/g, '')
    .trim();

  const [lhs, rhs] = candidate.split('->').map((s) => s.trim());
  if (!lhs || !rhs) return null;
  if (!/[A-Z]/.test(raw) && !/\b(?:h2|o2|co2|h2o|nacl|hcl|fe|cu|zn|ch4|ca)\b/i.test(raw)) return null;

  return `${lhs} -> ${rhs}`;
}

export function extractCandidateFormulaForMolarMass(raw: string): string | null {
  const directMatch = raw.match(
    /(?:molar\s+mass|molecular\s+mass|molecular\s+weight|formula\s+mass)\s*(?:of|for|:)?\s*([A-Za-z0-9()[\]₀₁₂₃₄₅₆₇₈₉]+(?:\s*[·•.*]\s*[A-Za-z0-9()[\]₀₁₂₃₄₅₆₇₈₉]+)*)/i,
  );
  if (directMatch) {
    return normalizeSubscriptsOnly(directMatch[1]).replace(/\s+/g, '');
  }
  const reverseMatch = raw.match(
    /\b([A-Z][a-z]?(?:[A-Za-z0-9()[\]₀₁₂₃₄₅₆₇₈₉])*(?:[·•.*]\s*[A-Za-z0-9()[\]₀₁₂₃₄₅₆₇₈₉]+)*)\s+molar\s+mass\b/,
  );
  if (reverseMatch) {
    return normalizeSubscriptsOnly(reverseMatch[1]).replace(/\s+/g, '');
  }
  return null;
}

/**
 * Safely computes molar mass for standard formulas AND dot-separated hydrates (e.g. CuSO4·5H2O)
 * using the verified IUPAC formulaParser per segment. Never truncates dot adducts to anhydrous formulas.
 */
export function solveHydrateOrFormulaMass(rawFormula: string): SolverBridgeResult {
  const calcRef = makeRef(
    'Molecular Mass Calculator',
    '/tools/calculators?subject=chemistry&calc=chem-molecular-mass',
    'Calculator',
    'chemistry',
  );

  const hasHydrateDot = /[·•.*]/.test(rawFormula);
  if (!hasHydrateDot) {
    const parsed = parseChemicalFormula(rawFormula);
    if (!parsed.ok) {
      return {
        status: 'error',
        solverName: 'Molecular Mass Calculator',
        subject: 'chemistry',
        error: parsed.error,
        reference: calcRef,
      };
    }
    return runCalculatorHelper('chem-molecular-mass', { formula: rawFormula }, 'Molecular Mass Calculator');
  }

  const segments = rawFormula.split(/[·•.*]/);
  if (segments.some((s) => !s.trim())) {
    return {
      status: 'error',
      solverName: 'Molecular Mass Calculator',
      subject: 'chemistry',
      error: `Invalid hydrate notation "${rawFormula}". Use format like CuSO4·5H2O.`,
      reference: calcRef,
    };
  }

  let totalMass = 0;
  const combinedCounts: Record<string, { name: string; count: number; atomicMass: number; subtotalMass: number }> = {};
  const steps: string[] = [];

  for (const seg of segments) {
    const match = seg.trim().match(/^(\d*)([A-Za-z([].*)$/);
    if (!match) {
      return {
        status: 'error',
        solverName: 'Molecular Mass Calculator',
        subject: 'chemistry',
        error: `Unsupported hydrate segment "${seg}" in "${rawFormula}".`,
        reference: calcRef,
      };
    }
    const mult = match[1] ? Number(match[1]) : 1;
    if (!Number.isInteger(mult) || mult <= 0) {
      return {
        status: 'error',
        solverName: 'Molecular Mass Calculator',
        subject: 'chemistry',
        error: `Invalid stoichiometric multiplier in hydrate segment "${seg}".`,
        reference: calcRef,
      };
    }
    const subParsed = parseChemicalFormula(match[2]);
    if (!subParsed.ok) {
      return {
        status: 'error',
        solverName: 'Molecular Mass Calculator',
        subject: 'chemistry',
        error: subParsed.error,
        reference: calcRef,
      };
    }
    const segMass = subParsed.totalMass * mult;
    totalMass += segMass;
    steps.push(
      `${mult === 1 ? '' : `${mult} × `}${match[2]}: ${
        mult === 1 ? subParsed.totalMass.toFixed(3) : `${mult} × ${subParsed.totalMass.toFixed(3)} = ${segMass.toFixed(3)}`
      } g/mol`,
    );

    for (const el of subParsed.elements) {
      const prev = combinedCounts[el.symbol];
      if (prev) {
        prev.count += el.count * mult;
        prev.subtotalMass += el.subtotalMass * mult;
      } else {
        combinedCounts[el.symbol] = {
          name: el.name,
          count: el.count * mult,
          atomicMass: el.atomicMass,
          subtotalMass: el.subtotalMass * mult,
        };
      }
    }
  }

  return {
    status: 'solved',
    solverName: 'Molecular Mass Calculator (Hydrate Breakdown)',
    subject: 'chemistry',
    outputs: [
      { label: 'Molar Mass (M)', value: totalMass.toFixed(3), unit: 'g/mol', highlight: true } as {
        label: string;
        value: string;
        unit?: string;
      },
      ...Object.entries(combinedCounts).map(([sym, info]) => ({
        label: `${info.name} (${sym} × ${info.count})`,
        value: info.subtotalMass.toFixed(3),
        unit: 'g/mol',
      })),
    ],
    steps: [...steps, `Total hydrated molar mass = ${totalMass.toFixed(3)} g/mol`],
    summary: `Total molar mass of hydrate ${rawFormula} is ${totalMass.toFixed(3)} g/mol.`,
    reference: calcRef,
  };
}

export function solveElectrochemistry(norm: string, lower: string): SolverBridgeResult | null {
  const hasElectroCue =
    /\b(?:electrochem(?:istry|ical)|nernst|cell\s+potential|electrode\s+potential|reduction\s+potential|e°?\s*cell|e\^?0_?cell|cathode|anode|galvanic|voltaic|faraday)\b/i.test(
      lower,
    );
  if (!hasElectroCue) return null;

  const ref = makeRef(
    'Electrochemistry Calculator',
    '/tools/calculators?subject=chemistry&calc=chem-electrochemistry',
    'Calculator',
    'chemistry',
  );
  const hasComputeOrNum = /\d/.test(lower) || /\b(?:calculate|find|compute|solve)\b/i.test(lower);

  const eCathode = extractLabeledSciNumber(
    norm,
    'e°?\\s*(?:cathode|cath)|cathode(?:\\s+std\\.?)?(?:\\s+reduction)?\\s*(?:potential)?',
  );
  const eAnode = extractLabeledSciNumber(
    norm,
    'e°?\\s*(?:anode|an)|anode(?:\\s+std\\.?)?(?:\\s+reduction)?\\s*(?:potential)?',
  );
  const hasOxidationCue = /\boxidation\s+potential\b/i.test(lower);

  if (/\bcathode\b|\banode\b/i.test(lower) && hasOxidationCue && (eCathode !== null || eAnode !== null)) {
    return {
      status: 'error',
      solverName: 'Electrochemistry Calculator',
      subject: 'chemistry',
      error:
        'Electrochemistry Calculator uses standard REDUCTION potentials vs. SHE at both electrodes (E°cell = E°cathode − E°anode). Convert any oxidation potential by reversing its sign to a reduction potential before entering it.',
      reference: ref,
    };
  }

  const wantsNernst = /\bnernst\b/i.test(lower) || (/\bQ\s*(?:=|:|is)?\s*[-+]?\d/i.test(norm) && !/\bQc\b/i.test(norm));
  const wantsEq = !wantsNernst && /\b(?:equilibrium\s+constant|ln\s*k|log\s*10?\s*k|find\s+k|calculate\s+k|compute\s+k)\b/i.test(lower);
  const wantsGibbs = !wantsNernst && !wantsEq && /(?:\bgibbs\b|\bdelta\s*g\b|ΔG°?(?![A-Za-z]))/i.test(lower);
  const wantsCell = /\bcathode\b|\banode\b/i.test(lower) || (!wantsNernst && !wantsEq && !wantsGibbs);

  const eCellLabeled = extractLabeledSciNumber(
    norm,
    'e°?\\s*cell|e\\^?0_?cell|standard\\s+cell\\s+potential|e°|e0',
  );
  const nVal =
    extractLabeledSciNumber(norm, '\\belectrons?(?:\\s+transferred)?\\b') ??
    extractStrictEqualsNumber(norm, '\\bn\\b');
  const qVal =
    extractLabeledSciNumber(norm, '\\breaction\\s+quotient\\b') ??
    extractStrictEqualsNumber(norm, '\\bQ\\b');
  const tQty = extractKelvinTemp(norm, 'temperature|\\bT\\b') ?? extractKelvinTemp(norm);

  if (wantsCell && eCathode !== null && eAnode !== null) {
    return runCalculatorHelper(
      'chem-electrochemistry',
      { mode: 'cell', eCathode: String(eCathode), eAnode: String(eAnode) },
      'Electrochemistry Calculator',
    );
  }

  if (wantsGibbs) {
    if (eCellLabeled !== null && nVal !== null) {
      return runCalculatorHelper(
        'chem-electrochemistry',
        { mode: 'gibbs', eCellInput: String(eCellLabeled), electrons: String(nVal) },
        'Electrochemistry Calculator',
      );
    }
    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (eCellLabeled === null) missing.push('Standard cell potential E°cell (V)');
      if (nVal === null) missing.push('Moles of electrons transferred n (positive integer)');
      return {
        status: 'missing-inputs',
        solverName: 'Electrochemistry Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For $\\Delta G^\\circ = -nFE^\\circ_{\\text{cell}}$, provide standard cell potential ($E^\\circ_{\\text{cell}}$ in V) and electrons transferred ($n$).',
        reference: makeCalcIdRef('chem-electrochemistry', 'Electrochemistry Calculator', 'chemistry', 'gibbs'),
      };
    }
  }

  if (wantsEq) {
    if (eCellLabeled !== null && nVal !== null && tQty) {
      const steps = tQty.conversionNote ? [tQty.conversionNote] : [];
      return runCalculatorHelper(
        'chem-electrochemistry',
        {
          mode: 'eq',
          eCellInput: String(eCellLabeled),
          electrons: String(nVal),
          tempK: String(tQty.value),
        },
        'Electrochemistry Calculator',
        steps,
      );
    }
    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (eCellLabeled === null) missing.push('Standard cell potential E°cell (V)');
      if (nVal === null) missing.push('Moles of electrons transferred n (positive integer)');
      if (!tQty) missing.push('Absolute temperature T (K or °C)');
      return {
        status: 'missing-inputs',
        solverName: 'Electrochemistry Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'To compute electrochemical equilibrium constant ($\\ln K = nFE^\\circ / RT$), provide $E^\\circ_{\\text{cell}}$, $n$, and temperature $T$.',
        reference: makeCalcIdRef('chem-electrochemistry', 'Electrochemistry Calculator', 'chemistry', 'eq'),
      };
    }
  }

  if (wantsNernst) {
    if (eCellLabeled !== null && nVal !== null && tQty && qVal !== null) {
      const steps = tQty.conversionNote ? [tQty.conversionNote] : [];
      return runCalculatorHelper(
        'chem-electrochemistry',
        {
          mode: 'nernst',
          eCellInput: String(eCellLabeled),
          electrons: String(nVal),
          tempK: String(tQty.value),
          reactionQ: String(qVal),
        },
        'Electrochemistry Calculator',
        steps,
      );
    }
    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (eCellLabeled === null) missing.push('Standard potential E° (V)');
      if (nVal === null) missing.push('Electrons transferred n (positive integer)');
      if (!tQty) missing.push('Temperature T (K or °C)');
      if (qVal === null) missing.push('Reaction quotient Q (> 0)');
      return {
        status: 'missing-inputs',
        solverName: 'Electrochemistry Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For the Nernst equation ($E = E^\\circ - \\frac{RT}{nF}\\ln Q$), provide $E^\\circ$ (V), $n$, temperature $T$, and reaction quotient $Q$.',
        reference: makeCalcIdRef('chem-electrochemistry', 'Electrochemistry Calculator', 'chemistry', 'nernst'),
      };
    }
  }

  if (hasComputeOrNum) {
    const missing: string[] = [];
    if (eCathode === null) missing.push('Cathode standard reduction potential E°cathode (V)');
    if (eAnode === null) missing.push('Anode standard reduction potential E°anode (V)');
    return {
      status: 'missing-inputs',
      solverName: 'Electrochemistry Calculator',
      subject: 'chemistry',
      missingFields: missing,
      message: 'Provide both cathode and anode standard reduction potentials vs. SHE ($E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$), or specify $\\Delta G^\\circ$, $\\ln K$, or Nernst $Q$.',
      reference: ref,
    };
  }
  return null;
}

export function solveBufferPh(norm: string, lower: string): SolverBridgeResult | null {
  const hasBufferKeyword =
    /\b(?:acetate buffer|phosphate buffer|ammonia buffer|buffer solution|buffers?|henderson[- ]?hasselbalch|buffered)\b/i.test(
      lower,
    );
  const hasConjugatePair =
    (/conjugate\s+base/i.test(lower) && /(?:conjugate|weak)\s+acid|\[ha\]/i.test(lower)) ||
    (/\[a-\]/i.test(lower) && /\[ha\]/i.test(lower)) ||
    (/\bacetic\s+acid\b/i.test(lower) && /\b(?:sodium\s+)?acetate\b/i.test(lower)) ||
    (/\bformic\s+acid\b/i.test(lower) && /\b(?:sodium\s+)?formate\b/i.test(lower)) ||
    (/\b(?:nh3|ammonia)\b/i.test(lower) && /\b(?:nh4\+|ammonium)\b/i.test(lower));

  if (!hasBufferKeyword && !hasConjugatePair) return null;

  const hasComputeOrNum = /\d/.test(lower) || /\b(?:calculate|find|compute|solve)\b/i.test(lower);
  if (!hasComputeOrNum) return null;

  const ref = makeRef(
    'Buffer pH Calculator',
    '/tools/calculators?subject=chemistry&calc=chem-buffer-ph',
    'Calculator',
    'chemistry',
  );

  const pkaVal = extractLabeledSciNumber(norm, '\\bpka\\b');
  const kaVal = pkaVal === null ? extractLabeledSciNumber(norm, '\\bka\\b') : null;
  const targetPh = extractLabeledSciNumber(norm, 'target\\s*ph|\\bpH\\b');
  const baseConc = extractConcWithUnitM(
    norm,
    '\\[A-\\]|conjugate\\s+base(?:\\s+conc(?:entration)?)?|(?:sodium\\s+)?acetate(?:\\s+conc(?:entration)?)?|base\\s+conc(?:entration)?',
  );
  const acidConc = extractConcWithUnitM(
    norm,
    '\\[HA\\]|weak\\s+acid(?:\\s+conc(?:entration)?)?|acetic\\s+acid(?:\\s+conc(?:entration)?)?|acid\\s+conc(?:entration)?',
  );

  const steps: string[] = [baseConc?.conversionNote, acidConc?.conversionNote].filter((s): s is string => Boolean(s));

  const wantsRequiredBase =
    /\b(?:required|find|calculate|solve(?:\s+for)?)\s+(?:conjugate\s+base\b|\[a-\])/i.test(lower) ||
    (targetPh !== null && acidConc !== null && baseConc === null && !/\bpH\s+of\b/i.test(lower));
  const wantsRequiredAcid =
    /\b(?:required|find|calculate|solve(?:\s+for)?)\s+(?:weak\s+acid\b|\[ha\])/i.test(lower) ||
    (targetPh !== null && baseConc !== null && acidConc === null && !/\bpH\s+of\b/i.test(lower));

  let resolvedPka = pkaVal;
  if (resolvedPka === null && kaVal !== null && (wantsRequiredBase || wantsRequiredAcid)) {
    if (kaVal <= 0) {
      return {
        status: 'error',
        solverName: 'Buffer pH Calculator',
        subject: 'chemistry',
        error: 'Acid Dissociation Constant (Kₐ) must be greater than 0.',
        reference: ref,
      };
    }
    resolvedPka = -Math.log10(kaVal);
    steps.push(`Convert Kₐ to pKₐ: pKₐ = −log₁₀(${kaVal}) = ${resolvedPka.toFixed(3)}`);
  }

  if (wantsRequiredBase) {
    if (resolvedPka !== null && targetPh !== null && acidConc) {
      return runCalculatorHelper(
        'chem-buffer-ph',
        {
          mode: 'base',
          pka: String(resolvedPka),
          targetPh: String(targetPh),
          concUnit: 'mol/L',
          acidConc: String(acidConc.value),
        },
        'Buffer pH Calculator',
        steps,
      );
    }
    const missing: string[] = [];
    if (resolvedPka === null) missing.push('Weak acid pKa (or Ka)');
    if (targetPh === null) missing.push('Target buffer pH');
    if (!acidConc) missing.push('Weak acid concentration [HA] (mol/L or M)');
    return {
      status: 'missing-inputs',
      solverName: 'Buffer pH Calculator',
      subject: 'chemistry',
      missingFields: missing,
      message: 'To solve for required conjugate base $[A^-]$, provide $pK_a$ (or $K_a$), target pH, and weak acid $[HA]$.',
      reference: makeCalcIdRef('chem-buffer-ph', 'Buffer pH Calculator', 'chemistry', 'base'),
    };
  }

  if (wantsRequiredAcid) {
    if (resolvedPka !== null && targetPh !== null && baseConc) {
      return runCalculatorHelper(
        'chem-buffer-ph',
        {
          mode: 'acid',
          pka: String(resolvedPka),
          targetPh: String(targetPh),
          concUnit: 'mol/L',
          baseConc: String(baseConc.value),
        },
        'Buffer pH Calculator',
        steps,
      );
    }
    const missing: string[] = [];
    if (resolvedPka === null) missing.push('Weak acid pKa (or Ka)');
    if (targetPh === null) missing.push('Target buffer pH');
    if (!baseConc) missing.push('Conjugate base concentration [A⁻] (mol/L or M)');
    return {
      status: 'missing-inputs',
      solverName: 'Buffer pH Calculator',
      subject: 'chemistry',
      missingFields: missing,
      message: 'To solve for required weak acid $[HA]$, provide $pK_a$ (or $K_a$), target pH, and conjugate base $[A^-]$.',
      reference: makeCalcIdRef('chem-buffer-ph', 'Buffer pH Calculator', 'chemistry', 'acid'),
    };
  }

  if (pkaVal !== null && baseConc && acidConc) {
    return runCalculatorHelper(
      'chem-buffer-ph',
      {
        mode: 'pka',
        pka: String(pkaVal),
        concUnit: 'mol/L',
        baseConc: String(baseConc.value),
        acidConc: String(acidConc.value),
      },
      'Buffer pH Calculator',
      steps,
    );
  }

  if (kaVal !== null && baseConc && acidConc) {
    return runCalculatorHelper(
      'chem-buffer-ph',
      {
        mode: 'ka',
        ka: String(kaVal),
        concUnit: 'mol/L',
        baseConc: String(baseConc.value),
        acidConc: String(acidConc.value),
      },
      'Buffer pH Calculator',
      steps,
    );
  }

  const missing: string[] = [];
  if (pkaVal === null && kaVal === null) missing.push('Weak acid pKa or Ka');
  if (!baseConc) missing.push('Conjugate base concentration [A⁻] (mol/L, M, or mM)');
  if (!acidConc) missing.push('Weak acid concentration [HA] (mol/L, M, or mM)');
  return {
    status: 'missing-inputs',
    solverName: 'Buffer pH Calculator',
    subject: 'chemistry',
    missingFields: missing,
    message:
      'For Henderson–Hasselbalch buffer pH ($\\mathrm{pH} = \\mathrm{p}K_a + \\log_{10}([A^-]/[HA])$), provide $pK_a$ (or $K_a$), conjugate base $[A^-]$, and weak acid $[HA]$.',
    reference: ref,
  };
}

export function solveEquilibrium(norm: string, lower: string): SolverBridgeResult | null {
  if (/\bhardy[-\s]*weinberg\b/i.test(lower)) return null;

  const hasKineticsOverride =
    /\b(?:kinetics|integrated\s+rate|half[-\s]?life|rate\s+law|arrhenius|(?:zero(?:th)?|first|second|0th|1st|2nd)[-\s]?order)\b/i.test(
      lower,
    ) || /\bk\s*(?:=|:)\s*-?\d/i.test(lower);
  const hasIceCue =
    /\bice\s+table\b/i.test(lower) ||
    (!hasKineticsOverride &&
      /(?:\[A\]0|\bA0\b|\binit(?:ial)?\s*\[?A\]?)/i.test(norm) &&
      /(?:\[B\]0|\bB0\b|\bK_?c\b|\bequilibrium\b|<->|⇌)/i.test(norm));
  const hasQcCue = /\bq_?c\b|\breaction\s+quotient\b/i.test(lower);
  const hasKcCue = /\bk_?c\b|\bequilibrium\s+constant\b|\bchemical\s+equilibrium\b/i.test(lower);
  const hasGibbsEqCue =
    /(?:\bgibbs\b|\bdelta\s*g\b|ΔG°?(?![A-Za-z]))/i.test(lower) &&
    /\b(?:equilibrium|find\s+k\b|calculate\s+k\b|compute\s+k\b|k\s+from)\b/i.test(lower);

  if (!hasIceCue && !hasQcCue && !hasKcCue && !hasGibbsEqCue) return null;

  const hasComputeOrNum = /\d/.test(lower) || /\b(?:calculate|find|compute|solve)\b/i.test(lower);

  if (hasIceCue) {
    const initA = extractConcWithUnitM(norm, '\\[A\\]0|\\bA0\\b|initial\\s*\\[?A\\]?0?');
    const initB = extractConcWithUnitM(norm, '\\[B\\]0|\\bB0\\b|initial\\s*\\[?B\\]?0?');
    const iceKc = extractLabeledSciNumber(norm, '\\bK_?c\\b|equilibrium\\s+constant');

    if (initA && initB && iceKc !== null) {
      const steps = [initA.conversionNote, initB.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'chem-equilibrium',
        {
          mode: 'ice',
          initA: String(initA.value),
          initB: String(initB.value),
          iceKc: String(iceKc),
        },
        'Chemical Equilibrium Calculator',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (!initA) missing.push('Initial concentration [A]₀ (mol/L or M) for 1:1 A ⇌ B');
      if (!initB) missing.push('Initial concentration [B]₀ (mol/L or M, e.g. [B]₀ = 0 M)');
      if (iceKc === null) missing.push('Equilibrium constant Kc (> 0)');
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Equilibrium Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For the simplified 1:1 ICE model ($A \\rightleftharpoons B$), provide $[A]_0$, $[B]_0$, and $K_c$.',
        reference: makeCalcIdRef('chem-equilibrium', 'Chemical Equilibrium Calculator', 'chemistry', 'ice'),
      };
    }
    return null;
  }

  if (hasGibbsEqCue) {
    const dgUnitMatch = norm.match(
      new RegExp(`(?:delta\\s*g°?|ΔG°?|gibbs)\\s*(?:=|:|is|of)?\\s*${SCI_NUM}\\s*(kJ\\/mol|J\\/mol)\\b`, 'i'),
    );
    const tQty = extractKelvinTemp(norm, 'temperature|\\bT\\b') ?? extractKelvinTemp(norm);

    if (dgUnitMatch && tQty) {
      const dgVal = parseSciLiteral(dgUnitMatch[1]);
      if (dgVal !== null) {
        const dgUnit = dgUnitMatch[2].toLowerCase().startsWith('kj') ? 'kJ/mol' : 'J/mol';
        const steps = tQty.conversionNote ? [tQty.conversionNote] : [];
        return runCalculatorHelper(
          'chem-equilibrium',
          { mode: 'gibbs', deltaG: String(dgVal), deltaGUnit: dgUnit, tempK: String(tQty.value) },
          'Chemical Equilibrium Calculator',
          steps,
        );
      }
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (!dgUnitMatch) missing.push('Standard Gibbs free energy change ΔG° with unit (kJ/mol or J/mol)');
      if (!tQty) missing.push('Absolute temperature T (K or °C)');
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Equilibrium Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'To compute $K = \\exp(-\\Delta G^\\circ / RT)$, provide $\\Delta G^\\circ$ (with kJ/mol or J/mol units) and temperature $T$.',
        reference: makeCalcIdRef('chem-equilibrium', 'Chemical Equilibrium Calculator', 'chemistry', 'gibbs'),
      };
    }
    return null;
  }

  // Mode A (Kc) or Mode B (Qc) for 4-species mass-action expression aA + bB ⇌ cC + dD
  const isQc = hasQcCue;
  const concA = extractConcWithUnitM(norm, '\\[A\\](?:eq)?');
  const concB = extractConcWithUnitM(norm, '\\[B\\](?:eq)?');
  const concC = extractConcWithUnitM(norm, '\\[C\\](?:eq)?');
  const concD = extractConcWithUnitM(norm, '\\[D\\](?:eq)?');

  const coeffA = extractStrictEqualsNumber(norm, '\\bcoeff(?:icient)?\\s*A\\b|\\ba\\b', false);
  const coeffB = extractStrictEqualsNumber(norm, '\\bcoeff(?:icient)?\\s*B\\b|\\bb\\b', false);
  const coeffC = extractStrictEqualsNumber(norm, '\\bcoeff(?:icient)?\\s*C\\b|\\bc\\b', false);
  const coeffD = extractStrictEqualsNumber(norm, '\\bcoeff(?:icient)?\\s*D\\b|\\bd\\b', false);
  const knownKc = isQc ? extractStrictEqualsNumber(norm, '\\bK_?c\\b|reference\\s+K_?c') : null;

  if (concA && concB && concC && concD && coeffA !== null && coeffB !== null && coeffC !== null && coeffD !== null) {
    const steps = [concA.conversionNote, concB.conversionNote, concC.conversionNote, concD.conversionNote].filter(
      (s): s is string => Boolean(s),
    );
    return runCalculatorHelper(
      'chem-equilibrium',
      {
        mode: isQc ? 'qc' : 'kc',
        coeffA: String(coeffA),
        coeffB: String(coeffB),
        coeffC: String(coeffC),
        coeffD: String(coeffD),
        concA: String(concA.value),
        concB: String(concB.value),
        concC: String(concC.value),
        concD: String(concD.value),
        ...(isQc && knownKc !== null ? { knownKc: String(knownKc) } : {}),
      },
      'Chemical Equilibrium Calculator',
      steps,
    );
  }

  if (hasComputeOrNum) {
    const missing: string[] = [];
    if (!concA || !concB || !concC || !concD) {
      missing.push('Four aqueous/gaseous concentrations [A], [B], [C], [D] in mol/L (or M)');
    }
    if (coeffA === null || coeffB === null || coeffC === null || coeffD === null) {
      missing.push('Pre-balanced integer stoichiometric coefficients a, b, c, d for aA + bB ⇌ cC + dD');
    }
    return {
      status: 'missing-inputs',
      solverName: 'Chemical Equilibrium Calculator',
      subject: 'chemistry',
      missingFields: missing,
      message: isQc
        ? 'Provide pre-balanced integer coefficients ($a, b, c, d$), current molarities ($[A], [B], [C], [D]$), and optional reference $K_c$ (coefficients are user-supplied, not auto-balanced).'
        : 'Provide pre-balanced integer coefficients ($a, b, c, d$) and equilibrium molarities ($[A], [B], [C], [D]$) for $a\\mathrm{A} + b\\mathrm{B} \\rightleftharpoons c\\mathrm{C} + d\\mathrm{D}$ (or supply $[A]_0, [B]_0, K_c$ for the 1:1 ICE table).',
      reference: makeCalcIdRef('chem-equilibrium', 'Chemical Equilibrium Calculator', 'chemistry', isQc ? 'qc' : undefined),
    };
  }
  return null;
}

function extractKineticsOrderDigit(lower: string): string | null {
  if (/\b(?:fractional|half[-\s]?order|1\.5|2\.5|third[-\s]?order|3rd[-\s]?order|negative[-\s]?order)\b/i.test(lower)) {
    return 'UNSUPPORTED';
  }
  if (/\b(?:zero(?:th)?[-\s]?order|0th[-\s]?order|order\s*(?:=|:|is)?\s*0)\b/i.test(lower)) return '0';
  if (/\b(?:first[-\s]?order|1st[-\s]?order|order\s*(?:=|:|is)?\s*1)\b/i.test(lower)) return '1';
  if (/\b(?:second[-\s]?order|2nd[-\s]?order|order\s*(?:=|:|is)?\s*2)\b/i.test(lower)) return '2';
  return null;
}

export function solveKinetics(norm: string, lower: string): SolverBridgeResult | null {
  const hasArrheniusCue = /\b(?:arrhenius|activation\s+energy|pre-?exponential)\b/i.test(lower);
  const hasRateLawCue = /\b(?:rate\s+law|measured\s+(?:reaction\s+)?rate)\b/i.test(lower);
  const hasAvgRateCue = /\b(?:average\s+(?:reaction\s+)?rate)\b/i.test(lower);
  const hasIntegratedCue = /\b(?:integrated\s+rate|remaining\s+concentration|\[A\]t|\[A\]_t)\b/i.test(lower);
  const hasHalfLifeCue = /\b(?:half[-\s]?life|half\s+life|t_?1\/2)\b/i.test(lower);
  const hasGeneralKineticsCue =
    /\bkinetics\b/i.test(lower) ||
    (/\brate\s+constant\b/i.test(lower) && /\d|\bcalculate|find|compute|solve\b/i.test(lower)) ||
    (/\b(?:zero(?:th)?|first|second|0th|1st|2nd)[-\s]?order\b/i.test(lower) && /\bk\s*=|\[A\]0|\bdecay\b/i.test(norm));

  // Do not hijack radioactive isotope decay prompts lacking chemical kinetics / k cues
  if (hasHalfLifeCue && /\b(?:radioactive|isotope|nuclide|nuclear|activity|bq|becquerel|curie)\b/i.test(lower)) {
    return null;
  }

  if (!hasArrheniusCue && !hasRateLawCue && !hasAvgRateCue && !hasIntegratedCue && !hasHalfLifeCue && !hasGeneralKineticsCue) {
    return null;
  }

  const ref = makeRef(
    'Chemical Kinetics Calculator',
    '/tools/calculators?subject=chemistry&calc=chem-kinetics',
    'Calculator',
    'chemistry',
  );
  const hasComputeOrNum = /\d/.test(lower) || /\b(?:calculate|find|compute|solve)\b/i.test(lower);

  if (/\bcomplex\s+mechanism|multi-?step\s+mechanism|steady[-\s]?state\b/i.test(lower)) {
    return {
      status: 'error',
      solverName: 'Chemical Kinetics Calculator',
      subject: 'chemistry',
      error:
        'Chemical Kinetics Calculator models single dominating empirical rate laws (0th, 1st, 2nd order) and simple Arrhenius temperature dependence rather than coupled multi-step mechanisms.',
      reference: ref,
    };
  }

  // Mode E: Arrhenius
  if (hasArrheniusCue) {
    const eaUnitMatch = norm.match(
      new RegExp(`(?:activation\\s+energy|E_?a)\\s*(?:=|:|is|of)?\\s*${SCI_NUM}\\s*(kJ\\/mol|J\\/mol)\\b`, 'i'),
    );
    const eaVal = eaUnitMatch ? parseSciLiteral(eaUnitMatch[1]) : null;
    const eaUnit = eaUnitMatch ? (eaUnitMatch[2].toLowerCase().startsWith('kj') ? 'kJ/mol' : 'J/mol') : 'kJ/mol';

    const k1Val = extractStrictEqualsNumber(norm, '\\bk_?1\\b|reference\\s+k');
    const t1Qty = extractKelvinTemp(norm, '\\bT_?1\\b|initial\\s+temp(?:erature)?|from');
    const t2Qty = extractKelvinTemp(norm, '\\bT_?2\\b|final\\s+temp(?:erature)?|target\\s+temp(?:erature)?|to');
    const isTwoT = k1Val !== null || t1Qty !== null || t2Qty !== null || /\bk_?2\b|\btwo\s+temperatures?\b/i.test(lower);

    if (isTwoT) {
      if (eaVal !== null && k1Val !== null && t1Qty && t2Qty) {
        const steps = [t1Qty.conversionNote, t2Qty.conversionNote].filter((s): s is string => Boolean(s));
        return runCalculatorHelper(
          'chem-kinetics',
          {
            mode: 'arrhenius',
            arrheniusForm: 'twoT',
            actEnergy: String(eaVal),
            eaUnit,
            rateK1: String(k1Val),
            temp1K: String(t1Qty.value),
            temp2K: String(t2Qty.value),
          },
          'Chemical Kinetics Calculator',
          steps,
        );
      }
      if (hasComputeOrNum) {
        const missing: string[] = [];
        if (eaVal === null) missing.push('Activation energy Ea with unit (kJ/mol or J/mol)');
        if (k1Val === null) missing.push('Reference rate constant k₁');
        if (!t1Qty) missing.push('Reference temperature T₁ (K or °C)');
        if (!t2Qty) missing.push('Target temperature T₂ (K or °C)');
        return {
          status: 'missing-inputs',
          solverName: 'Chemical Kinetics Calculator',
          subject: 'chemistry',
          missingFields: missing,
          message: 'For two-temperature Arrhenius calculation, provide $E_a$ (kJ/mol or J/mol), $k_1$, $T_1$, and $T_2$.',
          reference: makeCalcIdRef('chem-kinetics', 'Chemical Kinetics Calculator', 'chemistry', 'arrhenius'),
        };
      }
      return null;
    }

    const freqFactor =
      extractLabeledSciNumber(norm, '\\bpre-?exponential(?:\\s+factor)?\\b') ??
      extractStrictEqualsNumber(norm, '\\bA\\b');
    const tQty = extractKelvinTemp(norm, 'temperature|\\bT\\b') ?? extractKelvinTemp(norm);

    if (eaVal !== null && freqFactor !== null && tQty) {
      const steps = tQty.conversionNote ? [tQty.conversionNote] : [];
      return runCalculatorHelper(
        'chem-kinetics',
        {
          mode: 'arrhenius',
          arrheniusForm: 'single',
          actEnergy: String(eaVal),
          eaUnit,
          freqFactor: String(freqFactor),
          tempK: String(tQty.value),
        },
        'Chemical Kinetics Calculator',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (eaVal === null) missing.push('Activation energy Ea with unit (kJ/mol or J/mol)');
      if (freqFactor === null) missing.push('Pre-exponential factor A');
      if (!tQty) missing.push('Absolute temperature T (K or °C)');
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For Arrhenius $k = A \\exp(-E_a / RT)$, provide activation energy $E_a$ (with unit), frequency factor $A$, and temperature $T$.',
        reference: makeCalcIdRef('chem-kinetics', 'Chemical Kinetics Calculator', 'chemistry', 'arrhenius'),
      };
    }
    return null;
  }

  // Mode D: Half-life
  if (hasHalfLifeCue) {
    const order = extractKineticsOrderDigit(lower);
    if (order === 'UNSUPPORTED') {
      return {
        status: 'error',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        error: 'Half-life kinetics calculations support only zero-order (0), first-order (1), and second-order (2) integrated rate laws.',
        reference: ref,
      };
    }
    const kVal =
      extractLabeledSciNumber(norm, '\\brate\\s+constant\\b') ??
      extractStrictEqualsNumber(norm, '\\bk\\b');
    const conc0 = extractConcWithUnitM(norm, '\\[A\\]0|\\bA0\\b|initial\\s+(?:conc(?:entration)?|molarity)');

    if (order && kVal !== null && (order === '1' || conc0 !== null)) {
      const steps = conc0?.conversionNote ? [conc0.conversionNote] : [];
      return runCalculatorHelper(
        'chem-kinetics',
        {
          mode: 'halflife',
          kineticsOrder: order,
          rateConst: String(kVal),
          ...(conc0 ? { conc0: String(conc0.value) } : {}),
        },
        'Chemical Kinetics Calculator',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (!order) missing.push('Reaction order (0th, 1st, or 2nd order)');
      if (kVal === null) missing.push('Rate constant k');
      if ((order === '0' || order === '2') && !conc0) {
        missing.push('Initial concentration [A]₀ (mol/L or M) required for 0th/2nd order');
      }
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'Provide the reaction order (0th, 1st, or 2nd), rate constant $k$, and $[A]_0$ (if 0th or 2nd order).',
        reference: makeCalcIdRef('chem-kinetics', 'Chemical Kinetics Calculator', 'chemistry', 'halflife'),
      };
    }
    return null;
  }

  // Mode C: Integrated rate laws
  if (hasIntegratedCue || (extractKineticsOrderDigit(lower) !== null && /\bt\s*=|decay|remaining/i.test(lower) && !hasRateLawCue)) {
    const order = extractKineticsOrderDigit(lower);
    if (order === 'UNSUPPORTED') {
      return {
        status: 'error',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        error: 'Integrated rate-law solver supports only 0th, 1st, and 2nd overall reaction orders.',
        reference: ref,
      };
    }
    const conc0 = extractConcWithUnitM(norm, '\\[A\\]0|\\bA0\\b|initial\\s+(?:conc(?:entration)?|molarity)');
    const kVal =
      extractLabeledSciNumber(norm, '\\brate\\s+constant\\b') ??
      extractStrictEqualsNumber(norm, '\\bk\\b');
    const tQty = extractTimeSeconds(norm);

    if (order && conc0 && kVal !== null && tQty) {
      const steps = [conc0.conversionNote, tQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'chem-kinetics',
        {
          mode: 'integrated',
          kineticsOrder: order,
          conc0: String(conc0.value),
          rateConst: String(kVal),
          decayTime: String(tQty.value),
        },
        'Chemical Kinetics Calculator',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (!order) missing.push('Reaction order (0th, 1st, or 2nd order)');
      if (!conc0) missing.push('Initial concentration [A]₀ (mol/L or M)');
      if (kVal === null) missing.push('Rate constant k');
      if (!tQty) missing.push('Elapsed time t with unit (s, min, or h)');
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For integrated rate-law decay, specify reaction order (0th, 1st, or 2nd), $[A]_0$, $k$, and elapsed time $t$.',
        reference: makeCalcIdRef('chem-kinetics', 'Chemical Kinetics Calculator', 'chemistry', 'integrated'),
      };
    }
    return null;
  }

  // Mode B: Empirical rate law -> solve k
  if (hasRateLawCue || (/\brate\s*=|k\b/i.test(lower) && /\border\s+m\b|\bm\s*=|\[A\]/i.test(norm))) {
    const rateMatch = norm.match(
      new RegExp(`(?:measured\\s+)?rate\\s*(?:=|:|is|of)?\\s*${SCI_NUM}\\s*(?:M\\/s|mol\\/\\(?L\\s*[·*]?\\s*s\\)?|mol\\s*L\\^-1\\s*s\\^-1)?`, 'i'),
    );
    const measuredRate = rateMatch ? parseSciLiteral(rateMatch[1]) : null;
    const concA = extractConcWithUnitM(norm, '\\[A\\]');
    const concB = extractConcWithUnitM(norm, '\\[B\\]');
    const orderM =
      extractLabeledSciNumber(norm, 'order(?:\\s+in\\s+\\[A\\])?\\s*m') ??
      extractStrictEqualsNumber(norm, '\\bm\\b', false);
    const orderN =
      extractLabeledSciNumber(norm, 'order(?:\\s+in\\s+\\[B\\])?\\s*n') ??
      extractStrictEqualsNumber(norm, '\\bn\\b', false);

    if (measuredRate !== null && concA && (concB || orderN === 0) && orderM !== null && orderN !== null) {
      const steps = [concA.conversionNote, concB?.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'chem-kinetics',
        {
          mode: 'ratelaw',
          measuredRate: String(measuredRate),
          concA: String(concA.value),
          concB: String(concB?.value ?? 1),
          orderM: String(orderM),
          orderN: String(orderN),
        },
        'Chemical Kinetics Calculator',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (measuredRate === null) missing.push('Measured reaction rate (mol/(L·s) or M/s)');
      if (!concA) missing.push('Reactant [A] concentration (mol/L or M)');
      if (orderM === null) missing.push('Experimental order m in [A] (non-negative integer)');
      if (orderN === null) missing.push('Experimental order n in [B] (e.g. n = 0)');
      if (orderN !== 0 && !concB) missing.push('Reactant [B] concentration (mol/L or M)');
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Kinetics Calculator',
        subject: 'chemistry',
        missingFields: missing,
        message: 'For $\\text{Rate} = k[A]^m[B]^n$, provide measured rate, $[A]$, $[B]$ (if $n>0$), and experimental orders $m, n$.',
        reference: makeCalcIdRef('chem-kinetics', 'Chemical Kinetics Calculator', 'chemistry', 'ratelaw'),
      };
    }
    return null;
  }

  // Mode A: Average reaction rate
  const role = /\bproduct\b/i.test(lower) ? 'product' : 'reactant';
  let cInit: ConvertedQuantity | null = null;
  let cFinal: ConvertedQuantity | null = null;
  const fromToConc = norm.match(
    new RegExp(`from\\s+${SCI_NUM}\\s*(M|mol\\/L|mM|µM|uM)\\s+to\\s+${SCI_NUM}\\s*(M|mol\\/L|mM|µM|uM)`, 'i'),
  );
  if (fromToConc) {
    const v1 = parseSciLiteral(fromToConc[1]);
    const v2 = parseSciLiteral(fromToConc[3]);
    if (v1 !== null && v2 !== null) {
      const scale = (u: string) => (u === 'mM' ? 1e-3 : u === 'µM' || u === 'uM' ? 1e-6 : 1);
      cInit = { value: v1 * scale(fromToConc[2]) };
      cFinal = { value: v2 * scale(fromToConc[4]) };
    }
  } else {
    cInit = extractConcWithUnitM(norm, 'initial(?:\\s+conc(?:entration)?)?|\\[A\\]0|c_?init');
    cFinal = extractConcWithUnitM(norm, 'final(?:\\s+conc(?:entration)?)?|\\[A\\]_?f|c_?final');
  }
  const dtQty = extractTimeSeconds(norm);

  if (cInit && cFinal && dtQty) {
    const steps = [cInit.conversionNote, cFinal.conversionNote, dtQty.conversionNote].filter((s): s is string =>
      Boolean(s),
    );
    return runCalculatorHelper(
      'chem-kinetics',
      {
        mode: 'rate',
        speciesRole: role,
        cInit: String(cInit.value),
        cFinal: String(cFinal.value),
        elapsedTime: String(dtQty.value),
      },
      'Chemical Kinetics Calculator',
      steps,
    );
  }

  if (hasComputeOrNum) {
    const missing: string[] = [];
    if (!cInit || !cFinal) missing.push('Initial and final concentrations (mol/L or M)');
    if (!dtQty) missing.push('Elapsed time Δt (s, min, or h)');
    return {
      status: 'missing-inputs',
      solverName: 'Chemical Kinetics Calculator',
      subject: 'chemistry',
      missingFields: missing,
      message: 'To compute average reaction rate ($\\pm\\Delta C / \\Delta t$), provide initial concentration, final concentration, and elapsed time $\\Delta t$.',
      reference: ref,
    };
  }
  return null;
}

export function runPrimaryChemistrySolvers(
  rawQuery: string,
  norm: string,
  lower: string,
): SolverBridgeResult | null {
  // 1. Chemical Equation Balancing
  if (/(?:->|→|=>|\\rightarrow)/.test(rawQuery) || /\bbalance\b.*\b(?:equation|reaction)\b/i.test(rawQuery)) {
    const eq = extractCandidateEquation(rawQuery);
    const rxnRef = makeRef(
      'Reaction Visualiser & Equation Balancer',
      '/simulations/reactions',
      'Simulation',
      'chemistry',
    );
    if (!eq) {
      return {
        status: 'missing-inputs',
        solverName: 'Chemical Equation Balancer',
        subject: 'chemistry',
        missingFields: ['Equation in format Reactants -> Products (e.g. Fe + O2 -> Fe2O3)'],
        message: 'Provide both reactants and products separated by `->` (for example, `Fe + O2 -> Fe2O3`).',
        reference: rxnRef,
      };
    }

    const bal = balanceChemicalEquation(eq);
    if (!bal.ok) {
      return {
        status: 'error',
        solverName: 'Chemical Equation Balancer',
        subject: 'chemistry',
        error: bal.error,
        reference: rxnRef,
      };
    }

    return {
      status: 'solved',
      solverName: 'Chemical Equation Balancer',
      subject: 'chemistry',
      outputs: [
        { label: 'Balanced Equation', value: bal.balancedEquation },
        ...bal.atomCounts.map((ac) => ({
          label: `${ac.element} atoms conserved`,
          value: `${ac.reactantsCount} = ${ac.productsCount}`,
        })),
      ],
      steps: [
        `Parsed species and solved element conservation matrix for: ${eq}`,
        `Smallest positive integer coefficients: ${bal.balancedEquation}`,
      ],
      summary: `Balanced equation: ${bal.balancedEquation}.`,
      reference: rxnRef,
    };
  }

  // 2. Validated Laboratory Mixture Lookup
  const matchedSubstances = SUBSTANCE_PATTERNS.filter((sp) => sp.regex.test(norm)).map((sp) => sp.id);
  if (
    matchedSubstances.length >= 2 &&
    /\b(react|reaction|mix|mixes|mixed|happens|water|acid|alkali|precipitate|sodium)\b/i.test(norm)
  ) {
    for (let i = 0; i < matchedSubstances.length; i++) {
      for (let j = i + 1; j < matchedSubstances.length; j++) {
        const mixture = lookupValidatedMixture(matchedSubstances[i], matchedSubstances[j]);
        if (mixture) {
          return {
            status: 'solved',
            solverName: '3D Chemical Reaction Simulator',
            subject: 'chemistry',
            outputs: [
              { label: 'Validated Equation', value: mixture.balancedEquation },
              { label: 'Reaction Category', value: mixture.reactionType },
              { label: 'Simulated pH / Temp Shift', value: `pH ${mixture.finalPH}, ${mixture.startTempC} °C → ${mixture.endTempC} °C` },
            ],
            steps: [...mixture.observableSummary, mixture.energyNote],
            summary: mixture.scientificExplanation,
            ...(mixture.isHazardousDemo && mixture.hazardDisclaimer
              ? { hazardWarning: mixture.hazardDisclaimer }
              : {}),
            reference: makeRef('3D Chemical Reaction Simulator', '/simulations/reactions', 'Simulation', 'chemistry'),
          };
        }
      }
    }
  }

  // 3. Molecular / Molar Mass Calculator (with hydrate support)
  const formula = extractCandidateFormulaForMolarMass(rawQuery);
  if (formula) {
    return solveHydrateOrFormulaMass(formula);
  }

  // 3B. Electrochemistry Calculator (before Ohm's law voltage & Equilibrium ΔG°)
  const electroRes = solveElectrochemistry(norm, lower);
  if (electroRes) return electroRes;

  // 3C. Buffer pH Calculator (before strong-electrolyte pH & weak-acid equilibrium refusal)
  const bufferRes = solveBufferPh(norm, lower);
  if (bufferRes) return bufferRes;

  // 3D. Chemical Equilibrium Calculator (Kc, Qc, 1:1 ICE, Gibbs K)
  const eqRes = solveEquilibrium(norm, lower);
  if (eqRes) return eqRes;

  // 3E. Chemical Kinetics Calculator (average rate, rate law, integrated, half-life, Arrhenius)
  return solveKinetics(norm, lower);
}

export function runSecondaryChemistrySolvers(norm: string, lower: string): SolverBridgeResult | null {
  // 13. pH & pOH Calculator (strong acid & strong base formula aware; explicitly rejects non-buffer weak acids/bases)
  if (/\b(?:ph|poh)\b/i.test(lower)) {
    const isWeakAcid =
      /\b(?:acetic acid|ethanoic acid|ch3cooh|hc2h3o2|formic acid|methanoic acid|hcooh|hf|hydrofluoric acid|h2co3|carbonic acid|citric acid|c6h8o7|weak acid|weak-acid)\b/i.test(
        lower,
      );
    const isWeakBase =
      /\b(?:nh3|ammonia|nh4oh|ammonium hydroxide|weak base|weak-base)\b/i.test(lower);
    const hasEquilibriumCue = /\b(?:ka|kb|pka|pkb|conjugate acid|conjugate base)\b/i.test(lower);

    if (isWeakAcid || isWeakBase || hasEquilibriumCue) {
      const category = isWeakBase
        ? 'weak base'
        : isWeakAcid
          ? 'weak acid'
          : 'equilibrium-dependent acid/base';
      return {
        status: 'error',
        solverName: 'pH & pOH Calculator',
        subject: 'chemistry',
        error: `Quantitative pH/pOH calculation for a non-buffer ${category} is not yet supported because unbuffered weak-electrolyte dissociation requires solving Ka/Kb equilibrium rather than complete strong-electrolyte dissociation (or buffer Henderson–Hasselbalch with both weak acid and conjugate base). SCIENCEVERSE will not fabricate an approximate strong-electrolyte pH.`,
        reference: makeRef(
          'pH & pOH Calculator',
          '/tools/calculators?subject=chemistry&calc=chem-ph',
          'Calculator',
          'chemistry',
        ),
      };
    }

    if (/\d/.test(lower)) {
      const isStrongMonoproticBase =
        /\b(?:naoh|koh|lioh|rboh|csoh|hydroxide|alkali|base)\b/i.test(lower) ||
        /\boh-\b|\[oh-?\]/i.test(lower);
      const isDiproticBase = /\bca\(oh\)2\b|\bba\(oh\)2\b|\bsr\(oh\)2\b/i.test(lower);
      const isDiproticAcid = /\bh2so4\b/i.test(lower);

      const concMatch = norm.match(/(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s*(?:M|mol\/L)\b/i);
      if (concMatch) {
        const cRaw = Number(concMatch[1]);
        if (isDiproticBase || isDiproticAcid) {
          const ionConc = cRaw * 2;
          const step = `${isDiproticBase ? 'Diprotic strong base releases 2 OH⁻ per formula unit' : 'Strong first + idealized second dissociation assumed for dilute H₂SO₄'}: effective concentration = 2 × ${concMatch[1]} = ${ionConc} mol/L`;
          return runCalculatorHelper(
            'chem-ph',
            { species: isDiproticBase ? 'OH' : 'H', concentration: String(ionConc) },
            'pH & pOH Calculator',
            [step],
          );
        }
        return runCalculatorHelper(
          'chem-ph',
          { species: isStrongMonoproticBase ? 'OH' : 'H', concentration: concMatch[1] },
          'pH & pOH Calculator',
        );
      }
      if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
        return {
          status: 'missing-inputs',
          solverName: 'pH & pOH Calculator',
          subject: 'chemistry',
          missingFields: ['Molar concentration in M or mol/L (e.g. 0.01 M NaOH or 0.001 M HCl)'],
          message: 'Specify the molar concentration in M (mol/L) at 25 °C.',
          reference: makeRef('pH & pOH Calculator', '/tools/calculators?subject=chemistry&calc=chem-ph', 'Calculator', 'chemistry'),
        };
      }
    }
  }

  // 14. Molarity Calculator
  if (/\bmolarity\b/i.test(lower) && /\d/.test(lower)) {
    const moles = extractUnitNumber(norm, 'mol|mole|moles');
    const volL = extractUnitNumber(norm, 'L|liter|liters|litre|litres');
    const volMl = extractUnitNumber(norm, 'mL|milliliter|milliliters|millilitre|millilitres');

    if (moles !== null && (volL !== null || volMl !== null)) {
      const useMl = volMl !== null && volL === null;
      return runCalculatorHelper(
        'chem-molarity',
        {
          moles: String(moles),
          volume: String(useMl ? volMl : volL),
          volUnit: useMl ? 'mL' : 'L',
        },
        'Molarity Calculator',
      );
    }
  }

  return null;
}
