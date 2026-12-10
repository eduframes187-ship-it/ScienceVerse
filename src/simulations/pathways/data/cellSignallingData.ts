import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_EXT = { id: 'extracellular' as const, name: 'Extracellular Space / Endocrine Milieu', role: 'Hormones, growth factors, cytokines, and death ligands diffuse onto plasma membrane receptors.', color: '#4A5F6B' };
const COMP_PM = { id: 'plasma-membrane' as const, name: 'Plasma Membrane Phospholipid Bilayer', role: 'Barrier carrying transmembrane GPCRs, RTKs, Cytokine-JAKs, ion channels, and PIP₂/PIP₃.', color: '#465763' };
const COMP_CYT = { id: 'cytoplasm' as const, name: 'Intracellular Signalosome Cytosol', role: 'Amplifies second messengers (cAMP, IP₃, Ca²⁺) and phosphorylation cascades.', color: '#2A323A' };
const COMP_NUC = { id: 'nucleus' as const, name: 'Nucleus / Target Organelle', role: 'Transcriptional promoters, metabolic effectors, or intrinsic mitochondrial apoptosome.', color: '#58516B' };

// 32. INSULIN SIGNALLING PATHWAY
export const INSULIN_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 32,
  id: 'insulin-signalling-3d',
  name: 'Insulin Signalling Pathway (Fed Anabolic Cascade)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'Insulin + α₂β₂ IR → pTyr-IRS1 → PI3K (PIP₂ → PIP₃) → PDK1 / Akt → GLUT4 + Glycogen Synthase + mTORC1',
  inputsSummary: ['Pancreatic β-Cell Insulin', 'Disulfide α₂β₂ Insulin Receptor (Pre-Dimerized RTK)', 'ATP & Membrane PIP₂'],
  outputsSummary: ['GLUT4 Vesicle Translocation to Membrane (Glucose Uptake)', 'GSK3β Inhibition → Glycogen Synthase ON', 'Lipogenesis & mTORC1 Protein Synthesis'],
  biologicalImportance: 'Master anabolic endocrine broadcast telling skeletal muscle, adipose tissue, and liver to uptake glucose, store glycogen/lipids, and halt gluconeogenesis.',
  regulationSummary: ['PTEN lipid phosphatase strips 3\'-phosphate off PIP₃ → PIP₂; PTP1B dephosphorylates Insulin Receptor; chronic Ser-phosphorylation of IRS-1 drives insulin resistance.'],
  clinicalRelevance: ['Type 1 Diabetes lacks Insulin ligand; Type 2 Diabetes involves post-receptor IRS-1/PI3K/Akt resistance, hyperinsulinemia, and impaired GLUT4 trafficking.'],
  commonMisconceptions: [{ myth: 'Insulin enters inside muscle and fat cells to unlock glucose transporters itself.', reality: 'Insulin NEVER enters the cell to open glucose — it binds extracellular α-subunits of the pre-dimerized receptor, triggering intracellular tyrosine phosphorylation and Akt vesicular GLUT4 exocytosis!' }],
  quizQuestions: [
    { id: 'ins-q1', question: 'What membrane phospholipid second messenger created by PI3K anchors PDK1 and Akt (PKB) at the plasma membrane?', options: ['Cyclic AMP (cAMP)', 'Phosphatidylinositol-3,4,5-trisphosphate (PIP₃)', 'Inositol trisphosphate (IP₃)'], correctIndex: 1, explanation: 'PI3K phosphorylates PIP₂ at the 3\'-OH to generate PIP₃, recruiting Pleckstrin-Homology (PH) domains of PDK1 & Akt.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane Insulin RTK → PIP₃ → Akt Cytoplasmic Metabolic Switch',
    spatialLayout: 'Extracellular Insulin binds membrane α₂β₂ IR dimer → cytoplasmic IRS-1/PI3K sparks PIP₃ on inner leaflet → Akt triggers GLUT4 vesicles, GSK3β/Glycogen Synthase, and FOXO repression.',
    directionalFlow: 'Insulin → α₂β₂ IR Auto-pTyr → IRS-1 → PI3K (PIP₂→PIP₃) → PDK1+mTORC2 → Akt → GLUT4 / GSK3β(-) / PDE3B / mTORC1.',
    keyVisualCues: ['Pre-dimerized disulfide α₂β₂ receptor', 'Inner-leaflet PIP₃ lipid cluster', 'Akt hub orchestrating uptake & storage'],
  },
  simplificationScope: 'Highlights the canonical metabolic IRS-1 → PI3K → Akt arm alongside Shc/MAPK mitogenic branch note.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.alberts],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'ins-s1', order: 1, name: '1. Receptor Autophosphorylation, IRS-1 & PI3K → PIP₃', compartmentName: 'Membrane', summary: 'Insulin stabilizes active kinase dimer; IR phosphorylates IRS-1 docking p85/p110 PI3K.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'PIP₂ → PIP₃ Anchor' },
    { id: 'ins-s2', order: 2, name: '2. PDK1/Akt Metabolic Switch → GLUT4, Glycogen & mTORC1', compartmentName: 'Cytosol / Target', summary: 'Akt phosphorylates AS160 (GLUT4 vesicle fusion), GSK3β (unlocks Glycogen Synthase), and PDE3B.', cameraPos: [1.6, 1.5, 4.8], cameraTarget: [1.5, -0.2, 0], netYieldBadge: 'Glucose Uptake + Anabolism' },
  ],
  metabolites: [
    { id: 'in-lig', name: 'Insulin Hormone (51-aa Polypeptide)', shortLabel: 'Insulin', formula: 'A/B Chains (S–S)', stageId: 'ins-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Secreted when blood glucose >5 mM.', reactionRoleSummary: 'Binds extracellular IR α-subunits.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#9BB59F' },
    { id: 'in-pip3', name: 'PIP₃ Lipid Anchor (Inner Leaflet)', shortLabel: 'PIP₃ Anchor', formula: 'PI(3,4,5)P₃', stageId: 'ins-s1', compartmentId: 'plasma-membrane', role: 'second-messenger', bioFunction: 'Membrane docking pad for PH-domain kinases PDK1 & Akt.', reactionRoleSummary: 'Cleared by PTEN tumor suppressor.', position: [0.2, 1.05, 0.4], shapeHint: 'lipid-vesicle', color: '#B58261' },
    { id: 'in-glut4', name: 'GLUT4 Glucose Transport & Glycogen Storage', shortLabel: 'GLUT4 / Anabolism', formula: 'GS ON · PEPCK OFF', stageId: 'ins-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Exocytoses GLUT4 vesicles into muscle/adipose membranes & activates PP1/GS.', reactionRoleSummary: 'Drops systemic blood glucose.', position: [3.4, -0.55, -0.2], shapeHint: 'macromolecule', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-in-ir', name: 'Insulin Receptor (α₂β₂ RTK) + IRS-1 + PI3K', shortLabel: 'IR / IRS-1 / PI3K', ecOrFamily: 'EC 2.7.10.1 / 2.7.1.137', stageId: 'ins-s1', compartmentId: 'plasma-membrane', functionDesc: 'Trans-autophosphorylates β-subunits, phosphorylates IRS-1 YXXM motifs, activating PI3K.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#78977D' },
    { id: 'enz-in-akt', name: 'PDK1 & Akt (Protein Kinase B) Master Node', shortLabel: 'PDK1 / Akt (PKB)', ecOrFamily: 'EC 2.7.11.1', stageId: 'ins-s2', compartmentId: 'cytoplasm', functionDesc: 'Activated at PIP₃; triggers GLUT4 exocytosis (via AS160), PP1/GS activation, and PDE3B.', position: [1.3, 0.05, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'in-step-1', stageId: 'ins-s1', title: 'Disulfide RTK Trans-Autophosphorylation → IRS-1 → PIP₃', equationText: 'Insulin + IR(α₂β₂) → pTyr-IR → pTyr-IRS1·PI3K → PIP₂ + ATP → PIP₃ + ADP', reactantIds: ['in-lig'], productIds: ['in-pip3'], enzymeId: 'enz-in-ir', cofactorsIn: ['ATP', 'Mg²⁺', 'Membrane PIP₂'], deltaGNote: 'Covalent RTK receptor oligomer is already disulfide-linked prior to hormone arrival', l1: 'Insulin plugs into its membrane antenna, adding phosphate tags that turn on PI3K at the inner membrane.', l2: 'PI3K generates membrane-embedded PIP₃ while IRS-1 acts as a multi-site intracellular docking scaffold.', l3: 'PTEN reverses PI3K; loss of PTEN drives unrestrained oncogenic Akt survival!', l4: 'Brain & liver GLUT1/GLUT2 are insulin-independent, whereas muscle & fat GLUT4 strictly require insulin (or exercise AMPK).' },
    { id: 'in-step-2', stageId: 'ins-s2', title: 'Akt Orchestration: GLUT4 Exocytosis, GS ON & FOXO Repression', equationText: 'Akt(pThr308/pSer473) → p-AS160 (GLUT4 ↑) + p-GSK3β (Glycogen ↑) + p-FOXO (GNG Genes ↓)', reactantIds: ['in-pip3'], productIds: ['in-glut4'], enzymeId: 'enz-in-akt', cofactorsIn: ['mTORC2 (Ser473)', 'ATP'], deltaGNote: 'One signal triggers uptake, storage, lipogenesis & shuts off gluconeogenesis + lipolysis', l1: 'Akt dispatches vesicles full of GLUT4 sugar doors to the cell surface and switches on glycogen & fat storage.', l2: 'By phosphorylating & INHIBITING GSK3β, Akt stops GSK3β from silencing Glycogen Synthase while PP1 activates it.', l3: 'Phosphorylating FOXO1 locks gluconeogenic genes (PEPCK, G6Pase) out in the cytoplasm.', l4: 'Akt also stimulates PDE3B, destroying cAMP to shut down adipocyte lipolysis rapidly.' },
  ],
});

