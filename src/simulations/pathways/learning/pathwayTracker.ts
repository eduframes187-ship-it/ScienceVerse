import type { PathwayCategory, PathwayDefinition } from '../pathwaySchema.ts';

export const CANONICAL_PATHWAY_CATEGORIES: PathwayCategory[] = [
  'Cellular Energy Metabolism',
  'Photosynthesis',
  'Genetics & Protein Synthesis',
  'Carbohydrate Metabolism',
  'Lipid Metabolism',
  'Amino Acid Metabolism',
  'Cell & Hormonal Signalling',
];

export interface PathwayProgressSummary {
  totalCanonical: number;
  completedCount: number;
  inProgressCount: number;
  plannedCount: number;
  byCategory: {
    category: PathwayCategory;
    completed: number;
    total: number;
  }[];
}

export function computePathwayExpansionProgress(pathways: PathwayDefinition[]): PathwayProgressSummary {
  const canonical = pathways.filter((p) => p.catalogNumber >= 1 && p.catalogNumber <= 39);
  const completed = canonical.filter((p) => p.status === 'completed').length;
  const inProgress = canonical.filter((p) => p.status === 'in-progress').length;
  const planned = canonical.filter((p) => p.status === 'planned').length;

  return {
    totalCanonical: canonical.length,
    completedCount: completed,
    inProgressCount: inProgress,
    plannedCount: planned,
    byCategory: CANONICAL_PATHWAY_CATEGORIES.map((category) => {
      const subset = canonical.filter((p) => p.category === category);
      return {
        category,
        completed: subset.filter((p) => p.status === 'completed').length,
        total: subset.length,
      };
    }),
  };
}
