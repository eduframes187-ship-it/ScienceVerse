import type { SubjectId } from '../types/science';

export interface SceneNode {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
  radius: number;
  color: string;
  shape?: 'sphere' | 'cylinder' | 'box' | 'torus';
  scale?: [number, number, number];
  rotation?: [number, number, number];
  transparent?: boolean;
  opacity?: number;
  explodeScale?: number; // 0 disables explosion on outer shell
}

export interface SceneBond {
  from: number;
  to: number;
  order?: 1 | 2;
  color?: string;
}

export interface Science3DModel {
  id: string;
  name: string;
  subject: SubjectId;
  category: string;
  formulaOrSubtitle: string;
  description: string;
  limitationNote: string;
  animateHint?: 'spin' | 'wave' | 'none';
  nodes: SceneNode[];
  bonds: SceneBond[];
}

function buildDnaHelixNodes(): { nodes: SceneNode[]; bonds: SceneBond[] } {
  const nodes: SceneNode[] = [];
  const bonds: SceneBond[] = [];
  const steps = 12;
  const radius = 1.35;
  const pitch = 0.45;
  const yStart = -((steps - 1) * pitch) / 2;

  for (let i = 0; i < steps; i++) {
    const theta = i * 0.58;
    const y = yStart + i * pitch;
    const x1 = Math.cos(theta) * radius;
    const z1 = Math.sin(theta) * radius;
    const x2 = Math.cos(theta + Math.PI) * radius;
    const z2 = Math.sin(theta + Math.PI) * radius;
    const pair = i % 2 === 0 ? ['A', 'T'] : ['G', 'C'];

    const idx1 = nodes.length;
    nodes.push({
      id: `dna-1-${i}`,
      label: `${pair[0]}${i + 1}`,
      description: `Strand 1 nucleotide (${pair[0] === 'A' ? 'Adenine' : 'Guanine'}) linked to sugar-phosphate backbone.`,
      position: [x1, y, z1],
      radius: 0.2,
      color: '#0D9488',
    });

    const idx2 = nodes.length;
    nodes.push({
      id: `dna-2-${i}`,
      label: `${pair[1]}${i + 1}`,
      description: `Complementary Strand 2 nucleotide (${pair[1] === 'T' ? 'Thymine' : 'Cytosine'}).`,
      position: [x2, y, z2],
      radius: 0.2,
      color: '#7C3AED',
    });

    bonds.push({ from: idx1, to: idx2, color: '#94A3B8' });
    if (i > 0) {
      bonds.push({ from: idx1 - 2, to: idx1, color: '#14B8A6' });
      bonds.push({ from: idx2 - 2, to: idx2, color: '#8B5CF6' });
    }
  }

  return { nodes, bonds };
}

function buildBenzeneNodes(): { nodes: SceneNode[]; bonds: SceneBond[] } {
  const nodes: SceneNode[] = [];
  const bonds: SceneBond[] = [];
  const rC = 1.4;
  const rH = 2.48;

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    nodes.push({
      id: `C${i + 1}`,
      label: `C${i + 1}`,
      description: 'sp² hybridized aromatic carbon atom in planar hexagonal ring.',
      position: [Math.cos(angle) * rC, Math.sin(angle) * rC, 0],
      radius: 0.34,
      color: '#0284C7',
    });
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    nodes.push({
      id: `H${i + 1}`,
      label: `H${i + 1}`,
      description: 'Terminal hydrogen bonded radially to ring carbon.',
      position: [Math.cos(angle) * rH, Math.sin(angle) * rH, 0],
      radius: 0.21,
      color: '#F8FAFC',
    });
    bonds.push({ from: i, to: (i + 1) % 6, order: i % 2 === 0 ? 2 : 1 });
    bonds.push({ from: i, to: i + 6, order: 1 });
  }
  return { nodes, bonds };
}

