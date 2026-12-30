import type { SubjectId } from '../types/science';

export interface Science3DModelSummary {
  id: string;
  name: string;
  subject: SubjectId;
  category: string;
  formulaOrSubtitle: string;
  description: string;
}

/**
 * Lightweight metadata for all 19 3D Explorer models without Three.js
 * node/bond geometry arrays. Strictly synchronized with SCIENCE_3D_MODELS.
 */
export const SCIENCE_3D_MODEL_SUMMARIES: Science3DModelSummary[] = [
  {
    "id": "bio-cell-3d",
    "name": "Animal Cell & Organelles",
    "subject": "biology",
    "category": "Cell Biology",
    "formulaOrSubtitle": "Interactive Eukaryotic Animal Cell Cutaway",
    "description": "Inspect 3D spatial relationships among nucleus, mitochondria, Golgi apparatus, ER, and lysosomes."
  },
  {
    "id": "bio-plant-cell-3d",
    "name": "Plant Cell & Chloroplasts",
    "subject": "biology",
    "category": "Cell Biology",
    "formulaOrSubtitle": "Cellulose Wall, Central Vacuole & Chloroplasts",
    "description": "Explore rigid cell wall architecture, large turgor vacuole, chloroplasts, and nucleus."
  },
  {
    "id": "bio-dna-3d",
    "name": "DNA Double Helix (B-DNA)",
    "subject": "biology",
    "category": "Molecular Biology",
    "formulaOrSubtitle": "Antiparallel Base-Paired Helical Duplex",
    "description": "Two helical sugar-phosphate backbones paired via complementary A–T and G–C hydrogen-bonded rungs."
  },
  {
    "id": "bio-heart-3d",
    "name": "Human Heart (4-Chamber 3D)",
    "subject": "biology",
    "category": "Human Anatomy",
    "formulaOrSubtitle": "Pulmonary & Systemic Double Circulation",
    "description": "Inspect anatomical arrangement of right/left atria, thick muscular ventricles, aorta, and pulmonary trunk."
  },
  {
    "id": "bio-brain-3d",
    "name": "Human Brain Regions",
    "subject": "biology",
    "category": "Human Anatomy",
    "formulaOrSubtitle": "Cerebrum, Cerebellum & Brainstem",
    "description": "Explore major functional divisions: paired cerebral hemispheres, folded cerebellum, and brainstem."
  },
  {
    "id": "bio-enzyme-3d",
    "name": "Enzyme Active Site & Substrate",
    "subject": "biology",
    "category": "Biochemistry",
    "formulaOrSubtitle": "Catalytic Induced-Fit Binding Complex",
    "description": "Visualize a folded globular protein enzyme cradling its complementary substrate and cofactor."
  },
  {
    "id": "mol-water",
    "name": "Water (H₂O)",
    "subject": "chemistry",
    "category": "Molecular Structure",
    "formulaOrSubtitle": "Bent Geometry · 104.5°",
    "description": "Polar molecule with two O–H single covalent bonds and two lone electron pairs on oxygen."
  },
  {
    "id": "mol-co2",
    "name": "Carbon Dioxide (CO₂)",
    "subject": "chemistry",
    "category": "Molecular Structure",
    "formulaOrSubtitle": "Linear Geometry · 180°",
    "description": "Nonpolar linear molecule with two symmetric C=O double bonds canceling individual bond dipoles."
  },
  {
    "id": "mol-methane",
    "name": "Methane (CH₄)",
    "subject": "chemistry",
    "category": "Molecular Structure",
    "formulaOrSubtitle": "Tetrahedral · 109.5°",
    "description": "Simplest alkane with four equivalent C–H bonds directed toward regular tetrahedron corners."
  },
  {
    "id": "mol-ammonia",
    "name": "Ammonia (NH₃)",
    "subject": "chemistry",
    "category": "Molecular Structure",
    "formulaOrSubtitle": "Trigonal Pyramidal · 107°",
    "description": "Polar Lewis base featuring one lone pair above nitrogen and three N–H single bonds."
  },
  {
    "id": "mol-ethanol",
    "name": "Ethanol (C₂H₅OH)",
    "subject": "chemistry",
    "category": "Organic Chemistry",
    "formulaOrSubtitle": "Primary Alcohol Functional Group (−OH)",
    "description": "Two-carbon alcohol combining a nonpolar ethyl chain with a polar hydrogen-bonding hydroxyl group."
  },
  {
    "id": "mol-benzene",
    "name": "Benzene (C₆H₆)",
    "subject": "chemistry",
    "category": "Organic Chemistry",
    "formulaOrSubtitle": "Planar Aromatic Ring · 120°",
    "description": "Cyclic aromatic hydrocarbon with delocalized π electrons shared equally across all six carbons."
  },
  {
    "id": "mol-acetic-acid",
    "name": "Acetic Acid (CH₃COOH)",
    "subject": "chemistry",
    "category": "Organic Chemistry",
    "formulaOrSubtitle": "Carboxylic Acid (−COOH)",
    "description": "Weak organic acid found in vinegar, containing both a carbonyl (C=O) and hydroxyl (−OH) on C₁."
  },
  {
    "id": "mol-glucose",
    "name": "α-D-Glucose Ring (C₆H₁₂O₆ Simplified)",
    "subject": "chemistry",
    "category": "Biochemistry",
    "formulaOrSubtitle": "6-Membered Pyranose Hexose Ring",
    "description": "Primary cellular metabolic fuel forming a 6-membered ring of five carbons and one ring oxygen."
  },
  {
    "id": "chem-atom-shells",
    "name": "Carbon Atom Shells & 2p Orbitals",
    "subject": "chemistry",
    "category": "Atomic Structure",
    "formulaOrSubtitle": "1s² 2s² 2p² Quantum Model",
    "description": "Dense nucleus surrounded by concentric n=1, n=2 shells and orthogonal 2p dumbbell lobes."
  },
  {
    "id": "phys-nacl-lattice",
    "name": "Ionic Crystal Lattice (NaCl)",
    "subject": "chemistry",
    "category": "Crystal Structure",
    "formulaOrSubtitle": "Face-Centered Cubic Ionic Lattice (3×3×3)",
    "description": "Alternating Na⁺ cations and Cl⁻ anions arranged in a periodic octahedral 3D crystal lattice."
  },
  {
    "id": "phys-em-wave-3d",
    "name": "Electromagnetic Wave (3D E & B Fields)",
    "subject": "physics",
    "category": "Electromagnetism",
    "formulaOrSubtitle": "Transverse Orthogonal E (Cyan) & B (Orange)",
    "description": "Mutually perpendicular Electric (E) and Magnetic (B) field oscillations propagating at speed c."
  },
  {
    "id": "phys-projectile-3d",
    "name": "Projectile Trajectory & Apex (3D)",
    "subject": "physics",
    "category": "Mechanics",
    "formulaOrSubtitle": "Parabolic Free-Flight Path",
    "description": "3D view of uniform horizontal velocity coupled with constant downward gravitational acceleration."
  },
  {
    "id": "phys-convex-lens-3d",
    "name": "Optical Convex Lens & Converging Rays",
    "subject": "physics",
    "category": "Optics",
    "formulaOrSubtitle": "Refraction Through Biconvex Glass Lens",
    "description": "Parallel rays refract at both curved glass surfaces and converge at the principal focus F."
  }
];
