import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_CYTOSOL = {
  id: 'cytoplasm' as const,
  name: 'Cytosol',
  role: 'Aqueous cytoplasmic compartment where soluble glycolytic and fermentation enzymes operate.',
  color: '#303C36',
};
const COMP_OMM = {
  id: 'outer-membrane' as const,
  name: 'Outer Mitochondrial Membrane / Porin & MPC',
  role: 'Permeable outer membrane and inner-membrane Pyruvate Carrier importing pyruvate into matrix.',
  color: '#7A543E',
};
const COMP_IMS = {
  id: 'intermembrane-space' as const,
  name: 'Intermembrane Space (IMS)',
  role: 'Proton-enriched aqueous compartment receiving H⁺ pumped by Complexes I, III, and IV.',
  color: '#4A5F6B',
};
const COMP_IMM = {
  id: 'inner-membrane' as const,
  name: 'Inner Mitochondrial Membrane (Cristae)',
  role: 'Cardiolipin-rich proton-impermeable membrane hosting Complexes I–IV, CoQ, Cyt c, and F₀F₁ ATP Synthase.',
  color: '#9E7356',
};
const COMP_MATRIX = {
  id: 'matrix' as const,
  name: 'Mitochondrial Matrix',
  role: 'Enzyme-dense interior housing PDH, Krebs Cycle enzymes, and F₁ catalytic crown.',
  color: '#472B29',
};

// 1. GLYCOLYSIS
export const GLYCOLYSIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 1,
  id: 'glycolysis-3d',
  name: 'Glycolysis (Embden-Meyerhof-Parnas Pathway)',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'cytosol-glycolysis',
  animationMode: 'metabolic-chain',
  overallEquation: 'Glucose (6C) + 2 NAD⁺ + 2 ADP + 2 Pᵢ → 2 Pyruvate (3C) + 2 Net ATP + 2 NADH + 2 H⁺ + 2 H₂O',
  inputsSummary: ['1 D-Glucose (C₆H₁₂O₆)', '2 ATP (Investment)', '2 NAD⁺', '4 ADP + 2 Pᵢ'],
  outputsSummary: ['2 Pyruvate (C₃H₃O₃⁻)', '4 ATP gross (+2 Net ATP)', '2 NADH + 2 H⁺', '2 H₂O'],
  atpYieldSummary: '2 ATP Invested · 4 ATP Generated (+2 Net ATP + 2 NADH)',
  biologicalImportance:
    'Universal cytoplasmic anaerobic breakdown of 6-carbon glucose into two 3-carbon pyruvates, generating rapid ATP even without oxygen and supplying carbon skeletons for biosynthesis.',
  regulationSummary: [
    'Hexokinase: feedback inhibited by its own product Glucose-6-Phosphate (G6P).',
    'Phosphofructokinase-1 (PFK-1): committed pacemaker activated by AMP & Fructose-2,6-bisphosphate; inhibited by ATP & Citrate.',
    'Pyruvate Kinase: activated feed-forward by Fructose-1,6-bisphosphate; inhibited by ATP & Alanine.',
  ],
  clinicalRelevance: [
    'Warburg Effect: rapidly dividing tumor cells elevate aerobic glycolysis for biosynthetic precursors.',
    'Pyruvate kinase deficiency in erythrocytes causes hemolytic anemia because RBCs lack mitochondria.',
  ],
  commonMisconceptions: [
    { myth: 'Glycolysis happens inside mitochondria.', reality: 'All 10 enzymes of glycolysis are soluble in the cytoplasm (cytosol).' },
    { myth: 'Glycolysis makes 4 net ATP.', reality: '4 ATP are formed during the payoff phase, minus 2 ATP invested in steps 1 and 3 = +2 Net ATP.' },
  ],
  quizQuestions: [
    {
      id: 'gly-q1',
      question: 'Which enzyme catalyzes the primary committed, allosterically regulated pacemaker step of glycolysis?',
      options: ['Hexokinase', 'Phosphofructokinase-1 (PFK-1)', 'Enolase'],
      correctIndex: 1,
      explanation: 'PFK-1 commits F6P to glycolytic breakdown (FBP formation) and integrates cellular energy charge (ATP/AMP) and F2,6BP.',
    },
    {
      id: 'gly-q2',
      question: 'How many ATP molecules are invested vs. gained gross per glucose in glycolysis?',
      options: ['2 invested, 4 gross (+2 net)', '1 invested, 2 gross (+1 net)', '4 invested, 6 gross (+2 net)'],
      correctIndex: 0,
      explanation: 'Hexokinase (-1 ATP) and PFK-1 (-1 ATP) consume 2 ATP; PGK (+2 ATP) and Pyruvate Kinase (+2 ATP) produce 4 ATP gross.',
    },
  ],
  visualReference: {
    environmentTitle: 'Cytoplasmic Enzyme Track + Mitochondrial Import Portal',
    spatialLayout: '10-step linear reaction track across cytosol bench toward right-hand mitochondrial pyruvate entry portal.',
    directionalFlow: 'Hexose Investment (Glucose → FBP) → C3 Cleavage (G3P/DHAP) → Payoff Oxidation & Substrate Phosphorylation → Pyruvate.',
    keyVisualCues: ['6C hexose rings split cleanly into 3C triose chains', '2 ATP investment vs 4 ATP payoff markers', 'NADH formed at Step 6 GAPDH'],
    imageUrl: '/images/pathways/01-glycolysis.jpg',
  },
  simplificationScope:
    'Displays key canonical 6-carbon and 3-carbon intermediates linearly along the cytosol workbench while grouping enediol/cis-trans transition states.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer, SCIENTIFIC_REFERENCE_LIBRARY.kegg],
  compartments: [COMP_CYTOSOL, COMP_OMM],
  stages: [
    {
      id: 'gly-s1',
      order: 1,
      name: '1. Energy Investment Phase (Steps 1–5)',
      compartmentName: 'Cytosol',
      summary: 'Two ATP molecules phosphorylate glucose and fructose-6-phosphate before aldolase splits FBP into trioses.',
      cameraPos: [-3.1, 3.4, 6.2],
      cameraTarget: [-2.4, 0.2, 0.0],
      netYieldBadge: '-2 ATP Invested',
    },
    {
      id: 'gly-s2',
      order: 2,
      name: '2. Oxidation & Payoff Phase (Steps 6–10)',
      compartmentName: 'Cytosol',
      summary: 'GAPDH reduces NAD⁺ to NADH (×2); PGK and Pyruvate Kinase synthesize 4 ATP gross via substrate-level phosphorylation.',
      cameraPos: [2.4, 3.4, 6.2],
      cameraTarget: [2.0, 0.2, 0.0],
      netYieldBadge: '+4 ATP Gross (+2 Net) · +2 NADH',
    },
  ],
  metabolites: [
    { id: 'g-glc', name: 'D-Glucose', shortLabel: 'Glucose (6C)', formula: 'C₆H₁₂O₆', carbonCount: 6, stageId: 'gly-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Primary dietary hexose entering glycolysis.', reactionRoleSummary: 'Phosphorylated at C-6.', destinationPathway: 'Pentose Phosphate / Glycogenesis / Glycolysis', position: [-4.4, 0.35, -0.4], shapeHint: 'hexose', color: '#B58261' },
    { id: 'g-g6p', name: 'Glucose-6-Phosphate', shortLabel: 'G6P', formula: 'C₆H₁₁O₉P²⁻', carbonCount: 6, stageId: 'gly-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Traps glucose inside cell by adding anionic phosphate.', reactionRoleSummary: 'Isomerized to F6P.', position: [-3.1, 0.35, 0.3], shapeHint: 'hexose', color: '#78977D' },
    { id: 'g-fbp', name: 'Fructose-1,6-Bisphosphate', shortLabel: 'F1,6BP', formula: 'C₆H₁₀O₁₂P₂⁴⁻', carbonCount: 6, stageId: 'gly-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Committed doubly phosphorylated hexose.', reactionRoleSummary: 'Cleaved into G3P + DHAP.', position: [-1.5, 0.4, -0.25], shapeHint: 'hexose', color: '#B97C72' },
    { id: 'g-g3p', name: 'Glyceraldehyde-3-Phosphate (×2)', shortLabel: '2× G3P (3C)', formula: 'C₃H₅O₆P²⁻', carbonCount: 3, stageId: 'gly-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Oxidizable triose substrate.', reactionRoleSummary: 'Oxidized + phosphorylated to 1,3-BPG.', position: [0.2, 0.35, 0.25], shapeHint: 'triose', color: '#718C9B' },
    { id: 'g-bpg', name: '1,3-Bisphosphoglycerate (×2)', shortLabel: '1,3-BPG', formula: 'C₃H₄O₁₀P₂⁴⁻', carbonCount: 3, stageId: 'gly-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'High-energy acyl-phosphate donor.', reactionRoleSummary: 'Donates ~P to ADP (+2 ATP).', position: [1.8, 0.45, -0.25], shapeHint: 'triose', color: '#B58261' },
    { id: 'g-pep', name: 'Phosphoenolpyruvate (×2)', shortLabel: 'PEP (3C)', formula: 'C₃H₂O₆P³⁻', carbonCount: 3, stageId: 'gly-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Ultra-high phosphoryl transfer potential (-61.9 kJ/mol).', reactionRoleSummary: 'Drives final pyruvate kinase ATP synthesis.', position: [3.1, 0.35, 0.25], shapeHint: 'triose', color: '#82799B' },
    { id: 'g-pyr', name: 'Pyruvate (×2)', shortLabel: '2× Pyruvate', formula: 'C₃H₃O₃⁻', carbonCount: 3, stageId: 'gly-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Final glycolytic product heading to PDH or LDH.', reactionRoleSummary: 'Imported into mitochondrial matrix when O₂ available.', position: [4.3, 0.35, -0.1], shapeHint: 'triose', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-hk-pfk', name: 'Hexokinase & PFK-1 Pacemaker Complex', shortLabel: 'HK / PFK-1', ecOrFamily: 'EC 2.7.1.1 / 2.7.1.11', stageId: 'gly-s1', compartmentId: 'cytoplasm', functionDesc: 'Invest 2 ATP to trap & commit glucose-6-P to F1,6-bisphosphate.', mechanismNote: 'Mg²⁺ chelates ATP γ-phosphate for nucleophilic attack by C6-OH / C1-OH.', position: [-3.0, -0.1, -0.35], color: '#78977D' },
    { id: 'enz-ald', name: 'Aldolase & Triose-P Isomerase', shortLabel: 'Aldolase / TPI', ecOrFamily: 'EC 4.1.2.13 / 5.3.1.1', stageId: 'gly-s1', compartmentId: 'cytoplasm', functionDesc: 'Cleaves 6C F1,6BP into DHAP + G3P and equilibrates into 2× G3P.', position: [-0.7, -0.1, 0.2], color: '#718C9B' },
    { id: 'enz-gapdh', name: 'GAPDH & Phosphoglycerate Kinase', shortLabel: 'GAPDH / PGK', ecOrFamily: 'EC 1.2.1.12 / 2.7.2.3', stageId: 'gly-s2', compartmentId: 'cytoplasm', functionDesc: 'Reduces 2 NAD⁺ → 2 NADH and generates first 2 ATP per glucose.', position: [1.1, -0.1, -0.2], color: '#B58261' },
    { id: 'enz-pk', name: 'Enolase & Pyruvate Kinase', shortLabel: 'Enolase / PK', ecOrFamily: 'EC 4.2.1.11 / 2.7.1.40', stageId: 'gly-s2', compartmentId: 'cytoplasm', functionDesc: 'Generates high-energy PEP and transfers ~P to ADP yielding Pyruvate + ATP.', position: [3.6, -0.1, 0.1], color: '#82799B' },
  ],
  steps: [
    {
      id: 'gly-step-1', stageId: 'gly-s1', title: 'Steps 1–3: Phosphorylation & PFK-1 Commitment',
      equationText: 'Glucose + 2 ATP → Fructose-1,6-bisphosphate + 2 ADP',
      reactantIds: ['g-glc', 'g-g6p'], productIds: ['g-fbp'], enzymeId: 'enz-hk-pfk',
      cofactorsIn: ['2 ATP', 'Mg²⁺'], cofactorsOut: ['2 ADP'],
      deltaGNote: 'ΔG°′ = -16.7 (HK) & -14.2 kJ/mol (PFK-1, irreversible)',
      l1: 'Two ATP energy tokens prepare glucose so it is trapped in the cell and symmetrical enough to split.',
      l2: 'Hexokinase creates G6P; Phosphoglucose Isomerase forms F6P; PFK-1 invests the 2nd ATP to lock in commitment.',
      l3: 'PFK-1 tetramer shifts between T (inhibited by ATP/citrate) and R (activated by AMP & Fructose-2,6-BP) conformations.',
      l4: 'C-6 and C-1 hydroxyls execute SN2 in-line attacks on ATP γ-phosphorus coordinated by active-site Mg²⁺.',
    },
    {
      id: 'gly-step-2', stageId: 'gly-s1', title: 'Steps 4–5: Aldolase C6 → 2× C3 Cleavage',
      direction: 'reversible', equationText: 'Fructose-1,6-bisphosphate ⇌ DHAP + G3P ⇌ 2 × G3P',
      reactantIds: ['g-fbp'], productIds: ['g-g3p'], enzymeId: 'enz-ald',
      deltaGNote: 'Pulled forward by rapid downstream G3P oxidation',
      l1: 'The 6-carbon sugar splits in half into two 3-carbon pieces (both funnel into G3P).',
      l2: 'Aldolase cleaves F1,6BP into DHAP + G3P; Triose Phosphate Isomerase converts DHAP to G3P so two G3P molecules enter Step 6.',
      l3: 'Class I aldolase uses an active-site lysine Schiff-base intermediate for retro-aldol cleavage.',
      l4: 'TPI approaches diffusion-controlled catalytic perfection via a cis-enediolate intermediate shuttled by Glu-165.',
    },
    {
      id: 'gly-step-3', stageId: 'gly-s2', title: 'Steps 6–7: Oxidation & First Substrate ATP (+2 ATP)',
      direction: 'reversible', equationText: '2 G3P + 2 NAD⁺ + 2 Pᵢ + 2 ADP → 2 × 3-PG + 2 NADH + 2 ATP',
      reactantIds: ['g-g3p'], productIds: ['g-bpg'], enzymeId: 'enz-gapdh',
      cofactorsIn: ['2 NAD⁺', '2 Pᵢ', '2 ADP'], cofactorsOut: ['2 NADH', '2 ATP'],
      electronTransfer: 'Hydride (:H⁻) transferred from C-1 aldehyde of G3P to NAD⁺',
      deltaGNote: 'Free energy of aldehyde oxidation is conserved in a mixed acyl-phosphate anhydride',
      l1: 'Hydrogen electrons load onto NADH carriers while inorganic phosphate creates the first ATP payoff.',
      l2: 'GAPDH adds Pᵢ without spending ATP to form 1,3-BPG; PGK transfers that phosphate to ADP (+2 ATP).',
      l3: 'Active-site Cys-149 forms a covalent thiohemiacetal, oxidized to a thioester before phosphorolysis releases 1,3-BPG.',
      l4: 'This step stops completely if cytosolic NAD⁺ is depleted — explaining why fermentation is needed under hypoxia.',
    },
    {
      id: 'gly-step-4', stageId: 'gly-s2', title: 'Steps 8–10: Enolase & Pyruvate Kinase (+2 ATP Net)',
      equationText: '2 PEP + 2 ADP → 2 Pyruvate + 2 ATP',
      reactantIds: ['g-bpg', 'g-pep'], productIds: ['g-pyr'], enzymeId: 'enz-pk',
      cofactorsIn: ['2 ADP', 'Mg²⁺', 'K⁺'], cofactorsOut: ['2 ATP', '2 H₂O'],
      deltaGNote: 'ΔG°′ = -31.4 kJ/mol per pyruvate (spontaneous enol → keto tautomerization)',
      l1: 'Dehydration builds supercharged PEP, producing two final Pyruvate molecules and the remaining 2 ATP.',
      l2: 'Phosphoglycerate mutase shifts P from C-3 to C-2; Enolase eliminates H₂O to make PEP; Pyruvate Kinase yields 2 ATP.',
      l3: 'PEP hydrolysis drives phosphoryl transfer largely because unstable enol-pyruvate rapidly tautomerizes to keto-pyruvate.',
      l4: 'Enolase requires two divalent Mg²⁺ ions; Fluoride ions inhibit Enolase by forming a fluorophosphate complex.',
    },
  ],
});

