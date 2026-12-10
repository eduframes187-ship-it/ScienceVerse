export type ScaleId =
  | 'organism'
  | 'organ'
  | 'tissue'
  | 'cell'
  | 'organelle'
  | 'molecule'
  | 'atom';

export interface ScaleLevel {
  id: ScaleId;
  order: number;
  title: string;
  approxSizeLabel: string;
  exponentMeters: number;
  subject: 'biology' | 'chemistry' | 'physics';
  summary: string;
  keyStructures: string[];
  observationTool: string;
  linked3DModelId?: string;
  linkedTopicRoute: string;
  linkedLabRoute?: string;
}

export const SCIENTIFIC_SCALES: ScaleLevel[] = [
  {
    id: 'organism',
    order: 1,
    title: 'Organism Level',
    approxSizeLabel: '~10⁰ m (0.1 m – 2 m)',
    exponentMeters: 0,
    subject: 'biology',
    summary:
      'A complete living individual—integrating coordinated organ systems to maintain homeostasis, grow, respond to stimuli, and reproduce.',
    keyStructures: ['Human body', 'Flowering plant', 'Nervous & endocrine integration'],
    observationTool: 'Macroscopic anatomical observation',
    linked3DModelId: 'bio-brain-3d',
    linkedTopicRoute: '/topic/biology/nervous-and-endocrine-coordination',
    linkedLabRoute: '/labs',
  },
  {
    id: 'organ',
    order: 2,
    title: 'Organ Level',
    approxSizeLabel: '~10⁻¹ m (2 cm – 25 cm)',
    exponentMeters: -1,
    subject: 'biology',
    summary:
      'Distinct structural units formed by multiple tissues working together for specialized physiological functions such as pumping blood or processing neural signals.',
    keyStructures: ['Four-chambered human heart', 'Cerebral cortex & cerebellum', 'Plant leaf'],
    observationTool: 'Clinical imaging & dissection models',
    linked3DModelId: 'bio-heart-3d',
    linkedTopicRoute: '/topic/biology/human-circulatory-and-respiratory-systems',
  },
  {
    id: 'tissue',
    order: 3,
    title: 'Tissue Level',
    approxSizeLabel: '~10⁻³ m (100 µm – 5 mm)',
    exponentMeters: -3,
    subject: 'biology',
    summary:
      'Organized sheets or bundles of similar cells and extracellular matrix performing shared mechanical, transport, or signaling tasks.',
    keyStructures: ['Cardiac muscle fibers', 'Vascular xylem/phloem', 'Epithelial linings'],
    observationTool: 'Low-power light stereomicroscope',
    linked3DModelId: 'bio-plant-cell-3d',
    linkedTopicRoute: '/topic/biology/prokaryotic-and-eukaryotic-cells',
    linkedLabRoute: '/labs',
  },
  {
    id: 'cell',
    order: 4,
    title: 'Cellular Level',
    approxSizeLabel: '~10⁻⁵ m (10 µm – 100 µm)',
    exponentMeters: -5,
    subject: 'biology',
    summary:
      'The fundamental membrane-bound unit of life—enclosed by a selectively permeable phospholipid bilayer regulating internal metabolism.',
    keyStructures: ['Eukaryotic animal cell', 'Plant cell with cell wall', 'Prokaryotic bacteria (~1–5 µm)'],
    observationTool: 'Compound optical microscope (100×–400×)',
    linked3DModelId: 'bio-cell-3d',
    linkedTopicRoute: '/topic/biology/prokaryotic-and-eukaryotic-cells',
    linkedLabRoute: '/labs',
  },
  {
    id: 'organelle',
    order: 5,
    title: 'Organelle Level',
    approxSizeLabel: '~10⁻⁶ m (0.2 µm – 5 µm)',
    exponentMeters: -6,
    subject: 'biology',
    summary:
      'Membrane-enclosed sub-cellular compartments and macromolecular machines inside eukaryotes that isolate specialized chemistry such as ATP synthesis or protein folding.',
    keyStructures: ['Mitochondrion', 'Chloroplast thylakoids', 'Ribosome & Golgi apparatus'],
    observationTool: 'Transmission electron microscope (TEM)',
    linked3DModelId: 'bio-enzyme-3d',
    linkedTopicRoute: '/simulations/pathways',
  },
  {
    id: 'molecule',
    order: 6,
    title: 'Molecular Level',
    approxSizeLabel: '~10⁻⁹ m (0.3 nm – 3 nm)',
    exponentMeters: -9,
    subject: 'chemistry',
    summary:
      'Discrete covalently bonded assemblies whose 3D geometry, polarity, and functional groups determine chemical reactivity and biological recognition.',
    keyStructures: ['DNA base-pair rungs (~2 nm wide)', 'Glucose (C₆H₁₂O₆)', 'Water (H₂O, 104.5°)'],
    observationTool: 'X-ray crystallography & cryo-EM',
    linked3DModelId: 'bio-dna-3d',
    linkedTopicRoute: '/topic/chemistry/chemical-bonding-and-geometry',
  },
  {
    id: 'atom',
    order: 7,
    title: 'Atomic Level',
    approxSizeLabel: '~10⁻¹⁰ m (50 pm – 250 pm)',
    exponentMeters: -10,
    subject: 'physics',
    summary:
      'Dense positively charged nucleus (protons + neutrons, ~10⁻¹⁵ m) surrounded by quantized electron probability orbitals spanning picometers.',
    keyStructures: ['K/L/M electron shells', 'Valence electrons', 'Nucleon core'],
    observationTool: 'Scanning tunneling microscopy & atomic spectroscopy',
    linked3DModelId: 'chem-atom-shells',
    linkedTopicRoute: '/topic/chemistry/atomic-structure-and-orbitals',
  },
];