// 33. GLUCAGON SIGNALLING PATHWAY
export const GLUCAGON_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 33,
  id: 'glucagon-signalling-3d',
  name: 'Glucagon Signalling Pathway (Fasting Catabolic Cascade)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'Glucagon + Hepatic GCGR (Gs) → Adenylyl Cyclase (ATP → cAMP) → PKA → Glycogenolysis ↑ + GNG ↑ + Glycolysis ↓',
  inputsSummary: ['Pancreatic α-Cell Glucagon (Low Blood Glucose)', 'Hepatocyte 7-TM Glucagon GPCR (GCGR)', 'ATP'],
  outputsSummary: ['Massively Elevated Hepatic cAMP & Active PKA', 'Phosphorylase Kinase & Phosphorylase a ON (Glucose Export)', 'PFK-2 Inhibition / FBPase-2 Activation → Gluconeogenesis ON'],
  biologicalImportance: 'Protects brain neurons from lethal fasting hypoglycemia by rapidly shifting liver from glucose consumer to systemic glucose exporter.',
  regulationSummary: ['Phosphodiesterase (PDE) degrades cAMP → 5\'-AMP; intrinsic Gsα GTPase timer + β-arrestin terminate receptor signaling; Insulin PDE3B antagonizes glucagon!'],
  clinicalRelevance: ['Exogenous emergency Glucagon injection rescues severe hypoglycemia within minutes by spiking hepatic cAMP-driven glycogenolysis.'],
  commonMisconceptions: [{ myth: 'Glucagon raises blood sugar by acting heavily inside skeletal muscle.', reality: 'Skeletal myocytes LACK Glucagon receptors! Muscle relies on Epinephrine for sympathetic fight-or-flight glycogen breakdown — Glucagon targets primarily Liver!' }],
  quizQuestions: [
    { id: 'glc-q1', question: 'How does Glucagon PKA phosphorylation simultaneously stop Liver Glycolysis and accelerate Gluconeogenesis via the tandem enzyme PFK-2 / FBPase-2?', options: ['It breaks down glucose directly', 'PKA turns OFF PFK-2 and turns ON FBPase-2, collapsing Fructose-2,6-BP concentration', 'It removes PFK-1 from hepatocytes'], correctIndex: 1, explanation: 'When PKA drops F2,6BP, PFK-1 loses its potent allosteric activator while FBPase-1 loses its allosteric inhibitor!' },
  ],
  visualReference: {
    environmentTitle: 'Hepatic Membrane GCGR → cAMP Amplification → PKA Nuclear/Cytosol Targets',
    spatialLayout: 'Extracellular Glucagon activates 7-TM GCGR–Gsα on bilayer → Adenylyl Cyclase floods Cytosol with cAMP → PKA activates Phosphorylase & nuclear CREB.',
    directionalFlow: 'Glucagon → GCGR → Gsα·GTP → Adenylyl Cyclase (cAMP) → PKA Catalytic Subunits → Phosphorylase a (Glycogen↑) + CREB (PEPCK↑) + PK/PFK-2 OFF.',
    keyVisualCues: ['7-TM GCGR + Gsα GTP exchange', 'Red-amber cAMP burst amplification', 'CREB nuclear transcription'],
  },
  simplificationScope: 'Illustrates classical Gsα → cAMP → PKA liver cascades governing glycogenolysis, gluconeogenesis, and ketogenesis.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.lehninger, SCIENTIFIC_REFERENCE_LIBRARY.hall],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'glc-s1', order: 1, name: '1. GCGR Activation, Gsα·GTP Exchange & cAMP Surge', compartmentName: 'Membrane', summary: 'Glucagon converts GCGR into a GEF loading GTP onto Gsα, activating Adenylyl Cyclase.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'ATP → 100s of cAMP' },
    { id: 'glc-s2', order: 2, name: '2. PKA Release: Glycogenolysis ↑, Glycolysis ↓ & CREB GNG ↑', compartmentName: 'Cytosol / Nucleus', summary: '4 cAMP molecules free PKA catalytic subunits to phosphorylate Phosphorylase Kinase, PFK-2/FBPase-2, Pyruvate Kinase & CREB.', cameraPos: [1.8, 1.5, 4.8], cameraTarget: [1.8, -0.3, 0], netYieldBadge: 'Hepatic Blood Glucose Export' },
  ],
  metabolites: [
    { id: 'gl-lig', name: 'Glucagon Hormone (29-aa Peptide)', shortLabel: 'Glucagon', formula: 'Fasting Hormone', stageId: 'glc-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Released when blood glucose drops <4 mM.', reactionRoleSummary: 'Activates Hepatocyte GCGR.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#B97C72' },
    { id: 'gl-camp', name: 'Cyclic AMP (cAMP Second Messenger)', shortLabel: 'cAMP Amplified', formula: 'C₁₀H₁₂N₅O₆P', stageId: 'glc-s1', compartmentId: 'cytoplasm', role: 'second-messenger', bioFunction: 'Diffusible amplifier activating PKA.', reactionRoleSummary: 'Hydrolyzed to 5\'-AMP by PDE.', position: [0.0, 0.65, 0.25], shapeHint: 'ring', color: '#D1A284' },
    { id: 'gl-export', name: 'CREB GNG Transcripts + Exported Glucose', shortLabel: 'GNG + Glucose ↑', formula: 'Blood Glycemia', stageId: 'glc-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Restores euglycemia between meals & overnight.', reactionRoleSummary: 'Phosphorylase a ON, Glycogen Synthase OFF.', position: [3.4, -0.55, -0.2], shapeHint: 'hexose', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-gl-ac', name: 'Glucagon GPCR (GCGR) → Gsα → Adenylyl Cyclase', shortLabel: 'GCGR / Gs / AC', ecOrFamily: 'Class B GPCR / EC 4.6.1.1', stageId: 'glc-s1', compartmentId: 'plasma-membrane', functionDesc: 'Receptor acts as GEF for Gsα·GTP activating membrane Adenylyl Cyclase.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#B97C72' },
    { id: 'enz-gl-pka', name: 'Protein Kinase A (PKA R₂C₂ → 2 Active C)', shortLabel: 'PKA (R₂C₂ → C)', ecOrFamily: 'EC 2.7.11.11', stageId: 'glc-s2', compartmentId: 'cytoplasm', functionDesc: 'Coordinated catabolic Ser/Thr kinase turning ON Glycogenolysis + GNG + β-Oxidation.', position: [1.4, 0.05, 0], color: '#B58261' },
  ],
  steps: [
    { id: 'gl-step-1', stageId: 'glc-s1', title: 'GCGR GPCR Trigger & Enzymatic cAMP Signal Amplification', equationText: 'Glucagon + GCGR + Gsα·GDP → Gsα·GTP + AC  |  ATP → cAMP + PPᵢ', reactantIds: ['gl-lig'], productIds: ['gl-camp'], enzymeId: 'enz-gl-ac', cofactorsIn: ['GTP', 'ATP', 'Mg²⁺'], deltaGNote: 'One hormone activates multiple Gs proteins; each Adenylyl Cyclase generates ~100s cAMP/s', l1: 'Low blood sugar prompts Glucagon to dock on liver receptors, flooding the cytoplasm with cAMP alarms.', l2: 'Removing PKA inhibition by R₂ regulatory subunits requires cooperative binding of 4 cAMP molecules.', l3: 'Notice skeletal muscle stays immune to Glucagon so exercising muscle never wastes glycogen for mild fasting!', l4: 'GTP hydrolysis (~sec–min) turns Gsα back off cleanly unless blocked by Cholera toxin.' },
    { id: 'gl-step-2', stageId: 'glc-s2', title: 'Reciprocal PKA Liver Control (Glycogenolysis + GNG ↑)', equationText: 'Active PKA → Phos Kinase (+) · GS (-) · PFK-2 (-) · FBPase-2 (+) · Liver PK (-) · CREB (+)', reactantIds: ['gl-camp'], productIds: ['gl-export'], enzymeId: 'enz-gl-pka', cofactorsIn: ['ATP'], deltaGNote: 'Coordinated reciprocal switches eliminate wasteful hepatic futile cycles', l1: 'PKA throws multiple molecular switches simultaneously: freeing stored glucose and manufacturing new glucose.', l2: 'PKA also phosphorylates Liver Pyruvate Kinase (stopping PEP loss back to Pyruvate!) and nuclear CREB (boosting PEPCK transcription).', l3: 'Meanwhile phosphorylation shuts down Acetyl-CoA Carboxylase, triggering fast mitochondrial β-oxidation & ketogenesis.', l4: 'As blood glucose normalizes, Insulin reverses every single one of these steps.' },
  ],
});

