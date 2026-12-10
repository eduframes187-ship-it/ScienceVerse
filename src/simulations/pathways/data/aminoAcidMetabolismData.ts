import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_MAT = { id: 'matrix' as const, name: 'Hepatocyte Mitochondrial Matrix', role: 'Hosts ammonia fixation (CPS-I), Glutamate Dehydrogenase, and Ornithine Transcarbamylase.', color: '#7A543E' };
const COMP_CYT = { id: 'cytoplasm' as const, name: 'Hepatocyte Cytosol', role: 'Hosts argininosuccinate synthetase/lyase, arginase, and cytosolic aminotransferases.', color: '#303C36' };
const COMP_BRIDGE = { id: 'outer-membrane' as const, name: 'ORNT1 Ornithine/Citrulline Antiporter', role: 'Bridges mitochondrial matrix and cytosolic urea halves.', color: '#B58261' };

// 28. UREA CYCLE
export const UREA_CYCLE_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 28,
  id: 'urea-cycle-3d',
  name: 'Urea Cycle (Krebs–Henseleit Nitrogen Disposal)',
  category: 'Amino Acid Metabolism',
  organelleEnvironment: 'hepatocyte-urea-bridge',
  animationMode: 'urea-bridge',
  overallEquation: 'NH₄⁺ + HCO₃⁻ + Aspartate + 3 ATP + 2 H₂O → Urea (CH₄N₂O) + Fumarate + 2 ADP + AMP + 4 Pᵢ + 5 H⁺',
  inputsSummary: ['1 Free NH₄⁺ + 1 HCO₃⁻ (via Matrix CPS-I)', '1 Aspartate α-NH₂ (2nd Nitrogen via Cytosolic ASS)', '3 ATP (Costs 4 High-Energy ~P Bonds!)'],
  outputsSummary: ['1 Non-Toxic Water-Soluble Urea (Renal Excretion)', '1 Fumarate (Mitochondrial Krebs Bicycle!)', '2 ADP + AMP + PPᵢ'],
  atpYieldSummary: 'Costs 3 ATP (4 ~P bonds total) — partially offset by Malate → OAA NADH (~2.5 ATP) regenerating Aspartate!',
  biologicalImportance: 'Exclusively converts neurotoxic free ammonia (NH₄⁺) generated from protein turnover into neutral water-soluble Urea in mammalian liver.',
  regulationSummary: ['Carbamoyl Phosphate Synthetase-I (CPS-I) requires allosteric N-Acetylglutamate (NAG), which rises immediately whenever Arginine & Glutamate spike after high-protein meals!'],
  clinicalRelevance: ['Ornithine Transcarbamylase (OTC) X-linked deficiency causes life-threatening neonatal hyperammonemia, brain astrocyte swelling, and elevated urinary orotic acid.'],
  commonMisconceptions: [{ myth: 'Both nitrogens in a Urea molecule enter together from free ammonia NH₄⁺.', reality: 'ONLY ONE nitrogen comes directly from NH₄⁺ (at mitochondrial CPS-I); the SECOND nitrogen arrives in the cytosol on Aspartate via Argininosuccinate Synthetase!' }],
  quizQuestions: [
    { id: 'uc-q1', question: 'What obligatory allosteric activator switches ON mitochondrial CPS-I after a protein-rich meal?', options: ['Malonyl-CoA', 'N-Acetylglutamate (NAG)', 'Fructose-2,6-bisphosphate'], correctIndex: 1, explanation: 'Arginine activates NAG Synthase; rising NAG flips CPS-I on so excess amino-acid ammonia converts safely into urea.' },
    { id: 'uc-q2', question: 'How does the Krebs Tricarboxylic Acid Cycle "bicycle" link directly into the cytosolic Urea Cycle?', options: ['Citrate converts to Carbamoyl-P', 'Fumarate released by ASL hydrates to Malate → OAA → Transaminated back to Aspartate', 'CO₂ forms Arginine directly'], correctIndex: 1, explanation: 'Aspartate-Argininosuccinate shunt of Krebs (Fumarate→Malate→OAA→Aspartate) yields 1 NADH (~2.5 ATP) mitigating urea cost.' },
  ],
  visualReference: {
    environmentTitle: 'Hepatocyte Dual-Compartment Mitochondrion ↔ Cytosol Bridge',
    spatialLayout: 'Left Mitochondrion produces Carbamoyl-P & Citrulline, crossing central ORNT1 transporter to right Cytosol ring finishing Urea + Fumarate + recycled Ornithine.',
    directionalFlow: 'Matrix (NH₄⁺ + HCO₃⁻ → Carbamoyl-P + Ornithine → Citrulline) → ORNT1 → Cytosol (ASS + Asp → Argininosuccinate → ASL [-Fumarate] → Arginine → Arginase → Urea + Ornithine).',
    keyVisualCues: ['2 mitochondrial steps + 3 cytosolic steps', 'ORNT1 Citrulline/Ornithine exchange cylinder', 'Fumarate Krebs Bicycle link'],
  },
  simplificationScope: 'Highlights exact nitrogen tracking across the 5 enzymatic steps and the ORNT1 membrane bridge.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MAT, COMP_BRIDGE, COMP_CYT],
  stages: [
    { id: 'uc-s1', order: 1, name: '1. Matrix Fixation (CPS-I + OTC → Citrulline Export)', compartmentName: 'Matrix → ORNT1', summary: 'CPS-I uses 2 ATP (+NAG) to build Carbamoyl-P; OTC transfers onto Ornithine → Citrulline exported to cytosol.', cameraPos: [-2.4, 3.0, 5.4], cameraTarget: [-2.2, 0.0, 0], netYieldBadge: '-2 ATP · 1st Nitrogen Loaded' },
    { id: 'uc-s2', order: 2, name: '2. Cytosolic 2nd Nitrogen, Fumarate & Urea Release', compartmentName: 'Hepatocyte Cytosol', summary: 'ASS appends Aspartate (-ATP→AMP+PPᵢ); ASL cuts Fumarate; Arginase hydrolyzes Urea restoring Ornithine.', cameraPos: [2.4, 3.0, 5.4], cameraTarget: [2.2, 0.0, 0], netYieldBadge: 'Urea Excreted · -2 ~P' },
  ],
  metabolites: [
    { id: 'ur-nh4', name: 'Ammonia (NH₄⁺) + Bicarbonate (HCO₃⁻)', shortLabel: 'NH₄⁺ + HCO₃⁻', formula: '1st Nitrogen', stageId: 'uc-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Derived via Glutamate DH / Glutaminase inside matrix.', reactionRoleSummary: 'Activated by CPS-I.', position: [-3.8, 0.25, -0.6], shapeHint: 'ion', color: '#B97C72' },
    { id: 'ur-cit', name: 'L-Citrulline (Shuttle Intermediate)', shortLabel: 'Citrulline', formula: 'C₆H₁₃N₃O₃', stageId: 'uc-s1', compartmentId: 'outer-membrane', role: 'intermediate', bioFunction: 'Exports first urea nitrogen out of mitochondria via ORNT1.', reactionRoleSummary: 'Accepts Aspartate in cytosol.', position: [0.0, 0.35, 0], shapeHint: 'triose', color: '#B58261' },
    { id: 'ur-args', name: 'Argininosuccinate → L-Arginine (+Fumarate Exit)', shortLabel: 'ArgSucc / Arginine', formula: '2nd N from Asp', stageId: 'uc-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Carries both future Urea nitrogens before Fumarate exits to TCA.', reactionRoleSummary: 'Hydrolyzed by Arginase.', position: [2.8, 0.35, -0.6], shapeHint: 'carrier', color: '#82799B' },
    { id: 'ur-urea', name: 'Urea (Exported) + Recycled L-Ornithine', shortLabel: 'Urea (CH₄N₂O)', formula: 'CO(NH₂)₂', stageId: 'uc-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Neutral soluble carrier carrying 2 N excreted by kidneys (~20–30 g/day).', reactionRoleSummary: 'Ornithine returns via ORNT1 to matrix.', position: [3.2, 0.35, 0.9], shapeHint: 'ring', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-ur-cps', name: 'CPS-I (NAG-Dependent) & Ornithine Transcarbamylase (OTC)', shortLabel: 'CPS-I / OTC', ecOrFamily: 'EC 6.3.4.16 / 2.1.3.3', stageId: 'uc-s1', compartmentId: 'matrix', functionDesc: 'Rate-limiting mitochondrial NH₄⁺ capture (-2 ATP) and Citrulline assembly.', position: [-2.4, -0.1, 0], color: '#B58261' },
    { id: 'enz-ur-cyt', name: 'ASS, ASL & Hepatocyte Arginase-1', shortLabel: 'ASS / ASL / Arginase', ecOrFamily: 'Cytosolic Triad', stageId: 'uc-s2', compartmentId: 'cytoplasm', functionDesc: 'Appends Aspartate (-ATP→AMP+PPᵢ), releases Fumarate, and splits Urea from Ornithine.', position: [2.4, -0.1, 0], color: '#78977D' },
  ],
  steps: [
    { id: 'ur-step-1', stageId: 'uc-s1', title: 'Matrix CPS-I Activation & OTC Citrulline Export', equationText: 'NH₄⁺ + HCO₃⁻ + 2 ATP → Carbamoyl-P + 2 ADP + Pᵢ  |  Carbamoyl-P + Ornithine → Citrulline', reactantIds: ['ur-nh4'], productIds: ['ur-cit'], enzymeId: 'enz-ur-cps', cofactorsIn: ['2 ATP', 'NAG (Activator)'], deltaGNote: 'CPS-I is strictly mitochondrial & irreversible pacemaker of urea flux', l1: 'Inside liver mitochondria, ammonia combines with bicarbonate (-2 ATP) and hops onto Ornithine to leave as Citrulline.', l2: 'If OTC fails genetically, unused Carbamoyl-P leaks to cytosol and floods pyrimidine synthesis, spiking urinary orotic acid.', l3: 'ORNT1 cleanly exchanges matrix Citrulline outward 1:1 for cytosolic Ornithine inward.', l4: 'N-Acetylglutamate (NAG) ensures liver clears ammonia only when dietary amino acids are abundant.' },
    { id: 'ur-step-2', stageId: 'uc-s2', title: 'Cytosolic Aspartate Condensation, Fumarate Shunt & Urea Release', equationText: 'Citrulline + Asp + ATP → Argininosuccinate + AMP + PPᵢ → Fumarate + Arginine → Urea + Ornithine', reactantIds: ['ur-cit', 'ur-args'], productIds: ['ur-urea'], enzymeId: 'enz-ur-cyt', cofactorsIn: ['L-Aspartate', 'ATP (→ AMP+PPᵢ)'], cofactorsOut: ['Fumarate', 'Urea'], deltaGNote: '3rd ATP hydrolyzed to AMP+PPᵢ counts as 2 ~P bonds (total = 4 ~P per Urea)', l1: 'Aspartate delivers the second nitrogen atom before Arginase releases harmless Urea to travel to the kidneys.', l2: 'Fumarate returns toward mitochondria (Malate → OAA → Aspartate) linking nitrogen disposal directly into TCA bioenergetics.', l3: 'Non-hepatic tissues also express Argininosuccinate enzymes to synthesize Arginine for Nitric Oxide (NO•) production, but ONLY Liver expresses full Urea-excreting Arginase-1 cleanly coupled to CPS-I.', l4: 'Hyperammonemia depletes α-KG in brain astrocytes (pushing Glu → Gln osmotic swelling) and disrupts GABA/glutamate neurotransmission.' },
  ],
});

