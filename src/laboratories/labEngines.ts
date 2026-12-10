/**
 * Pure TypeScript scientific calculation engines for Virtual Laboratories.
 * All outputs represent clearly labeled educational simulated data.
 */

export interface MicroscopeSpecimen {
  id: string;
  name: string;
  category: 'Plant Cell' | 'Animal Cell' | 'Algae' | 'Epidermis' | 'Protist' | 'Hematology' | 'Mitosis';
  actualSizeUm: number;
  baseFov40xMm: number;
  cellShape: 'rect-wall' | 'oval-membrane' | 'filament' | 'guard-stoma' | 'ciliate' | 'erythrocyte' | 'mitotic-root' | 'elodea';
  staining: string;
  beginnerNote: string;
  advancedNote: string;
  labels: { name: string; role: string }[];
  observations: string[];
}

export const MICROSCOPE_SPECIMENS: MicroscopeSpecimen[] = [
  {
    id: 'onion-epidermis',
    name: 'Onion Epidermal Cells (Allium cepa)',
    category: 'Plant Cell',
    actualSizeUm: 220,
    baseFov40xMm: 4.5,
    cellShape: 'rect-wall',
    staining: 'Iodine solution (nuclei & cell walls stained amber)',
    beginnerNote: 'Rectangular brick-like plant cells protected by sturdy outer cell walls and a visible iodine-stained nucleus.',
    advancedNote: 'Polygonal non-photosynthetic epidermal cells displaying middle lamella junctions, peripheral nuclei displaced by central tonoplast vacuoles, and absent plastids.',
    labels: [
      { name: 'Cellulose Cell Wall', role: 'Rigid structural polysaccharide boundary providing turgor resistance.' },
      { name: 'Peripheral Nucleus', role: 'Deep amber iodine-stained genomic compartment pressed near the cell periphery.' },
      { name: 'Central Vacuole', role: 'Transparent osmotic reservoir occupying >70% of mature plant cell volume.' },
    ],
    observations: [
      'Rigid rectangular cellulose cell walls tightly packed without intercellular air spaces.',
      'Distinct spherical nucleus pushed toward the periphery by a large central vacuole.',
    ],
  },
  {
    id: 'human-cheek',
    name: 'Human Cheek Epithelial Cells',
    category: 'Animal Cell',
    actualSizeUm: 65,
    baseFov40xMm: 4.5,
    cellShape: 'oval-membrane',
    staining: 'Methylene blue (nuclei stained deep blue)',
    beginnerNote: 'Flexible pouch-like animal cheek cells lacking cell walls, showing a dark blue oval nucleus in the center.',
    advancedNote: 'Squamous non-keratinized stratified epithelial cells with selectively permeable phospholipid bilayers and basophilic euchromatin/heterochromatin nuclear staining.',
    labels: [
      { name: 'Plasma Membrane', role: 'Flexible amphipathic phospholipid barrier without rigid wall.' },
      { name: 'Central Ovoid Nucleus', role: 'Binds cationic Methylene Blue avidly to acidic DNA phosphate backbones.' },
      { name: 'Granular Cytoplasm', role: 'Translucent cytosol housing suspended organelles.' },
    ],
    observations: [
      'Irregular flexible plasma membrane with NO cell wall and NO chloroplasts.',
      'Centrally located dark-stained ovoid nucleus inside granular cytoplasm.',
    ],
  },
  {
    id: 'spirogyra',
    name: 'Spirogyra Filamentous Alga',
    category: 'Algae',
    actualSizeUm: 140,
    baseFov40xMm: 4.5,
    cellShape: 'filament',
    staining: 'Unstained wet mount (natural chlorophyll green)',
    beginnerNote: 'Freshwater green alga shaped like long chains containing spiral green ribbons that make food from light.',
    advancedNote: 'Haploid filamentous charophyte displaying helical ribbon chloroplasts studded with pyrenoids (RuBisCO carbon-concentrating centers) suspended via cytoplasmic strands.',
    labels: [
      { name: 'Spiral Chloroplast', role: 'Helical photosynthetic ribbon capturing light across full cell length.' },
      { name: 'Pyrenoids', role: 'Proteinaceous cores concentrating CO₂ for RuBisCO starch synthesis.' },
      { name: 'Mucilage Sheath', role: 'Slippery outer polysaccharide coating giving Spirogyra its pond-silk texture.' },
    ],
    observations: [
      'Cylindrical end-to-end filament cells enclosed by mucilage and cell wall.',
      'Characteristic ribbon-like spiral chloroplast winding inside each cell.',
    ],
  },
  {
    id: 'leaf-stomata',
    name: 'Leaf Epidermis & Stomatal Guard Cells',
    category: 'Epidermis',
    actualSizeUm: 42,
    baseFov40xMm: 4.5,
    cellShape: 'guard-stoma',
    staining: 'Safranin / natural green guard cell chloroplasts',
    beginnerNote: 'Tiny adjustable leaf pores framed by twin bean-shaped guard cells that open to let CO₂ in.',
    advancedNote: 'Turgor-gated stomatal complexes driven by K⁺/malate influx across guard-cell plasma membranes; note guard cells uniquely contain chloroplasts unlike surrounding epidermal cells.',
    labels: [
      { name: 'Kidney Guard Cells', role: 'Turgor-regulated paired cells bending apart as water enters.' },
      { name: 'Stomatal Pore', role: 'Adjustable gas-exchange aperture for CO₂ uptake and H₂O transpiration.' },
      { name: 'Chloroplasts in Guard Cells', role: 'Unique photosynthetic plastids powering ion pumps for opening.' },
    ],
    observations: [
      'Pair of kidney-shaped guard cells flanking each stomatal pore for gas exchange.',
      'Guard cells contain chloroplasts whereas surrounding epidermal pavement cells typically lack them.',
    ],
  },
  {
    id: 'paramecium',
    name: 'Paramecium caudatum (Freshwater Ciliate)',
    category: 'Protist',
    actualSizeUm: 210,
    baseFov40xMm: 4.5,
    cellShape: 'ciliate',
    staining: 'Methylcellulose slowed wet mount + vital neutral red',
    beginnerNote: 'Slipper-shaped single-celled protist covered in beating hair-like cilia with star-shaped water pumps.',
    advancedNote: 'Unicellular alveolate displaying oral groove phagocytosis, radial star-like contractile vacuoles (osmoregulation in hypotonic freshwater), micronucleus, and polyploid macronucleus.',
    labels: [
      { name: 'Contractile Vacuole', role: 'Star-shaped osmotic pump expelling excess inward water continuously.' },
      { name: 'Macronucleus', role: 'Large transcriptionally active vegetative genome controlling daily cell work.' },
      { name: 'Ciliary Fringe', role: 'Coordinated metachronal waves propelling helical swimming.' },
    ],
    observations: [
      'Asymmetric slipper pellicle fringed with beating locomotory cilia.',
      'Two star-shaped contractile vacuoles pulsing alternately to prevent osmotic lysis.',
    ],
  },
  {
    id: 'blood-smear',
    name: 'Human Blood Smear (Erythrocytes & Neutrophil)',
    category: 'Hematology',
    actualSizeUm: 8,
    baseFov40xMm: 4.5,
    cellShape: 'erythrocyte',
    staining: 'Wright–Giemsa Romanowsky stain',
    beginnerNote: 'Pale center-dimpled red blood cells (~7.5 µm) alongside larger purple multi-lobed immune white blood cells.',
    advancedNote: 'Anucleate biconcave erythrocytes (optimized surface-to-volume ratio for O₂ diffusion, ~7.5–8 µm internal clinical size ruler) alongside segmented multi-lobed neutrophil granulocytes.',
    labels: [
      { name: 'Biconcave Erythrocyte', role: '7.5 µm flexible anucleate hemoglobin carrier with central pallor.' },
      { name: 'Neutrophil (PMN)', role: 'Phagocytic leukocyte distinguished by 3–5 connected chromatin nuclear lobes.' },
    ],
    observations: [
      'Uniform 7–8 µm pink discs lacking nuclei, showing lighter thin biconcave centers.',
      'Larger ~12–14 µm leukocytes displaying deeply stained purple segmented nuclei.',
    ],
  },
  {
    id: 'onion-mitosis',
    name: 'Onion Root Tip Meristem (Mitosis)',
    category: 'Mitosis',
    actualSizeUm: 35,
    baseFov40xMm: 4.5,
    cellShape: 'mitotic-root',
    staining: 'Acetocarmine / Feulgen DNA chromatin stain',
    beginnerNote: 'Rapidly dividing root tip cells showing condensed chromosomes pulled to opposite poles during cell division.',
    advancedNote: 'Apical meristematic cells arrested across Interphase, Prophase, Metaphase plate alignment, Anaphase sister-chromatid separation, and Telophase cell-plate cytokinesis.',
    labels: [
      { name: 'Metaphase Plate Chromosomes', role: 'Condensed sister chromatids aligned equatorially by kinetochore microtubules.' },
      { name: 'Anaphase Chromatids', role: 'Separating daughter chromosomes pulled synchronously toward opposing poles.' },
    ],
    observations: [
      'Meristematic square cells with high nucleus-to-cytoplasm ratio near root cap.',
      'Clearly stained X-shaped / V-shaped chromatid sets along mitotic spindle axis.',
    ],
  },
  {
    id: 'elodea-leaf',
    name: 'Elodea densa Mesophyll (Cytoplasmic Streaming)',
    category: 'Plant Cell',
    actualSizeUm: 95,
    baseFov40xMm: 4.5,
    cellShape: 'elodea',
    staining: 'Unstained fresh aqueous mount (Cyclosis)',
    beginnerNote: 'Two-cell-thick aquatic leaf packed with bright oval green chloroplasts circulating slowly along the cell wall.',
    advancedNote: 'Myosin-XI / actin-filament driven cytoplasmic streaming (cyclosis) optimizing chloroplast exposure to light and intracellular metabolite distribution.',
    labels: [
      { name: 'Motile Chloroplasts', role: 'Discoid photosynthetic organelles carried around central vacuole by actin tracks.' },
      { name: 'Cell Wall Boundary', role: 'Crisp double-layered cellulose wall demarcating brick-like leaf cells.' },
    ],
    observations: [
      'Abundant lens-shaped chloroplasts circling smoothly around clear central vacuole.',
      'Two cell layers focus cleanly at slightly different fine-adjustment plane heights.',
    ],
  },
];