// 34. GPCR SIGNALLING
export const GPCR_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 34,
  id: 'gpcr-signalling-3d',
  name: 'GPCR Signalling (7-TM Heterotrimeric G-Protein Switch)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'Ligand + 7-TM GPCR + Gα(GDP)βγ + GTP → Gα·GTP + Gβγ (Effector Switch) → RGS Hydrolysis → Gα·GDP',
  inputsSummary: ['~800 Human Receptors Sensing Photons, Odors, Neurotransmitters & Hormones', 'Heterotrimeric Gαβγ + GTP'],
  outputsSummary: ['Gs → cAMP ↑  |  Gi → cAMP ↓  |  Gq → PLCβ (IP₃ + Ca²⁺ + DAG/PKC)', 'Free Gβγ Signaling (e.g. GIRK K⁺ Channels)'],
  biologicalImportance: 'Largest receptor superfamily in the human genome (~35% of all FDA-approved pharmaceuticals act directly on GPCRs!).',
  regulationSummary: ['GRK phosphorylates activated GPCR tails → β-arrestin sterically uncouples G-proteins and initiates clathrin endocytosis (desensitization/resensitization)!', 'RGS proteins act as GAPs accelerating intrinsic Gα GTPase off-rate >100-fold.'],
  clinicalRelevance: ['Cholera toxin ADP-ribosylates Gsα Arg-201 locking GTP ON (deadly osmotic cAMP-CFTR diarrhea); Pertussis toxin locks Giα GDP-bound (suppressing Gi inhibition).'],
  commonMisconceptions: [{ myth: 'A GPCR hydrolyzes GTP directly to make energy for the signal.', reality: 'The 7-TM receptor acts as a NON-ENZYMATIC Guanine Nucleotide Exchange Factor (GEF) — GTP binds Gα spontaneously simply because cytosol [GTP] is ~10× higher than [GDP]!' }],
  quizQuestions: [
    { id: 'gp-q1', question: 'How do Cholera Toxin and Pertussis Toxin hijack GPCR Gα subunits differently?', options: ['Both stimulate cAMP hydrolysis', 'Cholera locks Gsα GTP-ON (cAMP surges); Pertussis locks Giα GDP-OFF (preventing Gi inhibition of AC)', 'Both target Nuclear Receptors'], correctIndex: 1, explanation: 'Both microbial toxins ADP-ribosylate different Gα residues, forcing persistent pathophysiological cAMP elevation.' },
  ],
  visualReference: {
    environmentTitle: '7-Transmembrane GPCR + Membrane Gαβγ + Dual Second-Messenger Effectors',
    spatialLayout: 'Lipid bilayer embeds 7-helix GPCR next to anchored Gαβγ trimer that splits into Gα·GTP (activating AC or PLCβ) and Gβγ, terminated by RGS & β-arrestin.',
    directionalFlow: 'Ligand → 7-TM Conformational Shift (TM6 swing) → GDP Release / GTP Load → Gα·GTP + Gβγ Effectors → RGS GAP + GRK/β-Arrestin Off.',
    keyVisualCues: ['7-TM serpentine transmembrane helices', 'Dissociating Gα·GTP vs Gβγ dimer', 'Gs/Gi (AC) vs Gq (PLCβ) branch tracks'],
  },
  simplificationScope: 'Unifies Gs, Gi, and Gq signaling outputs alongside canonical GRK/β-arrestin desensitization.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT],
  stages: [
    { id: 'gp-s1', order: 1, name: '1. 7-TM GEF Activation & Gα·GTP / Gβγ Dissociation', compartmentName: 'Plasma Membrane', summary: 'Ligand tilts TM helices, popping GDP out so abundant GTP binds Gα.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'Active Gα·GTP + Gβγ' },
    { id: 'gp-s2', order: 2, name: '2. Effector Amplification (AC / PLCβ) & RGS / β-Arrestin Reset', compartmentName: 'Inner Membrane / Cytosol', summary: 'Gs/Gi tune AC cAMP while Gq activates PLCβ (IP₃+DAG) until RGS hydrolyzes GTP and β-arrestin desensitizes.', cameraPos: [1.6, 1.5, 4.8], cameraTarget: [1.5, 0.2, 0], netYieldBadge: 'Rapid Switch + Reset' },
  ],
  metabolites: [
    { id: 'gp-lig', name: 'GPCR Agonist (Photon, Epinephrine, Glucagon, Odorant)', shortLabel: 'GPCR Ligand', formula: 'Diverse Agonists', stageId: 'gp-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Extracellular agonist stabilizing active TM6 conformation.', reactionRoleSummary: 'Triggers receptor GEF activity.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#82799B' },
    { id: 'gp-gtp', name: 'Active Gα·GTP + Dissociated Gβγ', shortLabel: 'Gα·GTP + Gβγ', formula: 'Molecular Timer', stageId: 'gp-s1', compartmentId: 'plasma-membrane', role: 'intermediate', bioFunction: 'Bifunctional membrane signaling hubs.', reactionRoleSummary: 'Both Gα·GTP and Gβγ regulate downstream effectors.', position: [0.0, 1.05, 0.25], shapeHint: 'carrier', color: '#B58261' },
    { id: 'gp-msg', name: 'Second Messengers (cAMP or IP₃ / DAG / Ca²⁺)', shortLabel: 'cAMP / IP₃ / DAG', formula: 'Amplified Signal', stageId: 'gp-s2', compartmentId: 'cytoplasm', role: 'second-messenger', bioFunction: 'Activates PKA, PKC, CaMKII, or opens ion channels.', reactionRoleSummary: 'Reset rapidly via RGS & PDE.', position: [3.2, -0.3, 0], shapeHint: 'ring', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-gp-rec', name: '7-TM GPCR & Gαβγ Trimer', shortLabel: '7-TM GPCR (GEF)', ecOrFamily: 'Class A/B/C/F GPCRs', stageId: 'gp-s1', compartmentId: 'plasma-membrane', functionDesc: 'Spans bilayer 7 times; extracellular ligand tilts cytoplasmic loop to catalyze GDP→GTP swap on Gα.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#82799B' },
    { id: 'enz-gp-eff', name: 'Adenylyl Cyclase / PLCβ + RGS GAP & GRK/β-Arrestin', shortLabel: 'AC / PLCβ / RGS', ecOrFamily: 'Effector & Reset Triad', stageId: 'gp-s2', compartmentId: 'cytoplasm', functionDesc: 'Generates second messengers until RGS accelerates GTP→GDP+Pᵢ timer reset.', position: [1.5, 0.15, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'gp-step-1', stageId: 'gp-s1', title: 'TM6 Conformational Swing & Nucleotide Swap (GDP → GTP)', equationText: 'Ligand + GPCR + Gα·GDP·Gβγ + GTP → Gα·GTP + Gβγ + GDP', reactantIds: ['gp-lig'], productIds: ['gp-gtp'], enzymeId: 'enz-gp-rec', cofactorsIn: ['GTP'], cofactorsOut: ['GDP'], deltaGNote: 'Receptor never consumes ATP; GEF triggers passive mass-action GTP exchange', l1: 'When a signal clicks onto the 7-loop membrane antenna, an attached G-protein drops old GDP and grabs fresh GTP.', l2: 'GTP binding flips Switch I & II loops inside Gα, snapping Gα away from Gβγ so both expose effector surfaces.', l3: 'Because one active GPCR survives long enough to load dozens of G-proteins, signal gain begins right at the bilayer.', l4: 'β-Arrestin simultaneously can scaffold alternative ERK cascades during endocytosis!' },
    { id: 'gp-step-2', stageId: 'gp-s2', title: 'Gs/Gi/Gq Downstream Branching & RGS Timer Off-Switch', equationText: 'Gsα→AC(cAMP ↑) | Giα→AC(cAMP ↓) | Gqα→PLCβ(IP₃+DAG) → RGS(GTP → GDP + Pᵢ)', reactantIds: ['gp-gtp'], productIds: ['gp-msg'], enzymeId: 'enz-gp-eff', cofactorsIn: ['ATP or Membrane PIP₂', 'RGS GAP'], deltaGNote: 'Intrinsic Gα GTPase timer + RGS acceleration prevent toxic permanent activation', l1: 'Depending on its Gα family, the switch turns cAMP up (Gs), turns cAMP down (Gi), or releases Calcium (Gq) before snapping itself off.', l2: 'Cardiac ACh muscarinic M2 Giβγ directly opens K⁺ channels (GIRK) slowing heart rate within milliseconds!', l3: 'Retinal Transducin (Gt) activates cGMP PDE inside rods/cones in dim light vision.', l4: 'Long agonist exposure phosphorylates GPCR C-tail via GRK so β-arrestin docks & internalizes the receptor.' },
  ],
});

// 35. RECEPTOR TYROSINE KINASE SIGNALLING
export const RTK_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 35,
  id: 'rtk-signalling-3d',
  name: 'Receptor Tyrosine Kinase (RTK) Signalling',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: '2 Growth Factor + 2 RTK Monomers + ATP → Phospho-Tyr RTK Dimer → SH2/PTB Scaffold Complex',
  inputsSummary: ['Growth Factors (EGF, PDGF, VEGF, NGF, FGF)', 'Single-Pass Transmembrane RTK Monomers', 'ATP'],
  outputsSummary: ['Recruited Multi-Branch Assembly: Ras-MAPK + PI3K-Akt + PLCγ-Ca²⁺ + Src', 'Proliferation, Survival & Angiogenesis Signals'],
  biologicalImportance: 'Translates extracellular mitogens and trophic growth cues directly across a single transmembrane helix into coordinated growth, motility, and differentiation.',
  regulationSummary: ['Protein Tyrosine Phosphatases (PTPs) erase pTyr marks; c-Cbl E3 ubiquitin ligase internalizes & targets activated RTKs to lysosomes.'],
  clinicalRelevance: ['HER2 (ErbB2) amplification in breast cancer targeted by Trastuzumab; BCR-ABL & EGFR mutations targeted by Imatinib / Gefitinib / Osimertinib kinase inhibitors!'],
  commonMisconceptions: [{ myth: 'A single ligand forces one single-pass RTK helix to twist ATP onto itself.', reality: 'A single α-helix CANNOT push twisting force across a fluid bilayer! RTKs MUST DIMERIZE (2 monomers brought together by dimeric ligand or receptor bridging) so each kinase domain TRANS-autophosphorylates its partner!' }],
  quizQuestions: [
    { id: 'rtk-q1', question: 'What conserved protein interaction module allows cytosolic effectors (Grb2, PI3K, PLCγ) to dock specifically onto phosphorylated tyrosines of an active RTK?', options: ['Helix-turn-helix DNA domain', 'SH2 (Src Homology 2) or PTB Domain', 'Calcium EF-hand'], correctIndex: 1, explanation: 'SH2 domains bind phosphotyrosine + specific flanking +1 to +3 residues with nanomolar specificity, turning the RTK tail into a programmable signaling hub.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane RTK Dimerization → Trans-pTyr Hub → Multi-SH2 Assembly',
    spatialLayout: 'Two monomeric RTKs snap into an active cross-phosphorylated dimer in the bilayer, recruiting cytosolic SH2 effectors (Grb2, p85-PI3K, PLCγ).',
    directionalFlow: 'Ligand → RTK Dimerization → Kinase Loop Trans-Autophosphorylation → pTyr Docking Hub → Ras-MAPK + PI3K-Akt + PLCγ Branches.',
    keyVisualCues: ['Paired single-pass α-helices forming dimer', 'Phosphorylated pTyr cytoplasmic docking tails', 'Three radiating SH2 effector branches'],
  },
  simplificationScope: 'Displays prototypic EGF/PDGF receptor dimerization rather than disulfide-linked pre-dimeric Insulin Receptor.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'rtk-s1', order: 1, name: '1. Ligand-Induced Dimerization & Activation-Loop Autophosphorylation', compartmentName: 'Membrane', summary: 'Monomers dimerize, releasing kinase autoinhibition via reciprocal tyrosine phosphorylation.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'Active Dimer Kinase' },
    { id: 'rtk-s2', order: 2, name: '2. SH2 Scaffold Recruitment → MAPK / PI3K / PLCγ Branches', compartmentName: 'Cytoplasm / Nucleus', summary: 'Flanking tail tyrosines recruit SH2 adaptors launching synchronized growth & survival pathways.', cameraPos: [1.6, 1.5, 4.8], cameraTarget: [1.5, 0.0, 0], netYieldBadge: 'Cell Growth · Survival' },
  ],
  metabolites: [
    { id: 'rk-gf', name: 'Growth Factor Dimer (EGF / PDGF / VEGF)', shortLabel: 'Growth Factor', formula: 'Paracrine Ligand', stageId: 'rtk-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Bridges extracellular domains of two RTK monomers.', reactionRoleSummary: 'Induces dimerization.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#718C9B' },
    { id: 'rk-ptail', name: 'Phospho-Tyrosine Docking Tail (SH2 Magnet)', shortLabel: 'pTyr Scaffold', formula: 'pY-X-X-Φ Motifs', stageId: 'rtk-s1', compartmentId: 'plasma-membrane', role: 'intermediate', bioFunction: 'Programmable docking array on cytosolic receptor tails.', reactionRoleSummary: 'Binds Grb2, PI3K, PLCγ.', position: [0.0, 1.05, 0.2], shapeHint: 'ring', color: '#D1A284' },
    { id: 'rk-eff', name: 'Multi-Pathway Output (MAPK / PI3K / PLCγ)', shortLabel: 'Proliferation / Survival', formula: 'SH2 Assembly', stageId: 'rtk-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Drives G1→S cell-cycle entry, anti-apoptosis, and actin migration.', reactionRoleSummary: 'Downregulated by PTPs & Cbl-lysosome degradation.', position: [3.2, -0.5, 0], shapeHint: 'macromolecule', color: '#82799B' },
  ],
  enzymes: [
    { id: 'enz-rk-dimer', name: 'RTK Dimer Catalytic Core (e.g. EGFR / PDGFR)', shortLabel: 'RTK Dimer', ecOrFamily: 'EC 2.7.10.1', stageId: 'rtk-s1', compartmentId: 'plasma-membrane', functionDesc: 'Monomer A phosphorylates Monomer B kinase activation loop & cytoplasmic pTyr motifs.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#718C9B' },
    { id: 'enz-rk-sh2', name: 'SH2 Docking Effectors (Grb2 / p85-PI3K / PLCγ)', shortLabel: 'SH2 Hub Effectors', ecOrFamily: 'SH2 / PTB Adaptors', stageId: 'rtk-s2', compartmentId: 'cytoplasm', functionDesc: 'Translate pTyr geometry into Ras-MAPK, PIP₃-Akt, and IP₃-Ca²⁺ cascades.', position: [1.4, 0.1, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'rk-step-1', stageId: 'rtk-s1', title: 'Dimerization & Trans-Autophosphorylation of Kinase Loop', equationText: 'Ligand + 2 RTK + n ATP → Phospho-RTK Dimer + n ADP', reactantIds: ['rk-gf'], productIds: ['rk-ptail'], enzymeId: 'enz-rk-dimer', cofactorsIn: ['ATP', 'Mg²⁺'], deltaGNote: 'Trans-phosphorylation removes steric activation-loop blockade (~100× catalytic surge)', l1: 'A growth signal brings two separate membrane receptors together so they switch each other ON by tagging tyrosines with ATP.', l2: 'First autophosphorylations in the activation loop boost kinase Vmax; subsequent tail phosphorylations build SH2 docking stations.', l3: 'Oncogenic EGFRvIII or ErbB2 overexpression triggers ligand-independent constitutive dimerization!', l4: 'ATP-competitive small-molecule "-tinibs" selectively block the RTK kinase pocket.' },
    { id: 'rk-step-2', stageId: 'rtk-s2', title: 'Coincident Recruitment of SH2 Adaptors & Lysosomal Attenuation', equationText: 'pTyr-RTK + Grb2 / PI3K / PLCγ → Coordinated Growth, Survival & Motility', reactantIds: ['rk-ptail'], productIds: ['rk-eff'], enzymeId: 'enz-rk-sh2', deltaGNote: 'Specific flanking residues adjacent to pTyr dictate which SH2 partners bind each RTK', l1: 'Multiple helper complexes snap onto those fresh phosphate tags at once, splitting the signal toward DNA division, survival, and movement.', l2: 'Notice SH2 domains ignore unphosphorylated tyrosines completely — providing razor-sharp zero-background signal gating.', l3: 'E3 ligase c-Cbl binds pTyr on active RTKs and ubiquitinates them for multivesicular body → lysosomal destruction.', l4: 'Cross-talk between PI3K survival and Ras proliferation protects cells against premature apoptosis during division.' },
  ],
});

