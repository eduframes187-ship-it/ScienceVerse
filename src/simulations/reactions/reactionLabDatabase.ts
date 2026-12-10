export type SafetyClassification =
  | 'Low Risk'
  | 'Corrosive'
  | 'Irritant / Oxidizer'
  | 'Toxic / Heavy Metal'
  | 'Water-Reactive Hazard (Virtual Only)';

export type ReactionVisualEffect =
  | 'gas-evolution'
  | 'precipitation'
  | 'color-change'
  | 'neutralisation-exothermic'
  | 'endothermic-cooling'
  | 'metal-displacement'
  | 'catalytic-decomposition'
  | 'sodium-water-burst';

export interface ChemicalSubstance {
  id: string;
  name: string;
  formula: string;
  state: 'aq' | 's' | 'l';
  molarMassGmol: number;
  appearanceColor: string;
  initialPH: number;
  safetyClass: SafetyClassification;
  propertiesSummary: string;
  compatibleWith: string[];
}

export interface ValidatedMixtureReaction {
  id: string;
  title: string;
  reactantIds: [string, string];
  balancedEquation: string;
  reactionType: string;
  visualEffect: ReactionVisualEffect;
  initialHex: string;
  finalHex: string;
  precipitateHex?: string;
  gasFormula?: string;
  startTempC: number;
  endTempC: number;
  finalPH: number;
  energyNote: string;
  observableSummary: string[];
  scientificExplanation: string;
  safetyNotes: string[];
  references: string[];
  isHazardousDemo?: boolean;
  hazardDisclaimer?: string;
}

