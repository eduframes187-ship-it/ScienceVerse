import type { TopicItem } from '../types/science';
import { EXPANDED_TOPICS } from './topicsExpansion.ts';

const CORE_TOPICS: TopicItem[] = [
  // BIOLOGY
  {
    id: 'bio-cell-structure',
    slug: 'prokaryotic-and-eukaryotic-cells',
    subject: 'biology',
    categoryId: 'cell-biology',
    categoryName: 'Cell Biology',
    title: 'Prokaryotic and Eukaryotic Cells',
    summary:
      'Compare membrane-bound compartmentalization, genetic organization, and organelle specialization across bacteria, archaea, and eukaryotes.',
    explanation: [
      'All living organisms are composed of cells, the smallest units capable of independent metabolism and reproduction. Modern cell theory establishes that all cells arise from pre-existing cells and carry hereditary information in DNA.',
      'Prokaryotic cells (Bacteria and Archaea) lack a membrane-enclosed nucleus; their circular chromosome resides in a nucleoid region alongside 70S ribosomes and a surrounding cell wall.',
      'Eukaryotic cells (animals, plants, fungi, and protists) partition biochemical processes into specialized membrane-bound organelles—including the nucleus, mitochondria, endoplasmic reticulum, Golgi apparatus, lysosomes, and (in plants/algae) chloroplasts.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'State the three core tenets of classical and modern cell theory.',
      'Distinguish prokaryotic nucleoids from eukaryotic membrane-bound nuclei.',
      'Explain how organelle compartmentalization improves metabolic efficiency.',
    ],
    diagramId: 'eukaryotic-cell',
    diagramCaption: 'Generalized eukaryotic cell illustrating nucleus, ER, Golgi apparatus, mitochondria, ribosomes, and plasma membrane.',
    keyDefinitions: [
      {
        term: 'Organelle',
        definition: 'A specialized intracellular structure performing a distinct biochemical function within a cell.',
      },
      {
        term: 'Nucleoid',
        definition: 'An irregular, non-membrane-bound region in prokaryotes containing the primary circular DNA molecule.',
      },
      {
        term: 'Endosymbiosis',
        definition: 'Evolutionary origin of mitochondria and chloroplasts from ancestral engulfed prokaryotes.',
      },
    ],
    equations: [
      {
        label: 'Optical Magnification',
        formula: 'M = Image Size / Actual Size',
        units: '× (dimensionless)',
        note: 'Convert both measurements to the same unit (µm or mm) before dividing.',
      },
      {
        label: 'Surface-Area-to-Volume Ratio (Sphere)',
        formula: 'SA / V = 3 / r',
        units: 'm⁻¹ (or µm⁻¹)',
        note: 'Explains why smaller cells exchange nutrients and wastes faster relative to volume.',
      },
    ],
    keyTakeaways: [
      'Both prokaryotic and eukaryotic cells share a plasma membrane, cytoplasm, DNA, and ribosomes.',
      'Compartmentalization allows incompatible chemical reactions (such as lysosomal digestion and ATP synthesis) to proceed simultaneously.',
      'Surface-area-to-volume ratio constrains maximum cell size without membrane folding.',
    ],
    checkQuiz: [
      {
        question: 'Which feature is shared by BOTH prokaryotic and eukaryotic cells?',
        options: ['Membrane-bound nucleus', 'Mitochondria', 'Ribosomes and plasma membrane', 'Golgi apparatus'],
        correctIndex: 2,
        explanation: 'All cellular organisms possess a plasma membrane, cytoplasm, DNA, and ribosomes for protein synthesis.',
      },
      {
        question: 'Which organelle modifies, sorts, and packages proteins arriving from the ER?',
        options: ['Lysosome', 'Golgi apparatus', 'Nucleolus', 'Centriole'],
        correctIndex: 1,
        explanation: 'The Golgi apparatus processes and sorts proteins and lipids into secretory vesicles.',
      },
    ],
    modelNote:
      'Textbook organelle diagrams illustrate generalized idealized cells; real cells vary widely in organelle density depending on tissue specialization.',
    relatedSlugs: ['cellular-respiration-glycolysis-krebs', 'dna-replication-and-protein-synthesis'],
    popular: true,
  },
  {
    id: 'bio-dna-central-dogma',
    slug: 'dna-replication-and-protein-synthesis',
    subject: 'biology',
    categoryId: 'molecular-biology',
    categoryName: 'Molecular Biology',
    title: 'DNA Replication & Protein Synthesis',
    summary:
      'Trace genetic information flow from semi-conservative DNA replication through RNA transcription and ribosomal translation.',
    explanation: [
      'Deoxyribonucleic acid (DNA) stores genetic information in antiparallel nucleotide strands stabilized by complementary base pairing: adenine (A) pairs with thymine (T) via two hydrogen bonds, and cytosine (C) pairs with guanine (G) via three hydrogen bonds.',
      'During semi-conservative replication, DNA helicase unwinds the double helix and DNA polymerase synthesizes a new complementary strand in the 5′ → 3′ direction, yielding two helices each containing one original strand and one new strand.',
      'Gene expression follows the central dogma: RNA polymerase transcribes DNA into messenger RNA (mRNA, using uracil U instead of T), and ribosomes translate mRNA codons into polypeptide chains using transfer RNA (tRNA) anticodons.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Apply Chargaff’s base-pairing rules (A–T, C–G) to predict complementary sequences.',
      'Explain why DNA replication is termed semi-conservative and why leading/lagging strands differ.',
      'Differentiate transcription in the nucleus from translation at ribosomes.',
    ],
    diagramId: 'dna-central-dogma',
    diagramCaption: 'Central Dogma of molecular biology: DNA replication, transcription to mRNA, and translation to protein.',
    keyDefinitions: [
      {
        term: 'Codon',
        definition: 'A sequence of three consecutive mRNA nucleotides specifying a particular amino acid or stop signal.',
      },
      {
        term: 'RNA Polymerase',
        definition: 'Enzyme that synthesizes an RNA transcript complementary to a DNA template strand.',
      },
      {
        term: 'Semi-conservative Replication',
        definition: 'Replication mechanism in which each daughter DNA molecule retains one parental strand.',
      },
    ],
    equations: [
      {
        label: 'Chargaff Pairing Constraint',
        formula: '%A = %T,   %G = %C,   %A + %G = 50%',
        units: 'mol %',
        note: 'Applies to standard double-stranded B-DNA.',
      },
    ],
    keyTakeaways: [
      'DNA polymerase synthesizes exclusively in the 5′ → 3′ direction.',
      '64 possible triplet codons encode 20 standard amino acids plus 3 stop signals (degenerate code).',
      'Mutations in coding sequences can be silent, missense, nonsense, or frameshift.',
    ],
    checkQuiz: [
      {
        question: 'If double-stranded DNA contains 22% Adenine (A), what percentage is Guanine (G)?',
        options: ['22%', '28%', '44%', '56%'],
        correctIndex: 1,
        explanation: 'A = T = 22% (44% total), leaving 56% for G + C, so G = C = 28%.',
      },
    ],
    modelNote:
      'This summary presents the core canonical pathway; eukaryotic gene expression also involves splicing, chromatin remodeling, and post-translational modification.',
    relatedSlugs: ['prokaryotic-and-eukaryotic-cells', 'mendelian-genetics-and-inheritance'],
    popular: true,
  },
  {
    id: 'bio-cellular-respiration',
    slug: 'cellular-respiration-glycolysis-krebs',
    subject: 'biology',
    categoryId: 'biological-pathways',
    categoryName: 'Biological Pathways',
    title: 'Cellular Respiration: Glycolysis to ETC',
    summary:
      'Follow how cells extract chemical energy from glucose across glycolysis, the Krebs cycle, and the mitochondrial electron transport chain.',
    explanation: [
      'Cellular respiration oxidizes glucose into carbon dioxide and water while conserving free energy in adenosine triphosphate (ATP).',
      'Glycolysis occurs in the cytosol without oxygen, converting one 6-carbon glucose into two 3-carbon pyruvate molecules with a net yield of 2 ATP and 2 NADH.',
      'In aerobic eukaryotes, pyruvate enters the mitochondrial matrix, forms acetyl-CoA, and enters the Krebs (citric acid) cycle, generating NADH and FADH₂. Those electron carriers power proton pumping across the inner mitochondrial membrane so ATP synthase produces the bulk of cellular ATP (~30–32 ATP total per glucose in typical mammalian estimates).',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Locate glycolysis, Krebs cycle, and oxidative phosphorylation within the cell.',
      'Track carbon inputs and outputs across each stage of aerobic respiration.',
      'Distinguish substrate-level phosphorylation from chemiosmotic oxidative phosphorylation.',
    ],
    diagramId: 'cellular-respiration-flow',
    diagramCaption: 'Three-stage flow of aerobic cellular respiration from cytosolic glycolysis to mitochondrial ETC.',
    keyDefinitions: [
      {
        term: 'ATP (Adenosine Triphosphate)',
        definition: 'Primary energy currency of the cell, releasing free energy upon hydrolysis to ADP and Pᵢ.',
      },
      {
        term: 'Chemiosmosis',
        definition: 'ATP synthesis driven by a proton (H⁺) electrochemical gradient across a membrane.',
      },
    ],
    equations: [
      {
        label: 'Overall Aerobic Respiration Summary',
        formula: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + Energy (ATP + heat)',
        units: 'mol',
        note: 'Actual ATP yield (~30–32 ATP) depends on shuttle systems and proton leak.',
      },
    ],
    keyTakeaways: [
      'Oxygen serves as the final electron acceptor at Complex IV of the electron transport chain, forming H₂O.',
      'Without oxygen, cells regenerate NAD⁺ via lactic acid or alcoholic fermentation.',
    ],
    checkQuiz: [
      {
        question: 'Where does glycolysis occur inside a eukaryotic cell?',
        options: ['Mitochondrial matrix', 'Cytosol', 'Inner mitochondrial membrane', 'Nucleus'],
        correctIndex: 1,
        explanation: 'All ten enzymatic reactions of glycolysis take place in the cytosol.',
      },
    ],
    modelNote:
      'ATP yield figures (~30–32 ATP) are modern physiological estimates rather than fixed stoichiometric constants.',
    relatedSlugs: ['prokaryotic-and-eukaryotic-cells', 'photosynthesis-and-calvin-cycle'],
    popular: false,
  },
  {
    id: 'bio-photosynthesis',
    slug: 'photosynthesis-and-calvin-cycle',
    subject: 'biology',
    categoryId: 'biological-pathways',
    categoryName: 'Biological Pathways',
    title: 'Photosynthesis & The Calvin Cycle',
    summary:
      'Examine how chloroplasts capture photon energy in thylakoid membranes to drive carbon fixation in the stroma.',
    explanation: [
      'Oxygenic photosynthesis in plants, algae, and cyanobacteria converts light energy, water, and atmospheric CO₂ into carbohydrates and molecular oxygen.',
      'Light-dependent reactions inside thylakoid membranes split H₂O, release O₂, and generate ATP and NADPH. In the surrounding chloroplast stroma, the Calvin cycle uses RuBisCO to fix CO₂ onto RuBP, consuming ATP and NADPH to synthesize glyceraldehyde-3-phosphate (G3P).',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Separate light reactions (thylakoid) from Calvin cycle carbon fixation (stroma).',
      'Identify RuBisCO as the primary CO₂-fixing enzyme in C3 plants.',
    ],
    diagramId: 'photosynthesis-calvin',
    diagramCaption: 'Coupling of thylakoid light reactions and stromal Calvin cycle inside a chloroplast.',
    keyDefinitions: [
      { term: 'RuBisCO', definition: 'Ribulose-1,5-bisphosphate carboxylase-oxygenase, catalyzing carbon fixation in the Calvin cycle.' },
      { term: 'Photolysis', definition: 'Light-driven splitting of water molecules at Photosystem II releasing O₂, protons, and electrons.' },
    ],
    equations: [
      {
        label: 'Net Photosynthesis Equation',
        formula: '6 CO₂ + 6 H₂O + Light → C₆H₁₂O₆ + 6 O₂',
        units: 'mol',
      },
    ],
    keyTakeaways: [
      'Released O₂ originates from water (H₂O), not from carbon dioxide.',
      'ATP and NADPH link thylakoid electron transport to stromal sugar synthesis.',
    ],
    checkQuiz: [
      {
        question: 'In oxygenic photosynthesis, what molecule is the direct source of released O₂ gas?',
        options: ['Carbon dioxide (CO₂)', 'Water (H₂O)', 'Glucose', 'NADPH'],
        correctIndex: 1,
        explanation: 'Isotopic ¹⁸O labeling confirmed that oxygen gas comes from splitting H₂O at Photosystem II.',
      },
    ],
    relatedSlugs: ['cellular-respiration-glycolysis-krebs'],
    popular: false,
  },
  {
    id: 'bio-mendelian-genetics',
    slug: 'mendelian-genetics-and-inheritance',
    subject: 'biology',
    categoryId: 'genetics',
    categoryName: 'Genetics',
    title: 'Mendelian Genetics & Inheritance',
    summary:
      'Understand alleles, dominance, segregation, independent assortment, and probability ratios in genetic crosses.',
    explanation: [
      'Diploid organisms inherit two copies (alleles) of each autosomal gene—one from each parent. Gregor Mendel’s Law of Segregation states that allele pairs separate during gamete formation (meiosis) so each gamete carries one allele per locus.',
      'The Law of Independent Assortment states that genes on different chromosomes (or far apart on the same chromosome) assort independently during metaphase I of meiosis.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 5,
    learningObjectives: [
      'Distinguish genotype from phenotype and homozygous from heterozygous states.',
      'Predict monohybrid (3:1) and dihybrid (9:3:3:1) phenotypic ratios under complete dominance.',
    ],
    keyDefinitions: [
      {
        term: 'Allele',
        definition: 'An alternative molecular form of a gene located at a specific chromosomal locus.',
      },
      {
        term: 'Hardy-Weinberg Equilibrium',
        definition: 'Null model describing constant allele and genotype frequencies in the absence of evolutionary forces.',
      },
    ],
    equations: [
      {
        label: 'Hardy-Weinberg Equations',
        formula: 'p + q = 1,   p² + 2pq + q² = 1',
        units: 'frequency (0–1)',
        note: 'Assumes large population, random mating, no mutation, no migration, and no selection.',
      },
    ],
    keyTakeaways: [
      'Punnett squares visualize probability distributions, not guaranteed small-sample outcomes.',
      'Many real traits show incomplete dominance, codominance, polygenic inheritance, or linkage.',
    ],
    checkQuiz: [
      {
        question: 'In a monohybrid cross Aa × Aa under complete dominance, what fraction of offspring show the recessive phenotype?',
        options: ['0%', '25%', '50%', '75%'],
        correctIndex: 1,
        explanation: 'Genotypes are 1 AA : 2 Aa : 1 aa, so 1/4 (25%) are homozygous recessive (aa).',
      },
    ],
    relatedSlugs: ['dna-replication-and-protein-synthesis'],
    popular: false,
  },
  {
    id: 'bio-human-circulatory',
    slug: 'human-circulatory-and-respiratory-systems',
    subject: 'biology',
    categoryId: 'human-physiology',
    categoryName: 'Human Physiology',
    title: 'Human Circulatory & Respiratory Systems',
    summary:
      'Explore double circulation, cardiac chambers, alveolar gas exchange, and hemoglobin oxygen transport.',
    explanation: [
      'The human cardiovascular system uses a four-chambered heart driving two loops: the pulmonary circuit (right ventricle → lungs → left atrium) and the systemic circuit (left ventricle → body tissues → right atrium).',
      'In the lungs, thin alveolar membranes and dense capillary beds allow passive diffusion of O₂ into blood and CO₂ into alveolar air down their partial pressure gradients.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'Trace oxygenated and deoxygenated blood through all four heart chambers and major vessels.',
      'Explain how partial pressure gradients drive alveolar gas exchange.',
    ],
    keyDefinitions: [
      {
        term: 'Cardiac Output',
        definition: 'Volume of blood pumped by each ventricle per minute, equal to heart rate × stroke volume.',
      },
      {
        term: 'Alveoli',
        definition: 'Microscopic air sacs in the lungs specialized for rapid O₂/CO₂ diffusion.',
      },
    ],
    equations: [
      {
        label: 'Cardiac Output',
        formula: 'CO = HR × SV',
        units: 'L/min (HR in beats/min, SV in L/beat)',
      },
    ],
    keyTakeaways: [
      'Arteries carry blood away from the heart; veins return blood toward the heart.',
      'Hemoglobin binds up to four O₂ molecules cooperatively depending on local partial pressure and pH.',
    ],
    checkQuiz: [
      {
        question: 'Which blood vessels always carry blood away from the heart?',
        options: ['Veins', 'Arteries', 'Venules', 'Lymphatics'],
        correctIndex: 1,
        explanation: 'Arteries carry blood away from cardiac ventricles (note: the pulmonary artery carries deoxygenated blood to the lungs).',
      },
    ],
    relatedSlugs: ['cellular-respiration-glycolysis-krebs'],
    popular: false,
  },
  {
    id: 'bio-nervous-endocrine',
    slug: 'nervous-and-endocrine-coordination',
    subject: 'biology',
    categoryId: 'human-anatomy',
    categoryName: 'Human Anatomy',
    title: 'Nervous & Endocrine Coordination',
    summary:
      'Contrast rapid electrical-chemical signaling in neurons with slower blood-borne hormonal regulation.',
    explanation: [
      'Homeostasis relies on two complementary control networks: the nervous system sends rapid millisecond action potentials along axons and neurotransmitters across synapses, whereas the endocrine system secretes hormones into the bloodstream for sustained systemic regulation.',
      'Negative feedback loops—such as insulin/glucagon blood-glucose control and hypothalamic-pituitary-thyroid signaling—stabilize internal physiological variables.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Compare resting membrane potential (~−70 mV) with action potential depolarization.',
      'Contrast peptide surface-receptor hormones with lipid-soluble steroid nuclear receptors.',
    ],
    keyDefinitions: [
      { term: 'Synapse', definition: 'Junction where an axon terminal communicates with another neuron or effector cell.' },
      { term: 'Negative Feedback', definition: 'Regulatory loop where a physiological response counteracts the initial stimulus.' },
    ],
    equations: [],
    keyTakeaways: [
      'Myelin sheaths speed action potential conduction via saltatory jumping between nodes of Ranvier.',
      'Hormones act only on target cells expressing specific complementary receptors.',
    ],
    checkQuiz: [
      {
        question: 'Which pancreatic hormone lowers elevated blood glucose by promoting cellular uptake and glycogen storage?',
        options: ['Glucagon', 'Insulin', 'Adrenaline', 'Thyroxine'],
        correctIndex: 1,
        explanation: 'Pancreatic beta cells secrete insulin in response to high blood glucose.',
      },
    ],
    relatedSlugs: ['human-circulatory-and-respiratory-systems'],
    popular: false,
  },

  // CHEMISTRY
  {
    id: 'chem-atomic-bonding',
    slug: 'atomic-structure-and-chemical-bonding',
    subject: 'chemistry',
    categoryId: 'chemical-bonding',
    categoryName: 'Chemical Bonding',
    title: 'Atomic Structure & Chemical Bonding',
    summary:
      'Connect valence electron configurations and electronegativity differences to ionic, covalent, and metallic bonding.',
    explanation: [
      'Atoms consist of a dense positively charged nucleus (protons and neutrons) surrounded by electrons occupying quantized orbitals (s, p, d, f). Chemical reactivity is governed primarily by outermost valence electrons.',
      'When atoms interact, large electronegativity differences favor electron transfer and electrostatic attraction (ionic bonding, e.g., NaCl). Smaller differences favor shared electron pairs (covalent bonding, e.g., H₂O, CH₄), while delocalized valence electrons bind metal cations in metallic lattices.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'Relate atomic number (Z) and mass number (A) to proton, neutron, and electron counts.',
      'Classify bonds as ionic, polar covalent, or nonpolar covalent using electronegativity differences.',
    ],
    diagramId: 'atomic-orbitals',
    diagramCaption: 'Comparison of electrostatic ion transfer (NaCl) versus shared electron-pair covalent bonding (H₂).',
    keyDefinitions: [
      {
        term: 'Electronegativity',
        definition: 'A measure of an atom’s tendency to attract shared bonding electrons toward itself.',
      },
      {
        term: 'Valence Electrons',
        definition: 'Electrons in the outermost principal energy shell available for bond formation.',
      },
    ],
    equations: [
      {
        label: 'Mass Number Relation',
        formula: 'A = Z + N',
        units: 'nucleon count (dimensionless)',
        note: 'Z = protons, N = neutrons.',
      },
    ],
    keyTakeaways: [
      'Ionic compounds form extended crystal lattices rather than isolated neutral molecules.',
      'Molecular shape (VSEPR) and bond polarity together determine overall molecular polarity.',
    ],
    checkQuiz: [
      {
        question: 'Which bond type involves the sharing of valence electron pairs between nonmetal atoms?',
        options: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Van der Waals force'],
        correctIndex: 1,
        explanation: 'Covalent bonds form when atoms with similar electronegativities share one or more electron pairs.',
      },
    ],
    modelNote:
      'Bond-type thresholds (e.g., ΔEN ≈ 1.7–2.0) are useful rules of thumb; real bonds exist on a continuous spectrum.',
    relatedSlugs: ['stoichiometry-and-the-mole', 'acids-bases-and-ph'],
    popular: true,
  },
  {
    id: 'chem-stoichiometry-mole',
    slug: 'stoichiometry-and-the-mole',
    subject: 'chemistry',
    categoryId: 'stoichiometry',
    categoryName: 'Stoichiometry',
    title: 'Stoichiometry & The Mole Concept',
    summary:
      'Bridge atomic-scale particle counts with laboratory masses, molarity, and limiting-reagent reaction yields.',
    explanation: [
      'Because atoms and molecules are extraordinarily small, chemistry counts entities in moles. One mole contains exactly 6.02214076 × 10²³ elementary entities (Avogadro’s constant, Nₐ).',
      'Balanced chemical equations express molar ratios between reactants and products by conserving every element’s atom count. Comparing available moles divided by stoichiometric coefficients identifies the limiting reagent that caps maximum theoretical product yield.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Convert fluently between sample mass (g), moles (mol), and particle count.',
      'Calculate molarity (mol/L) and perform dilution calculations using C₁V₁ = C₂V₂.',
      'Identify the limiting reagent in a balanced reaction.',
    ],
    keyDefinitions: [
      {
        term: 'Molar Mass (M)',
        definition: 'Mass of one mole of a substance, expressed in g/mol (or kg/mol in strict SI).',
      },
      {
        term: 'Limiting Reagent',
        definition: 'The reactant completely consumed first, determining the maximum theoretical product yield.',
      },
    ],
    equations: [
      {
        label: 'Moles from Mass',
        formula: 'n = m / M',
        units: 'mol (m in g, M in g/mol)',
      },
      {
        label: 'Molarity & Dilution',
        formula: 'c = n / V,   C₁V₁ = C₂V₂',
        units: 'mol/L, L',
      },
    ],
    keyTakeaways: [
      'Always balance the chemical equation before applying mole ratios.',
      'Percentage yield = (Actual Yield / Theoretical Yield) × 100%.',
    ],
    checkQuiz: [
      {
        question: 'How many moles of H₂O (molar mass 18.015 g/mol) are present in 36.03 g of pure water?',
        options: ['0.5 mol', '1.0 mol', '2.0 mol', '18.0 mol'],
        correctIndex: 2,
        explanation: 'n = m / M = 36.03 / 18.015 = 2.00 moles.',
      },
    ],
    relatedSlugs: ['atomic-structure-and-chemical-bonding', 'acids-bases-and-ph'],
    popular: true,
  },
  {
    id: 'chem-acids-bases-ph',
    slug: 'acids-bases-and-ph',
    subject: 'chemistry',
    categoryId: 'acids-and-bases',
    categoryName: 'Acids and Bases',
    title: 'Acids, Bases & The pH Scale',
    summary:
      'Explore Brønsted-Lowry proton transfer, autoionization of water, logarithmic pH calculations, and neutralization.',
    explanation: [
      'In the Brønsted-Lowry model, an acid is a proton (H⁺) donor and a base is a proton acceptor. In aqueous solution, protons associate with water molecules to form hydronium ions (H₃O⁺).',
      'Pure water undergoes slight autoionization with ion product Kw = [H⁺][OH⁻] = 1.0 × 10⁻¹⁴ at 25 °C (298.15 K). Because hydrogen ion concentrations span many orders of magnitude, acidity is measured on the logarithmic pH scale.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 5,
    learningObjectives: [
      'Compute pH and pOH from [H⁺] and [OH⁻] for strong acids and bases.',
      'Distinguish strong acids (complete dissociation) from weak acids (partial equilibrium dissociation).',
    ],
    diagramId: 'acid-base-ph-scale',
    diagramCaption: 'Logarithmic aqueous pH scale from 0 (strongly acidic) to 14 (strongly basic) at 25 °C.',
    keyDefinitions: [
      {
        term: 'pH',
        definition: 'Negative base-10 logarithm of hydrogen ion activity (approximated by molar concentration [H⁺] in dilute solutions).',
      },
      {
        term: 'Conjugate Base',
        definition: 'Species remaining after a Brønsted-Lowry acid donates a proton.',
      },
    ],
    equations: [
      {
        label: 'pH & Water Autoionization (25 °C)',
        formula: 'pH = −log₁₀[H⁺],   pH + pOH = 14.00',
        units: 'dimensionless',
        note: 'At temperatures other than 25 °C, neutral pH shifts because Kw is temperature-dependent.',
      },
    ],
    keyTakeaways: [
      'Each 1-unit decrease in pH corresponds to a 10-fold increase in [H⁺].',
      'Neutralization between a strong acid and strong base yields water and an aqueous salt.',
    ],
    checkQuiz: [
      {
        question: 'If an aqueous solution has pH = 4 at 25 °C, what is its pOH?',
        options: ['4', '7', '10', '14'],
        correctIndex: 2,
        explanation: 'At 25 °C, pH + pOH = 14, so pOH = 14 − 4 = 10.',
      },
    ],
    relatedSlugs: ['stoichiometry-and-the-mole'],
    popular: false,
  },
  {
    id: 'chem-gas-laws',
    slug: 'ideal-gas-law-and-thermodynamics',
    subject: 'chemistry',
    categoryId: 'physical-chemistry',
    categoryName: 'Physical Chemistry',
    title: 'Ideal Gas Law & Kinetic Theory',
    summary:
      'Relate gas pressure, volume, temperature, and molar quantity through PV = nRT and kinetic molecular assumptions.',
    explanation: [
      'The macroscopic state of a dilute gas is described by pressure (P), volume (V), amount of substance (n), and absolute thermodynamic temperature (T in Kelvin).',
      'Combining Boyle’s, Charles’s, and Avogadro’s empirical laws yields the Ideal Gas Equation PV = nRT, where R = 8.31446 J·mol⁻¹·K⁻¹.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 5,
    learningObjectives: [
      'Convert Celsius temperatures to Kelvin (T(K) = T(°C) + 273.15) before gas calculations.',
      'Apply PV = nRT and the combined gas law with consistent SI units.',
    ],
    keyDefinitions: [
      {
        term: 'Ideal Gas',
        definition: 'Theoretical gas composed of point particles with negligible volume and no intermolecular forces except elastic collisions.',
      },
    ],
    equations: [
      {
        label: 'Ideal Gas Law',
        formula: 'PV = nRT   (R = 8.314 J·mol⁻¹·K⁻¹)',
        units: 'P in Pa, V in m³, n in mol, T in K',
      },
    ],
    keyTakeaways: [
      'Always use absolute temperature in Kelvin in gas law equations.',
      'Real gases deviate from ideal behavior at high pressures and low temperatures.',
    ],
    checkQuiz: [
      {
        question: 'What temperature on the Kelvin scale equals 27 °C?',
        options: ['246.15 K', '273.15 K', '300.15 K', '327.15 K'],
        correctIndex: 2,
        explanation: 'T(K) = T(°C) + 273.15 = 27 + 273.15 = 300.15 K.',
      },
    ],
    modelNote:
      'The ideal gas equation neglects finite molecular volume and intermolecular attractions; van der Waals corrections are required at high pressure.',
    relatedSlugs: ['stoichiometry-and-the-mole'],
    popular: false,
  },

  // PHYSICS
  {
    id: 'phys-newtons-laws',
    slug: 'newtons-laws-of-motion',
    subject: 'physics',
    categoryId: 'mechanics',
    categoryName: 'Mechanics',
    title: 'Newton’s Laws of Motion',
    summary:
      'Analyze inertia, net force and acceleration (F = ma), and action-reaction force pairs in classical mechanics.',
    explanation: [
      'Sir Isaac Newton’s three laws form the foundation of classical mechanics for macroscopic objects moving far below the speed of light.',
      'First Law (Inertia): An object remains at rest or in uniform straight-line motion unless acted upon by a nonzero net external force. Second Law: Acceleration is directly proportional to net force and inversely proportional to mass (F_net = ma). Third Law: Whenever body A exerts a force on body B, body B exerts an equal-magnitude, opposite-direction force on body A.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'Draw clear free-body diagrams identifying all forces acting on a single body.',
      'Apply F_net = ma along orthogonal coordinate axes.',
      'Explain why action-reaction pairs never cancel each other (they act on different bodies).',
    ],
    diagramId: 'free-body-forces',
    diagramCaption: 'Free-body diagram showing normal force, gravitational weight, and horizontal net accelerating force.',
    keyDefinitions: [
      {
        term: 'Inertia',
        definition: 'Resistance of any physical object to a change in its state of velocity, quantified by mass.',
      },
      {
        term: 'Newton (N)',
        definition: 'SI unit of force equal to 1 kg·m/s².',
      },
    ],
    equations: [
      {
        label: 'Newton’s Second Law (Constant Mass)',
        formula: '∑F = m · a',
        units: 'N (kg·m/s²)',
      },
      {
        label: 'Universal Gravitation',
        formula: 'F = G · (m₁m₂) / r²',
        units: 'N (G ≈ 6.6743 × 10⁻¹¹ N·m²/kg²)',
      },
    ],
    keyTakeaways: [
      'Zero net force means zero acceleration (constant velocity), not necessarily zero speed.',
      'Mass is invariant; weight (W = mg) depends on local gravitational field strength.',
    ],
    checkQuiz: [
      {
        question: 'If an object moves at constant velocity in a straight line, what is the net external force acting on it?',
        options: ['Equal to mg', 'Zero', 'Increasing linearly', 'Opposite to velocity'],
        correctIndex: 1,
        explanation: 'Constant velocity means acceleration a = 0, so by F_net = ma, net force is zero.',
      },
    ],
    modelNote:
      'Newtonian mechanics applies accurately when speeds are much less than c (speed of light) and scales exceed atomic wavelengths.',
    relatedSlugs: ['ohms-law-and-circuits', 'waves-optics-and-refraction'],
    popular: true,
  },
  {
    id: 'phys-ohms-law',
    slug: 'ohms-law-and-circuits',
    subject: 'physics',
    categoryId: 'electricity',
    categoryName: 'Electricity',
    title: 'Ohm’s Law & DC Electric Circuits',
    summary:
      'Calculate current, potential difference, equivalent series/parallel resistance, and electrical power in DC networks.',
    explanation: [
      'Electric current (I) measures the rate of flow of electric charge (1 A = 1 C/s), driven by potential difference (voltage V in volts). In ohmic conductors at constant temperature, current is proportional to voltage: V = IR.',
      'In a series circuit, the same current flows through every component and resistances add directly (R_eq = R₁ + R₂ + …). In a parallel circuit, every branch shares the same voltage and reciprocal resistances add (1/R_eq = 1/R₁ + 1/R₂ + …).',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'Apply V = IR and P = VI = I²R = V²/R with proper SI units.',
      'Compute equivalent resistance for pure series and pure parallel resistor networks.',
    ],
    keyDefinitions: [
      {
        term: 'Resistance (R)',
        definition: 'Opposition to steady electric current, measured in ohms (Ω = V/A).',
      },
      {
        term: 'Electrical Power (P)',
        definition: 'Rate of electrical energy transfer or dissipation, measured in watts (W = J/s).',
      },
    ],
    equations: [
      {
        label: 'Ohm’s Law & Power',
        formula: 'V = I · R,   P = V · I = I²R',
        units: 'V (volts), I (amperes), R (ohms), P (watts)',
      },
      {
        label: 'Series & Parallel Resistance',
        formula: 'R_series = ∑Rᵢ,   1 / R_parallel = ∑(1 / Rᵢ)',
        units: 'Ω',
      },
    ],
    keyTakeaways: [
      'Connecting resistors in parallel always lowers equivalent resistance below the smallest branch resistor.',
      'Filament lamps and diodes are non-ohmic: their resistance changes with temperature or voltage.',
    ],
    checkQuiz: [
      {
        question: 'What current flows through a 10 Ω ohmic resistor connected across a 20 V DC supply?',
        options: ['0.5 A', '2.0 A', '10 A', '200 A'],
        correctIndex: 1,
        explanation: 'By Ohm’s Law, I = V / R = 20 V / 10 Ω = 2.0 A.',
      },
    ],
    relatedSlugs: ['newtons-laws-of-motion', 'waves-optics-and-refraction'],
    popular: true,
  },
  {
    id: 'phys-optics-waves',
    slug: 'waves-optics-and-refraction',
    subject: 'physics',
    categoryId: 'optics',
    categoryName: 'Optics',
    title: 'Waves, Refraction & Thin Lenses',
    summary:
      'Understand wave propagation (v = fλ), Snell’s law of refraction, and image formation in converging and diverging lenses.',
    explanation: [
      'Waves transfer energy and momentum without net transport of medium matter. Wave speed equals frequency multiplied by wavelength (v = fλ).',
      'When light crosses a boundary between media of different refractive indices (n = c/v), its speed and wavelength change while frequency remains constant, bending the ray according to Snell’s law. Curved lenses exploit refraction to converge or diverge light rays.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Relate wave speed, frequency, period, and wavelength.',
      'Use Snell’s law and the thin lens equation with standard Cartesian sign conventions.',
    ],
    diagramId: 'wave-refraction',
    diagramCaption: 'Refraction of light toward the normal when entering a higher-refractive-index medium (n₂ > n₁).',
    keyDefinitions: [
      {
        term: 'Refractive Index (n)',
        definition: 'Ratio of the speed of light in vacuum (c) to its phase speed in a medium (v).',
      },
    ],
    equations: [
      {
        label: 'Wave Speed & Snell’s Law',
        formula: 'v = f · λ,   n₁ sin θ₁ = n₂ sin θ₂',
        units: 'v (m/s), f (Hz), λ (m)',
      },
      {
        label: 'Thin Lens Formula',
        formula: '1 / f = 1 / d₀ + 1 / dᵢ',
        units: 'm or cm',
        note: 'Assumes paraxial rays and negligible lens thickness.',
      },
    ],
    keyTakeaways: [
      'Wave frequency stays unchanged when crossing into a new medium.',
      'Total internal reflection occurs when light travels toward a lower-index medium above the critical angle.',
    ],
    checkQuiz: [
      {
        question: 'Which wave property remains unchanged when light crosses from air into glass?',
        options: ['Speed', 'Wavelength', 'Frequency', 'Ray angle'],
        correctIndex: 2,
        explanation: 'Frequency is determined by the source and remains constant across media boundaries.',
      },
    ],
    relatedSlugs: ['ohms-law-and-circuits'],
    popular: false,
  },
  {
    id: 'phys-work-energy',
    slug: 'work-energy-and-momentum',
    subject: 'physics',
    categoryId: 'force-and-energy',
    categoryName: 'Force and Energy',
    title: 'Work, Energy & Linear Momentum',
    summary:
      'Apply conservation of mechanical energy and momentum to collisions, lifting, and dynamical systems.',
    explanation: [
      'Mechanical work transfers energy when a force causes displacement: W = Fd cosθ. By the work-energy theorem, net work equals the change in kinetic energy (½mv²).',
      'In an isolated system with no external net impulse, total linear momentum (p = mv) is conserved in both elastic and inelastic collisions, whereas kinetic energy is conserved only in elastic collisions.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 5,
    learningObjectives: [
      'Compute kinetic energy, gravitational potential energy, and mechanical power.',
      'Distinguish elastic from inelastic collisions using energy and momentum conservation.',
    ],
    keyDefinitions: [
      {
        term: 'Joule (J)',
        definition: 'SI unit of work and energy equal to 1 N·m = 1 kg·m²/s².',
      },
    ],
    equations: [
      {
        label: 'Kinetic & Gravitational Potential Energy',
        formula: 'KE = ½mv²,   PE_g = mgh',
        units: 'J (joules)',
      },
      {
        label: 'Linear Momentum',
        formula: 'p = m · v',
        units: 'kg·m/s',
      },
    ],
    keyTakeaways: [
      'Energy is a scalar quantity; momentum is a vector quantity.',
      'Friction converts macroscopic mechanical energy into internal thermal energy.',
    ],
    checkQuiz: [
      {
        question: 'If a car’s speed doubles, by what factor does its kinetic energy increase?',
        options: ['2×', '3×', '4×', '8×'],
        correctIndex: 2,
        explanation: 'KE = ½mv² is proportional to v², so doubling speed increases KE by 2² = 4×.',
      },
    ],
    relatedSlugs: ['newtons-laws-of-motion'],
    popular: false,
  },
];

export const TOPICS: TopicItem[] = [...CORE_TOPICS, ...EXPANDED_TOPICS];

export function findTopic(subject: string, slug: string): TopicItem | undefined {
  return TOPICS.find((topic) => topic.subject === subject && topic.slug === slug);
}
