import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_CYT = { id: 'cytoplasm' as const, name: 'Hepatocyte / Myocyte Cytosol', role: 'Carbohydrate storage, glycogen granule surface, and NADPH PPP catalysis.', color: '#303C36' };
const COMP_MAT = { id: 'matrix' as const, name: 'Mitochondrial Matrix', role: 'Hosts Pyruvate Carboxylase biotin carboxylation during gluconeogenesis.', color: '#472B29' };
const COMP_ER = { id: 'er-golgi' as const, name: 'Endoplasmic Reticulum Lumen', role: 'Hosts Glucose-6-Phosphatase releasing free glucose into liver circulation.', color: '#82799B' };

// 18. GLUCONEOGENESIS
export const GLUCONEOGENESIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 18,
  id: 'gluconeogenesis-3d',
  name: 'Gluconeogenesis (Fasting Glucose Synthesis)',
  category: 'Carbohydrate Metabolism',
  organelleEnvironment: 'mitochondrion-full',
  animationMode: 'urea-bridge',
  overallEquation: '2 Pyruvate + 4 ATP + 2 GTP + 2 NADH + 2 H⁺ + 4 H₂O → Glucose + 4 ADP + 2 GDP + 6 Pᵢ + 2 NAD⁺',
  inputsSummary: ['2 Pyruvate / Lactate / Glucogenic Amino Acids / Glycerol', '4 ATP + 2 GTP (6 NTP total)', '2 NADH'],
  outputsSummary: ['1 Free D-Glucose Exported (Liver/Kidney Cortex)', '4 ADP + 2 GDP + 6 Pᵢ', '2 NAD⁺'],
  atpYieldSummary: 'Costs 6 High-Energy Nucleoside Triphosphates (4 ATP + 2 GTP) per Glucose',
  biologicalImportance:
    'Maintains fasting arterial glucose (~4.5–5.5 mM) for brain neurons and erythrocytes using lactate (Cori), alanine (Cahill), or glycerol.',
  regulationSummary: [
    'Fructose-2,6-bisphosphate inversely regulates PFK-1 (+) and FBPase-1 (-): Glucagon drops F2,6BP, unleashing FBPase-1.',
    'Acetyl-CoA from hepatic β-oxidation obligatorily activates Pyruvate Carboxylase.',
  ],
  clinicalRelevance: [
    'Von Gierke disease (Glucose-6-Phosphatase deficiency) causes severe fasting hypoglycemia, hepatomegaly, and lactic acidosis.',
    'Ethanol oxidation depletes NAD⁺/raises NADH, forcing pyruvate → lactate and blocking gluconeogenic lactate recovery (alcoholic hypoglycemia).',
  ],
  commonMisconceptions: [{ myth: 'Gluconeogenesis is simply Glycolysis running backward step by step.', reality: 'The 3 irreversible glycolytic kinase steps (PK, PFK-1, HK) cannot reverse directly — gluconeogenesis invests 6 NTPs across 4 distinct bypass enzymes!' }],
  quizQuestions: [
    { id: 'gn-q1', question: 'Why is Acetyl-CoA required by Pyruvate Carboxylase even though Acetyl-CoA carbons cannot become net Glucose?', options: ['Acetyl-CoA donates its 2 carbons to pyruvate', 'Acetyl-CoA acts as a compulsory allosteric activator signaling active fat oxidation', 'Pyruvate Carboxylase hydrolyzes Acetyl-CoA instead of ATP'], correctIndex: 1, explanation: 'Allosteric Acetyl-CoA tells liver mitochondria that β-oxidation is burning fats fast enough to fund 6-NTP gluconeogenesis.' },
  ],
  visualReference: {
    environmentTitle: 'Mitochondrial Bypass → Cytosol FBPase → ER G6Pase Release',
    spatialLayout: 'Matrix Pyruvate Carboxylase converts Pyruvate → OAA (exported as Malate), Cytosolic PEPCK & FBPase-1 ascend toward ER Glucose-6-Phosphatase.',
    directionalFlow: 'Matrix Pyruvate → PC (OAA) → Malate Shuttle → Cytosol PEPCK → PEP → F1,6BP → FBPase-1 (F6P) → ER G6Pase → Blood Glucose.',
    keyVisualCues: ['Four dedicated bypass enzymes', '6 NTP energy cost callout', 'ER lumen Glucose-6-Phosphatase gate'],
  },
  simplificationScope: 'Highlights the 3 irreversible kinase bypasses and 7 shared reversible glycolytic equilibria.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MAT, COMP_CYT, COMP_ER],
  stages: [
    { id: 'gn-s1', order: 1, name: '1. Bypass 1: Pyruvate Carboxylase + PEPCK (2 ATP + 2 GTP)', compartmentName: 'Matrix → Cytosol', summary: 'Converts Pyruvate → OAA → PEP bypassing Pyruvate Kinase.', cameraPos: [0.4, 3.2, 6.2], cameraTarget: [0.2, 0.1, 0], netYieldBadge: '-2 ATP · -2 GTP' },
    { id: 'gn-s2', order: 2, name: '2. Bypasses 2 & 3: FBPase-1 & ER Glucose-6-Phosphatase', compartmentName: 'Cytosol → ER', summary: 'Cleaves C-1 phosphate (FBPase-1) and C-6 phosphate inside ER lumen releasing free Glucose.', cameraPos: [-3.2, 3.4, 6.2], cameraTarget: [-3.4, 0.3, 0], netYieldBadge: '+1 Free Blood Glucose' },
  ],
  metabolites: [
    { id: 'gn-pyr', name: 'Pyruvate (2× 3C)', shortLabel: 'Pyruvate', formula: 'C₃H₃O₃⁻', carbonCount: 3, stageId: 'gn-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Derived from Lactate or Alanine.', reactionRoleSummary: 'Carboxylated with HCO₃⁻.', position: [2.8, -0.45, 0], shapeHint: 'triose', color: '#9BB59F' },
    { id: 'gn-oaa', name: 'Oxaloacetate / Malate Shuttle (4C)', shortLabel: 'OAA / Malate', formula: 'C₄H₂O₅²⁻', carbonCount: 4, stageId: 'gn-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Shuttles 4C & reducing equivalents into cytosol.', reactionRoleSummary: 'Decarboxylated + phosphorylated by PEPCK.', position: [1.1, 0.0, 0.4], shapeHint: 'triose', color: '#B58261' },
    { id: 'gn-pep', name: 'Phosphoenolpyruvate (PEP)', shortLabel: 'PEP (3C)', formula: 'C₃H₂O₆P³⁻', carbonCount: 3, stageId: 'gn-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Climbs reversible glycolytic steps to F1,6BP.', reactionRoleSummary: 'Consumes 2 ATP + 2 NADH at PGK/GAPDH.', position: [-1.4, 0.4, -0.3], shapeHint: 'triose', color: '#82799B' },
    { id: 'gn-fbp', name: 'Fructose-1,6-Bisphosphate', shortLabel: 'F1,6BP', formula: 'C₆H₁₀O₁₂P₂⁴⁻', carbonCount: 6, stageId: 'gn-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Cleaved hydrolytically (NO ATP gained) by FBPase-1.', reactionRoleSummary: 'Hydrolyzed to F6P → G6P.', position: [-3.1, 0.4, 0.3], shapeHint: 'hexose', color: '#B97C72' },
    { id: 'gn-glc', name: 'Free D-Glucose (Exported via GLUT2)', shortLabel: 'Blood Glucose', formula: 'C₆H₁₂O₆', carbonCount: 6, stageId: 'gn-s2', compartmentId: 'er-golgi', role: 'product', bioFunction: 'Maintains fasting glycemia for brain/RBCs.', reactionRoleSummary: 'De-phosphorylated inside ER lumen.', position: [-4.8, 0.4, 0], shapeHint: 'hexose', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-gn-pc', name: 'Pyruvate Carboxylase & PEPCK', shortLabel: 'PC (Biotin) / PEPCK', ecOrFamily: 'EC 6.4.1.1 / 4.1.1.32', stageId: 'gn-s1', compartmentId: 'matrix', functionDesc: 'Bypass 1: Biotin carboxylation of pyruvate to OAA + GTP-driven decarboxylation to PEP.', position: [1.5, -0.45, -0.2], color: '#B58261' },
    { id: 'enz-gn-fbp', name: 'Fructose-1,6-Bisphosphatase-1 (FBPase-1)', shortLabel: 'FBPase-1', ecOrFamily: 'EC 3.1.3.11', stageId: 'gn-s2', compartmentId: 'cytoplasm', functionDesc: 'Bypass 2: Key hormonal valve hydrolyzing F1,6BP → F6P + Pᵢ (inhibited by AMP & F2,6BP).', position: [-3.0, -0.1, -0.2], color: '#718C9B' },
    { id: 'enz-gn-g6p', name: 'ER Glucose-6-Phosphatase (G6Pase)', shortLabel: 'G6Pase (ER)', ecOrFamily: 'EC 3.1.3.9', stageId: 'gn-s2', compartmentId: 'er-golgi', functionDesc: 'Bypass 3: Present in liver/kidney ER (absent in skeletal muscle) freeing glucose for export.', position: [-4.1, -0.1, 0.3], color: '#82799B' },
  ],
  steps: [
    { id: 'gn-step-1', stageId: 'gn-s1', title: 'Bypass 1: Pyruvate → OAA → PEP (Pyruvate Carboxylase + PEPCK)', equationText: 'Pyruvate + ATP + HCO₃⁻ → OAA + ADP + Pᵢ  |  OAA + GTP → PEP + GDP + CO₂', reactantIds: ['gn-pyr', 'gn-oaa'], productIds: ['gn-pep'], enzymeId: 'enz-gn-pc', cofactorsIn: ['Biotin (Vitamin B₇)', 'Acetyl-CoA (+)', 'ATP + GTP'], deltaGNote: 'Decarboxylation of OAA drives thermodynamically uphill PEP synthesis', l1: 'Because Pyruvate Kinase cannot run backward, the cell spends 1 ATP and 1 GTP to rebuild PEP via Oxaloacetate.', l2: 'Pyruvate Carboxylase (Biotin) makes OAA in mitochondria; Malate exports reducing equivalents to cytosol; PEPCK makes PEP.', l3: 'Coupling to Malate DH provides cytosolic NADH needed downstream by GAPDH reversal.', l4: 'Glucagon & cortisol strongly induce PEPCK transcription during fasting.' },
    { id: 'gn-step-2', stageId: 'gn-s2', title: 'Bypasses 2 & 3: FBPase-1 & ER Glucose-6-Phosphatase', equationText: 'F1,6BP + H₂O → F6P + Pᵢ  |  G6P + H₂O → Free Glucose + Pᵢ', reactantIds: ['gn-pep', 'gn-fbp'], productIds: ['gn-glc'], enzymeId: 'enz-gn-g6p', cofactorsIn: ['H₂O', 'Mg²⁺', 'G6PT ER Translocase'], deltaGNote: 'Hydrolysis bypasses make reversal strictly controlled — never a futile cycle with PFK-1/HK', l1: 'Water clips off two phosphates, releasing free glucose into the bloodstream from the liver.', l2: 'FBPase-1 bypasses PFK-1; ER Glucose-6-Phosphatase bypasses Hexokinase.', l3: 'Skeletal muscle lacks Glucose-6-Phosphatase so muscle cannot share its G6P directly with systemic blood glucose.', l4: 'Net cost: 4 ATP + 2 GTP + 2 NADH compared against +2 ATP gained in Glycolysis (net cycle loss = 4 NTP if run simultaneously!).' },
  ],
});

