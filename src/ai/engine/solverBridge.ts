import { parseChemicalFormula } from '../../calculators/chemistry/formulaParser.ts';
import { ALL_CALCULATORS } from '../../calculators/index.ts';
import type { CalculatorDefinition } from '../../calculators/types.ts';
import { computeSnellsRefraction, simulateProjectile } from '../../simulations/physicsSimEngines.ts';
import { balanceChemicalEquation } from '../../simulations/reactionBalancer.ts';
import { lookupValidatedMixture } from '../../simulations/reactions/reactionLabDatabase.ts';
import type { AiReferenceLink, ScienceSubjectScope } from '../types.ts';
import { isValidScienceVerseRoute, normalizeSubscriptsOnly } from './knowledgeRetriever.ts';

export type SolverBridgeResult =
  | {
      status: 'solved';
      solverName: string;
      subject: ScienceSubjectScope;
      outputs: Array<{ label: string; value: string; unit?: string }>;
      steps: string[];
      summary: string;
      assumptions?: string;
      hazardWarning?: string;
      reference: AiReferenceLink;
    }
  | {
      status: 'missing-inputs';
      solverName: string;
      subject: ScienceSubjectScope;
      missingFields: string[];
      message: string;
      reference: AiReferenceLink;
    }
  | {
      status: 'error';
      solverName: string;
      subject: ScienceSubjectScope;
      error: string;
      reference: AiReferenceLink;
    }
  | {
      status: 'none';
    };

interface ConvertedQuantity {
  value: number;
  conversionNote?: string;
}

function getCalc(id: string): CalculatorDefinition | undefined {
  return ALL_CALCULATORS.find((c) => c.id === id);
}

function makeRef(
  title: string,
  route: string,
  kind: AiReferenceLink['kind'],
  subject: ScienceSubjectScope,
): AiReferenceLink {
  const safeRoute = isValidScienceVerseRoute(route) ? route : '/tools/calculators';
  return { title, route: safeRoute, kind, subject };
}

/**
 * Matches a number immediately followed by a complete unit token, never followed by '/'
 * so compound rates like '9.8 m/s^2' cannot match 'm'.
 */