// 29. TRANSAMINATION
export const TRANSAMINATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 29,
  id: 'transamination-3d',
  name: 'Transamination (PLP Aminotransferase Nitrogen Funnelling)',
  category: 'Amino Acid Metabolism',
  organelleEnvironment: 'cytosol-glycolysis',
  animationMode: 'metabolic-chain',
  overallEquation: 'L-Amino Acid + α-Ketoglutarate ⇌ α-Keto Acid + L-Glutamate (via PLP / PMP Ping-Pong)',
  inputsSummary: ['20 Amino Acid α-Amino Groups', 'α-Ketoglutarate (Universal Nitrogen Collector)', 'Pyridoxal Phosphate (PLP — Vitamin B₆!)'],
  outputsSummary: ['L-Glutamate (Collected Ammonia Carrier)', 'Corresponding α-Keto Acid Carbon Skeleton (Pyruvate / OAA / etc.)'],
  biologicalImportance: 'Reversibly strips α-amino nitrogen without releasing toxic free ammonia into blood, funnelling amino groups cleanly onto Glutamate (and synthesizes non-essential amino acids!).',
  regulationSummary: ['Freely reversible (ΔG°′ ≈ 0); direction dictated instantaneously by substrate/product concentration ratios!'],
  clinicalRelevance: [
    'Elevated serum ALT (Alanine Transaminase) & AST (Aspartate Transaminase) are sensitive clinical biomarkers of hepatocellular membrane injury!',
    'Isoniazid anti-TB therapy depletes Vitamin B₆ (PLP), risking peripheral neuropathy and sideroblastic anemia unless supplemented.',
  ],
  commonMisconceptions: [{ myth: 'Transaminases destroy amino groups by liberating free toxic NH₄⁺ into blood.', reality: 'Transaminases NEVER liberate free ammonia — they temporarily park -NH₃⁺ on Pyridoxamine Phosphate (PMP) and pass it straight onto α-Ketoglutarate to form Glutamate!' }],
  quizQuestions: [
    { id: 'ta-q1', question: 'Which vitamin-derived coenzyme oscillates between Pyridoxal Phosphate (PLP) and Pyridoxamine Phosphate (PMP) during every Ping-Pong transamination?', options: ['Thiamine (Vitamin B₁)', 'Pyridoxal Phosphate (Vitamin B₆)', 'Cobalamin (Vitamin B₁₂)'], correctIndex: 1, explanation: 'All aminotransferases use Vitamin B₆ PLP covalently tethered as an internal aldimine Schiff base on an active-site lysine.' },
  ],
  visualReference: {
    environmentTitle: 'Cytosolic Aminotransferase Ping-Pong Schiff Base Bench',
    spatialLayout: 'Left amino acid donates NH₂ onto central Enzyme-PLP (converting it to PMP + α-Keto acid leaving), followed by α-KG entering to collect NH₂ → Glutamate + restored PLP.',
    directionalFlow: 'Ping (Amino Acid + E-PLP → Keto Acid + E-PMP) → Pong (α-KG + E-PMP → Glutamate + E-PLP).',
    keyVisualCues: ['Schiff-base PLP ↔ PMP cofactor swap', 'Double-displacement Ping-Pong kinetics', 'ALT (Ala→Pyr) & AST (Asp→OAA) funnels'],
  },
  simplificationScope: 'Represents conserved ALT/AST Ping-Pong transamination around a covalent PLP Schiff base.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT],
  stages: [
    { id: 'ta-s1', order: 1, name: '1. Half-Reaction 1 ("Ping"): Amino Donor → PMP + α-Keto Acid', compartmentName: 'Cytosol / ALT', summary: 'Amino acid forms external aldimine with PLP, hydrolyzing off α-keto acid and leaving NH₂ on PMP.', cameraPos: [-2.0, 2.8, 5.2], cameraTarget: [-1.5, 0.2, 0], netYieldBadge: 'Carbon Skeleton Freed' },
    { id: 'ta-s2', order: 2, name: '2. Half-Reaction 2 ("Pong"): α-KG + PMP → Glutamate + PLP', compartmentName: 'Cytosol / AST', summary: 'α-Ketoglutarate accepts amino group from PMP creating L-Glutamate and restoring PLP.', cameraPos: [2.0, 2.8, 5.2], cameraTarget: [1.5, 0.2, 0], netYieldBadge: 'L-Glutamate Collected (ΔG ≈ 0)' },
  ],
  metabolites: [
    { id: 'ta-aa', name: 'Incoming L-Amino Acid (e.g. Alanine / Aspartate)', shortLabel: 'Amino Acid', formula: 'R-CH(NH₃⁺)COO⁻', stageId: 'ta-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Donates α-amino nitrogen without free NH₃ toxicity.', reactionRoleSummary: 'Stripped to α-keto acid carbon skeleton.', position: [-3.4, 0.4, 0], shapeHint: 'triose', color: '#B58261' },
    { id: 'ta-keto', name: 'α-Keto Acid Skeleton (e.g. Pyruvate / OAA)', shortLabel: 'α-Keto Acid', formula: 'R-CO-COO⁻', stageId: 'ta-s1', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Enters Glycolysis, Gluconeogenesis, or Krebs.', reactionRoleSummary: 'Released before 2nd substrate binds.', position: [-0.2, 0.85, -0.7], shapeHint: 'triose', color: '#718C9B' },
    { id: 'ta-glu', name: 'L-Glutamate (Collected Nitrogen Carrier)', shortLabel: 'L-Glutamate', formula: 'C₅H₉NO₄', carbonCount: 5, stageId: 'ta-s2', compartmentId: 'cytoplasm', role: 'product', bioFunction: 'Universal funnel transporting amino nitrogen to Matrix GDH.', reactionRoleSummary: 'Carries NH₃⁺ safely to disposal.', position: [3.4, 0.4, 0], shapeHint: 'triose', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-ta-alt', name: 'Aminotransferase (ALT / AST) + PLP Schiff-Base Ring', shortLabel: 'ALT / AST (PLP)', ecOrFamily: 'EC 2.6.1.2 / 2.6.1.1', stageId: 'ta-s1', compartmentId: 'cytoplasm', functionDesc: 'Ping-Pong enzyme oscillating covalently between PLP and PMP.', position: [-1.4, -0.05, 0], color: '#B58261' },
    { id: 'enz-ta-rec', name: 'PLP Aldimine Restoration Site (Pong Step)', shortLabel: 'E-PMP → E-PLP', ecOrFamily: 'Vitamin B₆ Enzyme', stageId: 'ta-s2', compartmentId: 'cytoplasm', functionDesc: 'Transfers PMP amino nitrogen onto α-Ketoglutarate releasing L-Glutamate.', position: [1.6, -0.05, 0], color: '#78977D' },
  ],
  steps: [
    { id: 'ta-step-1', stageId: 'ta-s1', title: 'Transimination & Ketimine Hydrolysis (Ping Step)', direction: 'reversible', equationText: 'L-Amino Acid + E-PLP ⇌ Aldimine ⇌ Ketimine → α-Keto Acid + E-PMP', reactantIds: ['ta-aa'], productIds: ['ta-keto'], enzymeId: 'enz-ta-alt', cofactorsIn: ['PLP (Vitamin B₆)'], deltaGNote: 'Delocalized pyridinium ring acts as an "electron sink" stabilizing Cα carbanion', l1: 'A Vitamin B₆ helper lifts the nitrogen group off an amino acid like a baton without ever spilling toxic ammonia.', l2: 'First amino acid releases Pyruvate (from Alanine) or Oxaloacetate (from Aspartate), leaving nitrogen parked on Enzyme-PMP.', l3: 'Only Lysine and Threonine cannot participate directly in reversible transamination!', l4: 'Zero ATP is spent during all aminotransferase nitrogen exchanges.' },
    { id: 'ta-step-2', stageId: 'ta-s2', title: 'α-Ketoglutarate Acceptance → Glutamate (Pong Step)', direction: 'reversible', equationText: 'α-Ketoglutarate + E-PMP ⇌ L-Glutamate + E-PLP', reactantIds: ['ta-keto'], productIds: ['ta-glu'], enzymeId: 'enz-ta-rec', cofactorsIn: ['α-Ketoglutarate'], cofactorsOut: ['Restored E-PLP'], deltaGNote: 'Funnel collects all dietary/protein nitrogen into one single hub: Glutamate', l1: 'α-Ketoglutarate picks up the parked nitrogen baton, becoming Glutamate while resetting the enzyme.', l2: 'In reverse, cells synthesize non-essential amino acids whenever α-keto skeletons (Pyruvate, OAA) and Glutamate are supplied.', l3: 'Notice Malate–Aspartate Shuttle also relies heavily on mitochondrial and cytosolic AST!', l4: 'Serum AST > ALT (>2:1) classically alerts clinicians to alcoholic hepatocyte injury.' },
  ],
});

