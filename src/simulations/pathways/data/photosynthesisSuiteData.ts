import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_THY_MEM = { id: 'thylakoid-membrane' as const, name: 'Thylakoid Membrane (Grana & Lamellae)', role: 'Chlorophyll-rich membrane housing PSII, Plastoquinone, Cyt b₆f, PSI, and CF₀CF₁ ATP Synthase.', color: '#588B5D' };
const COMP_LUMEN = { id: 'thylakoid-lumen' as const, name: 'Thylakoid Lumen', role: 'Acidified internal lumen (pH ~5.5) storing protons released by photolysis and Cyt b₆f.', color: '#254A53' };
const COMP_STROMA = { id: 'stroma' as const, name: 'Chloroplast Stroma (pH ~8.0)', role: 'Alkaline soluble cavity hosting FNR NADPH formation and all 11 Calvin Cycle enzymes.', color: '#253E2C' };

// 7. PHOTOSYNTHESIS OVERVIEW
export const PHOTOSYNTHESIS_OVERVIEW_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 7,
  id: 'photosynthesis-overview-3d',
  name: 'Photosynthesis Overview (Chloroplast Coupled System)',
  category: 'Photosynthesis',
  organelleEnvironment: 'chloroplast-full',
  animationMode: 'photolysis-z-scheme',
  overallEquation: '6 CO₂ + 6 H₂O + Light Photons → C₆H₁₂O₆ + 6 O₂',
  inputsSummary: ['6 CO₂ (Atmosphere via Stomata)', '6 H₂O (+ 6 H₂O net photolysis balancing)', 'Solar Photons (400–700 nm)'],
  outputsSummary: ['1 Glucose-equivalent (2 G3P)', '6 O₂ (from H₂O photolysis)', 'Recycled ADP/NADP⁺'],
  atpYieldSummary: 'Light Reactions supply 18 ATP + 12 NADPH to fix 6 CO₂ → 1 Glucose',
  biologicalImportance:
    'Primary planetary biosphere energy converter capturing solar photons into carbohydrate covalent bonds while replenishing atmospheric O₂.',
  regulationSummary: [
    'Stomatal aperture balances CO₂ uptake against water transpiration loss.',
    'Chlorophyll a/b non-photochemical quenching (NPQ) safely dissipates excess excitation energy as heat.',
    'Light activates Calvin Cycle enzymes (RuBisCO activase, GAPDH, PRK, SBPase) via stromal pH (~8.0), Mg²⁺ influx, and ferredoxin-thioredoxin signaling.',
  ],
  clinicalRelevance: [
    'Artificial photosynthesis & photosystem biomimetics inspire solar-to-hydrogen catalysis.',
    'Atrazine/DCMU herbicides inhibit PSII QB plastoquinone binding, starving weeds of ATP/NADPH.',
  ],
  commonMisconceptions: [
    { myth: 'Oxygen gas (O₂) released by plants comes from splitting CO₂.', reality: '¹⁸O isotope tracing proves 100% of released O₂ comes from H₂O photolysis inside PSII — never from CO₂!' },
    { myth: 'Plants perform only photosynthesis and never cellular respiration.', reality: 'Plant cells contain both chloroplasts AND mitochondria and respire ATP continuously day and night.' },
  ],
  quizQuestions: [
    {
      id: 'pho-q1',
      question: 'From which reactant molecule are the oxygen atoms of photosynthetic O₂ gas derived?',
      options: ['CO₂', 'H₂O', 'Glucose'],
      correctIndex: 1,
      explanation: 'Ruben & Kamen (1941) demonstrated with H₂¹⁸O that water photolysis at PSII Mn₄CaO₅ produces all evolved O₂.',
    },
    {
      id: 'pho-q2',
      question: 'Where inside the chloroplast do Light Reactions and the Calvin Cycle respectively take place?',
      options: ['Stroma and Outer Membrane', 'Thylakoid Membranes (Grana) and Stroma', 'Matrix and Cristae'],
      correctIndex: 1,
      explanation: 'Thylakoids capture photons to produce ATP & NADPH, which diffuse immediately into the surrounding Stroma to power the Calvin Cycle.',
    },
  ],
  visualReference: {
    environmentTitle: 'Cutaway Chloroplast: Stacked Grana + Stroma Calvin Ring',
    spatialLayout: 'Solar beams strike stacked green thylakoid grana on the left generating ATP/NADPH that flow directly into the circular Calvin Cycle in the Stroma on the right.',
    directionalFlow: 'Light + H₂O → Grana (O₂ released + ATP/NADPH) → Stroma Calvin Ring (CO₂ fixation → Glucose export).',
    keyVisualCues: ['Double-membrane chloroplast capsule', 'Stacked green grana disks connected by lamellae', 'Light ATP/NADPH bridge to Calvin ring'],
    imageUrl: '/images/pathways/07-photosynthesis-overview.jpg',
  },
  simplificationScope: 'Combines multiple grana stacks into three representative columns linked to a single coupled Calvin Cycle track.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_THY_MEM, COMP_LUMEN, COMP_STROMA],
  stages: [
    { id: 'pho-s1', order: 1, name: '1. Light-Dependent Reactions (Thylakoid Grana)', compartmentName: 'Thylakoid', summary: 'Photons excite PSII/PSI, split water into O₂, and build ATP + NADPH.', cameraPos: [-2.4, 3.6, 6.2], cameraTarget: [-2.0, 0.2, 0], netYieldBadge: 'O₂ + ATP + NADPH' },
    { id: 'pho-s2', order: 2, name: '2. Calvin Cycle Carbon Fixation (Stroma)', compartmentName: 'Stroma', summary: 'ATP & NADPH drive CO₂ fixation into triose phosphates (G3P) and glucose.', cameraPos: [2.4, 3.6, 6.2], cameraTarget: [2.2, 0.2, 0], netYieldBadge: 'C₆H₁₂O₆ Synthesis' },
  ],
  metabolites: [
    { id: 'po-h2o', name: 'Water (H₂O Electron Donor)', shortLabel: 'H₂O (Split)', formula: 'H₂O', stageId: 'pho-s1', compartmentId: 'thylakoid-lumen', role: 'substrate', bioFunction: 'Supplies electrons via PSII photolysis.', reactionRoleSummary: 'Split into ½ O₂ + 2 H⁺ + 2 e⁻.', position: [-3.9, 0.3, -0.9], shapeHint: 'h2o', color: '#718C9B' },
    { id: 'po-o2', name: 'Molecular Oxygen (O₂ Gas)', shortLabel: 'O₂ Evolved', formula: 'O₂', stageId: 'pho-s1', compartmentId: 'thylakoid-lumen', role: 'gas', bioFunction: 'Photolysis byproduct sustaining aerobic life.', reactionRoleSummary: 'Diffuses out of leaf stomata.', position: [-3.8, 0.9, 1.0], shapeHint: 'diatomic', color: '#B97C72' },
    { id: 'po-atpnadph', name: 'ATP & NADPH Energy Pool', shortLabel: 'ATP + NADPH', formula: 'Assimilatory Power', stageId: 'pho-s1', compartmentId: 'stroma', role: 'cofactor', bioFunction: 'Transfers chemical & reducing power from grana to stroma.', reactionRoleSummary: 'Fuels 3-PGA reduction & RuBP regeneration.', position: [0.0, 0.75, 0.0], shapeHint: 'carrier', color: '#D1A284' },
    { id: 'po-co2', name: 'Carbon Dioxide (CO₂)', shortLabel: 'CO₂ Input', formula: 'CO₂', stageId: 'pho-s2', compartmentId: 'stroma', role: 'gas', bioFunction: 'Inorganic carbon fixed by RuBisCO.', reactionRoleSummary: 'Bound to RuBP (5C) → 2× 3-PGA.', position: [2.4, 0.9, -1.2], shapeHint: 'gas', color: '#9CA3A8' },
    { id: 'po-glc', name: 'Synthesized Hexose / Glucose Equivalent', shortLabel: 'Glucose (C₆H₁₂O₆)', formula: 'C₆H₁₂O₆', carbonCount: 6, stageId: 'pho-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'Carbohydrate output (via 2 G3P) for sucrose/starch.', reactionRoleSummary: 'Built from exported Calvin triose.', position: [3.7, 0.4, 0.95], shapeHint: 'hexose', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-pho-ps', name: 'Photosystems II & I Grana Supercomplex', shortLabel: 'Grana PSII/PSI', ecOrFamily: 'Photosynthetic Z-Scheme', stageId: 'pho-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Harvests solar photons, oxidizes H₂O, pumps protons, and generates ATP & NADPH.', isMembraneComplex: true, position: [-2.1, 0.35, -0.35], color: '#588B5D' },
    { id: 'enz-pho-rubisco', name: 'RuBisCO & Calvin Stroma Enzymes', shortLabel: 'RuBisCO / Calvin', ecOrFamily: 'EC 4.1.1.39', stageId: 'pho-s2', compartmentId: 'stroma', functionDesc: 'Fixes CO₂ onto RuBP and utilizes ATP + NADPH to build sugars.', position: [2.3, 0.15, 0.0], color: '#718C9B' },
  ],
  steps: [
    { id: 'pho-step-1', stageId: 'pho-s1', title: 'Solar Absorption, Water Splitting & Thylakoid Charging', equationText: '2 H₂O + 2 NADP⁺ + ~3 ADP + 3 Pᵢ + Photons → O₂ + 2 NADPH + ~3 ATP', reactantIds: ['po-h2o'], productIds: ['po-o2', 'po-atpnadph'], enzymeId: 'enz-pho-ps', cofactorsIn: ['Photons (hν)'], cofactorsOut: ['O₂', 'ATP', 'NADPH'], deltaGNote: 'Driven against thermodynamics by ~1.8 eV per P680/P700 photon', l1: 'Green chlorophyll discs trap sunlight to split water (releasing O₂) and charge battery molecules ATP & NADPH.', l2: 'Linear Z-scheme electron flow oxidizes water inside the lumen and reduces NADP⁺ in the stroma while pumping protons for ATP.', l3: 'Light reactions generate both ATP (phosphoryl donor) and NADPH (hydride electron donor) in a ~3:2 ratio.', l4: 'Without continuous ATP/NADPH resupply from light reactions, the Calvin Cycle halts within seconds.' },
    { id: 'pho-step-2', stageId: 'pho-s2', title: 'Stroma Calvin Cycle Sugar Biosynthesis', equationText: '6 CO₂ + 18 ATP + 12 NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pᵢ + 12 NADP⁺', reactantIds: ['po-co2', 'po-atpnadph'], productIds: ['po-glc'], enzymeId: 'enz-pho-rubisco', cofactorsIn: ['18 ATP', '12 NADPH'], cofactorsOut: ['18 ADP', '12 NADP⁺'], deltaGNote: 'Endergonic CO₂ reduction powered by light-reaction ATP/NADPH', l1: 'Inside the fluid stroma, ATP & NADPH power the capture of CO₂ gas to assemble sugars like glucose.', l2: 'Six CO₂ fixations yield 2 net G3P molecules, which combine via aldolase/FBPase into hexose phosphates (starch/sucrose).', l3: 'ADP and NADP⁺ return immediately to the thylakoid membrane to repeat photophosphorylation.', l4: 'The Calvin Cycle is often misnamed the "dark reactions" — it requires light-regulated enzyme activation!' },
  ],
});