function extractUnitNumber(text: string, unitGroup: string): number | null {
  const regex = new RegExp(`(-?\\d+(?:\\.\\d+)?)\\s*(?:${unitGroup})(?![A-Za-z0-9_Ω°/])`, 'i');
  const match = text.match(regex);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

/**
 * Named fallback ONLY when the extracted number is NOT followed by an alphabetical unit
 * (so "mass 1500 g" never treats 1500 as kg, and "height 5 lb" never pretends SI).
 */
function extractDimensionlessNamedNumber(text: string, namesGroup: string): number | null {
  const regex = new RegExp(`\\b(?:${namesGroup})\\s*(?:=|:|is|of)?\\s*(-?\\d+(?:\\.\\d+)?)(?!\\s*[a-zA-Z°Ωµ])`, 'i');
  const match = text.match(regex);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

function extractMassKg(text: string): ConvertedQuantity | null {
  const kg = extractUnitNumber(text, 'kg|kilogram|kilograms');
  if (kg !== null) return { value: kg };

  const g = extractUnitNumber(text, 'g|gram|grams');
  if (g !== null) {
    const val = g / 1000;
    return { value: val, conversionNote: `Convert mass to SI: ${g} g = ${val} kg` };
  }

  const mg = extractUnitNumber(text, 'mg|milligram|milligrams');
  if (mg !== null) {
    const val = mg / 1e6;
    return { value: val, conversionNote: `Convert mass to SI: ${mg} mg = ${val} kg` };
  }

  return null;
}

function extractLengthMeters(text: string): ConvertedQuantity | null {
  const km = extractUnitNumber(text, 'km|kilometer|kilometers|kilometre|kilometres');
  if (km !== null) {
    const val = km * 1000;
    return { value: val, conversionNote: `Convert length to SI: ${km} km = ${val} m` };
  }

  const meters = extractUnitNumber(text, 'm|meter|meters|metre|metres');
  if (meters !== null) return { value: meters };

  const cm = extractUnitNumber(text, 'cm|centimeter|centimeters|centimetre|centimetres');
  if (cm !== null) {
    const val = cm / 100;
    return { value: val, conversionNote: `Convert length to SI: ${cm} cm = ${val} m` };
  }

  const mm = extractUnitNumber(text, 'mm|millimeter|millimeters|millimetre|millimetres');
  if (mm !== null) {
    const val = mm / 1000;
    return { value: val, conversionNote: `Convert length to SI: ${mm} mm = ${val} m` };
  }

  const nm = extractUnitNumber(text, 'nm|nanometer|nanometers|nanometre|nanometres');
  if (nm !== null) {
    const val = nm * 1e-9;
    return { value: val, conversionNote: `Convert length to SI: ${nm} nm = ${val} m` };
  }

  return null;
}

function extractTimeSeconds(text: string): ConvertedQuantity | null {
  const hr = extractUnitNumber(text, 'h|hr|hrs|hour|hours');
  if (hr !== null) {
    const val = hr * 3600;
    return { value: val, conversionNote: `Convert time to SI: ${hr} h = ${val} s` };
  }

  const min = extractUnitNumber(text, 'min|mins|minute|minutes');
  if (min !== null) {
    const val = min * 60;
    return { value: val, conversionNote: `Convert time to SI: ${min} min = ${val} s` };
  }

  const sec = text.match(/(-?\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds)\b(?!\s*\^)/i);
  if (sec) {
    const val = Number(sec[1]);
    if (Number.isFinite(val)) return { value: val };
  }

  return null;
}

function extractSpeedMs(text: string): ConvertedQuantity | null {
  const kmh = text.match(/(-?\d+(?:\.\d+)?)\s*(?:km\/h|kmph|kph)\b/i);
  if (kmh) {
    const raw = Number(kmh[1]);
    if (Number.isFinite(raw)) {
      const val = raw / 3.6;
      return { value: val, conversionNote: `Convert speed to SI: ${raw} km/h = ${Number(val.toFixed(4))} m/s` };
    }
  }

  const ms = text.match(/(-?\d+(?:\.\d+)?)\s*m\/s\b(?!\s*\^?\s*2)/i);
  if (ms) {
    const raw = Number(ms[1]);
    if (Number.isFinite(raw)) return { value: raw };
  }

  return null;
}

function extractAccelerationMs2(text: string): number | null {
  const m = text.match(/(-?\d+(?:\.\d+)?)\s*m\/s\^?2\b/i);
  if (m) {
    const val = Number(m[1]);
    if (Number.isFinite(val)) return val;
  }
  return extractDimensionlessNamedNumber(text, 'acceleration|accel|a');
}

function extractFrequencyHz(text: string): ConvertedQuantity | null {
  const mhz = extractUnitNumber(text, 'MHz|megahertz');
  if (mhz !== null) {
    const val = mhz * 1e6;
    return { value: val, conversionNote: `Convert frequency to SI: ${mhz} MHz = ${val} Hz` };
  }

  const khz = extractUnitNumber(text, 'kHz|kilohertz');
  if (khz !== null) {
    const val = khz * 1000;
    return { value: val, conversionNote: `Convert frequency to SI: ${khz} kHz = ${val} Hz` };
  }

  const hz = extractUnitNumber(text, 'Hz|hertz');
  if (hz !== null) return { value: hz };

  return null;
}

function extractVoltageV(text: string): ConvertedQuantity | null {
  const kv = extractUnitNumber(text, 'kV|kilovolt|kilovolts');
  if (kv !== null) {
    const val = kv * 1000;
    return { value: val, conversionNote: `Convert voltage to SI: ${kv} kV = ${val} V` };
  }
  const mv = extractUnitNumber(text, 'mV|millivolt|millivolts');
  if (mv !== null) {
    const val = mv / 1000;
    return { value: val, conversionNote: `Convert voltage to SI: ${mv} mV = ${val} V` };
  }
  const v = extractUnitNumber(text, 'V|volt|volts');
  if (v !== null) return { value: v };
  return null;
}

function extractCurrentA(text: string): ConvertedQuantity | null {
  const ma = extractUnitNumber(text, 'mA|milliamp|milliamps|milliampere|milliamperes');
  if (ma !== null) {
    const val = ma / 1000;
    return { value: val, conversionNote: `Convert current to SI: ${ma} mA = ${val} A` };
  }
  const a = extractUnitNumber(text, 'A|amp|amps|ampere|amperes');
  if (a !== null) return { value: a };
  return null;
}

function extractResistanceOhm(text: string): ConvertedQuantity | null {
  const mohm = extractUnitNumber(text, 'MΩ|Mohm|Mohms|megaohm|megaohms');
  if (mohm !== null) {
    const val = mohm * 1e6;
    return { value: val, conversionNote: `Convert resistance to SI: ${mohm} MΩ = ${val} Ω` };
  }
  const kohm = extractUnitNumber(text, 'kΩ|kohm|kohms|kiloohm|kiloohms');
  if (kohm !== null) {
    const val = kohm * 1000;
    return { value: val, conversionNote: `Convert resistance to SI: ${kohm} kΩ = ${val} Ω` };
  }
  const ohm = extractUnitNumber(text, 'Ω|ohm|ohms');
  if (ohm !== null) return { value: ohm };
  return null;
}

function runCalculatorHelper(
  calcId: string,
  inputs: Record<string, string>,
  fallbackTitle: string,
  extraSteps: string[] = [],
  extraSummaryNote?: string,
): SolverBridgeResult {
  const calc = getCalc(calcId);
  if (!calc) return { status: 'none' };

  const res = calc.calculate(inputs);
  const ref = makeRef(
    calc.name || fallbackTitle,
    `/tools/calculators?subject=${calc.subject}&calc=${calc.id}`,
    'Calculator',
    calc.subject,
  );

  if (!res.ok) {
    return {
      status: 'error',
      solverName: calc.name,
      subject: calc.subject,
      error: res.error,
      reference: ref,
    };
  }

  return {
    status: 'solved',
    solverName: calc.name,
    subject: calc.subject,
    outputs: res.outputs.map((o) => ({ label: o.label, value: o.value, ...(o.unit ? { unit: o.unit } : {}) })),
    steps: [...extraSteps, ...res.steps],
    summary: extraSummaryNote ? `${res.interpretation} (${extraSummaryNote})` : res.interpretation,
    ...(calc.assumptions ? { assumptions: calc.assumptions } : {}),
    reference: ref,
  };
}

function extractCandidateEquation(raw: string): string | null {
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

function extractCandidateFormulaForMolarMass(raw: string): string | null {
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
function solveHydrateOrFormulaMass(rawFormula: string): SolverBridgeResult {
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

/**
 * Deterministic dispatcher connecting verified calculators and simulation engines
 * from SCIENCEVERSE without fabricating missing parameters, silent unit mismatches, or invalid error recoveries.
 */
export function runSolverBridge(rawQuery: string): SolverBridgeResult {
  const norm = normalizeSubscriptsOnly(rawQuery.trim());
  const lower = norm.toLowerCase();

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

  // 4. Wave Speed Calculator (BEFORE generic Speed d/t)
  if (/\b(?:wave\s+speed|wavelength)\b/i.test(lower) || (/\bhz\b/i.test(lower) && /\bwavelength|wave\b/i.test(lower))) {
    const fQty = extractFrequencyHz(norm);
    const lQty = extractLengthMeters(norm);
    if (fQty && lQty) {
      const steps = [fQty.conversionNote, lQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-wave-speed',
        { freq: String(fQty.value), wavelength: String(lQty.value) },
        'Wave Speed Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!fQty) missing.push('Frequency f (Hz, kHz, or MHz)');
      if (!lQty) missing.push('Wavelength λ (m, cm, mm, or nm)');
      return {
        status: 'missing-inputs',
        solverName: 'Wave Speed Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute wave speed ($v = f \\cdot \\lambda$), provide both frequency (Hz) and wavelength (m).',
        reference: makeRef('Wave Speed Calculator', '/tools/calculators?subject=physics&calc=phys-wave-speed', 'Calculator', 'physics'),
      };
    }
  }

  // 5. Optics Thin Lens & Spherical Mirror Calculators
  if (/\b(?:convex|concave|converging|diverging|thin|spherical)?\s*(?:lens|mirror)\b/i.test(lower) && /\d/.test(lower)) {
    const isMirror = /\bmirror\b/i.test(lower);
    const isDivergingElement = isMirror ? /\bconvex\s+mirror\b/i.test(lower) : /\b(?:concave|diverging)\s+lens\b/i.test(lower);
    const isConvergingElement = isMirror ? /\bconcave\s+mirror\b/i.test(lower) : /\b(?:convex|converging)\s+lens\b/i.test(lower);

    // Extract labeled focal length and object distance (calculator uses cm cleanly)
    const focalSectionMatch = norm.match(/\b(?:focal(?:\s+length)?|f)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i);
    const radiusMatch = !focalSectionMatch
      ? norm.match(/\b(?:radius(?:\s+of\s+curvature)?|R)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i)
      : null;
    const doMatch = norm.match(/\b(?:object\s+distance|d_?o|u)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i);

    const toCm = (rawVal: number, unit?: string): { val: number; note?: string } | null => {
      const u = unit?.toLowerCase();
      if (!u) return null; // Never invent missing unit silently unless user gave unit
      if (u === 'cm') return { val: rawVal };
      if (u === 'm') return { val: rawVal * 100, note: `Convert ${rawVal} m = ${rawVal * 100} cm` };
      if (u === 'mm') return { val: rawVal / 10, note: `Convert ${rawVal} mm = ${rawVal / 10} cm` };
      return null;
    };

    const rawF = focalSectionMatch
      ? toCm(Number(focalSectionMatch[1]), focalSectionMatch[2])
      : radiusMatch
        ? toCm(Number(radiusMatch[1]) / 2, radiusMatch[2])
        : null;
    const rawDo = doMatch ? toCm(Number(doMatch[1]), doMatch[2]) : null;

    const calcId = isMirror ? 'phys-mirror' : 'phys-lens';
    const calcName = isMirror ? 'Spherical Mirror Formula Calculator' : 'Thin Lens Formula Calculator';

    if (rawF && rawDo) {
      let signedF = rawF.val;
      const steps: string[] = [rawF.note, rawDo.note].filter((s): s is string => Boolean(s));
      if (radiusMatch) {
        steps.unshift(`Focal length magnitude f = R / 2`);
      }
      if (signedF > 0 && isDivergingElement) {
        signedF = -signedF;
        steps.push(`Apply sign convention for diverging ${isMirror ? 'convex mirror' : 'concave lens'}: f = ${signedF} cm`);
      } else if (signedF > 0 && isConvergingElement) {
        steps.push(`Apply sign convention for converging ${isMirror ? 'concave mirror' : 'convex lens'}: f = +${signedF} cm`);
      }

      return runCalculatorHelper(calcId, { focal: String(signedF), do: String(rawDo.val) }, calcName, steps);
    }

    if (/\b(?:calculate|find|compute|image\s+distance)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!rawF) missing.push('Focal length f with unit (e.g. f = 15 cm)');
      if (!rawDo) missing.push('Object distance d_o with unit (e.g. object distance = 30 cm)');
      return {
        status: 'missing-inputs',
        solverName: calcName,
        subject: 'physics',
        missingFields: missing,
        message: 'Specify focal length (f) and object distance (d_o) with explicit length units (cm or m).',
        reference: makeRef(calcName, `/tools/calculators?subject=physics&calc=${calcId}`, 'Calculator', 'physics'),
      };
    }
  }

  // 6. Ohm's Law Solver (supports V, mV, kV; A, mA; Ω, kΩ, MΩ)
  if (/\b(?:ohm'?s?\s*law|voltage|current|resistance)\b/i.test(lower) && /\d/.test(lower)) {
    const vQty = extractVoltageV(norm);
    const iQty = extractCurrentA(norm);
    const rQty = extractResistanceOhm(norm);

    const vVal = vQty?.value ?? null;
    const iVal = iQty?.value ?? null;
    const rVal = rQty?.value ?? null;

    const countKnown = [vVal, iVal, rVal].filter((x) => x !== null).length;
    if (countKnown >= 2) {
      const steps = [vQty?.conversionNote, iQty?.conversionNote, rQty?.conversionNote].filter((s): s is string =>
        Boolean(s),
      );
      if (vVal !== null && rVal !== null && iVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'I', v: String(vVal), r: String(rVal) }, 'Ohm’s Law Calculator', steps);
      }
      if (iVal !== null && rVal !== null && vVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'V', i: String(iVal), r: String(rVal) }, 'Ohm’s Law Calculator', steps);
      }
      if (vVal !== null && iVal !== null && rVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'R', v: String(vVal), i: String(iVal) }, 'Ohm’s Law Calculator', steps);
      }
    }

    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (vVal === null) missing.push('Voltage (V in Volts)');
      if (iVal === null) missing.push('Current (I in A or mA)');
      if (rVal === null) missing.push('Resistance (R in Ω or kΩ)');
      return {
        status: 'missing-inputs',
        solverName: 'Ohm’s Law Calculator',
        subject: 'physics',
        missingFields: missing.slice(0, 2),
        message: 'Solving V = I·R requires any two known quantities with explicit electrical units (V, A/mA, or Ω/kΩ).',
        reference: makeRef('Ohm’s Law Calculator', '/tools/calculators?subject=physics&calc=phys-ohms-law', 'Calculator', 'physics'),
      };
    }
  }

  // 7. Kinetic Energy Calculator (mass with g->kg + speed with km/h->m/s)
  if (/\bkinetic\s+energy\b/i.test(lower)) {
    const mQty = extractMassKg(norm);
    const vQty = extractSpeedMs(norm);
    if (mQty && vQty) {
      const steps = [mQty.conversionNote, vQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-kinetic-energy',
        { mass: String(mQty.value), speed: String(vQty.value) },
        'Kinetic Energy Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg, g, or mg)');
      if (!vQty) missing.push('Speed v with unit (m/s or km/h)');
      return {
        status: 'missing-inputs',
        solverName: 'Kinetic Energy Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute kinetic energy ($KE = \\frac{1}{2}mv^2$), provide both mass (kg or g) and speed (m/s or km/h).',
        reference: makeRef('Kinetic Energy Calculator', '/tools/calculators?subject=physics&calc=phys-kinetic-energy', 'Calculator', 'physics'),
      };
    }
  }

  // 8. Gravitational Potential Energy Calculator (dimension-safe meters: rejects m/s^2)
  if (/\bpotential\s+energy\b/i.test(lower) && /\d/.test(lower)) {
    const mQty = extractMassKg(norm);
    const hQty = extractLengthMeters(norm);
    const gExplicit = norm.match(/(-?\d+(?:\.\d+)?)\s*m\/s\^?2\b/i);
    if (mQty && hQty) {
      const steps = [mQty.conversionNote, hQty.conversionNote].filter((s): s is string => Boolean(s));
      const gVal = gExplicit ? gExplicit[1] : '9.80665';
      return runCalculatorHelper(
        'phys-potential-energy',
        { mass: String(mQty.value), height: String(hQty.value), gravity: gVal },
        'Gravitational Potential Energy',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg or g)');
      if (!hQty) missing.push('Vertical height h with unit (m, cm, or km)');
      return {
        status: 'missing-inputs',
        solverName: 'Gravitational Potential Energy',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute gravitational potential energy ($PE_g = mgh$), provide mass (kg or g) and height (m).',
        reference: makeRef('Gravitational Potential Energy', '/tools/calculators?subject=physics&calc=phys-potential-energy', 'Calculator', 'physics'),
      };
    }
  }

  // 9. Newton's 2nd Law Force Calculator (with g->kg conversion)
  if (/\b(?:net\s+)?force\b/i.test(lower) && /\d/.test(lower)) {
    const mQty = extractMassKg(norm);
    const aVal = extractAccelerationMs2(norm);
    if (mQty && aVal !== null) {
      const steps = mQty.conversionNote ? [mQty.conversionNote] : [];
      return runCalculatorHelper(
        'phys-force',
        { mass: String(mQty.value), accel: String(aVal) },
        'Force Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg or g)');
      if (aVal === null) missing.push('Acceleration a (m/s²)');
      return {
        status: 'missing-inputs',
        solverName: 'Force Calculator (Newton’s 2nd Law)',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute net force ($F = m a$), provide mass (kg or g) and acceleration (m/s²).',
        reference: makeRef('Force Calculator (Newton’s 2nd Law)', '/tools/calculators?subject=physics&calc=phys-force', 'Calculator', 'physics'),
      };
    }
  }

  // 10. Speed / Velocity Calculator (with km->m & h/min->s conversions)
  if (/\b(?:average\s+)?speed\b/i.test(lower) && /\d/.test(lower)) {
    const dQty = extractLengthMeters(norm);
    const tQty = extractTimeSeconds(norm);
    if (dQty && tQty) {
      const steps = [dQty.conversionNote, tQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-speed',
        { distance: String(dQty.value), time: String(tQty.value) },
        'Speed Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!dQty) missing.push('Distance d with unit (m, km, cm)');
      if (!tQty) missing.push('Time t with unit (s, min, hours)');
      return {
        status: 'missing-inputs',
        solverName: 'Speed Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To calculate speed ($v = d/t$), provide both distance (m or km) and time (s, min, or h).',
        reference: makeRef('Speed Calculator', '/tools/calculators?subject=physics&calc=phys-speed', 'Calculator', 'physics'),
      };
    }
  }

  // 11. Projectile Motion Engine
  if (/\bprojectile\b/i.test(lower)) {
    const vQty = extractSpeedMs(norm);
    const v0 = vQty?.value ?? null;
    const angle = extractUnitNumber(norm, '°|deg|degree|degrees') ?? extractDimensionlessNamedNumber(norm, 'angle|theta');
    const simRef = makeRef('Physics Simulation Centre — Projectile Motion', '/simulations/physics', 'Simulation', 'physics');
    if (v0 !== null && angle !== null) {
      if (v0 <= 0 || angle <= 0 || angle >= 90) {
        return {
          status: 'error',
          solverName: 'Projectile Motion Simulator',
          subject: 'physics',
          error: 'Initial launch speed v₀ must be > 0 m/s and launch angle must be between 0° and 90°.',
          reference: simRef,
        };
      }
      const sim = simulateProjectile(v0, angle);
      const steps = [
        ...(vQty?.conversionNote ? [vQty.conversionNote] : []),
        `Launch speed v₀ = ${Number(v0.toFixed(4))} m/s at angle θ = ${angle}° using g = 9.80665 m/s²`,
        `Time of flight T = 2·v₀·sin(θ)/g = ${sim.tFlight.toFixed(2)} s`,
        `Range R = v₀·cos(θ)·T = ${sim.range.toFixed(2)} m; Max Height H = ${sim.maxHeight.toFixed(2)} m`,
      ];
      return {
        status: 'solved',
        solverName: 'Projectile Motion Simulator',
        subject: 'physics',
        outputs: [
          { label: 'Time of Flight', value: sim.tFlight.toFixed(2), unit: 's' },
          { label: 'Maximum Height', value: sim.maxHeight.toFixed(2), unit: 'm' },
          { label: 'Horizontal Range', value: sim.range.toFixed(2), unit: 'm' },
        ],
        steps,
        summary: `Ideal flat-ground projectile without air drag reaches ${sim.maxHeight.toFixed(2)} m peak height and lands ${sim.range.toFixed(2)} m away after ${sim.tFlight.toFixed(2)} s.`,
        assumptions: 'Uniform gravity g = 9.80665 m/s², flat launch/landing elevation, negligible aerodynamic drag.',
        reference: simRef,
      };
    }
    if (/\b(?:calculate|find|compute|simulate)\b/i.test(lower)) {
      const missing: string[] = [];
      if (v0 === null) missing.push('Launch speed v₀ (m/s or km/h)');
      if (angle === null) missing.push('Launch angle θ (degrees, 1°–89°)');
      return {
        status: 'missing-inputs',
        solverName: 'Projectile Motion Simulator',
        subject: 'physics',
        missingFields: missing,
        message: 'To simulate projectile range and maximum height, provide launch speed (m/s or km/h) and angle (°).',
        reference: simRef,
      };
    }
  }

  // 12. Snell's Law Refraction Engine
  if (/\bsnell\b|\brefract(?:ion|ed)\b|\bcritical\s+angle\b/i.test(lower) && /\d/.test(lower)) {
    const n1Match = norm.match(/\bn1\s*(?:=|:)?\s*(-?\d+(?:\.\d+)?)/i);
    const n2Match = norm.match(/\bn2\s*(?:=|:)?\s*(-?\d+(?:\.\d+)?)/i);
    const theta1 =
      extractUnitNumber(norm, '°|deg|degree|degrees') ?? extractDimensionlessNamedNumber(norm, 'angle|incident|theta1');
    const optRef = makeRef('Physics Simulation Centre — Snell Refraction', '/simulations/physics', 'Simulation', 'physics');

    if (n1Match && n2Match && theta1 !== null) {
      const n1 = Number(n1Match[1]);
      const n2 = Number(n2Match[1]);
      if (n1 <= 0 || n2 <= 0 || theta1 < 0 || theta1 >= 90) {
        return {
          status: 'error',
          solverName: 'Snell Refraction Engine',
          subject: 'physics',
          error: 'Refractive indices must be > 0 and incident angle must be between 0° and 90°.',
          reference: optRef,
        };
      }
      const res = computeSnellsRefraction(n1, n2, theta1);
      return {
        status: 'solved',
        solverName: 'Snell Refraction Engine',
        subject: 'physics',
        outputs: res.totalInternalReflection
          ? [
              { label: 'Outcome', value: 'Total Internal Reflection (TIR)' },
              { label: 'Reflected Angle', value: String(res.reflectedDeg), unit: '°' },
              ...(res.criticalDeg !== null ? [{ label: 'Critical Angle', value: String(res.criticalDeg), unit: '°' }] : []),
            ]
          : [
              { label: 'Refracted Angle (θ₂)', value: String(res.refractedDeg), unit: '°' },
              { label: 'Reflected Angle', value: String(res.reflectedDeg), unit: '°' },
              ...(res.criticalDeg !== null ? [{ label: 'Critical Angle', value: String(res.criticalDeg), unit: '°' }] : []),
            ],
        steps: [
          `Snell’s Law: n₁ sin(θ₁) = n₂ sin(θ₂) with n₁ = ${n1}, n₂ = ${n2}, θ₁ = ${theta1}°`,
          res.totalInternalReflection
            ? `sin(θ₂) > 1 (θ₁ exceeds critical angle ${res.criticalDeg}°) → Total Internal Reflection occurs.`
            : `θ₂ = arcsin((${n1}/${n2})·sin(${theta1}°)) = ${res.refractedDeg}°.`,
        ],
        summary: res.totalInternalReflection
          ? `Light undergoes Total Internal Reflection because θ₁ (${theta1}°) exceeds the critical angle (${res.criticalDeg}°).`
          : `Light bends to ${res.refractedDeg}° in the second medium.`,
        reference: optRef,
      };
    }
  }

  // 13. pH & pOH Calculator (strong acid & strong base formula aware; explicitly rejects weak acids, weak bases, and buffers)
  if (/\b(?:ph|poh)\b/i.test(lower)) {
    const isBufferQuestion =
      /\b(?:acetate buffer|phosphate buffer|ammonia buffer|buffer solution|buffers?|henderson[- ]?hasselbalch)\b/i.test(
        lower,
      );
    const isWeakAcid =
      /\b(?:acetic acid|ethanoic acid|ch3cooh|hc2h3o2|formic acid|methanoic acid|hcooh|hf|hydrofluoric acid|h2co3|carbonic acid|citric acid|c6h8o7|weak acid|weak-acid)\b/i.test(
        lower,
      );
    const isWeakBase =
      /\b(?:nh3|ammonia|nh4oh|ammonium hydroxide|weak base|weak-base)\b/i.test(lower);
    const hasEquilibriumCue = /\b(?:ka|kb|pka|pkb|conjugate acid|conjugate base)\b/i.test(lower);

    if (isBufferQuestion || isWeakAcid || isWeakBase || hasEquilibriumCue) {
      const category = isBufferQuestion
        ? 'buffer solution'
        : isWeakBase
          ? 'weak base'
          : isWeakAcid
            ? 'weak acid'
            : 'equilibrium-dependent acid/base';
      return {
        status: 'error',
        solverName: 'pH & pOH Calculator',
        subject: 'chemistry',
        error: `Quantitative pH/pOH calculation for a ${category} is not yet supported because it requires equilibrium dissociation constants (Ka/Kb or pKa/pKb) and/or conjugate buffer composition rather than complete strong-electrolyte dissociation. SCIENCEVERSE will not fabricate an approximate strong-electrolyte pH.`,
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

  return { status: 'none' };
}