function buildNaClLattice(): { nodes: SceneNode[]; bonds: SceneBond[] } {
  const nodes: SceneNode[] = [];
  const bonds: SceneBond[] = [];
  const coords = [-1.1, 0, 1.1];
  const indexMap = new Map<string, number>();

  for (let xi = 0; xi < 3; xi++) {
    for (let yi = 0; yi < 3; yi++) {
      for (let zi = 0; zi < 3; zi++) {
        const isCl = (xi + yi + zi) % 2 === 1;
        const idx = nodes.length;
        indexMap.set(`${xi},${yi},${zi}`, idx);
        nodes.push({
          id: `ion-${xi}-${yi}-${zi}`,
          label: isCl ? 'Cl⁻' : 'Na⁺',
          description: isCl ? 'Chloride anion (larger ionic radius)' : 'Sodium cation (octahedral coordination)',
          position: [coords[xi], coords[yi], coords[zi]],
          radius: isCl ? 0.28 : 0.2,
          color: isCl ? '#059669' : '#7C3AED',
        });
      }
    }
  }

  for (let xi = 0; xi < 3; xi++) {
    for (let yi = 0; yi < 3; yi++) {
      for (let zi = 0; zi < 3; zi++) {
        const cur = indexMap.get(`${xi},${yi},${zi}`)!;
        if (xi + 1 < 3) bonds.push({ from: cur, to: indexMap.get(`${xi + 1},${yi},${zi}`)!, color: '#64748B' });
        if (yi + 1 < 3) bonds.push({ from: cur, to: indexMap.get(`${xi},${yi + 1},${zi}`)!, color: '#64748B' });
        if (zi + 1 < 3) bonds.push({ from: cur, to: indexMap.get(`${xi},${yi},${zi + 1}`)!, color: '#64748B' });
      }
    }
  }

  return { nodes, bonds };
}

function buildEmWaveNodes(): { nodes: SceneNode[]; bonds: SceneBond[] } {
  const nodes: SceneNode[] = [];
  const bonds: SceneBond[] = [];
  const count = 13;
  for (let i = 0; i < count; i++) {
    const z = -2.4 + i * 0.4;
    const phase = (i / (count - 1)) * Math.PI * 2;
    const amp = Math.sin(phase) * 1.15;

    const eIdx = nodes.length;
    nodes.push({
      id: `e-${i}`,
      label: `E${i + 1}`,
      description: 'Electric field oscillation vector (E) perpendicular to propagation axis.',
      position: [0, amp, z],
      radius: 0.13,
      color: '#0284C7',
      explodeScale: 0.4,
    });

    const bIdx = nodes.length;
    nodes.push({
      id: `b-${i}`,
      label: `B${i + 1}`,
      description: 'Orthogonal Magnetic field oscillation vector (B) perpendicular to E and propagation.',
      position: [amp, 0, z],
      radius: 0.13,
      color: '#EA580C',
      explodeScale: 0.4,
    });

    if (i > 0) {
      bonds.push({ from: eIdx - 2, to: eIdx, color: '#0284C7' });
      bonds.push({ from: bIdx - 2, to: bIdx, color: '#EA580C' });
    }
  }
  return { nodes, bonds };
}

function buildProjectile3D(): { nodes: SceneNode[]; bonds: SceneBond[] } {
  const nodes: SceneNode[] = [];
  const bonds: SceneBond[] = [];
  const steps = 11;
  for (let i = 0; i < steps; i++) {
    const u = i / (steps - 1);
    const x = -2.2 + u * 4.4;
    const y = 1.65 * (1 - Math.pow(2 * u - 1, 2)) - 0.55;
    const idx = nodes.length;
    nodes.push({
      id: `proj-${i}`,
      label: i === 5 ? 'Apex (vy=0)' : `t${i}`,
      description:
        i === 5
          ? 'Highest point of parabolic trajectory where vertical velocity vy = 0 while horizontal vx stays constant.'
          : `Trajectory sample ${i + 1} along parabolic free-flight curve.`,
      position: [x, y, 0],
      radius: i === 5 ? 0.24 : 0.14,
      color: i === 5 ? '#EA580C' : '#F59E0B',
    });
    if (i > 0) bonds.push({ from: idx - 1, to: idx, color: '#0284C7' });
  }
  return { nodes, bonds };
}

const dnaData = buildDnaHelixNodes();
const benzeneData = buildBenzeneNodes();
const naclData = buildNaClLattice();
const emWaveData = buildEmWaveNodes();
const projData = buildProjectile3D();