// 8. LIGHT-DEPENDENT REACTIONS (COMPLETE Z-SCHEME)
export const LIGHT_REACTIONS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 8,
  id: 'light-reactions-3d',
  name: 'Light-Dependent Reactions (Complete Z-Scheme)',
  category: 'Photosynthesis',
  organelleEnvironment: 'thylakoid-closeup',
  animationMode: 'photolysis-z-scheme',
  overallEquation: '2 H₂O + 2 NADP⁺ + ~3 ADP + ~3 Pᵢ + 8 Photons → O₂ + 2 NADPH + 2 H⁺ + ~3 ATP',
  inputsSummary: ['8–10 Solar Photons', '2 H₂O', '2 NADP⁺ + 3 ADP + 3 Pᵢ'],
  outputsSummary: ['1 O₂', '2 NADPH', '~3 ATP (via 14 c-subunit CF₀CF₁)'],
  atpYieldSummary: 'Cyclic & Linear Electron Flow supplies 3 ATP + 2 NADPH per O₂',
  biologicalImportance: 'Generates all ATP & NADPH required for carbon assimilation and maintains chloroplast redox balance.',
  regulationSummary: ['State transitions phosphorylate LHCII to balance PSII vs PSI excitation.', 'Cyclic electron flow boosts ATP/NADPH ratio to meet the 3:2 Calvin Cycle demand.'],
  clinicalRelevance: ['Paraquat intercepts electrons from PSI Fx/FA to form damaging superoxide ROS.'],
  commonMisconceptions: [{ myth: 'PSI makes NADPH directly without any input from water or PSII.', reality: 'In linear flow, PSI needs PSII→PQ→Cyt b₆f→PC electrons to refill oxidized P700⁺.' }],
  quizQuestions: [
    { id: 'lr-q1', question: 'Why is the pathway called the "Z-scheme"?', options: ['Cholorophyll forms Z crystals', 'Plotted redox potentials trace a zigzag Z shape from H₂O (+0.82V) → P680* → Cyt b₆f → P700* (-1.2V) → NADP⁺', 'Only occurs in winter zones'], correctIndex: 1, explanation: 'Two photon absorption boosts lift electrons up two steep negative-potential redox jumps at P680 and P700.' },
  ],
  visualReference: {
    environmentTitle: 'Thylakoid Bilayer Z-Scheme Complexes',
    spatialLayout: 'PSII, Cyt b₆f, PSI, FNR, and CF₀CF₁ ATP Synthase embedded left-to-right across the green thylakoid bilayer above the acidic lumen.',
    directionalFlow: 'H₂O → PSII (e⁻) → PQ → Cyt b₆f → PC → PSI (e⁻) → Fd → FNR (NADPH) + Lumen H⁺ → CF₀CF₁ (ATP).',
    keyVisualCues: ['Dual photon hits on PSII & PSI', 'Lipophilic PQ & lumenal PC carriers', 'CF₀CF₁ turbine releasing stromal ATP'],
    imageUrl: '/images/pathways/08-light-reactions.jpg',
  },
  simplificationScope: 'Displays one linear Z-scheme chain per membrane cross-section.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_STROMA, COMP_THY_MEM, COMP_LUMEN],
  stages: [
    { id: 'lr-s1', order: 1, name: '1. PSII Excitation, Water Oxidation & Proton Accumulation', compartmentName: 'PSII → Cyt b₆f', summary: 'P680 splits H₂O and transfers e⁻ via PQ → Cyt b₆f, acidifying the lumen.', cameraPos: [-2.2, 2.5, 5.2], cameraTarget: [-1.8, 0.0, 0], netYieldBadge: 'O₂ + Lumen H⁺' },
    { id: 'lr-s2', order: 2, name: '2. PSI Excitation → NADPH & CF₀CF₁ ATP Synthesis', compartmentName: 'PSI → Stroma', summary: 'P700 reduces Fd → FNR (NADPH) while proton efflux spins CF₀CF₁ to make ATP.', cameraPos: [2.2, 2.5, 5.2], cameraTarget: [2.0, 0.0, 0], netYieldBadge: '+2 NADPH · ~3 ATP' },
  ],
  metabolites: [
    { id: 'lr-h2o', name: 'Water (2 H₂O)', shortLabel: '2 H₂O', formula: 'H₂O', stageId: 'lr-s1', compartmentId: 'thylakoid-lumen', role: 'substrate', bioFunction: 'Reduces P680⁺ back to ground state.', reactionRoleSummary: 'Split into O₂ + 4H⁺.', position: [-4.0, -0.75, 0.3], shapeHint: 'h2o', color: '#718C9B' },
    { id: 'lr-pq', name: 'Plastoquinone (PQ / PQH₂)', shortLabel: 'PQ / PQH₂', formula: 'C₅₃H₈₀O₂', stageId: 'lr-s1', compartmentId: 'thylakoid-membrane', role: 'electron-carrier', bioFunction: 'Mobile 2e⁻/2H⁺ carrier picking up stromal H⁺.', reactionRoleSummary: 'Carries e⁻ + H⁺ to Cyt b₆f.', position: [-1.4, -0.02, -0.4], shapeHint: 'ring', color: '#B58261' },
    { id: 'lr-pc', name: 'Plastocyanin (PC)', shortLabel: 'Plastocyanin', formula: 'Cu¹⁺/Cu²⁺', stageId: 'lr-s2', compartmentId: 'thylakoid-lumen', role: 'electron-carrier', bioFunction: 'Copper lumenal 1e⁻ protein.', reactionRoleSummary: 'Shuttles e⁻ Cyt b₆f → PSI.', position: [0.8, -0.65, 0.35], shapeHint: 'carrier', color: '#718C9B' },
    { id: 'lr-nadph', name: 'NADPH (Stromal Reductant)', shortLabel: 'NADPH', formula: 'C₂₁H₃₀N₇O₁₇P₃', stageId: 'lr-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'High-energy electron donor for Calvin reduction.', reactionRoleSummary: 'Produced by FNR.', position: [3.2, 0.9, -0.3], shapeHint: 'carrier', color: '#82799B' },
    { id: 'lr-atp', name: 'Stromal ATP', shortLabel: 'ATP', formula: 'C₁₀H₁₆N₅O₁₃P₃', stageId: 'lr-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'Energizes 3-PGA kinase & PRK in stroma.', reactionRoleSummary: 'Synthesized by CF₀CF₁.', position: [4.2, 0.9, 0.5], shapeHint: 'carrier', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-lr-ps2', name: 'Photosystem II (P680) + OEC', shortLabel: 'PSII (P680)', ecOrFamily: 'EC 1.10.3.9', stageId: 'lr-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Absorbs 680 nm photon, splits H₂O, reduces PQ → PQH₂.', isMembraneComplex: true, position: [-2.8, 0.0, 0], color: '#588B5D' },
    { id: 'enz-lr-b6f', name: 'Cytochrome b₆f Proton Pump', shortLabel: 'Cyt b₆f', ecOrFamily: 'EC 7.1.1.6', stageId: 'lr-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Transfers e⁻ PQH₂ → PC while pumping protons via Q-cycle into lumen.', isMembraneComplex: true, position: [-0.2, 0.0, 0], color: '#B58261' },
    { id: 'enz-lr-ps1', name: 'Photosystem I (P700) + FNR', shortLabel: 'PSI + FNR', ecOrFamily: 'EC 1.97.1.12 / 1.18.1.2', stageId: 'lr-s2', compartmentId: 'thylakoid-membrane', functionDesc: 'Absorbs 700 nm photon to reduce Ferredoxin & NADP⁺ → NADPH.', isMembraneComplex: true, position: [2.1, 0.0, 0], color: '#718C9B' },
    { id: 'enz-lr-cf', name: 'Chloroplast CF₀CF₁ ATP Synthase', shortLabel: 'CF₀CF₁ Synthase', ecOrFamily: 'EC 7.1.2.2', stageId: 'lr-s2', compartmentId: 'thylakoid-membrane', functionDesc: 'Uses lumen→stroma ΔpH to rotate c₁₄ ring and produce stromal ATP.', isRotor: true, position: [3.9, 0.05, 0], color: '#D1A284' },
  ],
  steps: [
    { id: 'lr-step-1', stageId: 'lr-s1', title: 'PSII Photolysis → PQ → Cytochrome b₆f Q-Cycle', equationText: '2 H₂O + 2 PQ + 4 H⁺(stroma) → O₂ + 2 PQH₂  →  PC(Cu⁺) + H⁺(lumen)', reactantIds: ['lr-h2o'], productIds: ['lr-pq', 'lr-pc'], enzymeId: 'enz-lr-ps2', protonMovement: '4 H⁺ from H₂O + 8 H⁺ via Cyt b₆f enter lumen', deltaGNote: '8-photon stoichiometry supports full O₂ evolution', l1: 'Sunlight excites PSII to split water and release protons inside the thylakoid.', l2: 'PQ picks up stromal protons with PSII electrons and drops them into the lumen at Cytochrome b₆f.', l3: 'ΔpH dominates the chloroplast proton-motive force because Cl⁻ influx / Mg²⁺ efflux neutralize membrane voltage Δψ.', l4: 'Plastocyanin carries each electron one by one through the aqueous lumen toward PSI.' },
    { id: 'lr-step-2', stageId: 'lr-s2', title: 'PSI NADPH Reduction & CF₀CF₁ Photophosphorylation', equationText: '2 PC(red) + NADP⁺ + H⁺ → 2 PC(ox) + NADPH  |  ADP + Pᵢ → ATP', reactantIds: ['lr-pc'], productIds: ['lr-nadph', 'lr-atp'], enzymeId: 'enz-lr-cf', protonMovement: '~4.67 H⁺ flow through 14-subunit CF₀ ring per ATP', deltaGNote: 'Both ATP and NADPH are released into the Stroma ready for Calvin enzymes', l1: 'PSI boosts electrons a second time to make NADPH while protons rush through CF₀CF₁ to make ATP.', l2: 'P700* passes electrons down A₀ → A₁ → Fe-S → Ferredoxin → FNR to produce NADPH; CF₀CF₁ spins c₁₄ to synthesize ATP.', l3: 'Notice CF₀CF₁ points its catalytic F₁ head upward into the stroma (opposite direction to inner mitochondrial membrane F₁!).', l4: 'Cyclic electron flow from Fd → Cyt b₆f supplements ATP without making extra NADPH.' },
  ],
});

