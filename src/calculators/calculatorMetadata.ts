import type { CalculatorSummary } from './types.ts';

/**
 * Lightweight metadata for all 42 calculators without computation engines,
 * periodic-table imports, or formula parsers. Used by Search, Subject Dashboards,
 * and AI knowledge retrieval. Strictly synchronized with ALL_CALCULATORS.
 */
export const ALL_CALCULATOR_SUMMARIES: CalculatorSummary[] = [
  {
    "id": "bio-bmi",
    "name": "Body Mass Index (BMI)",
    "subject": "biology",
    "category": "Human Physiology",
    "description": "Calculates body mass index from mass in kilograms and height in meters or centimeters.",
    "formulaTex": "\\mathrm{BMI} = \\frac{m}{h^2}",
    "assumptions": "Standard WHO adult screening index; does not directly distinguish muscle mass from adipose tissue.",
    "variableMeanings": [
      "Body mass",
      "Height"
    ],
    "fieldLabels": [
      "Body Mass (m)",
      "Height (h)",
      "Height Unit"
    ]
  },
  {
    "id": "bio-hardy-weinberg",
    "name": "Hardy-Weinberg Equilibrium",
    "subject": "biology",
    "category": "Genetics",
    "description": "Computes allele frequencies (p, q) and expected genotype frequencies (p², 2pq, q²) in a population.",
    "formulaTex": "p + q = 1, \\quad p^2 + 2pq + q^2 = 1",
    "assumptions": "Idealized diploid population: random mating, large size, no selection, mutation, or migration.",
    "variableMeanings": [
      "Frequency of dominant allele A",
      "Frequency of recessive allele a"
    ],
    "fieldLabels": [
      "Known Quantity",
      "Input Frequency"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "p",
        "options": [
          "p",
          "q2"
        ]
      }
    ]
  },
  {
    "id": "bio-genetic-prob",
    "name": "Mendelian Genetic Probability",
    "subject": "biology",
    "category": "Genetics",
    "description": "Calculates exact monohybrid Punnett square genotype and dominant/recessive phenotype probabilities.",
    "formulaTex": "P(\\text{offspring}) = \\sum P(\\text{gamete}_1) \\cdot P(\\text{gamete}_2)",
    "assumptions": "Single autosomal locus with complete dominance of A over a and Mendelian segregation.",
    "variableMeanings": [
      "Parental diploid genotypes (AA, Aa, aa)"
    ],
    "fieldLabels": [
      "Parent 1 Genotype",
      "Parent 2 Genotype"
    ]
  },
  {
    "id": "bio-magnification",
    "name": "Microscope Magnification",
    "subject": "biology",
    "category": "Cell Biology",
    "description": "Calculates optical magnification from image size and actual specimen size with automatic unit scaling.",
    "formulaTex": "M = \\frac{\\text{Image Size}}{\\text{Actual Size}}",
    "assumptions": "Geometric optical magnification assuming undistorted flat specimen measurement.",
    "variableMeanings": [
      "Measured image size",
      "Actual specimen size"
    ],
    "fieldLabels": [
      "Image Size",
      "Image Unit",
      "Actual Specimen Size",
      "Actual Unit"
    ]
  },
  {
    "id": "bio-fov",
    "name": "Microscope Field of View (FOV)",
    "subject": "biology",
    "category": "Cell Biology",
    "description": "Estimates the new field of view diameter when changing total optical magnification.",
    "formulaTex": "\\mathrm{FOV}_2 = \\mathrm{FOV}_1 \\times \\frac{M_1}{M_2}",
    "assumptions": "Assumes identical eyepiece field number across objective lenses.",
    "variableMeanings": [
      "Known field diameter at magnification M₁",
      "Initial and new total magnifications"
    ],
    "fieldLabels": [
      "Known Field of View (FOV₁)",
      "Initial Magnification (M₁)",
      "New Magnification (M₂)"
    ]
  },
  {
    "id": "bio-cell-division",
    "name": "Cell Division & Population Doubling",
    "subject": "biology",
    "category": "Cell Biology",
    "description": "Models exponential cell proliferation across mitotic or binary fission generation intervals.",
    "formulaTex": "N(t) = N_0 \\cdot 2^{t / g}",
    "assumptions": "Ideal exponential growth phase with no nutrient limitation or cell death.",
    "variableMeanings": [
      "Initial number of cells",
      "Elapsed time",
      "Doubling (generation) time"
    ],
    "fieldLabels": [
      "Initial Cell Count (N₀)",
      "Elapsed Time (t)",
      "Generation Time (g)"
    ]
  },
  {
    "id": "chem-mole",
    "name": "Mole & Particle Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Converts sample mass and molar mass into moles and number of elementary entities using Avogadro’s constant.",
    "formulaTex": "n = \\frac{m}{M}, \\quad N = n \\cdot N_A",
    "assumptions": "Chemically pure single-component sample using IUPAC 2019 exact Avogadro constant.",
    "variableMeanings": [
      "Sample mass",
      "Molar mass",
      "Avogadro constant (6.022 × 10²³)"
    ],
    "fieldLabels": [
      "Sample Mass (m)",
      "Mass Unit",
      "Molar Mass (M)"
    ]
  },
  {
    "id": "chem-molarity",
    "name": "Molarity Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Calculates molar concentration (mol/L) from moles of solute and solution volume.",
    "formulaTex": "c = \\frac{n}{V}",
    "assumptions": "Uniform homogeneous solution using total final solution volume at standard laboratory temperature.",
    "variableMeanings": [
      "Moles of solute",
      "Total solution volume"
    ],
    "fieldLabels": [
      "Moles of Solute (n)",
      "Solution Volume (V)",
      "Volume Unit"
    ]
  },
  {
    "id": "chem-molality",
    "name": "Molality Calculator",
    "subject": "chemistry",
    "category": "Physical Chemistry",
    "description": "Calculates molal concentration (moles of solute per kilogram of pure solvent), independent of temperature.",
    "formulaTex": "b = \\frac{n_{\\text{solute}}}{m_{\\text{solvent}}}",
    "assumptions": "Uses mass of pure solvent only (excluding solute mass); remains invariant across temperature changes.",
    "variableMeanings": [
      "Moles of solute",
      "Mass of solvent"
    ],
    "fieldLabels": [
      "Moles of Solute (n)",
      "Mass of Solvent",
      "Solvent Mass Unit"
    ]
  },
  {
    "id": "chem-molecular-mass",
    "name": "Molecular Mass Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Parses chemical formulas (including parentheses and dot/asterisk hydrates) using our verified 118-element IUPAC dataset.",
    "formulaTex": "M = \\sum_{i} \\nu_i A_i",
    "assumptions": "Computes formula weight from standard IUPAC terrestrial isotopic atomic masses.",
    "variableMeanings": [
      "Atom count of element i in formula",
      "Standard atomic weight of element i"
    ],
    "fieldLabels": [
      "Chemical Formula"
    ]
  },
  {
    "id": "chem-percent-comp",
    "name": "Percentage Composition Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Determines the mass percentage of every element in a chemical compound from its formula.",
    "formulaTex": "\\%\\,\\text{Element}_i = \\frac{\\nu_i A_i}{M_{\\text{total}}} \\times 100\\%",
    "assumptions": "Assumes pure stoichiometric formula without moisture or isotopic enrichment.",
    "variableMeanings": [
      "Total molar mass of compound"
    ],
    "fieldLabels": [
      "Chemical Formula"
    ]
  },
  {
    "id": "chem-dilution",
    "name": "Dilution Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Solves stock volume required (V₁) or resulting concentration (C₂) using solute mole conservation.",
    "formulaTex": "C_1 V_1 = C_2 V_2",
    "assumptions": "Assumes solute mole conservation and additive solution volumes during dilute laboratory dilution.",
    "variableMeanings": [
      "Initial and final molar concentrations",
      "Initial and final volumes (same volume unit)"
    ],
    "fieldLabels": [
      "Solve For",
      "Stock Concentration (C₁)",
      "Volume Unit",
      "Final Total Volume (V₂)",
      "Target Concentration (C₂)"
    ],
    "routeFields": [
      {
        "name": "solveFor",
        "defaultValue": "V1",
        "options": [
          "V1",
          "C2"
        ]
      }
    ]
  },
  {
    "id": "chem-ph",
    "name": "pH & pOH Calculator",
    "subject": "chemistry",
    "category": "Acids and Bases",
    "description": "Computes equilibrium pH, pOH, [H⁺], and [OH⁻] at 25 °C from analytical strong monoprotic acid or strong monoprotic base concentration, including water auto-ionization for dilute solutions.",
    "formulaTex": "[\\mathrm{H}^+]_{\\text{eq}} = \\frac{C_a + \\sqrt{C_a^2 + 4K_w}}{2}, \\quad \\mathrm{pH} = -\\log_{10}[\\mathrm{H}^+]_{\\text{eq}}, \\quad \\mathrm{pH} + \\mathrm{pOH} = 14",
    "assumptions": "Treats input as analytical molar concentration of a completely dissociated strong monoprotic acid (H⁺) or base (OH⁻) in pure water at 25 °C (Kw = 1.0 × 10⁻¹⁴, activity coefficients ≈ 1). Weak-acid/weak-base Ka/Kb equilibria and high ionic strength activity effects are not modeled.",
    "variableMeanings": [
      "Analytical added strong monoprotic acid or base concentration",
      "Water auto-ionization constant at 25 °C (1.0 × 10⁻¹⁴)"
    ],
    "fieldLabels": [
      "Added Strong Species Concentration",
      "Analytical Molar Concentration",
      "Concentration Unit"
    ]
  },
  {
    "id": "chem-gas-laws",
    "name": "Ideal Gas Law Calculator",
    "subject": "chemistry",
    "category": "Physical Chemistry",
    "description": "Solves pressure (kPa), volume (L), moles (mol), or temperature (K) using PV = nRT.",
    "formulaTex": "PV = nRT \\quad (R = 8.3145\\,\\mathrm{J\\cdot mol^{-1}\\cdot K^{-1}})",
    "assumptions": "Ideal gas behavior (point particles, elastic collisions, negligible intermolecular forces).",
    "variableMeanings": [
      "Absolute pressure",
      "Gas volume",
      "Amount of gas",
      "Absolute temperature"
    ],
    "fieldLabels": [
      "Solve For",
      "Pressure (P)",
      "Pressure Unit",
      "Volume (V)",
      "Moles (n)",
      "Temperature (T)",
      "Temperature Unit"
    ],
    "routeFields": [
      {
        "name": "solveFor",
        "defaultValue": "V",
        "options": [
          "V",
          "P",
          "n",
          "T"
        ]
      }
    ]
  },
  {
    "id": "chem-stoichiometry",
    "name": "Stoichiometry Reaction Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Converts known reactant mass into theoretical product moles and mass using balanced coefficients.",
    "formulaTex": "n_B = n_A \\cdot \\frac{\\nu_B}{\\nu_A}, \\quad m_B = n_B \\cdot M_B",
    "assumptions": "Assumes 100% theoretical conversion with all other reactants present in excess.",
    "variableMeanings": [
      "Balanced stoichiometric coefficients",
      "Molar masses of reactant A and product B"
    ],
    "fieldLabels": [
      "Known Reactant Mass (m_A)",
      "Reactant Molar Mass (M_A)",
      "Reactant Coefficient (ν_A)",
      "Product Molar Mass (M_B)",
      "Product Coefficient (ν_B)"
    ]
  },
  {
    "id": "chem-empirical-formula",
    "name": "Empirical & Molecular Formula Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Finds simplest whole-number empirical formula from elemental mass or percentage inputs.",
    "formulaTex": "n_i = \\frac{m_i}{A_i}, \\quad \\text{Ratio}_i = \\frac{n_i}{\\min(n)}",
    "assumptions": "Rounds mole ratios within ±0.08 tolerance using small multipliers (1–6); verify noisy experimental data.",
    "variableMeanings": [
      "Mass or mass percentage of element i"
    ],
    "fieldLabels": [
      "Element Mass or % Pairs",
      "Experimental Molar Mass (for Molecular Formula)"
    ]
  },
  {
    "id": "chem-limiting-reagent",
    "name": "Limiting Reagent Calculator",
    "subject": "chemistry",
    "category": "Stoichiometry",
    "description": "Identifies the limiting reactant, excess reactant remaining, and theoretical product yield for aA + bB → cC.",
    "formulaTex": "\\text{Limiting} = \\arg\\min\\left(\\frac{n_A}{a},\\, \\frac{n_B}{b}\\right)",
    "assumptions": "Assumes complete irreversible forward reaction for aA + bB → cC with balanced coefficients.",
    "variableMeanings": [
      "Balanced stoichiometric coefficients"
    ],
    "fieldLabels": [
      "Reactant A Mass",
      "Reactant A Molar Mass",
      "Reactant A Coeff (a)",
      "Reactant B Mass",
      "Reactant B Molar Mass",
      "Reactant B Coeff (b)",
      "Product C Molar Mass",
      "Product C Coeff (c)"
    ]
  },
  {
    "id": "chem-buffer-ph",
    "name": "Buffer pH Calculator",
    "subject": "chemistry",
    "category": "Acids and Bases",
    "description": "Estimates dilute aqueous buffer pH, pKa from Ka, or required conjugate acid/base ratio using the Henderson–Hasselbalch approximation.",
    "formulaTex": "\\mathrm{pH} = \\mathrm{p}K_a + \\log_{10}\\!\\left(\\frac{[\\mathrm{A}^-]}{[\\mathrm{HA}]}\\right)",
    "assumptions": "Henderson–Hasselbalch is an equilibrium approximation assuming a weak acid HA and conjugate base A⁻ present together in the same sufficiently dilute aqueous solution at fixed temperature, with equilibrium established, activity coefficients neglected (concentrations used rather than thermodynamic activities), and water auto-ionization or secondary equilibria excluded.",
    "variableMeanings": [
      "−log₁₀(Kₐ) of weak acid HA at fixed T",
      "Acid dissociation constant (Mode B)",
      "Conjugate base molarity (same unit as [HA])",
      "Weak acid molarity in the same solution"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Weak Acid pKₐ",
      "Acid Dissociation Constant (Kₐ)",
      "Target Buffer pH",
      "Shared Concentration Unit",
      "Conjugate Base Concentration ([A⁻])",
      "Weak Acid Concentration ([HA])"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "pka",
        "options": [
          "pka",
          "ka",
          "base",
          "acid"
        ]
      }
    ]
  },
  {
    "id": "chem-equilibrium",
    "name": "Chemical Equilibrium Calculator",
    "subject": "chemistry",
    "category": "Physical Chemistry",
    "description": "Computes equilibrium constant Kc, reaction quotient Qc vs. Kc shift direction, 1:1 ICE-table equilibrium composition, and thermodynamic K from ΔG°.",
    "formulaTex": "K_c = \\frac{[\\mathrm{C}]_{\\mathrm{eq}}^c [\\mathrm{D}]_{\\mathrm{eq}}^d}{[\\mathrm{A}]_{\\mathrm{eq}}^a [\\mathrm{B}]_{\\mathrm{eq}}^b}",
    "assumptions": "Dynamic equilibrium occurs when forward and reverse reaction rates become equal (K reflects reaction extent at fixed T, never speed). Catalysts lower activation barriers for both directions equally without changing K, whereas changing T alters K. Pure solids and pure liquids have unit activity (1) and are excluded from Kc/Qc; molar Kc approximates thermodynamic activity K. Mode C is a simplified 1:1 A ⇌ B ICE model. Mode D uses standard ΔG° (fixing K), distinct from instantaneous ΔG = ΔG° + RT ln Q.",
    "variableMeanings": [
      "Balanced positive integer coefficients (aA + bB ⇌ cC + dD)",
      "Molar concentration referenced to c° = 1 mol/L (aqueous/gaseous)",
      "Equilibrium constant & instantaneous reaction quotient",
      "Initial concentrations and 1:1 ICE reaction extent (A ⇌ B)",
      "Standard Gibbs energy change, 8.3145 J·mol⁻¹·K⁻¹, temperature"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Reactant Coefficient (a)",
      "Reactant Coefficient (b)",
      "Product Coefficient (c)",
      "Product Coefficient (d)",
      "Equilibrium [A]eq",
      "Equilibrium [B]eq",
      "Equilibrium [C]eq",
      "Equilibrium [D]eq",
      "Reference Equilibrium Constant (Kc)",
      "Initial [A]₀ (1:1 A ⇌ B)",
      "Initial [B]₀ (1:1 A ⇌ B)",
      "Equilibrium Constant (Kc for A ⇌ B)",
      "Standard Gibbs Free Energy Change (ΔG°)",
      "ΔG° Unit",
      "Absolute Temperature (T)"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "kc",
        "options": [
          "kc",
          "qc",
          "ice",
          "gibbs"
        ]
      }
    ]
  },
  {
    "id": "chem-electrochemistry",
    "name": "Electrochemistry Calculator",
    "subject": "chemistry",
    "category": "Electrochemistry",
    "description": "Computes standard cell potential E°cell vs. SHE, standard Gibbs free energy ΔG° = −nFE°cell, logarithmic equilibrium constant ln K / log₁₀ K, and non-standard Nernst potential.",
    "formulaTex": "E^\\circ_{\\mathrm{cell}} = E^\\circ_{\\mathrm{cathode}} - E^\\circ_{\\mathrm{anode}}",
    "assumptions": "Standard potentials E° are reduction half-cell potentials measured at 1 M / 1 bar relative to the Standard Hydrogen Electrode (SHE, E° = 0 V). E°cell = E°cathode − E°anode requires reduction potentials at both electrodes (subtraction accounts for anode oxidation). Positive E°cell (ΔG° < 0) indicates thermodynamic spontaneity under standard conditions, not reaction rate (kinetics/activation barriers govern speed). Nernst E treats activities as dilute molar/pressure ratios (Q > 0) at specified T without assuming 298.15 K.",
    "variableMeanings": [
      "Standard reduction potentials vs. SHE (1 M, 1 bar)",
      "Standard and non-standard cell potentials",
      "Positive integer moles of electrons transferred per reaction",
      "Faraday constant (96485.33212)",
      "Standard Gibbs energy, temperature (K), reaction quotient"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Cathode Std. Reduction Potential (E°cathode)",
      "Anode Std. Reduction Potential (E°anode)",
      "Standard Cell Potential (E°cell)",
      "Electrons Transferred (n)",
      "Absolute Temperature (T)",
      "Reaction Quotient (Q)"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "cell",
        "options": [
          "cell",
          "gibbs",
          "eq",
          "nernst"
        ]
      }
    ]
  },
  {
    "id": "chem-kinetics",
    "name": "Chemical Kinetics Calculator",
    "subject": "chemistry",
    "category": "Physical Chemistry",
    "description": "Computes average reaction rates, empirical rate constants k with order-aware units, 0th/1st/2nd-order integrated decay, half-life, and Arrhenius temperature dependence.",
    "formulaTex": "\\text{Rate}_{\\mathrm{avg}} = -\\frac{\\Delta[\\mathrm{A}]}{\\Delta t}",
    "assumptions": "Reaction rate depends on composition and temperature, whereas rate constant k depends on temperature/catalyst (not concentration). Average rate −Δ[A]/Δt differs from instantaneous tangent rate d[A]/dt. Empirical orders m, n (not all reactions have integer orders) come from experiment, not balanced stoichiometry. Integrated rate laws and half-lives assume constant temperature and a single dominating rate law. Simple Arrhenius assumes constant Ea and A across the modeled temperature interval rather than complex multi-step curvature.",
    "variableMeanings": [
      "Average rate vs. rate constant k (units (mol/L)^(1−r)·s⁻¹)",
      "Experimental reaction orders (overall r = m + n)",
      "Initial & remaining concentration, half-life",
      "Activation energy, pre-exponential factor, 8.3145 J/(mol·K), temp"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Tracked Species Convention",
      "Initial Concentration",
      "Final Concentration",
      "Elapsed Time (Δt)",
      "Measured Reaction Rate",
      "Reactant Concentration [A]",
      "Reactant Concentration [B]",
      "Experimental Order in [A] (m)",
      "Experimental Order in [B] (n)",
      "Reaction Order",
      "Initial Concentration ([A]₀)",
      "Rate Constant (k)",
      "Elapsed Time (t)",
      "Arrhenius Calculation Form",
      "Activation Energy (Ea)",
      "Activation Energy Unit",
      "Pre-Exponential Factor (A)",
      "Absolute Temperature (T)",
      "Reference Rate Constant (k₁)",
      "Reference Temperature (T₁)",
      "Target Temperature (T₂)"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "rate",
        "options": [
          "rate",
          "ratelaw",
          "integrated",
          "halflife",
          "arrhenius"
        ]
      }
    ]
  },
  {
    "id": "phys-speed",
    "name": "Speed Calculator",
    "subject": "physics",
    "category": "Motion",
    "description": "Calculates average scalar speed from total distance traveled and elapsed time.",
    "formulaTex": "v = \\frac{d}{t}",
    "assumptions": "Scalar path speed averaged over the entire elapsed interval.",
    "variableMeanings": [
      "Total distance traveled",
      "Time interval"
    ],
    "fieldLabels": [
      "Distance (d)",
      "Distance Unit",
      "Time (t)",
      "Time Unit"
    ]
  },
  {
    "id": "phys-velocity",
    "name": "Average Velocity Calculator",
    "subject": "physics",
    "category": "Motion",
    "description": "Calculates 1D average vector velocity from signed displacement Δx and elapsed time Δt.",
    "formulaTex": "\\vec{v}_{\\text{avg}} = \\frac{\\Delta x}{\\Delta t}",
    "assumptions": "One-dimensional rectilinear motion along a fixed signed axis.",
    "variableMeanings": [
      "Signed displacement (x_final − x_initial)",
      "Elapsed time"
    ],
    "fieldLabels": [
      "Displacement (Δx)",
      "Elapsed Time (Δt)"
    ]
  },
  {
    "id": "phys-acceleration",
    "name": "Acceleration Calculator",
    "subject": "physics",
    "category": "Motion",
    "description": "Calculates uniform linear acceleration and displacement from initial velocity, final velocity, and time.",
    "formulaTex": "a = \\frac{v - u}{t}, \\quad s = \\frac{u + v}{2} t",
    "assumptions": "Assumes constant (uniform) acceleration along a straight line.",
    "variableMeanings": [
      "Initial velocity",
      "Final velocity",
      "Time interval"
    ],
    "fieldLabels": [
      "Initial Velocity (u)",
      "Final Velocity (v)",
      "Time Interval (t)"
    ]
  },
  {
    "id": "phys-force",
    "name": "Force Calculator (Newton’s 2nd Law)",
    "subject": "physics",
    "category": "Mechanics",
    "description": "Calculates net force required to accelerate a constant-mass object.",
    "formulaTex": "F_{\\text{net}} = m \\cdot a",
    "assumptions": "Applies to constant-mass classical bodies in an inertial reference frame.",
    "variableMeanings": [
      "Mass",
      "Acceleration"
    ],
    "fieldLabels": [
      "Mass (m)",
      "Mass Unit",
      "Acceleration (a)"
    ]
  },
  {
    "id": "phys-work",
    "name": "Mechanical Work Calculator",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Calculates mechanical work done by a constant force applied at angle θ relative to displacement.",
    "formulaTex": "W = F \\cdot d \\cdot \\cos\\theta",
    "assumptions": "Assumes constant force magnitude and direction along a straight displacement vector.",
    "variableMeanings": [
      "Constant force magnitude",
      "Displacement magnitude",
      "Angle between force and displacement"
    ],
    "fieldLabels": [
      "Force (F)",
      "Displacement (d)",
      "Angle (θ)"
    ]
  },
  {
    "id": "phys-energy",
    "name": "Total Mechanical Energy Calculator",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Computes combined kinetic and gravitational potential energy near Earth’s surface.",
    "formulaTex": "E_{\\text{mech}} = \\tfrac{1}{2}mv^2 + mgh",
    "assumptions": "Uses standard gravity g = 9.80665 m/s² near Earth’s surface.",
    "variableMeanings": [
      "Mass",
      "Speed",
      "Height above reference"
    ],
    "fieldLabels": [
      "Mass (m)",
      "Mass Unit",
      "Speed (v)",
      "Speed Unit",
      "Height (h)",
      "Height Unit"
    ]
  },
  {
    "id": "phys-power",
    "name": "Mechanical Power Calculator",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Calculates average power from mechanical work or energy transferred over a time interval.",
    "formulaTex": "P = \\frac{W}{t}",
    "assumptions": "Computes scalar time-averaged mechanical power across the interval Δt.",
    "variableMeanings": [
      "Work or energy transferred",
      "Elapsed time"
    ],
    "fieldLabels": [
      "Work / Energy (W)",
      "Time (t)"
    ]
  },
  {
    "id": "phys-momentum",
    "name": "Linear Momentum Calculator",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Calculates linear momentum p = mv for a moving mass.",
    "formulaTex": "\\vec{p} = m \\vec{v}",
    "assumptions": "Non-relativistic classical regime (|v| ≪ c).",
    "variableMeanings": [
      "Mass",
      "Velocity"
    ],
    "fieldLabels": [
      "Mass (m)",
      "Velocity (v)"
    ]
  },
  {
    "id": "phys-kinetic-energy",
    "name": "Kinetic Energy Calculator",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Calculates translational kinetic energy from mass and speed.",
    "formulaTex": "\\mathrm{KE} = \\frac{1}{2} m v^2",
    "assumptions": "Classical translational kinetic energy for v ≪ c.",
    "variableMeanings": [
      "Mass",
      "Speed"
    ],
    "fieldLabels": [
      "Mass (m)",
      "Mass Unit",
      "Speed (v)",
      "Speed Unit"
    ]
  },
  {
    "id": "phys-potential-energy",
    "name": "Gravitational Potential Energy",
    "subject": "physics",
    "category": "Force and Energy",
    "description": "Calculates gravitational potential energy near Earth’s surface relative to a chosen zero height.",
    "formulaTex": "\\mathrm{PE}_g = m g h",
    "assumptions": "Uniform gravitational field near a planetary surface; potential energy measured relative to h = 0.",
    "variableMeanings": [
      "Mass",
      "Gravitational field strength (9.80665)",
      "Vertical height"
    ],
    "fieldLabels": [
      "Mass (m)",
      "Mass Unit",
      "Height (h)",
      "Height Unit",
      "Gravity (g)"
    ]
  },
  {
    "id": "phys-ohms-law",
    "name": "Ohm’s Law Calculator",
    "subject": "physics",
    "category": "Electricity",
    "description": "Solves voltage (V), current (I), or resistance (R) in an ohmic DC component.",
    "formulaTex": "V = I \\cdot R",
    "assumptions": "Applies to linear ohmic conductors at constant temperature.",
    "variableMeanings": [
      "Potential difference (voltage)",
      "Electric current",
      "Electrical resistance"
    ],
    "fieldLabels": [
      "Solve For",
      "Voltage (V)",
      "Current (I)",
      "Resistance (R)"
    ],
    "routeFields": [
      {
        "name": "solveFor",
        "defaultValue": "I",
        "options": [
          "I",
          "V",
          "R"
        ]
      }
    ]
  },
  {
    "id": "phys-electrical-power",
    "name": "Electrical Power Calculator",
    "subject": "physics",
    "category": "Electricity",
    "description": "Calculates DC electrical power and energy dissipated per minute from voltage and current.",
    "formulaTex": "P = V \\cdot I = I^2 R = \\frac{V^2}{R}",
    "assumptions": "Steady-state DC electrical load with resistive power conversion P = VI.",
    "variableMeanings": [
      "Voltage",
      "Current"
    ],
    "fieldLabels": [
      "Voltage (V)",
      "Current (I)"
    ]
  },
  {
    "id": "phys-resistance",
    "name": "Series & Parallel Resistance",
    "subject": "physics",
    "category": "Electricity",
    "description": "Computes both series and parallel equivalent resistances for any list of positive resistor values.",
    "formulaTex": "R_{\\text{series}} = \\sum R_i, \\quad \\frac{1}{R_{\\text{parallel}}} = \\sum \\frac{1}{R_i}",
    "assumptions": "Ideal lumped ohmic resistors connected across ideal zero-resistance conductors.",
    "variableMeanings": [
      "Individual resistor values"
    ],
    "fieldLabels": [
      "Resistor Values (comma-separated, Ω)"
    ]
  },
  {
    "id": "phys-wave-speed",
    "name": "Wave Speed Calculator",
    "subject": "physics",
    "category": "Waves and Sound",
    "description": "Calculates wave propagation speed from frequency and wavelength.",
    "formulaTex": "v = f \\cdot \\lambda",
    "assumptions": "Applies to sinusoidal or periodic waves traveling through a uniform non-dispersive medium.",
    "variableMeanings": [
      "Frequency",
      "Wavelength"
    ],
    "fieldLabels": [
      "Frequency (f)",
      "Frequency Unit",
      "Wavelength (λ)"
    ]
  },
  {
    "id": "phys-frequency",
    "name": "Frequency Calculator",
    "subject": "physics",
    "category": "Waves and Sound",
    "description": "Determines wave frequency either from period T (f = 1/T) or from speed and wavelength (f = v/λ).",
    "formulaTex": "f = \\frac{1}{T} = \\frac{v}{\\lambda}",
    "assumptions": "Steady periodic wave or uniform simple harmonic oscillator.",
    "variableMeanings": [
      "Oscillation period",
      "Wave speed and wavelength"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Wave Speed (v)",
      "Wavelength (λ)"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "wave",
        "options": [
          "wave",
          "period"
        ]
      }
    ]
  },
  {
    "id": "phys-wavelength",
    "name": "Wavelength Calculator",
    "subject": "physics",
    "category": "Waves and Sound",
    "description": "Computes wavelength λ from propagation speed and wave frequency.",
    "formulaTex": "\\lambda = \\frac{v}{f}",
    "assumptions": "Applies to monochromatic periodic waves with known phase speed v.",
    "variableMeanings": [
      "Wave speed (e.g. 343 m/s sound, 2.998×10⁸ m/s light)",
      "Frequency"
    ],
    "fieldLabels": [
      "Wave Speed (v)",
      "Frequency (f)",
      "Frequency Unit"
    ]
  },
  {
    "id": "phys-lens",
    "name": "Thin Lens Formula Calculator",
    "subject": "physics",
    "category": "Optics",
    "description": "Finds image distance, lateral magnification, and image nature using the thin lens equation.",
    "formulaTex": "\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}, \\quad m = -\\frac{d_i}{d_o}",
    "assumptions": "Thin lens paraxial approximation using standard Cartesian sign conventions (d_o > 0).",
    "variableMeanings": [
      "Focal length (+ converging, − diverging)",
      "Object distance (> 0)",
      "Image distance (+ real opposite side, − virtual same side)"
    ],
    "fieldLabels": [
      "Focal Length (f)",
      "Object Distance (d_o)",
      "Length Unit"
    ]
  },
  {
    "id": "phys-mirror",
    "name": "Spherical Mirror Formula Calculator",
    "subject": "physics",
    "category": "Optics",
    "description": "Computes image distance, radius of curvature, and magnification for concave (+) and convex (−) mirrors.",
    "formulaTex": "\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}, \\quad R = 2f",
    "assumptions": "Paraxial rays reflecting from a spherical mirror (R = 2f) with negligible spherical aberration.",
    "variableMeanings": [
      "Focal length (+ concave, − convex)",
      "Object distance (> 0)",
      "Image distance (+ real in front, − virtual behind)"
    ],
    "fieldLabels": [
      "Focal Length (f)",
      "Object Distance (d_o)",
      "Length Unit"
    ]
  },
  {
    "id": "phys-projectile",
    "name": "Projectile Motion Calculator",
    "subject": "physics",
    "category": "Motion",
    "description": "Calculates time of flight, maximum height, and horizontal range over flat ground without air drag.",
    "formulaTex": "T = \\frac{2 v_0 \\sin\\theta}{g}, \\quad H = \\frac{(v_0 \\sin\\theta)^2}{2g}, \\quad R = \\frac{v_0^2 \\sin 2\\theta}{g}",
    "assumptions": "Flat launch/landing elevation, uniform g = 9.80665 m/s², negligible air resistance.",
    "variableMeanings": [
      "Launch speed",
      "Launch angle above horizontal"
    ],
    "fieldLabels": [
      "Launch Speed (v₀)",
      "Speed Unit",
      "Launch Angle (θ)"
    ]
  },
  {
    "id": "phys-gravity",
    "name": "Universal Gravitational Force",
    "subject": "physics",
    "category": "Mechanics",
    "description": "Computes mutual Newtonian gravitational attraction between two point masses or spherical bodies.",
    "formulaTex": "F = G \\frac{m_1 m_2}{r^2} \\quad (G = 6.6743 \\times 10^{-11}\\,\\mathrm{N\\cdot m^2/kg^2})",
    "assumptions": "Assumes point masses or spherically symmetric non-overlapping bodies in Newtonian mechanics.",
    "variableMeanings": [
      "Masses of the two bodies",
      "Center-to-center separation distance"
    ],
    "fieldLabels": [
      "Mass 1 (m₁)",
      "Mass 2 (m₂)",
      "Distance (r)"
    ]
  },
  {
    "id": "phys-heat-thermal",
    "name": "Heat and Thermal Energy",
    "subject": "physics",
    "category": "Thermodynamics",
    "description": "Calculates sensible heat transferred during temperature change (Q = mcΔT) or latent heat during isothermal phase transition (Q = mL), converting to SI units before computation.",
    "formulaTex": "Q = m c \\Delta T \\quad \\text{or} \\quad Q = m L",
    "assumptions": "Constant specific heat capacity or latent heat over the process, pure substance, negligible work, and zero heat loss to surroundings. Sensible heating (Q = mcΔT) models temperature change without phase change; latent heat (Q = mL) models isothermal phase transition at constant temperature.",
    "variableMeanings": [
      "Thermal energy transferred (+ absorbed, − released in sensible mode)",
      "Mass of substance",
      "Specific heat capacity (sensible mode)",
      "Temperature change T_f − Tᵢ (1 °C change ≡ 1 K change)",
      "Specific latent heat (isothermal phase change)"
    ],
    "fieldLabels": [
      "Calculation Mode",
      "Mass (m)",
      "Mass Unit",
      "Specific Heat Capacity (c)",
      "Initial Temperature (Tᵢ)",
      "Final Temperature (T_f)",
      "Specific Latent Heat (L)"
    ],
    "routeFields": [
      {
        "name": "mode",
        "defaultValue": "sensible",
        "options": [
          "sensible",
          "latent"
        ]
      }
    ]
  }
];

export const BIOLOGY_CALCULATOR_SUMMARIES: CalculatorSummary[] = ALL_CALCULATOR_SUMMARIES.filter(
  (c) => c.subject === 'biology',
);

export const CHEMISTRY_CALCULATOR_SUMMARIES: CalculatorSummary[] = ALL_CALCULATOR_SUMMARIES.filter(
  (c) => c.subject === 'chemistry',
);

export const PHYSICS_CALCULATOR_SUMMARIES: CalculatorSummary[] = ALL_CALCULATOR_SUMMARIES.filter(
  (c) => c.subject === 'physics',
);
