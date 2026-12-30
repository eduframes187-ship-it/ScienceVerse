import type { SubjectId } from '../types/science';

export interface CalculatorVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface CalculatorField {
  name: string;
  label: string;
  type: 'number' | 'text' | 'select';
  unit?: string;
  placeholder?: string;
  defaultValue: string;
  step?: string;
  min?: string;
  options?: Array<{ value: string; label: string }>;
  /** Optional predicate to show/hide conditional fields based on selected mode */
  visibleWhen?: (inputs: Record<string, string>) => boolean;
  /** Optional dynamic label override for mode-dependent inputs */
  getLabel?: (inputs: Record<string, string>) => string;
  /** Optional dynamic unit label override for mode- or unit-dependent inputs */
  getUnit?: (inputs: Record<string, string>) => string;
  /** Defaults to true; set false for optional fields */
  required?: boolean;
}

export interface CalculationOutput {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
}

export interface CalculationTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export type CalculationResult =
  | {
      ok: true;
      outputs: CalculationOutput[];
      table?: CalculationTable;
      steps: string[];
      interpretation: string;
    }
  | {
      ok: false;
      error: string;
    };

export interface CalculatorRouteFieldSpec {
  name: 'mode' | 'solveFor';
  defaultValue: string;
  options: string[];
}

export interface CalculatorSummary {
  id: string;
  name: string;
  subject: SubjectId;
  category: string;
  description: string;
  formulaTex: string;
  assumptions?: string;
  variableMeanings: string[];
  fieldLabels: string[];
  routeFields?: CalculatorRouteFieldSpec[];
}

export interface CalculatorDefinition {
  id: string;
  name: string;
  subject: SubjectId;
  category: string;
  description: string;
  formulaTex: string;
  getFormulaTex?: (inputs: Record<string, string>) => string;
  variables: CalculatorVariable[];
  assumptions?: string;
  fields: CalculatorField[];
  presets?: Array<{ label: string; values: Record<string, string> }>;
  calculate: (inputs: Record<string, string>) => CalculationResult;
}