// 9. PHOTOSYSTEM II AND PHOTOLYSIS
export const PSII_PHOTOLYSIS_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 9,
  id: 'psii-photolysis-3d',
  name: 'Photosystem II & Photolysis (Water-Splitting OEC)',
  category: 'Photosynthesis',
  organelleEnvironment: 'thylakoid-closeup',
  animationMode: 'photolysis-z-scheme',
  overallEquation: '2 H₂O + 2 PQ + 4 H⁺(stroma) + 4 Photons → O₂ + 4 H⁺(lumen) + 2 PQH₂',
  inputsSummary: ['2 H₂O Molecules', '4 Photons (680 nm)', '2 Plastoquinone (PQ) + 4 Stromal H⁺'],
  outputsSummary: ['1 O₂ Released in Lumen', '4 Lumenal H⁺ (Acidifying ΔpH)', '2 PQH₂ Released into Bilayer'],
  biologicalImportance:
    'The ONLY known biological catalyst capable of oxidizing abundant water (+0.82 V) at ambient temperature without external voltage.',
  regulationSummary: ['D1 reaction-center protein turns over rapidly under photoinhibition stress and is continuously repaired.'],
  clinicalRelevance: ['Synthetic water-splitting catalysts mimic the natural Mn₄CaO₅ cubane cluster for clean hydrogen fuel.'],
  commonMisconceptions: [{ myth: 'Chlorophyll directly rips O₂ off water in 1 single photon flash.', reality: 'Four successive photons advance the Kok S₀→S₁→S₂→S₃→S₄ clock one charge at a time before 1 O₂ molecule forms.' }],
  quizQuestions: [
    { id: 'ps2-q1', question: 'Which inorganic cofactor core executes water oxidation inside Photosystem II?', options: ['Iron-Molybdenum nitrogenase', 'Mn₄CaO₅ Oxygen-Evolving Complex (OEC)', 'Zinc carbonic anhydrase'], correctIndex: 1, explanation: 'The Mn₄CaO₅ cubane cluster accumulates 4 oxidizing equivalents (S₀–S₄ states) to split 2 H₂O → O₂ + 4 H⁺.' },
  ],
  visualReference: {
    environmentTitle: 'Photosystem II Dimer & Lumenal Mn₄CaO₅ OEC',
    spatialLayout: 'PSII core spans thylakoid membrane with LHCII antenna harvesting 680 nm photons at top, Mn₄CaO₅ cluster at lumenal base splitting H₂O, and QA→QB releasing PQH₂.',
    directionalFlow: 'Photon → P680* → Pheophytin → QA → QB(PQ) → PQH₂; H₂O → Mn₄CaO₅ → TyrZ• → P680⁺ regeneration.',
    keyVisualCues: ['Water molecules splitting at lumen face', 'Mn₄CaO₅ cluster at base of D1', 'Redox TyrZ relay'],
    imageUrl: '/images/pathways/09-psii-photolysis.jpg',
  },
  simplificationScope: 'Summarizes the 4-flash Kok S-state cycle via primary P680*/OEC/QB stages.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_THY_MEM, COMP_LUMEN, COMP_STROMA],
  stages: [
    { id: 'ps2-s1', order: 1, name: '1. Light Harvesting & P680* Charge Separation', compartmentName: 'PSII D1/D2', summary: 'Exciton transfers to P680, ejecting an electron through Pheophytin → QA → QB.', cameraPos: [-0.8, 2.2, 4.4], cameraTarget: [-0.5, 0.2, 0], netYieldBadge: 'P680⁺ (~+1.25 V)' },
    { id: 'ps2-s2', order: 2, name: '2. Kok Clock Mn₄CaO₅ Water Splitting & PQH₂ Exit', compartmentName: 'Lumen / Bilayer', summary: 'OEC strips 4 electrons from 2 H₂O via TyrZ• to reduce P680⁺ while QB binds 2 H⁺(stroma) → PQH₂.', cameraPos: [1.2, 1.8, 4.4], cameraTarget: [0.5, -0.3, 0], netYieldBadge: 'O₂ + 4 H⁺ + 2 PQH₂' },
  ],
  metabolites: [
    { id: 'p2-h2o', name: 'Lumenal Water (2 H₂O)', shortLabel: '2 H₂O', formula: 'H₂O', stageId: 'ps2-s2', compartmentId: 'thylakoid-lumen', role: 'substrate', bioFunction: 'Coordinated directly on Mn4 and Ca²⁺ of the OEC.', reactionRoleSummary: 'Deprotonated and oxidized to O=O.', position: [-1.4, -0.85, 0.3], shapeHint: 'h2o', color: '#718C9B' },
    { id: 'p2-o2', name: 'Evolved O₂', shortLabel: 'O₂ Gas', formula: 'O₂', stageId: 'ps2-s2', compartmentId: 'thylakoid-lumen', role: 'product', bioFunction: 'Released after S₄ → S₀ transition.', reactionRoleSummary: 'Diffuses out to stroma/atmosphere.', position: [-0.1, -0.95, -0.5], shapeHint: 'diatomic', color: '#B97C72' },
    { id: 'p2-pqh2', name: 'Reduced Plastoquinol (PQH₂)', shortLabel: 'PQH₂', formula: 'C₅₃H₈₂O₂', stageId: 'ps2-s1', compartmentId: 'thylakoid-membrane', role: 'product', bioFunction: 'Captures 2e⁻ at QB and 2 stromal H⁺.', reactionRoleSummary: 'Leaves QB pocket to diffuse to Cyt b₆f.', position: [2.4, 0.05, 0.1], shapeHint: 'ring', color: '#B58261' },
  ],
  enzymes: [
    { id: 'enz-ps2-core', name: 'PSII Reaction Center (P680 / Pheo / QA–QB)', shortLabel: 'PSII Core', ecOrFamily: 'EC 1.10.3.9', stageId: 'ps2-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Generates strong oxidant P680⁺ (+1.25 V) and reduces mobile QB.', isMembraneComplex: true, position: [-0.2, 0.1, 0], color: '#588B5D' },
    { id: 'enz-oec', name: 'Oxygen-Evolving Complex (Mn₄CaO₅)', shortLabel: 'Mn₄CaO₅ OEC', ecOrFamily: 'Kok Water Oxidase', stageId: 'ps2-s2', compartmentId: 'thylakoid-lumen', functionDesc: 'Stores 4 oxidizing equivalents from TyrZ• and forms O–O bond between 2 H₂O.', position: [-0.6, -0.55, 0.1], color: '#82799B' },
  ],
  steps: [
    { id: 'p2-step-1', stageId: 'ps2-s1', title: 'Resonance Transfer & Femtosecond Charge Separation', equationText: 'P680 + hν (680 nm) → P680* → P680⁺·Pheo⁻ → P680⁺·QA⁻', reactantIds: ['p2-h2o'], productIds: ['p2-pqh2'], enzymeId: 'enz-ps2-core', electronTransfer: 'P680* → Pheophytin a → QA (tight PQ) → QB (mobile PQ)', deltaGNote: 'P680⁺ redox potential (+1.25 V) is strong enough to oxidize water', l1: 'Red-orange light energy pops an electron off special chlorophyll P680.', l2: 'Rapid charge separation across D1/D2 prevents back-recombination while loading QB twice to form PQH₂.', l3: 'QB receives two sequential electrons + two stromal protons before detaching as lipophilic PQH₂.', l4: 'DCMU herbicides compete directly against PQ for the QB pocket.' },
    { id: 'p2-step-2', stageId: 'ps2-s2', title: 'Kok S₀–S₄ Water Photolysis Cycle at Mn₄CaO₅', equationText: '2 H₂O → O₂ + 4 H⁺(lumen) + 4 e⁻ (via TyrZ• → P680⁺)', reactantIds: ['p2-h2o'], productIds: ['p2-o2'], enzymeId: 'enz-oec', cofactorsIn: ['Mn₄CaO₅', 'Cl⁻', 'Tyr161 (TyrZ)'], protonMovement: '4 H⁺ discharged straight into Thylakoid Lumen', deltaGNote: 'Joliot & Kok 4-flash oscillation demonstrates step-wise charge storage', l1: 'Four sunlight flashes build enough oxidizing pull at the manganese cluster to split two waters into one O₂.', l2: 'Tyrosine Z (Tyr161) bridges single electrons from Mn₄CaO₅ to P680⁺ while protons pump into the lumen.', l3: 'Each O₂ evolved removes 2 H₂O on the lumen side and consumes 4 stromal H⁺ on QB — doubly sharpening ΔpH.', l4: 'This reaction invented atmospheric oxygen ~2.4 billion years ago during the Great Oxidation Event.' },
  ],
});

