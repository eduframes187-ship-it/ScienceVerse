import type { FlashcardItem } from './revisionUtils';

export const REVISION_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-bio-1',
    subject: 'biology',
    topic: 'Molecular Biology',
    front: 'In what direction does DNA polymerase synthesize a new DNA strand?',
    back: 'Strictly 5′ → 3′ (adding nucleotides onto the free 3′-OH end).',
    hint: 'Think leading vs lagging Okazaki synthesis',
  },
  {
    id: 'fc-bio-2',
    subject: 'biology',
    topic: 'Biological Pathways',
    front: 'Where in a eukaryotic cell do Glycolysis and the Krebs Cycle occur?',
    back: 'Glycolysis: Cytosol (no O₂ required). Krebs Cycle: Mitochondrial matrix.',
  },
  {
    id: 'fc-bio-3',
    subject: 'biology',
    topic: 'Genetics',
    front: 'State the two Hardy-Weinberg equilibrium equations and what 2pq represents.',
    back: 'p + q = 1 and p² + 2pq + q² = 1. Here 2pq is the heterozygous carrier frequency.',
  },
  {
    id: 'fc-chem-1',
    subject: 'chemistry',
    topic: 'Acids and Bases',
    front: 'How are pH, pOH, and Kw related in dilute aqueous solutions at 25 °C?',
    back: 'pH = −log₁₀[H⁺], pH + pOH = 14.00, and [H⁺][OH⁻] = 1.0 × 10⁻¹⁴.',
  },
  {
    id: 'fc-chem-2',
    subject: 'chemistry',
    topic: 'Electrochemistry',
    front: 'At which electrode does oxidation happen in galvanic and electrolytic cells?',
    back: 'Oxidation ALWAYS occurs at the Anode; Reduction ALWAYS occurs at the Cathode.',
  },
  {
    id: 'fc-chem-3',
    subject: 'chemistry',
    topic: 'Chemical Kinetics',
    front: 'Write the half-life formula for a first-order reaction.',
    back: 't₁/₂ = 0.693 / k (independent of initial reactant concentration [R]₀).',
  },
  {
    id: 'fc-phys-1',
    subject: 'physics',
    topic: 'Electricity',
    front: 'How does equivalent resistance compare for two 6 Ω resistors in series vs parallel?',
    back: 'Series: R_eq = 6 + 6 = 12 Ω. Parallel: 1/R_eq = 1/6 + 1/6 → R_eq = 3 Ω.',
  },
  {
    id: 'fc-phys-2',
    subject: 'physics',
    topic: 'Optics',
    front: 'When light travels from air (n ≈ 1.00) into glass (n ≈ 1.50), what changes and what stays constant?',
    back: 'Frequency f stays constant; speed v and wavelength λ decrease, bending the ray toward the normal.',
  },
  {
    id: 'fc-phys-3',
    subject: 'physics',
    topic: 'Mechanics',
    front: 'What is the launch angle θ that maximizes horizontal projectile range over level ground (no air drag)?',
    back: 'θ = 45°, because R = (v₀² sin 2θ)/g peaks when sin(90°) = 1.',
  },
];
