export type ConceptNodeKind =
  | 'subject'
  | 'topic'
  | 'formula'
  | 'structure3d'
  | 'pathway'
  | 'calculator';

export interface ConceptGraphNode {
  id: string;
  label: string;
  kind: ConceptNodeKind;
  subject: 'biology' | 'chemistry' | 'physics' | 'interdisciplinary';
  summary: string;
  route: string;
  x: number; // SVG 0..1000 coordinate space
  y: number; // SVG 0..600 coordinate space
}

export interface ConceptGraphEdge {
  from: string;
  to: string;
  relation: string;
}

export const CONCEPT_GRAPH_NODES: ConceptGraphNode[] = [
  // Central Pillars
  {
    id: 'pillar-bio',
    label: 'Biology',
    kind: 'subject',
    subject: 'biology',
    summary: 'Cells, genetics, human physiology, and metabolic biochemistry.',
    route: '/biology',
    x: 180,
    y: 120,
  },
  {
    id: 'pillar-chem',
    label: 'Chemistry',
    kind: 'subject',
    subject: 'chemistry',
    summary: 'Atomic structure, bonding, periodic trends, stoichiometry, and equilibrium.',
    route: '/chemistry',
    x: 500,
    y: 120,
  },
  {
    id: 'pillar-phys',
    label: 'Physics',
    kind: 'subject',
    subject: 'physics',
    summary: 'Motion, forces, energy, waves, optics, and electromagnetism.',
    route: '/physics',
    x: 820,
    y: 120,
  },

  // Topics & Concepts
  {
    id: 'node-cell',
    label: 'Eukaryotic Cell',
    kind: 'topic',
    subject: 'biology',
    summary: 'Membrane-bound organelles dividing metabolic labor.',
    route: '/topic/biology/prokaryotic-and-eukaryotic-cells',
    x: 120,
    y: 265,
  },
  {
    id: 'node-dna',
    label: 'DNA & Central Dogma',
    kind: 'topic',
    subject: 'biology',
    summary: 'Double-helix replication, transcription, and protein synthesis.',
    route: '/topic/biology/dna-structure-and-replication',
    x: 270,
    y: 265,
  },
  {
    id: 'node-bonding',
    label: 'Molecular Bonding',
    kind: 'topic',
    subject: 'chemistry',
    summary: 'Covalent VSEPR angles, polarity, and ionic crystal lattices.',
    route: '/topic/chemistry/chemical-bonding-and-geometry',
    x: 450,
    y: 265,
  },
  {
    id: 'node-stoich',
    label: 'Stoichiometry & Moles',
    kind: 'topic',
    subject: 'chemistry',
    summary: 'Conservation of atoms linking mass, molarity, and balanced equations.',
    route: '/topic/chemistry/stoichiometry-and-the-mole',
    x: 615,
    y: 265,
  },
  {
    id: 'node-optics',
    label: 'Waves & Snell Optics',
    kind: 'topic',
    subject: 'physics',
    summary: 'Refraction, wave interference, wavelength, and focal imaging.',
    route: '/topic/physics/optics-lenses-and-mirrors',
    x: 785,
    y: 265,
  },
  {
    id: 'node-circuits',
    label: 'Electricity & Circuits',
    kind: 'topic',
    subject: 'physics',
    summary: 'Ohm’s law, series/parallel current flow, and electrical power.',
    route: '/topic/physics/electric-circuits-and-ohms-law',
    x: 910,
    y: 265,
  },

  // Pathways, Formulas, 3D Structures & Calculators
  {
    id: 'node-pathways',
    label: 'Metabolic Pathways (ATP)',
    kind: 'pathway',
    subject: 'biology',
    summary: 'Glycolysis, Krebs cycle, ETC, and photosynthesis energy transfer.',
    route: '/simulations/pathways',
    x: 120,
    y: 440,
  },
  {
    id: 'node-3d-bio',
    label: '3D DNA & Heart Models',
    kind: 'structure3d',
    subject: 'biology',
    summary: 'Interactive Three.js anatomical and macromolecular structures.',
    route: '/explore?model=bio-dna-3d',
    x: 280,
    y: 440,
  },
  {
    id: 'node-3d-mol',
    label: '3D Glucose & Benzene',
    kind: 'structure3d',
    subject: 'chemistry',
    summary: 'Ball-and-stick & space-filling geometries in 3D.',
    route: '/explore?model=mol-glucose',
    x: 450,
    y: 440,
  },
  {
    id: 'node-ph-calc',
    label: 'pH & Titration Solver',
    kind: 'calculator',
    subject: 'chemistry',
    summary: 'Calculate pH = -log[H⁺] and test acid-base equivalence in 3D/Lab.',
    route: '/tools/calculators?subject=chemistry&calc=chem-ph',
    x: 615,
    y: 440,
  },
  {
    id: 'node-wave-3d',
    label: '3D Wave Interference',
    kind: 'structure3d',
    subject: 'physics',
    summary: 'Interactive two-source wave surface with live 2D slice oscilloscope.',
    route: '/simulations/physics',
    x: 785,
    y: 440,
  },
  {
    id: 'node-ohm-formula',
    label: 'Ohm’s Law (V = IR)',
    kind: 'formula',
    subject: 'physics',
    summary: 'Solve voltage, resistance, current, and test circuit builds.',
    route: '/simulations/circuits',
    x: 910,
    y: 440,
  },
];

export const CONCEPT_GRAPH_EDGES: ConceptGraphEdge[] = [
  { from: 'pillar-bio', to: 'node-cell', relation: 'contains' },
  { from: 'pillar-bio', to: 'node-dna', relation: 'contains' },
  { from: 'pillar-chem', to: 'node-bonding', relation: 'contains' },
  { from: 'pillar-chem', to: 'node-stoich', relation: 'contains' },
  { from: 'pillar-phys', to: 'node-optics', relation: 'contains' },
  { from: 'pillar-phys', to: 'node-circuits', relation: 'contains' },

  // Cross-disciplinary scientific bridges!
  { from: 'node-cell', to: 'node-pathways', relation: 'hosts mitochondria ATP' },
  { from: 'node-dna', to: 'node-3d-bio', relation: 'visualized by' },
  { from: 'node-dna', to: 'node-bonding', relation: 'hydrogen-bonded base pairs' },
  { from: 'node-bonding', to: 'node-3d-mol', relation: 'shapes 3D' },
  { from: 'node-pathways', to: 'node-3d-mol', relation: 'oxidizes glucose' },
  { from: 'node-stoich', to: 'node-ph-calc', relation: 'quantifies molarity' },
  { from: 'node-optics', to: 'node-wave-3d', relation: 'governed by v=fλ' },
  { from: 'node-circuits', to: 'node-ohm-formula', relation: 'follows' },
];
