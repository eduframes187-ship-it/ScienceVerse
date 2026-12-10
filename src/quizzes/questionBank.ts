import type { SubjectId, TopicDiagramId } from '../types/science';

export type GeneralQuizFormat =
  | 'mcq'
  | 'true-false'
  | 'fill-blank'
  | 'numerical'
  | 'match'
  | 'diagram';

export type GeneralQuizDifficulty = 'Easy' | 'Medium' | 'Hard';

interface BaseGeneralQuestion {
  id: string;
  subject: SubjectId;
  topic: string;
  difficulty: GeneralQuizDifficulty;
  format: GeneralQuizFormat;
  prompt: string;
  explanation: string;
}

export interface GeneralMcqQuestion extends BaseGeneralQuestion {
  format: 'mcq';
  options: string[];
  correctIndex: number;
}

export interface GeneralTrueFalseQuestion extends BaseGeneralQuestion {
  format: 'true-false';
  correctBoolean: boolean;
}

export interface GeneralFillBlankQuestion extends BaseGeneralQuestion {
  format: 'fill-blank';
  acceptedAnswers: string[];
}

export interface GeneralNumericalQuestion extends BaseGeneralQuestion {
  format: 'numerical';
  correctValue: number;
  tolerance: number;
  unit: string;
}

export interface GeneralMatchQuestion extends BaseGeneralQuestion {
  format: 'match';
  leftItems: string[];
  rightItems: string[];
  correctRightIndices: number[];
}

export interface GeneralDiagramQuestion extends BaseGeneralQuestion {
  format: 'diagram';
  diagramId: TopicDiagramId;
  options: string[];
  correctIndex: number;
}

export type GeneralQuizQuestion =
  | GeneralMcqQuestion
  | GeneralTrueFalseQuestion
  | GeneralFillBlankQuestion
  | GeneralNumericalQuestion
  | GeneralMatchQuestion
  | GeneralDiagramQuestion;

