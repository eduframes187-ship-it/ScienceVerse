import type {
  PathwayCameraViews,
  PathwayDefinition,
  PathwayQuizQuestion,
  BiochemicalReaction,
  EnzymeComplex,
  MetaboliteNode,
  PathwayCompartment,
  PathwayStageGroup,
  PathwayCategory,
  OrganelleEnvironment,
  PathwayAnimationMode,
  MisconceptionItem,
  PathwayVisualReference,
  AtpAccountingRow,
} from '../pathwaySchema.ts';

export interface CompactStepSpec {
  id: string;
  stageId: string;
  title: string;
  direction?: 'irreversible' | 'reversible';
  equationText: string;
  reactantIds: string[];
  productIds: string[];
  enzymeId: string;
  cofactorsIn?: string[];
  cofactorsOut?: string[];
  protonMovement?: string;
  electronTransfer?: string;
  deltaGNote: string;
  l1: string;
  l2: string;
  l3: string;
  l4: string;
  cameraPos?: [number, number, number];
  cameraTarget?: [number, number, number];
}

export interface CompactPathwayInput {
  catalogNumber: number;
  id: string;
  name: string;
  category: PathwayCategory;
  organelleEnvironment: OrganelleEnvironment;
  animationMode: PathwayAnimationMode;
  overallEquation: string;
  inputsSummary: string[];
  outputsSummary: string[];
  biologicalImportance: string;
  regulationSummary: string[];
  clinicalRelevance: string[];
  commonMisconceptions: MisconceptionItem[];
  quizQuestions: PathwayQuizQuestion[];
  visualReference: PathwayVisualReference;
  atpYieldSummary?: string;
  atpVariabilityExplanation?: string;
  atpAccounting?: AtpAccountingRow[];
  simplificationScope: string;
  references: string[];
  compartments: PathwayCompartment[];
  stages: PathwayStageGroup[];
  metabolites: MetaboliteNode[];
  enzymes: EnzymeComplex[];
  steps: CompactStepSpec[];
}

export function buildPathwayDefinition(input: CompactPathwayInput): PathwayDefinition {
  const reactions: BiochemicalReaction[] = input.steps.map((s, idx) => {
    const stage = input.stages.find((st) => st.id === s.stageId) ?? input.stages[0];
    return {
      id: s.id,
      stepNumber: idx + 1,
      stageId: s.stageId,
      title: s.title,
      direction: s.direction ?? 'irreversible',
      equationText: s.equationText,
      reactantIds: s.reactantIds,
      productIds: s.productIds,
      enzymeId: s.enzymeId,
      cofactorsIn: s.cofactorsIn ?? [],
      cofactorsOut: s.cofactorsOut ?? [],
      protonMovement: s.protonMovement,
      electronTransfer: s.electronTransfer,
      deltaGNote: s.deltaGNote,
      level1Overview: s.l1,
      level2Detailed: s.l2,
      level3Molecular: s.l3,
      level4Educational: s.l4,
      cameraPos: s.cameraPos ?? stage?.cameraPos ?? [0, 4.4, 9.2],
      cameraTarget: s.cameraTarget ?? stage?.cameraTarget ?? [0, 0.2, 0],
    };
  });

  const firstMet = input.metabolites[0]?.position ?? [0, 0.3, 0];
  const cameraViews: PathwayCameraViews = {
    overview: { pos: [0.0, 5.2, 10.6], target: [0.0, 0.2, 0.0] },
    cellular: { pos: [0.2, 3.5, 7.2], target: [0.0, 0.1, 0.0] },
    molecular: { pos: [firstMet[0] + 0.3, firstMet[1] + 1.8, firstMet[2] + 3.6], target: firstMet },
  };

  return {
    id: input.id,
    catalogNumber: input.catalogNumber,
    status: 'completed',
    name: input.name,
    category: input.category,
    organelleEnvironment: input.organelleEnvironment,
    animationMode: input.animationMode,
    overallEquation: input.overallEquation,
    inputsSummary: input.inputsSummary,
    outputsSummary: input.outputsSummary,
    biologicalImportance: input.biologicalImportance,
    regulationSummary: input.regulationSummary,
    clinicalRelevance: input.clinicalRelevance,
    commonMisconceptions: input.commonMisconceptions,
    quizQuestions: input.quizQuestions,
    visualReference: input.visualReference,
    cameraViews,
    atpYieldSummary: input.atpYieldSummary,
    atpVariabilityExplanation: input.atpVariabilityExplanation,
    atpAccounting: input.atpAccounting,
    simplificationScope: input.simplificationScope,
    references: input.references,
    compartments: input.compartments,
    stages: input.stages,
    metabolites: input.metabolites,
    enzymes: input.enzymes,
    reactions,
  };
}