// 10. PHOTOSYNTHETIC ELECTRON TRANSPORT & PROTON GRADIENT
export const PHOTOSYNTHETIC_ETC_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 10,
  id: 'photosynthetic-etc-3d',
  name: 'Photosynthetic Electron Transport & Proton Gradient',
  category: 'Photosynthesis',
  organelleEnvironment: 'thylakoid-closeup',
  animationMode: 'photolysis-z-scheme',
  overallEquation: 'PQH₂ + 2 PC(Cu²⁺) + 2 H⁺(stroma) → PQ + 2 PC(Cu¹⁺) + 4 H⁺(lumen)',
  inputsSummary: ['Plastoquinol (PQH₂)', 'Oxidized Plastocyanin', 'Stromal H⁺ Ions'],
  outputsSummary: ['Reduced Plastocyanin', 'Large ΔpH Gradient (Stroma pH 8 ↔ Lumen pH 5.5)', '3 ATP per 2 H₂O'],
  biologicalImportance:
    'Cytochrome b₆f couples plastoquinol oxidation to Q-cycle proton pumping, establishing >90% of chloroplast PMF as a transmembrane ΔpH gradient.',
  regulationSummary: ['Photosynthetic control: acidic lumen < pH 5.5 slows PQH₂ oxidation at Cyt b₆f Qo site, protecting PSI from over-reduction!'],
  clinicalRelevance: ['Herbicide DBMIB inhibits the Cytochrome b₆f Qo site, blocking both linear and cyclic electron transport.'],
  commonMisconceptions: [{ myth: 'Chloroplasts store proton energy mainly as membrane voltage Δψ like mitochondria.', reality: 'Thylakoid membranes allow Cl⁻/Mg²⁺ counter-ion shifts so chloroplast PMF is predominantly chemical ΔpH (up to 2.5–3 pH units)!' }],
  quizQuestions: [
    { id: 'pet-q1', question: 'Why does low thylakoid lumen pH trigger "photosynthetic control"?', options: ['Degrades chlorophyll immediately', 'Inhibits PQH₂ oxidation at Cyt b₆f and activates violaxanthin de-epoxidase (NPQ heat dissipation)', 'Stops water from entering roots'], correctIndex: 1, explanation: 'Acidification activates PsbS & xanthophyll cycle NPQ and slows Cyt b₆f so PSI stays safe under intense sunlight.' },
  ],
  visualReference: {
    environmentTitle: 'Cytochrome b₆f Bridge + Lumen Acidification Reservoir',
    spatialLayout: 'Central Cytochrome b₆f dimer bridges PQ pool on left to lumenal Plastocyanin on right, pumping 2 H⁺ per electron into the dark-teal lumen.',
    directionalFlow: 'PQH₂ → Qo site (1e⁻ to Rieske Fe-S/Cyt f → PC; 1e⁻ to Heme bL/bH → Qi recycling) + 4 H⁺(lumen) → CF₀CF₁.',
    keyVisualCues: ['Cytochrome b₆f Q-cycle loop', 'Dense H⁺ gradient below bilayer', 'Cu¹⁺ Plastocyanin sliding in lumen'],
    imageUrl: '/images/pathways/10-photosynthetic-etc.jpg',
  },
  simplificationScope: 'Highlights the dimeric Cytochrome b₆f Q-cycle + CF₀CF₁ proton circuit.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.nicholls],
  compartments: [COMP_STROMA, COMP_THY_MEM, COMP_LUMEN],
  stages: [
    { id: 'pet-s1', order: 1, name: '1. Plastoquinol Oxidation & Q-Cycle at Cyt b₆f', compartmentName: 'Thylakoid / Lumen', summary: 'Doubles proton-to-electron stoichiometry (2 H⁺ pumped into lumen per e⁻).', cameraPos: [-1.2, 2.2, 4.8], cameraTarget: [-0.8, 0.0, 0], netYieldBadge: '2 H⁺ / e⁻ to Lumen' },
    { id: 'pet-s2', order: 2, name: '2. ΔpH-Driven Proton Efflux at CF₀CF₁', compartmentName: 'Lumen → Stroma', summary: 'Proton return drives CF₀ 14-mer rotation and ATP synthesis in alkaline stroma.', cameraPos: [2.0, 2.2, 4.8], cameraTarget: [2.0, 0.1, 0], netYieldBadge: '3 H⁺ → ATP Ratio ~4.67' },
  ],
  metabolites: [
    { id: 'pe-pqh2', name: 'Plastoquinol (PQH₂)', shortLabel: 'PQH₂', formula: 'C₅₃H₈₂O₂', stageId: 'pet-s1', compartmentId: 'thylakoid-membrane', role: 'electron-carrier', bioFunction: 'Bifurcated electron donor.', reactionRoleSummary: 'Oxidized to PQ releasing lumen H⁺.', position: [-2.8, 0.05, 0], shapeHint: 'ring', color: '#B58261' },
    { id: 'pe-pc', name: 'Plastocyanin (Cu¹⁺)', shortLabel: 'Plastocyanin', formula: 'Cu¹⁺ Protein', stageId: 'pet-s1', compartmentId: 'thylakoid-lumen', role: 'electron-carrier', bioFunction: 'Mobile lumen carrier to PSI.', reactionRoleSummary: 'Accepts e⁻ from Cyt f.', position: [0.2, -0.75, 0.3], shapeHint: 'carrier', color: '#718C9B' },
    { id: 'pe-h', name: 'Acidified Lumenal H⁺ Pool', shortLabel: 'Lumen H⁺ (pH 5.5)', formula: 'H⁺', stageId: 'pet-s2', compartmentId: 'thylakoid-lumen', role: 'ion', bioFunction: 'Steep ~300× proton concentration gradient.', reactionRoleSummary: 'Flows through CF₀ to Stroma.', position: [1.5, -0.8, -0.3], shapeHint: 'ion', color: '#D1A284' },
    { id: 'pe-atp', name: 'Stromal ATP', shortLabel: 'ATP', formula: 'C₁₀H₁₆N₅O₁₃P₃', stageId: 'pet-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'Generated in stroma for Calvin cycle.', reactionRoleSummary: 'Supports 9 ATP per net G3P.', position: [3.2, 0.85, 0], shapeHint: 'carrier', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-pe-b6f', name: 'Cytochrome b₆f Complex', shortLabel: 'Cyt b₆f', ecOrFamily: 'EC 7.1.1.6', stageId: 'pet-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Homologous to mitochondrial Complex III; doubles lumen H⁺ per e⁻.', isMembraneComplex: true, position: [-0.9, 0.0, 0], color: '#B58261' },
    { id: 'enz-pe-cf', name: 'CF₀CF₁ ATP Synthase', shortLabel: 'CF₀CF₁', ecOrFamily: 'EC 7.1.2.2', stageId: 'pet-s2', compartmentId: 'thylakoid-membrane', functionDesc: 'Driven by lumenal ΔpH gradient to synthesize ATP in stroma.', isRotor: true, position: [2.4, 0.05, 0], color: '#D1A284' },
  ],
  steps: [
    { id: 'pe-step-1', stageId: 'pet-s1', title: 'Bifurcated Q-Cycle at Cytochrome b₆f', equationText: '2 PQH₂ + 2 PC(ox) + PQ + 2 H⁺(stroma) → 2 PQ + PQH₂ + 2 PC(red) + 4 H⁺(lumen)', reactantIds: ['pe-pqh2'], productIds: ['pe-pc', 'pe-h'], enzymeId: 'enz-pe-b6f', protonMovement: '4 H⁺ pumped into Thylakoid Lumen per 2e⁻', deltaGNote: 'Rieske [2Fe-2S] gates electron bifurcation between high- and low-potential chains', l1: 'Cytochrome b₆f acts as the midpoint pump loading extra protons into the lumen while handing electrons to Plastocyanin.', l2: 'One electron travels up via Rieske Fe-S & Cyt f to Plastocyanin; the second recycles via Hemes bL/bH back to stromal PQ.', l3: 'Together with PSII photolysis, 12 protons enter the lumen for every 4 electrons traversing linear transport.', l4: 'Cyclic electron flow re-enters right here at PQ/Cyt b₆f.' },
    { id: 'pe-step-2', stageId: 'pet-s2', title: 'ΔpH Proton Discharge Through CF₀CF₁ Rotor', equationText: '4.67 H⁺(lumen) + ADP + Pᵢ(stroma) → ATP + H₂O + 4.67 H⁺(stroma)', reactantIds: ['pe-h'], productIds: ['pe-atp'], enzymeId: 'enz-pe-cf', protonMovement: 'Lumen (pH 5.5) → Stroma (pH 8.0) downward efflux', deltaGNote: 'Chloroplast CF₀ c₁₄ ring requires 14/3 = 4.67 H⁺ per ATP', l1: 'Trapped protons rush back out into the stroma through CF₀CF₁, spinning ATP production.', l2: 'Because chloroplast CF₀ holds 14 c-subunits vs yeast/mammalian 8–10, chloroplast c₁₄ matches the high ΔpH driving force.', l3: 'Light-activated thioredoxin reduces a disulfide switch on CF₁ γ-subunit so ATPase activity shuts off cleanly at night.', l4: 'Notice 12 H⁺ pumped / 4.67 H⁺ per ATP ≈ 2.57 ATP per 4e⁻ linear flow — proving why cyclic flow is essential to hit 3 ATP : 2 NADPH!' },
  ],
});

