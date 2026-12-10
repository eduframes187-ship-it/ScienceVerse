import type { PathwayDefinition } from '../pathwaySchema.ts';
import { SCIENTIFIC_REFERENCE_LIBRARY } from '../references/scientificSources.ts';
import { buildPathwayDefinition } from '../learning/pathwayBuilder.ts';

const COMP_NUCLEUS = { id: 'nucleus' as const, name: 'Nucleus / Replisome', role: 'Chromosomal compartment hosting DNA replication, transcription, and pre-mRNA splicing.', color: '#343D43' };
const COMP_RIBOSOME = { id: 'ribosome-cytosol' as const, name: 'Cytosolic Ribosome Complex', role: 'Ribonucleoprotein 40S/60S (or 30S/50S) translating mRNA codons into polypeptide.', color: '#303C36' };
const COMP_ER_GOLGI = { id: 'er-golgi' as const, name: 'Endoplasmic Reticulum & Golgi Lumen', role: 'Secreted/membrane protein folding, PDI disulfide bridging, and glycosylation sorting.', color: '#82799B' };

// 13. DNA REPLICATION
export const DNA_REPLICATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 13,
  id: 'dna-replication-3d',
  name: 'DNA Replication (Semi-Conservative Fork)',
  category: 'Genetics & Protein Synthesis',
  organelleEnvironment: 'dna-replication-fork',
  animationMode: 'replication-fork',
  overallEquation: 'Parental dsDNA + dNTPs (dATP, dGTP, dCTP, dTTP) + ATP → 2 Identical Semi-Conservative dsDNA',
  inputsSummary: ['Parental dsDNA Duplex', 'dATP, dGTP, dCTP, dTTP (3\'-OH Extenders)', 'rNTPs (for RNA Primer)', 'ATP'],
  outputsSummary: ['2 Daughter Duplexes (1 Old + 1 New Strand Each)', 'Pyrophosphate (PPᵢ → 2 Pᵢ Hydrolysis)'],
  biologicalImportance: 'Duplicates the complete genome with <1 error per 10⁹–10¹⁰ bases per cell division via proofreading and mismatch repair.',
  regulationSummary: ['Origins license once per cell cycle in G1 (ORC/Cdc6/MCM2–7) and fire in S-phase under CDK/DDK control.', '3\'→5\' exonuclease proofreading Domain checks Watson-Crick base geometry immediately after phosphodiester formation.'],
  clinicalRelevance: ['Fluoropyrimidines & nucleoside chain terminators (AZT/Acyclovir lacking 3\'-OH) selectively stall viral/tumor polymerases.', 'Topoisomerase inhibitors (Fluoroquinolones, Doxorubicin) trap cleavage complexes.'],
  commonMisconceptions: [
    { myth: 'DNA Polymerase synthesizes DNA in both 5\'→3\' and 3\'→5\' directions.', reality: 'ALL known DNA & RNA polymerases elongate strands ONLY 5\'→3\' (adding onto a free 3\'-OH)! Therefore the lagging strand must replicate discontinuously backwards as Okazaki fragments.' },
  ],
  quizQuestions: [
    { id: 'dna-q1', question: 'Why is the lagging strand synthesized in discontinuous Okazaki fragments while the leading strand is continuous?', options: ['Helicase unwinds one strand slower', 'DNA Polymerase can add dNTPs only to a free 3\'-OH (5\'→3\' synthesis) on antiparallel templates', 'DNA Ligase breaks the lagging template'], correctIndex: 1, explanation: 'Since strands are antiparallel and polymerization is strictly 5\'→3\', the lagging template loops backward and repeatedly primes short Okazaki pieces.' },
  ],
  visualReference: {
    environmentTitle: 'Y-Shaped 3D DNA Replication Fork',
    spatialLayout: 'Twisted dsDNA helix entering from left meets spinning Helicase ring, splitting into Leading top strand & Lagging Okazaki bottom strand.',
    directionalFlow: 'Parental Helix → Topoisomerase & Helicase (ATP) → Primase RNA Primer → Leading Continuous / Lagging Okazaki → Pol I/RNaseH + Ligase.',
    keyVisualCues: ['Base-paired parental helix left', 'Spinning toroidal Helicase at vertex', 'Discontinuous green Okazaki blocks on lower fork arm'],
  },
  simplificationScope: 'Displays core replisome enzymatic activities spatially spread along the fork instead of a single dimeric trombone holoenzyme loop.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_NUCLEUS],
  stages: [
    { id: 'dna-s1', order: 1, name: '1. Unwinding & Priming (Helicase & Primase)', compartmentName: 'Fork Vertex', summary: 'Helicase melts H-bonds; SSB/RPA stabilizes ssDNA; Primase lays 3\'-OH RNA starter.', cameraPos: [-1.4, 2.2, 4.8], cameraTarget: [-1.0, 0.4, 0], netYieldBadge: 'Open Replication Fork' },
    { id: 'dna-s2', order: 2, name: '2. Leading Continuous & Lagging Okazaki Elongation + Ligation', compartmentName: 'Fork Arms', summary: 'Polymerases extend 5\'→3\' from primers; RNA primers are excised and nick sealed by DNA Ligase.', cameraPos: [2.4, 2.3, 4.8], cameraTarget: [2.2, 0.2, 0.2], netYieldBadge: '2 Semi-Conservative Copies' },
  ],
  metabolites: [
    { id: 'dr-par', name: 'Parental dsDNA Duplex', shortLabel: 'Parental dsDNA', formula: '5\'↔3\' Helix', stageId: 'dna-s1', compartmentId: 'nucleus', role: 'substrate', bioFunction: 'Stores original genetic sequence.', reactionRoleSummary: 'Unzipped into template arms.', position: [-3.4, 0.5, 0], shapeHint: 'nucleotide', color: '#718C9B' },
    { id: 'dr-primer', name: 'Short RNA Primer (Free 3\'-OH)', shortLabel: 'RNA Primer', formula: '~10 nt RNA', stageId: 'dna-s1', compartmentId: 'nucleus', role: 'intermediate', bioFunction: 'Mandatory free 3\'-OH initiator for DNA Pol.', reactionRoleSummary: 'Later excised & replaced with dNTPs.', position: [0.4, -0.7, 0.85], shapeHint: 'nucleotide', color: '#D1A284' },
    { id: 'dr-lead', name: 'Daughter Leading Strand (5\'→3\')', shortLabel: 'Leading Strand', formula: 'Continuous DNA', stageId: 'dna-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Elongates seamlessly toward fork.', reactionRoleSummary: '1 Old + 1 New strand.', position: [3.4, 1.35, -0.75], shapeHint: 'nucleotide', color: '#78977D' },
    { id: 'dr-okazaki', name: 'Sealed Okazaki Fragment Duplex', shortLabel: 'Lagging Okazaki', formula: 'Ligated dsDNA', stageId: 'dna-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Discontinuous fragments stitched into intact lagging daughter.', reactionRoleSummary: 'Nicks sealed by Ligase.', position: [3.6, -0.8, 0.95], shapeHint: 'nucleotide', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-dr-hel', name: 'DNA Helicase (MCM / DnaB) + Topoisomerase', shortLabel: 'Helicase Ring', ecOrFamily: 'EC 5.6.2.3', stageId: 'dna-s1', compartmentId: 'nucleus', functionDesc: 'ATP-powered hexamer unzipping base-pair H-bonds; Topoisomerase relieves positive supercoils ahead.', isHelicase: true, position: [-0.9, 0.4, 0], color: '#B58261' },
    { id: 'enz-dr-pol', name: 'DNA Polymerase & Sliding Clamp Complex', shortLabel: 'DNA Pol (Clamp)', ecOrFamily: 'EC 2.7.7.7', stageId: 'dna-s2', compartmentId: 'nucleus', functionDesc: 'Catalyzes 5\'→3\' dNTP incorporation with 3\'→5\' proofreading exonuclease.', position: [2.0, 0.75, -0.5], color: '#78977D' },
    { id: 'enz-dr-lig', name: 'RNase H / Pol I & DNA Ligase', shortLabel: 'DNA Ligase', ecOrFamily: 'EC 6.5.1.1', stageId: 'dna-s2', compartmentId: 'nucleus', functionDesc: 'Removes RNA primers, fills gaps, and seals 3\'-OH to 5\'-PO₄ nicks using ATP/NAD⁺.', position: [2.9, -0.8, 0.9], color: '#82799B' },
  ],
  steps: [
    { id: 'dr-step-1', stageId: 'dna-s1', title: 'Helicase Unwinding & Primase RNA Initiation', equationText: 'dsDNA + ATP + rNTPs → Separated Templates + 5\'-RNA-3\'-OH Primers', reactantIds: ['dr-par'], productIds: ['dr-primer'], enzymeId: 'enz-dr-hel', cofactorsIn: ['ATP', 'Mg²⁺', 'rNTPs', 'RPA/SSB'], deltaGNote: 'Driven by ATP hydrolysis + downstream PPᵢ cleavage', l1: 'A spinning ring enzyme unzips the DNA ladder while Primase drops a short starter tag.', l2: 'Helicase breaks hydrogen bonds; SSB/RPA prevents templates snapping shut; Primase supplies the free 3\'-OH DNA Polymerase needs.', l3: 'Type II Topoisomerase (Gyrase/Topo II) cuts and passes duplexes ahead of the fork to prevent torsional arrest.', l4: 'Two Mg²⁺ ions coordinate the α-phosphate during primer & dNTP nucleophilic attack.' },
    { id: 'dr-step-2', stageId: 'dna-s2', title: '5\'→3\' Polymerization, Proofreading & Ligase Nick Sealing', equationText: '(DNA)ₙ + dNTP → (DNA)ₙ₊₁ + PPᵢ (→ 2 Pᵢ)  |  Okazaki Nick + ATP → Sealed Duplex', reactantIds: ['dr-primer'], productIds: ['dr-lead', 'dr-okazaki'], enzymeId: 'enz-dr-lig', cofactorsIn: ['dNTPs', 'PCNA Clamp', 'ATP'], deltaGNote: 'Pyrophosphatase (PPᵢ → 2 Pᵢ, -19 kJ/mol) makes polymerization irreversible', l1: 'Polymerase builds both copies using A-T and G-C pairing rules while DNA Ligase stitches lagging fragments solid.', l2: 'Leading strand runs continuously; lagging strand builds 100–200 nt (eukaryote) / 1000 nt (prokaryote) Okazaki fragments ligated after primer removal.', l3: 'Sliding clamp (PCNA / β-clamp) boosts processivity from dozens to >50,000 bases per binding event.', l4: 'Immediate 3\'→5\' proofreading lowers raw misincorporation rate ~100-fold before mismatch repair acts.' },
  ],
});

