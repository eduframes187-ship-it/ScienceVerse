import { ALL_CALCULATORS } from '../../../calculators/index.ts';
import type { CalculatorDefinition } from '../../../calculators/types.ts';
import { getCalculatorModeField } from '../../../calculators/urlState.ts';
import type { AiReferenceLink, ScienceSubjectScope } from '../../types.ts';
import { isValidScienceVerseRoute } from '../knowledgeRetriever.ts';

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

export function getCalc(id: string): CalculatorDefinition | undefined {
  return ALL_CALCULATORS.find((c) => c.id === id);
}

export function makeRef(
  title: string,
  route: string,
  kind: AiReferenceLink['kind'],
  subject: ScienceSubjectScope,
): AiReferenceLink {
  const safeRoute = isValidScienceVerseRoute(route) ? route : '/tools/calculators';
  return { title, route: safeRoute, kind, subject };
}

export function makeCalcRoute(calc: CalculatorDefinition, knownMode?: string): string {
  const base = `/tools/calculators?subject=${calc.subject}&calc=${calc.id}`;
  if (!knownMode) return base;
  const modeField = getCalculatorModeField(calc);
  if (!modeField || knownMode === modeField.defaultValue) return base;
  const isValidOption = modeField.options?.some((o) => o.value === knownMode);
  return isValidOption ? `${base}&mode=${encodeURIComponent(knownMode)}` : base;
}

export function makeCalcIdRef(
  calcId: string,
  fallbackTitle: string,
  fallbackSubject: ScienceSubjectScope,
  knownMode?: string,
): AiReferenceLink {
  const calc = getCalc(calcId);
  if (!calc) {
    return makeRef(fallbackTitle, '/tools/calculators', 'Calculator', fallbackSubject);
  }
  return makeRef(calc.name || fallbackTitle, makeCalcRoute(calc, knownMode), 'Calculator', calc.subject);
}

export function runCalculatorHelper(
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
    makeCalcRoute(calc, inputs.mode),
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