export const SCIENCE_3D_MODELS: Science3DModel[] = [
  // BIOLOGY 3D
  {
    id: 'bio-cell-3d',
    name: 'Animal Cell & Organelles',
    subject: 'biology',
    category: 'Cell Biology',
    formulaOrSubtitle: 'Interactive Eukaryotic Animal Cell Cutaway',
    description: 'Inspect 3D spatial relationships among nucleus, mitochondria, Golgi apparatus, ER, and lysosomes.',
    limitationNote: 'Educational schematic cutaway; cytoskeletal mesh and true organelle crowding are simplified.',
    animateHint: 'spin',
    nodes: [
      { id: 'membrane', label: 'Plasma Membrane', description: 'Fluid phospholipid bilayer enclosing the cytoplasm.', position: [0, 0, 0], radius: 2.35, color: '#10B981', transparent: true, opacity: 0.2, explodeScale: 0 },
      { id: 'nucleus', label: 'Nucleus', description: 'Double-membrane organelle storing chromosomal DNA and nucleolus.', position: [-0.45, 0.2, 0], radius: 0.82, color: '#7C3AED' },
      { id: 'mito1', label: 'Mitochondrion 1', description: 'Powerhouse generating ATP via Krebs cycle & oxidative phosphorylation.', position: [1.15, 0.65, 0.55], radius: 0.38, color: '#F97316', scale: [1.5, 0.7, 0.7] },
      { id: 'mito2', label: 'Mitochondrion 2', description: 'Second aerobic ATP-synthesizing mitochondrion.', position: [0.95, -0.8, -0.45], radius: 0.36, color: '#F97316', scale: [1.4, 0.7, 0.7] },
      { id: 'golgi', label: 'Golgi Apparatus', description: 'Sorts, modifies, and packages proteins/lipids into vesicles.', position: [-1.15, -0.65, 0.5], radius: 0.4, color: '#0D9488', scale: [1.25, 0.45, 0.9] },
      { id: 'er', label: 'Endoplasmic Reticulum', description: 'Rough & smooth membrane network folding secretory proteins and lipids.', position: [0.42, 0.1, 1.0], radius: 0.42, color: '#0284C7', scale: [1.15, 0.6, 0.55] },
      { id: 'lyso', label: 'Lysosome', description: 'Acidic vesicle containing hydrolytic enzymes for cellular recycling.', position: [-0.85, 1.1, -0.55], radius: 0.26, color: '#FB7185' },
    ],
    bonds: [],
  },
  {
    id: 'bio-plant-cell-3d',
    name: 'Plant Cell & Chloroplasts',
    subject: 'biology',
    category: 'Cell Biology',
    formulaOrSubtitle: 'Cellulose Wall, Central Vacuole & Chloroplasts',
    description: 'Explore rigid cell wall architecture, large turgor vacuole, chloroplasts, and nucleus.',
    limitationNote: 'Schematic proportions; plasmodesmata channels across the cell wall are omitted.',
    animateHint: 'spin',
    nodes: [
      { id: 'cellwall', label: 'Cellulose Cell Wall', description: 'Rigid polysaccharide outer boundary providing structural support.', position: [0, 0, 0], radius: 2.3, color: '#059669', shape: 'box', scale: [1.65, 1.35, 1.35], transparent: true, opacity: 0.2, explodeScale: 0 },
      { id: 'vacuole', label: 'Central Vacuole', description: 'Large tonoplast-bound sap sac maintaining osmotic turgor pressure.', position: [0.35, 0.05, 0], radius: 0.95, color: '#38BDF8', scale: [1.15, 0.95, 0.9], transparent: true, opacity: 0.72 },
      { id: 'nucleus', label: 'Nucleus', description: 'Pushed peripherally by the central vacuole; houses plant genome.', position: [-1.1, 0.55, 0.2], radius: 0.55, color: '#7C3AED' },
      { id: 'chloro1', label: 'Chloroplast 1', description: 'Contains chlorophyll & thylakoid grana for photosynthesis.', position: [-0.95, -0.75, 0.6], radius: 0.36, color: '#16A34A', scale: [1.45, 0.65, 0.8] },
      { id: 'chloro2', label: 'Chloroplast 2', description: 'Stroma site of Calvin cycle carbon fixation.', position: [0.95, 0.8, -0.6], radius: 0.36, color: '#16A34A', scale: [1.45, 0.65, 0.8] },
      { id: 'mito', label: 'Mitochondrion', description: 'Supplies cellular ATP via aerobic respiration.', position: [-0.7, -0.4, -0.8], radius: 0.3, color: '#F97316', scale: [1.3, 0.65, 0.65] },
    ],
    bonds: [],
  },
  {
    id: 'bio-dna-3d',
    name: 'DNA Double Helix (B-DNA)',
    subject: 'biology',
    category: 'Molecular Biology',
    formulaOrSubtitle: 'Antiparallel Base-Paired Helical Duplex',
    description: 'Two helical sugar-phosphate backbones paired via complementary A–T and G–C hydrogen-bonded rungs.',
    limitationNote: 'Schematic 12-base-pair cylinder/sphere representation; atomic detail of deoxyribose rings is simplified.',
    animateHint: 'spin',
    nodes: dnaData.nodes,
    bonds: dnaData.bonds,
  },
  {
    id: 'bio-heart-3d',
    name: 'Human Heart (4-Chamber 3D)',
    subject: 'biology',
    category: 'Human Anatomy',
    formulaOrSubtitle: 'Pulmonary & Systemic Double Circulation',
    description: 'Inspect anatomical arrangement of right/left atria, thick muscular ventricles, aorta, and pulmonary trunk.',
    limitationNote: 'Simplified modular 3D chamber geometry for learning circulation paths; valves are not animated.',
    animateHint: 'spin',
    nodes: [
      { id: 'ra', label: 'Right Atrium', description: 'Receives deoxygenated blood from superior & inferior vena cava.', position: [-0.75, 0.65, 0.1], radius: 0.55, color: '#2563EB' },
      { id: 'rv', label: 'Right Ventricle', description: 'Pumps deoxygenated blood to lungs via pulmonary arteries.', position: [-0.65, -0.55, 0.2], radius: 0.65, color: '#1D4ED8', scale: [1, 1.2, 0.9] },
      { id: 'la', label: 'Left Atrium', description: 'Receives oxygenated blood returning from lungs via pulmonary veins.', position: [0.75, 0.65, -0.05], radius: 0.52, color: '#F43F5E' },
      { id: 'lv', label: 'Left Ventricle', description: 'Thickest myocardium pumping oxygenated blood into the systemic aorta.', position: [0.65, -0.6, 0.1], radius: 0.72, color: '#DC2626', scale: [1, 1.3, 0.95] },
      { id: 'aorta', label: 'Aorta Arch', description: 'Major systemic artery distributing oxygenated blood to the body.', position: [0.25, 1.35, -0.1], radius: 0.35, color: '#EF4444', shape: 'torus', scale: [1.4, 1.4, 1.4] },
    ],
    bonds: [{ from: 0, to: 1, color: '#60A5FA' }, { from: 2, to: 3, color: '#FCA5A5' }, { from: 3, to: 4, color: '#EF4444' }],
  },
  {
    id: 'bio-brain-3d',
    name: 'Human Brain Regions',
    subject: 'biology',
    category: 'Human Anatomy',
    formulaOrSubtitle: 'Cerebrum, Cerebellum & Brainstem',
    description: 'Explore major functional divisions: paired cerebral hemispheres, folded cerebellum, and brainstem.',
    limitationNote: 'Simplified lobular model; cortical gyri/sulci and internal limbic nuclei are not detailed.',
    animateHint: 'spin',
    nodes: [
      { id: 'left-hemi', label: 'Left Cerebral Hemisphere', description: 'Higher cognition, speech processing (Broca/Wernicke), and right-side motor control.', position: [-0.68, 0.45, 0], radius: 0.92, color: '#FB7185', scale: [0.85, 1.0, 1.35] },
      { id: 'right-hemi', label: 'Right Cerebral Hemisphere', description: 'Spatial reasoning, pattern integration, and left-side motor control.', position: [0.68, 0.45, 0], radius: 0.92, color: '#F43F5E', scale: [0.85, 1.0, 1.35] },
      { id: 'cerebellum', label: 'Cerebellum', description: 'Coordinates posture, balance, and smooth fine-motor execution.', position: [0, -0.45, -0.85], radius: 0.58, color: '#F59E0B', scale: [1.35, 0.75, 0.85] },
      { id: 'brainstem', label: 'Brainstem (Pons & Medulla)', description: 'Regulates autonomic heart rate, breathing rhythm, and spinal relay.', position: [0, -0.95, 0.15], radius: 0.3, color: '#10B981', shape: 'cylinder', scale: [1, 2.2, 1] },
    ],
    bonds: [],
  },
  {
    id: 'bio-enzyme-3d',
    name: 'Enzyme Active Site & Substrate',
    subject: 'biology',
    category: 'Biochemistry',
    formulaOrSubtitle: 'Catalytic Induced-Fit Binding Complex',
    description: 'Visualize a folded globular protein enzyme cradling its complementary substrate and cofactor.',
    limitationNote: 'Schematic domain model; amino-acid side-chain ribbons are simplified.',
    animateHint: 'spin',
    nodes: [
      { id: 'dom1', label: 'Catalytic Domain A', description: 'Folded polypeptide lobe shaping the active-site pocket.', position: [-0.7, 0.1, 0], radius: 0.95, color: '#059669' },
      { id: 'dom2', label: 'Regulatory Domain B', description: 'Allosteric subunit modulating catalytic efficiency.', position: [0.75, -0.2, 0.15], radius: 0.85, color: '#0D9488' },
      { id: 'substrate', label: 'Substrate Molecule', description: 'Reactant bound selectively within the enzyme active site.', position: [0.05, 0.78, 0.35], radius: 0.38, color: '#F97316' },
      { id: 'cofactor', label: 'Cofactor Ion (Mg²⁺)', description: 'Stabilizes negative charges on transition-state phosphate groups.', position: [-0.05, 0.35, -0.25], radius: 0.22, color: '#7C3AED' },
    ],
    bonds: [{ from: 2, to: 3, color: '#FBBF24' }],
  },

  // CHEMISTRY 3D (all 8 molecules + Bohr atom + NaCl)
  {
    id: 'mol-water',
    name: 'Water (H₂O)',
    subject: 'chemistry',
    category: 'Molecular Structure',
    formulaOrSubtitle: 'Bent Geometry · 104.5°',
    description: 'Polar molecule with two O–H single covalent bonds and two lone electron pairs on oxygen.',
    limitationNote: 'Simplified rigid ball-and-stick geometry; dynamic hydrogen-bond networks are not rendered.',
    nodes: [
      { id: 'O', label: 'O', description: 'Oxygen atom (electronegativity 3.44)', position: [0, 0.3, 0], radius: 0.44, color: '#EF4444' },
      { id: 'H1', label: 'H₁', description: 'Hydrogen atom (δ+)', position: [-0.96, -0.44, 0], radius: 0.26, color: '#E2E8F0' },
      { id: 'H2', label: 'H₂', description: 'Hydrogen atom (δ+)', position: [0.96, -0.44, 0], radius: 0.26, color: '#E2E8F0' },
    ],
    bonds: [{ from: 0, to: 1 }, { from: 0, to: 2 }],
  },
  {
    id: 'mol-co2',
    name: 'Carbon Dioxide (CO₂)',
    subject: 'chemistry',
    category: 'Molecular Structure',
    formulaOrSubtitle: 'Linear Geometry · 180°',
    description: 'Nonpolar linear molecule with two symmetric C=O double bonds canceling individual bond dipoles.',
    limitationNote: 'Simplified rigid model showing 180° equilibrium geometry.',
    nodes: [
      { id: 'C', label: 'C', description: 'sp-hybridized central Carbon atom', position: [0, 0, 0], radius: 0.4, color: '#0284C7' },
      { id: 'O1', label: 'O₁', description: 'Terminal Oxygen double-bonded to Carbon', position: [-1.45, 0, 0], radius: 0.38, color: '#EF4444' },
      { id: 'O2', label: 'O₂', description: 'Terminal Oxygen double-bonded to Carbon', position: [1.45, 0, 0], radius: 0.38, color: '#EF4444' },
    ],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 2 }],
  },
  {
    id: 'mol-methane',
    name: 'Methane (CH₄)',
    subject: 'chemistry',
    category: 'Molecular Structure',
    formulaOrSubtitle: 'Tetrahedral · 109.5°',
    description: 'Simplest alkane with four equivalent C–H bonds directed toward regular tetrahedron corners.',
    limitationNote: 'Static sp³ tetrahedral model; C–H bond vibrations omitted.',
    nodes: [
      { id: 'C', label: 'C', description: 'sp³ Carbon center', position: [0, 0, 0], radius: 0.4, color: '#0284C7' },
      { id: 'H1', label: 'H₁', description: 'Hydrogen vertex 1', position: [0.85, 0.85, 0.85], radius: 0.25, color: '#E2E8F0' },
      { id: 'H2', label: 'H₂', description: 'Hydrogen vertex 2', position: [-0.85, -0.85, 0.85], radius: 0.25, color: '#E2E8F0' },
      { id: 'H3', label: 'H₃', description: 'Hydrogen vertex 3', position: [-0.85, 0.85, -0.85], radius: 0.25, color: '#E2E8F0' },
      { id: 'H4', label: 'H₄', description: 'Hydrogen vertex 4', position: [0.85, -0.85, -0.85], radius: 0.25, color: '#E2E8F0' },
    ],
    bonds: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 }, { from: 0, to: 4 }],
  },
  {
    id: 'mol-ammonia',
    name: 'Ammonia (NH₃)',
    subject: 'chemistry',
    category: 'Molecular Structure',
    formulaOrSubtitle: 'Trigonal Pyramidal · 107°',
    description: 'Polar Lewis base featuring one lone pair above nitrogen and three N–H single bonds.',
    limitationNote: 'Simplified static pyramid; nitrogen umbrella inversion is omitted.',
    nodes: [
      { id: 'N', label: 'N', description: 'Nitrogen atom with 1 lone pair', position: [0, 0.45, 0], radius: 0.42, color: '#7C3AED' },
      { id: 'H1', label: 'H₁', description: 'Hydrogen 1', position: [1.05, -0.35, 0], radius: 0.25, color: '#E2E8F0' },
      { id: 'H2', label: 'H₂', description: 'Hydrogen 2', position: [-0.52, -0.35, 0.91], radius: 0.25, color: '#E2E8F0' },
      { id: 'H3', label: 'H₃', description: 'Hydrogen 3', position: [-0.52, -0.35, -0.91], radius: 0.25, color: '#E2E8F0' },
    ],
    bonds: [{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 }],
  },
  {
    id: 'mol-ethanol',
    name: 'Ethanol (C₂H₅OH)',
    subject: 'chemistry',
    category: 'Organic Chemistry',
    formulaOrSubtitle: 'Primary Alcohol Functional Group (−OH)',
    description: 'Two-carbon alcohol combining a nonpolar ethyl chain with a polar hydrogen-bonding hydroxyl group.',
    limitationNote: 'Fixed staggered conformer; free C–C single-bond rotation is frozen.',
    nodes: [
      { id: 'C1', label: 'C₁', description: 'Methyl carbon (−CH₃)', position: [-1.1, -0.2, 0], radius: 0.38, color: '#0284C7' },
      { id: 'C2', label: 'C₂', description: 'Methylene carbon (−CH₂−)', position: [0.25, 0.4, 0], radius: 0.38, color: '#0284C7' },
      { id: 'O', label: 'O', description: 'Hydroxyl Oxygen (−OH)', position: [1.35, -0.35, 0], radius: 0.38, color: '#EF4444' },
      { id: 'HO', label: 'H(O)', description: 'Polar hydroxyl proton', position: [2.1, 0.15, 0], radius: 0.22, color: '#E2E8F0' },
      { id: 'H1', label: 'H', description: 'Methyl H', position: [-1.9, 0.4, 0], radius: 0.22, color: '#E2E8F0' },
      { id: 'H2', label: 'H', description: 'Methyl H', position: [-1.2, -0.9, 0.75], radius: 0.22, color: '#E2E8F0' },
      { id: 'H3', label: 'H', description: 'Methyl H', position: [-1.2, -0.9, -0.75], radius: 0.22, color: '#E2E8F0' },
      { id: 'H4', label: 'H', description: 'Methylene H', position: [0.3, 1.1, 0.72], radius: 0.22, color: '#E2E8F0' },
      { id: 'H5', label: 'H', description: 'Methylene H', position: [0.3, 1.1, -0.72], radius: 0.22, color: '#E2E8F0' },
    ],
    bonds: [
      { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
      { from: 0, to: 4 }, { from: 0, to: 5 }, { from: 0, to: 6 },
      { from: 1, to: 7 }, { from: 1, to: 8 },
    ],
  },
  {
    id: 'mol-benzene',
    name: 'Benzene (C₆H₆)',
    subject: 'chemistry',
    category: 'Organic Chemistry',
    formulaOrSubtitle: 'Planar Aromatic Ring · 120°',
    description: 'Cyclic aromatic hydrocarbon with delocalized π electrons shared equally across all six carbons.',
    limitationNote: 'Alternating single/double Kekulé bonds shown for clarity; true bond order is 1.5.',
    nodes: benzeneData.nodes,
    bonds: benzeneData.bonds,
  },
  {
    id: 'mol-acetic-acid',
    name: 'Acetic Acid (CH₃COOH)',
    subject: 'chemistry',
    category: 'Organic Chemistry',
    formulaOrSubtitle: 'Carboxylic Acid (−COOH)',
    description: 'Weak organic acid found in vinegar, containing both a carbonyl (C=O) and hydroxyl (−OH) on C₁.',
    limitationNote: 'Simplified gas-phase monomer; aqueous hydrogen-bonded dimers omitted.',
    nodes: [
      { id: 'C2', label: 'C₂', description: 'Methyl carbon', position: [-1.2, 0, 0], radius: 0.38, color: '#0284C7' },
      { id: 'C1', label: 'C₁', description: 'Carboxyl carbon', position: [0.25, 0, 0], radius: 0.38, color: '#0284C7' },
      { id: 'O1', label: 'O(=)', description: 'Carbonyl oxygen (C=O)', position: [0.85, 1.15, 0], radius: 0.36, color: '#EF4444' },
      { id: 'O2', label: 'O(H)', description: 'Hydroxyl oxygen (−OH)', position: [0.95, -1.08, 0], radius: 0.36, color: '#EF4444' },
      { id: 'H4', label: 'H(acid)', description: 'Ionizable acidic proton', position: [1.85, -0.95, 0], radius: 0.22, color: '#F59E0B' },
      { id: 'H1', label: 'H', description: 'Methyl H', position: [-1.6, 0.95, 0], radius: 0.22, color: '#E2E8F0' },
      { id: 'H2', label: 'H', description: 'Methyl H', position: [-1.6, -0.5, 0.82], radius: 0.22, color: '#E2E8F0' },
      { id: 'H3', label: 'H', description: 'Methyl H', position: [-1.6, -0.5, -0.82], radius: 0.22, color: '#E2E8F0' },
    ],
    bonds: [
      { from: 0, to: 1 }, { from: 1, to: 2, order: 2 }, { from: 1, to: 3 }, { from: 3, to: 4 },
      { from: 0, to: 5 }, { from: 0, to: 6 }, { from: 0, to: 7 },
    ],
  },
  {
    id: 'mol-glucose',
    name: 'α-D-Glucose Ring (C₆H₁₂O₆ Simplified)',
    subject: 'chemistry',
    category: 'Biochemistry',
    formulaOrSubtitle: '6-Membered Pyranose Hexose Ring',
    description: 'Primary cellular metabolic fuel forming a 6-membered ring of five carbons and one ring oxygen.',
    limitationNote: 'Simplified heavy-atom ring skeleton (C and O ring + CH₂OH branch); peripheral hydrogens omitted.',
    nodes: [
      { id: 'C1', label: 'C₁', description: 'Anomeric carbon', position: [1.2, 0.1, 0.45], radius: 0.34, color: '#0284C7' },
      { id: 'C2', label: 'C₂', description: 'Ring carbon 2', position: [0.6, -0.25, 1.45], radius: 0.34, color: '#0284C7' },
      { id: 'C3', label: 'C₃', description: 'Ring carbon 3', position: [-0.8, 0.15, 1.3], radius: 0.34, color: '#0284C7' },
      { id: 'C4', label: 'C₄', description: 'Ring carbon 4', position: [-1.25, -0.15, -0.1], radius: 0.34, color: '#0284C7' },
      { id: 'C5', label: 'C₅', description: 'Ring carbon 5 carrying −CH₂OH', position: [-0.55, 0.25, -1.25], radius: 0.34, color: '#0284C7' },
      { id: 'O5', label: 'O(ring)', description: 'Hemiacetal ring oxygen', position: [0.75, -0.05, -0.9], radius: 0.35, color: '#EF4444' },
      { id: 'C6', label: 'C₆', description: 'Exocyclic −CH₂OH carbon', position: [-1.0, 1.45, -1.9], radius: 0.32, color: '#0D9488' },
      { id: 'O6', label: 'O₆', description: 'Primary alcohol oxygen on C₆', position: [-0.3, 2.3, -2.6], radius: 0.32, color: '#EF4444' },
    ],
    bonds: [
      { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
      { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 },
      { from: 4, to: 6 }, { from: 6, to: 7 },
    ],
  },
  {
    id: 'chem-atom-shells',
    name: 'Carbon Atom Shells & 2p Orbitals',
    subject: 'chemistry',
    category: 'Atomic Structure',
    formulaOrSubtitle: '1s² 2s² 2p² Quantum Model',
    description: 'Dense nucleus surrounded by concentric n=1, n=2 shells and orthogonal 2p dumbbell lobes.',
    limitationNote: 'Educational hybrid combining Bohr shell rings with 2p orbital lobes; true orbitals are probability clouds.',
    animateHint: 'spin',
    nodes: [
      { id: 'nuc', label: 'Nucleus (6p⁺, 6n⁰)', description: 'Dense central carbon nucleus.', position: [0, 0, 0], radius: 0.35, color: '#F97316', explodeScale: 0 },
      { id: 'ring1', label: 'n=1 (1s²) Shell', description: 'Innermost K-shell holding 2 electrons.', position: [0, 0, 0], radius: 0.95, color: '#0D9488', shape: 'torus', scale: [1, 1, 1], explodeScale: 0 },
      { id: 'ring2', label: 'n=2 Valence Shell', description: 'Valence shell containing 4 bonding electrons.', position: [0, 0, 0], radius: 1.85, color: '#7C3AED', shape: 'torus', rotation: [0.8, 0.4, 0], explodeScale: 0 },
      { id: 'px1', label: '2p_x Lobe (+)', description: 'Positive phase of 2p_x dumbbell orbital.', position: [1.1, 0, 0], radius: 0.38, color: '#0284C7', scale: [1.4, 0.75, 0.75], transparent: true, opacity: 0.72 },
      { id: 'px2', label: '2p_x Lobe (−)', description: 'Opposite phase of 2p_x dumbbell orbital.', position: [-1.1, 0, 0], radius: 0.38, color: '#EC4899', scale: [1.4, 0.75, 0.75], transparent: true, opacity: 0.72 },
    ],
    bonds: [],
  },
  {
    id: 'phys-nacl-lattice',
    name: 'Ionic Crystal Lattice (NaCl)',
    subject: 'chemistry',
    category: 'Crystal Structure',
    formulaOrSubtitle: 'Face-Centered Cubic Ionic Lattice (3×3×3)',
    description: 'Alternating Na⁺ cations and Cl⁻ anions arranged in a periodic octahedral 3D crystal lattice.',
    limitationNote: 'Finite 27-ion unit-cell cluster; macroscopic crystals extend across ~10²³ ions.',
    nodes: naclData.nodes,
    bonds: naclData.bonds,
  },

  // PHYSICS 3D
  {
    id: 'phys-em-wave-3d',
    name: 'Electromagnetic Wave (3D E & B Fields)',
    subject: 'physics',
    category: 'Electromagnetism',
    formulaOrSubtitle: 'Transverse Orthogonal E (Cyan) & B (Orange)',
    description: 'Mutually perpendicular Electric (E) and Magnetic (B) field oscillations propagating at speed c.',
    limitationNote: 'Spatial snapshot of monochromatic linearly polarized plane wave in vacuum.',
    animateHint: 'wave',
    nodes: emWaveData.nodes,
    bonds: emWaveData.bonds,
  },
  {
    id: 'phys-projectile-3d',
    name: 'Projectile Trajectory & Apex (3D)',
    subject: 'physics',
    category: 'Mechanics',
    formulaOrSubtitle: 'Parabolic Free-Flight Path',
    description: '3D view of uniform horizontal velocity coupled with constant downward gravitational acceleration.',
    limitationNote: 'Idealized vacuum trajectory (g = 9.81 m/s², air resistance neglected).',
    nodes: projData.nodes,
    bonds: projData.bonds,
  },
  {
    id: 'phys-convex-lens-3d',
    name: 'Optical Convex Lens & Converging Rays',
    subject: 'physics',
    category: 'Optics',
    formulaOrSubtitle: 'Refraction Through Biconvex Glass Lens',
    description: 'Parallel rays refract at both curved glass surfaces and converge at the principal focus F.',
    limitationNote: 'Paraxial thin-lens approximation ignoring chromatic aberration.',
    nodes: [
      { id: 'lens', label: 'Convex Glass Lens', description: 'Converging biconvex optical element (n ≈ 1.5).', position: [0, 0, 0], radius: 1.25, color: '#38BDF8', scale: [0.32, 1.35, 1.35], transparent: true, opacity: 0.45, explodeScale: 0 },
      { id: 'src-top', label: 'Incident Ray 1', description: 'Upper parallel incident light ray.', position: [-2.2, 0.9, 0], radius: 0.14, color: '#F59E0B' },
      { id: 'src-bot', label: 'Incident Ray 2', description: 'Lower parallel incident light ray.', position: [-2.2, -0.9, 0], radius: 0.14, color: '#F59E0B' },
      { id: 'lens-top', label: 'Refraction Point 1', description: 'Upper ray bends toward principal axis.', position: [0, 0.9, 0], radius: 0.12, color: '#0284C7' },
      { id: 'lens-bot', label: 'Refraction Point 2', description: 'Lower ray bends toward principal axis.', position: [0, -0.9, 0], radius: 0.12, color: '#0284C7' },
      { id: 'focus', label: 'Focal Point (F)', description: 'Point where refracted parallel rays converge.', position: [2.0, 0, 0], radius: 0.22, color: '#EA580C' },
    ],
    bonds: [
      { from: 1, to: 3, color: '#F59E0B' },
      { from: 2, to: 4, color: '#F59E0B' },
      { from: 3, to: 5, color: '#EA580C' },
      { from: 4, to: 5, color: '#EA580C' },
    ],
  },
];