// 11. PHOTOSYSTEM I AND NADPH PRODUCTION
export const PSI_NADPH_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 11,
  id: 'psi-nadph-3d',
  name: 'Photosystem I & Ferredoxin–NADP⁺ Reductase (NADPH)',
  category: 'Photosynthesis',
  organelleEnvironment: 'thylakoid-closeup',
  animationMode: 'photolysis-z-scheme',
  overallEquation: '2 PC(Cu¹⁺) + NADP⁺ + H⁺ + 2 Photons (700 nm) → 2 PC(Cu²⁺) + NADPH',
  inputsSummary: ['2 Reduced Plastocyanins (Cu¹⁺)', '2 Photons (700 nm)', 'Stromal NADP⁺ + H⁺'],
  outputsSummary: ['NADPH (Calvin Cycle Reductant)', 'Reduced Ferredoxin (also activates Thioredoxin!)'],
  biologicalImportance:
    'Generates the strongest physiological reductant in aerobic cells (E°′ ≈ -1.2 V at P700*), empowering NADPH formation and thioredoxin metabolic switching.',
  regulationSummary: ['Reduced Ferredoxin distributes electrons to FNR (NADPH), Ferredoxin-Thioredoxin Reductase, Nitrite Reductase, and PGR5 Cyclic Flow.'],
  clinicalRelevance: ['Herbicide Paraquat steals PSI electrons from Fx/FA/FB directly onto O₂ generating destructive ROS.'],
  commonMisconceptions: [{ myth: 'Ferredoxin directly reduces NADP⁺ without an enzyme.', reality: 'Ferredoxin is a strict 1e⁻ [2Fe-2S] carrier whereas NADP⁺ requires a simultaneous 2e⁻ hydride transfer, so FNR (FAD flavoprotein) must accumulate 2 electrons!' }],
  quizQuestions: [
    { id: 'ps1-q1', question: 'Why is the FAD enzyme FNR required between Ferredoxin and NADP⁺?', options: ['FAD turns green light into heat', 'Ferredoxin carries 1 electron while NADP⁺ needs a 2-electron hydride (:H⁻); FNR FAD stabilizes the 1e⁻ semiquinone step', 'FNR splits CO₂'], correctIndex: 1, explanation: 'FNR oxidizes two 1e⁻ reduced Ferredoxins sequentially via its FAD isoalloxazine ring before passing a 2e⁻ hydride to NADP⁺.' },
  ],
  visualReference: {
    environmentTitle: 'PSI Supercomplex + Stromal Ferredoxin & FNR',
    spatialLayout: 'PSI sits in unstacked stroma lamellae accepting lumenal Plastocyanin on bottom and docking Ferredoxin + FNR at stromal crown on top.',
    directionalFlow: 'PC(lumen) → P700 (700 nm photon) → A₀ → A₁ → [4Fe-4S] → Stromal Ferredoxin → FNR(FAD) → NADPH.',
    keyVisualCues: ['700 nm photon hit on P700', 'Triad Fx/FA/FB Fe-S clusters', 'Stromal FNR reducing NADP⁺ → NADPH'],
    imageUrl: '/images/pathways/11-psi-nadph.jpg',
  },
  simplificationScope: 'Highlights primary linear Fd → FNR electron path with a single cyclic diversion note.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_LUMEN, COMP_THY_MEM, COMP_STROMA],
  stages: [
    { id: 'ps1-s1', order: 1, name: '1. P700* Excitation & Iron-Sulfur Relay', compartmentName: 'PSI Complex', summary: '700 nm photon lifts electron from P700 through A₀/A₁/Fx/FA/FB; PC refills P700⁺.', cameraPos: [-1.2, 2.1, 4.6], cameraTarget: [-0.8, 0.1, 0], netYieldBadge: 'P700* (-1.2 V)' },
    { id: 'ps1-s2', order: 2, name: '2. Ferredoxin Docking & FNR → NADPH Reduction', compartmentName: 'Stroma Face', summary: 'Two Ferredoxin turnovers reduce FNR FAD → NADPH in the stroma.', cameraPos: [1.8, 2.3, 4.6], cameraTarget: [1.6, 0.5, 0], netYieldBadge: '+NADPH + Thioredoxin Signal' },
  ],
  metabolites: [
    { id: 'p1-pc', name: 'Reduced Plastocyanin (PC Cu¹⁺)', shortLabel: 'PC (Cu¹⁺)', formula: 'Cu¹⁺', stageId: 'ps1-s1', compartmentId: 'thylakoid-lumen', role: 'electron-carrier', bioFunction: 'Refills P700⁺ positive hole.', reactionRoleSummary: 'Oxidized back to Cu²⁺.', position: [-2.4, -0.75, 0.3], shapeHint: 'carrier', color: '#718C9B' },
    { id: 'p1-fd', name: 'Ferredoxin (Reduced [2Fe-2S])', shortLabel: 'Ferredoxin', formula: 'Fd(Fe²⁺)', stageId: 'ps1-s2', compartmentId: 'stroma', role: 'electron-carrier', bioFunction: 'Soluble stromal 1e⁻ distributor.', reactionRoleSummary: 'Docks sequentially onto FNR.', position: [0.8, 0.85, 0.3], shapeHint: 'carrier', color: '#B58261' },
    { id: 'p1-nadph', name: 'NADPH (Stromal Pool)', shortLabel: 'NADPH', formula: 'C₂₁H₃₀N₇O₁₇P₃', stageId: 'ps1-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'Drives Calvin G3P reduction.', reactionRoleSummary: 'Consumed by stromal GAPDH.', position: [3.1, 0.85, -0.2], shapeHint: 'carrier', color: '#82799B' },
  ],
  enzymes: [
    { id: 'enz-p1-psi', name: 'Photosystem I (P700 / A₀ / A₁ / Fx-FA-FB)', shortLabel: 'PSI (P700)', ecOrFamily: 'EC 1.97.1.12', stageId: 'ps1-s1', compartmentId: 'thylakoid-membrane', functionDesc: 'Uses 700 nm light to transfer 1e⁻ from lumenal PC to stromal Ferredoxin.', isMembraneComplex: true, position: [-0.9, 0.05, 0], color: '#588B5D' },
    { id: 'enz-p1-fnr', name: 'Ferredoxin–NADP⁺ Reductase (FNR)', shortLabel: 'FNR (FAD)', ecOrFamily: 'EC 1.18.1.2', stageId: 'ps1-s2', compartmentId: 'stroma', functionDesc: 'Flavoprotein converter taking 2× 1e⁻ Fd reductions to build 1 NADPH.', position: [2.0, 0.65, 0.1], color: '#82799B' },
  ],
  steps: [
    { id: 'p1-step-1', stageId: 'ps1-s1', title: 'P700 Photo-Oxidation & Plastocyanin Rereduction', equationText: 'PC(red) + P700 + hν (700 nm) → PC(ox) + P700⁺·FB⁻ → Fd(red)', reactantIds: ['p1-pc'], productIds: ['p1-fd'], enzymeId: 'enz-p1-psi', electronTransfer: 'PC(Cu¹⁺) → P700 → A₀ → Phylloquinone A₁ → Fx/FA/FB → Ferredoxin', deltaGNote: 'P700* redox potential (-1.2 V) easily reduces Ferredoxin (-0.42 V)', l1: 'PSI absorbs far-red 700 nm sunlight to launch electrons onto Ferredoxin.', l2: 'Plastocyanin fills the oxidized P700⁺ gap from the lumen while FB reduces Ferredoxin in the stroma.', l3: 'A₀ (monomeric Chl a) transfers the electron in picoseconds through vitamin K₁ (A₁) and three [4Fe-4S] clusters.', l4: 'Unstacked stroma lamellae allow bulky Ferredoxin and FNR unrestricted access to the stromal PSI surface.' },
    { id: 'p1-step-2', stageId: 'ps1-s2', title: 'FNR Two-Step Flavin Catalysis → NADPH', equationText: '2 Fd(red) + NADP⁺ + H⁺ → 2 Fd(ox) + NADPH', reactantIds: ['p1-fd'], productIds: ['p1-nadph'], enzymeId: 'enz-p1-fnr', cofactorsIn: ['FAD Semiquinone', 'NADP⁺ + H⁺'], cofactorsOut: ['NADPH'], deltaGNote: 'Direct 1e⁻ → 2e⁻ transducer into stromal biosynthetic reducing pool', l1: 'FNR collects two single electrons from Ferredoxin to convert NADP⁺ into NADPH.', l2: 'Consuming stromal H⁺ further helps keep the stroma alkaline (pH 8.0), boosting the transmembrane ΔpH gradient.', l3: 'Under excess NADPH/ATP demand, Fd instead loops back via PGR5/NDH to Cyt b₆f (Cyclic Electron Flow).', l4: 'Reduced Fd also feeds nitrite/sulfite assimilation and thioredoxin light activation.' },
  ],
});