// 14. TRANSCRIPTION
export const TRANSCRIPTION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 14,
  id: 'transcription-3d',
  name: 'Transcription (DNA → Pre-mRNA Synthesis)',
  category: 'Genetics & Protein Synthesis',
  organelleEnvironment: 'transcription-splice',
  animationMode: 'transcription-splice',
  overallEquation: 'DNA(Template 3\'→5\') + n rNTPs → Complementary RNA(5\'→3\') + n PPᵢ',
  inputsSummary: ['Promoter + Coding Gene Duplex', 'ATP, GTP, UTP, CTP Ribonucleotides', 'RNA Polymerase (Bacterial Core or Eukaryotic Pol II)'],
  outputsSummary: ['Single-Stranded RNA Transcript (5\'→3\')', 'Inorganic Pyrophosphate (PPᵢ)'],
  biologicalImportance: 'Selective differential gene expression producing mRNA blueprints as well as structural rRNA, tRNA, and regulatory non-coding RNAs.',
  regulationSummary: ['General Transcription Factors (TFIID/TBP, TFIIH phosphorylating CTD) control eukaryotic Pol II escape.', 'Bacterial σ factor recognizes -35 / -10 Pribnow promoters before releasing at elongation.'],
  clinicalRelevance: ['Rifampin inhibits bacterial RNA Polymerase β-subunit (first-line TB drug) without blocking human Pol II.', 'α-Amanitin (death cap mushroom toxin) potently poisons eukaryotic RNA Pol II.'],
  commonMisconceptions: [{ myth: 'RNA Polymerase needs an external RNA primer like DNA Polymerase.', reality: 'RNA Polymerase initiates DE NOVO directly at the promoter +1 site without any pre-existing primer!' }],
  quizQuestions: [
    { id: 'tr-q1', question: 'Which strand of the DNA gene does RNA Polymerase read 3\'→5\', and which strand matches the resulting RNA sequence (with U replacing T)?', options: ['Reads coding strand; matches template strand', 'Reads template (antisense) strand; RNA sequence matches coding (sense) strand', 'Reads both strands simultaneously'], correctIndex: 1, explanation: 'Antiparallel base pairing off the 3\'→5\' template yields a 5\'→3\' RNA identical to the non-template coding strand (U instead of T).' },
  ],
  visualReference: {
    environmentTitle: 'Chromatin DNA Transcription Bubble & RNA Pol II',
    spatialLayout: 'Closed DNA duplex unwinds locally inside RNA Polymerase II into a ~14 bp transcription bubble with emerging 5\' RNA tail exiting posteriorly.',
    directionalFlow: 'Promoter Binding → Open Complex Melting → 5\'→3\' rNTP Elongation → Hairpin / Poly-A Cleavage Termination.',
    keyVisualCues: ['Local opened DNA transcription bubble', '8–9 bp transient RNA-DNA hybrid inside clamp', 'Nascent RNA ribbon arching out'],
  },
  simplificationScope: 'Illustrates the conserved ~14-bp catalytic bubble and 8-bp RNA-DNA hybrid geometry.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.stryer],
  compartments: [COMP_NUCLEUS],
  stages: [
    { id: 'tr-s1', order: 1, name: '1. Promoter Recognition & Open Bubble Formation', compartmentName: 'Promoter', summary: 'TFs/σ recruit RNA Polymerase to promoter and melt DNA (~14 bp bubble).', cameraPos: [-2.2, 2.5, 4.8], cameraTarget: [-1.2, 0.4, 0], netYieldBadge: 'Open Bubble + De Novo Start' },
    { id: 'tr-s2', order: 2, name: '2. 5\'→3\' Elongation & Termination Release', compartmentName: 'Gene Body', summary: 'Incorporates U instead of T (~40–80 nt/s), rewinds DNA behind, and terminates cleanly.', cameraPos: [1.6, 2.5, 4.8], cameraTarget: [1.5, 0.4, 0.4], netYieldBadge: 'Single-Stranded RNA Copy' },
  ],
  metabolites: [
    { id: 'tr-prom', name: 'Promoter DNA & Coding Template', shortLabel: 'DNA Promoter', formula: 'TATA / -35,-10', stageId: 'tr-s1', compartmentId: 'nucleus', role: 'substrate', bioFunction: 'Cis-regulatory region positioning TSS (+1).', reactionRoleSummary: 'Unwound locally by TFIIH / RNAP.', position: [-3.2, 0.4, 0], shapeHint: 'nucleotide', color: '#718C9B' },
    { id: 'tr-hybrid', name: 'Transient RNA–DNA Hybrid (Inside Bubble)', shortLabel: 'Bubble Hybrid', formula: '~8 bp Duplex', stageId: 'tr-s1', compartmentId: 'nucleus', role: 'intermediate', bioFunction: 'Holds nascent RNA aligned at active site.', reactionRoleSummary: 'Peels off via exit channel.', position: [0.0, 0.5, 0.2], shapeHint: 'nucleotide', color: '#B58261' },
    { id: 'tr-mrna', name: 'Synthesized Primary RNA Transcript (5\'→3\')', shortLabel: 'Pre-mRNA (5\'→3\')', formula: 'A, U, G, C Polymer', stageId: 'tr-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Carries genetic message with Uracil (U).', reactionRoleSummary: 'Directed to Splicing (Euk) or Ribosome (Prok).', position: [3.2, 0.55, 0.85], shapeHint: 'nucleotide', color: '#78977D' },
  ],
  enzymes: [
    { id: 'enz-tr-pol', name: 'RNA Polymerase II Holoenzyme + TFs', shortLabel: 'RNA Pol II', ecOrFamily: 'EC 2.7.7.6', stageId: 'tr-s1', compartmentId: 'nucleus', functionDesc: 'De novo transcription initiation, DNA melting, elongation & intrinsic/CTD termination.', isHelicase: false, isMembraneComplex: true, position: [-0.2, 0.35, 0], color: '#82799B' },
    { id: 'enz-tr-term', name: 'Cleavage / Rho Termination Factor', shortLabel: 'Termination Factor', ecOrFamily: 'CPSF / Rho ATPase', stageId: 'tr-s2', compartmentId: 'nucleus', functionDesc: 'Releases completed RNA transcript and DNA duplex.', position: [2.2, 0.25, 0.2], color: '#B97C72' },
  ],
  steps: [
    { id: 'tr-step-1', stageId: 'tr-s1', title: 'Promoter Clearance & De Novo Initiation', equationText: 'DNA Promoter + RNA Pol II + ATP/GTP → Open Bubble + Abortive → Escape', reactantIds: ['tr-prom'], productIds: ['tr-hybrid'], enzymeId: 'enz-tr-pol', cofactorsIn: ['TFs / σ', 'rNTPs'], deltaGNote: 'Unlike DNA Pol, RNA Pol requires zero primer', l1: 'RNA Polymerase finds the gene start switch and opens a tiny temporary bubble in the DNA.', l2: 'TFIIH phosphorylates Ser-5 on the Pol II C-terminal tail, launching promoter escape and 5\' capping enzyme recruitment.', l3: 'No proofreading 3\'→5\' exonuclease runs continuously (error rate ~1 in 10⁴–10⁵ is tolerated because many transcripts are made).', l4: 'rNTP 2\'-OH distinguishes RNA substrates cleanly via steric active-site checks.' },
    { id: 'tr-step-2', stageId: 'tr-s2', title: 'Bubble Progression, Rewinding & Termination', equationText: 'RNAₙ + rNTP → RNAₙ₊₁ + PPᵢ → Released Pre-mRNA', reactantIds: ['tr-hybrid'], productIds: ['tr-mrna'], enzymeId: 'enz-tr-term', cofactorsOut: ['PPᵢ'], deltaGNote: 'Rewinds upstream DNA right behind the ~8 bp hybrid', l1: 'RNA grows steadily while DNA zips shut right behind the enzyme, freeing the RNA strand.', l2: 'A-U base pairs are weaker than G-C; termination either stalls on a GC hairpin + poly-U tract (bacteria) or triggers torpedo Rat1/Xrn2 degradation past poly-A site (eukaryotes).', l3: 'Bacterial transcription and translation occur simultaneously in cytosol; eukaryotes separate nuclear RNA processing cleanly.', l4: 'Pol II Ser-2 CTD phosphorylation switches machinery toward polyadenylation and splicing factors.' },
  ],
});