// 30. OXIDATIVE DEAMINATION
export const OXIDATIVE_DEAMINATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 30,
  id: 'oxidative-deamination-3d',
  name: 'Oxidative Deamination (Glutamate Dehydrogenase)',
  category: 'Amino Acid Metabolism',
  organelleEnvironment: 'mitochondrion-cristae',
  animationMode: 'urea-bridge',
  overallEquation: 'L-Glutamate + NAD(P)⁺ + H₂O ⇌ α-Ketoglutarate + NH₄⁺ + NAD(P)H + H⁺',
  inputsSummary: ['L-Glutamate (Imported into Hepatic Mitochondrial Matrix)', 'NAD⁺ (Catabolic) or NADP⁺', 'H₂O'],
  outputsSummary: ['Free NH₄⁺ Delivered Directly to Mitochondrial CPS-I (Urea Cycle!)', 'Regenerated α-Ketoglutarate', '1 NADH (~2.5 ATP equiv)'],
  atpYieldSummary: 'Yields 1 Matrix NADH (~2.5 ATP) + α-KG ready for TCA oxidation',
  biologicalImportance:
    'The primary hepatic gateway freeing amino nitrogen as NH₄⁺ right inside the mitochondrial matrix next to Urea Cycle CPS-I, replenishing α-KG simultaneously.',
  regulationSummary: ['Inhibited by High Energy Charge (GTP, ATP, NADH); Activated by Low Energy Charge (ADP, GDP) and Leucine!'],
  clinicalRelevance: ['Gain-of-function GDH mutations removing GTP inhibition cause Hyperinsulinism-Hyperammonemia (HI/HA) syndrome!'],
  commonMisconceptions: [{ myth: 'Every amino acid has its own oxidative deaminase enzyme releasing NH₄⁺.', reality: 'Almost all amino acids funnel into GLUTAMATE first so Glutamate Dehydrogenase acts as the central deamination bottleneck keeping toxic NH₄⁺ contained inside matrix!' }],
  quizQuestions: [
    { id: 'od-q1', question: 'Which allosteric nucleotides accelerate vs brake Glutamate Dehydrogenase ammonia release?', options: ['ATP activates, ADP inhibits', 'ADP & GDP activate catabolic NH₄⁺ liberation; high GTP & ATP inhibit GDH', 'Glucagon inhibits GDH'], correctIndex: 1, explanation: 'When cellular ATP/GTP run low, ADP/GDP open GDH to burn glutamate carbon skeletons in Krebs Cycle and release NH₄⁺ to CPS-I.' },
  ],
  visualReference: {
    environmentTitle: 'Hepatocyte Mitochondrial Matrix GDH Adjacent to CPS-I',
    spatialLayout: 'Glutamate imported into Matrix docks onto hexameric Glutamate Dehydrogenase (regulated by GTP/ADP antenna), liberating free NH₄⁺ right to CPS-I and returning α-KG.',
    directionalFlow: 'Cytosol Glutamate → Matrix GDH (+NAD⁺ / ADP activation) → α-Ketoglutarate (Krebs) + NH₄⁺ (to Urea CPS-I) + NADH (ETC Complex I).',
    keyVisualCues: ['Unique dual NAD⁺ / NADP⁺ cofactor flexibility', 'Allosteric GTP vs ADP sensor', 'Zero-leakage NH₄⁺ handoff to CPS-I'],
  },
  simplificationScope: 'Illustrates matrix GDH catabolic deamination alongside its reversible reductive amination safeguard.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_MAT],
  stages: [
    { id: 'od-s1', order: 1, name: '1. Hydride Abstraction to α-Iminoglutarate (+NADH)', compartmentName: 'Matrix', summary: 'GDH strips hydride onto NAD⁺ (or NADP⁺) forming Schiff-base α-iminoglutarate intermediate.', cameraPos: [-1.8, 2.5, 4.6], cameraTarget: [-1.2, -0.3, 0], netYieldBadge: '+1 NADH (~2.5 ATP)' },
    { id: 'od-s2', order: 2, name: '2. Hydrolysis Liberation → NH₄⁺ (Urea) & α-KG (Krebs)', compartmentName: 'Matrix', summary: 'Water hydrolyzes imine releasing α-KG to TCA and free NH₄⁺ immediately to CPS-I.', cameraPos: [1.8, 2.5, 4.6], cameraTarget: [1.5, -0.3, 0], netYieldBadge: 'NH₄⁺ + α-KG Released' },
  ],
  metabolites: [
    { id: 'od-glu', name: 'L-Glutamate (Funnelled Substrate)', shortLabel: 'L-Glutamate', formula: 'C₅H₉NO₄', carbonCount: 5, stageId: 'od-s1', compartmentId: 'matrix', role: 'substrate', bioFunction: 'Concentrates amino-acid nitrogens safely into liver matrix.', reactionRoleSummary: 'Oxidized at Cα–NH₃⁺.', position: [-3.0, -0.45, 0], shapeHint: 'triose', color: '#78977D' },
    { id: 'od-akg', name: 'α-Ketoglutarate (Recycled Acceptor)', shortLabel: 'α-KG (5C)', formula: 'C₅H₄O₅²⁻', carbonCount: 5, stageId: 'od-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Re-enters Krebs Cycle OR exports back to collect more amino groups!', reactionRoleSummary: 'Carbon skeleton spared for energy.', position: [2.4, -0.45, -0.5], shapeHint: 'triose', color: '#B58261' },
    { id: 'od-nh4', name: 'Free Ammonium Ion (NH₄⁺ → CPS-I)', shortLabel: 'NH₄⁺ (to Urea)', formula: 'NH₄⁺', stageId: 'od-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Captured instantaneously inside liver matrix by CPS-I.', reactionRoleSummary: 'Enters Urea Cycle.', position: [2.8, -0.45, 0.7], shapeHint: 'ion', color: '#B97C72' },
  ],
  enzymes: [
    { id: 'enz-od-gdh', name: 'Glutamate Dehydrogenase (GLUD1 Hexameric Allosteric Complex)', shortLabel: 'GDH (NAD⁺/NADP⁺)', ecOrFamily: 'EC 1.4.1.3', stageId: 'od-s1', compartmentId: 'matrix', functionDesc: 'Deaminates glutamate with NAD⁺/NADP⁺ freeing α-KG and NH₄⁺ inside mitochondrial matrix.', position: [0.0, -0.55, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'od-step-1', stageId: 'od-s1', title: 'Hydride Oxidation to α-Iminoglutarate', direction: 'reversible', equationText: 'L-Glutamate + NAD(P)⁺ → α-Iminoglutarate + NAD(P)H + H⁺', reactantIds: ['od-glu'], productIds: ['od-glu'], enzymeId: 'enz-od-gdh', cofactorsIn: ['NAD⁺ (Catabolism)', 'ADP / Leucine (+)'], deltaGNote: 'One of the very few mammalian dehydrogenases able to use either NAD⁺ or NADP⁺ cleanly', l1: 'Inside liver mitochondria, GDH pulls high-energy electrons off Glutamate into NADH.', l2: 'High GTP/ATP signals energy abundance and folds the GDH antenna shut so amino acids are spared.', l3: 'ADP and Leucine signal fasting/protein excess, propping GDH open for rapid catabolism.', l4: 'No exogenous coenzymes besides NAD(P)⁺ are needed (no PLP!).' },
    { id: 'od-step-2', stageId: 'od-s2', title: 'Hydrolytic Cleavage into α-KG & Urea-Bound NH₄⁺', direction: 'reversible', equationText: 'α-Iminoglutarate + H₂O → α-Ketoglutarate + NH₄⁺', reactantIds: ['od-glu'], productIds: ['od-akg', 'od-nh4'], enzymeId: 'enz-od-gdh', cofactorsIn: ['H₂O'], cofactorsOut: ['NH₄⁺ → CPS-I', 'α-KG → Krebs'], deltaGNote: 'Direct proximity to CPS-I prevents free ammonia escape into systemic circulation', l1: 'Water splits off ammonia right next to the Urea Cycle while α-KG enters energy production.', l2: 'In the kidney tubule lumen, Glutaminase + GDH intentionally excrete NH₄⁺ directly in urine to buffer metabolic acidosis!', l3: 'Under rare hyperammonemia, reverse GDH drains cellular α-KG to make glutamate — explaining neurotoxicity.', l4: 'Together, Transamination + Oxidative Deamination form "Transdeamination".' },
  ],
});