export function computeCalibratedMeasurement(fovUm: number, reticleFraction: number) {
  const clamped = Math.max(0.01, Math.min(1, reticleFraction));
  const measuredUm = fovUm * clamped;
  const ocularTickUm = fovUm / 10; // 10 major reticle divisions across FOV diameter
  return {
    measuredUm: Number(measuredUm.toFixed(1)),
    ocularTickUm: Number(ocularTickUm.toFixed(1)),
  };
}

export function computeMicroscopeReadout(
  eyepieceMag: number,
  objectiveMag: 4 | 10 | 40 | 100,
  specimen: MicroscopeSpecimen,
) {
  const totalMag = eyepieceMag * objectiveMag;
  // Reference: 40x total magnification corresponds to baseFov40xMm
  const fovMm = specimen.baseFov40xMm * (40 / totalMag);
  const fovUm = fovMm * 1000;
  const apparentRatio = specimen.actualSizeUm / fovUm;
  return {
    totalMag,
    fovMm,
    fovUm,
    apparentRatio,
  };
}

/**
 * Simulates strong acid (HCl) titrated with strong base (NaOH) at 25 °C (Kw = 1e-14).
 * Uses exact charge-balance quadratic solution near equivalence point so pH curve is smooth and accurate!
 */
export function computeAcidBaseTitration(params: {
  acidConcentrationM: number; // e.g., 0.10 M HCl
  acidVolumeMl: number; // e.g., 25.0 mL
  baseConcentrationM: number; // e.g., 0.10 M NaOH
  baseAddedMl: number; // 0..50 mL
}) {
  const { acidConcentrationM, acidVolumeMl, baseConcentrationM, baseAddedMl } = params;
  const totalVolMl = acidVolumeMl + baseAddedMl;
  const molesAcid = acidConcentrationM * (acidVolumeMl / 1000);
  const molesBase = baseConcentrationM * (baseAddedMl / 1000);
  const netMoles = molesAcid - molesBase;
  const cbMinusCa = -netMoles / (totalVolMl / 1000); // [Na+] - [Cl-]

  // Charge balance: [H+] + [Na+] = [OH-] + [Cl-] => [H+] - Kw/[H+] = Ca - Cb
  // Let delta = (molesAcid - molesBase) / totalVolL = [H+] - Kw/[H+]
  const delta = netMoles / (totalVolMl / 1000);
  const kw = 1e-14;
  // [H+]^2 - delta*[H+] - Kw = 0  => [H+] = (delta + sqrt(delta^2 + 4*Kw)) / 2
  const hPlus = (delta + Math.sqrt(delta * delta + 4 * kw)) / 2;
  const pH = -Math.log10(Math.max(hPlus, 1e-15));
  const equivalenceVolumeMl = (acidConcentrationM * acidVolumeMl) / baseConcentrationM;

  // Phenolphthalein indicator transition: colorless < 8.2, faint pink 8.2..10.0, magenta >= 10.0
  let indicatorColor = 'Colorless (Acidic)';
  if (pH >= 10.0) indicatorColor = 'Deep Magenta (Basic)';
  else if (pH >= 8.2) indicatorColor = 'Pale Pink (Endpoint Reached)';

  return {
    pH: Number(pH.toFixed(2)),
    totalVolumeMl: Number(totalVolMl.toFixed(2)),
    equivalenceVolumeMl: Number(equivalenceVolumeMl.toFixed(2)),
    cbMinusCa,
    indicatorColor,
    isAtEquivalence: Math.abs(baseAddedMl - equivalenceVolumeMl) <= 0.15,
  };
}