// 15. RNA PROCESSING AND SPLICING
export const RNA_SPLICING_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 15,
  id: 'rna-splicing-3d',
  name: 'RNA Processing & Spliceosome Intron Lariat Excision',
  category: 'Genetics & Protein Synthesis',
  organelleEnvironment: 'transcription-splice',
  animationMode: 'transcription-splice',
  overallEquation: 'Pre-mRNA (Capless, Introns) → 5\'-m⁷G Cap + Spliced Exons + 3\'-Poly(A) Tail (+ Excised Lariat)',
  inputsSummary: ['Nascent Pre-mRNA (Exons + Introns)', 'GTP + SAM (for 5\'-m⁷G Cap)', 'ATP (for 3\'-Polyadenylation)', 'U1, U2, U4, U5, U6 snRNPs'],
  outputsSummary: ['Mature Export-Ready mRNA', 'Excised Intron Lariat'],
  biologicalImportance: 'Protects mRNA from exonuclease decay, enables nuclear pore export & ribosome recognition, and expands human proteome diversity (~20,000 genes → >100,000 proteins) via alternative splicing.',
  regulationSummary: ['SR proteins promote exon inclusion; hnRNPs mask splice sites to achieve tissue-specific alternative isoforms.'],
  clinicalRelevance: ['Spinal Muscular Atrophy (SMA) antisense drug Nusinersen modulates SMN2 exon 7 splicing; β-thalassemia mutations disrupt β-globin splice donor/acceptor GU-AG sites.'],
  commonMisconceptions: [{ myth: 'Spliceosome uses standard proteins rather than RNA catalysis.', reality: 'The spliceosome is a catalytic ribozyme! U2/U6 snRNA folds inside the core (with Mg²⁺ ions) to catalyze both transesterification steps.' }],
  quizQuestions: [
    { id: 'sp-q1', question: 'What unusual linkage joins the 5\'-end of eukaryotic mRNA to its protective 7-methylguanosine cap?', options: ['3\'→5\' peptide bond', '5\'→5\' triphosphate bridge', '2\'→5\' phosphodiester bond'], correctIndex: 1, explanation: 'Guanylyltransferase joins GMP to the mRNA 5\'-diphosphate via a unique inverted 5\'–5\' triphosphate linkage recognized by eIF4E.' },
  ],
  visualReference: {
    environmentTitle: 'Nuclear Pre-mRNA Strand + Looping Spliceosome Lariat',
    spatialLayout: 'Continuous pre-mRNA ribbon bearing 5\' m⁷G cap (left), looping central intron bridged by snRNP spliceosome core releasing an excised lariat, and Poly(A) polymerase adding 3\' adenosines (right).',
    directionalFlow: '5\'-m⁷G Capping → Transesterification Step 1 (2\'-OH Branch-A Attack → Lariat) → Step 2 (Exon Ligation) → 3\'-Poly(A) Tail.',
    keyVisualCues: ['Inverted 5\'-5\' Cap sphere', 'Bent intron lariat loop anchored at Branch Point A', 'Spliced exons + 200-A Poly(A) tail'],
  },
  simplificationScope: 'Represents the multi-megadalton U1–U6 spliceosome transitions around a single conserved GU–A–AG intron.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_NUCLEUS],
  stages: [
    { id: 'sp-s1', order: 1, name: '1. Co-Transcriptional 5\' m⁷G Capping', compartmentName: 'Pol II Exit Channel', summary: 'Adds inverted 5\'-5\' triphosphate m⁷G cap protecting 5\' end and recruiting eIF4E.', cameraPos: [-2.8, 2.2, 4.6], cameraTarget: [-2.2, 0.4, 0], netYieldBadge: '5\'-m⁷G Cap Attached' },
    { id: 'sp-s2', order: 2, name: '2. Two-Step Spliceosome Intron Lariat & 3\' Poly(A) Tail', compartmentName: 'Nucleoplasm', summary: 'Two transesterifications excise intron lariat without net ATP bond gain in cleavage itself, followed by ~200 nt Poly(A) addition.', cameraPos: [1.8, 2.2, 4.6], cameraTarget: [1.5, 0.3, 0.6], netYieldBadge: 'Mature mRNA' },
  ],
  metabolites: [
    { id: 'sp-pre', name: 'Unprocessed Pre-mRNA (Exon-Intron-Exon)', shortLabel: 'Pre-mRNA', formula: '5\'pppN...GU...A...AG', stageId: 'sp-s1', compartmentId: 'nucleus', role: 'substrate', bioFunction: 'Immature nuclear primary transcript.', reactionRoleSummary: 'Capped & spliced.', position: [-3.4, 0.45, 0], shapeHint: 'nucleotide', color: '#718C9B' },
    { id: 'sp-lariat', name: 'Excised Intron Lariat', shortLabel: 'Intron Lariat', formula: '2\',5\'-Branched Loop', stageId: 'sp-s2', compartmentId: 'nucleus', role: 'intermediate', bioFunction: 'Debranched and recycled in nucleus.', reactionRoleSummary: 'Removed between conserved GU and AG borders.', position: [0.8, 0.95, 1.1], shapeHint: 'ring', color: '#B97C72' },
    { id: 'sp-mature', name: 'Mature Spliced & Polyadenylated mRNA', shortLabel: 'Mature mRNA', formula: 'm⁷G-Exon1·Exon2-A₂₀₀', stageId: 'sp-s2', compartmentId: 'nucleus', role: 'product', bioFunction: 'Exported via nuclear pores to ribosomes.', reactionRoleSummary: 'Ready for Translation.', position: [3.6, 0.45, 0.35], shapeHint: 'nucleotide', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-sp-cap', name: '5\' Capping Enzymes (Triphosphatase / Guanylyltransferase / MTase)', shortLabel: 'Capping Complex', ecOrFamily: 'RNGTT / RNMT', stageId: 'sp-s1', compartmentId: 'nucleus', functionDesc: 'Builds inverted m⁷G(5\')ppp(5\')N cap using GTP & SAM.', position: [-2.0, 0.1, 0], color: '#B58261' },
    { id: 'enz-sp-splice', name: 'Spliceosome Ribozyme Core (U1/U2/U4/U5/U6 snRNPs)', shortLabel: 'Spliceosome', ecOrFamily: 'Dynamic RNP Machine', stageId: 'sp-s2', compartmentId: 'nucleus', functionDesc: 'Recognizes 5\' GU, Branch-site A, and 3\' AG to ligate exons and excise lariat.', isHelicase: true, position: [0.8, 0.25, 0.55], color: '#82799B' },
  ],
  steps: [
    { id: 'sp-step-1', stageId: 'sp-s1', title: '5\'-m⁷G(5\')ppp(5\')N Capping (After ~25 nt)', equationText: '5\'-ppp-RNA + GTP + SAM → m⁷Gppp-RNA + Pᵢ + PPᵢ + SAH', reactantIds: ['sp-pre'], productIds: ['sp-pre'], enzymeId: 'enz-sp-cap', cofactorsIn: ['GTP', 'S-Adenosylmethionine (SAM)'], deltaGNote: 'Protects against 5\'→3\' Xrn exonucleases immediately during transcription', l1: 'A protective methylated G-cap is snapped backwards onto the front of the mRNA.', l2: 'Recruited selectively to RNA Pol II Ser-5 phosphorylated CTD so bacterial or Pol III RNAs never get m⁷G capped.', l3: 'Cap-Binding Complex (CBC) escorts mRNA out the Nuclear Pore Complex.', l4: 'EIF4E binds the m⁷G cap in the cytosol to start translation.' },
    { id: 'sp-step-2', stageId: 'sp-s2', title: 'Spliceosome Lariat Excision, Exon Ligation & Poly(A) Tail', equationText: 'Exon1-GU–A–AG-Exon2 + ATP(Poly-A) → m⁷G-Exon1·Exon2-A₂₀₀ + Intron Lariat', reactantIds: ['sp-pre'], productIds: ['sp-lariat', 'sp-mature'], enzymeId: 'enz-sp-splice', cofactorsIn: ['U1–U6 snRNPs', '~200 ATP'], deltaGNote: 'Two zero-net-bond isoenergetic transesterifications (ATP used by helicase proofreading)', l1: 'Introns loop into a lasso ("lariat") and pop out while coding exons fuse seamlessly and get a long A-tail.', l2: 'Branch-point adenosine 2\'-OH attacks 5\' splice site GU (forming lariat); freed Exon1 3\'-OH then attacks 3\' AG.', l3: 'Cleavage at AAUAAA adds ~200 adenosines via template-independent Poly(A) Polymerase (PABP protected).', l4: 'Exon Junction Complexes (EJCs) verify intact reading frames during Pioneer Translation (Nonsense-Mediated Decay).' },
  ],
});

