import type { SubjectId } from '../types/science';
import type { CalculatorDefinition, CalculatorField, CalculatorRouteFieldSpec } from './types.ts';

export type CalculatorSubjectFilter = 'all' | 'biology' | 'chemistry' | 'physics';

export interface ResolvedCalculatorUrlState {
  subject: CalculatorSubjectFilter;
  calc: CalculatorDefinition;
  calcParamValid: boolean;
  mode?: string;
  solveFor?: string;
}

const VALID_URL_SUBJECTS = new Set(['biology', 'chemistry', 'physics']);
const ALLOWED_QUERY_KEYS = new Set(['subject', 'calc', 'mode', 'solveFor']);

export function getCalculatorModeField(calc: CalculatorDefinition): CalculatorField | undefined {
  return calc.fields.find((f) => f.type === 'select' && f.name === 'mode');
}

export function getCalculatorSolveForField(calc: CalculatorDefinition): CalculatorField | undefined {
  return calc.fields.find((f) => f.type === 'select' && f.name === 'solveFor');
}

function isValidSelectValue(field: CalculatorField | undefined, candidate: string | null): candidate is string {
  if (!field || !candidate) return false;
  return Boolean(field.options?.some((opt) => opt.value === candidate));
}

function getRouteSelectOptions(
  calc: { fields?: CalculatorField[]; routeFields?: CalculatorRouteFieldSpec[] },
  name: 'mode' | 'solveFor',
): string[] | undefined {
  const fullField = calc.fields?.find((f) => f.type === 'select' && f.name === name);
  if (fullField) {
    return (fullField.options ?? []).map((o) => o.value);
  }
  return calc.routeFields?.find((f) => f.name === name)?.options;
}

/**
 * Resolves and validates `?subject=`, `?calc=`, `?mode=`, and `?solveFor=` query params
 * against the real calculator registry without fabricating unsupported options.
 */
export function resolveCalculatorUrlState(
  searchParams: URLSearchParams,
  calculators: CalculatorDefinition[],
): ResolvedCalculatorUrlState {
  const rawSubject = searchParams.get('subject');
  const subject: CalculatorSubjectFilter =
    rawSubject === 'biology' || rawSubject === 'chemistry' || rawSubject === 'physics'
      ? rawSubject
      : 'all';

  const rawCalcId = searchParams.get('calc');
  const matchedCalc = rawCalcId ? calculators.find((c) => c.id === rawCalcId) : undefined;
  const fallbackCalc =
    calculators.find((c) => subject === 'all' || c.subject === subject) ?? calculators[0];
  const calc = matchedCalc ?? fallbackCalc;

  const modeField = getCalculatorModeField(calc);
  const rawMode = searchParams.get('mode');
  const mode = matchedCalc && isValidSelectValue(modeField, rawMode) ? rawMode : undefined;

  const solveForField = getCalculatorSolveForField(calc);
  const rawSolveFor = searchParams.get('solveFor');
  const solveFor = matchedCalc && isValidSelectValue(solveForField, rawSolveFor) ? rawSolveFor : undefined;

  return {
    subject,
    calc,
    calcParamValid: Boolean(matchedCalc),
    ...(mode ? { mode } : {}),
    ...(solveFor ? { solveFor } : {}),
  };
}

/**
 * Builds canonical URLSearchParams for `/tools/calculators` while preserving unrelated
 * caller/analytics query parameters and omitting default mode/solveFor values cleanly.
 */
export function buildCalculatorSearchParams(params: {
  existingParams?: URLSearchParams;
  subject: CalculatorSubjectFilter;
  calcId: string;
  mode?: string;
  solveFor?: string;
  calculators: CalculatorDefinition[];
}): URLSearchParams {
  const next = new URLSearchParams(params.existingParams);
  next.delete('mode');
  next.delete('solveFor');

  if (params.subject === 'all') {
    next.delete('subject');
  } else {
    next.set('subject', params.subject);
  }

  const calc = params.calculators.find((c) => c.id === params.calcId);
  if (!calc) {
    next.delete('calc');
    return next;
  }

  next.set('calc', calc.id);

  const modeField = getCalculatorModeField(calc);
  if (modeField && isValidSelectValue(modeField, params.mode ?? null) && params.mode !== modeField.defaultValue) {
    next.set('mode', params.mode!);
  }

  const solveForField = getCalculatorSolveForField(calc);
  if (
    solveForField &&
    isValidSelectValue(solveForField, params.solveFor ?? null) &&
    params.solveFor !== solveForField.defaultValue
  ) {
    next.set('solveFor', params.solveFor!);
  }

  return next;
}

/**
 * Validates any SCIENCEVERSE calculator route string (with optional ?subject, ?calc, ?mode, ?solveFor)
 * directly against ALL_CALCULATORS definitions and rejects arbitrary or mismatched parameters.
 */
export function isValidCalculatorRoute(
  route: string,
  calculators: ReadonlyArray<{
    id: string;
    subject: SubjectId;
    fields?: CalculatorField[];
    routeFields?: CalculatorRouteFieldSpec[];
  }>,
): boolean {
  if (!route || !route.startsWith('/tools/calculators')) return false;
  const qIndex = route.indexOf('?');
  const pathname = qIndex === -1 ? route : route.slice(0, qIndex);
  if (pathname !== '/tools/calculators') return false;
  if (qIndex === -1) return true;

  const rawQuery = route.slice(qIndex + 1);
  if (!rawQuery) return false;
  const search = new URLSearchParams(rawQuery);
  const seenKeys = new Set<string>();

  for (const [key] of search.entries()) {
    if (!ALLOWED_QUERY_KEYS.has(key)) return false;
    if (seenKeys.has(key)) return false; // Reject duplicate query params
    seenKeys.add(key);
  }

  const subject = search.get('subject');
  if (subject !== null && !VALID_URL_SUBJECTS.has(subject)) {
    return false;
  }

  const calcId = search.get('calc');
  const mode = search.get('mode');
  const solveFor = search.get('solveFor');

  if (!calcId) {
    // Allow subject-only filter (/tools/calculators?subject=chemistry), but never orphan mode/solveFor
    return mode === null && solveFor === null;
  }

  const calc = calculators.find((c) => c.id === calcId);
  if (!calc) return false;

  if (subject !== null && subject !== 'all' && subject !== calc.subject) {
    return false;
  }

  if (mode !== null) {
    const modeOpts = getRouteSelectOptions(calc, 'mode');
    if (!modeOpts || !modeOpts.includes(mode)) return false;
  }

  if (solveFor !== null) {
    const solveForOpts = getRouteSelectOptions(calc, 'solveFor');
    if (!solveForOpts || !solveForOpts.includes(solveFor)) return false;
  }

  return true;
}