// 31. AMINO ACID METABOLISM OVERVIEW
export const AMINO_ACID_OVERVIEW_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 31,
  id: 'amino-acid-overview-3d',
  name: 'Amino Acid Metabolism Overview (Inter-Organ N & Carbon Fates)',
  category: 'Amino Acid Metabolism',
  organelleEnvironment: 'hepatocyte-urea-bridge',
  animationMode: 'urea-bridge',
  overallEquation: '20 Amino Acids → Inter-Organ Alanine/Glutamine → Urea (N Disposal) + 7 Metabolic Carbon Entry Points',
  inputsSummary: ['20 Dietary & Protein-Turnover Amino Acids', 'Skeletal Muscle Cahill (Alanine) & Systemic Glutamine Shuttles'],
  outputsSummary: ['Urea Excretion (via Hepatic Matrix/Cytosol)', 'Glucogenic Fates (Pyruvate / OAA / Fumarate / Succinyl-CoA / α-KG)', 'Ketogenic Fates (Acetyl-CoA / Acetoacetyl-CoA)'],
  biologicalImportance: 'Coordinates non-toxic inter-organ nitrogen transport (no safe storage polymer exists for amino acids!) while recycling carbon skeletons into glucose, ketones, ATP, heme, and neurotransmitters.',
  regulationSummary: ['Muscle BCAA transamination exports Alanine (Cahill Glucose–Alanine Cycle) & Glutamine (Synthetase + ATP).', 'Renal Glutaminase excretes NH₄⁺ to neutralize metabolic acids while sparing hepatic bicarbonate.'],
  clinicalRelevance: ['Phenylketonuria (PKU): Phenylalanine Hydroxylase (BH₄) defect impairs Phe → Tyr conversion causing severe intellectual disability if dietary Phe isn’t restricted; Maple Syrup Urine Disease impairs BCKDH.'],
  commonMisconceptions: [{ myth: 'Free ammonia NH₄⁺ travels freely in arterial blood from muscle to liver.', reality: 'Free NH₄⁺ at micromolar spikes is neurotoxic — peripheral tissues package nitrogen safely as GLUTAMINE (with Glutamine Synthetase) and ALANINE (muscle Cahill Cycle)!' }],
  quizQuestions: [
    { id: 'ao-q1', question: 'Which TWO amino acids are PURELY ketogenic (yielding only Acetyl-CoA / Acetoacetyl-CoA and never net glucose)?', options: ['Alanine and Glutamine', 'Leucine and Lysine', 'Aspartate and Arginine'], correctIndex: 1, explanation: 'All 20 amino acid skeletons collapse into 7 intermediates; ONLY Leucine and Lysine yield purely Acetyl-CoA/Acetoacetate without net glucogenic carbons!' },
  ],
  visualReference: {
    environmentTitle: 'Inter-Organ Alanine/Glutamine Shuttle → 7-Entry Carbon & Nitrogen Hub',
    spatialLayout: 'Peripheral Glutamine & Alanine enter hepatocyte on left to offload nitrogen into Urea Cycle while splitting carbons across the 7 classical Glucogenic vs Ketogenic metabolic entry points on right.',
    directionalFlow: 'Peripheral Tissue (Ala/Gln) → Liver Nitrogen Offload (Glutaminase/ALT/GDH → Urea) + 7 Carbon Fates (Pyr / α-KG / Succinyl-CoA / Fum / OAA [Glucogenic] vs Acetyl-CoA / AcAc [Ketogenic]).',
    keyVisualCues: ['Purely Ketogenic Leucine & Lysine callout', 'Cahill Muscle–Liver Glucose–Alanine loop', 'Glutamine 2-nitrogen systemic carrier'],
  },
  simplificationScope: 'Consolidates 20 individual catabolic degradation routes into their 7 canonical converging intermediates + safe N transport.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_CYT, COMP_MAT],
  stages: [
    { id: 'ao-s1', order: 1, name: '1. Peripheral Glutamine & Cahill Alanine Nitrogen Shuttling', compartmentName: 'Blood → Liver', summary: 'Glutamine (2 N) & Alanine safely escort peripheral amino-group wastes to hepatocytes & kidney.', cameraPos: [-2.0, 2.8, 5.2], cameraTarget: [-1.8, 0.1, 0], netYieldBadge: 'Zero Blood NH₃ Toxicity' },
    { id: 'ao-s2', order: 2, name: '2. 7 Converging Carbon Fates (Glucogenic vs Ketogenic)', compartmentName: 'Matrix / Cytosol', summary: 'Carbon skeletons funnel cleanly into 5 Glucogenic TCA/Pyr sites or 2 Ketogenic Acetyl/AcAc sites.', cameraPos: [2.2, 2.8, 5.2], cameraTarget: [2.0, 0.1, 0], netYieldBadge: 'Glucogenic Glucose / Ketones' },
  ],
  metabolites: [
    { id: 'ao-ala', name: 'Circulating Alanine & Glutamine Carriers', shortLabel: 'Ala / Gln Shuttle', formula: 'Safe Blood Carriers', stageId: 'ao-s1', compartmentId: 'cytoplasm', role: 'substrate', bioFunction: 'Carry non-toxic amine & amide nitrogens from muscle/brain.', reactionRoleSummary: 'Offloaded by Glutaminase/ALT/GDH.', position: [-3.2, 0.35, 0], shapeHint: 'triose', color: '#78977D' },
    { id: 'ao-gluco', name: 'Glucogenic Fates (Pyr, α-KG, Succ-CoA, Fum, OAA)', shortLabel: 'Glucogenic (5 Hubs)', formula: 'Net Glucose Builders', stageId: 'ao-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Yield net Oxaloacetate → Gluconeogenesis during fasting.', reactionRoleSummary: '18 of 20 amino acids are glucogenic (alone or mixed).', position: [2.2, 0.55, -0.7], shapeHint: 'hexose', color: '#718C9B' },
    { id: 'ao-keto', name: 'Ketogenic Fates (Acetyl-CoA / Acetoacetyl-CoA)', shortLabel: 'Ketogenic (Leu/Lys)', formula: '2-Carbon Ketone Builders', stageId: 'ao-s2', compartmentId: 'matrix', role: 'product', bioFunction: 'Build ketones or oxidize in TCA without net glucose gain.', reactionRoleSummary: 'Leucine & Lysine are strictly ketogenic.', position: [2.6, -0.45, 0.7], shapeHint: 'carrier', color: '#B58261' },
  ],
  enzymes: [
    { id: 'enz-ao-gln', name: 'Glutamine Synthetase / Glutaminase & ALT Cahill Loop', shortLabel: 'GS / Glutaminase / ALT', ecOrFamily: 'Inter-Organ N Hub', stageId: 'ao-s1', compartmentId: 'cytoplasm', functionDesc: 'Synthesizes non-toxic Glutamine/Alanine in periphery and releases NH₄⁺ selectively inside Liver/Kidney.', position: [-1.4, -0.05, 0], color: '#78977D' },
    { id: 'enz-ao-degrad', name: 'Convergent AA Catabolic Enzymes (e.g. PAH / BCKDH / Mutase)', shortLabel: 'Carbon Entry Gates', ecOrFamily: 'BH₄ / PLP / B₁₂ / Biotin', stageId: 'ao-s2', compartmentId: 'matrix', functionDesc: 'Feed 20 diverse carbon skeletons smoothly into 7 core central-metabolism points.', position: [1.6, -0.1, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'ao-step-1', stageId: 'ao-s1', title: 'Cahill Glucose–Alanine Cycle & Systemic Glutamine Shuttle', equationText: 'Muscle Pyruvate + Glu → Alanine → Blood → Liver Alanine + α-KG → Pyruvate (Glucose) + Glu (Urea)', reactantIds: ['ao-ala'], productIds: ['ao-gluco'], enzymeId: 'enz-ao-gln', cofactorsIn: ['ATP (at GS)', 'PLP (ALT)'], deltaGNote: 'Cahill shifts hepatic nitrogen disposal + energetic burden to liver while regenerating muscle glucose', l1: 'Muscles ship excess protein nitrogen safely to the liver wrapped inside harmless Alanine and Glutamine molecules.', l2: 'Glutamine carries two nitrogens (α-NH₂ + amide-NH₂) making it the #1 amino acid in blood circulation.', l3: 'In kidney, Glutaminase frees NH₄⁺ directly into acid urine while sparing α-KG → HCO₃⁻.', l4: 'Remember essential amino acids (PVT TIM HALL): human enzymes cannot synthesize their carbon skeletons or branched/aromatic rings.' },
    { id: 'ao-step-2', stageId: 'ao-s2', title: '7 Convergent Carbon Entry Points & Enzymopathy Safeguards', equationText: '20 Amino Acid Skeletons → 5 Glucogenic Entry Sites (18 AAs)  +  Acetyl/AcAc Sites (Leu/Lys + 5 Mixed)', reactantIds: ['ao-gluco'], productIds: ['ao-keto'], enzymeId: 'enz-ao-degrad', cofactorsIn: ['BH₄', 'Vitamin B₁₂ (Ad-Cbl)', 'Biotin', 'THF'], deltaGNote: 'Phe, Tyr, Trp, Ile, Thr are BOTH glucogenic & ketogenic; ONLY Leu & Lys are purely ketogenic', l1: 'Every single one of our 20 amino acid skeletons feeds cleanly into 7 familiar Krebs/Glycolysis hubs.', l2: 'Methionine, Valine, Isoleucine, and Threonine share the Propionyl-CoA → Succinyl-CoA route requiring Vitamin B₁₂!', l3: 'Phenylalanine Hydroxylase requires Tetrahydrobiopterin (BH₄) cofactor to form Tyrosine (precursor of Dopamine, Epinephrine, Melanin, Thyroxine).', l4: 'Because we lack amino-acid storage granules, dietary protein surplus immediately oxidizes via this hub into fat or glycogen.' },
  ],
});

export const AMINO_ACID_METABOLISM_PATHWAYS: PathwayDefinition[] = [
  UREA_CYCLE_PATHWAY,
  TRANSAMINATION_PATHWAY,
  OXIDATIVE_DEAMINATION_PATHWAY,
  AMINO_ACID_OVERVIEW_PATHWAY,
];