export type TitrationIndicatorId = 'phenolphthalein' | 'methyl-orange' | 'bromothymol-blue' | 'universal';
export type TitrationAcidType = 'strong-hcl' | 'weak-acetic';

export interface TitrationIndicatorSpec {
  id: TitrationIndicatorId;
  name: string;
  pRange: string;
  acidicHex: string;
  endpointHex: string;
  basicHex: string;
  getState: (pH: number) => { label: string; hex: string };
}

export const INDICATOR_SPECS: TitrationIndicatorSpec[] = [
  {
    id: 'phenolphthalein',
    name: 'Phenolphthalein (pH 8.2 – 10.0)',
    pRange: '8.2 – 10.0',
    acidicHex: '#D8E3E6',
    endpointHex: '#F3B8C8',
    basicHex: '#D9468F',
    getState: (pH) => {
      if (pH >= 10.0) return { label: 'Deep Magenta (Basic)', hex: '#D9468F' };
      if (pH >= 8.2) return { label: 'Pale Pink (Endpoint)', hex: '#F3B8C8' };
      return { label: 'Colorless (Acidic)', hex: '#D8E3E6' };
    },
  },
  {
    id: 'methyl-orange',
    name: 'Methyl Orange (pH 3.1 – 4.4)',
    pRange: '3.1 – 4.4',
    acidicHex: '#D9534F',
    endpointHex: '#E09145',
    basicHex: '#E8C547',
    getState: (pH) => {
      if (pH >= 4.4) return { label: 'Golden Yellow (Basic)', hex: '#E8C547' };
      if (pH >= 3.1) return { label: 'Orange (Transition)', hex: '#E09145' };
      return { label: 'Crimson Red (Acidic)', hex: '#D9534F' };
    },
  },
  {
    id: 'bromothymol-blue',
    name: 'Bromothymol Blue (pH 6.0 – 7.6)',
    pRange: '6.0 – 7.6',
    acidicHex: '#E6B84D',
    endpointHex: '#63A375',
    basicHex: '#4E82A8',
    getState: (pH) => {
      if (pH >= 7.6) return { label: 'Cerulean Blue (Basic)', hex: '#4E82A8' };
      if (pH >= 6.0) return { label: 'Emerald Green (Neutral pH~7)', hex: '#63A375' };
      return { label: 'Yellow (Acidic)', hex: '#E6B84D' };
    },
  },
  {
    id: 'universal',
    name: 'Universal Indicator (Full Spectrum)',
    pRange: '1.0 – 14.0',
    acidicHex: '#D9534F',
    endpointHex: '#78977D',
    basicHex: '#82799B',
    getState: (pH) => {
      if (pH >= 11) return { label: 'Violet (Strong Base)', hex: '#82799B' };
      if (pH >= 8.5) return { label: 'Teal Blue (Alkaline)', hex: '#5D8AA8' };
      if (pH >= 6.5) return { label: 'Sage Green (Neutral)', hex: '#78977D' };
      if (pH >= 4.0) return { label: 'Amber Yellow (Weak Acid)', hex: '#D99B4E' };
      return { label: 'Red (Strong Acid)', hex: '#C94C4C' };
    },
  },
];

