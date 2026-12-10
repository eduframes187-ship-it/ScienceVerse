import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_CYT = { id: 'cytoplasm' as const, name: 'Cytosol / Lipogenesis Compartment', role: 'Acyl activation, ACC/FAS synthesis, TG re-esterification, and lipolytic hormone mobilization.', color: '#303C36' };
const COMP_SHUTTLE = { id: 'outer-membrane' as const, name: 'Carnitine Acyltransferase Shuttle (CPT-I / CACT / CPT-II)', role: 'Outer/inner mitochondrial acyl-carnitine exchange portal gating long-chain fatty acid entry.', color: '#7A543E' };
const COMP_MATRIX = { id: 'matrix' as const, name: 'Mitochondrial Matrix', role: 'Hosts the 4-step β-oxidation spiral, ketogenesis, and extrahepatic ketolysis.', color: '#472B29' };
const COMP_DROPLET = { id: 'lipid-droplet' as const, name: 'Adipocyte Lipid Droplet', role: 'Monolayer phospholipid sphere storing triacylglycerol (TG) energy reserves.', color: '#B58261' };

// 22. BETA OXIDATION
export const BETA_OXIDATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 22,
  id: 'beta-oxidation-3d',
  name: 'Fatty Acid β-Oxidation & Carnitine Shuttle',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'lipid-shuttle',
  animationMode: 'carnitine-acyl',
  overallEquation: 'Palmitoyl-CoA (C16) + 7 CoA + 7 FAD + 7 NAD⁺ + 7 H₂O → 8 Acetyl-CoA + 7 FADH₂ + 7 NADH + 7 H⁺',
  inputsSummary: ['Long-Chain Fatty Acid (e.g. Palmitate C16)', '2 ATP Equiv Activation (ATP → AMP + PPᵢ)', '7 CoA-SH, 7 FAD, 7 NAD⁺, 7 H₂O'],
  outputsSummary: ['8 Acetyl-CoA (~80 ATP via Krebs/ETC)', '7 FADH₂ (~10.5 ATP) + 7 NADH (~17.5 ATP)', 'Total ~106 Net ATP per Palmitate!'],
  atpYieldSummary: 'Palmitate (16C) nets ~106 ATP (~108 gross - 2 ATP equiv activation)',
  biologicalImportance: 'Highest-density biological energy harvest pathway (~9 kcal/g), sustaining skeletal muscle, heart (~70% basal fuel!), and fasting liver gluconeogenesis/ketogenesis.',
  regulationSummary: [
    'Carnitine Palmitoyltransferase-I (CPT-I) is inhibited by Malonyl-CoA — preventing newly synthesized fatty acids from being burned immediately in a futile cycle!',
  ],
  clinicalRelevance: [
    'MCAD deficiency impairs C6–C12 β-oxidation, causing fasting hypoketotic hypoglycemia in infants.',
    'Primary Carnitine Deficiency impairs long-chain fatty acid transport causing cardiomyopathy and muscle weakness.',
  ],
  commonMisconceptions: [{ myth: 'Free fatty acids diffuse directly into the mitochondrial matrix just like small ketones.', reality: 'Activated acyl-CoAs (>12C) CANNOT cross the IMM without exchanging CoA ↔ Carnitine via CPT-I, CACT, and CPT-II!' }],
  quizQuestions: [
    { id: 'bo-q1', question: 'Which cytoplasmic metabolite directly inhibits CPT-I to stop β-oxidation whenever fatty acid synthesis is active?', options: ['Acetyl-CoA', 'Malonyl-CoA', 'Succinate'], correctIndex: 1, explanation: 'Malonyl-CoA (made by ACC during fed lipogenesis) allosterically blocks CPT-I, preventing wasteful simultaneous synthesis and oxidation.' },
  ],
  visualReference: {
    environmentTitle: 'Cytosol Activation → Carnitine Shuttle → Matrix 4-Step Spiral',
    spatialLayout: 'Cytosol chamber on right activates hydrocarbon acyl chain (-2 ~P), sends Acyl-Carnitine across central CPT-I/CACT/CPT-II membrane bridge into left Mitochondrial Matrix 4-step spiral.',
    directionalFlow: 'Palmitate → Acyl-CoA → CPT-I (Acyl-Carnitine) → Matrix CPT-II → 4-Step Spiral (FAD → Hydratase → NAD⁺ → Thiolase) → Acetyl-CoA.',
    keyVisualCues: ['Zigzag hydrocarbon fatty-acyl tails', 'Central Carnitine membrane shuttle cylinder', '4-step α/β dehydrogenation-cleavage spiral'],
  },
  simplificationScope: 'Follows one C16 → C14 cleavage cycle (×7 total turns for complete Palmitoyl-CoA breakdown).',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT, COMP_SHUTTLE, COMP_MATRIX],
  stages: [
    { id: 'bo-s1', order: 1, name: '1. Cytosolic Activation & Carnitine Acyl Shuttle', compartmentName: 'Cytosol → Matrix', summary: 'Acyl-CoA Synthetase spends 2 ~P equiv; CPT-I / CACT / CPT-II swap Carnitine across IMM.', cameraPos: [0.4, 3.0, 5.8], cameraTarget: [0.2, 0.0, 0], netYieldBadge: '-2 ATP Equiv Activation' },
    { id: 'bo-s2', order: 2, name: '2. Mitochondrial 4-Step Spiral (FAD → H₂O → NAD⁺ → Thiolase)', compartmentName: 'Matrix', summary: 'Cleaves 2-carbon Acetyl-CoA per cycle while harvesting 1 FADH₂ + 1 NADH.', cameraPos: [-2.8, 3.0, 5.4], cameraTarget: [-2.6, 0.0, 0], netYieldBadge: '8 Acetyl-CoA · 7 FADH₂ · 7 NADH' },
  ],
  metabolites: [
    { id: 'bo-pal', name: 'Palmitoyl-CoA (C16 Cytosol)', shortLabel: 'Palmitoyl-CoA', formula: 'C₁₆H₃₁O-SCoA', carbonCount: 16, stageId: 'bo-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Activated 16-carbon saturated chain.', reactionRoleSummary: 'Converted to Palmitoyl-Carnitine at OMM.', position: [3.4, 0.25, 0.4], shapeHint: 'fatty-acid', color: '#B58261' },
    { id: 'bo-carn', name: 'Acyl-Carnitine Translocase Complex', shortLabel: 'Acyl-Carnitine', formula: 'C₂₃H₄₃NO₄', stageId: 'bo-s1', compartmentId: 'outer-membrane', role: 'intermediate', bioFunction: 'Membrane-permeant acyl carrier.', reactionRoleSummary: 'Exchanged 1:1 with free Carnitine via CACT.', position: [0.0, 0.25, 0], shapeHint: 'carrier', color: '#D1A284' },
    { id: 'bo-enoyl', name: 'trans-Δ²-Enoyl-CoA → L-β-Hydroxyacyl-CoA → β-Ketoacyl-CoA', shortLabel: 'β-Ketoacyl-CoA', formula: 'R-CO-CH₂-CO-SCoA', stageId: 'bo-s2', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Matrix 4-step oxidation intermediates.', reactionRoleSummary: 'Cleaved by Thiolase + CoA-SH.', position: [-2.6, 0.35, -0.5], shapeHint: 'fatty-acid', color: '#78977D' },
    { id: 'bo-accoa', name: 'Acetyl-CoA (×8) + 7 FADH₂ + 7 NADH', shortLabel: 'Acetyl-CoA + Coenzymes', formula: '8× 2C Units', carbonCount: 2, stageId: 'bo-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Enters Krebs Cycle (or hepatic Ketogenesis during fasting).', reactionRoleSummary: 'Massive ATP generator (~106 Net ATP).', position: [-3.6, 0.35, 0.7], shapeHint: 'carrier', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-bo-cpt', name: 'Acyl-CoA Synthetase & CPT-I / CACT / CPT-II Shuttle', shortLabel: 'CPT-I / CACT / CPT-II', ecOrFamily: 'EC 2.3.1.21', stageId: 'bo-s1', compartmentId: 'outer-membrane', functionDesc: 'Activates fatty acids (costs ATP→AMP+PPᵢ) and shuttles long chains across IMM.', isMembraneComplex: true, position: [1.1, 0.0, 0.1], color: '#B58261' },
    { id: 'enz-bo-spiral', name: 'Matrix β-Oxidation Spiral (Acyl-CoA DH, Hydratase, OH-DH, Thiolase)', shortLabel: 'β-Oxidation 4 Enzymes', ecOrFamily: 'Matrix Spiral Triad', stageId: 'bo-s2', compartmentId: 'matrix', functionDesc: 'Introduces Cα=Cβ double bond (+FADH₂), hydrates (+H₂O), oxidizes to ketone (+NADH), cleaves 2C (+Acetyl-CoA).', position: [-2.9, -0.1, 0.1], color: '#78977D' },
  ],
  steps: [
    { id: 'bo-step-1', stageId: 'bo-s1', title: 'Cytosolic Activation (-2 ~P) & Carnitine Transport', equationText: 'Palmitate + CoA + ATP → Palmitoyl-CoA + AMP + PPᵢ  |  CPT-I/II → Matrix Palmitoyl-CoA', reactantIds: ['bo-pal'], productIds: ['bo-carn'], enzymeId: 'enz-bo-cpt', cofactorsIn: ['ATP (→ AMP+PPᵢ)', 'L-Carnitine'], deltaGNote: 'Inhibited by Malonyl-CoA at CPT-I on Outer Membrane', l1: 'Long fatty tails hook onto CoA and ride a special Carnitine pass across the mitochondria’s sealed inner wall.', l2: 'CPT-I swaps CoA for Carnitine; CACT swaps Acyl-Carnitine inward for free Carnitine; CPT-II restores mitochondrial Acetyl/Acyl-CoA keeping matrix & cytosol CoA pools isolated.', l3: 'PPᵢ hydrolysis costs 2 high-energy phosphate equivalents per fatty acid regardless of chain length.', l4: 'Very-long-chain fatty acids (≥C22) first shorten inside Peroxisomes (generating H₂O₂, zero FADH₂ ATP).' },
    { id: 'bo-step-2', stageId: 'bo-s2', title: 'Matrix 4-Step Spiral (FADH₂ · H₂O · NADH · Thiolase)', equationText: 'Acyl-CoA(n) + FAD + H₂O + NAD⁺ + CoA-SH → Acyl-CoA(n-2) + Acetyl-CoA + FADH₂ + NADH', reactantIds: ['bo-carn', 'bo-enoyl'], productIds: ['bo-accoa'], enzymeId: 'enz-bo-spiral', cofactorsIn: ['FAD', 'H₂O', 'NAD⁺', 'CoA-SH'], cofactorsOut: ['FADH₂', 'NADH', 'Acetyl-CoA'], deltaGNote: '7 cycles slice C16 → 8 Acetyl-CoA + 7 FADH₂ + 7 NADH (~106 Net ATP)', l1: 'A repeating 4-step chemical saw chops 2 carbons off at a time into Acetyl-CoA while filling FADH₂ and NADH!', l2: 'Sequence mimics Krebs Succinate→OAA chemistry: Oxidation (FAD) → Hydration (H₂O) → Oxidation (NAD⁺) → Thiolytic cleavage (CoA-SH).', l3: 'Odd-chain fatty acids leave 3C Propionyl-CoA, converted via Biotin & Vitamin B₁₂ into Krebs Succinyl-CoA.', l4: 'Compare energy density: 1 Palmitate gives ~106 ATP vs 1 Glucose giving ~30–32 ATP.' },
  ],
});