// 16. TRANSLATION
export const TRANSLATION_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 16,
  id: 'translation-3d',
  name: 'Translation (Ribosomal Polypeptide Synthesis)',
  category: 'Genetics & Protein Synthesis',
  organelleEnvironment: 'ribosome-er-golgi',
  animationMode: 'translation-elongation',
  overallEquation: 'mRNA (n Codons) + n Aminoacyl-tRNAs + 2n GTP (Elongation) → Polypeptide + n tRNAs + 2n GDP',
  inputsSummary: ['Mature 5\'-mRNA (AUG Start → UAA/UAG/UGA Stop)', '20 Charged Aminoacyl-tRNAs (requires ATP in tRNA charging!)', 'GTP (eIF2, eEF1A, eEF2)'],
  outputsSummary: ['Nascent N→C Polypeptide Chain', 'Uncharged tRNAs + GDP + Pᵢ'],
  biologicalImportance: 'Decodes linear 4-letter nucleic acid sequence via the genetic code into functional 3D catalytic and structural proteins.',
  regulationSummary: ['eIF2α phosphorylation shuts down global translation during viral or amino-acid starvation stress.', 'mTORC1 phosphorylates 4E-BP1, unleashing eIF4E to accelerate growth translation.'],
  clinicalRelevance: ['Antibiotics selectively target bacterial 30S/50S ribosomes: Streptomycin (A-site misreading), Tetracycline (blocks A-site), Erythromycin (exit tunnel), Chloramphenicol (50S peptidyl transferase).'],
  commonMisconceptions: [{ myth: 'Peptide bond formation on the ribosome is directly driven by GTP hydrolysis or ribosomal proteins.', reality: 'The 23S/28S rRNA acts as a RIBOZYME peptidyl transferase! Aminoacyl-tRNA high-energy ester bond pays for peptide formation; GTP pays for tRNA fidelity (EF-Tu) and translocation (EF-G).' }],
  quizQuestions: [
    { id: 'tl-q1', question: 'Which RNA molecule inside the large ribosomal subunit (50S/60S) actually catalyzes peptide bond formation?', options: ['Initiator tRNA', 'mRNA Shine-Dalgarno sequence', '23S (prok) / 28S (euk) rRNA (Ribozyme)'], correctIndex: 2, explanation: 'High-resolution X-ray crystal structures proved zero protein side chains sit within 18 Å of the active site — translation is catalyzed purely by rRNA.' },
  ],
  visualReference: {
    environmentTitle: '80S/70S Ribosome Cradle Scanning mRNA (E–P–A Sites)',
    spatialLayout: 'Large 60S + Small 40S subunits clamp horizontally across the 5\'→3\' mRNA strand displaying E (Exit), P (Peptidyl), and A (Aminoacyl) tRNA pockets + growing polypeptide emerging upward.',
    directionalFlow: 'AUG Start Assembly → Aminoacyl-tRNA Delivery (A site) → Peptidyl Transfer (P→A) → EF-G Translocation (A→P→E) → Stop Factor Release.',
    keyVisualCues: ['Clamshell 60S/40S Ribosome on mRNA rail', 'Three charged/spent tRNA stations', 'Emerging coiled nascent peptide chain'],
  },
  simplificationScope: 'Animates A→P→E elongation cycle without depicting individual eIF4F mRNA closed-loop bridges.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_RIBOSOME],
  stages: [
    { id: 'tl-s1', order: 1, name: '1. Initiation at AUG Codon & Charged tRNA-Met', compartmentName: 'Ribosome P-Site', summary: 'Small subunit locates AUG start codon and clamps with Large subunit so Met-tRNAᵢ occupies P site.', cameraPos: [-2.4, 2.2, 4.6], cameraTarget: [-1.4, 0.3, 0], netYieldBadge: 'Initiation Complex (P-Site Full)' },
    { id: 'tl-s2', order: 2, name: '2. A-Site Decoding, Ribozyme Peptide Bond & EF-G Translocation', compartmentName: 'A → P → E Sites', summary: 'EF-Tu/eEF1A screens codon-anticodon fit; 28S rRNA forms peptide bond; EF-G/eEF2 shifts 1 codon.', cameraPos: [1.0, 2.2, 4.6], cameraTarget: [0.5, 0.4, 0], netYieldBadge: '+1 Amino Acid / Cycle (2 GTP)' },
  ],
  metabolites: [
    { id: 'tl-aa', name: 'Incoming Charged Aminoacyl-tRNA (A-Site)', shortLabel: 'aa-tRNA (A)', formula: '3\'-CCA-Ester-aa', stageId: 'tl-s1', compartmentId: 'ribosome-cytosol', role: 'substrate', bioFunction: 'Brings cognate amino acid matching A-site codon.', reactionRoleSummary: 'Accepts growing peptide onto its α-NH₂.', position: [-2.5, 0.95, 0.7], shapeHint: 'nucleotide', color: '#B58261' },
    { id: 'tl-pept', name: 'Peptidyl-tRNA (P-Site Intermediate)', shortLabel: 'Peptidyl-tRNA', formula: 'tRNA-Peptide', stageId: 'tl-s2', compartmentId: 'ribosome-cytosol', role: 'intermediate', bioFunction: 'Holds growing N→C polypeptide at P-site.', reactionRoleSummary: 'Transferred to A-site aminoacyl-tRNA.', position: [0.0, 0.45, 0.15], shapeHint: 'polypeptide', color: '#78977D' },
    { id: 'tl-poly', name: 'Released Folded Polypeptide (N→C)', shortLabel: 'Polypeptide', formula: 'Protein Chain', stageId: 'tl-s2', compartmentId: 'ribosome-cytosol', role: 'product', bioFunction: 'Complete primary amino-acid sequence freed at UAA/UAG/UGA.', reactionRoleSummary: 'Folds directly or enters ER.', position: [2.4, 1.0, -0.35], shapeHint: 'polypeptide', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-tl-ribosome', name: '80S/70S Ribosome (Peptidyl Transferase Ribozyme)', shortLabel: 'Ribosome E–P–A', ecOrFamily: 'EC 2.3.2.12 (28S rRNA)', stageId: 'tl-s1', compartmentId: 'ribosome-cytosol', functionDesc: 'Decodes mRNA triplet codons 5\'→3\' and catalyzes peptide bonds N→C.', isRibosome: true, position: [0.0, 0.35, 0.1], color: '#B58261' },
    { id: 'enz-tl-rf', name: 'EF-G Translocase & Stop Release Factor (eRF1)', shortLabel: 'EF-G / Release Factor', ecOrFamily: 'GTPase Switches', stageId: 'tl-s2', compartmentId: 'ribosome-cytosol', functionDesc: 'Slides ribosome 3 bases downstream per GTP and hydrolyzes finished chain at Stop codons.', position: [2.2, 0.25, 0.3], color: '#82799B' },
  ],
  steps: [
    { id: 'tl-step-1', stageId: 'tl-s1', title: 'AUG Assembly & Kinetic A-Site Codon Proofreading', equationText: '40S·Met-tRNAᵢ·mRNA + 60S → 80S Initiation  |  aa-tRNA·eEF1A·GTP → A-Site Bind', reactantIds: ['tl-aa'], productIds: ['tl-pept'], enzymeId: 'enz-tl-ribosome', cofactorsIn: ['Initiation Factors', 'GTP'], deltaGNote: 'Kinetic proofreading pause after eEF1A GTP hydrolysis rejects non-cognate tRNAs', l1: 'The ribosome locks onto the AUG start signal and brings the matching amino-acid tRNA into slot A.', l2: 'Anticodon-codon H-bonds are verified stereochemically by 16S/18S A1492/A1493 bases before GTP hydrolyzes.', l3: 'Note that charging each tRNA beforehand with Aminoacyl-tRNA Synthetase already cost 2 ATP bond equivalents (ATP → AMP + PPᵢ)!', l4: 'Total cellular energy per peptide bond = 4 high-energy bonds (2 ATP equiv charging + 2 GTP elongation).' },
    { id: 'tl-step-2', stageId: 'tl-s2', title: '28S rRNA Peptidyl Transfer, EF-G Slide & Stop Release', equationText: 'Peptidyl(n)-tRNA(P) + aa-tRNA(A) → Peptidyl(n+1)-tRNA(A) + eEF2·GTP → Released Protein', reactantIds: ['tl-pept'], productIds: ['tl-poly'], enzymeId: 'enz-tl-rf', cofactorsIn: ['eEF2 · GTP', 'Release Factor (UAA/UAG/UGA)'], deltaGNote: 'Ribozyme catalysis adds amino acids strictly from N-terminus → C-terminus', l1: 'The ribosome snaps the growing protein chain onto the new amino acid, slides down one codon, and releases the finished protein at Stop.', l2: 'Ribosomal peptidyl transferase aligns reactants via proton shuttle; eEF2 shifts P/A tRNAs into E/P positions; eRF1 mimics a tRNA at Stop codons.', l3: 'Polysomes translate dozens of copies of the same protein simultaneously along one mRNA.', l4: 'N-terminal signal peptides pause elongation via SRP to dock onto ER Sec61 translocons.' },
  ],
});

