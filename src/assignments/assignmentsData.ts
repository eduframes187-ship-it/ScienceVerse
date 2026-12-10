import type { SubjectId } from '../types/science';

export interface AssignmentQuestionItem {
  id: string;
  prompt: string;
  marks: number;
  modelGuidance: string;
}

export interface AssignmentItem {
  id: string;
  subject: SubjectId;
  title: string;
  difficulty: 'Foundational' | 'Higher Secondary';
  estimatedMinutes: number;
  instructions: string;
  questions: AssignmentQuestionItem[];
}

export const ASSIGNMENTS_CATALOG: AssignmentItem[] = [
  {
    id: 'assign-bio-1',
    subject: 'biology',
    title: 'Cell Organelles & ATP Energy Coupling',
    difficulty: 'Foundational',
    estimatedMinutes: 20,
    instructions:
      'Answer each prompt concisely in your own words, citing specific organelle membranes and biochemical inputs/outputs.',
    questions: [
      {
        id: 'a-bio-1-q1',
        prompt: 'Explain why eukaryotic cells need membrane-bound organelles whereas smaller prokaryotes function without them.',
        marks: 3,
        modelGuidance:
          'Larger eukaryotic cells have a lower surface-area-to-volume ratio; internal membranes localize enzymes, create specialized pH/redox microenvironments (e.g., acidic lysosomes), and shorten intracellular diffusion paths.',
      },
      {
        id: 'a-bio-1-q2',
        prompt: 'Compare the net ATP and electron carrier outputs of cytosolic glycolysis versus the mitochondrial electron transport chain.',
        marks: 4,
        modelGuidance:
          'Glycolysis produces 2 net ATP (substrate-level) and 2 NADH per glucose; the ETC oxidizes NADH and FADH₂ to pump H⁺ across the inner mitochondrial membrane, driving ATP synthase for ~26–28 of the ~30–32 total ATP.',
      },
    ],
  },
  {
    id: 'assign-bio-2',
    subject: 'biology',
    title: 'Central Dogma & Hardy-Weinberg Analysis',
    difficulty: 'Higher Secondary',
    estimatedMinutes: 25,
    instructions:
      'Show intermediate calculation steps clearly and state assumptions when applying population genetics models.',
    questions: [
      {
        id: 'a-bio-2-q1',
        prompt: 'Given template DNA strand 3′-TAC GGA CCT-5′, write the transcribed mRNA sequence and identify how many codons it forms.',
        marks: 3,
        modelGuidance: 'Complementary mRNA (5′→3′) is 5′-AUG CCU GGA-3′, forming 3 triplet codons.',
      },
      {
        id: 'a-bio-2-q2',
        prompt: 'In an idealized population, 4% of individuals express a recessive phenotype (q² = 0.04). Calculate p, q, and carrier frequency 2pq.',
        marks: 4,
        modelGuidance: 'q = √0.04 = 0.20; p = 1 − 0.20 = 0.80; heterozygous carriers 2pq = 2(0.80)(0.20) = 0.32 (32%).',
      },
    ],
  },
  {
    id: 'assign-chem-1',
    subject: 'chemistry',
    title: 'Stoichiometry, Molarity & Limiting Reagent Problem Set',
    difficulty: 'Higher Secondary',
    estimatedMinutes: 25,
    instructions:
      'Use IUPAC standard atomic masses (H = 1.008, O = 15.999, Na = 22.990, Cl = 35.45 g/mol) and include units in every final value.',
    questions: [
      {
        id: 'a-chem-1-q1',
        prompt: 'Calculate the molarity of an aqueous solution containing 11.69 g of NaCl dissolved in 500 mL total solution.',
        marks: 3,
        modelGuidance: 'M(NaCl) = 58.44 g/mol → n = 11.69 / 58.44 ≈ 0.200 mol. V = 0.500 L → Molarity = 0.200 / 0.500 = 0.400 M.',
      },
      {
        id: 'a-chem-1-q2',
        prompt: 'For 2 H₂ + O₂ → 2 H₂O, if 4.0 mol H₂ reacts with 1.5 mol O₂, identify the limiting reagent and moles of H₂O formed.',
        marks: 4,
        modelGuidance: 'Extents: H₂ = 4.0/2 = 2.0; O₂ = 1.5/1 = 1.5. O₂ is limiting; moles of H₂O = 1.5 × 2 = 3.0 mol (with 1.0 mol H₂ remaining).',
      },
    ],
  },
  {
    id: 'assign-phys-1',
    subject: 'physics',
    title: 'Newtonian Mechanics & DC Circuits Assignment',
    difficulty: 'Foundational',
    estimatedMinutes: 20,
    instructions:
      'State the governing SI equation first, substitute values with units, and interpret the physical meaning of your answer.',
    questions: [
      {
        id: 'a-phys-1-q1',
        prompt: 'A 5.0 kg crate accelerates horizontally at 2.4 m/s² across a smooth floor. Find the net force and work done over 10 m.',
        marks: 4,
        modelGuidance: 'F_net = ma = 5.0 × 2.4 = 12 N. Work W = F·d·cos(0°) = 12 N × 10 m = 120 J.',
      },
      {
        id: 'a-phys-1-q2',
        prompt: 'Three 12 Ω resistors are connected in parallel across a 12 V battery. Calculate equivalent resistance and total current.',
        marks: 4,
        modelGuidance: '1/R_eq = 3/12 = 1/4 → R_eq = 4.0 Ω. Total current I = V / R_eq = 12 V / 4.0 Ω = 3.0 A.',
      },
    ],
  },
];