// 2. PYRUVATE OXIDATION
export const PYRUVATE_OXIDATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 2,
  id: 'pyruvate-oxidation-3d',
  name: 'Pyruvate Oxidation (The PDH Link Reaction)',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'carnitine-acyl',
  overallEquation: '2 Pyruvate + 2 NAD⁺ + 2 CoA-SH → 2 Acetyl-CoA + 2 CO₂ + 2 NADH + 2 H⁺',
  inputsSummary: ['2 Pyruvate (from Glycolysis)', '2 CoA-SH', '2 NAD⁺'],
  outputsSummary: ['2 Acetyl-CoA (2C)', '2 CO₂ (Released)', '2 NADH (~5 ATP equiv via ETC)'],
  atpYieldSummary: '0 Direct ATP · 2 Matrix NADH (~5 ATP equiv per Glucose)',
  biologicalImportance:
    'Irreversibly commits carbohydrate-derived pyruvate carbons to mitochondrial Acetyl-CoA oxidation, linking cytosolic glycolysis to the Krebs Cycle.',
  regulationSummary: [
    'Allosterically inhibited by Acetyl-CoA & NADH; activated by CoA-SH & NAD⁺.',
    'Covalent inactivation: PDH Kinase phosphorylates E1; Insulin & Ca²⁺ activate PDH Phosphatase.',
  ],
  clinicalRelevance: [
    'Thiamine (Vitamin B₁ / TPP) deficiency (Beriberi / Wernicke-Korsakoff) impairs E1 decarboxylation.',
    'Arsenite/mercury bind reduced E2 dihydrolipoamide sulfhydryls, blocking PDH and Krebs entry.',
  ],
  commonMisconceptions: [
    { myth: 'Pyruvate directly enters the Krebs Cycle without modification.', reality: 'Pyruvate (3C) must first be transported into the matrix and decarboxylated by PDH into 2C Acetyl-CoA.' },
  ],
  quizQuestions: [
    {
      id: 'pdh-q1',
      question: 'Which five cofactors act sequentially across the E1, E2, and E3 subunits of the PDH complex?',
      options: ['Biotin, PLP, FMN, Fe-S, Heme', 'TPP, Lipoate, CoA-SH, FAD, NAD⁺', 'NADP⁺, Glutathione, B12, Zn²⁺, ATP'],
      correctIndex: 1,
      explanation: 'E1 uses TPP (B1), E2 uses covalently attached Lipoamide & CoA-SH, and E3 uses FAD to reduce NAD⁺ → NADH.',
    },
    {
      id: 'pdh-q2',
      question: 'What happens to the carboxyl carbon removed from pyruvate?',
      options: ['Incorporated into ATP', 'Released as CO₂ gas', 'Converted to lactate'],
      correctIndex: 1,
      explanation: 'E1 pyruvate dehydrogenase decarboxylates C-1 of pyruvate, releasing 1 CO₂ per pyruvate (2 CO₂ per glucose).',
    },
  ],
  visualReference: {
    environmentTitle: 'Mitochondrial Inner Membrane MPC → Matrix PDH Megacomplex',
    spatialLayout: 'Pyruvate crosses inner cristae via MPC transporter to a 3-subunit swinging lipoamide arm E1-E2-E3 complex.',
    directionalFlow: 'IMS Pyruvate → MPC Symporter → Matrix PDH E1 (CO₂ loss) → E2 (Acetyl-CoA) → E3 (NADH).',
    keyVisualCues: ['Swinging lipoamide-lysine arm shuttling acetyl group', 'CO₂ release bubble', 'High-energy thioester Acetyl-CoA'],
    imageUrl: '/images/pathways/02-pyruvate-oxidation.jpg',
  },
  simplificationScope: 'Displays one representative E1–E2–E3 catalytic catalytic triad rather than the full 60-subunit icosahedral mammalian E2 core.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_IMS, COMP_IMM, COMP_MATRIX],
  stages: [
    {
      id: 'pdh-s1', order: 1, name: '1. Mitochondrial Pyruvate Import & E1 Decarboxylation', compartmentName: 'IMM / Matrix',
      summary: 'Pyruvate enters via Mitochondrial Pyruvate Carrier (H⁺ symport) and loses CO₂ on TPP.',
      cameraPos: [-2.4, 3.2, 6.0], cameraTarget: [-1.5, 0.2, 0], netYieldBadge: '-2 CO₂',
    },
    {
      id: 'pdh-s2', order: 2, name: '2. E2 Thioester Transfer & E3 NAD⁺ Reduction', compartmentName: 'Matrix',
      summary: 'Lipoamide transfers acetyl to CoA-SH while E3 regenerates oxidized lipoamide via FAD → NADH.',
      cameraPos: [2.2, 3.2, 6.0], cameraTarget: [1.5, 0.0, 0], netYieldBadge: '+2 Acetyl-CoA · +2 NADH',
    },
  ],
  metabolites: [
    { id: 'po-pyr', name: 'Pyruvate (Cytosolic/IMS)', shortLabel: 'Pyruvate', formula: 'C₃H₃O₃⁻', carbonCount: 3, stageId: 'pdh-s1', compartmentId: 'intermembrane-space', role: 'substrate', bioFunction: 'Three-carbon end product of glycolysis.', reactionRoleSummary: 'Symported with H⁺ across IMM.', position: [-3.2, 0.9, 0], shapeHint: 'triose', color: '#9BB59F' },
    { id: 'po-co2', name: 'Carbon Dioxide (×2)', shortLabel: 'CO₂', formula: 'CO₂', carbonCount: 1, stageId: 'pdh-s1', compartmentId: 'matrix', role: 'gas', bioFunction: 'First oxidized carbon exhaled per pyruvate.', reactionRoleSummary: 'Diffuses freely out of mitochondrion.', position: [-0.4, 0.85, -0.9], shapeHint: 'gas', color: '#9CA3A8' },
    { id: 'po-accoa', name: 'Acetyl-CoA (×2)', shortLabel: 'Acetyl-CoA', formula: 'C₂₃H₃₈N₇O₁₇P₃S', carbonCount: 2, stageId: 'pdh-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Activated 2-carbon acetyl thioester feeding Krebs Cycle.', reactionRoleSummary: 'Combines with Oxaloacetate to yield Citrate.', position: [2.6, -0.45, -0.2], shapeHint: 'carrier', color: '#B58261' },
    { id: 'po-nadh', name: 'NADH + H⁺', shortLabel: 'NADH', formula: 'C₂₁H₂₉N₇O₁₄P₂', stageId: 'pdh-s2', compartmentId: 'matrix', role: 'electron-carrier', bioFunction: 'High-energy electron carrier.', reactionRoleSummary: 'Transfers 2e⁻ to Complex I.', position: [3.2, -0.4, 0.7], shapeHint: 'carrier', color: '#718C9B' },
  ],
  enzymes: [
    { id: 'enz-mpc', name: 'Mitochondrial Pyruvate Carrier (MPC1/2)', shortLabel: 'MPC Carrier', ecOrFamily: 'SLC54 Transmembrane Symporter', stageId: 'pdh-s1', compartmentId: 'inner-membrane', functionDesc: 'Imports pyruvate into matrix driven by proton gradient.', isMembraneComplex: true, position: [-2.0, 0.0, 0], color: '#78977D' },
    { id: 'enz-pdh-complex', name: 'Pyruvate Dehydrogenase Complex (E1–E2–E3)', shortLabel: 'PDH E1–E2–E3', ecOrFamily: 'EC 1.2.4.1 / 2.3.1.12 / 1.8.1.4', stageId: 'pdh-s2', compartmentId: 'matrix', functionDesc: 'Decarboxylates pyruvate, builds Acetyl-CoA thioester, and reduces NAD⁺.', mechanismNote: 'Substrate channeling prevents loss of hydroxyethyl-TPP intermediate.', position: [0.6, -0.5, 0], color: '#B58261' },
  ],
  steps: [
    {
      id: 'po-step-1', stageId: 'pdh-s1', title: 'MPC Import & E1 TPP Decarboxylation',
      equationText: 'Pyruvate + H⁺(IMS) + TPP → Hydroxyethyl-TPP + CO₂',
      reactantIds: ['po-pyr'], productIds: ['po-co2'], enzymeId: 'enz-mpc',
      cofactorsIn: ['TPP (Vitamin B₁)', 'H⁺'], cofactorsOut: ['CO₂'],
      protonMovement: 'H⁺ co-transported inward across IMM via MPC',
      deltaGNote: 'Highly favorable irreversible decarboxylation step',
      l1: 'Pyruvate enters the mitochondria and releases its first CO₂ waste molecule.',
      l2: 'MPC moves pyruvate across the impermeable inner membrane; E1 uses Vitamin B₁ (TPP) to cleave the carboxyl carbon.',
      l3: 'TPP thiazolium carbanion stabilizes the acyl-anion equivalent of hydroxyethyl-TPP prior to lipoamide attack.',
      l4: 'Clinical lock: without Vitamin B₁, PDH stalls and pyruvate diverts to lactate causing neurological lactate toxicity.',
    },
    {
      id: 'po-step-2', stageId: 'pdh-s2', title: 'E2 Lipoamide Transfer & E3 NADH Generation',
      equationText: 'Hydroxyethyl-TPP + CoA-SH + NAD⁺ → Acetyl-CoA + NADH + TPP',
      reactantIds: ['po-pyr'], productIds: ['po-accoa', 'po-nadh'], enzymeId: 'enz-pdh-complex',
      cofactorsIn: ['Lipoate', 'CoA-SH', 'FAD', 'NAD⁺'], cofactorsOut: ['Acetyl-CoA', 'NADH'],
      electronTransfer: '2e⁻ transferred Lipoamide(-SH)₂ → FAD → NAD⁺',
      deltaGNote: 'ΔG°′ = -33.4 kJ/mol overall; strictly irreversible in animals',
      l1: 'The 2-carbon acetyl fragment hooks onto CoA while electrons charge NAD⁺ into NADH.',
      l2: 'E2 swings the acetyl-lipoamide arm to CoA-SH (making Acetyl-CoA); E3 reoxidizes lipoamide via FAD and NAD⁺.',
      l3: 'Animals cannot convert Acetyl-CoA back into pyruvate because PDH is irreversible and there is no glyoxylate shunt.',
      l4: 'Substrate channeling along the 14 Å lipoyllysine tether increases catalytic rate and protects reactive intermediates.',
    },
  ],
});

