import type { StudyResource, ToolModule } from '../types/science';

export const FEATURED_TOOLS: ToolModule[] = [
  {
    id: 'periodic-table-tool',
    name: 'Interactive Periodic Table',
    subject: 'chemistry',
    kind: 'Reference Explorer',
    description:
      'All 118 elements with atomic number, mass, category filters, electron configuration, and verified physical properties.',
    route: '/chemistry/periodic-table',
    status: 'Live in V2.0',
    highlights: ['118 Verified Elements', 'Category & Block Filters', 'Detailed Element Inspector'],
  },
  {
    id: 'scientific-calculators-tool',
    name: 'Scientific Calculators Suite',
    subject: 'interdisciplinary',
    kind: 'Computation Engine',
    description:
      '37 verified calculators spanning Biology, Chemistry, and Physics with SI units, input validation, and step-by-step solutions.',
    route: '/tools/calculators',
    status: 'Live in V2.0',
    highlights: ['6 Biology Calculators', '11 Chemistry Calculators', '20 Physics Calculators'],
  },
  {
    id: '3d-science-explorer-tool',
    name: '3D Science Explorer',
    subject: 'interdisciplinary',
    kind: 'Interactive 3D',
    description:
      'Inspect 19 interactive WebGL 3D models across Biology, Chemistry, and Physics with exploded views and camera presets.',
    route: '/explorer-3d',
    status: 'Interactive Preview',
    highlights: ['Cells, DNA, Heart, Brain & Enzymes', '8 Molecules, Atom & NaCl Lattice', 'EM Waves, Projectile & Optics Ray'],
  },
  {
    id: 'circuit-builder-tool',
    name: 'Interactive Circuit Builder',
    subject: 'physics',
    kind: 'Physics Lab',
    description:
      'Assemble series and parallel DC circuits with batteries, resistors, LEDs, bulbs, switches, capacitors, and virtual meters.',
    route: '/simulations/circuits',
    status: 'Live in V2.0',
    highlights: ['Series & Parallel Topologies', 'Ohm’s Law Analysis', 'Invalid Circuit Warnings'],
  },
  {
    id: 'pathway-explorer-tool',
    name: 'Biological Pathway Explorer',
    subject: 'biology',
    kind: 'Metabolic Visualiser',
    description:
      'Interactive step-by-step flow diagrams for glycolysis, Krebs cycle, electron transport chain, photosynthesis, and protein synthesis.',
    route: '/simulations/pathways',
    status: 'Live in V2.0',
    highlights: ['Enzyme & Cofactor Tracking', 'Input/Output Balance', 'Educational vs Full Mechanism Notes'],
  },
  {
    id: 'virtual-labs-tool',
    name: 'Virtual Scientific Laboratories',
    subject: 'interdisciplinary',
    kind: 'Virtual Lab',
    description:
      'Perform virtual Biology microscopy, Chemistry acid-base titration, and Physics circuit measurements with simulated readings.',
    route: '/labs',
    status: 'Live in V2.0',
    highlights: ['Biology Microscope', 'Chemistry Titration Bench', 'Physics DC Circuit Bench'],
  },
];

