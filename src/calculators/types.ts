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
}

export interface CalculationOutput {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
}

export type CalculationResult =
  | {
      ok: true;
      outputs: CalculationOutput[];
      steps: string[];
      interpretation: string;
    }
  | {
      ok: false;
      error: string;
    };

export interface CalculatorDefinition {
  id: string;
  name: string;
  subject: SubjectId;
  category: string;
  description: string;
  formulaTex: string;
  variables: CalculatorVariable[];
  assumptions?: string;
  fields: CalculatorField[];
  presets?: Array<{ label: string; values: Record<string, string> }>;
  calculate: (inputs: Record<string, string>) => CalculationResult;
}
