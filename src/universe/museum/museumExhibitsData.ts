export type MuseumZoneId =
  | 'atrium'
  | 'biology'
  | 'chemistry'
  | 'physics'
  | 'astronomy'
  | 'earth'
  | 'history';

export interface MuseumExhibitItem {
  id: string;
  zoneId: MuseumZoneId;
  title: string;
  subtitle: string;
  description: string;
  interactiveAction: string;
  targetRoute: string;
  modelId?: string;
  position: [number, number, number];
  accentColor: string;
}

export interface MuseumZoneSpec {
  id: MuseumZoneId;
  name: string;
  floorLevel: string;
  themeColor: string;
  tagline: string;
  architectureNote: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  highlights: string[];
}

export const MUSEUM_ZONES: MuseumZoneSpec[] = [
  {
    id: 'atrium',
    name: 'Grand Central Atrium',
    floorLevel: 'All Levels Overview (16:9 Architectural View)',
    themeColor: '#B58261',
    tagline: 'SCIENCEVERSE Discovery Pavilion — Limestone Galleries, Spiral Ramp & Glass Sky Vault',
    architectureNote: 'Multi-level travertine & warm ivory limestone atrium linked by a grand helical staircase, upper glass observation balconies, and brushed bronze ceiling ribs.',
    cameraPos: [0.0, 9.2, 16.5],
    cameraTarget: [0.0, 1.4, -0.5],
    highlights: [
      'SCIENCEVERSE Entrance Plinth & Helical Atrium Staircase',
      'Upper-Level Glass Observation Balconies',
      'Central Suspended DNA & Orbital Flagship Chandelier',
      'Digital Exhibit Map & Interactive Floor Kiosks',
    ],
  },
  {
    id: 'biology',
    name: 'Biology & Living Systems Hall',
    floorLevel: 'West Wing · Floor 1 & Mezzanine',
    themeColor: '#78977D',
    tagline: 'Illuminated Giant DNA Helix, Heart & Cell Organelles, Botany & Biodiversity',
    architectureNote: 'Deep forest-green oak & ivory exhibition hall featuring a floor-to-ceiling rotating DNA helix, walkable mitochondrion cutaway, heart sculpture, and microscopy projection wall.',
    cameraPos: [-5.8, 3.6, 5.2],
    cameraTarget: [-6.4, 1.5, -1.2],
    highlights: [
      'Giant 3D Illuminated DNA Double Helix',
      'Heart & Human Skeleton Anatomy Plinths',
      'Walkable Cell Organelles & 3D Mitochondrion Pavilion',
      'Botanical Photosynthesis & Evolution Displays',
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry & Molecular Gallery',
    floorLevel: 'East Wing · Floor 1',
    themeColor: '#718C9B',
    tagline: '118-Element Illuminated Periodic Wall, Crystal Lattices & Wet-Lab Islands',
    architectureNote: 'Muted teal and stone gallery housing a full 118-element periodic wall mural, suspended Benzene/Glucose polyhedra, ionic crystal lattices, and virtual titration glass bench.',
    cameraPos: [5.8, 3.6, 5.2],
    cameraTarget: [6.4, 1.5, -1.2],
    highlights: [
      'Full 118-Element Illuminated Periodic Table Wall',
      'Giant Benzene Ring & Tetrahedral Crystal Lattices',
      'Glass Titration & Reaction Demonstration Bench',
      'Atomic Electron Orbital Sculptures',
    ],
  },
  {
    id: 'physics',
    name: 'Physics & Electromagnetism Hall',
    floorLevel: 'West Upper Gallery · Floor 2',
    themeColor: '#B58261',
    tagline: "Kinetic Newton's Cradle, Maglev Track, Optics Benches & Quantum Shells",
    architectureNote: 'Warm copper & slate mechanical hall displaying a working 5-sphere Newton’s cradle, electromagnetic levitation coil, optics prisms, and an interactive breadboard station.',
    cameraPos: [-5.2, 5.6, -2.0],
    cameraTarget: [-6.4, 2.6, -5.6],
    highlights: [
      "Giant Animated 5-Sphere Newton's Cradle",
      'Electromagnetic Levitation & Magnetic Field Lines',
      'Wave Propagation, Optics Lenses & Gyroscope Ring',
      'Electronics Circuit Kiosk & Quantum Gallery',
    ],
  },
  {
    id: 'astronomy',
    name: 'Astronomy & Planetarium Dome',
    floorLevel: 'Central North Sky Dome',
    themeColor: '#82799B',
    tagline: 'Planetarium Cupola, Solar System Orrery, Black Hole Accretion & Mars Station',
    architectureNote: 'High arched dark-charcoal dome housing an illuminated Heliocentric Solar System orrery, relativistic Black Hole gravitational-lens sculpture, and deep-space craft model.',
    cameraPos: [0.0, 5.5, -3.5],
    cameraTarget: [0.0, 2.8, -7.8],
    highlights: [
      'Central Glowing Solar System & Ringed Saturn Model',
      'Relativistic Black Hole Accretion Disk Display',
      'Starfield Planetarium Cupola & Nebula Wall',
      'Lunar & Martian Exploration Rover Station',
    ],
  },
  {
    id: 'earth',
    name: 'Earth & Environmental Science Hall',
    floorLevel: 'East Upper Gallery · Floor 2',
    themeColor: '#496A50',
    tagline: 'Interactive 3D Earth Globe, Tectonic Cutaway, Volcano Cone & Clean Turbines',
    architectureNote: 'Natural travertine gallery presenting an interactive Earth globe with continental plates, volcanic magma chamber cutaway, mineral specimens, and spinning wind turbine.',
    cameraPos: [5.2, 5.6, -2.0],
    cameraTarget: [6.4, 2.6, -5.6],
    highlights: [
      'Rotating 3D Earth & Plate Tectonics Relief Model',
      'Stratovolcano Cross-Section & Geological Plinths',
      'Atmospheric Climate & Ocean Current Displays',
      'Kinetic Renewable Wind & Solar Bench',
    ],
  },
  {
    id: 'history',
    name: 'Science History Heritage Wing',
    floorLevel: 'South Mezzanine Archway',
    themeColor: '#D1A284',
    tagline: 'Brass Astrolabe, Early Microscope, Mendeleev Folio & Space Age Milestones',
    architectureNote: 'Curated warm timber & brass heritage archive tracing scientific breakthroughs from ancient celestial instruments to modern space telescopes.',
    cameraPos: [0.0, 4.2, 10.6],
    cameraTarget: [0.0, 1.3, 6.2],
    highlights: [
      'Brass Celestial Armillary Sphere & Astrolabe',
      'Robert Hooke Micrographia Brass Microscope',
      'Original 1869 Periodic Law & Newton Principia Displays',
      'Apollo Lunar Module & Orbital Telescope Milestones',
    ],
  },
];

export const MUSEUM_EXHIBITS: MuseumExhibitItem[] = [
  {
    id: 'ex-atrium-helix',
    zoneId: 'atrium',
    title: 'Monumental Atrium DNA & Atrium Spiral Stair',
    subtitle: 'Central Pavilion Landmark',
    description: 'Soaring double-helix brass-and-sage sculpture rising above the central stone rotunda alongside the spiral ramp connecting Floors 1 and 2.',
    interactiveAction: 'Inspect 3D DNA in Specimen Lab',
    targetRoute: '/explore?model=bio-dna-3d',
    modelId: 'bio-dna-3d',
    position: [0.0, 2.1, -0.4],
    accentColor: '#78977D',
  },
  {
    id: 'ex-bio-cell',
    zoneId: 'biology',
    title: 'Eukaryotic Cell & Walkable Mitochondrion Pavilion',
    subtitle: 'Biology West Hall',
    description: 'Interactive membrane-cutaway cell organelles paired directly with the 3D Cellular Respiration & 39-Pathway Biochemistry Explorer.',
    interactiveAction: 'Open 39-Pathway 3D Biology Engine',
    targetRoute: '/simulations/pathways',
    modelId: 'bio-cell-3d',
    position: [-6.4, 1.4, -1.2],
    accentColor: '#78977D',
  },
  {
    id: 'ex-bio-heart',
    zoneId: 'biology',
    title: 'Human Heart & Circulatory Sculpture',
    subtitle: 'Anatomy & Physiology Plinth',
    description: 'Scaled four-chamber anatomical sculpture demonstrating oxygenated systemic vs. pulmonary circulation.',
    interactiveAction: 'Inspect 3D Heart Specimen',
    targetRoute: '/explore?model=bio-heart-3d',
    modelId: 'bio-heart-3d',
    position: [-7.2, 1.1, 2.1],
    accentColor: '#B97C72',
  },
  {
    id: 'ex-chem-ptable',
    zoneId: 'chemistry',
    title: 'Illuminated 118-Element Periodic Wall & Crystal Lattice',
    subtitle: 'Chemistry East Hall',
    description: 'Architectural 18-group periodic wall alongside diamond/NaCl crystal unit cells and a virtual acid-base titration station.',
    interactiveAction: 'Launch 118-Element Periodic Table',
    targetRoute: '/chemistry/periodic-table',
    modelId: 'phys-nacl-lattice',
    position: [6.4, 1.8, -1.2],
    accentColor: '#718C9B',
  },
  {
    id: 'ex-chem-benzene',
    zoneId: 'chemistry',
    title: 'Suspended Benzene Resonance & Molecular Sculpture',
    subtitle: 'Organic Chemistry Pavilion',
    description: 'Delocalized pi-electron ring and tetrahedral sp³ models built for interactive bond-angle inspection.',
    interactiveAction: 'Open 3D Chemistry Labs & Bench',
    targetRoute: '/labs',
    modelId: 'mol-benzene',
    position: [6.8, 1.1, 2.2],
    accentColor: '#B58261',
  },
  {
    id: 'ex-phys-cradle',
    zoneId: 'physics',
    title: "Giant Kinetic Newton's Cradle & Maglev Showcase",
    subtitle: 'Physics Upper West Wing',
    description: 'Conservation of linear momentum & kinetic energy paired beside superconducting maglev coils and optical wave benches.',
    interactiveAction: 'Open Interactive Physics Simulations',
    targetRoute: '/simulations/physics',
    modelId: 'phys-em-wave-3d',
    position: [-6.4, 2.8, -5.6],
    accentColor: '#B58261',
  },
  {
    id: 'ex-phys-circuits',
    zoneId: 'physics',
    title: 'Interactive Breadboard & Circuit Demonstration Table',
    subtitle: 'Electronics Laboratory Kiosk',
    description: 'Hands-on Ohm’s Law, KCL/KVL, and RC transient test station inside the Physics gallery.',
    interactiveAction: 'Open 3D Electronics Circuit Lab',
    targetRoute: '/simulations/circuits',
    position: [-4.4, 2.4, -4.4],
    accentColor: '#718C9B',
  },
  {
    id: 'ex-astro-solar',
    zoneId: 'astronomy',
    title: 'Planetarium Solar System Orrery & Black Hole Accretion',
    subtitle: 'North Sky Dome',
    description: 'Illuminated Solar System planets orbiting around the central sun beneath a relativistic black hole gravitational accretion disk.',
    interactiveAction: 'Explore Concept Universe Graph',
    targetRoute: '/universe',
    position: [0.0, 2.9, -7.8],
    accentColor: '#82799B',
  },
  {
    id: 'ex-earth-globe',
    zoneId: 'earth',
    title: '3D Earth Globe, Volcano Cutaway & Wind Turbine',
    subtitle: 'Earth & Environment East Wing',
    description: 'Planetary interior cutaway showing mantle convection, volcanic magma chamber, and renewable kinetic turbine.',
    interactiveAction: 'Explore Hierarchy of Scales',
    targetRoute: '/scales',
    position: [6.4, 2.8, -5.6],
    accentColor: '#78977D',
  },
  {
    id: 'ex-hist-astrolabe',
    zoneId: 'history',
    title: 'Brass Armillary Sphere & Micrographia Legacy Plinth',
    subtitle: 'South Science History Balcony',
    description: 'Tribute to Copernicus, Galileo, Robert Hooke, Dmitri Mendeleev, and modern space exploration milestones.',
    interactiveAction: 'Open Interactive Science Timeline',
    targetRoute: '/timeline',
    position: [0.0, 1.3, 6.2],
    accentColor: '#D1A284',
  },
];