export const GENERAL_QUIZ_BANK: GeneralQuizQuestion[] = [
  // BIOLOGY
  {
    id: 'gq-bio-1',
    subject: 'biology',
    topic: 'Cell Biology',
    difficulty: 'Easy',
    format: 'diagram',
    diagramId: 'eukaryotic-cell',
    prompt: 'In the eukaryotic cell diagram, which double-membrane organelle produces most cellular ATP via oxidative phosphorylation?',
    options: ['Golgi apparatus', 'Mitochondrion', 'Ribosome', 'Endoplasmic reticulum'],
    correctIndex: 1,
    explanation: 'Mitochondria oxidize pyruvate and NADH inside cristae-folded inner membranes to drive ATP synthase.',
  },
  {
    id: 'gq-bio-2',
    subject: 'biology',
    topic: 'Molecular Biology',
    difficulty: 'Medium',
    format: 'true-false',
    prompt: 'True or False: DNA polymerase synthesizes a new complementary DNA strand in the 3′ → 5′ direction.',
    correctBoolean: false,
    explanation: 'False. All known DNA polymerases add nucleotides exclusively to the free 3′-OH group, elongating in the 5′ → 3′ direction.',
  },
  {
    id: 'gq-bio-3',
    subject: 'biology',
    topic: 'Biological Pathways',
    difficulty: 'Medium',
    format: 'fill-blank',
    prompt: 'The CO₂-fixing enzyme that initiates the Calvin cycle in the chloroplast stroma is abbreviated as ____.',
    acceptedAnswers: ['rubisco', 'ru-bisco'],
    explanation: 'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase) fixes atmospheric CO₂ onto RuBP.',
  },
  {
    id: 'gq-bio-4',
    subject: 'biology',
    topic: 'Genetics',
    difficulty: 'Hard',
    format: 'numerical',
    prompt: 'In a population in Hardy-Weinberg equilibrium where 16% (q² = 0.16) show a recessive trait, what is the heterozygous carrier frequency (2pq)?',
    correctValue: 0.48,
    tolerance: 0.01,
    unit: 'frequency (0–1)',
    explanation: 'q = √0.16 = 0.40, so p = 1 − 0.40 = 0.60. Therefore 2pq = 2 × 0.60 × 0.40 = 0.48.',
  },
  {
    id: 'gq-bio-5',
    subject: 'biology',
    topic: 'Human Physiology',
    difficulty: 'Medium',
    format: 'match',
    prompt: 'Match each biological organelle or structure with its core function.',
    leftItems: ['Mitochondrion', 'Ribosome', 'Alveolus'],
    rightItems: ['Polypeptide translation', 'Gas diffusion in lungs', 'Aerobic ATP synthesis'],
    correctRightIndices: [2, 0, 1],
    explanation: 'Mitochondria synthesize ATP, ribosomes translate mRNA into polypeptides, and alveoli exchange O₂/CO₂.',
  },

  // CHEMISTRY
  {
    id: 'gq-chem-1',
    subject: 'chemistry',
    topic: 'Acids and Bases',
    difficulty: 'Easy',
    format: 'numerical',
    prompt: 'What is the pH of a 0.001 mol/L aqueous HCl solution at 25 °C (complete dissociation)?',
    correctValue: 3,
    tolerance: 0.05,
    unit: 'pH',
    explanation: 'pH = −log₁₀(10⁻³) = 3.0.',
  },
  {
    id: 'gq-chem-2',
    subject: 'chemistry',
    topic: 'Chemical Bonding',
    difficulty: 'Easy',
    format: 'diagram',
    diagramId: 'atomic-orbitals',
    prompt: 'Based on the bonding diagram, which compound forms via electrostatic attraction between transferred Na⁺ and Cl⁻ ions?',
    options: ['Hydrogen gas (H₂)', 'Sodium chloride (NaCl)', 'Methane (CH₄)', 'Nitrogen gas (N₂)'],
    correctIndex: 1,
    explanation: 'Large electronegativity difference between Na and Cl leads to electron transfer and an ionic NaCl lattice.',
  },
  {
    id: 'gq-chem-3',
    subject: 'chemistry',
    topic: 'Stoichiometry',
    difficulty: 'Medium',
    format: 'fill-blank',
    prompt: 'One mole of any substance contains approximately 6.022 × 10²³ entities, known as ____ constant.',
    acceptedAnswers: ['avogadro', "avogadro's", 'avogadros'],
    explanation: 'Avogadro’s constant (Nₐ = 6.02214076 × 10²³ mol⁻¹) defines the SI mole.',
  },
  {
    id: 'gq-chem-4',
    subject: 'chemistry',
    topic: 'Physical Chemistry',
    difficulty: 'Hard',
    format: 'true-false',
    prompt: 'True or False: Increasing the temperature of an ideal gas in a rigid sealed container decreases its pressure.',
    correctBoolean: false,
    explanation: 'False. By PV = nRT at constant V and n, pressure is directly proportional to Kelvin temperature T.',
  },
  {
    id: 'gq-chem-5',
    subject: 'chemistry',
    topic: 'Chemical Bonding',
    difficulty: 'Medium',
    format: 'mcq',
    prompt: 'What is the approximate H–O–H bond angle in an isolated gas-phase water molecule (H₂O)?',
    options: ['90°', '104.5°', '109.5°', '180°'],
    correctIndex: 1,
    explanation: 'Two non-bonding lone pairs on oxygen exert stronger repulsion than bonding pairs, compressing the angle from 109.5° to ~104.5°.',
  },

  // PHYSICS
  {
    id: 'gq-phys-1',
    subject: 'physics',
    topic: 'Mechanics',
    difficulty: 'Easy',
    format: 'numerical',
    prompt: 'A 4.0 kg object experiences a net horizontal force of 12 N. Calculate its acceleration in m/s².',
    correctValue: 3,
    tolerance: 0.05,
    unit: 'm/s²',
    explanation: 'By Newton’s second law, a = F_net / m = 12 N / 4.0 kg = 3.0 m/s².',
  },
  {
    id: 'gq-phys-2',
    subject: 'physics',
    topic: 'Electricity',
    difficulty: 'Medium',
    format: 'numerical',
    prompt: 'Two 6.0 Ω resistors are wired in parallel. What is their equivalent resistance in ohms (Ω)?',
    correctValue: 3,
    tolerance: 0.05,
    unit: 'Ω',
    explanation: '1/R_eq = 1/6 + 1/6 = 1/3 → R_eq = 3.0 Ω.',
  },
  {
    id: 'gq-phys-3',
    subject: 'physics',
    topic: 'Optics',
    difficulty: 'Medium',
    format: 'diagram',
    diagramId: 'wave-refraction',
    prompt: 'In the refraction diagram, when a light ray enters a medium of higher refractive index (n₂ > n₁), how does it bend?',
    options: [
      'Away from the normal line',
      'Toward the normal line',
      'Straight through with zero deflection for all angles',
      'Back into medium 1 completely',
    ],
    correctIndex: 1,
    explanation: 'By Snell’s law n₁ sin θ₁ = n₂ sin θ₂, when n₂ > n₁, sin θ₂ < sin θ₁ so the ray bends toward the normal.',
  },
  {
    id: 'gq-phys-4',
    subject: 'physics',
    topic: 'Force and Energy',
    difficulty: 'Medium',
    format: 'true-false',
    prompt: 'True or False: In an elastic collision between two isolated bodies, both total linear momentum and total kinetic energy are conserved.',
    correctBoolean: true,
    explanation: 'True. By definition, an elastic collision conserves macroscopic kinetic energy in addition to momentum.',
  },
  {
    id: 'gq-phys-5',
    subject: 'physics',
    topic: 'Mechanics',
    difficulty: 'Hard',
    format: 'match',
    prompt: 'Match each physical quantity with its SI unit.',
    leftItems: ['Force', 'Electrical Power', 'Linear Momentum'],
    rightItems: ['kg·m/s', 'Watt (J/s)', 'Newton (kg·m/s²)'],
    correctRightIndices: [2, 1, 0],
    explanation: 'Force is measured in Newtons (kg·m/s²), power in Watts (J/s), and momentum in kg·m/s.',
  },
];
