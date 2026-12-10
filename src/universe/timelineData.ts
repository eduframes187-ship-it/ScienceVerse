export interface TimelineEvent {
  id: string;
  year: number;
  yearLabel: string;
  scientistOrGroup: string;
  title: string;
  subject: 'biology' | 'chemistry' | 'physics';
  summary: string;
  significance: string;
  relatedRoute: string;
}

export const SCIENCE_TIMELINE: TimelineEvent[] = [
  {
    id: 'tl-1609-galileo',
    year: 1609,
    yearLabel: '1609',
    scientistOrGroup: 'Galileo Galilei',
    title: 'Kinematics of Free Fall & Refracting Telescope',
    subject: 'physics',
    summary: 'Showed through inclined-plane timing that uniformly accelerated bodies fall with distance proportional to t², independent of mass in negligible drag.',
    significance: 'Laid experimental foundations for classical mechanics and observational optics.',
    relatedRoute: '/simulations/physics',
  },
  {
    id: 'tl-1665-hooke',
    year: 1665,
    yearLabel: '1665',
    scientistOrGroup: 'Robert Hooke',
    title: 'Discovery of Biological Cells (Micrographia)',
    subject: 'biology',
    summary: 'Coined the term "cell" after inspecting thin slices of cork tissue under a compound microscope.',
    significance: 'Initiated cell biology, later generalized into Cell Theory by Schleiden, Schwann, and Virchow.',
    relatedRoute: '/explore?model=bio-plant-cell-3d',
  },
  {
    id: 'tl-1687-newton',
    year: 1687,
    yearLabel: '1687',
    scientistOrGroup: 'Isaac Newton',
    title: 'Laws of Motion & Universal Gravitation (Principia)',
    subject: 'physics',
    summary: 'Unified terrestrial projectile trajectories and planetary orbits under F = ma and inverse-square gravitation.',
    significance: 'Formed the predictive backbone of engineering and classical physics.',
    relatedRoute: '/topic/physics/newtons-laws-of-motion',
  },
  {
    id: 'tl-1808-dalton',
    year: 1808,
    yearLabel: '1808',
    scientistOrGroup: 'John Dalton',
    title: 'Modern Atomic Theory & Multiple Proportions',
    subject: 'chemistry',
    summary: 'Proposed that chemical reactions rearrange whole-number ratios of element-specific atoms without creating or destroying matter.',
    significance: 'Established stoichiometric balancing and molecular formula calculations.',
    relatedRoute: '/simulations/reactions',
  },
  {
    id: 'tl-1865-maxwell',
    year: 1865,
    yearLabel: '1865',
    scientistOrGroup: 'James Clerk Maxwell',
    title: 'Electromagnetic Wave Equations',
    subject: 'physics',
    summary: 'Unified electricity and magnetism, predicting transverse electromagnetic waves propagating through vacuum at speed c.',
    significance: 'Demonstrated that visible light is electromagnetic radiation.',
    relatedRoute: '/explore?model=phys-em-wave-3d',
  },
  {
    id: 'tl-1866-mendel',
    year: 1866,
    yearLabel: '1866',
    scientistOrGroup: 'Gregor Mendel',
    title: 'Laws of Particulate Inheritance',
    subject: 'biology',
    summary: 'Published pea-plant hybridization counts proving discrete hereditary units segregate and assort predictably.',
    significance: 'Created quantitative genetics and probability Punnett analysis.',
    relatedRoute: '/tools/calculators?subject=biology&calc=bio-genetics',
  },
  {
    id: 'tl-1869-mendeleev',
    year: 1869,
    yearLabel: '1869',
    scientistOrGroup: 'Dmitri Mendeleev',
    title: 'Periodic Law of Chemical Elements',
    subject: 'chemistry',
    summary: 'Arranged elements by recurring chemical periodicity and boldly left gaps predicting undiscovered elements like Gallium and Germanium.',
    significance: 'Evolved into the modern 118-element periodic table ordered by atomic number.',
    relatedRoute: '/chemistry/periodic-table',
  },
  {
    id: 'tl-1913-bohr',
    year: 1913,
    yearLabel: '1913',
    scientistOrGroup: 'Niels Bohr',
    title: 'Quantized Electron Energy Shells',
    subject: 'chemistry',
    summary: 'Explained discrete hydrogen emission lines by proposing electrons occupy quantized angular-momentum orbits around the nucleus.',
    significance: 'Bridged atomic spectroscopy with quantum mechanics.',
    relatedRoute: '/explore?model=chem-atom-shells',
  },
  {
    id: 'tl-1937-krebs',
    year: 1937,
    yearLabel: '1937',
    scientistOrGroup: 'Hans Krebs',
    title: 'Citric Acid (Krebs) Cycle Elucidation',
    subject: 'biology',
    summary: 'Identified the closed mitochondrial loop oxidizing acetyl carbons into CO₂ while reducing NAD⁺ and FAD.',
    significance: 'Completed the central metabolic map connecting carbohydrates, fats, and ATP synthesis.',
    relatedRoute: '/simulations/pathways',
  },
  {
    id: 'tl-1953-dna',
    year: 1953,
    yearLabel: '1953',
    scientistOrGroup: 'Watson, Crick, Franklin & Wilkins',
    title: 'Double-Helix Structure of DNA',
    subject: 'biology',
    summary: 'X-ray diffraction Photo 51 and stereochemical modeling revealed antiparallel sugar-phosphate strands paired via A=T and G≡C complementary bases.',
    significance: 'Revealed the physical copying mechanism of genetic information across generations.',
    relatedRoute: '/explore?model=bio-dna-3d',
  },
];