// 19. GLYCOGENESIS
export const GLYCOGENESIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 19,
  id: 'glycogenesis-3d',
  name: 'Glycogenesis (Branched Polymer Storage)',
  category: 'Carbohydrate Metabolism',
  organelleEnvironment: 'cytosol-glycolysis',
  animationMode: 'metabolic-chain',
  overallEquation: 'Glucose-6-P + UTP + Glycogen(n) → Glycogen(n+1) + UDP + 2 Pᵢ (costs 2 ~P equiv including ATP for G6P + UTP)',
  inputsSummary: ['Glucose-6-Phosphate', 'UTP (Uridine Triphosphate Activator)', 'Glycogenin Primer / Pre-existing Glycogen'],
  outputsSummary: ['Branched α(1→4) / α(1→6) Glycogen Granule', 'UDP + PPᵢ (→ 2 Pᵢ)'],
  atpYieldSummary: 'Costs 1 UTP + 1 ATP per Free Glucose stored (~2 ATP equiv)',
  biologicalImportance: 'Packs tens of thousands of osmotically inert glucose residues with multiple non-reducing ends for rapid hormonal mobilization.',
  regulationSummary: ['Insulin activates Protein Phosphatase-1 (PP1), dephosphorylating & ACTIVATING Glycogen Synthase while inactivating Glycogen Phosphorylase.'],
  clinicalRelevance: ['Andersen disease (Branching enzyme GSD IV) leads to unbranched insoluble amylopectin-like chains and liver cirrhosis.'],
  commonMisconceptions: [{ myth: 'Glycogen Synthase starts brand-new chains directly from free UDP-Glucose.', reality: 'Glycogen Synthase can ONLY elongate existing chains ≥4 residues long; self-glucosylating Glycogenin must initiate every granule core!' }],
  quizQuestions: [
    { id: 'gs-q1', question: 'Why does branching (α-1→6) every 8–12 residues dramatically accelerate glycogen mobilization?', options: ['It increases osmotic swelling', 'It creates many non-reducing ends where Phosphorylase and Synthase work simultaneously in parallel', 'It removes ATP cost'], correctIndex: 1, explanation: 'More non-reducing tips increase solubility and let dozens of Phosphorylase enzymes release glucose units simultaneously.' },
  ],
  visualReference: {
    environmentTitle: 'Cytosolic Glycogen Granule Surface & UDP-Glucose Track',
    spatialLayout: 'Left metabolic activation track converts G6P → G1P → UDP-Glucose, attaching onto an enlarging branched glycogen core anchored around central Glycogenin.',
    directionalFlow: 'G6P → PGM (G1P) → UDP-Glc Pyrophosphorylase (+UTP) → Glycogen Synthase α(1→4) → Branching Enzyme α(1→6).',
    keyVisualCues: ['UTP-activated UDP-Glucose sugar donor', 'Linear α(1→4) extension', '4:6 Branching Enzyme Y-junction'],
  },
  simplificationScope: 'Illustrates one branching event onto a representative outer tier chain.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT],
  stages: [
    { id: 'gs-s1', order: 1, name: '1. Sugar Nucleotide Activation (G6P → G1P → UDP-Glucose)', compartmentName: 'Cytosol', summary: 'PGM shifts phosphate to C-1; Pyrophosphorylase exchanges PPᵢ (cleaved irreversibly by PPase) to build UDP-Glucose.', cameraPos: [-2.4, 3.0, 5.4], cameraTarget: [-2.0, 0.2, 0], netYieldBadge: '-1 UTP (-PPᵢ)' },
    { id: 'gs-s2', order: 2, name: '2. α(1→4) Elongation & α(1→6) Branching Enzyme', compartmentName: 'Glycogen Granule', summary: 'Glycogen Synthase appends C-4 OH onto UDP-Glucose; Branching enzyme moves a ~7-residue block onto C-6.', cameraPos: [2.0, 3.0, 5.4], cameraTarget: [2.0, 0.2, 0], netYieldBadge: 'Branched Glycogen(n+1)' },
  ],
  metabolites: [
    { id: 'gg-g6p', name: 'Glucose-6-Phosphate', shortLabel: 'G6P', formula: 'C₆H₁₁O₉P²⁻', carbonCount: 6, stageId: 'gs-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Post-meal glucose pool.', reactionRoleSummary: 'Isomerized to G1P.', position: [-3.8, 0.4, 0], shapeHint: 'hexose', color: '#78977D' },
    { id: 'gg-udpg', name: 'UDP-Glucose (Activated Donor)', shortLabel: 'UDP-Glucose', formula: 'C₁₅H₂₄N₂O₁₇P₂', carbonCount: 6, stageId: 'gs-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Sugar nucleotide activating C-1 leaving group.', reactionRoleSummary: 'Transferred to C4-OH glycogen tip.', position: [-0.8, 0.45, 0.2], shapeHint: 'carrier', color: '#B58261' },
    { id: 'gg-gly', name: 'Branched Glycogen Polymer', shortLabel: 'Glycogen (α1→4, 1→6)', formula: '(C₆H₁₀O₅)ₙ', stageId: 'gs-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Rapidly mobilizable hepatic & muscle fuel store.', reactionRoleSummary: 'Non-reducing branched tree.', position: [3.2, 0.45, 0], shapeHint: 'macromolecule', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-gg-ugp', name: 'Phosphoglucomutase & UDP-Glc Pyrophosphorylase', shortLabel: 'PGM / UGP2', ecOrFamily: 'EC 5.4.2.2 / 2.7.7.9', stageId: 'gs-s1', compartmentId: 'cytoplasm', functionDesc: 'Isomerizes G6P ⇌ G1P and activates with UTP → UDP-Glucose + PPᵢ.', position: [-2.3, -0.05, 0], color: '#718C9B' },
    { id: 'enz-gg-syn', name: 'Glycogenin, Glycogen Synthase & Branching Enzyme', shortLabel: 'Synthase / Branch', ecOrFamily: 'EC 2.4.1.11 / 2.4.1.18', stageId: 'gs-s2', compartmentId: 'cytoplasm', functionDesc: 'Forms α(1→4) chains and creates α(1→6) forks every 8–12 glucose units.', position: [1.5, 0.0, 0], color: '#78977D' },
  ],
  steps: [
    { id: 'gs-step-1', stageId: 'gs-s1', title: 'G6P → G1P & Irreversible UTP Activation', equationText: 'G6P ⇌ G1P  |  G1P + UTP → UDP-Glucose + PPᵢ (→ 2 Pᵢ)', reactantIds: ['gg-g6p'], productIds: ['gg-udpg'], enzymeId: 'enz-gg-ugp', cofactorsIn: ['UTP', 'Inorganic Pyrophosphatase'], cofactorsOut: ['2 Pᵢ'], deltaGNote: 'Hydrolysis of PPᵢ pulls UDP-Glucose synthesis completely forward', l1: 'Cells charge up G1P using UTP (an energy carrier cousin of ATP) so the sugar snaps easily onto glycogen.', l2: 'UDP serves as an excellent diphosphate leaving group during Glycogen Synthase catalysis.', l3: 'Allosteric G6P itself strongly promotes Glycogen Synthase activation after high-carbohydrate meals.', l4: 'NDP Kinase recycles released UDP + ATP → UTP + ADP.' },
    { id: 'gs-step-2', stageId: 'gs-s2', title: 'Glycogen Synthase α(1→4) & Branching α(1→6)', equationText: 'UDP-Glucose + Glycogen(n) → Glycogen(n+1) + UDP  [+ α(1→6) Branching]', reactantIds: ['gg-udpg'], productIds: ['gg-gly'], enzymeId: 'enz-gg-syn', cofactorsIn: ['Glycogenin Core'], cofactorsOut: ['UDP'], deltaGNote: 'Dephosphorylated (PP1/Insulin) Synthase = Active a form', l1: 'Glycogen Synthase links sugars in straight chains while Branching Enzyme creates bushy forks.', l2: 'Glycogen Synthase adds to non-reducing C-4-OH ends; Branching enzyme transfers terminal ~7-residue oligosaccharides to internal C-6-OH sites.', l3: 'Liver glycogen (up to ~10% wet weight) buffers systemic blood sugar; muscle glycogen fuels intracellular contraction only.', l4: 'Insulin activates PP1 & inhibits GSK3β to maximize active Glycogen Synthase.' },
  ],
});