export const CHEMICAL_SUBSTANCES: ChemicalSubstance[] = [
  {
    id: 'h2o',
    name: 'Distilled Water',
    formula: 'H₂O',
    state: 'l',
    molarMassGmol: 18.015,
    appearanceColor: '#B8D4DE',
    initialPH: 7.0,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Neutral polar protic solvent; density 1.00 g/mL at 25 °C.',
    compatibleWith: ['na', 'nh4cl'],
  },
  {
    id: 'na',
    name: 'Metallic Sodium (Virtual Only)',
    formula: 'Na',
    state: 's',
    molarMassGmol: 22.99,
    appearanceColor: '#C9CDD1',
    initialPH: 7.0,
    safetyClass: 'Water-Reactive Hazard (Virtual Only)',
    propertiesSummary: 'Soft alkali metal (Group 1) with single 3s¹ valence electron; reacts violently with protic solvents.',
    compatibleWith: ['h2o'],
  },
  {
    id: 'hcl',
    name: 'Hydrochloric Acid (Dilute)',
    formula: 'HCl',
    state: 'aq',
    molarMassGmol: 36.46,
    appearanceColor: '#D6E4EA',
    initialPH: 1.0,
    safetyClass: 'Corrosive',
    propertiesSummary: 'Strong monoprotic acid completely dissociated into H₃O⁺ and Cl⁻ ions.',
    compatibleWith: ['naoh', 'zn', 'caco3', 'mg'],
  },
  {
    id: 'naoh',
    name: 'Sodium Hydroxide (Dilute)',
    formula: 'NaOH',
    state: 'aq',
    molarMassGmol: 40.0,
    appearanceColor: '#D2E0E6',
    initialPH: 13.0,
    safetyClass: 'Corrosive',
    propertiesSummary: 'Strong Arrhenius alkali providing OH⁻ anions for neutralisation & hydroxide precipitation.',
    compatibleWith: ['hcl', 'cuso4'],
  },
  {
    id: 'cuso4',
    name: 'Copper(II) Sulfate Solution',
    formula: 'CuSO₄',
    state: 'aq',
    molarMassGmol: 159.61,
    appearanceColor: '#3C88B5',
    initialPH: 4.8,
    safetyClass: 'Irritant / Oxidizer',
    propertiesSummary: 'Hexaaquacopper(II) complex gives characteristic sky-blue d⁹ color.',
    compatibleWith: ['fe', 'zn', 'naoh'],
  },
  {
    id: 'fe',
    name: 'Iron Filings / Clean Strip',
    formula: 'Fe',
    state: 's',
    molarMassGmol: 55.845,
    appearanceColor: '#69727A',
    initialPH: 7.0,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Transition metal stronger in reactivity series than Copper (E° Fe²⁺/Fe = -0.44 V vs Cu²⁺/Cu = +0.34 V).',
    compatibleWith: ['cuso4'],
  },
  {
    id: 'zn',
    name: 'Granular Zinc',
    formula: 'Zn',
    state: 's',
    molarMassGmol: 65.38,
    appearanceColor: '#98A2AB',
    initialPH: 7.0,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Amphoteric transition metal (E° Zn²⁺/Zn = -0.76 V) readily displacing H⁺ from acids and Cu²⁺ from salts.',
    compatibleWith: ['hcl', 'cuso4'],
  },
  {
    id: 'mg',
    name: 'Magnesium Ribbon',
    formula: 'Mg',
    state: 's',
    molarMassGmol: 24.305,
    appearanceColor: '#D9DDE0',
    initialPH: 7.0,
    safetyClass: 'Irritant / Oxidizer',
    propertiesSummary: 'Reactive alkaline earth metal (E° = -2.37 V) oxidizing briskly in dilute acids.',
    compatibleWith: ['hcl'],
  },
  {
    id: 'caco3',
    name: 'Calcium Carbonate (Marble Chips)',
    formula: 'CaCO₃',
    state: 's',
    molarMassGmol: 100.09,
    appearanceColor: '#ECE8DE',
    initialPH: 8.2,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Insoluble ionic carbonate reacting briskly with strong acid to liberate CO₂(g).',
    compatibleWith: ['hcl'],
  },
  {
    id: 'pbno32',
    name: 'Lead(II) Nitrate Solution',
    formula: 'Pb(NO₃)₂',
    state: 'aq',
    molarMassGmol: 331.2,
    appearanceColor: '#DCE5EA',
    initialPH: 4.5,
    safetyClass: 'Toxic / Heavy Metal',
    propertiesSummary: 'Clear heavy-metal salt solution; virtual educational precipitation reagent only.',
    compatibleWith: ['ki'],
  },
  {
    id: 'ki',
    name: 'Potassium Iodide Solution',
    formula: 'KI',
    state: 'aq',
    molarMassGmol: 166.0,
    appearanceColor: '#DCE5EA',
    initialPH: 7.0,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Colorless ionic halide salt supplying I⁻ anions and catalyzing peroxide breakdown.',
    compatibleWith: ['pbno32', 'h2o2'],
  },
  {
    id: 'agno3',
    name: 'Silver Nitrate Solution',
    formula: 'AgNO₃',
    state: 'aq',
    molarMassGmol: 169.87,
    appearanceColor: '#D6E2E8',
    initialPH: 5.5,
    safetyClass: 'Corrosive',
    propertiesSummary: 'Light-sensitive analytical halide reagent; forms ultra-insoluble AgCl(s).',
    compatibleWith: ['nacl'],
  },
  {
    id: 'nacl',
    name: 'Sodium Chloride Solution',
    formula: 'NaCl',
    state: 'aq',
    molarMassGmol: 58.44,
    appearanceColor: '#D6E2E8',
    initialPH: 7.0,
    safetyClass: 'Low Risk',
    propertiesSummary: 'Neutral aqueous halide source supplying free Cl⁻ anions.',
    compatibleWith: ['agno3'],
  },
  {
    id: 'nh4cl',
    name: 'Ammonium Chloride Salt',
    formula: 'NH₄Cl',
    state: 's',
    molarMassGmol: 53.49,
    appearanceColor: '#F2EFE7',
    initialPH: 5.1,
    safetyClass: 'Irritant / Oxidizer',
    propertiesSummary: 'White crystalline salt dissolving endothermically (+14.8 kJ/mol) in water.',
    compatibleWith: ['h2o'],
  },
  {
    id: 'h2o2',
    name: 'Hydrogen Peroxide (Dilute)',
    formula: 'H₂O₂',
    state: 'aq',
    molarMassGmol: 34.01,
    appearanceColor: '#CEE2EA',
    initialPH: 5.8,
    safetyClass: 'Irritant / Oxidizer',
    propertiesSummary: 'Thermodynamically unstable peroxide decomposing into H₂O + O₂ when catalyzed.',
    compatibleWith: ['ki'],
  },
];