export const RECENT_RESOURCES: StudyResource[] = [
  {
    id: 'res-cell-organelles-sheet',
    title: 'Eukaryotic Organelles & Membrane Structure Summary',
    subject: 'biology',
    kind: 'Notes',
    summary: 'Concise comparison of nucleus, mitochondria, ER, Golgi apparatus, lysosomes, and chloroplasts.',
    route: '/topic/biology/prokaryotic-and-eukaryotic-cells',
    addedLabel: 'Version 1.0 Launch',
    readTime: '6 min read',
  },
  {
    id: 'res-stoichiometry-guide',
    title: 'Mole Concept, Molar Mass & Stoichiometry Formula Sheet',
    subject: 'chemistry',
    kind: 'Formula Sheet',
    summary: 'Core SI unit conversions linking mass, moles, molarity, gas volume, and Avogadro’s constant.',
    route: '/topic/chemistry/stoichiometry-and-the-mole',
    addedLabel: 'Version 1.0 Launch',
    readTime: '5 min read',
  },
  {
    id: 'res-mechanics-equations',
    title: 'Classical Mechanics & Kinematics Reference Sheet',
    subject: 'physics',
    kind: 'Cheat Sheet',
    summary: 'Uniform acceleration equations, Newton’s three laws, work-energy theorem, and momentum conservation.',
    route: '/topic/physics/newtons-laws-of-motion',
    addedLabel: 'Version 1.0 Launch',
    readTime: '6 min read',
  },
  {
    id: 'res-central-dogma',
    title: 'Central Dogma: Replication, Transcription & Translation',
    subject: 'biology',
    kind: 'Summary',
    summary: 'Stepwise overview of DNA polymerase, RNA polymerase, codons, and ribosomal peptide synthesis.',
    route: '/topic/biology/dna-replication-and-protein-synthesis',
    addedLabel: 'Version 1.0 Launch',
    readTime: '7 min read',
  },
  {
    id: 'res-acid-base-ph',
    title: 'Acids, Bases & Logarithmic pH Scale Guide',
    subject: 'chemistry',
    kind: 'Exam Guide',
    summary: 'Distinguishing strong and weak electrolytes, conjugate pairs, and pH calculations at 25 °C.',
    route: '/topic/chemistry/acids-bases-and-ph',
    addedLabel: 'Version 1.0 Launch',
    readTime: '5 min read',
  },
  {
    id: 'res-dc-circuits',
    title: 'Ohm’s Law, Series & Parallel Circuits Quick Revision',
    subject: 'physics',
    kind: 'Notes',
    summary: 'Equivalent resistance derivations, Kirchhoff’s current and voltage rules, and electrical power.',
    route: '/topic/physics/ohms-law-and-circuits',
    addedLabel: 'Version 1.0 Launch',
    readTime: '5 min read',
  },
];

export interface QuickQuizQuestion {
  id: string;
  subject: 'biology' | 'chemistry' | 'physics';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SAMPLE_DIAGNOSTIC_QUIZ: QuickQuizQuestion[] = [
  {
    id: 'q1',
    subject: 'biology',
    question: 'Which organelle is the primary site of oxidative phosphorylation (ATP synthesis) in eukaryotic cells?',
    options: ['Golgi apparatus', 'Mitochondrion', 'Lysosome', 'Smooth endoplasmic reticulum'],
    correctIndex: 1,
    explanation:
      'Mitochondria house the citric acid cycle in their matrix and the electron transport chain + ATP synthase across the inner mitochondrial membrane.',
  },
  {
    id: 'q2',
    subject: 'chemistry',
    question: 'What is the pH of a dilute 0.001 mol/L aqueous HCl solution at 25 °C (assuming complete dissociation)?',
    options: ['1.0', '2.0', '3.0', '11.0'],
    correctIndex: 2,
    explanation:
      'HCl is a strong monoprotic acid, so [H⁺] ≈ 10⁻³ mol/L. Therefore pH = −log₁₀(10⁻³) = 3.0.',
  },
  {
    id: 'q3',
    subject: 'physics',
    question: 'A 4.0 kg object experiences a net horizontal force of 12 N. What is its acceleration?',
    options: ['0.33 m/s²', '3.0 m/s²', '8.0 m/s²', '48 m/s²'],
    correctIndex: 1,
    explanation: 'By Newton’s second law, a = F_net / m = 12 N / 4.0 kg = 3.0 m/s².',
  },
  {
    id: 'q4',
    subject: 'biology',
    question: 'During transcription in molecular biology, which enzyme synthesizes an RNA strand from a DNA template?',
    options: ['DNA helicase', 'RNA polymerase', 'DNA ligase', 'Peptidyl transferase'],
    correctIndex: 1,
    explanation:
      'RNA polymerase binds to a promoter region on DNA and catalyzes the synthesis of complementary RNA in the 5′ → 3′ direction.',
  },
  {
    id: 'q5',
    subject: 'physics',
    question: 'Two identical 6.0 Ω resistors are connected in parallel. What is their equivalent resistance?',
    options: ['1.5 Ω', '3.0 Ω', '6.0 Ω', '12.0 Ω'],
    correctIndex: 1,
    explanation: 'For parallel resistors, 1/R_eq = 1/6.0 + 1/6.0 = 2/6.0 = 1/3.0, so R_eq = 3.0 Ω.',
  },
];
