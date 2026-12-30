/**
 * Lightweight topic key-definition search terms keyed by topic ID.
 * Joined with TOPIC_SUMMARIES so global/page search never imports full lesson prose or quizzes.
 */
export const TOPIC_SEARCH_TERMS: Record<string, string[]> = {
  "bio-cell-structure": [
    "Organelle",
    "Nucleoid",
    "Endosymbiosis"
  ],
  "bio-dna-central-dogma": [
    "Codon",
    "RNA Polymerase",
    "Semi-conservative Replication"
  ],
  "bio-cellular-respiration": [
    "ATP (Adenosine Triphosphate)",
    "Chemiosmosis"
  ],
  "bio-photosynthesis": [
    "RuBisCO",
    "Photolysis"
  ],
  "bio-mendelian-genetics": [
    "Allele",
    "Hardy-Weinberg Equilibrium"
  ],
  "bio-human-circulatory": [
    "Cardiac Output",
    "Alveoli"
  ],
  "bio-nervous-endocrine": [
    "Synapse",
    "Negative Feedback"
  ],
  "chem-atomic-bonding": [
    "Electronegativity",
    "Valence Electrons"
  ],
  "chem-stoichiometry-mole": [
    "Molar Mass (M)",
    "Limiting Reagent"
  ],
  "chem-acids-bases-ph": [
    "pH",
    "Conjugate Base"
  ],
  "chem-gas-laws": [
    "Ideal Gas"
  ],
  "phys-newtons-laws": [
    "Inertia",
    "Newton (N)"
  ],
  "phys-ohms-law": [
    "Resistance (R)",
    "Electrical Power (P)"
  ],
  "phys-optics-waves": [
    "Refractive Index (n)"
  ],
  "phys-work-energy": [
    "Joule (J)"
  ],
  "bio-cell-division": [
    "Diploid (2n) vs Haploid (n)",
    "Sister Chromatids",
    "Crossing Over (Synapsis)"
  ],
  "bio-biomolecules-enzymes": [
    "Active Site & Induced Fit",
    "Activation Energy (E_a)",
    "Denaturation"
  ],
  "chem-periodic-trends": [
    "Effective Nuclear Charge (Z_eff)",
    "First Ionization Energy (IE₁)",
    "Electronegativity"
  ],
  "chem-chemical-equilibrium": [
    "Dynamic Equilibrium",
    "Reaction Quotient (Q)",
    "Le Chatelier’s Principle"
  ],
  "chem-electrochemistry": [
    "Anode & Cathode",
    "Standard Cell Potential (E°_cell)",
    "Oxidizing vs Reducing Agent"
  ],
  "chem-organic-fundamentals": [
    "Functional Group",
    "Structural (Constitutional) Isomers",
    "Aromatic Delocalization"
  ],
  "phys-units-kinematics": [
    "Scalar vs Vector Quantity",
    "Instantaneous Acceleration",
    "Dimensional Homogeneity"
  ],
  "phys-waves-sound": [
    "Simple Harmonic Motion (SHM)",
    "Longitudinal vs Transverse Wave",
    "Principle of Superposition"
  ],
  "phys-magnetism-induction": [
    "Tesla (T)",
    "Magnetic Flux (Φ_B)",
    "Lenz’s Law"
  ],
  "phys-thermodynamics": [
    "Specific Heat Capacity (c)",
    "First Law of Thermodynamics",
    "Entropy (S)"
  ]
};