// 36. MAPK / ERK SIGNALLING
export const MAPK_ERK_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 36,
  id: 'mapk-erk-3d',
  name: 'MAPK / ERK Signalling Cascade (Ras → Raf → MEK → ERK)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'pTyr-RTK → Grb2·SOS → Ras·GTP → Raf(MAPKKK) → MEK1/2(MAPKK) → ERK1/2(MAPK) → Nuclear c-Fos / Cyclin D1',
  inputsSummary: ['Active RTK pTyr', 'Adaptor Grb2 + GEF SOS', 'Membrane-Tethered Small GTPase Ras + ATP'],
  outputsSummary: ['Doubly Phosphorylated Active ERK1/2 (pThr/pTyr)', 'Nuclear Gene Transcription (Myc, Fos, Jun, Cyclin D1)', 'Cell Cycle G1→S Entry'],
  biologicalImportance: 'Conserved 3-kinase intracellular module converting analog extracellular mitogen intensity into switch-like ultrasensitive proliferative commitment.',
  regulationSummary: ['NF1 Neurofibromin acts as Ras-GAP accelerating Ras GTP hydrolysis!', 'MKP/DUSP dual-specificity phosphatases dephosphorylate ERK inside nucleus.'],
  clinicalRelevance: ['RAS mutations (~20–30% of all human cancers, esp. KRAS in pancreatic/colorectal) and BRAF V600E in melanoma lock Raf/MAPK permanently ON! Targeted by Vemurafenib/Trametinib/Sotorasib.'],
  commonMisconceptions: [{ myth: 'Ras itself is a kinase that phosphorylates Raf directly.', reality: 'Ras is a monomeric GTPase (NOT a kinase!); GTP-loaded Ras acts purely as a conformational ALLOSTERIC ACTIVATOR recruiting Raf to the plasma membrane!' }],
  quizQuestions: [
    { id: 'mk-q1', question: 'Which sequence accurately orders the 3-tier MAPK kinase cascade launched by active Ras·GTP?', options: ['ERK → MEK → Raf', 'Raf (MAPKKK Ser/Thr) → MEK (Dual-Specificity Thr/Tyr) → ERK (MAPK Ser/Thr)', 'SOS → JAK → STAT'], correctIndex: 1, explanation: 'Ras recruits Raf (MAP3K), which phosphorylates dual-specificity MEK (MAP2K), which activates ERK on its T-E-Y motif.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane Ras·GTP Anchor → Cytosol 3-Tier Raf–MEK–ERK Ladder → Nucleus',
    spatialLayout: 'Membrane RTK–Grb2–SOS activates farnesylated Ras·GTP at bilayer; cytosol scaffold KSR holds Raf → MEK → ERK cascade launching pERK dimers straight into the target Nucleus.',
    directionalFlow: 'pTyr-RTK → Grb2(SH2) + SOS → Ras·GTP → Raf → MEK → ERK → Nuclear Translocation → Elk1/Myc/Cyclin D1.',
    keyVisualCues: ['Membrane lipid-anchored Ras GTPase', 'Three-tier phosphorylation amplification ladder', 'Dimerized pERK entering target Nucleus'],
  },
  simplificationScope: 'Illustrates the canonical Ras → Raf → MEK1/2 → ERK1/2 proliferative cascade without scaffold JIP/KSR stoichiometry.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'mk-s1', order: 1, name: '1. Grb2–SOS Adaptor & Ras·GTP Switch Activation', compartmentName: 'Plasma Membrane', summary: 'Grb2 docks on RTK pTyr and brings SOS to swap GDP→GTP on membrane-anchored Ras.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'Active Ras·GTP Anchor' },
    { id: 'mk-s2', order: 2, name: '2. 3-Tier Cascade (Raf → MEK → ERK) & Nuclear Division Program', compartmentName: 'Cytosol → Nucleus', summary: 'Raf activates dual-specificity MEK1/2; doubly phosphorylated ERK enters nucleus activating Myc & Cyclin D1.', cameraPos: [1.8, 1.4, 4.8], cameraTarget: [1.8, -0.3, 0], netYieldBadge: 'G1→S Proliferation Genes' },
  ],
  metabolites: [
    { id: 'mk-ras', name: 'Membrane-Anchored Ras·GTP', shortLabel: 'Ras·GTP Switch', formula: 'Farnesylated GTPase', stageId: 'mk-s1', compartmentId: 'plasma-membrane', role: 'intermediate', bioFunction: 'Recruits & relieves autoinhibition of Raf at membrane.', reactionRoleSummary: 'Turned off by NF1 Ras-GAP.', position: [-1.0, 1.05, 0.25], shapeHint: 'carrier', color: '#B58261' },
    { id: 'mk-mek', name: 'Phospho-Raf → Dual-Specificity MEK1/2', shortLabel: 'Raf → MEK', formula: '3-Tier Kinase Bridge', stageId: 'mk-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Converts linear gradient into steep digital switch.', reactionRoleSummary: 'Phosphorylates ERK T-E-Y.', position: [1.0, 0.25, 0], shapeHint: 'ring', color: '#718C9B' },
    { id: 'mk-nuc', name: 'Nuclear Active ERK1/2 → Elk1 / Myc / Cyclin D1', shortLabel: 'Nuclear pERK1/2', formula: 'Mitogenic Output', stageId: 'mk-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Inactivates RB brake via Cyclin D1-CDK4/6.', reactionRoleSummary: 'Drives cell-cycle division.', position: [3.6, -0.6, -0.3], shapeHint: 'macromolecule', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-mk-sos', name: 'Grb2 (SH3-SH2-SH3) + SOS (Ras-GEF)', shortLabel: 'Grb2 / SOS', ecOrFamily: 'Adaptor & GEF Complex', stageId: 'mk-s1', compartmentId: 'plasma-membrane', functionDesc: 'Couples RTK pTyr directly to Ras GDP release & GTP loading.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#B58261' },
    { id: 'enz-mk-cascade', name: 'Raf (MAPKKK) → MEK1/2 (MAPKK) → ERK1/2 (MAPK)', shortLabel: 'Raf → MEK → ERK', ecOrFamily: '3-Tier Ser/Thr/Tyr Cascade', stageId: 'mk-s2', compartmentId: 'cytoplasm', functionDesc: 'Amplifies phosphorylation along scaffolded protein kinases to drive nuclear division.', position: [1.8, -0.1, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'mk-step-1', stageId: 'mk-s1', title: 'SH2–SH3 Grb2·SOS Recruitment & Ras Farnesyl Anchor Switch', equationText: 'pTyr-RTK + Grb2·SOS + Ras·GDP + GTP → Ras·GTP + GDP', reactantIds: ['mk-ras'], productIds: ['mk-mek'], enzymeId: 'enz-mk-sos', cofactorsIn: ['GTP', 'Membrane Farnesyl Anchor'], deltaGNote: 'Preventing Ras farnesylation stops Raf recruitment cleanly', l1: 'Adaptor Grb2 pulls SOS to the cell edge so membrane Ras swaps GDP for GTP and flips active.', l2: 'Unlike trimeric GPCR G-proteins, Ras is a small ~21 kDa monomeric switch requiring GAP helper (NF1) because its intrinsic GTPase is painfully slow.', l3: 'KRAS/NRAS/HRAS codon 12/13/61 mutations block the NF1 arginine finger from hydrolyzing GTP — causing permanent proliferative cancer firing.', l4: 'Active Ras·GTP dimerizes and activates Raf kinase directly.' },
    { id: 'mk-step-2', stageId: 'mk-s2', title: '3-Tier Raf → MEK → ERK Phosphorylation & Nuclear Entry', equationText: 'Raf(Ser/Thr) → pMEK(Dual Tyr/Thr) → ppERK(Thr/Tyr) → Nuclear TF Activation', reactantIds: ['mk-mek'], productIds: ['mk-nuc'], enzymeId: 'enz-mk-cascade', cofactorsIn: ['ATP'], deltaGNote: 'Multisite distributive phosphorylation yields ultrasensitive Hill-like ON threshold', l1: 'Three protein kinases relay and multiply the signal down a cytoplasmic bucket brigade straight into the Nucleus.', l2: 'ERK requires dual phosphorylation at Thr-Glu-Tyr exclusively by MEK1/2, filtering random noise before transiting nuclear pores.', l3: 'Inside the nucleus, pERK turns on Immediate Early Genes (c-Fos, c-Myc) and Cyclin D1.', l4: 'DUSP/MKP phosphatases plus pERK negative-feedback phosphorylation of SOS shut down the wave cleanly.' },
  ],
});

