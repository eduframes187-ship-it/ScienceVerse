export type PathwayCategory =
  | 'Cellular Energy Metabolism'
  | 'Photosynthesis'
  | 'Genetics & Protein Synthesis'
  | 'Carbohydrate Metabolism'
  | 'Lipid Metabolism'
  | 'Amino Acid Metabolism'
  | 'Cell & Hormonal Signalling';

export type OrganelleEnvironment =
  | 'mitochondrion-full'
  | 'cytosol-glycolysis'
  | 'mitochondrion-cristae'
  | 'fermentation-cytosol'
  | 'chloroplast-full'
  | 'thylakoid-closeup'
  | 'dna-replication-fork'
  | 'transcription-splice'
  | 'ribosome-er-golgi'
  | 'lipid-shuttle'
  | 'hepatocyte-urea-bridge'
  | 'signalling-membrane';

export type PathwayAnimationMode =
  | 'chemiosmosis'
  | 'photolysis-z-scheme'
  | 'metabolic-chain'
  | 'replication-fork'
  | 'transcription-splice'
  | 'translation-elongation'
  | 'carnitine-acyl'
  | 'membrane-signalling'
  | 'urea-bridge';

export type ViewScaleMode = 'overview' | 'cellular' | 'molecular';

export type MetaboliteShapeHint =
  | 'hexose'
  | 'triose'
  | 'ring'
  | 'carrier'
  | 'gas'
  | 'h2o'
  | 'diatomic'
  | 'ion'
  | 'macromolecule'
  | 'fatty-acid'
  | 'nucleotide'
  | 'polypeptide'
  | 'lipid-vesicle';

export type BiochemicalRole =
  | 'substrate'
  | 'intermediate'
  | 'product'
  | 'cofactor'
  | 'electron-carrier'
  | 'ion'
  | 'gas'
  | 'signal-ligand'
  | 'second-messenger'
  | 'macromolecule';

export type CompartmentId =
  | 'extracellular'
  | 'plasma-membrane'
  | 'cytoplasm'
  | 'outer-membrane'
  | 'intermembrane-space'
  | 'inner-membrane'
  | 'matrix'
  | 'stroma'
  | 'thylakoid-lumen'
  | 'thylakoid-membrane'
  | 'nucleus'
  | 'ribosome-cytosol'
  | 'er-golgi'
  | 'lipid-droplet';

export interface PathwayCompartment {
  id: CompartmentId;
  name: string;
  role: string;
  color: string;
}

export interface MetaboliteNode {
  id: string;
  name: string;
  shortLabel: string;
  formula?: string;
  carbonCount?: number;
  stageId: string;
  compartmentId: CompartmentId;
  role: BiochemicalRole;
  bioFunction: string;
  reactionRoleSummary: string;
  sourcePathway?: string;
  destinationPathway?: string;
  position: [number, number, number];
  shapeHint: MetaboliteShapeHint;
  color: string;
}

export interface EnzymeComplex {
  id: string;
  name: string;
  shortLabel: string;
  ecOrFamily: string;
  stageId: string;
  compartmentId: CompartmentId;
  functionDesc: string;
  substrateSummary?: string;
  productSummary?: string;
  mechanismNote?: string;
  position: [number, number, number];
  color: string;
  isMembraneComplex?: boolean;
  isRotor?: boolean;
  isReceptor?: boolean;
  isRibosome?: boolean;
  isHelicase?: boolean;
  isPolymerase?: boolean;
}

export interface BiochemicalReaction {
  id: string;
  stepNumber: number;
  stageId: string;
  title: string;
  direction: 'irreversible' | 'reversible';
  equationText: string;
  reactantIds: string[];
  productIds: string[];
  enzymeId: string;
  cofactorsIn: string[];
  cofactorsOut: string[];
  protonMovement?: string;
  electronTransfer?: string;
  deltaGNote: string;
  level1Overview: string;
  level2Detailed: string;
  level3Molecular: string;
  level4Educational: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface PathwayStageGroup {
  id: string;
  order: number;
  name: string;
  compartmentName: string;
  summary: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  netYieldBadge: string;
}

export interface AtpAccountingRow {
  source: string;
  coenzymes: string;
  atpEquivalentRange: string;
  mechanismNote: string;
}

export interface MisconceptionItem {
  myth: string;
  reality: string;
}

export interface PathwayQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PathwayVisualReference {
  environmentTitle: string;
  spatialLayout: string;
  directionalFlow: string;
  keyVisualCues: string[];
  imageUrl?: string;
}

export interface PathwayCameraViews {
  overview: { pos: [number, number, number]; target: [number, number, number] };
  cellular: { pos: [number, number, number]; target: [number, number, number] };
  molecular: { pos: [number, number, number]; target: [number, number, number] };
}

export interface PathwayStageSummary {
  name: string;
  summary: string;
}

export interface PathwayMetaboliteTerm {
  name: string;
  formula?: string;
}

export interface PathwayMetadata {
  id: string;
  catalogNumber: number;
  name: string;
  category: PathwayCategory;
  overallEquation: string;
  biologicalImportance: string;
  simplificationScope: string;
  stageCount: number;
  reactionCount: number;
  stages: PathwayStageSummary[];
  enzymeNames: string[];
  metabolites: PathwayMetaboliteTerm[];
}

export interface PathwayDefinition {
  id: string;
  catalogNumber: number; // 1–39 canonical pathways (0 for integrated Cellular Respiration showcase)
  status: 'completed' | 'in-progress' | 'planned';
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
  cameraViews: PathwayCameraViews;
  atpYieldSummary?: string;
  atpVariabilityExplanation?: string;
  atpAccounting?: AtpAccountingRow[];
  simplificationScope: string;
  references: string[];
  compartments: PathwayCompartment[];
  stages: PathwayStageGroup[];
  metabolites: MetaboliteNode[];
  enzymes: EnzymeComplex[];
  reactions: BiochemicalReaction[];
}
