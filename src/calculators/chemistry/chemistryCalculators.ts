import type { CalculatorDefinition } from '../types.ts';
import {
  chemDilution,
  chemEmpiricalFormula,
  chemLimitingReagent,
  chemMolality,
  chemMolarity,
  chemMole,
  chemMolecularMass,
  chemPercentComp,
  chemStoichiometry,
} from './stoichiometryAndSolutions.ts';
import { chemBufferPh, chemPh } from './acidsBasesBuffers.ts';
import { chemGasLaws } from './gasLaws.ts';
import { chemEquilibrium, chemKinetics } from './equilibriumAndKinetics.ts';
import { chemElectrochemistry } from './electrochemistry.ts';

/**
 * Aggregated Chemistry calculator registry preserving original ordering across all 15 calculators.
 */
export const CHEMISTRY_CALCULATORS: CalculatorDefinition[] = [
  chemMole,
  chemMolarity,
  chemMolality,
  chemMolecularMass,
  chemPercentComp,
  chemDilution,
  chemPh,
  chemGasLaws,
  chemStoichiometry,
  chemEmpiricalFormula,
  chemLimitingReagent,
  chemBufferPh,
  chemEquilibrium,
  chemElectrochemistry,
  chemKinetics,
];