// 20. GLYCOGENOLYSIS
export const GLYCOGENOLYSIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 20,
  id: 'glycogenolysis-3d',
  name: 'Glycogenolysis (Phosphorolytic Mobilization)',
  category: 'Carbohydrate Metabolism',
  organelleEnvironment: 'cytosol-glycolysis',
  animationMode: 'metabolic-chain',
  overallEquation: 'Glycogen(n) + Pᵢ → Glycogen(n-1) + Glucose-1-P  →  Glucose-6-P (NO ATP spent!)',
  inputsSummary: ['Glycogen Granule', 'Inorganic Phosphate (Pᵢ — NOT ATP!)', 'Pyridoxal Phosphate (PLP) Cofactor'],
  outputsSummary: ['Glucose-1-P → Glucose-6-P (~90% via Phosphorylase, saving 1 ATP)', 'Free Glucose (~10% at α(1→6) branches)'],
  atpYieldSummary: 'Saves 1 ATP per Glucose cleaved vs Free Glucose → Glycolysis gives +3 Net ATP!',
  biologicalImportance: 'Rapidly liberates stored glucose phosphate in muscle during fight-or-flight bursts and in liver during fasting without wasting cytosolic ATP.',
  regulationSummary: ['Glucagon (liver) & Epinephrine (liver + muscle) elevate cAMP → PKA → Phosphorylase Kinase → Active Phosphorylase a!', 'Muscle contraction Ca²⁺ activates Phosphorylase Kinase immediately even before hormone arrival.'],
  clinicalRelevance: ['McArdle disease (muscle Glycogen Phosphorylase GSD V) presents with exercise cramps, myoglobinuria, and absent blood lactate rise.'],
  commonMisconceptions: [{ myth: 'Glycogen breaks down by simple water hydrolysis into free glucose.', reality: 'Over 90% of chains are cleaved by PHOSPHOROLYSIS (Pᵢ attack) forming phosphorylated G1P directly — preserving the glycosidic bond energy!' }],
  quizQuestions: [
    { id: 'gl-q1', question: 'Why does anaerobic glycolysis starting from muscle glycogen net 3 ATP per glucose unit instead of 2 ATP?', options: ['Phosphorylase creates extra NADH', 'Phosphorolysis uses free Pᵢ rather than ATP to produce G1P → G6P, bypassing Hexokinase ATP cost', 'PGM generates 1 GTP'], correctIndex: 1, explanation: 'Inorganic phosphate breaks the α(1→4) bond so G6P enters glycolysis downstream of Hexokinase, saving Step 1 ATP!' },
  ],
  visualReference: {
    environmentTitle: 'Branched Glycogen Tip + Phosphorylase (PLP) / Debranching Scissors',
    spatialLayout: 'Granule on left cleaved phosphorolytically by Glycogen Phosphorylase dimer to release G1P → PGM (G6P) toward glycolysis/ER on right.',
    directionalFlow: 'Glycogen(n) + Pᵢ → Phosphorylase (PLP) → G1P + Limit Dextrin → Debranching Enzyme → G6P.',
    keyVisualCues: ['Pᵢ phosphorolytic attack without ATP', 'PLP vitamin B6 acid-base cofactor', 'Dual-activity Debranching Enzyme clearing α(1→6) stub'],
  },
  simplificationScope: 'Follows degradation along a single outer branch segment and α(1→6) branch fork.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT],
  stages: [
    { id: 'gl-s1', order: 1, name: '1. Phosphorolytic Cleavage to Glucose-1-Phosphate', compartmentName: 'Granule Tip', summary: 'Glycogen Phosphorylase uses PLP + Pᵢ to cleave α(1→4) bonds until 4 units from branch point.', cameraPos: [-2.2, 3.0, 5.4], cameraTarget: [-1.8, 0.2, 0], netYieldBadge: '0 ATP Spent (G1P)' },
    { id: 'gl-s2', order: 2, name: '2. Debranching Enzyme & Phosphoglucomutase → G6P', compartmentName: 'Cytosol', summary: 'Transfers 3-glucose block & hydrolyzes α(1→6) glucose; PGM converts G1P ⇌ G6P.', cameraPos: [2.2, 3.0, 5.4], cameraTarget: [2.0, 0.2, 0], netYieldBadge: 'Enters Glycolysis (+3 Net ATP)' },
  ],
  metabolites: [
    { id: 'gy-gly', name: 'Glycogen Non-Reducing Ends', shortLabel: 'Glycogen(n)', formula: '(C₆H₁₀O₅)ₙ', stageId: 'gl-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Multi-branched polymer reserve.', reactionRoleSummary: 'Clipped phosphorolytically.', position: [-3.6, 0.45, 0], shapeHint: 'macromolecule', color: '#9BB59F' },
    { id: 'gy-g1p', name: 'Glucose-1-Phosphate (~90% Yield)', shortLabel: 'Glucose-1-P', formula: 'C₆H₁₁O₉P²⁻', carbonCount: 6, stageId: 'gl-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Preserves glycosidic energy as phosphate ester.', reactionRoleSummary: 'Isomerized to G6P.', position: [0.0, 0.4, 0], shapeHint: 'hexose', color: '#B58261' },
    { id: 'gy-g6p', name: 'Glucose-6-Phosphate (Energy Hub)', shortLabel: 'G6P Hub', formula: 'C₆H₁₁O₉P²⁻', carbonCount: 6, stageId: 'gl-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Fuels muscle Glycolysis or enters Liver ER G6Pase for blood glucose.', reactionRoleSummary: 'Ready for oxidation or export.', position: [3.6, 0.4, 0], shapeHint: 'hexose', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-gy-phos', name: 'Glycogen Phosphorylase (PLP-Dependent Dimer)', shortLabel: 'Phosphorylase a', ecOrFamily: 'EC 2.4.1.1', stageId: 'gl-s1', compartmentId: 'cytoplasm', functionDesc: 'Uses Pyridoxal Phosphate acid-base catalysis with Pᵢ to cleave α(1→4) links into G1P.', position: [-1.8, -0.05, 0], color: '#B97C72' },
    { id: 'enz-gy-deb', name: 'Debranching Enzyme & Phosphoglucomutase', shortLabel: 'Debranch / PGM', ecOrFamily: 'EC 2.4.1.25 / 3.2.1.33', stageId: 'gl-s2', compartmentId: 'cytoplasm', functionDesc: 'Relocates α(1→4) trisaccharide, cleaves α(1→6) branch, and isomerizes G1P → G6P.', position: [1.8, -0.05, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'gl-step-1', stageId: 'gl-s1', title: 'Phosphorylase a Pᵢ Attack (Zero ATP Consumed)', equationText: 'Glycogen(n) + Pᵢ → Glycogen(n-1) + α-D-Glucose-1-Phosphate', reactantIds: ['gy-gly'], productIds: ['gy-g1p'], enzymeId: 'enz-gy-phos', cofactorsIn: ['Pᵢ', 'PLP (Vitamin B₆)'], deltaGNote: 'Retains α-anomeric stereochemistry via oxocarbenium transition state', l1: 'Phosphorylase snaps glucose units off glycogen using plain phosphate instead of burning ATP.', l2: 'Phosphorylation of Ser-14 by Phosphorylase Kinase converts inactive T-state b into active R-state Phosphorylase a.', l3: 'AMP allosterically activates resting muscle Phosphorylase b when ATP dips rapidly during sprint onset.', l4: 'Unlike transaminases forming Schiff bases, Phosphorylase uses its PLP phosphate group itself as a proton shuttle.' },
    { id: 'gl-step-2', stageId: 'gl-s2', title: 'Bifunctional Debranching & PGM Conversion to G6P', equationText: 'Limit Dextrin → Free Glucose + Linear Chain  |  G1P ⇌ G6P', reactantIds: ['gy-g1p'], productIds: ['gy-g6p'], enzymeId: 'enz-gy-deb', cofactorsIn: ['Glucose-1,6-bisphosphate (PGM cofactor)'], deltaGNote: 'Liver exports free glucose via ER G6Pase; muscle keeps G6P inside via Glycolysis', l1: 'A dual-tool Debranching enzyme trims fork stubs so Phosphorylase continues, and PGM readies G6P for energy.', l2: '4-α-glucanotransferase shifts 3 glucoses to a nearby tip; amylo-α-1,6-glucosidase releases the single branch point glucose hydrolytically.', l3: 'Phosphoglucomutase uses a phosphorylated Serine and transient Glucose-1,6-bisphosphate intermediate.', l4: 'Muscle nets 3 ATP per glycogen glucosyl unit during intense contraction.' },
  ],
});

