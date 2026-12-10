import type { PathwayDefinition } from './pathwaySchema.ts';
import { CELLULAR_RESPIRATION_PATHWAY } from './cellularRespirationData.ts';
import { CELLULAR_ENERGY_PATHWAYS } from './data/energyMetabolismData.ts';
import { PHOTOSYNTHESIS_SUITE_PATHWAYS } from './data/photosynthesisSuiteData.ts';
import { GENETICS_SYNTHESIS_PATHWAYS } from './data/geneticsSynthesisData.ts';
import { CARBOHYDRATE_METABOLISM_PATHWAYS } from './data/carbohydrateMetabolismData.ts';
import { LIPID_METABOLISM_PATHWAYS } from './data/lipidMetabolismData.ts';
import { AMINO_ACID_METABOLISM_PATHWAYS } from './data/aminoAcidMetabolismData.ts';
import { CELL_SIGNALLING_PATHWAYS } from './data/cellSignallingData.ts';

/**
 * Complete SCIENCEVERSE 3D Biological Pathway Catalog:
 * - #0 Flagship Integrated Cellular Respiration Showcase
 * - #1–#39 All 39 Canonical Pathways across 7 Biochemical Categories
 */
export const ADVANCED_PATHWAYS: PathwayDefinition[] = [
  CELLULAR_RESPIRATION_PATHWAY,
  ...CELLULAR_ENERGY_PATHWAYS,
  ...PHOTOSYNTHESIS_SUITE_PATHWAYS,
  ...GENETICS_SYNTHESIS_PATHWAYS,
  ...CARBOHYDRATE_METABOLISM_PATHWAYS,
  ...LIPID_METABOLISM_PATHWAYS,
  ...AMINO_ACID_METABOLISM_PATHWAYS,
  ...CELL_SIGNALLING_PATHWAYS,
];

export function getAdvancedPathwayById(id: string): PathwayDefinition {
  return ADVANCED_PATHWAYS.find((p) => p.id === id) ?? CELLULAR_RESPIRATION_PATHWAY;
}