// 23. FATTY ACID SYNTHESIS
export const FATTY_ACID_SYNTHESIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 23,
  id: 'fatty-acid-synthesis-3d',
  name: 'De Novo Fatty Acid Synthesis (Citrate Shuttle & FAS)',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'lipid-shuttle',
  animationMode: 'carnitine-acyl',
  overallEquation: '8 Acetyl-CoA + 7 ATP + 14 NADPH + 14 H⁺ → Palmitate (C16) + 8 CoA + 7 ADP + 7 Pᵢ + 14 NADP⁺ + 6 H₂O',
  inputsSummary: ['Mitochondrial Citrate Export (8 Acetyl-CoA equiv)', '7 ATP (via ACC Carboxylation)', '14 NADPH (from PPP & Malic Enzyme)'],
  outputsSummary: ['1 Palmitate (16:0 Saturated Fatty Acid)', '14 NADP⁺ + 7 ADP + 7 Pᵢ'],
  atpYieldSummary: 'Endergonic Synthesis: Consumes 7 ATP + 14 NADPH per C16 Palmitate',
  biologicalImportance: 'Converts excess dietary carbohydrate carbons after high-carbohydrate meals into compact anhydrous long-chain lipid energy reserves in liver and adipose.',
  regulationSummary: ['Acetyl-CoA Carboxylase (ACC) is the committed valve: activated by Citrate & Insulin (PP2A); inhibited by Palmitoyl-CoA & Glucagon/AMPK phosphorylation!'],
  clinicalRelevance: ['ACC inhibitors and FASN blockers are investigated clinically for metabolic steatohepatitis (MASLD) and oncology.'],
  commonMisconceptions: [{ myth: 'Fatty acid synthesis simply reverses mitochondrial β-oxidation inside the matrix.', reality: 'They sit in DIFFERENT compartments (Cytosol vs Matrix), use DIFFERENT carriers (ACP vs CoA-SH), DIFFERENT reductants (NADPH vs NAD⁺/FAD), and Malonyl-CoA decarboxylation drives chain elongation irreversibly!' }],
  quizQuestions: [
    { id: 'fas-q1', question: 'How does Acetyl-CoA exit mitochondria to reach cytosolic Fatty Acid Synthase?', options: ['Diffuses freely through porins', 'Condenses with OAA to export as Citrate via Tricarboxylate Carrier, then Citrate Lyase splits it back', 'Uses Carnitine shuttle in reverse'], correctIndex: 1, explanation: 'No Acetyl-CoA transporter crosses the IMM; Citrate carries 2C acetyl out and Malic Enzyme recovers half the needed NADPH on return!' },
  ],
  visualReference: {
    environmentTitle: 'Matrix Citrate Export → Cytosol ACC & Dimeric FAS Complex',
    spatialLayout: 'Matrix exports Citrate across bridge to Cytosolic ACL (Acetyl-CoA), ACC carboxylation (+ATP, Biotin) builds Malonyl-CoA, and dimeric FAS adds 2C units using 2 NADPH per cycle.',
    directionalFlow: 'Matrix Citrate → Cytosol ACL → ACC (+HCO₃⁻/ATP → Malonyl-CoA) → Dimeric FAS (KR → DH → ER using 2 NADPH) → Palmitate (16C).',
    keyVisualCues: ['Citrate export bridge', '3C Malonyl-CoA (CO₂ lost each elongation!)', '2 NADPH reductive steps per 2C extension'],
  },
  simplificationScope: 'Shows one complete 2-carbon Malonyl-ACP condensation + reduction cycle summing across 7 cycles to Palmitate.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MATRIX, COMP_CYT],
  stages: [
    { id: 'fas-s1', order: 1, name: '1. Citrate Shuttle & Committed ACC Malonyl-CoA Step', compartmentName: 'Matrix → Cytosol', summary: 'Citrate exports acetyl equivalents; ACC uses Biotin + ATP + HCO₃⁻ to create 3C Malonyl-CoA.', cameraPos: [-0.8, 3.0, 5.4], cameraTarget: [-0.6, 0.2, 0], netYieldBadge: '7 ATP Invested' },
    { id: 'fas-s2', order: 2, name: '2. Dimeric Fatty Acid Synthase (FASN) ACP Spiral', compartmentName: 'Cytosol', summary: 'Condenses Malonyl-ACP releasing CO₂ and performs 2 NADPH reductions → Palmitate (C16).', cameraPos: [2.4, 3.0, 5.4], cameraTarget: [2.2, 0.2, 0], netYieldBadge: 'Palmitate (16:0) · -14 NADPH' },
  ],
  metabolites: [
    { id: 'fs-cit', name: 'Exported Mitochondrial Citrate', shortLabel: 'Citrate Export', formula: 'C₆H₅O₇³⁻', carbonCount: 6, stageId: 'fas-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Shuttles mitochondrial acetyl units into cytosol after carb excess.', reactionRoleSummary: 'Cleaved by ATP-Citrate Lyase.', position: [-2.8, 0.25, 0], shapeHint: 'hexose', color: '#B58261' },
    { id: 'fs-mal', name: 'Malonyl-CoA (3C Committed Donor)', shortLabel: 'Malonyl-CoA (3C)', formula: 'C₂₄H₃₈N₇O₁₉P₃S', carbonCount: 3, stageId: 'fas-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Activated 2C donor + CPT-I β-oxidation brake.', reactionRoleSummary: 'Loaded onto ACP and decarboxylated.', position: [0.8, 0.35, -0.35], shapeHint: 'carrier', color: '#82799B' },
    { id: 'fs-pal', name: 'Synthesized Palmitate (16:0)', shortLabel: 'Palmitate (C16)', formula: 'CH₃(CH₂)₁₄COO⁻', carbonCount: 16, stageId: 'fas-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Primary C16 end product released by FAS thioesterase.', reactionRoleSummary: 'Activated for Triacylglycerol or phospholipid esterification.', position: [3.6, 0.35, 0.3], shapeHint: 'fatty-acid', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-fs-acc', name: 'ATP-Citrate Lyase & Acetyl-CoA Carboxylase (ACC)', shortLabel: 'ACL / ACC (Biotin)', ecOrFamily: 'EC 2.3.3.8 / 6.4.1.2', stageId: 'fas-s1', compartmentId: 'cytoplasm', functionDesc: 'Cleaves Citrate → Acetyl-CoA (+ATP) and polymerizes into active ACC filaments generating Malonyl-CoA.', position: [-0.7, -0.1, 0], color: '#B58261' },
    { id: 'enz-fs-fasn', name: 'Fatty Acid Synthase (FASN) Multi-Enzyme Dimer', shortLabel: 'FASN (7 Domains)', ecOrFamily: 'EC 2.3.1.85', stageId: 'fas-s2', compartmentId: 'cytoplasm', functionDesc: 'Swings acyl chain on ACP phosphopantetheine arm through KS → KR (+NADPH) → DH → ER (+NADPH) → TE.', position: [2.4, 0.0, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'fs-step-1', stageId: 'fas-s1', title: 'Citrate Export & Biotin-Dependent ACC Polymerization', equationText: 'Citrate + ATP + CoA → Acetyl-CoA + OAA + ADP  |  Acetyl-CoA + ATP + HCO₃⁻ → Malonyl-CoA + ADP', reactantIds: ['fs-cit'], productIds: ['fs-mal'], enzymeId: 'enz-fs-acc', cofactorsIn: ['Biotin (Vitamin B₇)', 'ATP', 'Insulin / Citrate (+)'], deltaGNote: 'Committed pacemaker step; Malonyl-CoA simultaneously blocks CPT-I!', l1: 'Excess sugar mitochondria send Citrate out to the cytosol, where ACC burns 1 ATP to build 3-carbon Malonyl-CoA.', l2: 'OAA returns via Malate → Pyruvate (Malic Enzyme generating cytosolic NADPH) while Biotin-ACC forms Malonyl-CoA.', l3: 'AMPK & Glucagon PKA phosphorylate ACC to switch off fat synthesis during fasting.', l4: 'Temporary CO₂ attachment onto acetyl carbon drives C–C condensation later.' },
    { id: 'fs-step-2', stageId: 'fas-s2', title: 'Dimeric FAS ACP Chain Elongation (7 Cycles → C16)', equationText: 'Acetyl-ACP + 7 Malonyl-ACP + 14 NADPH → Palmitate (16:0) + 7 CO₂ + 14 NADP⁺', reactantIds: ['fs-mal'], productIds: ['fs-pal'], enzymeId: 'enz-fs-fasn', cofactorsIn: ['14 NADPH (PPP + Malic Enzyme)', 'ACP Swinging Arm'], cofactorsOut: ['7 CO₂', '14 NADP⁺'], deltaGNote: 'Decarboxylation of Malonyl-ACP makes C–C elongation thermodynamically irreversible!', l1: 'The giant FAS factory swaps 2 carbons at a time using NADPH electrons until it clips off a 16-carbon Palmitate tail.', l2: 'Each cycle steps cleanly opposite β-oxidation: Condensation (CO₂ loss) → Reduction (NADPH) → Dehydration → Reduction (NADPH).', l3: 'Additional ER elongases & Δ9/Δ6/Δ5 desaturases introduce double bonds (but humans lack Δ12/Δ15 — making Linoleic ω-6 and α-Linolenic ω-3 dietary essentials!).', l4: 'Palmitoyl thioesterase releases free Palmitate precisely at C16.' },
  ],
});