export const VALIDATED_MIXTURES: ValidatedMixtureReaction[] = [
  {
    id: 'mix-na-h2o',
    title: 'Sodium Metal + Distilled Water (Hazardous Group 1 Demonstration)',
    reactantIds: ['na', 'h2o'],
    balancedEquation: '2 Na(s) + 2 H₂O(l) → 2 NaOH(aq) + H₂(g)↑',
    reactionType: 'Exothermic Alkali Redox Displacement',
    visualEffect: 'sodium-water-burst',
    initialHex: '#B8D4DE',
    finalHex: '#D8B3C5',
    gasFormula: 'H₂(g)',
    startTempC: 22.0,
    endTempC: 88.0,
    finalPH: 13.4,
    energyNote: 'Strongly Exothermic (ΔH° ≈ -184 kJ/mol Na — heats local H₂ gas above auto-ignition flash point!)',
    observableSummary: [
      'Low-density sodium floats on meniscus, melts into a molten sphere (mp 97.8 °C), and darts rapidly.',
      'Violent effervescence of flammable Hydrogen gas (H₂) alongside strongly alkaline NaOH(aq) formation (pH > 13).',
      'Stylised thermal expansion plume & spark indicates risk of H₂/O₂ ignition.',
    ],
    scientificExplanation:
      'Sodium’s single 3s¹ valence electron has low first ionization energy (496 kJ/mol). Rapid single-electron transfer reduces H₂O protons into H₂(g) + OH⁻, liberating heat faster than surrounding water can dissipate it — creating both corrosive NaOH spray and H₂ ignition danger.',
    safetyNotes: [
      'VIRTUAL SIMULATION ONLY: Never attempt to drop alkali metals into water outside certified industrial fume containment.',
      'No handling instructions or quantities are provided here intentionally for student safety.',
    ],
    references: ['Greenwood & Earnshaw — Chemistry of the Elements (Alkali Metals)', 'NIST Chemistry WebBook Enthalpy Data'],
    isHazardousDemo: true,
    hazardDisclaimer:
      'HAZARD WARNING — VIRTUAL DEMONSTRATION ONLY: Alkali metals react violently with water, releasing flammable H₂ gas, intense heat, and corrosive NaOH mist. This simulation illustrates reaction thermodynamics conceptually and must NEVER be reproduced physically.',
  },
  {
    id: 'mix-hcl-naoh',
    title: 'Strong Acid + Strong Base Neutralisation',
    reactantIds: ['hcl', 'naoh'],
    balancedEquation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    reactionType: 'Neutralisation (Exothermic)',
    visualEffect: 'neutralisation-exothermic',
    initialHex: '#D4E4EB',
    finalHex: '#CFE2DF',
    startTempC: 22.0,
    endTempC: 30.8,
    finalPH: 7.0,
    energyNote: 'Exothermic (ΔH°_neut ≈ -57.3 kJ/mol H₂O formed)',
    observableSummary: [
      'Clear aqueous solutions mix with measurable solution temperature rise (+8.8 °C in insulated virtual calorimeter).',
      'Digital pH probe settles from extreme acid/base right near pH 7.00 neutral salt water.',
    ],
    scientificExplanation:
      'Net ionic reaction H⁺(aq) + OH⁻(aq) → H₂O(l) converts strong acid and strong base into neutral water and spectator Na⁺ / Cl⁻ ions.',
    safetyNotes: ['Wear splash goggles when handling corrosive acids and alkalis.'],
    references: ['Atkins & Jones — Chemical Principles (Acid-Base Enthalpies)'],
  },
  {
    id: 'mix-pb-ki',
    title: 'Golden Rain Precipitation (Lead(II) Iodide)',
    reactantIds: ['pbno32', 'ki'],
    balancedEquation: 'Pb(NO₃)₂(aq) + 2 KI(aq) → PbI₂(s)↓ + 2 KNO₃(aq)',
    reactionType: 'Double Displacement Precipitation',
    visualEffect: 'precipitation',
    initialHex: '#DCE5EA',
    finalHex: '#DFCF8B',
    precipitateHex: '#E3B93B',
    startTempC: 22.0,
    endTempC: 22.4,
    finalPH: 5.4,
    energyNote: 'Slightly exothermic crystallization (Ksp PbI₂ = 9.8×10⁻⁹ at 25 °C)',
    observableSummary: [
      'Two completely colorless solutions instantly nucleate dense bright golden-yellow PbI₂(s) microcrystals.',
      'Insoluble platelets slowly settle cleanly toward the bottom of the test tube.',
    ],
    scientificExplanation:
      'Ionic product [Pb²⁺][I⁻]² exceeds Ksp immediately upon mixing, driving hexagonal crystalline PbI₂ precipitation while soluble K⁺ and NO₃⁻ remain dissolved.',
    safetyNotes: ['Heavy metal Lead(II) salts require toxic waste recovery in real labs — safe virtually here.'],
    references: ['NCERT / CBSE Class 10 Ch. 1 Verified Double Displacement Lab'],
  },
  {
    id: 'mix-ag-nacl',
    title: 'Silver Chloride Halide Precipitation',
    reactantIds: ['agno3', 'nacl'],
    balancedEquation: 'AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)',
    reactionType: 'Double Displacement Precipitation',
    visualEffect: 'precipitation',
    initialHex: '#D6E2E8',
    finalHex: '#E5E7E9',
    precipitateHex: '#F7F8FA',
    startTempC: 22.0,
    endTempC: 22.5,
    finalPH: 6.2,
    energyNote: 'Driven by ultra-low solubility (Ksp AgCl = 1.77×10⁻¹⁰)',
    observableSummary: [
      'Instantaneous curdy white cloud of insoluble Silver Chloride AgCl(s) precipitates throughout solution.',
    ],
    scientificExplanation:
      'Classical analytical halide confirmation test: Ag⁺(aq) + Cl⁻(aq) → AgCl(s). Precipitate darkens slowly under UV photolysis in real sunlight.',
    safetyNotes: ['AgNO₃ stains skin brown/black upon light reduction.'],
    references: ['Vogel’s Qualitative Inorganic Analysis'],
  },
  {
    id: 'mix-cu-fe',
    title: 'Iron + Copper(II) Sulfate Metal Displacement',
    reactantIds: ['fe', 'cuso4'],
    balancedEquation: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
    reactionType: 'Single Displacement Redox',
    visualEffect: 'metal-displacement',
    initialHex: '#3C88B5',
    finalHex: '#7FA388',
    precipitateHex: '#B56947',
    startTempC: 22.0,
    endTempC: 27.5,
    finalPH: 5.1,
    energyNote: 'Exothermic Redox (ΔE° = +0.78 V spontaneous)',
    observableSummary: [
      'Deep sky-blue Cu²⁺ solution progressively fades toward pale sage-green Iron(II) sulfate (FeSO₄).',
      'Reddish-brown metallic Copper (Cu) coats iron granules/strip.',
    ],
    scientificExplanation:
      'Higher in the reactivity series than Cu, solid Iron donates 2e⁻ to aqueous Cu²⁺: Fe → Fe²⁺ + 2e⁻ and Cu²⁺ + 2e⁻ → Cu(s).',
    safetyNotes: ['Standard benign aqueous redox experiment.'],
    references: ['NCERT Class 10 Science Ch. 1 & 3 Reactivity Series'],
  },
  {
    id: 'mix-zn-hcl',
    title: 'Zinc + Hydrochloric Acid Hydrogen Evolution',
    reactantIds: ['zn', 'hcl'],
    balancedEquation: 'Zn(s) + 2 HCl(aq) → ZnCl₂(aq) + H₂(g)↑',
    reactionType: 'Single Displacement & Gas Evolution',
    visualEffect: 'gas-evolution',
    initialHex: '#D6E4EA',
    finalHex: '#DCE5E9',
    gasFormula: 'H₂(g)',
    startTempC: 22.0,
    endTempC: 35.5,
    finalPH: 2.1,
    energyNote: 'Exothermic (ΔH° ≈ -153 kJ/mol Zn)',
    observableSummary: [
      'Brisk streams of colorless Hydrogen (H₂) bubbles rise from Zinc surfaces.',
      'Test tube warms gently (+13.5 °C) as Zinc dissolves into clear ZnCl₂(aq).',
    ],
    scientificExplanation:
      'Metals above H₂ in the standard electrode potential table (E° Zn²⁺/Zn = -0.76 V < 0.00 V) reduce acidic H⁺ ions into diatomic H₂ gas.',
    safetyNotes: ['Keep ignition sources away from accumulating H₂(g).'],
    references: ['Housecroft & Sharpe — Inorganic Chemistry'],
  },
  {
    id: 'mix-mg-hcl',
    title: 'Magnesium + Hydrochloric Acid Brisk Displacement',
    reactantIds: ['mg', 'hcl'],
    balancedEquation: 'Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)↑',
    reactionType: 'Single Displacement & Gas Evolution',
    visualEffect: 'gas-evolution',
    initialHex: '#D6E4EA',
    finalHex: '#DCE6EA',
    gasFormula: 'H₂(g)',
    startTempC: 22.0,
    endTempC: 44.0,
    finalPH: 2.6,
    energyNote: 'Strongly Exothermic (ΔH° ≈ -467 kJ/mol Mg)',
    observableSummary: [
      'Vigorous stream of H₂ bubbles rapidly consumes Magnesium ribbon with prominent warming (+22 °C).',
    ],
    scientificExplanation:
      'Magnesium’s negative reduction potential (-2.37 V) drives much faster proton reduction than Zinc or Iron.',
    safetyNotes: ['Corrosive mist carried by escaping H₂ bubbles requires goggles in wet labs.'],
    references: ['Brown, LeMay & Bursten — Chemistry: The Central Science'],
  },
  {
    id: 'mix-caco3-hcl',
    title: 'Marble (CaCO₃) + Hydrochloric Acid Effervescence',
    reactantIds: ['caco3', 'hcl'],
    balancedEquation: 'CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)↑',
    reactionType: 'Acid-Carbonate Gas Evolution',
    visualEffect: 'gas-evolution',
    initialHex: '#D6E4EA',
    finalHex: '#E0E6E8',
    gasFormula: 'CO₂(g)',
    startTempC: 22.0,
    endTempC: 25.0,
    finalPH: 4.9,
    energyNote: 'Slightly Exothermic effervescent acidolysis',
    observableSummary: [
      'Dense effervescence of CO₂ bubbles strips Calcium Carbonate chips leaving clear aqueous CaCl₂.',
    ],
    scientificExplanation:
      'Protonation forms unstable Carbonic Acid H₂CO₃(aq), which decomposes instantaneously into liquid H₂O and escaping CO₂ gas.',
    safetyNotes: ['Non-flammable CO₂ gas extinguishes glowing splints & turns limewater milky.'],
    references: ['NCERT Class 10 Ch. 2 Acids, Bases and Salts'],
  },
  {
    id: 'mix-cu-naoh',
    title: 'Copper(II) Hydroxide Sky-Blue Gel Precipitation',
    reactantIds: ['cuso4', 'naoh'],
    balancedEquation: 'CuSO₄(aq) + 2 NaOH(aq) → Cu(OH)₂(s)↓ + Na₂SO₄(aq)',
    reactionType: 'Precipitation',
    visualEffect: 'precipitation',
    initialHex: '#3C88B5',
    finalHex: '#92BED1',
    precipitateHex: '#2F88C2',
    startTempC: 22.0,
    endTempC: 23.2,
    finalPH: 10.6,
    energyNote: 'Ksp Cu(OH)₂ = 2.2×10⁻²⁰ drives instantaneous flocculent precipitation',
    observableSummary: [
      'Royal sky-blue gelatinous Cu(OH)₂(s) precipitate thickens rapidly and settles gradually.',
    ],
    scientificExplanation:
      'OH⁻ anions displace aqua ligands on [Cu(H₂O)₆]²⁺ creating insoluble neutral Copper(II) hydroxide polymeric chains.',
    safetyNotes: ['Alkaline irritant; handle base with gloves in physical labs.'],
    references: ['Qualitative Cation Analysis Table'],
  },
  {
    id: 'mix-nh4cl-h2o',
    title: 'Endothermic Dissolution of Ammonium Chloride',
    reactantIds: ['nh4cl', 'h2o'],
    balancedEquation: 'NH₄Cl(s) + Heat → NH₄⁺(aq) + Cl⁻(aq)',
    reactionType: 'Endothermic Cooling (Cold-Pack Chemistry)',
    visualEffect: 'endothermic-cooling',
    initialHex: '#B8D4DE',
    finalHex: '#AED4E6',
    startTempC: 22.0,
    endTempC: 11.4,
    finalPH: 5.2,
    energyNote: 'Endothermic (ΔH_soln = +14.8 kJ/mol; Entropy-driven spontaneous cooling ΔS > 0!)',
    observableSummary: [
      'White crystals dissolve completely while vessel temperature drops sharply (-10.6 °C cooling).',
    ],
    scientificExplanation:
      'Lattice dissociation energy of NH₄Cl crystal exceeds hydration enthalpy of NH₄⁺/Cl⁻ ions, drawing thermal kinetic energy directly from surrounding water; driven by favorable +ΔS entropy gain.',
    safetyNotes: ['Non-hazardous cold-pack mechanism — vessel feels chilled.'],
    references: ['Atkins — Physical Chemistry (Thermodynamics of Solution)'],
  },
  {
    id: 'mix-h2o2-ki',
    title: 'Iodide-Catalyzed Decomposition of Hydrogen Peroxide',
    reactantIds: ['h2o2', 'ki'],
    balancedEquation: '2 H₂O₂(aq) —[I⁻ Catalyst]→ 2 H₂O(l) + O₂(g)↑',
    reactionType: 'Catalytic Decomposition & Oxygen Evolution',
    visualEffect: 'catalytic-decomposition',
    initialHex: '#CEE2EA',
    finalHex: '#D8CFB8',
    gasFormula: 'O₂(g)',
    startTempC: 22.0,
    endTempC: 48.0,
    finalPH: 6.4,
    energyNote: 'Exothermic Disproportionation (ΔH° = -98.2 kJ/mol H₂O₂; I⁻ lowers Ea cleanly via IO⁻ intermediate)',
    observableSummary: [
      'Rapid Oxygen (O₂) effervescence accompanied by pale amber-straw transient I₂/IO⁻ intermediate tint and noticeable warming.',
    ],
    scientificExplanation:
      'Step 1: H₂O₂ + I⁻ → H₂O + IO⁻ (slow). Step 2: H₂O₂ + IO⁻ → H₂O + O₂ + I⁻ (fast). Regenerated I⁻ acts as a true homogeneous catalyst!',
    safetyNotes: ['Generates warm O₂ gas & iodine tint; perform in trays physically.'],
    references: ['KEGG / Classical Chemical Kinetics (Iodide-Catalyzed H₂O₂)'],
  },
];

export function lookupValidatedMixture(subA: string, subB: string): ValidatedMixtureReaction | null {
  if (!subA || !subB) return null;
  if (subA === subB) return null;
  return (
    VALIDATED_MIXTURES.find(
      (rxn) =>
        (rxn.reactantIds[0] === subA && rxn.reactantIds[1] === subB) ||
        (rxn.reactantIds[0] === subB && rxn.reactantIds[1] === subA),
    ) ?? null
  );
}