// 37. JAK-STAT SIGNALLING
export const JAK_STAT_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 37,
  id: 'jak-stat-3d',
  name: 'JAK–STAT Signalling (Direct Receptor-to-Nucleus Bypass)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'Cytokine + Receptor·JAK₂ + STAT + ATP → pTyr-STAT Dimer → Direct Nuclear Transcription',
  inputsSummary: ['Cytokines, Interferons (IFN), Erythropoietin (EPO), Prolactin, Growth Hormone', 'Receptors with NON-COVALENTLY Associated JAKs', 'Cytosolic STATs + ATP'],
  outputsSummary: ['SH2-Swapped Phospho-STAT Dimers', 'Direct Innate Immunity, Hematopoiesis & Acute-Phase Transcription'],
  biologicalImportance: 'Ultra-direct, fastest pathway connecting cell-surface cytokine receptors to nuclear chromatin transcription WITHOUT any intermediate second messengers or kinase ladders!',
  regulationSummary: ['SOCS proteins compete for receptor pTyr & ubiquitinate JAKs; PIAS blocks DNA binding in nucleus; SHP-1/2 PTPs dephosphorylate active complexes.'],
  clinicalRelevance: ['JAK2 V617F somatic mutation causes Polycythemia Vera (autonomous EPO signaling); oral JAK inhibitors ("-citinib": Ruxolitinib, Tofacitinib) treat autoimmune RA and myeloproliferative neoplasms!'],
  commonMisconceptions: [{ myth: 'Cytokine receptors possess intrinsic kinase catalytic domains inside their own polypeptide chains like RTKs.', reality: 'Cytokine receptors have ZERO kinase domains of their own — they constitutively hitch non-covalently to cytoplasmic Janus Kinases (JAK1/2/3/TYK2)!' }],
  quizQuestions: [
    { id: 'js-q1', question: 'What structural feature gives the JAK-STAT pathway its direct membrane-to-nucleus speed compared to GPCR or MAPK?', options: ['It dissolves the nuclear envelope', 'STAT transcription factors dock directly onto JAK-phosphorylated receptors, get tyrosine-phosphorylated, dimerize via reciprocal SH2–pTyr locks, and immediately enter the nucleus!', 'It acts via cAMP'], correctIndex: 1, explanation: 'STATs act simultaneously as signaling adaptor and sequence-specific nuclear transcription factor.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane Cytokine Receptor + Paired JAKs → Direct Nuclear STAT Dimer',
    spatialLayout: 'Cytokine dimerizes membrane receptor bringing non-covalent JAKs together; STAT monomer docks at pTyr, gets phosphorylated, snaps into reciprocal SH2 dimer, and translocates straight to Nucleus.',
    directionalFlow: 'Cytokine/EPO → Receptor·JAK Cross-Phosphorylation → STAT Docking & Tyr-Phosphorylation → Reciprocal SH2-pTyr STAT Dimer → Target Promoter.',
    keyVisualCues: ['Non-covalent receptor-JAK complex', 'Reciprocal SH2–pTyr handshake dimerization', 'Direct cytosol-to-nucleus express lane'],
  },
  simplificationScope: 'Illustrates canonical Interferon/EPO/IL-6 receptor-JAK-STAT1/3/5 core assembly + SOCS loop.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'js-s1', order: 1, name: '1. Cytokine Dimerization & Non-Covalent JAK Cross-Activation', compartmentName: 'Plasma Membrane', summary: 'Ligand shifts pre-paired receptors so JAK1/2 trans-phosphorylate activation loops and receptor tyrosines.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'Active JAK + pTyr Dock' },
    { id: 'js-s2', order: 2, name: '2. STAT Reciprocal SH2 Dimerization & Nuclear Gene Burst', compartmentName: 'Cytosol → Nucleus', summary: 'Phosphorylated STAT monomers snap head-to-tail via SH2 domains and import immediately into Nucleus.', cameraPos: [1.8, 1.4, 4.8], cameraTarget: [1.8, -0.3, 0], netYieldBadge: 'Direct Gene Activation' },
  ],
  metabolites: [
    { id: 'js-cyt', name: 'Cytokine / Hormone Ligand (EPO, IFNγ, GH)', shortLabel: 'Cytokine / EPO', formula: 'Immune/Growth Cue', stageId: 'js-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Triggers antiviral defense, RBC survival, or inflammation.', reactionRoleSummary: 'Reorients receptor dimers.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#718C9B' },
    { id: 'js-statd', name: 'Reciprocal pTyr-STAT Dimer', shortLabel: 'pSTAT Dimer', formula: 'SH2–pTyr Handshake', stageId: 'js-s2', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Exposed Nuclear Localization Signal triggers Importin entry.', reactionRoleSummary: 'Binds GAS/ISRE chromatin sites.', position: [0.8, 0.25, 0], shapeHint: 'ring', color: '#D1A284' },
    { id: 'js-gene', name: 'Nuclear Antiviral / Erythroid / SOCS Genes', shortLabel: 'Target Promoters + SOCS', formula: 'Direct mRNA Synthesis', stageId: 'js-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Also transcribes SOCS feedback inhibitors limiting runaway inflammation.', reactionRoleSummary: 'Cleared by nuclear TC-PTP.', position: [3.6, -0.6, -0.3], shapeHint: 'nucleotide', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-js-jak', name: 'Cytokine Receptor·Janus Kinase (JAK1/2/3/TYK2) Pair', shortLabel: 'Receptor·JAK', ecOrFamily: 'EC 2.7.10.2', stageId: 'js-s1', compartmentId: 'plasma-membrane', functionDesc: 'Receptor-tethered cytoplasmic tyrosine kinases phosphorylating receptor tails and bound STATs.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#718C9B' },
    { id: 'enz-js-socs', name: 'STAT Nuclear Translocator & SOCS / SHP-1 Terminator', shortLabel: 'STAT / SOCS Feedback', ecOrFamily: 'TF & E3 Feedback', stageId: 'js-s2', compartmentId: 'nucleus', functionDesc: 'Drives GAS DNA binding while inducing SOCS suppressors of cytokine signaling.', position: [2.2, -0.25, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'js-step-1', stageId: 'js-s1', title: 'Receptor Reorientation & JAK Pseudokinase Relief', equationText: 'Cytokine + Receptor·JAK₂ + ATP → Cross-pTyr JAKs + Receptor pTyr Docking Sites', reactantIds: ['js-cyt'], productIds: ['js-statd'], enzymeId: 'enz-js-jak', cofactorsIn: ['ATP'], deltaGNote: 'JAK "two-faced" Janus structure carries an inhibitory pseudokinase JH2 beside active JH1', l1: 'A cytokine molecule bridges membrane receptors, waking up paired JAK enzymes attached underneath.', l2: 'Notice why JAKs are named after two-faced Roman god Janus: JH2 inhibits JH1 until ligand arrival twists them apart (JAK2 V617F breaks JH2!).', l3: 'JAKs immediately phosphorylate tyrosines on the receptor tail, creating specific STAT docking pads.', l4: 'No G-proteins or cAMP messengers are used here.' },
    { id: 'js-step-2', stageId: 'js-s2', title: 'STAT Reciprocal SH2 Dimerization & Chromatin Action', equationText: '2 pTyr-STAT → STAT–STAT Dimer → Nucleus Import → GAS Enhancer mRNA + SOCS Feedback', reactantIds: ['js-statd'], productIds: ['js-gene'], enzymeId: 'enz-js-socs', cofactorsIn: ['Importin-α/β'], cofactorsOut: ['SOCS Feedback Loop'], deltaGNote: 'Two protein steps from cell membrane directly to RNA Pol II enhancer!', l1: 'Docked STAT gets tagged with phosphate, pairs up with a partner STAT via matching grips, and swims directly into the Nucleus.', l2: 'Dimerization unmasks a Nuclear Localization Signal so Importins escort STATs straight onto target genes.', l3: 'Interferons use STAT1–STAT2–IRF9 (ISGF3) to trigger cellular antiviral defense rapidly.', l4: 'STAT-induced SOCS proteins return to block receptor sites — preventing cytokine storms.' },
  ],
});

// 38. CALCIUM SIGNALLING
export const CALCIUM_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 38,
  id: 'calcium-signalling-3d',
  name: 'Calcium Signalling (IP₃ Spike, ER Store Release & Calmodulin)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'Gq/RTK → PLC(PIP₂ → DAG + IP₃) → ER IP₃R Channel (Cytosol Ca²⁺ 100 nM → >1 µM) → Ca²⁺·Calmodulin → CaMKII / Calcineurin',
  inputsSummary: ['Resting ~10,000-Fold Ca²⁺ Gradient (ER/Extracellular ~1–2 mM ↔ Cytosol ~100 nM)', 'Membrane PIP₂ + Activated PLCβ/γ', 'ATP (for SERCA & PMCA Pumps resetting gradient)'],
  outputsSummary: ['4-Ca²⁺·Calmodulin Complex (Activating CaMKII, MLCK, Calcineurin)', 'PKC Activation at Bilayer (DAG + Ca²⁺)', 'Rapid Gradient Reset via SERCA / PMCA ATPases'],
  biologicalImportance: 'Universal fast ionic switch governing muscle contraction, neurotransmitter vesicle fusion, egg fertilization waves, insulin secretion, and T-cell NFAT immunity.',
  regulationSummary: ['STIM1 ER Ca²⁺ sensor oligomerizes when ER depletes, opening plasma membrane Orai1 CRAC channels (Store-Operated Ca²⁺ Entry) while SERCA refills the ER!'],
  clinicalRelevance: ['Cyclosporin A & Tacrolimus inhibit Ca²⁺/Calmodulin-activated Calcineurin phosphatase, preventing NFAT nuclear entry and rejecting organ transplants! Ryanodine Receptor RyR1 mutations trigger Malignant Hyperthermia.'],
  commonMisconceptions: [{ myth: 'Resting cells maintain high cytosolic calcium waiting inside the cytoplasm to trigger events.', reality: 'Sustained cytosolic Ca²⁺ >1 µM causes toxic phosphate precipitation and apoptosis — resting cytosol MUST sit at an astonishingly low ~100 nM!' }],
  quizQuestions: [
    { id: 'ca-q1', question: 'How do SERCA and Calmodulin each work in relation to cytosolic Ca²⁺ pulses?', options: ['SERCA leaks ER Ca²⁺ out; Calmodulin destroys ATP', 'Calmodulin binds 4 Ca²⁺ via EF-hands to activate targets like CaMKII/Calcineurin; SERCA burns ATP to pump Ca²⁺ BACK into the ER restoring 100 nM quiescence!', 'Calmodulin lives only inside extracellular matrix'], correctIndex: 1, explanation: 'Calmodulin translates the transient Ca²⁺ spike via cooperative 4-EF-hand conformational switching while SERCA pumps terminate every pulse cleanly.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane PLC → IP₃ ER Channel Spike → Calmodulin/SERCA Circuit',
    spatialLayout: 'Bilayer Gq/PLC splits PIP₂ into membrane DAG + soluble IP₃ diffusing to ER IP₃R channel dome, unleashing cytosolic Ca²⁺ ions onto Calmodulin before SERCA resets the gradient.',
    directionalFlow: 'PLCβ/γ → PIP₂ Cleavage (DAG + IP₃) → ER IP₃R Gate Opens → 100 nM → 1 µM Ca²⁺ Wave → 4 Ca²⁺·Calmodulin (+ CaMKII/NFAT) + DAG·PKC → SERCA Reset.',
    keyVisualCues: ['PIP₂ splitting into membrane DAG + soluble IP₃', '10,000× Ca²⁺ spike pulse from ER', '4-Ca²⁺ Calmodulin dumbbell sensor'],
  },
  simplificationScope: 'Combines agonist-triggered IP₃R ER release, EF-hand Calmodulin switching, and ATP-driven SERCA recovery.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'ca-s1', order: 1, name: '1. PLCβ/γ PIP₂ Cleavage → IP₃ & ER Ca²⁺ Wave Release', compartmentName: 'Membrane → ER', summary: 'IP₃ opens ligand-gated ER Ca²⁺ channels releasing massive local sparks/waves (RyR amplification).', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: '100 nM → 1–10 µM Spike' },
    { id: 'ca-s2', order: 2, name: '2. Calmodulin EF-Hand Decoding & SERCA / PMCA Reset', compartmentName: 'Cytosol / Target', summary: '4 Ca²⁺ load Calmodulin to activate CaMKII/MLCK/Calcineurin and synergize DAG+Ca²⁺ on PKC before SERCA resets.', cameraPos: [1.8, 1.4, 4.8], cameraTarget: [1.8, -0.3, 0], netYieldBadge: 'Oscillatory Frequency Encoding' },
  ],
  metabolites: [
    { id: 'ca-ip3', name: 'Inositol-1,4,5-Trisphosphate (IP₃) + Membrane DAG', shortLabel: 'IP₃ + DAG', formula: 'C₆H₁₅O₁₅P₃ + DAG', stageId: 'ca-s1', compartmentId: 'cytoplasm', role: 'second-messenger', bioFunction: 'Soluble IP₃ opens ER Ca²⁺ gate; hydrophobic DAG stays in bilayer recruiting PKC.', reactionRoleSummary: 'Bifurcated second messengers from 1 PIP₂.', position: [-0.8, 1.0, 0.25], shapeHint: 'ring', color: '#B58261' },
    { id: 'ca-ion', name: 'Released Cytosolic Ca²⁺ Wave Ions', shortLabel: 'Ca²⁺ Spike (1–10 µM)', formula: 'Ca²⁺ Ions', stageId: 'ca-s1', compartmentId: 'cytoplasm', role: 'ion', bioFunction: 'Rapid electrostatic second messenger triggering exocytosis/contraction.', reactionRoleSummary: 'Binds EF-hands on Calmodulin & Troponin C.', position: [0.8, 0.25, 0.3], shapeHint: 'ion', color: '#D1A284' },
    { id: 'ca-cam', name: 'Ca²⁺₄·Calmodulin & CaMKII / Calcineurin-NFAT Output', shortLabel: 'CaM · CaMKII / NFAT', formula: '4-Ca²⁺ Switch', stageId: 'ca-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Memory LTP (CaMKII autonomous autophosphorylation), smooth muscle contraction & T-cell immunity.', reactionRoleSummary: 'Reset cleanly by SERCA & PMCA ATPases.', position: [3.4, -0.55, -0.25], shapeHint: 'macromolecule', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-ca-plc', name: 'Phospholipase C (PLCβ / PLCγ) & ER IP₃ Receptor Channel', shortLabel: 'PLC / ER IP₃R', ecOrFamily: 'EC 3.1.4.11 / Channel', stageId: 'ca-s1', compartmentId: 'plasma-membrane', functionDesc: 'Cleaves PIP₂ → IP₃ + DAG and opens ER lumen Ca²⁺ channel pore.', isReceptor: true, position: [-1.8, 1.35, 0], color: '#B58261' },
    { id: 'enz-ca-camk', name: 'Calmodulin, CaMKII, PKC & SERCA Ca²⁺-ATPase', shortLabel: 'CaM / CaMKII / SERCA', ecOrFamily: 'EF-Hand & P-Type Pump', stageId: 'ca-s2', compartmentId: 'cytoplasm', functionDesc: 'Decodes Ca²⁺ spike frequency and pumps Ca²⁺ back into ER at 2 Ca²⁺ per ATP.', position: [1.6, -0.05, 0], color: '#718C9B' },
  ],
  steps: [
    { id: 'ca-step-1', stageId: 'ca-s1', title: 'PLC Cleavage & Regenerative IP₃R / RyR ER Calcium Wave', equationText: 'PIP₂ + H₂O → IP₃ + DAG  |  IP₃ + ER IP₃R → Ca²⁺(ER ~1 mM) → Ca²⁺(Cytosol ~1 µM)', reactantIds: ['ca-ip3'], productIds: ['ca-ion'], enzymeId: 'enz-ca-plc', cofactorsIn: ['Membrane PIP₂', 'Gqα or RTK-SH2'], deltaGNote: 'Massive 10,000-fold concentration gradient yields near-instant millisecond firing', l1: 'A cleaved membrane lipid turns into soluble IP₃, unlocking calcium floodgates stored inside the ER.', l2: 'Notice one reaction yields TWO signals: water-soluble IP₃ opens Ca²⁺ while lipid-anchored DAG awaits Ca²⁺ at the bilayer to activate PKC!', l3: 'Calcium-Induced Calcium Release (CICR) via neighboring IP₃R / Ryanodine receptors propagates cell-wide waves and spikes.', l4: 'Presynaptic voltage-gated Ca²⁺ channels alternatively pull extracellular Ca²⁺ in to fuse Synaptotagmin neurotransmitter vesicles.' },
    { id: 'ca-step-2', stageId: 'ca-s2', title: '4-Ca²⁺·Calmodulin Decoding & SERCA/PMCA ATP Reset', equationText: '4 Ca²⁺ + Calmodulin → Active CaM → CaMKII / Calcineurin  |  2 Ca²⁺ + ATP → ER Refill (SERCA)', reactantIds: ['ca-ion'], productIds: ['ca-cam'], enzymeId: 'enz-ca-camk', cofactorsIn: ['ATP (SERCA Reset)', 'STIM1/Orai1'], deltaGNote: 'Oscillating spike frequency selectively tunes gene expression vs continuous plateau toxicity', l1: 'Calmodulin wraps around helper enzymes like a molecular clamp when 4 Calcium ions bind, until ATP pumps clear the ions back home.', l2: 'CaMKII autophosphorylates Thr-286 to "remember" spike frequency long after Ca²⁺ disappears (key mechanism in synaptic LTP memory!).', l3: 'If ER Ca²⁺ runs low, ER sensor STIM1 touches plasma membrane Orai1 channels to refill reserves from outside.', l4: 'SERCA pumps 2 Ca²⁺ per ATP back into ER/SR to safeguard low cytosolic resting tone.' },
  ],
});