// 24. LIPOGENESIS
export const LIPOGENESIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 24,
  id: 'lipogenesis-3d',
  name: 'Lipogenesis (Triacylglycerol Esterification & Storage)',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'lipid-shuttle',
  animationMode: 'metabolic-chain',
  overallEquation: 'Glycerol-3-Phosphate + 3 Acyl-CoA → Triacylglycerol (TG) + 3 CoA-SH + Pᵢ',
  inputsSummary: ['Glycerol-3-Phosphate (from DHAP via GPD1 in Adipose)', '3 Fatty Acyl-CoAs (Activated with ATP)', 'Smooth ER Acyltransferases'],
  outputsSummary: ['Anhydrous Triacylglycerol Droplet Core (Liver VLDL / Adipocyte)', '3 CoA-SH'],
  biologicalImportance: 'Packages toxic free fatty acids into inert neutral triacylglycerol droplets — packing ~6× more usable energy per gram hydrated weight than glycogen.',
  regulationSummary: ['Insulin induces GLUT4 in adipose (supplying DHAP → G3P!), LPL on capillary endothelium, and SREBP-1c lipogenic transcription.'],
  clinicalRelevance: ['Elevated hepatic lipogenesis + insulin resistance drives MASLD (fatty liver) and VLDL hypertriglyceridemia.'],
  commonMisconceptions: [{ myth: 'Adipocytes make Glycerol-3-Phosphate simply by phosphorylating recycled free glycerol.', reality: 'Adipocytes lack Glycerol Kinase! Under fed Insulin signaling, adipocytes rely on Glycolysis DHAP → Glycerol-3-Phosphate Dehydrogenase!' }],
  quizQuestions: [
    { id: 'lg-q1', question: 'Why must adipocytes run insulin-stimulated glycolysis (GLUT4 → DHAP) in order to store fatty acids as triacylglycerols?', options: ['Glycolysis gives oxygen', 'Adipocytes lack Glycerol Kinase and need G3P from DHAP reduction', 'TG requires glucose attachment'], correctIndex: 1, explanation: 'Without Glycerol Kinase, adipocytes depend on DHAP + NADH → G3P via Glycerol-3-P Dehydrogenase to build the glycerol ester backbone.' },
  ],
  visualReference: {
    environmentTitle: 'Smooth ER Membrane → Expanding Neutral Lipid Droplet',
    spatialLayout: 'Acyl-CoA chains and G3P backbone esterify along ER transferases into neutral Phosphatidate → DAG → TAG packaging right into a warm amber lipid droplet.',
    directionalFlow: 'DHAP → Glycerol-3-P + 2 Acyl-CoA → Phosphatidate → Lipin (DAG) + 3rd Acyl-CoA (DGAT) → Triacylglycerol Droplet.',
    keyVisualCues: ['3 zigzag hydrocarbon acyl esters joining 3C G3P', 'Lipin phosphate removal → DAG', 'Droplet budding'],
  },
  simplificationScope: 'Follows classical Kennedy G3P-esterification into adipocyte droplet & hepatic VLDL packaging.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT, COMP_DROPLET],
  stages: [
    { id: 'lg-s1', order: 1, name: '1. G3P Backbone & Dual Acylation → Phosphatidate', compartmentName: 'Cytosol / ER', summary: 'GPAT and AGPAT attach two Acyl-CoAs onto C-1 and C-2 of Glycerol-3-Phosphate.', cameraPos: [-2.0, 2.8, 5.2], cameraTarget: [-1.5, 0.2, 0], netYieldBadge: 'Phosphatidate Hub (TAG vs Phospholipids)' },
    { id: 'lg-s2', order: 2, name: '2. Lipin Phosphatase & DGAT → Triacylglycerol Droplet', compartmentName: 'ER / Droplet', summary: 'Cleaves Pᵢ to Diacylglycerol and adds 3rd Acyl-CoA into hydrophobic neutral TG core.', cameraPos: [2.2, 2.8, 5.2], cameraTarget: [2.0, 0.2, 0], netYieldBadge: 'Anhydrous TAG Store' },
  ],
  metabolites: [
    { id: 'lg-g3p', name: 'Glycerol-3-Phosphate + 3 Acyl-CoAs', shortLabel: 'G3P + Acyl-CoA', formula: 'C₃H₉O₆P + 3 RCO-SCoA', stageId: 'lg-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Backbone + activated fatty tails.', reactionRoleSummary: 'Acylated sequentially by GPAT/AGPAT.', position: [-3.2, 0.35, 0], shapeHint: 'fatty-acid', color: '#78977D' },
    { id: 'lg-pa', name: 'Phosphatidate (Phosphatidic Acid)', shortLabel: 'Phosphatidate / DAG', formula: 'Diacyl-G3P', stageId: 'lg-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Shared branch precursor for Phospholipids and TAG.', reactionRoleSummary: 'De-phosphorylated by Lipin to DAG.', position: [0.0, 0.35, 0], shapeHint: 'ring', color: '#718C9B' },
    { id: 'lg-tag', name: 'Triacylglycerol (Stored Droplet Core)', shortLabel: 'Triacylglycerol (TG)', formula: 'Triester Neutral Lipid', stageId: 'lg-s2', compartmentId: 'lipid-droplet', role: 'product', bioFunction: 'Ultra-dense non-polar long-term fuel reserve (~37 kJ/g).', reactionRoleSummary: 'Stored coated by Perilipin-1 or secreted in VLDL.', position: [3.2, 0.35, 0], shapeHint: 'lipid-vesicle', color: '#B58261' },
  ],
  enzymes: [
    { id: 'enz-lg-gpat', name: 'GPAT, AGPAT & Lipin Phosphatidate Phosphatase', shortLabel: 'GPAT / AGPAT / Lipin', ecOrFamily: 'EC 2.3.1.15 / 3.1.3.4', stageId: 'lg-s1', compartmentId: 'cytoplasm', functionDesc: 'Esterifies positions sn-1 & sn-2 and clips phosphate to yield 1,2-DAG.', position: [-1.5, -0.05, 0], color: '#718C9B' },
    { id: 'enz-lg-dgat', name: 'Diacylglycerol Acyltransferase (DGAT1/2)', shortLabel: 'DGAT1/2', ecOrFamily: 'EC 2.3.1.20', stageId: 'lg-s2', compartmentId: 'lipid-droplet', functionDesc: 'Attaches 3rd Acyl-CoA onto DAG sn-3-OH to bud neutral lipid droplets.', position: [1.8, -0.05, 0], color: '#B58261' },
  ],
  steps: [
    { id: 'lg-step-1', stageId: 'lg-s1', title: 'G3P Synthesis & Dual Esterification → Phosphatidate', equationText: 'DHAP + NADH → G3P  |  G3P + 2 Acyl-CoA → Phosphatidate + 2 CoA-SH', reactantIds: ['lg-g3p'], productIds: ['lg-pa'], enzymeId: 'enz-lg-gpat', cofactorsIn: ['NADH', 'Insulin → GLUT4'], deltaGNote: 'Driven by cleavage of activated Acyl-CoA thioester bonds', l1: 'Two fatty tails snap onto a 3-carbon sugar backbone inside ER membranes.', l2: 'Phosphatidate sits at the crossroads between structural membrane phospholipids and neutral TAG fat storage.', l3: 'Hepatocytes possess Glycerol Kinase whereas adipocytes must make G3P from glycolysis DHAP.', l4: 'Perilipin coating protects nascent droplets against premature breakdown.' },
    { id: 'lg-step-2', stageId: 'lg-s2', title: 'Lipin & DGAT Third Acylation → Lipid Droplet', equationText: 'Phosphatidate + H₂O → DAG + Pᵢ  |  DAG + Acyl-CoA → Triacylglycerol + CoA-SH', reactantIds: ['lg-pa'], productIds: ['lg-tag'], enzymeId: 'enz-lg-dgat', cofactorsOut: ['Pᵢ', 'CoA-SH'], deltaGNote: 'Anhydrous neutral lipids exclude heavy water (~2 g H₂O per g glycogen)', l1: 'A third fatty tail locks in, forming water-free Triacylglycerol fat droplets for months of reserve energy.', l2: 'DGAT1/2 builds TAG between ER leaflet membranes, budding cytosolic lipid droplets or VLDL.', l3: 'Adipose tissue holds ~10–15+ kg (~400,000+ kJ) vs liver/muscle glycogen (~2,500 kJ total!).', l4: 'Insulin upregulates capillary Lipoprotein Lipase (LPL) to harvest dietary chylomicron lipids too.' },
  ],
});