// 21. PENTOSE PHOSPHATE PATHWAY
export const PENTOSE_PHOSPHATE_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 21,
  id: 'ppp-3d',
  name: 'Pentose Phosphate Pathway (Hexose Monophosphate Shunt)',
  category: 'Carbohydrate Metabolism',
  organelleEnvironment: 'cytosol-glycolysis',
  animationMode: 'metabolic-chain',
  overallEquation: '3 Glucose-6-P + 6 NADP⁺ + 3 H₂O → 2 Fructose-6-P + G3P + 3 CO₂ + 6 NADPH + 6 H⁺',
  inputsSummary: ['Glucose-6-Phosphate', '6 NADP⁺', '3 H₂O (Oxidative Mode)'],
  outputsSummary: ['2 NADPH per Oxidative G6P (for Reductive Biosynthesis & Antioxidant GSH)', 'Ribose-5-Phosphate (Nucleotide/RNA/DNA Precursor)', 'F6P & G3P returned to Glycolysis'],
  atpYieldSummary: '0 ATP Produced or Spent — Built Strictly for NADPH & C₅ Ribose-5-Phosphate!',
  biologicalImportance:
    'Diverts cytosolic G6P when cells need NADPH (fatty acid/steroid synthesis & glutathione antioxidant defense) or Ribose-5-P (nucleotide & nucleic acid synthesis).',
  regulationSummary: ['Glucose-6-Phosphate Dehydrogenase (G6PDH) is tightly feedback-inhibited by [NADPH] and activated as NADP⁺ rises!'],
  clinicalRelevance: [
    'G6PDH deficiency (most common human enzymopathy, X-linked) renders RBCs vulnerable to oxidant drugs (primaquine, fava beans, sulfonamides) causing Heinz-body hemolytic crisis while conferring malaria protection.',
    'Wernicke-Korsakoff B₁ deficiency impairs Transketolase (TPP cofactor).',
  ],
  commonMisconceptions: [{ myth: 'PPP must always run both oxidative and non-oxidative branches in one rigid ratio.', reality: 'Cells dynamically decouple them into 4 modes depending on relative demand for Ribose-5-P, NADPH, or ATP!' }],
  quizQuestions: [
    { id: 'ppp-q1', question: 'Why is Glucose-6-Phosphate Dehydrogenase (G6PDH) vital inside red blood cells?', options: ['Builds glycogen stores', 'Supplies all RBC NADPH needed to keep Glutathione reduced (GSH) and detoxify H₂O₂', 'Makes heme oxygen sites'], correctIndex: 1, explanation: 'Mature RBCs have no mitochondria or protein synthesis; G6PDH is their only source of NADPH for Glutathione Reductase.' },
  ],
  visualReference: {
    environmentTitle: 'Cytosolic Dual-Branch Hexose Shunt',
    spatialLayout: 'Oxidative phase on left decarboxylates 6C G6P → 5C Ru5P (+ 2 NADPH + CO₂); Non-oxidative branch on right supplies Ribose-5-P or shuffles carbon rings back to F6P/G3P via Transketolase (TPP) & Transaldolase.',
    directionalFlow: 'G6P → G6PDH (+NADPH) → 6-PGDH (+NADPH + CO₂) → Ru5P → R5P (DNA/RNA) OR TK/TA → F6P + G3P.',
    keyVisualCues: ['Zero ATP markers', '2 NADPH antioxidant reduction hubs', '5C Ribose-5-P nucleic acid exit'],
  },
  simplificationScope: 'Highlights canonical irreversible oxidative G6P→Ru5P reactions and non-oxidative C2/C3 carbon shuffling.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT],
  stages: [
    { id: 'ppp-s1', order: 1, name: '1. Oxidative Phase (G6PDH & 6-PGDH → 2 NADPH + CO₂)', compartmentName: 'Cytosol', summary: 'Irreversibly produces 2 NADPH antioxidant/biosynthetic reducing equivalents and Ribulose-5-P.', cameraPos: [-2.2, 3.0, 5.4], cameraTarget: [-1.8, 0.2, 0], netYieldBadge: '+2 NADPH · +1 CO₂ per G6P' },
    { id: 'ppp-s2', order: 2, name: '2. Non-Oxidative Sugar Shuffling (Ribose-5-P / F6P / G3P)', compartmentName: 'Cytosol', summary: 'Reversibly converts 3× C5 into Ribose-5-P for nucleotides or F6P + G3P for Glycolysis.', cameraPos: [2.2, 3.0, 5.4], cameraTarget: [2.0, 0.2, 0], netYieldBadge: 'Ribose-5-P (DNA/RNA) or F6P/G3P' },
  ],
  metabolites: [
    { id: 'pp-g6p', name: 'Glucose-6-Phosphate (6C)', shortLabel: 'G6P (6C)', formula: 'C₆H₁₁O₉P²⁻', carbonCount: 6, stageId: 'ppp-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Shared entry with Glycolysis.', reactionRoleSummary: 'Oxidized at C-1 aldehyde/hemiacetal.', position: [-3.8, 0.4, 0], shapeHint: 'hexose', color: '#78977D' },
    { id: 'pp-ru5p', name: 'Ribulose-5-Phosphate (5C) + 2 NADPH', shortLabel: 'Ru5P + 2 NADPH', formula: 'C₅H₉O₈P²⁻', carbonCount: 5, stageId: 'ppp-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Ketopentose branch hub after CO₂ loss.', reactionRoleSummary: 'Isomerized to R5P or Epimerized to X5P.', position: [-0.2, 0.45, 0], shapeHint: 'ring', color: '#82799B' },
    { id: 'pp-r5p', name: 'Ribose-5-Phosphate (5C Nucleotide Sugar)', shortLabel: 'Ribose-5-P', formula: 'C₅H₉O₈P²⁻', carbonCount: 5, stageId: 'ppp-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Backbone of ATP, NAD⁺, CoA, RNA, and DNA.', reactionRoleSummary: 'Activated via PRPP.', position: [2.2, 0.7, -0.9], shapeHint: 'ring', color: '#B58261' },
    { id: 'pp-f6pg3p', name: 'Recycled Glycolytic Intermediates (F6P + G3P)', shortLabel: 'F6P + G3P', formula: '6C + 3C', stageId: 'ppp-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Re-enter Glycolysis or Gluconeogenesis when cells need only NADPH.', reactionRoleSummary: 'Returns carbon skeletons safely.', position: [3.6, 0.35, 0.7], shapeHint: 'triose', color: '#718C9B' },
  ],
  enzymes: [
    { id: 'enz-pp-ox', name: 'G6PDH, Lactonase & 6-Phosphogluconate DH', shortLabel: 'G6PDH / 6-PGDH', ecOrFamily: 'EC 1.1.1.49 / 1.1.1.44', stageId: 'ppp-s1', compartmentId: 'cytoplasm', functionDesc: 'Rate-limiting NADP⁺ oxidoreductases liberating 2 NADPH and 1 CO₂ per G6P.', position: [-2.0, -0.05, 0], color: '#82799B' },
    { id: 'enz-pp-nonox', name: 'Ribose-5-P Isomerase, Transketolase (TPP) & Transaldolase', shortLabel: 'TK (TPP) / TA', ecOrFamily: 'EC 2.2.1.1 / 2.2.1.2', stageId: 'ppp-s2', compartmentId: 'cytoplasm', functionDesc: 'Transfers 2-carbon (TK) and 3-carbon (TA) units reversibly among sugar phosphates.', position: [1.9, -0.05, 0.1], color: '#718C9B' },
  ],
  steps: [
    { id: 'pp-step-1', stageId: 'ppp-s1', title: 'Irreversible Oxidative Generation of 2 NADPH', equationText: 'G6P + 2 NADP⁺ + H₂O → Ribulose-5-P + 2 NADPH + 2 H⁺ + CO₂', reactantIds: ['pp-g6p'], productIds: ['pp-ru5p'], enzymeId: 'enz-pp-ox', cofactorsIn: ['2 NADP⁺', 'H₂O'], cofactorsOut: ['2 NADPH', 'CO₂'], deltaGNote: 'G6PDH is strongly inhibited when NADPH/NADP⁺ ratio rises', l1: 'This shunt strips two pairs of reducing electrons to charge NADPH and removes one CO₂ to leave a 5-carbon sugar.', l2: 'First G6PDH builds 6-phosphoglucono-δ-lactone (+1 NADPH), lactonase opens the ring, and 6-PGDH decarboxylates to Ru5P (+2nd NADPH).', l3: 'NADPH specifically fuels glutathione reductase (protection vs ROS), fatty acid synthase, CYP450, and cholesterol biosynthesis.', l4: 'Oxidative stress drops NADPH, immediately de-repressing G6PDH to surge antioxidant defenses.' },
    { id: 'pp-step-2', stageId: 'ppp-s2', title: 'Reversible Non-Oxidative Interconversion (R5P ↔ Glycolysis)', equationText: '3 Ru5P (15C) ⇌ R5P + 2 Xu5P ⇌ 2 F6P (12C) + 1 G3P (3C)', reactantIds: ['pp-ru5p'], productIds: ['pp-r5p', 'pp-f6pg3p'], enzymeId: 'enz-pp-nonox', cofactorsIn: ['Thiamine Pyrophosphate (TPP on TK)'], deltaGNote: 'Completely reversible (ΔG ≈ 0), driven purely by substrate supply/demand', l1: 'Depending on what the cell needs, 5-carbon sugars become DNA/RNA building blocks OR recycle right back into Glycolysis!', l2: 'Transketolase swaps 2-carbon ketol fragments using Vitamin B₁ (TPP); Transaldolase swaps 3-carbon dihydroxyacetone using Schiff-base lysine.', l3: 'Rapidly dividing cells run ONLY non-oxidative F6P/G3P → R5P if NADPH isn’t limiting!', l4: 'Adipose and lactating mammary cells recycle R5P endlessly back to G6P to maximize NADPH generation.' },
  ],
});

export const CARBOHYDRATE_METABOLISM_PATHWAYS: PathwayDefinition[] = [
  GLUCONEOGENESIS_PATHWAY,
  GLYCOGENESIS_PATHWAY,
  GLYCOGENOLYSIS_PATHWAY,
  PENTOSE_PHOSPHATE_PATHWAY,
];
