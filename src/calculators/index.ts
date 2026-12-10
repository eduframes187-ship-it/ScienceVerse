import { BIOLOGY_CALCULATORS } from './biology/biologyCalculators.ts';
import { CHEMISTRY_CALCULATORS } from './chemistry/chemistryCalculators.ts';
import { PHYSICS_CALCULATORS } from './physics/physicsCalculators.ts';
import type { CalculatorDefinition } from './types.ts';

export const ALL_CALCULATORS: CalculatorDefinition[] = [
  ...BIOLOGY_CALCULATORS,
  ...CHEMISTRY_CALCULATORS,
  ...PHYSICS_CALCULATORS,
];

export { BIOLOGY_CALCULATORS, CHEMISTRY_CALCULATORS, PHYSICS_CALCULATORS };