// 25. LIPOLYSIS
export const LIPOLYSIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 25,
  id: 'lipolysis-3d',
  name: 'Lipolysis (Hormonal Fat Mobilization)',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'lipid-shuttle',
  animationMode: 'membrane-signalling',
  overallEquation: 'Triacylglycerol + 3 H₂O → Glycerol + 3 Free Fatty Acids (FFA → Bound to Serum Albumin)',
  inputsSummary: ['Stored Triacylglycerol Droplet', 'Epinephrine / Glucagon GPCR → cAMP → PKA Signal', '3 H₂O'],
  outputsSummary: ['3 Unesterified Fatty Acids (bound to Albumin)', '1 Glycerol (Exported to Liver Gluconeogenesis)'],
  biologicalImportance: 'Releases energy-rich fatty acids and gluconeogenic glycerol during fasting, stress, and prolonged endurance exercise.',
  regulationSummary: [
    'Epinephrine / Glucagon → Gs → Adenylyl Cyclase → cAMP → PKA phosphorylates BOTH Hormone-Sensitive Lipase (HSL) AND Perilipin-1!',
    'Insulin strongly halts lipolysis via PDE3B activation (destroying cAMP) and PP1 dephosphorylation.',
  ],
  clinicalRelevance: ['Insulin deficiency in Type 1 Diabetes unleashes runaway lipolysis, overflowing hepatic Acetyl-CoA into Diabetic Ketoacidosis (DKA)!'],
  commonMisconceptions: [{ myth: 'HSL alone starts breaking down Triacylglycerol molecules from intact lipid droplets.', reality: 'ATGL (Adipose Triglyceride Lipase, coactivated by CGI-58 freed from phosphorylated Perilipin!) performs the FIRST TG→DAG cleavage; HSL targets DAG→MAG; MGL finishes MAG→Glycerol!' }],
  quizQuestions: [
    { id: 'lp-q1', question: 'What is the exact sequence of three lipases hydrolyzing Triacylglycerol → Glycerol + 3 FFAs?', options: ['HSL → ATGL → LPL', 'ATGL (TAG→DAG) → HSL (DAG→MAG) → MGL (MAG→Glycerol)', 'LPL → CPT-I → Thiolase'], correctIndex: 1, explanation: 'ATGL initiates TAG breakdown once PKA phosphorylates Perilipin and frees CGI-58; HSL clears DAG rapidly; MGL finishes the last acyl bond.' },
  ],
  visualReference: {
    environmentTitle: 'Adipocyte cAMP/PKA Trigger → ATGL/HSL/MGL Droplet Breakdown',
    spatialLayout: 'Hormone-activated PKA removes Perilipin protective barrier on droplet (left), enabling sequential ATGL, HSL, and MGL water cleavages exporting FFA + Glycerol (right).',
    directionalFlow: 'PKA Phospho-Perilipin + CGI-58 → ATGL (TAG→DAG) → HSL (DAG→MAG) → MGL → 3 FFAs (Albumin) + Glycerol (Liver).',
    keyVisualCues: ['Perilipin droplet shield opening', 'Sequential 3-lipase hydro-lysis cascade', 'Albumin-bound FFA & liver glycerol export'],
  },
  simplificationScope: 'Illustrates sequential lipase steps in a white adipocyte mobilized under glucagon/epinephrine.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.hall],
  compartments: [COMP_DROPLET, COMP_CYT],
  stages: [
    { id: 'lp-s1', order: 1, name: '1. PKA–Perilipin Switch & ATGL Cleavage (TAG → DAG)', compartmentName: 'Droplet Surface', summary: 'PKA phosphorylates Perilipin (releasing CGI-58) + HSL, activating ATGL first cut.', cameraPos: [-2.0, 2.8, 5.2], cameraTarget: [-1.8, 0.2, 0], netYieldBadge: '1st FFA Released' },
    { id: 'lp-s2', order: 2, name: '2. HSL & MGL Complete Hydrolysis → FFA + Glycerol Export', compartmentName: 'Cytosol Exit', summary: 'HSL cleaves DAG → MAG and MGL frees final FFA + Glycerol to bloodstream.', cameraPos: [2.2, 2.8, 5.2], cameraTarget: [2.0, 0.2, 0], netYieldBadge: '3 FFAs + 1 Glycerol' },
  ],
  metabolites: [
    { id: 'lp-tag', name: 'Protected TAG Lipid Droplet', shortLabel: 'TAG Droplet', formula: 'Perilipin-Coated TAG', stageId: 'lp-s1', compartmentId: 'lipid-droplet', role: 'substrate', bioFunction: 'Quiescent fat store.', reactionRoleSummary: 'Uncapped by PKA phosphorylation.', position: [-3.2, 0.4, 0], shapeHint: 'lipid-vesicle', color: '#B58261' },
    { id: 'lp-dag', name: 'Diacylglycerol & Monoacylglycerol', shortLabel: 'DAG / MAG', formula: 'Partially Cleaved Glycerides', stageId: 'lp-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Sequential lipolytic intermediates.', reactionRoleSummary: 'Cleaved rapidly by HSL/MGL.', position: [0.0, 0.35, 0], shapeHint: 'fatty-acid', color: '#78977D' },
    { id: 'lp-ffa', name: '3 Free Fatty Acids (Albumin) + Glycerol', shortLabel: '3 FFAs + Glycerol', formula: 'Exported Substrates', stageId: 'lp-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'FFAs power muscle/liver β-oxidation; Glycerol feeds hepatic gluconeogenesis.', reactionRoleSummary: 'Transported non-covalently on plasma Albumin.', position: [3.4, 0.35, 0], shapeHint: 'fatty-acid', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-lp-atgl', name: 'PKA Switch + Adipose Triglyceride Lipase (ATGL·CGI-58)', shortLabel: 'PKA / ATGL', ecOrFamily: 'EC 3.1.1.3', stageId: 'lp-s1', compartmentId: 'lipid-droplet', functionDesc: 'CGI-58-activated lipase executing the rate-limiting first TAG → DAG hydrolysis.', position: [-1.5, -0.05, 0], color: '#B97C72' },
    { id: 'enz-lp-hsl', name: 'Hormone-Sensitive Lipase (HSL) & MGL', shortLabel: 'HSL / MGL', ecOrFamily: 'EC 3.1.1.79 / 3.1.1.23', stageId: 'lp-s2', compartmentId: 'cytoplasm', functionDesc: 'Phosphorylated HSL clears DAG + 2nd FFA; MGL releases final 3rd FFA + Glycerol.', position: [1.8, -0.05, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'lp-step-1', stageId: 'lp-s1', title: 'cAMP/PKA Uncapping & ATGL First Ester Cut', equationText: 'Perilipin-CGI58 + PKA-ATP → Phospho-Perilipin → ATGL·CGI-58 (TAG + H₂O → DAG + FFA)', reactantIds: ['lp-tag'], productIds: ['lp-dag'], enzymeId: 'enz-lp-atgl', cofactorsIn: ['cAMP → PKA', 'CGI-58 Coactivator', 'H₂O'], deltaGNote: 'Tightly repressed by Insulin–PDE3B signaling in fed state', l1: 'Stress or fasting hormones send cAMP messengers inside fat cells to unlock stored fat droplets and release the first fatty acid.', l2: 'PKA phosphorylation detaches CGI-58 from Perilipin so ATGL can dock onto the lipid surface.', l3: 'Note free fatty acids must bind hydrophobic pockets on serum Albumin because free amphipathic soaps would lyse red blood cells!', l4: 'ATGL mutations cause Neutral Lipid Storage Disease with Myopathy.' },
    { id: 'lp-step-2', stageId: 'lp-s2', title: 'HSL & Monoacylglycerol Lipase Release to Circulation', equationText: 'DAG + 2 H₂O → 2 FFA + Glycerol (via HSL & MGL)', reactantIds: ['lp-dag'], productIds: ['lp-ffa'], enzymeId: 'enz-lp-hsl', cofactorsIn: ['2 H₂O', 'Serum Albumin'], deltaGNote: 'Glycerol exits via Aquaporin-7 strictly toward Liver/Kidney Glycerol Kinase', l1: 'Two more lipases finish clipping the remaining fatty acids off Glycerol, exporting fuel into blood.', l2: 'Phosphorylated HSL clears DAG swiftly so DAG does not accumulate; constitutive MGL finishes MAG.', l3: 'Liver converts Glycerol → Glycerol-3-P → DHAP for Gluconeogenesis (~5% of fasting glucose; higher in starvation).', l4: 'Insulin withdrawal triggers exponential lipolytic flooding seen in DKA.' },
  ],
});

