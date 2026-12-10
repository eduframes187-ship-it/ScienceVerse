export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type ElectronBlock = 's' | 'p' | 'd' | 'f';
export type PhaseAtSTP = 'Gas' | 'Liquid' | 'Solid' | 'Not experimentally determined';

export interface PeriodicElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: number;
  massIsApproximate: boolean;
  category: ElementCategory;
  group: number | null;
  period: number;
  block: ElectronBlock;
  gridRow: number;
  gridCol: number;
  phaseSTP: PhaseAtSTP;
  electronegativity: number | null;
  electronConfig: string;
  configNote?: string;
  summary: string;
}

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali Metal',
  'alkaline-earth': 'Alkaline Earth Metal',
  'transition-metal': 'Transition Metal',
  'post-transition': 'Post-Transition Metal',
  metalloid: 'Metalloid',
  'reactive-nonmetal': 'Reactive Nonmetal',
  'noble-gas': 'Noble Gas',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
};

export const CATEGORY_STYLES: Record<ElementCategory, string> = {
  'alkali-metal':
    'border-rose-400/50 bg-rose-500/10 text-rose-800 hover:bg-rose-500/20 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200',
  'alkaline-earth':
    'border-amber-400/50 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
  'transition-metal':
    'border-blue-400/45 bg-blue-500/10 text-blue-800 hover:bg-blue-500/20 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-200',
  'post-transition':
    'border-teal-400/50 bg-teal-500/10 text-teal-800 hover:bg-teal-500/20 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-200',
  metalloid:
    'border-emerald-400/50 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/20 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200',
  'reactive-nonmetal':
    'border-cyan-400/55 bg-cyan-500/10 text-cyan-800 hover:bg-cyan-500/20 dark:border-cyan-500/40 dark:bg-cyan-500/15 dark:text-cyan-200',
  'noble-gas':
    'border-violet-400/55 bg-violet-500/10 text-violet-800 hover:bg-violet-500/20 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-200',
  lanthanide:
    'border-indigo-400/50 bg-indigo-500/10 text-indigo-800 hover:bg-indigo-500/20 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200',
  actinide:
    'border-fuchsia-400/50 bg-fuchsia-500/10 text-fuchsia-800 hover:bg-fuchsia-500/20 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/15 dark:text-fuchsia-200',
};

// Tuple format:
// [Z, symbol, name, atomicMass, approxMass, category, group, period, block, row, col, phase, paulingEN, config, note, summary]
type ElementTuple = [
  number,
  string,
  string,
  number,
  boolean,
  ElementCategory,
  number | null,
  number,
  ElectronBlock,
  number,
  number,
  PhaseAtSTP,
  number | null,
  string,
  string | undefined,
  string,
];