// 3. KREBS CYCLE
export const KREBS_CYCLE_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 3,
  id: 'krebs-3d',
  name: 'Krebs (Citric Acid / TCA) Cycle',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'metabolic-chain',
  overallEquation: 'Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pᵢ + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA-SH + 2 H⁺',
  inputsSummary: ['2 Acetyl-CoA (per glucose)', '6 NAD⁺ & 2 FAD', '2 GDP + 2 Pᵢ', '4 H₂O'],
  outputsSummary: ['4 CO₂', '6 NADH & 2 FADH₂', '2 GTP (= 2 ATP equiv)'],
  atpYieldSummary: '2 GTP(ATP) Direct + 6 NADH + 2 FADH₂ (~20 ATP equiv per Glucose)',
  biologicalImportance:
    'Final cyclic hub oxidizing acetyl carbons to CO₂ while harvesting high-energy electrons (NADH/FADH₂) and supplying amphibolic precursors (heme, amino acids).',
  regulationSummary: [
    'Citrate Synthase: inhibited by ATP, NADH, Succinyl-CoA, and Citrate.',
    'Isocitrate Dehydrogenase: activated by ADP & Ca²⁺; inhibited by ATP & NADH.',
    'α-Ketoglutarate Dehydrogenase: inhibited by Succinyl-CoA & NADH; activated by Ca²⁺.',
  ],
  clinicalRelevance: [
    'Succinate Dehydrogenase (Complex II) mutations lead to succinate accumulation & hereditary paraganglioma.',
    'Fluoroacetate poisons aconitase by turning into fluorocitrate.',
  ],
  commonMisconceptions: [
    { myth: 'The two CO₂ released in the first turn are the exact 2 carbons that just entered from Acetyl-CoA.', reality: 'The stereochemical asymmetry of citrate means the two CO₂ come from the pre-existing Oxaloacetate carboxyl groups in Turn 1.' },
  ],
  quizQuestions: [
    {
      id: 'kr-q1',
      question: 'Which Krebs Cycle enzyme is directly embedded in the inner mitochondrial membrane as Complex II?',
      options: ['Citrate Synthase', 'Succinate Dehydrogenase', 'Malate Dehydrogenase'],
      correctIndex: 1,
      explanation: 'Succinate Dehydrogenase transfers 2e⁻ from succinate directly to FAD → Fe-S centers → CoQ inside the cristae membrane.',
    },
    {
      id: 'kr-q2',
      question: 'For ONE turn of the Krebs Cycle (1 Acetyl-CoA), what are the reduced electron-carrier outputs?',
      options: ['1 NADH, 1 FADH₂', '3 NADH, 1 FADH₂', '6 NADH, 2 FADH₂'],
      correctIndex: 1,
      explanation: 'Each Acetyl-CoA yields 3 NADH (steps 3, 4, 8), 1 FADH₂ (step 6), 1 GTP, and 2 CO₂. Double these per glucose.',
    },
  ],
  visualReference: {
    environmentTitle: 'Circular Mitochondrial Matrix Track + Membrane Complex II Anchor',
    spatialLayout: 'Ring arranged inside the mitochondrial matrix below the inner cristae membrane, with SDH anchored right onto the membrane.',
    directionalFlow: 'Acetyl-CoA + OAA → Citrate (6C) → Isocitrate → α-KG (5C) → Succinyl-CoA (4C) → Succinate → Fumarate → Malate → OAA.',
    keyVisualCues: ['Closed 8-step cycle ring in matrix', 'Complex II touching cristae bilayer', '3 NADH + 1 FADH₂ + 1 GTP output points'],
    imageUrl: '/images/pathways/03-krebs-cycle.jpg',
  },
  simplificationScope: 'Combines conformational citrate synthase open/close dynamics with representative 6C→5C→4C carbon-count nodes around the matrix ring.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MATRIX, COMP_IMM],
  stages: [
    { id: 'kr-s1', order: 1, name: '1. Condensation & Decarboxylation (6C → 5C → 4C)', compartmentName: 'Matrix', summary: 'Citrate → Isocitrate → α-KG → Succinyl-CoA releases 2 CO₂ and 2 NADH.', cameraPos: [-2.8, 3.2, 5.2], cameraTarget: [-2.0, -0.5, 0], netYieldBadge: '2 CO₂ · 2 NADH' },
    { id: 'kr-s2', order: 2, name: '2. GTP Payoff & OAA Regeneration (4C → 4C)', compartmentName: 'Matrix / IMM', summary: 'Succinyl-CoA → Succinate → Fumarate → Malate → OAA produces GTP, FADH₂, and 3rd NADH.', cameraPos: [-1.2, 3.2, 5.4], cameraTarget: [-2.0, -0.4, 0], netYieldBadge: '1 GTP · 1 FADH₂ · 1 NADH' },
  ],
  metabolites: [
    { id: 'k-cit', name: 'Citrate (6C)', shortLabel: 'Citrate', formula: 'C₆H₅O₇³⁻', carbonCount: 6, stageId: 'kr-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'First tricarboxylic acid intermediate; exports to cytosol for FA synthesis.', reactionRoleSummary: 'Isomerized via cis-aconitate to Isocitrate.', position: [-2.9, -0.45, -1.0], shapeHint: 'hexose', color: '#B58261' },
    { id: 'k-akg', name: 'α-Ketoglutarate (5C)', shortLabel: 'α-KG (5C)', formula: 'C₅H₄O₅²⁻', carbonCount: 5, stageId: 'kr-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Hub keto-acid linking TCA to glutamate/amino-acid nitrogen balance.', reactionRoleSummary: 'Decarboxylated to Succinyl-CoA (+CO₂, +NADH).', position: [-1.1, -0.45, -0.7], shapeHint: 'triose', color: '#B97C72' },
    { id: 'k-scoa', name: 'Succinyl-CoA (4C)', shortLabel: 'Succinyl-CoA', formula: 'C₂₅H₄₀N₇O₁₉P₃S', carbonCount: 4, stageId: 'kr-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'High-energy thioester precursor for GTP & heme biosynthesis.', reactionRoleSummary: 'Cleaved to Succinate driving GDP + Pᵢ → GTP.', position: [-0.9, -0.45, 0.7], shapeHint: 'carrier', color: '#82799B' },
    { id: 'k-succ', name: 'Succinate (4C)', shortLabel: 'Succinate', formula: 'C₄H₄O₄²⁻', carbonCount: 4, stageId: 'kr-s2', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Oxidized right at Inner Membrane Complex II.', reactionRoleSummary: 'Oxidized to Fumarate (+FADH₂).', position: [-2.1, -0.1, 1.15], shapeHint: 'triose', color: '#78977D' },
    { id: 'k-mal', name: 'L-Malate (4C)', shortLabel: 'Malate', formula: 'C₄H₄O₅²⁻', carbonCount: 4, stageId: 'kr-s2', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Hydrated from fumarate.', reactionRoleSummary: 'Oxidized to Oxaloacetate (+3rd NADH).', position: [-3.3, -0.45, 0.75], shapeHint: 'triose', color: '#718C9B' },
    { id: 'k-oaa', name: 'Oxaloacetate (4C)', shortLabel: 'OAA (4C)', formula: 'C₄H₂O₅²⁻', carbonCount: 4, stageId: 'kr-s2', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Regenerated acceptor initiating every new turn with Acetyl-CoA.', reactionRoleSummary: 'Condenses with Acetyl-CoA → Citrate.', position: [-3.5, -0.45, -0.25], shapeHint: 'triose', color: '#D1A284' },
  ],
  enzymes: [
    { id: 'enz-cs-idh', name: 'Citrate Synthase, Aconitase & Isocitrate DH', shortLabel: 'CS / Acon / IDH', ecOrFamily: 'EC 2.3.3.1 / 4.2.1.3 / 1.1.1.41', stageId: 'kr-s1', compartmentId: 'matrix', functionDesc: 'Condenses Acetyl-CoA + OAA → Citrate → Isocitrate → α-KG (+CO₂, NADH).', position: [-2.0, -0.65, -0.9], color: '#B58261' },
    { id: 'enz-kgdh-scs', name: 'α-KG DH & Succinyl-CoA Synthetase', shortLabel: 'KGDH / SCS', ecOrFamily: 'EC 1.2.4.2 / 6.2.1.4', stageId: 'kr-s1', compartmentId: 'matrix', functionDesc: 'Releases 2nd CO₂ + 2nd NADH, then generates GTP via substrate-level phosphorylation.', position: [-1.0, -0.65, 0.05], color: '#82799B' },
    { id: 'enz-sdh-c2', name: 'Succinate Dehydrogenase (Complex II)', shortLabel: 'SDH (Complex II)', ecOrFamily: 'EC 1.3.5.1', stageId: 'kr-s2', compartmentId: 'inner-membrane', functionDesc: 'Membrane-bound enzyme converting Succinate → Fumarate and reducing FAD → CoQH₂.', isMembraneComplex: true, position: [-2.1, 0.05, 1.15], color: '#78977D' },
    { id: 'enz-fum-mdh', name: 'Fumarase & Malate Dehydrogenase', shortLabel: 'Fum / MDH', ecOrFamily: 'EC 4.2.1.2 / 1.1.1.37', stageId: 'kr-s2', compartmentId: 'matrix', functionDesc: 'Hydrates fumarate to malate and oxidizes malate to OAA (+3rd NADH).', position: [-3.35, -0.65, 0.25], color: '#718C9B' },
  ],
  steps: [
    { id: 'kr-step-1', stageId: 'kr-s1', title: 'Citrate Synthase, Aconitase & IDH (6C → 5C)', equationText: 'Acetyl-CoA + OAA + NAD⁺ → α-Ketoglutarate + CO₂ + NADH', reactantIds: ['k-oaa', 'k-cit'], productIds: ['k-akg'], enzymeId: 'enz-cs-idh', cofactorsIn: ['Acetyl-CoA', 'H₂O', 'NAD⁺'], cofactorsOut: ['CoA-SH', 'CO₂', 'NADH'], deltaGNote: 'CS (ΔG°′ = -32.2 kJ/mol) + IDH primary rate-limiting oxidative decarboxylation', l1: 'A 2-carbon Acetyl group joins 4-carbon OAA to make Citrate, which then drops one CO₂ to become 5-carbon α-KG.', l2: 'Aconitase shifts OH via cis-aconitate using an iron-sulfur cluster; IDH reduces the 1st NAD⁺ → NADH.', l3: 'Allosteric Ca²⁺ activation during muscle contraction accelerates IDH concurrently with ATP demand.', l4: 'CS exhibits an induced-fit conformational change hiding the reactive enolate before Acetyl-CoA enters.' },
    { id: 'kr-step-2', stageId: 'kr-s1', title: 'α-KGDH Oxidation & Succinyl-CoA GTP Payoff', equationText: 'α-KG + NAD⁺ + GDP + Pᵢ → Succinate + CO₂ + NADH + GTP', reactantIds: ['k-akg'], productIds: ['k-scoa', 'k-succ'], enzymeId: 'enz-kgdh-scs', cofactorsIn: ['NAD⁺', 'CoA-SH', 'GDP + Pᵢ'], cofactorsOut: ['CO₂', 'NADH', 'GTP'], deltaGNote: 'Conserves thioester bond energy via phosphohistidine enzyme intermediate', l1: 'The cycle releases its second CO₂ and makes a direct GTP energy molecule.', l2: 'α-KGDH (homologous to PDH with TPP/lipoate/FAD/NAD⁺) makes Succinyl-CoA; SCS produces GTP.', l3: 'Nucleoside diphosphate kinase equilibrates GTP + ADP ⇌ GDP + ATP across tissues.', l4: 'Inhibition by Succinyl-CoA prevents matrix CoA-SH depletion.' },
    { id: 'kr-step-3', stageId: 'kr-s2', title: 'Complex II (SDH): Succinate → Fumarate', direction: 'reversible', equationText: 'Succinate + CoQ (via FAD) → Fumarate + CoQH₂', reactantIds: ['k-succ'], productIds: ['k-mal'], enzymeId: 'enz-sdh-c2', cofactorsIn: ['FAD', 'CoQ'], cofactorsOut: ['CoQH₂ (FADH₂)'], electronTransfer: '2e⁻ pass Succinate → FAD → [2Fe-2S]/[4Fe-4S]/[3Fe-4S] → Ubiquinone', deltaGNote: 'ΔE°′ insufficient to pump protons (0 H⁺ translocated)', l1: 'Succinate is oxidized right inside the mitochondrial inner membrane, feeding Complex II.', l2: 'SDH oxidizes succinate with covalently bound FAD and passes electrons into CoQ of the respiratory chain.', l3: 'Malonate acts as a classic competitive inhibitor of SDH.', l4: 'Direct linkage between Krebs cycle flux and respiratory chain quinone reduction.' },
    { id: 'kr-step-4', stageId: 'kr-s2', title: 'Fumarase Hydration & MDH OAA Regeneration', direction: 'reversible', equationText: 'Fumarate + H₂O + NAD⁺ ⇌ L-Malate + NAD⁺ ⇌ Oxaloacetate + NADH + H⁺', reactantIds: ['k-mal'], productIds: ['k-oaa'], enzymeId: 'enz-fum-mdh', cofactorsIn: ['H₂O', 'NAD⁺'], cofactorsOut: ['NADH'], deltaGNote: 'MDH is strongly endergonic (+29.7 kJ/mol) — pulled forward by Citrate Synthase!', l1: 'Malate turns back into Oxaloacetate, making the final NADH and closing the cycle.', l2: 'Fumarase stereospecifically hydrates trans-fumarate to L-malate; MDH oxidizes L-malate to OAA.', l3: 'Rapid removal of OAA by exergonic Citrate Synthase keeps matrix [OAA] very low (~10⁻⁶ M) so ΔG < 0 in vivo.', l4: 'L-Malate also shuttles reducing equivalents across the IMM via the malate-aspartate shuttle.' },
  ],
});

// 4. ELECTRON TRANSPORT CHAIN
export const ETC_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 4,
  id: 'etc-3d',
  name: 'Electron Transport Chain (Respiratory Complexes I–IV)',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'chemiosmosis',
  overallEquation: 'NADH + H⁺ + ½ O₂ → NAD⁺ + H₂O (10 H⁺ pumped)  |  FADH₂ + ½ O₂ → FAD + H₂O (6 H⁺ pumped)',
  inputsSummary: ['10 NADH (Matrix & Shuttled)', '2 FADH₂ (Complex II)', '6 O₂ (Terminal Electron Acceptor)'],
  outputsSummary: ['Proton-Motive Gradient (Δp = ΔpH + Δψ)', '6 H₂O', '10 NAD⁺ & 2 FAD recycled'],
  biologicalImportance:
    'Captures redox potential drop from NADH (-0.32 V) and FADH₂ to O₂ (+0.82 V) in controlled steps to pump protons into the intermembrane space.',
  regulationSummary: [
    'Coupled tightly via proton-motive force: high Δp backpressure slows H⁺ pumping when ADP is scarce.',
    'Supercomplex respirasome assemblies (I + III₂ + IV) accelerate CoQ/Cyt-c electron transfer.',
  ],
  clinicalRelevance: [
    'Rotenone & MPP⁺ inhibit Complex I; Antimycin A blocks Complex III Qo/Qi Q-cycle; Cyanide & CO inhibit Complex IV.',
    'Superoxide radicals generated at Complex I & III if upstream complexes stall with high NADH/NAD⁺.',
  ],
  commonMisconceptions: [
    { myth: 'Complex II pumps protons into the intermembrane space like Complexes I, III, and IV.', reality: 'Complex II pumps 0 H⁺ because the ΔG from FADH₂ to CoQ is too small to drive proton translocation.' },
  ],
  quizQuestions: [
    {
      id: 'etc-q1',
      question: 'Which two mobile electron carriers bridge Complex I/II → III and Complex III → IV?',
      options: ['NAD⁺ and ATP', 'Ubiquinone (Coenzyme Q) and Cytochrome c', 'Pyruvate and Ferritin'],
      correctIndex: 1,
      explanation: 'Hydrophobic CoQ diffuses laterally within the IMM bilayer to Complex III; water-soluble Cytochrome c shuttles along the IMS face to Complex IV.',
    },
    {
      id: 'etc-q2',
      question: 'How many protons are pumped per NADH vs per FADH₂ oxidized through the ETC?',
      options: ['10 H⁺ per NADH and 6 H⁺ per FADH₂', '4 H⁺ each', '12 H⁺ per NADH and 2 H⁺ per FADH₂'],
      correctIndex: 0,
      explanation: 'NADH drives CI (4 H⁺) + CIII (4 H⁺) + CIV (2 H⁺) = 10 H⁺. FADH₂ enters at CII (0 H⁺) + CIII (4 H⁺) + CIV (2 H⁺) = 6 H⁺.',
    },
  ],
  visualReference: {
    environmentTitle: 'Inner Mitochondrial Membrane Cristae Bilayer Closeup',
    spatialLayout: 'Four transmembrane respiratory complexes aligned left-to-right across the cardiolipin bilayer with mobile CoQ in the core and Cyt c on IMS face.',
    directionalFlow: 'NADH → Complex I → CoQH₂ → Complex III → Cyt c → Complex IV → O₂ → H₂O (+ 10 H⁺ upward into IMS).',
    keyVisualCues: ['4 H⁺ / 0 H⁺ / 4 H⁺ / 2 H⁺ transmembrane arrows', 'Lipid-soluble CoQ inside membrane', 'IMS Cytochrome c shuttling to heme-Cu Complex IV'],
    imageUrl: '/images/pathways/04-etc.jpg',
  },
  simplificationScope: 'Complexes I–IV show transmembrane helices and primary electron paths rather than individual crystal-structure Fe-S cluster coordinates.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.nicholls],
  compartments: [COMP_IMM, COMP_IMS, COMP_MATRIX],
  stages: [
    { id: 'etc-s1', order: 1, name: '1. NADH & Succinate Entry (CI & CII → CoQ)', compartmentName: 'Inner Membrane', summary: 'Complex I pumps 4 H⁺ per NADH; Complex II feeds CoQ with 0 H⁺.', cameraPos: [-2.4, 2.5, 5.2], cameraTarget: [-1.8, 0.1, 0], netYieldBadge: '4 H⁺ (from NADH)' },
    { id: 'etc-s2', order: 2, name: '2. Q-Cycle & Water Reduction (CIII → Cyt c → CIV)', compartmentName: 'IMM / IMS', summary: 'Complex III (4 H⁺) and Complex IV (2 H⁺) pass single electrons to reduce O₂ → 2 H₂O.', cameraPos: [2.2, 2.5, 5.2], cameraTarget: [2.0, 0.1, 0], netYieldBadge: '+6 H⁺ (CIII+CIV) · H₂O' },
  ],
  metabolites: [
    { id: 'e-nadh', name: 'NADH (Matrix Donor)', shortLabel: 'NADH', formula: 'C₂₁H₂₉N₇O₁₄P₂', stageId: 'etc-s1', compartmentId: 'matrix', role: 'electron-carrier', bioFunction: 'Donates 2e⁻ at -0.32 V to Complex I.', reactionRoleSummary: 'Reoxidized to NAD⁺.', position: [-3.8, -0.55, 0.3], shapeHint: 'carrier', color: '#718C9B' },
    { id: 'e-coq', name: 'Ubiquinone / Ubiquinol (CoQ / CoQH₂)', shortLabel: 'CoQ / CoQH₂', formula: 'C₅₉H₉₀O₄', stageId: 'etc-s1', compartmentId: 'inner-membrane', role: 'electron-carrier', bioFunction: 'Mobile lipophilic 2e⁻/2H⁺ carrier inside membrane core.', reactionRoleSummary: 'Bridges CI/CII to CIII.', position: [-0.9, 0.0, -0.35], shapeHint: 'ring', color: '#B58261' },
    { id: 'e-cytc', name: 'Cytochrome c (Reduced)', shortLabel: 'Cytochrome c', formula: 'Fe²⁺/Fe³⁺ Heme', stageId: 'etc-s2', compartmentId: 'intermembrane-space', role: 'electron-carrier', bioFunction: 'Mobile single-electron heme protein on IMS face.', reactionRoleSummary: 'Carries 1e⁻ from CIII to CIV.', position: [1.9, 0.6, 0.35], shapeHint: 'carrier', color: '#B97C72' },
    { id: 'e-o2', name: 'Molecular Oxygen (O₂)', shortLabel: '½ O₂', formula: 'O₂', stageId: 'etc-s2', compartmentId: 'matrix', role: 'gas', bioFunction: 'Final high-affinity electron acceptor (+0.82 V).', reactionRoleSummary: 'Reduced with 4e⁻ + 4H⁺ → 2 H₂O.', position: [3.8, -0.55, 0.45], shapeHint: 'diatomic', color: '#B97C72' },
    { id: 'e-h2o', name: 'Metabolic Water', shortLabel: 'H₂O', formula: 'H₂O', stageId: 'etc-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Safe end product of 4-electron O₂ reduction.', reactionRoleSummary: 'Released in matrix.', position: [4.5, -0.55, -0.45], shapeHint: 'h2o', color: '#718C9B' },
  ],
  enzymes: [
    { id: 'enz-c1', name: 'Complex I (NADH:Ubiquinone Oxidoreductase)', shortLabel: 'Complex I (4 H⁺)', ecOrFamily: 'EC 7.1.1.2', stageId: 'etc-s1', compartmentId: 'inner-membrane', functionDesc: 'Oxidizes NADH via FMN + Fe-S clusters, pumps 4 H⁺ into IMS.', isMembraneComplex: true, position: [-2.8, 0.05, 0], color: '#718C9B' },
    { id: 'enz-c2', name: 'Complex II (Succinate Dehydrogenase)', shortLabel: 'Complex II (0 H⁺)', ecOrFamily: 'EC 1.3.5.1', stageId: 'etc-s1', compartmentId: 'inner-membrane', functionDesc: 'Oxidizes succinate/FADH₂ to reduce CoQ; pumps 0 H⁺.', isMembraneComplex: true, position: [-1.4, -0.05, 0.85], color: '#78977D' },
    { id: 'enz-c3', name: 'Complex III (Cytochrome bc₁ Complex)', shortLabel: 'Complex III (4 H⁺)', ecOrFamily: 'EC 7.1.1.8', stageId: 'etc-s2', compartmentId: 'inner-membrane', functionDesc: 'Executes Q-cycle: oxidizes CoQH₂ to reduce Cytochrome c & pumps 4 H⁺.', isMembraneComplex: true, position: [0.8, 0.05, 0], color: '#82799B' },
    { id: 'enz-c4', name: 'Complex IV (Cytochrome c Oxidase)', shortLabel: 'Complex IV (2 H⁺)', ecOrFamily: 'EC 7.1.1.9', stageId: 'etc-s2', compartmentId: 'inner-membrane', functionDesc: 'Accumulates 4e⁻ on Cu/heme center to reduce O₂ → 2 H₂O & pumps 2 H⁺ per 2e⁻.', isMembraneComplex: true, position: [3.2, 0.05, 0], color: '#B97C72' },
  ],
  steps: [
    { id: 'etc-step-1', stageId: 'etc-s1', title: 'Complex I & II Electron Injection into CoQ Pool', equationText: 'NADH + CoQ + 5 H⁺(matrix) → NAD⁺ + CoQH₂ + 4 H⁺(IMS)', reactantIds: ['e-nadh'], productIds: ['e-coq'], enzymeId: 'enz-c1', cofactorsIn: ['FMN', '8 Fe-S'], protonMovement: '4 H⁺ pumped matrix → IMS (NADH) | 0 H⁺ (Complex II)', electronTransfer: 'NADH → FMN → Fe-S chain → CoQ', deltaGNote: 'ΔG°′ = -69.5 kJ/mol drives piston-like conformational H⁺ pump in membrane arm', l1: 'NADH delivers high-energy electrons into Complex I, pumping 4 protons across the membrane.', l2: 'Both Complex I and Complex II feed electrons into the hydrophobic membrane carrier Ubiquinone (CoQH₂).', l3: 'Complex I couples quinone reduction near the membrane interface to long-range electrostatic helices in ND5/ND4/ND2.', l4: 'Because Complex II enters directly at CoQ, FADH₂ skips Complex I proton translocation.' },
    { id: 'etc-step-2', stageId: 'etc-s2', title: 'Complex III Q-Cycle → Cytochrome c → Complex IV Water Formation', equationText: 'CoQH₂ + 2 Cyt c(Fe³⁺) + ½ O₂ → CoQ + 2 Cyt c(Fe²⁺) + H₂O', reactantIds: ['e-coq', 'e-o2'], productIds: ['e-cytc', 'e-h2o'], enzymeId: 'enz-c4', cofactorsIn: ['Heme b, c₁, a, a₃', 'CuA, CuB'], protonMovement: '+4 H⁺ (CIII Q-cycle) + 2 H⁺ (CIV) per 2e⁻', electronTransfer: '2e⁻ CoQH₂ split at CIII → 1e⁻ Cyt c → Cu/heme CIV → O₂', deltaGNote: '4-electron reduction avoids releasing toxic superoxide/peroxide intermediates', l1: 'Cytochrome c carries electrons to Complex IV, which combines electrons, protons, and O₂ into harmless water.', l2: 'Complex III pumps 4 H⁺ via the two-step Q-cycle; Complex IV uses heme-copper catalysis to pump 2 more H⁺ and form H₂O.', l3: 'Complex IV consumes 4 matrix substrate protons to build 2 H₂O while pumping 4 additional vector protons per O₂.', l4: 'Cyanide (CN⁻) locks oxidized Fe³⁺ of heme a₃, halting electron flow everywhere upstream.' },
  ],
});

// 5. OXIDATIVE PHOSPHORYLATION & ATP SYNTHASE
export const OXPHOS_ATP_SYNTHASE_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 5,
  id: 'oxphos-atp-synthase-3d',
  name: 'Oxidative Phosphorylation & F₀F₁ ATP Synthase',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'chemiosmosis',
  overallEquation: 'ADP³⁻ + Pᵢ²⁻ + ~4 H⁺(IMS) → ATP⁴⁻ + H₂O + ~4 H⁺(matrix)',
  inputsSummary: ['Electrochemical Proton Gradient (Δp ≈ 150–200 mV)', 'Matrix ADP + Pᵢ', 'ANT ATP/ADP Translocase & Phosphate Carrier'],
  outputsSummary: ['Cytosolic-exported ATP (~26–28 ATP via OxPhos)', 'Equilibrated Matrix H⁺ Pool'],
  atpYieldSummary: '~4 H⁺ consumed per exported ATP (≈2.5 ATP/NADH, ≈1.5 ATP/FADH₂)',
  atpVariabilityExplanation:
    'Mammalian mitochondria carry an 8-subunit c-ring (~2.7 H⁺ per matrix ATP) plus 1 H⁺ consumed by Phosphate Carrier for H₂PO₄⁻ symport + ANT export = ~3.7–4 H⁺ per cytosolic ATP.',
  biologicalImportance:
    'Converts electrostatic voltage & pH energy stored across the cristae membrane into rotary mechanical torque that synthesizes >85% of aerobic human ATP.',
  regulationSummary: [
    'ATP/ADP ratio & Phosphate Translocase availability strictly govern rotational rate.',
    'IF₁ (Inhibitory Factor 1) locks F₁ ATPase activity during ischemia so mitochondria do not waste ATP hydrolyzing reserves.',
  ],
  clinicalRelevance: [
    'Oligomycin blocks the F₀ proton channel, collapsing OxPhos and halting ETC respiration.',
    'Brown adipose tissue UCP1 (Thermogenin) opens a heat-generating proton leak bypassing ATP synthase.',
  ],
  commonMisconceptions: [
    { myth: 'Energy from the proton gradient is needed to form the covalent bond directly between ADP and Pᵢ.', reality: 'Spontaneous ATP synthesis occurs inside the tight β-active site without free protons; proton rotation is needed primarily to force the release of tightly bound ATP!' },
  ],
  quizQuestions: [
    {
      id: 'ox-q1',
      question: 'According to Paul Boyer’s binding-change mechanism, what does mechanical rotation of the γ-stalk primarily accomplish?',
      options: ['Splits water directly', 'Conformational cycling of β-subunits (Loose → Tight → Open) to release newly formed ATP', 'Carries electrons from CoQ'],
      correctIndex: 1,
      explanation: 'Proton rotation drives asymmetric γ-shaft rotation through the F₁ hexamer, cycling each β catalytic site through O, L, and T conformations.',
    },
  ],
  visualReference: {
    environmentTitle: 'Rotating F₀F₁ ATP Synthase & IMM Nucleotide Carriers',
    spatialLayout: 'F₀ c-ring turbine spans the cristae lipid bilayer alongside ANT & PiC transporters; γ-stalk & F₁ α₃β₃ crown project down into Matrix.',
    directionalFlow: 'IMS H⁺ Pool → F₀ a/c-ring torque → γ-stalk 120° steps → F₁ Open/Loose/Tight ADP+Pᵢ → Matrix ATP → ANT Export.',
    keyVisualCues: ['Spinning F₀F₁ turbine assembly', 'IMS → Matrix inward H⁺ arrows', 'Binding-change β-subunits cycling'],
    imageUrl: '/images/pathways/05-oxphos-atp-synthase.jpg',
  },
  simplificationScope: 'Depicts a 6-lobe α₃β₃ F₁ crown and c-ring rotor without individual stator b₂/δ peripheral stalk alpha-helices.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.nicholls],
  compartments: [COMP_IMS, COMP_IMM, COMP_MATRIX],
  stages: [
    { id: 'ox-s1', order: 1, name: '1. Proton-Motive Flux & F₀ c-Ring Torque', compartmentName: 'IMM / IMS', summary: 'Protons flow down Δp through F₀ half-channels, spinning the c-ring.', cameraPos: [0.0, 2.2, 4.6], cameraTarget: [0.0, 0.2, 0], netYieldBadge: '~8–10 H⁺ / 360° turn' },
    { id: 'ox-s2', order: 2, name: '2. F₁ Boyer Binding-Change & ATP Release', compartmentName: 'Matrix', summary: '120° γ-stalk steps flip β-subunits Open→Loose→Tight to synthesize & release 3 ATP per revolution.', cameraPos: [0.6, 1.5, 4.2], cameraTarget: [0.2, -0.5, 0], netYieldBadge: '3 ATP / 360°' },
  ],
  metabolites: [
    { id: 'ox-hplus', name: 'Intermembrane H⁺ Pool', shortLabel: 'H⁺ Gradient', formula: 'H⁺', stageId: 'ox-s1', compartmentId: 'intermembrane-space', role: 'ion', bioFunction: 'Electrochemical proton-motive force (Δψ + ΔpH).', reactionRoleSummary: 'Enters F₀ a-subunit entry half-channel.', position: [-0.8, 1.0, 0], shapeHint: 'ion', color: '#D1A284' },
    { id: 'ox-adppi', name: 'ADP³⁻ + Pᵢ²⁻ (Matrix Substrates)', shortLabel: 'ADP + Pᵢ', formula: 'C₁₀H₁₅N₅O₁₀P₂ + H₂PO₄⁻', stageId: 'ox-s2', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Imported continuously by ANT & Phosphate Carrier.', reactionRoleSummary: 'Bind to Loose β-site.', position: [-2.1, -0.65, 0.4], shapeHint: 'carrier', color: '#718C9B' },
    { id: 'ox-atp', name: 'Synthesized ATP⁴⁻', shortLabel: 'ATP', formula: 'C₁₀H₁₆N₅O₁₃P₃', stageId: 'ox-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Universal free-energy currency exported to cytosol.', reactionRoleSummary: 'Released at Open β-state.', position: [2.2, -0.65, 0.2], shapeHint: 'carrier', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-ant-pic', name: 'ANT & Phosphate Translocase', shortLabel: 'ANT / PiC', ecOrFamily: 'SLC25A4 / SLC25A3', stageId: 'ox-s1', compartmentId: 'inner-membrane', functionDesc: 'Imports ADP + H₂PO₄⁻ while exporting ATP (costs ~1 H⁺ equivalent).', isMembraneComplex: true, position: [-2.0, 0.0, 0], color: '#78977D' },
    { id: 'enz-atpsynth', name: 'F₀F₁ ATP Synthase Molecular Motor', shortLabel: 'F₀F₁ Synthase', ecOrFamily: 'EC 7.1.2.2', stageId: 'ox-s2', compartmentId: 'inner-membrane', functionDesc: 'Proton-driven rotational nanomotor catalyzing 3 ATP per 360° γ-rotation.', isRotor: true, position: [0.3, 0.05, 0], color: '#B58261' },
  ],
  steps: [
    { id: 'ox-step-1', stageId: 'ox-s1', title: 'Chemiosmotic Proton Torque Through F₀ c-Ring', equationText: 'n H⁺(IMS) + ADP + Pᵢ(matrix) → ADP+Pᵢ bound + n H⁺(matrix)', reactantIds: ['ox-hplus', 'ox-adppi'], productIds: ['ox-adppi'], enzymeId: 'enz-ant-pic', cofactorsIn: ['Δp (Δψ + ΔpH)'], protonMovement: '~3 H⁺ rotate c-ring + 1 H⁺ drives Phosphate/ADP import', deltaGNote: 'Peter Mitchell Chemiosmotic Hypothesis (1961)', l1: 'High-concentration protons flow back through the spinning membrane turbine.', l2: 'Protons protonate conserved Asp/Glu residues on F₀ c-subunits, driving rotary mechanical torque.', l3: 'Conserved Arg-210 on stator a-subunit prevents proton short-circuiting between IMS and matrix half-channels.', l4: 'Total cost of ~4 H⁺ per exported ATP yields ~2.5 ATP/NADH (10/4) and ~1.5 ATP/FADH₂ (6/4).' },
    { id: 'ox-step-2', stageId: 'ox-s2', title: 'F₁ Rotational Catalysis & ATP Release (Boyer)', equationText: 'β(Tight): ADP·Pᵢ → β(Open): ATP Released', reactantIds: ['ox-adppi'], productIds: ['ox-atp'], enzymeId: 'enz-atpsynth', cofactorsOut: ['3 ATP / full rotation'], deltaGNote: 'Mechanical energy drives ATP release from high-affinity T state', l1: 'The spinning shaft forces the enzyme lobes to snap shut, make ATP, and pop it free.', l2: 'Each 120° turn of the asymmetric γ-stalk shifts all three β-catalytic subunits synchronously through Open → Loose → Tight.', l3: 'Inside the Tight conformation ΔG ≈ 0, so phosphoanhydride bond synthesis requires almost no direct ΔG — releasing ATP costs the rotary work.', l4: 'Exported to cytosol by ANT in electrogenic exchange for cytosolic ADP.' },
  ],
});

// 6. FERMENTATION
export const FERMENTATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 6,
  id: 'fermentation-3d',
  name: 'Anaerobic Fermentation (Lactic Acid & Alcoholic)',
  category: 'Cellular Energy Metabolism',
  organelleEnvironment: 'fermentation-cytosol',
  animationMode: 'metabolic-chain',
  overallEquation: 'Lactic: Glucose → 2 Lactate⁻ + 2 H⁺ + 2 ATP  |  Alcoholic: Glucose → 2 Ethanol + 2 CO₂ + 2 ATP',
  inputsSummary: ['2 Pyruvate (from Glycolysis)', '2 NADH + 2 H⁺ (from GAPDH)'],
  outputsSummary: ['Lactic: 2 L-Lactate + 2 NAD⁺', 'Alcoholic: 2 Ethanol + 2 CO₂ + 2 NAD⁺', 'Maintains +2 Net ATP/Glucose from Glycolysis'],
  atpYieldSummary: '0 ATP from Fermentation itself — sustains 2 Net ATP/Glucose via Glycolysis',
  biologicalImportance:
    'Critical anaerobic redox salvage loop that reoxidizes NADH back into NAD⁺ so cytosolic GAPDH—and thus glycolytic ATP survival—can continue without oxygen.',
  regulationSummary: [
    'Activated instantaneously when O₂ deficit halts Complex IV and mitochondrial NADH oxidation backs up.',
    'LDH isozyme M4 in skeletal muscle favors pyruvate → lactate; heart H4 favors reverse Cori oxidation.',
  ],
  clinicalRelevance: [
    'Blood lactate rises sharply during hypoperfusion/shock (anaerobic tissue rescue) or sprint exercise.',
    'Hepatic Cori Cycle recycles muscle lactate back into glucose via gluconeogenesis.',
  ],
  commonMisconceptions: [
    { myth: 'Fermentation directly generates ATP.', reality: 'Fermentation produces ZERO ATP itself — its sole biochemical purpose is regenerating NAD⁺ so Glycolysis keeps producing +2 ATP!' },
  ],
  quizQuestions: [
    {
      id: 'ferm-q1',
      question: 'Why must anaerobic cells reduce pyruvate to lactate or ethanol instead of just stopping at pyruvate?',
      options: [
        'To regenerate oxidized NAD⁺ required by Step 6 (GAPDH) of Glycolysis',
        'To create FADH₂ for Krebs Cycle',
        'Because pyruvate explodes inside cytoplasm',
      ],
      correctIndex: 0,
      explanation: 'Without O₂, mitochondria cannot reoxidize NADH. Fermentation returns NAD⁺ so Glycolysis stays alive (+2 ATP/glucose).',
    },
  ],
  visualReference: {
    environmentTitle: 'Anaerobic Cytosol Redox Recycling Loop',
    spatialLayout: 'Dual cytosolic paths branching from Pyruvate: Lactate Dehydrogenase (mammalian) vs Pyruvate Decarboxylase + Alcohol Dehydrogenase (yeast).',
    directionalFlow: 'GAPDH NADH → Reduction at LDH (→ Lactate) OR PDC (→ Acetaldehyde + CO₂) → ADH (→ Ethanol) → Regenerated NAD⁺ returns to Glycolysis.',
    keyVisualCues: ['Closed NAD⁺/NADH recycling ring', 'Lactate vs CO₂ + Ethanol branches', 'No mitochondrial oxidation sink'],
    imageUrl: '/images/pathways/06-fermentation.jpg',
  },
  simplificationScope: 'Illustrates the redox-coupled cofactor recycling loop for both animal lactic and yeast alcoholic pathways simultaneously.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYTOSOL],
  stages: [
    { id: 'ferm-s1', order: 1, name: '1. Homolactic Fermentation (Mammals & Lactic Bacteria)', compartmentName: 'Cytosol', summary: 'LDH reduces pyruvate directly with NADH → L-Lactate + NAD⁺.', cameraPos: [-2.4, 3.2, 5.8], cameraTarget: [-1.5, 0.2, 0], netYieldBadge: '2 NAD⁺ Recycled' },
    { id: 'ferm-s2', order: 2, name: '2. Alcoholic Fermentation (Yeast & Microbes)', compartmentName: 'Cytosol', summary: 'Two-step decarboxylation (CO₂ loss) followed by acetaldehyde reduction → Ethanol + NAD⁺.', cameraPos: [2.4, 3.2, 5.8], cameraTarget: [1.5, 0.2, 0], netYieldBadge: '2 CO₂ · 2 Ethanol · 2 NAD⁺' },
  ],
  metabolites: [
    { id: 'fe-pyr', name: 'Pyruvate', shortLabel: 'Pyruvate', formula: 'C₃H₃O₃⁻', carbonCount: 3, stageId: 'ferm-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Cytosolic electron sink under hypoxia.', reactionRoleSummary: 'Diverts to Lactate or Acetaldehyde.', position: [0, 0.45, -1.2], shapeHint: 'triose', color: '#9BB59F' },
    { id: 'fe-lac', name: 'L-Lactate', shortLabel: 'L-Lactate', formula: 'C₃H₅O₃⁻', carbonCount: 3, stageId: 'ferm-s1', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Exported to liver for Cori-cycle gluconeogenesis.', reactionRoleSummary: 'Final lactic fermentation product.', position: [-2.8, 0.4, 0.9], shapeHint: 'triose', color: '#B58261' },
    { id: 'fe-acet', name: 'Acetaldehyde + CO₂', shortLabel: 'Acetaldehyde', formula: 'CH₃CHO', carbonCount: 2, stageId: 'ferm-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Decarboxylated 2-carbon intermediate.', reactionRoleSummary: 'Reduced by ADH using NADH.', position: [2.1, 0.45, -0.1], shapeHint: 'triose', color: '#82799B' },
    { id: 'fe-eth', name: 'Ethanol + CO₂', shortLabel: 'Ethanol', formula: 'C₂H₅OH', carbonCount: 2, stageId: 'ferm-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Yeast alcoholic fermentation product (+CO₂ gas).', reactionRoleSummary: 'Completes redox balance.', position: [3.2, 0.4, 1.15], shapeHint: 'triose', color: '#718C9B' },
  ],
  enzymes: [
    { id: 'enz-ldh', name: 'Lactate Dehydrogenase (LDH)', shortLabel: 'LDH', ecOrFamily: 'EC 1.1.1.27', stageId: 'ferm-s1', compartmentId: 'cytoplasm', functionDesc: 'Catalyzes reversible NADH-dependent reduction of Pyruvate to L-Lactate.', position: [-1.7, -0.05, 0.1], color: '#B58261' },
    { id: 'enz-pdc-adh', name: 'Pyruvate Decarboxylase & Alcohol Dehydrogenase', shortLabel: 'PDC / ADH', ecOrFamily: 'EC 4.1.1.1 / 1.1.1.1', stageId: 'ferm-s2', compartmentId: 'cytoplasm', functionDesc: 'Cleaves CO₂ (TPP-dependent) and reduces Acetaldehyde + NADH → Ethanol + NAD⁺.', position: [2.2, -0.05, 0.45], color: '#718C9B' },
  ],
  steps: [
    { id: 'fe-step-1', stageId: 'ferm-s1', title: 'Lactic Acid Fermentation (Skeletal Muscle / RBC)', direction: 'reversible', equationText: 'Pyruvate + NADH + H⁺ ⇌ L-Lactate + NAD⁺', reactantIds: ['fe-pyr'], productIds: ['fe-lac'], enzymeId: 'enz-ldh', cofactorsIn: ['NADH + H⁺'], cofactorsOut: ['NAD⁺'], electronTransfer: 'NADH hydride reduces C-2 carbonyl of pyruvate to secondary alcohol', deltaGNote: 'ΔG°′ = -25.1 kJ/mol strongly favors Lactate + NAD⁺ regeneration', l1: 'When oxygen is scarce, animal muscles turn pyruvate into lactate so NAD⁺ is freed to keep Glycolysis running.', l2: 'No carbon atoms are lost (3C → 3C); proton balance remains neutral as lactate⁻ exports with H⁺ via MCT transporters.', l3: 'Human erythrocytes rely 100% on this loop because mature red blood cells possess zero mitochondria.', l4: 'Muscle lactic burn correlates with proton/phosphate accumulation rather than lactate ion toxicity.' },
    { id: 'fe-step-2', stageId: 'ferm-s2', title: 'Alcoholic Fermentation (Yeast / Bread & Brewing)', equationText: 'Pyruvate → Acetaldehyde + CO₂  |  Acetaldehyde + NADH + H⁺ → Ethanol + NAD⁺', reactantIds: ['fe-pyr', 'fe-acet'], productIds: ['fe-eth'], enzymeId: 'enz-pdc-adh', cofactorsIn: ['TPP', 'Mg²⁺', 'Zn²⁺', 'NADH + H⁺'], cofactorsOut: ['CO₂', 'NAD⁺'], deltaGNote: 'PDC step is irreversible due to CO₂ gas escape', l1: 'Yeast first release CO₂ gas (making bread rise!) and then convert acetaldehyde into ethanol, recycling NAD⁺.', l2: 'Pyruvate Decarboxylase uses Vitamin B₁ (TPP); Zn²⁺-containing Alcohol Dehydrogenase transfers NADH hydride.', l3: 'Humans lack Pyruvate Decarboxylase, which is why our hypoxic muscles cannot produce ethanol.', l4: 'NAD⁺ returns immediately to cytosol GAPDH Step 6, sustaining +2 ATP per glucose.' },
  ],
});

export const CELLULAR_ENERGY_PATHWAYS: PathwayDefinition[] = [
  GLYCOLYSIS_PATHWAY,
  PYRUVATE_OXIDATION_PATHWAY,
  KREBS_CYCLE_PATHWAY,
  ETC_PATHWAY,
  OXPHOS_ATP_SYNTHASE_PATHWAY,
  FERMENTATION_PATHWAY,
];