// 26. KETOGENESIS
export const KETOGENESIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 26,
  id: 'ketogenesis-3d',
  name: 'Ketogenesis (Hepatic Matrix Water-Soluble Ketone Bodies)',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'metabolic-chain',
  overallEquation: '2 Acetyl-CoA + H₂O → Acetoacetate + 2 CoA-SH + H⁺  (+ NADH → D-β-Hydroxybutyrate + NAD⁺)',
  inputsSummary: ['Excess Hepatic Matrix Acetyl-CoA (from Rapid β-Oxidation)', 'NADH (for β-Hydroxybutyrate Conversion)'],
  outputsSummary: ['Acetoacetate (Ketone Acid)', 'D-β-Hydroxybutyrate (Primary Circulating Energy Fuel)', 'Spontaneous Acetone Trace (CO₂ lost)', 'Freed CoA-SH (Keeps β-Oxidation Running!)'],
  biologicalImportance: 'Transforms lipid-derived Acetyl-CoA in liver mitochondria into water-soluble blood fuels capable of crossing the blood-brain barrier during starvation (sparing muscle protein from total catabolism!).',
  regulationSummary: ['Driven by high hepatic FFA influx + depleted OAA (pulled into fasting gluconeogenesis!), leaving surplus Acetyl-CoA.'],
  clinicalRelevance: ['Diabetic Ketoacidosis (DKA): unopposed glucagon & absent insulin drive overwhelming ketoacid production lowering arterial pH (<7.3) with fruity acetone breath.'],
  commonMisconceptions: [{ myth: 'The liver makes ketone bodies to burn them inside hepatocytes itself.', reality: 'The liver CANNOT burn ketone bodies because hepatocytes intentionally lack the ketolysis enzyme Succinyl-CoA:Acetoacetate CoA Transferase (SCOT / Thiophorase)!' }],
  quizQuestions: [
    { id: 'kg-q1', question: 'What is the committed rate-limiting mitochondrial enzyme forming HMG-CoA during hepatic Ketogenesis?', options: ['HMG-CoA Reductase (ER)', 'Mitochondrial HMG-CoA Synthase (HMGCS2)', 'Succinate Dehydrogenase'], correctIndex: 1, explanation: 'HMGCS2 sits inside hepatocyte mitochondria making HMG-CoA for ketone bodies (whereas cytosolic/ER HMG-CoA Reductase makes cholesterol!).' },
  ],
  visualReference: {
    environmentTitle: 'Hepatocyte Mitochondrial Matrix HMG-CoA Ketone Reactor',
    spatialLayout: 'Excess Acetyl-CoA inside hepatic matrix condenses via Thiolase → Acetoacetyl-CoA → HMGCS2 (HMG-CoA) → HMG-CoA Lyase → Acetoacetate / β-Hydroxybutyrate export.',
    directionalFlow: '2 Acetyl-CoA → Acetoacetyl-CoA → HMG-CoA → Acetoacetate (+Acetyl-CoA released) → β-Hydroxybutyrate Export.',
    keyVisualCues: ['Water-soluble 4C ketoacids leaving matrix', 'Freed CoA-SH sustaining β-oxidation', 'NADH/NAD⁺ tuning β-HB : Acetoacetate ratio'],
  },
  simplificationScope: 'Depicts hepatic mitochondrial ketone synthesis and NADH-linked redox interconversion.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.hall],
  compartments: [COMP_MATRIX],
  stages: [
    { id: 'kg-s1', order: 1, name: '1. Thiolase & HMGCS2 Condensation → HMG-CoA', compartmentName: 'Matrix', summary: 'Three Acetyl-CoA equivalents combine into 6-carbon HMG-CoA freeing 2 CoA-SH.', cameraPos: [-2.0, 2.5, 4.8], cameraTarget: [-1.5, -0.3, 0], netYieldBadge: '2 CoA-SH Freed' },
    { id: 'kg-s2', order: 2, name: '2. HMG-CoA Lyase Cleavage & β-Hydroxybutyrate Export', compartmentName: 'Matrix → Blood', summary: 'Frees Acetoacetate (+1 Acetyl-CoA) and reduces much to D-β-Hydroxybutyrate.', cameraPos: [2.0, 2.5, 4.8], cameraTarget: [1.5, -0.3, 0], netYieldBadge: 'Water-Soluble Brain Fuel' },
  ],
  metabolites: [
    { id: 'kg-ac', name: 'Surplus Hepatic Acetyl-CoA', shortLabel: '2× Acetyl-CoA', formula: '2C Units', carbonCount: 2, stageId: 'kg-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Fasting β-oxidation surplus when OAA goes to gluconeogenesis.', reactionRoleSummary: 'Condensed to Acetoacetyl-CoA.', position: [-3.2, -0.45, 0], shapeHint: 'carrier', color: '#B58261' },
    { id: 'kg-hmg', name: 'β-Hydroxy-β-Methylglutaryl-CoA (HMG-CoA)', shortLabel: 'HMG-CoA (6C)', formula: 'C₂₇H₄₄N₇O₂₀P₃S', carbonCount: 6, stageId: 'kg-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Committed ketogenic 6-carbon intermediate.', reactionRoleSummary: 'Cleaved by HMG-CoA Lyase.', position: [-0.2, -0.45, 0], shapeHint: 'carrier', color: '#82799B' },
    { id: 'kg-bhb', name: 'Acetoacetate & D-β-Hydroxybutyrate', shortLabel: 'AcAc / β-HB (4C)', formula: 'C₄H₅O₃⁻ / C₄H₇O₃⁻', carbonCount: 4, stageId: 'kg-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Exported via MCT transporters to supply heart, muscle & adapting fasting brain (~60% calories in starvation).', reactionRoleSummary: 'Liver CANNOT oxidize them (lacks SCOT).', position: [3.2, -0.45, 0], shapeHint: 'triose', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-kg-syn', name: 'Mitochondrial Thiolase (ACAT1) & HMG-CoA Synthase 2', shortLabel: 'ACAT1 / HMGCS2', ecOrFamily: 'EC 2.3.1.9 / 2.3.3.10', stageId: 'kg-s1', compartmentId: 'matrix', functionDesc: 'Condenses 2 Acetyl-CoA → Acetoacetyl-CoA, then adds 3rd Acetyl-CoA → HMG-CoA (paced by Glucagon).', position: [-1.7, -0.6, 0], color: '#B58261' },
    { id: 'enz-kg-ly', name: 'HMG-CoA Lyase & D-β-Hydroxybutyrate Dehydrogenase', shortLabel: 'HMGCL / BDH1', ecOrFamily: 'EC 4.1.3.4 / 1.1.1.30', stageId: 'kg-s2', compartmentId: 'matrix', functionDesc: 'Splits HMG-CoA → Acetoacetate + Acetyl-CoA, then tunes AcAc ↔ D-β-HB via mitochondrial NADH.', position: [1.6, -0.6, 0], color: '#78977D' },
  ],
  steps: [
    { id: 'kg-step-1', stageId: 'kg-s1', title: 'Acetyl-CoA Condensation via HMG-CoA Synthase-2', equationText: '3 Acetyl-CoA + H₂O → HMG-CoA + 2 CoA-SH', reactantIds: ['kg-ac'], productIds: ['kg-hmg'], enzymeId: 'enz-kg-syn', cofactorsIn: ['Glucagon Transcriptional Induction'], cofactorsOut: ['2 CoA-SH'], deltaGNote: 'Recycling CoA-SH is essential so hepatic β-oxidation doesn’t stall for lack of free CoA!', l1: 'When fasted liver makes Acetyl-CoA faster than Krebs can burn it, enzymes package 3 units into HMG-CoA.', l2: 'Notice the compartmental split: Matrix HMGCS2 feeds Ketogenesis while ER HMG-CoA Reductase feeds Cholesterol.', l3: 'Suc-CoA inhibits HMGCS2 slightly until fasting glucagon activates desuccinylation via SIRT5.', l4: 'Without ketogenesis freeing CoA-SH, hepatic fat burning to fund gluconeogenesis would grind to a halt.' },
    { id: 'kg-step-2', stageId: 'kg-s2', title: 'HMG-CoA Lyase Cleavage & D-β-Hydroxybutyrate Export', equationText: 'HMG-CoA → Acetoacetate + Acetyl-CoA  |  Acetoacetate + NADH + H⁺ ⇌ D-β-HB + NAD⁺', reactantIds: ['kg-hmg'], productIds: ['kg-bhb'], enzymeId: 'enz-kg-ly', cofactorsIn: ['Matrix NADH'], cofactorsOut: ['Exported Ketones + NAD⁺'], deltaGNote: 'Non-enzymatic AcAc decarboxylation yields volatile Acetone in severe DKA', l1: 'The liver releases Acetoacetate and β-Hydroxybutyrate into blood so the brain and muscles stay energized without eating muscle protein.', l2: 'High matrix NADH during rapid β-oxidation pushes equilibrium toward stable D-β-Hydroxybutyrate (cannot spontaneously decarboxylate to acetone).', l3: 'Both Acetoacetate (pKa 3.6) and β-HB (pKa 4.7) are strong organic acids explaining metabolic acidosis in uncontrolled Type 1 Diabetes.', l4: 'Clinical strip warning: nitroprusside urine strips detect Acetoacetate/Acetone but MISS high D-β-HB!' },
  ],
});