const RAW_ELEMENTS: ElementTuple[] = [
  [1, 'H', 'Hydrogen', 1.008, false, 'reactive-nonmetal', 1, 1, 's', 1, 1, 'Gas', 2.2, '1s¹', undefined, 'Lightest element and most abundant chemical substance in the universe.'],
  [2, 'He', 'Helium', 4.0026, false, 'noble-gas', 18, 1, 's', 1, 18, 'Gas', null, '1s²', undefined, 'Inert monatomic noble gas with the lowest boiling point of all elements.'],

  [3, 'Li', 'Lithium', 6.94, false, 'alkali-metal', 1, 2, 's', 2, 1, 'Solid', 0.98, '[He] 2s¹', undefined, 'Least dense solid element; widely used in rechargeable electrochemical cells.'],
  [4, 'Be', 'Beryllium', 9.0122, false, 'alkaline-earth', 2, 2, 's', 2, 2, 'Solid', 1.57, '[He] 2s²', undefined, 'Stiff, lightweight alkaline earth metal transparent to X-rays.'],
  [5, 'B', 'Boron', 10.81, false, 'metalloid', 13, 2, 'p', 2, 13, 'Solid', 2.04, '[He] 2s² 2p¹', undefined, 'Electron-deficient metalloid forming borosilicate glass and covalent networks.'],
  [6, 'C', 'Carbon', 12.011, false, 'reactive-nonmetal', 14, 2, 'p', 2, 14, 'Solid', 2.55, '[He] 2s² 2p²', undefined, 'Tetravalent backbone of organic chemistry and biological macromolecules.'],
  [7, 'N', 'Nitrogen', 14.007, false, 'reactive-nonmetal', 15, 2, 'p', 2, 15, 'Gas', 3.04, '[He] 2s² 2p³', undefined, 'Diatomic gas comprising ~78% of Earth’s dry atmosphere; essential to amino acids.'],
  [8, 'O', 'Oxygen', 15.999, false, 'reactive-nonmetal', 16, 2, 'p', 2, 16, 'Gas', 3.44, '[He] 2s² 2p⁴', undefined, 'Strongly electronegative chalcogen supporting aerobic respiration and combustion.'],
  [9, 'F', 'Fluorine', 18.998, false, 'reactive-nonmetal', 17, 2, 'p', 2, 17, 'Gas', 3.98, '[He] 2s² 2p⁵', undefined, 'Most electronegative and chemically reactive halogen element.'],
  [10, 'Ne', 'Neon', 20.18, false, 'noble-gas', 18, 2, 'p', 2, 18, 'Gas', null, '[He] 2s² 2p⁶', undefined, 'Noble gas emitting characteristic reddish-orange light in discharge tubes.'],

  [11, 'Na', 'Sodium', 22.99, false, 'alkali-metal', 1, 3, 's', 3, 1, 'Solid', 0.93, '[Ne] 3s¹', undefined, 'Reactive alkali metal essential for nerve action potentials as Na⁺.'],
  [12, 'Mg', 'Magnesium', 24.305, false, 'alkaline-earth', 2, 3, 's', 3, 2, 'Solid', 1.31, '[Ne] 3s²', undefined, 'Lightweight structural metal and central ion in chlorophyll molecules.'],
  [13, 'Al', 'Aluminium', 26.982, false, 'post-transition', 13, 3, 'p', 3, 13, 'Solid', 1.61, '[Ne] 3s² 3p¹', undefined, 'Most abundant metal in Earth’s crust; forms a protective oxide film.'],
  [14, 'Si', 'Silicon', 28.085, false, 'metalloid', 14, 3, 'p', 3, 14, 'Solid', 1.9, '[Ne] 3s² 3p²', undefined, 'Semiconductor metalloid foundational to silicate minerals and microelectronics.'],
  [15, 'P', 'Phosphorus', 30.974, false, 'reactive-nonmetal', 15, 3, 'p', 3, 15, 'Solid', 2.19, '[Ne] 3s² 3p³', undefined, 'Key component of DNA backbones, cell membranes, and ATP.'],
  [16, 'S', 'Sulfur', 32.06, false, 'reactive-nonmetal', 16, 3, 'p', 3, 16, 'Solid', 2.58, '[Ne] 3s² 3p⁴', undefined, 'Yellow multivalent nonmetal essential for disulfide bonds and sulfuric acid.'],
  [17, 'Cl', 'Chlorine', 35.45, false, 'reactive-nonmetal', 17, 3, 'p', 3, 17, 'Gas', 3.16, '[Ne] 3s² 3p⁵', undefined, 'Yellow-green halogen gas widely used in water disinfection and PVC.'],
  [18, 'Ar', 'Argon', 39.948, false, 'noble-gas', 18, 3, 'p', 3, 18, 'Gas', null, '[Ne] 3s² 3p⁶', undefined, 'Third-most abundant atmospheric gas (~0.93%); used as an inert shielding gas.'],

  [19, 'K', 'Potassium', 39.098, false, 'alkali-metal', 1, 4, 's', 4, 1, 'Solid', 0.82, '[Ar] 4s¹', undefined, 'Soft alkali metal critical for cellular osmotic balance and neural signaling.'],
  [20, 'Ca', 'Calcium', 40.078, false, 'alkaline-earth', 2, 4, 's', 4, 2, 'Solid', 1.0, '[Ar] 4s²', undefined, 'Essential alkaline earth element for bone mineral, shells, and muscle contraction.'],
  [21, 'Sc', 'Scandium', 44.956, false, 'transition-metal', 3, 4, 'd', 4, 3, 'Solid', 1.36, '[Ar] 3d¹ 4s²', undefined, 'Silvery-white d-block metal used in high-strength aerospace aluminium alloys.'],
  [22, 'Ti', 'Titanium', 47.867, false, 'transition-metal', 4, 4, 'd', 4, 4, 'Solid', 1.54, '[Ar] 3d² 4s²', undefined, 'Corrosion-resistant transition metal with high strength-to-weight ratio.'],
  [23, 'V', 'Vanadium', 50.942, false, 'transition-metal', 5, 4, 'd', 4, 5, 'Solid', 1.63, '[Ar] 3d³ 4s²', undefined, 'Hard transition metal exhibiting vivid aqueous oxidation states (+2 to +5).'],
  [24, 'Cr', 'Chromium', 51.996, false, 'transition-metal', 6, 4, 'd', 4, 6, 'Solid', 1.66, '[Ar] 3d⁵ 4s¹', undefined, 'Lustrous metal providing stainless steel with corrosion resistance.'],
  [25, 'Mn', 'Manganese', 54.938, false, 'transition-metal', 7, 4, 'd', 4, 7, 'Solid', 1.55, '[Ar] 3d⁵ 4s²', undefined, 'Essential trace metal cofactor in photosynthesis water-splitting complexes.'],
  [26, 'Fe', 'Iron', 55.845, false, 'transition-metal', 8, 4, 'd', 4, 8, 'Solid', 1.83, '[Ar] 3d⁶ 4s²', undefined, 'Ferromagnetic transition metal central to steelmaking and hemoglobin oxygen binding.'],
  [27, 'Co', 'Cobalt', 58.933, false, 'transition-metal', 9, 4, 'd', 4, 9, 'Solid', 1.88, '[Ar] 3d⁷ 4s²', undefined, 'Component of vitamin B₁₂, blue ceramic pigments, and battery cathodes.'],
  [28, 'Ni', 'Nickel', 58.693, false, 'transition-metal', 10, 4, 'd', 4, 10, 'Solid', 1.91, '[Ar] 3d⁸ 4s²', undefined, 'Corrosion-resistant ferromagnetic metal used in alloys and hydrogenation catalysts.'],
  [29, 'Cu', 'Copper', 63.546, false, 'transition-metal', 11, 4, 'd', 4, 11, 'Solid', 1.9, '[Ar] 3d¹⁰ 4s¹', undefined, 'Reddish metal with high electrical and thermal conductivity.'],
  [30, 'Zn', 'Zinc', 65.38, false, 'transition-metal', 12, 4, 'd', 4, 12, 'Solid', 1.65, '[Ar] 3d¹⁰ 4s²', undefined, 'Used to galvanize steel and serves as a cofactor in hundreds of enzymes.'],
  [31, 'Ga', 'Gallium', 69.723, false, 'post-transition', 13, 4, 'p', 4, 13, 'Solid', 1.81, '[Ar] 3d¹⁰ 4s² 4p¹', undefined, 'Metal melting just above room temperature (302.9 K); used in GaAs semiconductors.'],
  [32, 'Ge', 'Germanium', 72.63, false, 'metalloid', 14, 4, 'p', 4, 14, 'Solid', 2.01, '[Ar] 3d¹⁰ 4s² 4p²', undefined, 'Semiconductor metalloid used in fiber optics and infrared lenses.'],
  [33, 'As', 'Arsenic', 74.922, false, 'metalloid', 15, 4, 'p', 4, 15, 'Solid', 2.18, '[Ar] 3d¹⁰ 4s² 4p³', undefined, 'Toxic metalloid also used in trace doping of III–V semiconductors.'],
  [34, 'Se', 'Selenium', 78.971, false, 'reactive-nonmetal', 16, 4, 'p', 4, 16, 'Solid', 2.55, '[Ar] 3d¹⁰ 4s² 4p⁴', undefined, 'Photoconductive nonmetal required in trace amounts by selenoproteins.'],
  [35, 'Br', 'Bromine', 79.904, false, 'reactive-nonmetal', 17, 4, 'p', 4, 17, 'Liquid', 2.96, '[Ar] 3d¹⁰ 4s² 4p⁵', undefined, 'Only nonmetallic element that is liquid at standard room temperature.'],
  [36, 'Kr', 'Krypton', 83.798, false, 'noble-gas', 18, 4, 'p', 4, 18, 'Gas', 3.0, '[Ar] 3d¹⁰ 4s² 4p⁶', undefined, 'Heavy noble gas used in high-speed photography flashes and specialized lighting.'],

  [37, 'Rb', 'Rubidium', 85.468, false, 'alkali-metal', 1, 5, 's', 5, 1, 'Solid', 0.82, '[Kr] 5s¹', undefined, 'Very soft alkali metal used in atomic clocks and laser cooling research.'],
  [38, 'Sr', 'Strontium', 87.62, false, 'alkaline-earth', 2, 5, 's', 5, 2, 'Solid', 0.95, '[Kr] 5s²', undefined, 'Alkaline earth metal producing bright crimson flame emission.'],
  [39, 'Y', 'Yttrium', 88.906, false, 'transition-metal', 3, 5, 'd', 5, 3, 'Solid', 1.22, '[Kr] 4d¹ 5s²', undefined, 'Used in YAG lasers, phosphors, and high-temperature superconductors.'],
  [40, 'Zr', 'Zirconium', 91.224, false, 'transition-metal', 4, 5, 'd', 5, 4, 'Solid', 1.33, '[Kr] 4d² 5s²', undefined, 'Corrosion-resistant metal with low neutron absorption cross-section.'],
  [41, 'Nb', 'Niobium', 92.906, false, 'transition-metal', 5, 5, 'd', 5, 5, 'Solid', 1.6, '[Kr] 4d⁴ 5s¹', undefined, 'Superconducting transition metal used in MRI magnets and high-strength steel.'],
  [42, 'Mo', 'Molybdenum', 95.95, false, 'transition-metal', 6, 5, 'd', 5, 6, 'Solid', 2.16, '[Kr] 4d⁵ 5s¹', undefined, 'High-melting metal vital to nitrogenase enzymes in nitrogen-fixing bacteria.'],
  [43, 'Tc', 'Technetium', 98, true, 'transition-metal', 7, 5, 'd', 5, 7, 'Solid', 1.9, '[Kr] 4d⁵ 5s²', undefined, 'Lightest element with no stable isotopes; ⁹⁹ᵐTc is used in medical imaging.'],
  [44, 'Ru', 'Ruthenium', 101.07, false, 'transition-metal', 8, 5, 'd', 5, 8, 'Solid', 2.2, '[Kr] 4d⁷ 5s¹', undefined, 'Platinum-group metal used in wear-resistant electrical contacts and catalysis.'],
  [45, 'Rh', 'Rhodium', 102.91, false, 'transition-metal', 9, 5, 'd', 5, 9, 'Solid', 2.28, '[Kr] 4d⁸ 5s¹', undefined, 'Reflective noble metal widely used in automotive three-way catalytic converters.'],
  [46, 'Pd', 'Palladium', 106.42, false, 'transition-metal', 10, 5, 'd', 5, 10, 'Solid', 2.2, '[Kr] 4d¹⁰', undefined, 'Transition metal capable of absorbing large volumes of hydrogen gas.'],
  [47, 'Ag', 'Silver', 107.87, false, 'transition-metal', 11, 5, 'd', 5, 11, 'Solid', 1.93, '[Kr] 4d¹⁰ 5s¹', undefined, 'Element with the highest electrical and thermal conductivity at room temperature.'],
  [48, 'Cd', 'Cadmium', 112.41, false, 'transition-metal', 12, 5, 'd', 5, 12, 'Solid', 1.69, '[Kr] 4d¹⁰ 5s²', undefined, 'Soft bluish metal historically used in NiCd batteries and pigments; toxic.'],
  [49, 'In', 'Indium', 114.82, false, 'post-transition', 13, 5, 'p', 5, 13, 'Solid', 1.78, '[Kr] 4d¹⁰ 5s² 5p¹', undefined, 'Soft malleable metal essential for transparent indium tin oxide (ITO) displays.'],
  [50, 'Sn', 'Tin', 118.71, false, 'post-transition', 14, 5, 'p', 5, 14, 'Solid', 1.96, '[Kr] 4d¹⁰ 5s² 5p²', undefined, 'Post-transition metal used in lead-free electronics solder and bronze alloys.'],
  [51, 'Sb', 'Antimony', 121.76, false, 'metalloid', 15, 5, 'p', 5, 15, 'Solid', 2.05, '[Kr] 4d¹⁰ 5s² 5p³', undefined, 'Metalloid used in flame-retardant formulations and lead-acid battery grids.'],
  [52, 'Te', 'Tellurium', 127.6, false, 'metalloid', 16, 5, 'p', 5, 16, 'Solid', 2.1, '[Kr] 4d¹⁰ 5s² 5p⁴', undefined, 'Rare metalloid used in cadmium telluride thin-film solar cells.'],
  [53, 'I', 'Iodine', 126.9, false, 'reactive-nonmetal', 17, 5, 'p', 5, 17, 'Solid', 2.66, '[Kr] 4d¹⁰ 5s² 5p⁵', undefined, 'Lustrous violet-black halogen essential for human thyroid hormones.'],
  [54, 'Xe', 'Xenon', 131.29, false, 'noble-gas', 18, 5, 'p', 5, 18, 'Gas', 2.6, '[Kr] 4d¹⁰ 5s² 5p⁶', undefined, 'Dense noble gas used in spacecraft ion thrusters and surgical anesthesia research.'],

  [55, 'Cs', 'Cesium', 132.91, false, 'alkali-metal', 1, 6, 's', 6, 1, 'Solid', 0.79, '[Xe] 6s¹', undefined, 'Extremely reactive alkali metal; ¹³³Cs hyperfine transition defines the SI second.'],
  [56, 'Ba', 'Barium', 137.33, false, 'alkaline-earth', 2, 6, 's', 6, 2, 'Solid', 0.89, '[Xe] 6s²', undefined, 'Heavy alkaline earth metal whose insoluble sulfate is used in medical X-ray imaging.'],
  [57, 'La', 'Lanthanum', 138.91, false, 'lanthanide', 3, 6, 'f', 9, 4, 'Solid', 1.1, '[Xe] 5d¹ 6s²', undefined, 'Prototype lanthanide used in high-refractive-index camera lenses.'],
  [58, 'Ce', 'Cerium', 140.12, false, 'lanthanide', null, 6, 'f', 9, 5, 'Solid', 1.12, '[Xe] 4f¹ 5d¹ 6s²', undefined, 'Most abundant lanthanide; cerium oxide acts as a catalytic converter oxidizer.'],
  [59, 'Pr', 'Praseodymium', 140.91, false, 'lanthanide', null, 6, 'f', 9, 6, 'Solid', 1.13, '[Xe] 4f³ 6s²', undefined, 'Rare-earth metal used in high-strength magnets and yellow-green glass filters.'],
  [60, 'Nd', 'Neodymium', 144.24, false, 'lanthanide', null, 6, 'f', 9, 7, 'Solid', 1.14, '[Xe] 4f⁴ 6s²', undefined, 'Forms the strongest permanent magnets known (Nd₂Fe₁₄B).'],
  [61, 'Pm', 'Promethium', 145, true, 'lanthanide', null, 6, 'f', 9, 8, 'Solid', 1.13, '[Xe] 4f⁵ 6s²', undefined, 'Radioactive lanthanide with no stable isotopes; used in miniature beta batteries.'],
  [62, 'Sm', 'Samarium', 150.36, false, 'lanthanide', null, 6, 'f', 9, 9, 'Solid', 1.17, '[Xe] 4f⁶ 6s²', undefined, 'Used in high-temperature samarium-cobalt magnets and neutron absorbers.'],
  [63, 'Eu', 'Europium', 151.96, false, 'lanthanide', null, 6, 'f', 9, 10, 'Solid', 1.2, '[Xe] 4f⁷ 6s²', undefined, 'Most reactive lanthanide; provides red and blue phosphors in LEDs and anti-counterfeit ink.'],
  [64, 'Gd', 'Gadolinium', 157.25, false, 'lanthanide', null, 6, 'f', 9, 11, 'Solid', 1.2, '[Xe] 4f⁷ 5d¹ 6s²', undefined, 'Strongly paramagnetic lanthanide used in MRI contrast agents.'],
  [65, 'Tb', 'Terbium', 158.93, false, 'lanthanide', null, 6, 'f', 9, 12, 'Solid', 1.2, '[Xe] 4f⁹ 6s²', undefined, 'Silvery rare-earth metal used in green phosphors and magnetostrictive alloys.'],
  [66, 'Dy', 'Dysprosium', 162.5, false, 'lanthanide', null, 6, 'f', 9, 13, 'Solid', 1.22, '[Xe] 4f¹⁰ 6s²', undefined, 'Added to neodymium magnets to preserve coercivity in electric vehicle motors.'],
  [67, 'Ho', 'Holmium', 164.93, false, 'lanthanide', null, 6, 'f', 9, 14, 'Solid', 1.23, '[Xe] 4f¹¹ 6s²', undefined, 'Possesses the highest magnetic permeability of any naturally occurring element.'],
  [68, 'Er', 'Erbium', 167.26, false, 'lanthanide', null, 6, 'f', 9, 15, 'Solid', 1.24, '[Xe] 4f¹² 6s²', undefined, 'Essential dopant in erbium-doped fiber amplifiers for long-distance internet cables.'],
  [69, 'Tm', 'Thulium', 168.93, false, 'lanthanide', null, 6, 'f', 9, 16, 'Solid', 1.25, '[Xe] 4f¹³ 6s²', undefined, 'Least abundant non-radioactive lanthanide; used in portable X-ray sources.'],
  [70, 'Yb', 'Ytterbium', 173.05, false, 'lanthanide', null, 6, 'f', 9, 17, 'Solid', 1.1, '[Xe] 4f¹⁴ 6s²', undefined, 'Used in optical lattice atomic clocks and fiber laser gain media.'],
  [71, 'Lu', 'Lutetium', 174.97, false, 'lanthanide', null, 6, 'd', 9, 18, 'Solid', 1.27, '[Xe] 4f¹⁴ 5d¹ 6s²', undefined, 'Densest and hardest lanthanide; ¹⁷⁷Lu is used in targeted radionuclide therapy.'],

  [72, 'Hf', 'Hafnium', 178.49, false, 'transition-metal', 4, 6, 'd', 6, 4, 'Solid', 1.3, '[Xe] 4f¹⁴ 5d² 6s²', undefined, 'High-k dielectric oxide used in modern microprocessor gate insulators.'],
  [73, 'Ta', 'Tantalum', 180.95, false, 'transition-metal', 5, 6, 'd', 6, 5, 'Solid', 1.5, '[Xe] 4f¹⁴ 5d³ 6s²', undefined, 'Acid-resistant refractory metal used in compact electrolytic capacitors and surgical implants.'],
  [74, 'W', 'Tungsten', 183.84, false, 'transition-metal', 6, 6, 'd', 6, 6, 'Solid', 2.36, '[Xe] 4f¹⁴ 5d⁴ 6s²', undefined, 'Highest melting point (3695 K) of any metallic element.'],
  [75, 'Re', 'Rhenium', 186.21, false, 'transition-metal', 7, 6, 'd', 6, 7, 'Solid', 1.9, '[Xe] 4f¹⁴ 5d⁵ 6s²', undefined, 'Rare refractory metal strengthening high-temperature jet turbine superalloys.'],
  [76, 'Os', 'Osmium', 190.23, false, 'transition-metal', 8, 6, 'd', 6, 8, 'Solid', 2.2, '[Xe] 4f¹⁴ 5d⁶ 6s²', undefined, 'Densest naturally occurring element (~22.59 g/cm³).'],
  [77, 'Ir', 'Iridium', 192.22, false, 'transition-metal', 9, 6, 'd', 6, 9, 'Solid', 2.2, '[Xe] 4f¹⁴ 5d⁷ 6s²', undefined, 'Most corrosion-resistant metal; enriched in the K–Pg asteroid impact boundary layer.'],
  [78, 'Pt', 'Platinum', 195.08, false, 'transition-metal', 10, 6, 'd', 6, 10, 'Solid', 2.28, '[Xe] 4f¹⁴ 5d⁹ 6s¹', undefined, 'Unreactive precious metal essential to fuel-cell electrodes and chemotherapy drugs.'],
  [79, 'Au', 'Gold', 196.97, false, 'transition-metal', 11, 6, 'd', 6, 11, 'Solid', 2.54, '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', undefined, 'Malleable, corrosion-proof metal whose yellow color arises from relativistic electron shifts.'],
  [80, 'Hg', 'Mercury', 200.59, false, 'transition-metal', 12, 6, 'd', 6, 12, 'Liquid', 2.0, '[Xe] 4f¹⁴ 5d¹⁰ 6s²', undefined, 'Only metallic element that is liquid at standard room temperature.'],
  [81, 'Tl', 'Thallium', 204.38, false, 'post-transition', 13, 6, 'p', 6, 13, 'Solid', 1.62, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', undefined, 'Highly toxic heavy metal used in specialized infrared optics and cardiac stress scans.'],
  [82, 'Pb', 'Lead', 207.2, false, 'post-transition', 14, 6, 'p', 6, 14, 'Solid', 2.33, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', undefined, 'Dense, malleable metal effective at gamma and X-ray radiation shielding.'],
  [83, 'Bi', 'Bismuth', 208.98, false, 'post-transition', 15, 6, 'p', 6, 15, 'Solid', 2.02, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', undefined, 'Diamagnetic metal with an extraordinarily long alpha-decay half-life (>10¹⁹ years).'],
  [84, 'Po', 'Polonium', 209, true, 'post-transition', 16, 6, 'p', 6, 16, 'Solid', 2.0, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', undefined, 'Intensely radioactive alpha-emitting element discovered by Marie and Pierre Curie.'],
  [85, 'At', 'Astatine', 210, true, 'metalloid', 17, 6, 'p', 6, 17, 'Not experimentally determined', 2.2, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', undefined, 'Rarest naturally occurring element in Earth’s crust; short-lived radioactive halogen.'],
  [86, 'Rn', 'Radon', 222, true, 'noble-gas', 18, 6, 'p', 6, 18, 'Gas', 2.2, '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', undefined, 'Radioactive dense noble gas formed naturally in uranium and thorium decay chains.'],

  [87, 'Fr', 'Francium', 223, true, 'alkali-metal', 1, 7, 's', 7, 1, 'Not experimentally determined', 0.7, '[Rn] 7s¹', undefined, 'Extremely unstable radioactive alkali metal with longest half-life ~22 minutes.'],
  [88, 'Ra', 'Radium', 226, true, 'alkaline-earth', 2, 7, 's', 7, 2, 'Solid', 0.9, '[Rn] 7s²', undefined, 'Luminescent radioactive alkaline earth metal isolated from pitchblende ore.'],
  [89, 'Ac', 'Actinium', 227, true, 'actinide', 3, 7, 'f', 10, 4, 'Solid', 1.1, '[Rn] 6d¹ 7s²', undefined, 'Radioactive metal giving its name to the actinide series; glows blue in air.'],
  [90, 'Th', 'Thorium', 232.04, false, 'actinide', null, 7, 'f', 10, 5, 'Solid', 1.3, '[Rn] 6d² 7s²', undefined, 'Weakly radioactive actinide nearly as abundant in Earth’s crust as lead.'],
  [91, 'Pa', 'Protactinium', 231.04, false, 'actinide', null, 7, 'f', 10, 6, 'Solid', 1.5, '[Rn] 5f² 6d¹ 7s²', undefined, 'Rare, dense, radioactive actinide occurring in trace quantities in uranium ores.'],
  [92, 'U', 'Uranium', 238.03, false, 'actinide', null, 7, 'f', 10, 7, 'Solid', 1.38, '[Rn] 5f³ 6d¹ 7s²', undefined, 'Heavy primordial actinide; ²³⁵U undergoes sustained nuclear fission.'],
  [93, 'Np', 'Neptunium', 237, true, 'actinide', null, 7, 'f', 10, 8, 'Solid', 1.36, '[Rn] 5f⁴ 6d¹ 7s²', undefined, 'First synthetic transuranium actinide element; used to generate ²³⁸Pu.'],
  [94, 'Pu', 'Plutonium', 244, true, 'actinide', null, 7, 'f', 10, 9, 'Solid', 1.28, '[Rn] 5f⁶ 7s²', undefined, 'Transuranic actinide; ²³⁸Pu powers radioisotope thermoelectric generators on deep-space probes.'],
  [95, 'Am', 'Americium', 243, true, 'actinide', null, 7, 'f', 10, 10, 'Solid', 1.13, '[Rn] 5f⁷ 7s²', undefined, 'Synthetic actinide; ²⁴¹Am is commonly used in ionization smoke detectors.'],
  [96, 'Cm', 'Curium', 247, true, 'actinide', null, 7, 'f', 10, 11, 'Solid', 1.28, '[Rn] 5f⁷ 6d¹ 7s²', undefined, 'Alpha-emitting actinide used in Mars rover alpha-particle X-ray spectrometers.'],
  [97, 'Bk', 'Berkelium', 247, true, 'actinide', null, 7, 'f', 10, 12, 'Solid', 1.3, '[Rn] 5f⁹ 7s²', undefined, 'Synthetic transuranic actinide produced in nuclear reactors for heavy-element synthesis.'],
  [98, 'Cf', 'Californium', 251, true, 'actinide', null, 7, 'f', 10, 13, 'Solid', 1.3, '[Rn] 5f¹⁰ 7s²', undefined, '²⁵²Cf is an intense portable neutron emitter used in reactor startup and mineral analysis.'],
  [99, 'Es', 'Einsteinium', 252, true, 'actinide', null, 7, 'f', 10, 14, 'Solid', 1.3, '[Rn] 5f¹¹ 7s²', undefined, 'Synthetic actinide produced in milligram quantities; studied in specialized radiochemistry labs.'],
  [100, 'Fm', 'Fermium', 257, true, 'actinide', null, 7, 'f', 10, 15, 'Not experimentally determined', 1.3, '[Rn] 5f¹² 7s²', undefined, 'Heaviest element achievable through neutron bombardment of lighter elements.'],
  [101, 'Md', 'Mendelevium', 258, true, 'actinide', null, 7, 'f', 10, 16, 'Not experimentally determined', 1.3, '[Rn] 5f¹³ 7s²', undefined, 'Synthetic actinide named in honor of periodic table pioneer Dmitri Mendeleev.'],
  [102, 'No', 'Nobelium', 259, true, 'actinide', null, 7, 'f', 10, 17, 'Not experimentally determined', 1.3, '[Rn] 5f¹⁴ 7s²', undefined, 'Synthetic actinide favoring the +2 oxidation state in aqueous solution.'],
  [103, 'Lr', 'Lawrencium', 266, true, 'actinide', null, 7, 'd', 10, 18, 'Not experimentally determined', 1.3, '[Rn] 5f¹⁴ 7s² 7p¹', 'Relativistic 7p¹ ground state verified', 'Final actinide; exhibits relativistic orbital effects on its valence electron.'],

  [104, 'Rf', 'Rutherfordium', 267, true, 'transition-metal', 4, 7, 'd', 7, 4, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d² 7s²', 'Predicted configuration', 'First transactinide (superheavy) element; produced only atom-at-a-time.'],
  [105, 'Db', 'Dubnium', 268, true, 'transition-metal', 5, 7, 'd', 7, 5, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d³ 7s²', 'Predicted configuration', 'Synthetic group 5 superheavy element studied via single-atom aqueous chemistry.'],
  [106, 'Sg', 'Seaborgium', 269, true, 'transition-metal', 6, 7, 'd', 7, 6, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁴ 7s²', 'Predicted configuration', 'Synthetic group 6 element forming volatile hexacarbonyl complexes like W and Mo.'],
  [107, 'Bh', 'Bohrium', 270, true, 'transition-metal', 7, 7, 'd', 7, 7, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁵ 7s²', 'Predicted configuration', 'Synthetic group 7 superheavy element named after Niels Bohr.'],
  [108, 'Hs', 'Hassium', 277, true, 'transition-metal', 8, 7, 'd', 7, 8, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁶ 7s²', 'Predicted configuration', 'Synthetic group 8 element experimentally observed to form volatile HsO₄.'],
  [109, 'Mt', 'Meitnerium', 278, true, 'transition-metal', 9, 7, 'd', 7, 9, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁷ 7s²', 'Predicted configuration', 'Short-lived superheavy element named in honor of nuclear fission pioneer Lise Meitner.'],
  [110, 'Ds', 'Darmstadtium', 281, true, 'transition-metal', 10, 7, 'd', 7, 10, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁸ 7s²', 'Predicted configuration', 'Synthetic group 10 element with millisecond-to-second isotope half-lives.'],
  [111, 'Rg', 'Roentgenium', 282, true, 'transition-metal', 11, 7, 'd', 7, 11, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d⁹ 7s²', 'Predicted configuration', 'Synthetic group 11 element named after X-ray discoverer Wilhelm Röntgen.'],
  [112, 'Cn', 'Copernicium', 285, true, 'transition-metal', 12, 7, 'd', 7, 12, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s²', 'Predicted configuration', 'Superheavy group 12 element exhibiting high volatility due to relativistic effects.'],
  [113, 'Nh', 'Nihonium', 286, true, 'post-transition', 13, 7, 'p', 7, 13, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹', 'Predicted configuration', 'First superheavy element discovered in Asia (RIKEN, Japan).'],
  [114, 'Fl', 'Flerovium', 289, true, 'post-transition', 14, 7, 'p', 7, 14, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²', 'Predicted configuration', 'Superheavy group 14 element showing quasi-closed-shell relativistic stability.'],
  [115, 'Mc', 'Moscovium', 290, true, 'post-transition', 15, 7, 'p', 7, 15, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³', 'Predicted configuration', 'Synthetic group 15 superheavy element decaying rapidly into nihonium.'],
  [116, 'Lv', 'Livermorium', 293, true, 'post-transition', 16, 7, 'p', 7, 16, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴', 'Predicted configuration', 'Synthetic group 16 superheavy element decaying within milliseconds.'],
  [117, 'Ts', 'Tennessine', 294, true, 'metalloid', 17, 7, 'p', 7, 17, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵', 'Predicted configuration', 'Second-heaviest known element; strong spin-orbit coupling blurs halogen behavior.'],
  [118, 'Og', 'Oganesson', 294, true, 'noble-gas', 18, 7, 'p', 7, 18, 'Not experimentally determined', null, '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶', 'Predicted configuration', 'Heaviest known element (Z = 118), named after nuclear physicist Yuri Oganessian.'],
];

export const PERIODIC_ELEMENTS: PeriodicElement[] = RAW_ELEMENTS.map((item) => ({
  atomicNumber: item[0],
  symbol: item[1],
  name: item[2],
  atomicMass: item[3],
  massIsApproximate: item[4],
  category: item[5],
  group: item[6],
  period: item[7],
  block: item[8],
  gridRow: item[9],
  gridCol: item[10],
  phaseSTP: item[11],
  electronegativity: item[12],
  electronConfig: item[13],
  configNote: item[14],
  summary: item[15],
}));

export const ELEMENT_BY_SYMBOL: Record<string, PeriodicElement> = Object.fromEntries(
  PERIODIC_ELEMENTS.map((el) => [el.symbol, el]),
);