// 12. CALVIN CYCLE
export const CALVIN_CYCLE_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 12,
  id: 'calvin-3d',
  name: 'Calvin–Benson Cycle (C₃ Carbon Fixation & Regeneration)',
  category: 'Photosynthesis',
  organelleEnvironment: 'chloroplast-full',
  animationMode: 'metabolic-chain',
  overallEquation: '3 CO₂ + 9 ATP + 6 NADPH + 5 H₂O → 1 Net G3P (3C) + 9 ADP + 8 Pᵢ + 6 NADP⁺',
  inputsSummary: ['3 CO₂ (for 1 Net G3P; 6 CO₂ per Glucose)', '9 ATP', '6 NADPH'],
  outputsSummary: ['1 Net Glyceraldehyde-3-Phosphate (G3P)', '3 Regenerated RuBP (5C)', '9 ADP + 8 Pᵢ + 6 NADP⁺'],
  atpYieldSummary: 'Consumes 9 ATP & 6 NADPH per Net G3P (18 ATP + 12 NADPH per Glucose)',
  biologicalImportance:
    'Fixes >100 billion tons of atmospheric CO₂ annually into reduced triose phosphates powering plant biomass and global food webs.',
  regulationSummary: [
    'RuBisCO requires carbamylation + Mg²⁺ + RuBisCO Activase clearing inhibitory sugar-phosphates.',
    'GAPDH, FBPase, SBPase & PRK are switched ON in daylight via Ferredoxin-Thioredoxin disulfide reduction.',
  ],
  clinicalRelevance: [
    'RuBisCO oxygenase side-reaction causes Photorespiration (losing up to ~25% fixed carbon in C3 wheat/rice) — motivating C4 & CAM genetic engineering.',
  ],
  commonMisconceptions: [{ myth: '1 turn of the Calvin Cycle produces a whole 6-carbon glucose immediately.', reality: '1 CO₂ yields 0 net sugar; 3 turns yield 1 net 3C G3P molecule, so 6 turns are needed for 1 glucose-equivalent!' }],
  quizQuestions: [
    { id: 'cal-q1', question: 'Out of 6 G3P (3C) molecules produced in 3 turns of the Calvin Cycle, how many are exported vs recycled?', options: ['3 exported, 3 recycled', '1 exported (net G3P), 5 recycled via 3 ATP to regenerate 3 RuBP', '6 exported'], correctIndex: 1, explanation: '15 carbons (5 G3P × 3C) must stay inside the cycle to reform 3 × 5C RuBP acceptors using 3 ATP via PRK.' },
  ],
  visualReference: {
    environmentTitle: 'Chloroplast Stroma Cyclic Track',
    spatialLayout: 'Three-phase circular cycle positioned in the aqueous Stroma adjacent to thylakoid grana.',
    directionalFlow: 'Phase 1 Fixation (RuBP + CO₂ → 3-PGA) → Phase 2 Reduction (ATP+NADPH → G3P, 1 exits) → Phase 3 Regeneration (5 G3P + 3 ATP → 3 RuBP).',
    keyVisualCues: ['RuBisCO Mg²⁺ active complex', '6 ATP + 6 NADPH Reduction block', '5 G3P → 3 RuBP carbon shuffling'],
    imageUrl: '/images/pathways/12-calvin.jpg',
  },
  simplificationScope: 'Combines the 11 pentose-phosphate shuffling enzymes of Phase 3 into the committed PRK/Regeneration stage.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.taiz, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_STROMA],
  stages: [
    { id: 'cal-s1', order: 1, name: '1. Carbon Fixation (RuBisCO Carboxylation)', compartmentName: 'Stroma', summary: '3 RuBP (5C) + 3 CO₂ cleave to 6 × 3-PGA (3C).', cameraPos: [0.8, 3.2, 5.4], cameraTarget: [1.5, 0.2, -0.5], netYieldBadge: '6 × 3-PGA' },
    { id: 'cal-s2', order: 2, name: '2. Reduction to Triose Phosphate (6 ATP + 6 NADPH)', compartmentName: 'Stroma', summary: '6 × 3-PGA → 6 G3P; 1 net G3P exits toward Sucrose/Starch.', cameraPos: [3.2, 3.2, 5.4], cameraTarget: [2.8, 0.2, 0.4], netYieldBadge: '1 Net G3P Exported' },
    { id: 'cal-s3', order: 3, name: '3. RuBP Acceptor Regeneration (3 ATP)', compartmentName: 'Stroma', summary: '5 × G3P (15C) rearrange into 3 × RuBP (15C) via PRK.', cameraPos: [1.8, 3.2, 5.4], cameraTarget: [1.8, 0.2, 0.6], netYieldBadge: '3 RuBP Restored' },
  ],
  metabolites: [
    { id: 'cal-rubp', name: 'Ribulose-1,5-Bisphosphate (3× 5C)', shortLabel: '3× RuBP (5C)', formula: 'C₅H₈O₁₁P₂⁴⁻', carbonCount: 5, stageId: 'cal-s1', compartmentId: 'stroma', role: 'substrate', bioFunction: 'CO₂ acceptor sugar-bisphosphate.', reactionRoleSummary: 'Carboxylated by RuBisCO.', position: [1.2, 0.35, -0.8], shapeHint: 'ring', color: '#78977D' },
    { id: 'cal-pga', name: '3-Phosphoglycerate (6× 3C)', shortLabel: '6× 3-PGA', formula: 'C₃H₄O₇P³⁻', carbonCount: 3, stageId: 'cal-s1', compartmentId: 'stroma', role: 'intermediate', bioFunction: 'First stable C3 photosynthesis product.', reactionRoleSummary: 'Phosphorylated & reduced.', position: [3.2, 0.35, -0.7], shapeHint: 'triose', color: '#B58261' },
    { id: 'cal-g3p', name: 'Glyceraldehyde-3-Phosphate (6× 3C)', shortLabel: '6× G3P (1 Net)', formula: 'C₃H₅O₆P²⁻', carbonCount: 3, stageId: 'cal-s2', compartmentId: 'stroma', role: 'product', bioFunction: 'High-energy triose building glucose & RuBP.', reactionRoleSummary: '1 exits, 5 regenerate RuBP.', position: [3.4, 0.35, 0.9], shapeHint: 'triose', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-cal-rubisco', name: 'RuBisCO (Ribulose-1,5-Bisphosphate Carboxylase/Oxygenase)', shortLabel: 'RuBisCO', ecOrFamily: 'EC 4.1.1.39', stageId: 'cal-s1', compartmentId: 'stroma', functionDesc: 'Most abundant protein on Earth (~50% leaf soluble protein); fixes CO₂ onto RuBP.', position: [2.2, 0.05, -0.9], color: '#78977D' },
    { id: 'enz-cal-gapdh', name: 'Stromal PGK & NADPH-GAPDH', shortLabel: 'PGK / GAPDH', ecOrFamily: 'EC 2.7.2.3 / 1.2.1.13', stageId: 'cal-s2', compartmentId: 'stroma', functionDesc: 'Consumes 6 ATP + 6 NADPH to reduce 6 3-PGA into 6 G3P.', position: [3.6, 0.05, 0.1], color: '#718C9B' },
    { id: 'enz-cal-prk', name: 'Transketolase / Phosphoribulokinase (PRK)', shortLabel: 'Regeneration PRK', ecOrFamily: 'EC 2.7.1.19', stageId: 'cal-s3', compartmentId: 'stroma', functionDesc: 'Shuffles 5× C3 → 3× C5 Ru5P and phosphorylates to RuBP with 3 ATP.', position: [1.6, 0.05, 0.45], color: '#B58261' },
  ],
  steps: [
    { id: 'cal-step-1', stageId: 'cal-s1', title: 'Carboxylation by RuBisCO', equationText: '3 RuBP + 3 CO₂ + 3 H₂O → 6 × 3-PGA', reactantIds: ['cal-rubp'], productIds: ['cal-pga'], enzymeId: 'enz-cal-rubisco', cofactorsIn: ['3 CO₂', 'Mg²⁺'], deltaGNote: 'ΔG°′ = -35.1 kJ/mol per CO₂ via unstable 2-carboxy-3-keto intermediate', l1: 'RuBisCO grabs CO₂ out of leaf air and snaps each 5C RuBP into two 3C molecules.', l2: 'Notice RuBisCO acts slowly (~3 CO₂/s per active site), requiring massive enzyme levels in the stroma.', l3: 'Competes with O₂ (photorespiration → phosphoglycolate), which is minimized in C4 bundle-sheath & CAM temporal pumps.', l4: 'Lys-201 carbamylation by nonsubstrate CO₂ + Mg²⁺ is mandatory for catalysis.' },
    { id: 'cal-step-2', stageId: 'cal-s2', title: 'Reduction of 3-PGA → G3P (6 ATP + 6 NADPH)', equationText: '6 × 3-PGA + 6 ATP + 6 NADPH → 6 G3P + 6 ADP + 6 NADP⁺ + 6 Pᵢ', reactantIds: ['cal-pga'], productIds: ['cal-g3p'], enzymeId: 'enz-cal-gapdh', cofactorsIn: ['6 ATP', '6 NADPH'], cofactorsOut: ['6 ADP', '6 NADP⁺'], deltaGNote: 'Reverses glycolytic GAPDH/PGK step inside stroma using NADPH', l1: 'ATP & NADPH from solar light power upgrade 3-PGA into sugar G3P.', l2: 'One of every 6 G3P molecules leaves the cycle as net sugar output.', l3: 'Two net G3P molecules export via the Triose-P/Pᵢ antiporter for cytosol sucrose or stay inside to form chloroplastic starch.', l4: 'Requires light-driven stromal pH ~8.0 and Mg²⁺ to stay fully active.' },
    { id: 'cal-step-3', stageId: 'cal-s3', title: '5 G3P (15C) → 3 RuBP (15C) Regeneration', equationText: '5 G3P + 3 ATP → 3 RuBP + 3 ADP + 2 Pᵢ', reactantIds: ['cal-g3p'], productIds: ['cal-rubp'], enzymeId: 'enz-cal-prk', cofactorsIn: ['3 ATP'], cofactorsOut: ['3 ADP'], deltaGNote: 'Completes exact 9 ATP + 6 NADPH stoichiometry', l1: 'Five 3-carbon sugars rearrange using 3 ATP back into three 5-carbon RuBP acceptors so the cycle never runs dry.', l2: 'Sedoheptulose-1,7-bisphosphatase (SBPase) and PRK serve as irreversible kinetic valves.', l3: 'Total energy per CO₂ fixed is strictly 3 ATP + 2 NADPH (= 18 ATP + 12 NADPH per C₆H₁₂O₆).', l4: 'Inhibition of PRK by night thioredoxin oxidation avoids futile ATP burning.' },
  ],
});

export const PHOTOSYNTHESIS_SUITE_PATHWAYS: PathwayDefinition[] = [
  PHOTOSYNTHESIS_OVERVIEW_PATHWAY,
  LIGHT_REACTIONS_PATHWAY,
  PSII_PHOTOLYSIS_PATHWAY,
  PHOTOSYNTHETIC_ETC_PATHWAY,
  PSI_NADPH_PATHWAY,
  CALVIN_CYCLE_PATHWAY,
];