// 27. KETOLYSIS
export const KETOLYSIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 27,
  id: 'ketolysis-3d',
  name: 'Ketolysis (Extrahepatic Ketone Oxidation)',
  category: 'Lipid Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'metabolic-chain',
  overallEquation: 'D-β-Hydroxybutyrate + NAD⁺ + Succinyl-CoA + CoA-SH → 2 Acetyl-CoA + NADH + Succinate',
  inputsSummary: ['Blood D-β-Hydroxybutyrate / Acetoacetate', 'Mitochondrial Succinyl-CoA (CoA Donor — saves 1 GTP!)', 'NAD⁺ + CoA-SH'],
  outputsSummary: ['2 Acetyl-CoA (→ Krebs Cycle → ~20–21.5 Net ATP total!)', '1 NADH (~2.5 ATP equiv)', '1 Succinate'],
  atpYieldSummary: 'Net ~21.5 ATP per β-Hydroxybutyrate (or ~19 ATP per Acetoacetate after 1 GTP equiv cost)',
  biologicalImportance: 'Enables brain neurons, cardiac muscle, and renal cortex to oxidize liver-derived ketone bodies cleanly inside their mitochondria during prolonged fasting.',
  regulationSummary: ['Governed primarily by arterial ketone supply and extrahepatic SCOT (OXCT1) tissue expression (absent exclusively in hepatocytes & RBCs).'],
  clinicalRelevance: ['SCOT (OXCT1) deficiency causes severe infantile ketoacidotic episodes because peripheral tissues cannot clear blood ketone bodies!'],
  commonMisconceptions: [{ myth: 'Ketolysis simply reverses HMG-CoA Synthase / Lyase to return Acetyl-CoA.', reality: 'Instead of HMG-CoA, extrahepatic tissues activate Acetoacetate directly using Succinyl-CoA via SCOT (bypassing free ATP hydrolysis, at a net cost of 1 matrix GTP equiv!).' }],
  quizQuestions: [
    { id: 'kl-q1', question: 'Which key ketolysis enzyme donates CoA from Succinyl-CoA to Acetoacetate, and why is it absent in liver?', options: ['HMGCS2 — prevents futile cycle in pancreas', 'SCOT (Succinyl-CoA:Acetoacetate CoA Transferase) — absent in hepatocytes so liver exports all ketones rather than re-consuming them!', 'LDH — absent in kidney'], correctIndex: 1, explanation: 'Keeping SCOT (OXCT1) out of mature hepatocytes guarantees one-way directional ketone delivery to brain and heart.' },
  ],
  visualReference: {
    environmentTitle: 'Extrahepatic (Brain/Heart) Matrix Ketolysis Track',
    spatialLayout: 'D-β-Hydroxybutyrate enters target neuron/myocyte mitochondrion via MCT1, oxidizes (+NADH) to Acetoacetate, picks up CoA from Krebs Succinyl-CoA (SCOT), and splits cleanly via Thiolase into 2 Acetyl-CoA entering Krebs Cycle.',
    directionalFlow: 'β-HB → BDH1 (+NADH → AcAc) → SCOT (+Succinyl-CoA → AcAc-CoA + Succinate) → Thiolase → 2 Acetyl-CoA → Krebs.',
    keyVisualCues: ['BDH1 NADH bonus generation', 'SCOT Succinyl-CoA → Succinate CoA swap', '2 Acetyl-CoA feeding Krebs'],
  },
  simplificationScope: 'Follows extrahepatic matrix conversion directly into the Krebs TCA ring.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MATRIX],
  stages: [
    { id: 'kl-s1', order: 1, name: '1. β-HB Reoxidation & SCOT CoA Activation', compartmentName: 'Target Matrix', summary: 'BDH1 reverses β-HB → Acetoacetate (+1 NADH); SCOT swaps CoA from Succinyl-CoA.', cameraPos: [-1.8, 2.5, 4.8], cameraTarget: [-1.5, -0.3, 0], netYieldBadge: '+1 NADH · Acetoacetyl-CoA' },
    { id: 'kl-s2', order: 2, name: '2. Thiolase Cleavage → 2 Acetyl-CoA Entering Krebs', compartmentName: 'Target Matrix', summary: 'Thiolase splits Acetoacetyl-CoA → 2 Acetyl-CoA feeding Krebs Cycle & OxPhos.', cameraPos: [1.8, 2.5, 4.8], cameraTarget: [1.6, -0.3, 0], netYieldBadge: '2 Acetyl-CoA (~20 ATP via TCA)' },
  ],
  metabolites: [
    { id: 'kl-bhb', name: 'Imported D-β-Hydroxybutyrate', shortLabel: 'D-β-HB (4C)', formula: 'C₄H₇O₃⁻', carbonCount: 4, stageId: 'kl-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Water-soluble circulating fuel.', reactionRoleSummary: 'Oxidized to Acetoacetate.', position: [-3.2, -0.45, 0], shapeHint: 'triose', color: '#9BB59F' },
    { id: 'kl-accoa2', name: 'Acetoacetyl-CoA', shortLabel: 'Acetoacetyl-CoA', formula: 'C₂₅H₄₀N₇O₁₈P₃S', carbonCount: 4, stageId: 'kl-s1', compartmentId: 'matrix', role: 'intermediate', bioFunction: 'Activated 4-carbon β-ketoacyl thioester.', reactionRoleSummary: 'Cleaved symmetrically by Thiolase.', position: [0.0, -0.45, 0], shapeHint: 'carrier', color: '#82799B' },
    { id: 'kl-2ac', name: '2× Acetyl-CoA (Feeding Krebs)', shortLabel: '2× Acetyl-CoA', formula: '2× C₂₃H₃₈N₇O₁₇P₃S', carbonCount: 2, stageId: 'kl-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Directly feeds Citrate Synthase in brain, heart & muscle.', reactionRoleSummary: 'Yields 6 NADH + 2 FADH₂ + 2 GTP.', position: [3.2, -0.45, 0], shapeHint: 'carrier', color: '#B58261' },
  ],
  enzymes: [
    { id: 'enz-kl-scot', name: 'BDH1 & SCOT (Succinyl-CoA:3-Ketoacid CoA Transferase)', shortLabel: 'BDH1 / SCOT', ecOrFamily: 'EC 1.1.1.30 / 2.8.3.5', stageId: 'kl-s1', compartmentId: 'matrix', functionDesc: 'Regenerates Acetoacetate (+NADH) and transfers CoA from Krebs Succinyl-CoA.', position: [-1.6, -0.6, 0], color: '#78977D' },
    { id: 'enz-kl-thiol', name: 'Mitochondrial Acetoacetyl-CoA Thiolase', shortLabel: 'Thiolase', ecOrFamily: 'EC 2.3.1.9', stageId: 'kl-s2', compartmentId: 'matrix', functionDesc: 'Uses CoA-SH to split Acetoacetyl-CoA into two Acetyl-CoA molecules.', position: [1.6, -0.6, 0], color: '#B58261' },
  ],
  steps: [
    { id: 'kl-step-1', stageId: 'kl-s1', title: 'BDH1 Reoxidation & SCOT CoA Transfer (-1 GTP Equiv)', equationText: 'β-HB + NAD⁺ ⇌ AcAc + NADH  |  AcAc + Succinyl-CoA ⇌ Acetoacetyl-CoA + Succinate', reactantIds: ['kl-bhb'], productIds: ['kl-accoa2'], enzymeId: 'enz-kl-scot', cofactorsIn: ['NAD⁺', 'Succinyl-CoA'], cofactorsOut: ['NADH', 'Succinate'], deltaGNote: 'Skips 1 substrate-level GTP at Succinyl-CoA Synthetase = 1 GTP opportunity cost', l1: 'Brain and heart mitochondria convert ketone fuels back into Acetoacetate (+1 NADH) and attach a CoA handle.', l2: 'Bypassing Succinyl-CoA Synthetase sacrifices 1 GTP, but yields a massive net ~21.5 ATP per β-hydroxybutyrate!', l3: 'Heart prefers ketones & fatty acids continuously; brain adapts over 3–7 days of fasting.', l4: 'RBCs lack mitochondria altogether so erythrocytes strictly always require glucose.' },
    { id: 'kl-step-2', stageId: 'kl-s2', title: 'Thiolase Cleavage → Krebs Oxidation', equationText: 'Acetoacetyl-CoA + CoA-SH → 2 Acetyl-CoA → Krebs Cycle (12 CO₂/6 NADH/2 FADH₂/etc)', reactantIds: ['kl-accoa2'], productIds: ['kl-2ac'], enzymeId: 'enz-kl-thiol', cofactorsIn: ['CoA-SH'], deltaGNote: 'Releases two Acetyl-CoAs ready for Citrate Synthase', l1: 'Thiolase cuts the 4-carbon chain cleanly into two 2-carbon Acetyl-CoAs that power the Krebs Cycle.', l2: 'Total accounting per β-HB: 1 NADH (BDH1) + 6 NADH + 2 FADH₂ + 2 GTP (2 turns TCA) - 1 GTP (SCOT) ≈ 21.5 ATP.', l3: 'Ketolysis spares vital skeletal muscle proteins that would otherwise be degraded for gluconeogenesis during starvation.', l4: 'Clinical DKA therapy (Insulin + Saline + K⁺) suppresses lipolysis and clears ketoacid accumulation.' },
  ],
});

export const LIPID_METABOLISM_PATHWAYS: PathwayDefinition[] = [
  BETA_OXIDATION_PATHWAY,
  FATTY_ACID_SYNTHESIS_PATHWAY,
  LIPOGENESIS_PATHWAY,
  LIPOLYSIS_PATHWAY,
  KETOGENESIS_PATHWAY,
  KETOLYSIS_PATHWAY,
];