/**
 * Computes both Strong Acid (HCl) and Weak Acid (CH3COOH, Ka = 1.8e-5) titrations with NaOH via exact cubic/quadratic equilibria.
 */
export function computeExtendedTitration(params: {
  acidType: TitrationAcidType;
  acidConcentrationM: number;
  acidVolumeMl: number;
  baseConcentrationM: number;
  baseAddedMl: number;
  indicatorId: TitrationIndicatorId;
}) {
  const { acidType, acidConcentrationM, acidVolumeMl, baseConcentrationM, baseAddedMl, indicatorId } = params;
  const indicator = INDICATOR_SPECS.find((i) => i.id === indicatorId) ?? INDICATOR_SPECS[0];
  const equivalenceVolumeMl = (acidConcentrationM * acidVolumeMl) / baseConcentrationM;
  const totalVolL = Math.max(0.001, (acidVolumeMl + baseAddedMl) / 1000);

  let pH = 7;
  if (acidType === 'strong-hcl') {
    const res = computeAcidBaseTitration({ acidConcentrationM, acidVolumeMl, baseConcentrationM, baseAddedMl });
    pH = res.pH;
  } else {
    // Weak Acid CH3COOH (Ka = 1.8e-5) exact cubic charge balance:
    // f(pH) = [H+] + Cb - Kw/[H+] - Ca * Ka / ([H+] + Ka) = 0 (strictly monotonic in pH 0..14!)
    const Ca = (acidConcentrationM * (acidVolumeMl / 1000)) / totalVolL;
    const Cb = (baseConcentrationM * (baseAddedMl / 1000)) / totalVolL;
    const Ka = 1.8e-5;
    const Kw = 1e-14;
    let low = 0;
    let high = 14;
    for (let iter = 0; iter < 55; iter++) {
      const mid = (low + high) / 2;
      const h = Math.pow(10, -mid);
      const balance = h + Cb - Kw / h - (Ca * Ka) / (h + Ka);
      if (balance > 0) low = mid;
      else high = mid;
    }
    pH = (low + high) / 2;
  }

  const indState = indicator.getState(pH);
  return {
    pH: Number(pH.toFixed(2)),
    totalVolumeMl: Number((acidVolumeMl + baseAddedMl).toFixed(2)),
    equivalenceVolumeMl: Number(equivalenceVolumeMl.toFixed(2)),
    indicatorLabel: indState.label,
    indicatorHex: indState.hex,
    isAtEquivalence: Math.abs(baseAddedMl - equivalenceVolumeMl) <= 0.2,
  };
}