// 39. APOPTOSIS SIGNALLING
export const APOPTOSIS_SIGNALLING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 39,
  id: 'apoptosis-3d',
  name: 'Apoptosis Signalling (Extrinsic DISC & Intrinsic Apoptosome)',
  category: 'Cell & Hormonal Signalling',
  organelleEnvironment: 'signalling-membrane',
  animationMode: 'membrane-signalling',
  overallEquation: 'FasL/DISC (Caspase-8) OR Cellular Stress → Bax/Bak MOMP (Cyt c) → Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7',
  inputsSummary: ['Extrinsic Death Signals (FasL / TNFα → FADD → Pro-Caspase-8)', 'Intrinsic Stress / DNA Damage (p53 → PUMA/NOXA → Bax/Bak Pore)', 'Mitochondrial Cytochrome c + dATP/ATP + Apaf-1'],
  outputsSummary: ['Activated Executioner Caspases-3/6/7', 'CAD Endonuclease DNA Laddering + Nuclear Lamin Destruction', 'Clean Phosphatidylserine Flip → Macrophage Clearance (ZERO Inflammation!)'],
  biologicalImportance: 'Sculpts embryonic digits/neural wiring, deletes autoreactive lymphocytes, and eliminates pre-malignant DNA-damaged cells cleanly inside membrane-sealed apoptotic bodies without spilling necrotic toxins.',
  regulationSummary: ['Anti-apoptotic Bcl-2 / Bcl-xL neutralize pro-apoptotic Bax/Bak until BH3-only sensors (Bid, Bad, Puma, Bim) displace them; IAPs (XIAP) inhibit caspases unless Smac/DIABLO is co-released!'],
  clinicalRelevance: ['Follicular lymphoma t(14;18) overexpresses Bcl-2 blocking apoptosis; Venetoclax (BH3-mimetic drug) directly displaces Bcl-2 to restore leukemia cell death!'],
  commonMisconceptions: [{ myth: 'Cytochrome c triggers apoptosis safely whenever it works in normal Electron Transport.', reality: 'Inside the Intermembrane Space Cytochrome c drives life-sustaining ATP; ONLY when Bax/Bak perforate the Outer Mitochondrial Membrane (MOMP) into CYTOSOL does Cytochrome c bind Apaf-1 to trigger irreversible death!' }],
  quizQuestions: [
    { id: 'ap-q1', question: 'What exact cytosolic macromolecular wheel forms when leaked mitochondrial Cytochrome c binds Apaf-1 in the presence of dATP/ATP?', options: ['The Proteasome', 'The Heptameric Apoptosome activating Initiator Caspase-9', 'The Spliceosome'], correctIndex: 1, explanation: 'Cytochrome c binding opens Apaf-1, exposing its CARD domains to assemble a 7-spoke wheel recruiting & dimerizing Pro-Caspase-9.' },
  ],
  visualReference: {
    environmentTitle: 'Membrane Death Receptor + Mitochondrial MOMP Cytochrome c Release → Caspase-3 Execution',
    spatialLayout: 'Extrinsic FasL death-receptor DISC (Caspase-8) on bilayer converges via tBid with Intrinsic Stress p53/BH3-only → Bax/Bak Outer Mitochondrial pore leaking Cyt c → Apoptosome (Caspase-9) → Nuclear Executioner Caspase-3/7.',
    directionalFlow: 'Extrinsic FasL (DISC→Casp8→tBid) + Intrinsic Stress (BH3→Bax/Bak MOMP→Cyt c) → Apaf-1 Apoptosome (Casp9) → Caspase-3/7 → CAD DNA Cleavage + PS Eat-Me.',
    keyVisualCues: ['Cytochrome c escaping Outer Mitochondrial pore', '7-fold Apoptosome Caspase-9 wheel', 'Non-inflammatory Phosphatidylserine Eat-Me flip'],
  },
  simplificationScope: 'Connects canonical Extrinsic DISC, tBid crosstalk, Bcl-2/Bax MOMP gate, and Apaf-1 Apoptosome proteolysis.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_EXT, COMP_PM, COMP_CYT, COMP_NUC],
  stages: [
    { id: 'ap-s1', order: 1, name: '1. Extrinsic DISC (Caspase-8) & Intrinsic Bcl-2/Bax MOMP Decision', compartmentName: 'Membrane / OMM', summary: 'Death receptors activate Caspase-8 (cleaving Bid → tBid), converging with DNA-damage BH3 proteins to oligomerize Bax/Bak pores.', cameraPos: [-1.4, 2.5, 4.8], cameraTarget: [-1.2, 1.0, 0], netYieldBadge: 'Cytochrome c + Smac Release' },
    { id: 'ap-s2', order: 2, name: '2. Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7', compartmentName: 'Cytosol → Nucleus', summary: 'Cytosolic Cyt c builds the heptameric Apoptosome triggering Caspase-9 → exponential Caspase-3/7 proteolytic dismantling.', cameraPos: [1.8, 1.4, 4.8], cameraTarget: [1.8, -0.3, 0], netYieldBadge: 'Clean Phagocytic Clearance' },
  ],
  metabolites: [
    { id: 'ap-fas', name: 'Extrinsic Death Signal (FasL / TNF) or p53 Intrinsic Stress', shortLabel: 'FasL / Stress Cue', formula: 'Initiator Trigger', stageId: 'ap-s1', compartmentId: 'extracellular', role: 'signal-ligand', bioFunction: 'Identifies virus-infected, autoreactive, or DNA-damaged cells.', reactionRoleSummary: 'Triggers Caspase-8 / BH3-only switch.', position: [-2.4, 2.2, 0], shapeHint: 'polypeptide', color: '#B97C72' },
    { id: 'ap-cytc', name: 'Released Cytosolic Cytochrome c + Smac/DIABLO', shortLabel: 'Leaked Cyt c (MOMP)', formula: 'OMM Pore Escape', stageId: 'ap-s1', compartmentId: 'cytoplasm', role: 'intermediate', bioFunction: 'Shifts from ETC carrier to point-of-no-return Apoptosome cofactor.', reactionRoleSummary: 'Binds Apaf-1 + dATP.', position: [0.0, 0.45, 0.25], shapeHint: 'carrier', color: '#D1A284' },
    { id: 'ap-body', name: 'Sealed Apoptotic Bodies (180-bp DNA + PS Eat-Me)', shortLabel: 'Apoptotic Clearance', formula: 'No Tissue Inflammation', stageId: 'ap-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Displays Phosphatidylserine to macrophages for silent engulfment.', reactionRoleSummary: 'Prevents toxic cell rupture (necrosis).', position: [3.6, -0.6, -0.25], shapeHint: 'lipid-vesicle', color: '#82799B' },
  ],
  enzymes: [
    { id: 'enz-ap-momp', name: 'Fas/FADD DISC (Caspase-8) & Bcl-2 / Bax-Bak OMM Gate', shortLabel: 'DISC / Bax-Bak Gate', ecOrFamily: 'EC 3.4.22.61 / Pore', stageId: 'ap-s1', compartmentId: 'plasma-membrane', functionDesc: 'Pro-Caspase-8 proximity dimerization & Bax/Bak outer mitochondrial membrane permeabilization.', isReceptor: true, position: [-2.0, 1.35, 0], color: '#B97C72' },
    { id: 'enz-ap-exec', name: 'Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7', shortLabel: 'Apoptosome / Casp-3', ecOrFamily: 'EC 3.4.22.62 / 3.4.22.56', stageId: 'ap-s2', compartmentId: 'cytoplasm', functionDesc: 'Activates Caspase-9 wheel cleaving zymogen Caspase-3/7 → ICAD, Lamin, Flippase cleavage.', position: [1.6, 0.05, 0], color: '#82799B' },
  ],
  steps: [
    { id: 'ap-step-1', stageId: 'ap-s1', title: 'DISC Caspase-8 Activation & Bax/Bak Mitochondrial Gate (MOMP)', equationText: 'FasL·Fas·FADD → Active Caspase-8 → tBid  |  BH3-only > Bcl-2 → Bax/Bak OMM Pore → Cyt c Escape', reactantIds: ['ap-fas'], productIds: ['ap-cytc'], enzymeId: 'enz-ap-momp', cofactorsIn: ['Pro-Caspase-8', 'PUMA / NOXA / tBid'], deltaGNote: 'Bcl-2 family balance decides cellular life-or-death BEFORE irreversible MOMP pore formation', l1: 'Either external immune signals or severe internal DNA stress open emergency pores in the outer mitochondrion.', l2: 'Survival protein Bcl-2 holds executioner Bax/Bak shut until DNA-damage p53 induces BH3-only disruptors (PUMA, NOXA) or Caspase-8 clips Bid → tBid.', l3: 'Once Bax/Bak pierce the OMM (MOMP), both Cytochrome c and IAP-neutralizer Smac/DIABLO flood the cytoplasm.', l4: 'Caspases are Cysteine-Aspartate Proteases synthesized safely as inactive zymogens until activated.' },
    { id: 'ap-step-2', stageId: 'ap-s2', title: 'Heptameric Apoptosome → Caspase-3 Cascade → Silent Clearance', equationText: '7 Cyt c + 7 Apaf-1 + dATP → Caspase-9 → Active Caspase-3/7 → CAD DNA Ladder + PS Flip', reactantIds: ['ap-cytc'], productIds: ['ap-body'], enzymeId: 'enz-ap-exec', cofactorsIn: ['dATP / ATP'], cofactorsOut: ['180-bp Nucleosome Fragments', 'Externalized PS'], deltaGNote: 'Irreversible proteolytic cascade packaging organelles neatly without inflammatory spill', l1: 'Leaked Cytochrome c builds a spinning 7-spoke wheel activating Caspase-3 scissors, which pack the cell cleanly for macrophage cleanup.', l2: 'Caspase-3 cleaves ICAD (freeing CAD nuclease to slice chromatin between nucleosomes into clean ~180 bp ladders) and activates Scramblase to flip Phosphatidylserine outward.', l3: 'Contrast Apoptosis (ATP-dependent, intact membrane blebs, zero inflammation) against Necrosis (ATP depletion, swelling rupture, tissue inflammation).', l4: 'Defective apoptosis permits cancer tumor survival and autoimmune persistence.' },
  ],
});

export const CELL_SIGNALLING_PATHWAYS: PathwayDefinition[] = [
  INSULIN_SIGNALLING_PATHWAY,
  GLUCAGON_SIGNALLING_PATHWAY,
  GPCR_SIGNALLING_PATHWAY,
  RTK_SIGNALLING_PATHWAY,
  MAPK_ERK_PATHWAY,
  JAK_STAT_PATHWAY,
  CALCIUM_SIGNALLING_PATHWAY,
  APOPTOSIS_SIGNALLING_PATHWAY,
];