// 17. PROTEIN FOLDING & POST-TRANSLATIONAL MODIFICATION
export const PROTEIN_FOLDING_PTM_PATHWAY: PathwayDefinition = buildPathwayDefinition({
  catalogNumber: 17,
  id: 'protein-folding-3d',
  name: 'Protein Folding, Chaperonins & Post-Translational Modification',
  category: 'Genetics & Protein Synthesis',
  organelleEnvironment: 'ribosome-er-golgi',
  animationMode: 'translation-elongation',
  overallEquation: 'Nascent Chain + Chaperones (ATP) + ER/Golgi Enzymes → Native 3D Structure (S–S, Glycans, Phospho/Cleavage)',
  inputsSummary: ['Unfolded Nascent Polypeptide', 'HSP70 / GroEL-TRiC + ATP', 'PDI (Disulfides) + Dolichol-Oligosaccharide + Golgi'],
  outputsSummary: ['Biologically Active Native Protein', 'Secretory / Organelle Targeting Tags (e.g. M6P)', 'Degraded Misfolds via Ubiquitin-Proteasome'],
  biologicalImportance: 'Translates 1D linear polypeptide information (Anfinsen principle) in crowded cellular interiors into functional 3D folds without toxic amyloid aggregation.',
  regulationSummary: ['Unfolded Protein Response (UPR: IRE1, PERK, ATF6) expands ER chaperones (BiP) when misfolded chains build up.', 'Calnexin/Calreticulin quality-control cycle retains monoglucosylated glycoproteins until properly folded.'],
  clinicalRelevance: ['Amyloidoses & neurodegenerative disorders (Alzheimer Aβ, Parkinson α-synuclein, Prion PrPSc) involve β-sheet misfolding aggregates.', 'Scurvy impairs prolyl hydroxylase vitamin-C cofactor, destabilizing collagen triple helices.'],
  commonMisconceptions: [{ myth: 'Chaperonins force proteins into unnatural shapes against thermodynamics.', reality: 'Chaperones do not alter the final native minimum — they use ATP to shield hydrophobic patches in an isolated barrel so kinetic misfolding/aggregation does not trap the chain.' }],
  quizQuestions: [
    { id: 'pf-q1', question: 'What is the primary thermodynamic driving force folding soluble globular proteins inside water?', options: ['Covalent peptide crosslinks', 'Hydrophobic Effect (burying nonpolar side chains away from water entropy)', 'ATP inside the native protein'], correctIndex: 1, explanation: 'Sequestering hydrophobic side chains inside the core releases ordered clathrate water shells, raising water entropy (+ΔS).' },
  ],
  visualReference: {
    environmentTitle: 'Ribosome Exit → Cytosolic Chaperonin + ER/Golgi Cisternae',
    spatialLayout: 'Nascent unfolded coil emerges from ribosome on left into an ATP-gated Chaperonin barrel and enters folded purple ER/Golgi cisternal membranes on right for disulfide & glycan PTM.',
    directionalFlow: 'Nascent Chain → HSP70/TRiC Folding Cage → ER Sec61 + PDI Disulfide + N-Glycosylation → Golgi Cis→Trans Sorting / Proteasome QC.',
    keyVisualCues: ['Folding helical beads', 'Chaperonin folding cage', 'Stacked purple ER/Golgi sheets'],
  },
  simplificationScope: 'Follows one secretory/cytosolic prototype across cytosolic folding and ER/Golgi maturation.',
  references: [SCIENTIFIC_REFERENCE_LIBRARY.alberts, SCIENTIFIC_REFERENCE_LIBRARY.lehninger],
  compartments: [COMP_RIBOSOME, COMP_ER_GOLGI],
  stages: [
    { id: 'pf-s1', order: 1, name: '1. Hydrophobic Collapse & ATP Chaperonin Folding Cage', compartmentName: 'Cytosol', summary: 'HSP70 clamps nascent hydrophobic patches while TRiC/GroEL provides an isolated Anfinsen folding chamber.', cameraPos: [-1.4, 2.2, 4.6], cameraTarget: [-0.8, 0.2, 0], netYieldBadge: 'Native Tertiary Fold' },
    { id: 'pf-s2', order: 2, name: '2. ER Disulfide Bridging, Glycosylation & Golgi Sorting', compartmentName: 'ER → Golgi', summary: 'PDI forms oxidizing S–S crosslinks, OST adds N-glycans, and Golgi adds targeting tags.', cameraPos: [2.8, 2.2, 4.8], cameraTarget: [2.8, 0.1, 0.2], netYieldBadge: 'Mature Modified Protein' },
  ],
  metabolites: [
    { id: 'pf-unfold', name: 'Unfolded Nascent Polypeptide', shortLabel: 'Unfolded Chain', formula: 'Exposed Hydrophobics', stageId: 'pf-s1', compartmentId: 'ribosome-cytosol', role: 'substrate', bioFunction: 'Linear peptide emerging from 60S exit tunnel.', reactionRoleSummary: 'Stabilized by HSP70/BiP.', position: [-2.8, 0.45, 0], shapeHint: 'polypeptide', color: '#B58261' },
    { id: 'pf-folded', name: 'Folded Tertiary Protein Domain', shortLabel: 'Folded 3D Domain', formula: 'Native α/β Core', stageId: 'pf-s1', compartmentId: 'ribosome-cytosol', role: 'intermediate', bioFunction: 'Buried hydrophobic core & active cleft.', reactionRoleSummary: 'Enters maturation or secretory pathway.', position: [0.3, 0.45, 0.2], shapeHint: 'macromolecule', color: '#78977D' },
    { id: 'pf-mature', name: 'Post-Translationally Modified Protein', shortLabel: 'Glyco-S–S Protein', formula: 'Mature Functional Unit', stageId: 'pf-s2', compartmentId: 'er-golgi', role: 'product', bioFunction: 'Active enzyme, receptor, or secreted hormone.', reactionRoleSummary: 'Disulfide-locked & glycan-tagged.', position: [3.6, 0.45, 0.45], shapeHint: 'macromolecule', color: '#9BB59F' },
  ],
  enzymes: [
    { id: 'enz-pf-chap', name: 'HSP70 & GroEL/TRiC Chaperonin Cage', shortLabel: 'Chaperonin Cage', ecOrFamily: 'ATPase Molecular Chaperone', stageId: 'pf-s1', compartmentId: 'ribosome-cytosol', functionDesc: 'Uses ATP binding/hydrolysis cycles to enclose unfolded domains inside a hydrophilic chamber.', isRibosome: false, position: [-1.1, 0.15, 0], color: '#718C9B' },
    { id: 'enz-pf-er', name: 'PDI, OST N-Glycosyltransferase & Golgi Kinases', shortLabel: 'ER PDI / Golgi PTM', ecOrFamily: 'EC 5.3.4.1 / 2.4.99.18', stageId: 'pf-s2', compartmentId: 'er-golgi', functionDesc: 'Catalyzes oxidizing disulfide S–S exchange, Asn N-linked glycosylation, and proteolysis/M6P sorting.', position: [2.7, 0.25, 0.2], color: '#82799B' },
  ],
  steps: [
    { id: 'pf-step-1', stageId: 'pf-s1', title: 'Molten Globule Funnel & Chaperonin Encapsulation', equationText: 'Extended Chain + n ATP → Hydrophobic Core → Native Conformation + n ADP + n Pᵢ', reactantIds: ['pf-unfold'], productIds: ['pf-folded'], enzymeId: 'enz-pf-chap', cofactorsIn: ['ATP'], deltaGNote: 'Funnel landscape minimizes free energy (ΔG_folding ≈ -20 to -60 kJ/mol)', l1: 'Helpers called chaperones cradle fresh protein chains so they fold cleanly instead of clumping together.', l2: 'Hydrophobic residues collapse inward milliseconds after ribosomal exit; ATP-gated chaperonin cages give kinetically trapped peptides another chance.', l3: 'Terminally misfolded ER proteins undergo ERAD retrotranslocation, K48 polyubiquitination, and 26S Proteasome degradation.', l4: 'Cysteine disulfide isomerases cannot operate properly in the reducing cytosol — only inside oxidizing ER lumen or bacterial periplasm.' },
    { id: 'pf-step-2', stageId: 'pf-s2', title: 'ER Disulfide Bridging, N-Glycosylation & Golgi PTM', equationText: 'Folded Core + Dolichol-PP-Glycan + Ero1/PDI → Disulfide-Locked Glycoprotein', reactantIds: ['pf-folded'], productIds: ['pf-mature'], enzymeId: 'enz-pf-er', cofactorsIn: ['Dolichol-Glycan', 'GSSG/Ero1', 'ATP / SAM / Ascorbate'], deltaGNote: 'Covalent PTMs lock quaternary stability, activity switches, and traffic ZIP codes', l1: 'Inside the ER and Golgi cisternae, enzymes attach protective sugar trees and strong sulfur staples.', l2: 'N-linked Glc₃Man₉GlcNAc₂ blocks attach en bloc to Asn-X-Ser/Thr; Golgi Mannose-6-phosphate sends hydrolases to lysosomes.', l3: 'Reversible Ser/Thr/Tyr phosphorylation switches enzymes ON/OFF rapidly without re-synthesizing proteins.', l4: 'Zymogen proteolysis (proinsulin → insulin; trypsinogen → trypsin) activates irreversibly on demand.' },
  ],
});

export const GENETICS_SYNTHESIS_PATHWAYS: PathwayDefinition[] = [
  DNA_REPLICATION_PATHWAY,
  TRANSCRIPTION_PATHWAY,
  RNA_SPLICING_PATHWAY,
  TRANSLATION_PATHWAY,
  PROTEIN_FOLDING_PTM_PATHWAY,
];