/**
 * Simulates DC circuit bench measurements (Ideal wires + optional series/parallel two-resistor load).
 */
export function computeCircuitBench(params: {
  voltageV: number;
  r1Ohm: number;
  r2Ohm: number;
  topology: 'single' | 'series' | 'parallel';
  switchClosed: boolean;
}) {
  const { voltageV, r1Ohm, r2Ohm, topology, switchClosed } = params;
  const rEq =
    topology === 'single'
      ? r1Ohm
      : topology === 'series'
        ? r1Ohm + r2Ohm
        : (r1Ohm * r2Ohm) / (r1Ohm + r2Ohm);

  if (!switchClosed) {
    return {
      rEqOhm: Number(rEq.toFixed(3)),
      currentA: 0,
      voltmeterV: 0,
      powerW: 0,
      statusNote: 'Switch open: open circuit (I = 0 A across load).',
    };
  }

  const currentA = voltageV / rEq;
  const powerW = voltageV * currentA;
  return {
    rEqOhm: Number(rEq.toFixed(3)),
    currentA: Number(currentA.toFixed(4)),
    voltmeterV: Number(voltageV.toFixed(2)),
    powerW: Number(powerW.toFixed(3)),
    statusNote: `Closed ${topology} circuit carrying ${currentA.toFixed(3)} A.`,
  };
}
