import type { TopicItem } from '../types/science';

export const EXPANDED_TOPICS: TopicItem[] = [
  // =========================================================================
  // BIOLOGY EXPANSION (+2 => 9 Biology lessons)
  // =========================================================================
  {
    id: 'bio-cell-division',
    slug: 'cell-division-mitosis-and-meiosis',
    subject: 'biology',
    categoryId: 'cell-biology',
    categoryName: 'Cell Biology',
    title: 'Cell Division: Mitosis, Meiosis & Cell Cycle',
    summary:
      'Compare somatic mitotic growth and meiotic gamete production, interphase checkpoints, chromosomal ploidy transitions, and exponential cell doubling.',
    prerequisites: ['Prokaryotic and Eukaryotic Cells', 'DNA structure and chromosomes'],
    explanation: [
      'Multicellular organisms grow, repair damaged tissues, and reproduce through regulated nuclear and cytoplasmic division. During interphase (G₁, S, and G₂ phases), a eukaryotic cell grows, duplicates all chromosomal DNA in S phase into joined sister chromatids, and verifies DNA integrity at G₁/S, G₂/M, and spindle checkpoints before entering M phase.',
      'Mitosis preserves ploidy (2n → 2n) across prophase, metaphase, anaphase, and telophase followed by cytokinesis, yielding two genetically identical diploid daughter cells for tissue maintenance and asexual growth.',
      'Meiosis carries out one round of DNA replication followed by two sequential divisions (Meiosis I and Meiosis II) to produce four genetically distinct haploid gametes (2n → n). Homologous chromosome pairing and crossing over in Prophase I plus independent assortment at Metaphase I generate genetic variation essential for sexual reproduction.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Trace chromosome and chromatid counts through G₁, S, G₂, mitosis, and meiosis I/II.',
      'Contrast homologous chromosome separation (Anaphase I) with sister chromatid separation (Anaphase II / mitotic anaphase).',
      'Calculate population cell counts from exponential generation doubling times.',
    ],
    diagramId: 'eukaryotic-cell',
    diagramCaption:
      'Eukaryotic nucleus and cytoskeleton coordinate chromosomal replication, spindle attachment, and daughter-cell partitioning.',
    keyDefinitions: [
      {
        term: 'Diploid (2n) vs Haploid (n)',
        definition:
          'Diploid cells carry two homologous sets of chromosomes (one from each parent; 2n = 46 in humans), whereas haploid gametes carry a single set (n = 23).',
      },
      {
        term: 'Sister Chromatids',
        definition:
          'Two identical DNA copies synthesized during S phase and joined at a shared centromere until anaphase separation.',
      },
      {
        term: 'Crossing Over (Synapsis)',
        definition:
          'Reciprocal exchange of chromatid segments between non-sister chromatids of homologous chromosomes during Prophase I.',
      },
    ],
    equations: [
      {
        label: 'Exponential Cell Doubling',
        formula: 'N(t) = N₀ · 2^(t / g)',
        formulaTex: String.raw`N(t) = N_0 \cdot 2^{t / g}`,
        units: 'cells (N), hours or min (t, g)',
        note: 'Applies during unrestricted log-phase binary fission or synchronized mitotic proliferation.',
      },
      {
        label: 'Independent Assortment Combinations',
        formula: 'Combinations = 2ⁿ',
        formulaTex: String.raw`\text{Gamete Combinations} = 2^n`,
        units: 'distinct chromosomal sets',
        note: 'In humans (n = 23), independent assortment alone produces 2²³ ≈ 8.4 million combinations before crossing over.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Doubling Time Population Model',
        problem:
          'A culture starts with N₀ = 500 actively dividing bacterial cells with a generation time g = 20 min. How many cells exist after t = 2.0 hours under ideal conditions?',
        steps: [
          'Convert elapsed time to minutes so t and g share units: t = 2.0 h × 60 min/h = 120 min.',
          'Compute the number of doubling generations: t / g = 120 / 20 = 6 generations.',
          'Apply N(t) = N₀ · 2^(t/g) = 500 × 2⁶ = 500 × 64.',
        ],
        answer: '32,000 cells (neglecting lag or nutrient-limited stationary phase).',
      },
      {
        title: 'Worked Example 2: Ploidy Tracking in Meiosis',
        problem:
          'A somatic mammalian cell has 2n = 18 chromosomes in G₁. Determine the chromosome count in each daughter cell after (a) mitosis and (b) completed meiosis II.',
        steps: [
          'Mitosis replicates DNA in S phase and splits sister chromatids evenly, preserving diploid ploidy (2n → 2n).',
          'Meiosis I halves chromosome sets (2n → n = 9 per cell), and Meiosis II separates sister chromatids without another S phase.',
        ],
        answer: '(a) 18 chromosomes per cell after mitosis; (b) 9 chromosomes per gamete after meiosis II.',
      },
    ],
    realWorldApplications: [
      'Cell-cycle checkpoint dysregulation (such as p53 loss) underlies uncontrolled proliferation studied in oncology.',
      'Karyotyping arrested metaphase cells detects chromosomal aneuploidies such as trisomy 21.',
      'Antibiotic doubling-time assays quantify bacterial growth kinetics under bacteriostatic vs bactericidal agents.',
    ],
    commonMisconceptions: [
      {
        myth: 'DNA doubles twice during meiosis because there are two divisions.',
        reality: 'DNA replicates only once (before Meiosis I); Meiosis II separates chromatids without a second S phase, reducing ploidy from 2n to n.',
      },
      {
        myth: 'Chromosome number doubles immediately after S phase.',
        reality: 'DNA mass and chromatid count double, but chromosome count (centromere count) stays 2n until sister chromatids separate in anaphase.',
      },
    ],
    keyTakeaways: [
      'Interphase checkpoints verify DNA replication fidelity and spindle attachment before separation.',
      'Mitosis produces 2 genetically identical diploid cells; meiosis produces 4 genetically varied haploid gametes.',
      'Unrestricted cell division grows exponentially by powers of two per generation time g.',
    ],
    checkQuiz: [
      {
        question: 'During which phase of the cell cycle does chromosomal DNA replicate prior to mitosis or meiosis?',
        options: ['G₁ phase', 'S phase', 'Metaphase', 'Cytokinesis'],
        correctIndex: 1,
        explanation: 'DNA synthesis occurs during S phase of interphase, forming paired sister chromatids.',
      },
      {
        question: 'Which event occurs in Meiosis I (Prophase I / Anaphase I) but NOT in normal mitosis?',
        options: [
          'Spindle microtubules attach to kinetochores',
          'Synapsis, crossing over, and separation of homologous pairs',
          'Nuclear envelope breakdown',
          'Cytokinesis divides the cytoplasm',
        ],
        correctIndex: 1,
        explanation: 'Homologous pairing (synapsis), crossing over, and homologous chromosome separation define Meiosis I.',
      },
    ],
    modelNote:
      'Idealized cell-cycle timelines represent rapidly dividing model cells; differentiated neurons or cardiomyocytes may remain quiescent in G₀ indefinitely.',
    relatedSlugs: ['prokaryotic-and-eukaryotic-cells', 'mendelian-genetics-and-inheritance', 'dna-replication-and-protein-synthesis'],
    relatedResources: [
      {
        title: 'Cell Division & Doubling Calculator',
        route: '/tools/calculators?subject=biology&calc=bio-cell-division',
        kind: 'Calculator',
      },
      {
        title: 'Eukaryotic Cell 3D Model',
        route: '/explorer-3d?model=bio-cell-3d',
        kind: '3D Model',
      },
      {
        title: 'Virtual Biology Microscope Studio',
        route: '/labs',
        kind: 'Lab',
      },
    ],
  },
  {
    id: 'bio-biomolecules-enzymes',
    slug: 'biomolecules-atp-and-enzyme-catalysis',
    subject: 'biology',
    categoryId: 'biochemistry',
    categoryName: 'Biochemistry',
    title: 'Biomolecules, ATP & Enzyme Catalysis',
    summary:
      'Connect macromolecule structure (carbohydrates, lipids, proteins, nucleic acids) to ATP energy coupling and catalytic activation-energy lowering by enzymes.',
    prerequisites: ['Prokaryotic and Eukaryotic Cells', 'Atomic Structure & Chemical Bonding'],
    explanation: [
      'Living cells assemble four major biomolecule families from smaller monomers via condensation (dehydration synthesis): carbohydrates (monosaccharides linked into fuels and structural cellulose), lipids (hydrophobic glycerol-fatty acid esters forming bilayers and dense energy stores), proteins (amino acid polypeptides folding into 3D functional conformations), and nucleic acids (nucleotide polymers storing and transmitting genetic code).',
      'Enzymes are biological catalysts—mostly globular proteins—that accelerate biochemical reactions by binding substrates at a geometrically and chemically complementary active site (induced fit) and stabilizing the transition state. Lowering the activation energy barrier (E_a) dramatically raises reaction rate without altering overall thermodynamic ΔG or being consumed.',
      'Reaction velocity rises with temperature up to an optimum before non-covalent hydrogen bonds and hydrophobic interactions unravel (denaturation). Extremes of pH alter side-chain ionization in the active site, reducing substrate affinity and catalytic turnover.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Match each biomolecule class to its monomer subunit and primary cellular role.',
      'Explain how enzymes lower activation energy without changing reaction ΔG.',
      'Contrast competitive inhibition with temperature- or pH-induced denaturation.',
    ],
    diagramId: 'cellular-respiration-flow',
    diagramCaption:
      'Cellular enzymes couple exergonic ATP hydrolysis to drive otherwise unfavourable biosynthetic reactions.',
    keyDefinitions: [
      {
        term: 'Active Site & Induced Fit',
        definition:
          'The enzyme pocket where substrate binds, accompanied by a subtle conformational shift that strains substrate bonds toward the transition state.',
      },
      {
        term: 'Activation Energy (E_a)',
        definition:
          'Minimum energy barrier colliding reactant molecules must overcome to reach the transition state and form products.',
      },
      {
        term: 'Denaturation',
        definition:
          'Loss of a protein’s native tertiary/quaternary 3D structure (and catalytic activity) caused by excessive heat, extreme pH, or chaotropes.',
      },
    ],
    equations: [
      {
        label: 'Michaelis-Menten Kinetics',
        formula: 'v₀ = (V_max · [S]) / (K_m + [S])',
        formulaTex: String.raw`v_0 = \frac{V_{\max}[S]}{K_m + [S]}`,
        units: 'mol·L⁻¹·s⁻¹ (v₀, V_max), mol·L⁻¹ (K_m, [S])',
        note: 'When substrate concentration [S] equals K_m, initial reaction rate v₀ is exactly half of V_max.',
      },
      {
        label: 'ATP Hydrolysis Standard Free Energy',
        formula: 'ATP + H₂O → ADP + Pᵢ  (ΔG°′ ≈ −30.5 kJ/mol)',
        formulaTex: String.raw`\text{ATP} + \text{H}_2\text{O} \rightarrow \text{ADP} + \text{P}_i \quad (\Delta G^{\circ\prime} \approx -30.5\text{ kJ/mol})`,
        units: 'kJ/mol',
        note: 'Inside living cells, high [ATP]/([ADP][Pᵢ]) ratios often make actual ΔG around −50 kJ/mol.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Half-Maximal Saturation (K_m)',
        problem:
          'An enzyme exhibits V_max = 120 µmol/min and K_m = 2.5 mM. Compute initial reaction velocity v₀ at [S] = 2.5 mM.',
        steps: [
          'Substitute [S] = 2.5 mM and K_m = 2.5 mM into v₀ = (V_max · [S]) / (K_m + [S]).',
          'v₀ = (120 × 2.5) / (2.5 + 2.5) = 300 / 5.0.',
        ],
        answer: 'v₀ = 60 µmol/min (exactly 0.5 · V_max, illustrating the physical definition of K_m).',
      },
      {
        title: 'Worked Example 2: Activation Energy Reduction',
        problem:
          'Acid hydrolysis of sucrose has E_a = 107 kJ/mol, whereas the enzyme sucrase lowers E_a to 36 kJ/mol. By how much does sucrase reduce the activation barrier?',
        steps: [
          'Subtract catalyzed E_a from uncatalyzed E_a: ΔE_a = 107 − 36 kJ/mol.',
          'Note that reactant and product standard free energies remain identical; only transition-state height drops.',
        ],
        answer: 'Sucrase reduces E_a by 71 kJ/mol while keeping overall ΔG unchanged.',
      },
    ],
    realWorldApplications: [
      'Lactase supplements catalyze lactose hydrolysis in individuals lacking intestinal lactase.',
      'Protease and amylase enzymes in cold-water detergents break down biological stains efficiently at low wash temperatures.',
      'Statins act as competitive inhibitors of HMG-CoA reductase in cholesterol biosynthesis.',
    ],
    commonMisconceptions: [
      {
        myth: 'Enzymes make endergonic (ΔG > 0) reactions thermodynamically spontaneous on their own.',
        reality: 'Enzymes only speed up approach to equilibrium; non-spontaneous reactions must be coupled to ATP hydrolysis or favourable redox steps.',
      },
      {
        myth: 'Cold temperatures permanently denature enzymes.',
        reality: 'Low temperatures reduce molecular kinetic collisions reversibly; high heat breaks stabilizing interactions and denatures active sites.',
      },
    ],
    keyTakeaways: [
      'Proteins, carbohydrates, lipids, and nucleic acids provide structural, informational, and energetic foundations.',
      'Enzymes speed reactions solely by lowering activation energy (E_a) and remain chemically unchanged.',
      'K_m equals the substrate concentration yielding half-maximal catalytic velocity.',
    ],
    checkQuiz: [
      {
        question: 'At substrate concentration [S] = K_m, what fraction of maximal velocity V_max does an enzyme achieve?',
        options: ['25%', '50%', '75%', '100%'],
        correctIndex: 1,
        explanation: 'Substituting [S] = K_m into V_max[S]/(K_m + [S]) yields V_max·K_m / (2·K_m) = 0.5 V_max.',
      },
      {
        question: 'Which thermodynamic property of a reaction is altered when an enzyme catalyst is added?',
        options: ['Overall ΔG of reaction', 'Equilibrium constant K_eq', 'Activation energy E_a', 'Product potential energy'],
        correctIndex: 2,
        explanation: 'Catalysts lower activation energy E_a for both forward and reverse directions without changing ΔG or K_eq.',
      },
    ],
    modelNote:
      'Simple Michaelis-Menten curves assume steady-state single-substrate binding without allosteric cooperativity; multi-subunit enzymes like hemoglobin/PFK-1 exhibit sigmoidal kinetics.',
    relatedSlugs: ['cellular-respiration-glycolysis-krebs', 'dna-replication-and-protein-synthesis', 'acids-bases-and-ph'],
    relatedResources: [
      {
        title: 'Enzyme-Substrate Complex (3D)',
        route: '/explorer-3d?model=bio-enzyme-3d',
        kind: '3D Model',
      },
      {
        title: 'α-D-Glucose Ring (3D)',
        route: '/explorer-3d?model=mol-glucose',
        kind: '3D Model',
      },
      {
        title: '3D Biology Pathway Atlas (40)',
        route: '/simulations/pathways',
        kind: 'Pathway',
      },
    ],
  },

  // =========================================================================
  // CHEMISTRY EXPANSION (+4 => 8 Chemistry lessons)
  // =========================================================================
  {
    id: 'chem-periodic-trends',
    slug: 'periodic-trends-and-electron-configuration',
    subject: 'chemistry',
    categoryId: 'periodic-table',
    categoryName: 'Periodic Table',
    title: 'Periodic Trends & Electron Configuration',
    summary:
      'Explain periodic patterns in atomic radius, ionization energy, and electronegativity from subshell electron configurations and effective nuclear charge.',
    prerequisites: ['Atomic Structure & Chemical Bonding'],
    explanation: [
      'Elements in the Periodic Table are ordered by increasing atomic number (Z), placing elements with matching valence electron configurations into vertical groups with parallel chemical reactivity. Electrons fill orbitals in order of increasing energy following the Aufbau principle, Pauli exclusion principle (maximum two opposite-spin electrons per orbital), and Hund’s rule.',
      'Across a period from left to right, protons are added to the nucleus while valence electrons enter the same principal shell (minimal extra shielding), increasing effective nuclear charge (Z_eff = Z − S). Stronger inward attraction contracts atomic radius and elevates first ionization energy and Pauling electronegativity.',
      'Descending a group adds an entire new principal electron shell (higher n), expanding atomic radius despite rising nuclear charge because core inner shells shield valence electrons effectively. Consequently, removing the outermost electron requires less ionization energy down a group.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Write ground-state s, p, d electron configurations for main-group elements and ions.',
      'Use effective nuclear charge (Z_eff) and shell shielding to explain periodic trends.',
      'Compare atomic vs ionic radii (cations vs neutral atoms vs anions).',
    ],
    diagramId: 'atomic-orbitals',
    diagramCaption:
      'Quantized principal shells (n = 1, 2, 3) establish shielding layers that govern valence attraction.',
    keyDefinitions: [
      {
        term: 'Effective Nuclear Charge (Z_eff)',
        definition:
          'Net positive pull experienced by an outer valence electron after subtracting inner-shell shielding (S) from total protons (Z).',
      },
      {
        term: 'First Ionization Energy (IE₁)',
        definition:
          'Minimum energy required to remove one mole of electrons from neutral gaseous atoms to form +1 gaseous cations.',
      },
      {
        term: 'Electronegativity',
        definition:
          'A dimensionless measure (Pauling scale, F = 3.98) of an atom’s tendency to attract shared bonding electrons toward itself.',
      },
    ],
    equations: [
      {
        label: 'Effective Nuclear Charge (Core Estimate)',
        formula: 'Z_eff ≈ Z − S',
        formulaTex: String.raw`Z_{\text{eff}} \approx Z - S`,
        units: 'dimensionless nuclear charge units',
        note: 'Where Z is atomic number and S approximates inner-core shielding electrons.',
      },
      {
        label: 'First Ionization Process',
        formula: 'X(g) + IE₁ → X⁺(g) + e⁻',
        formulaTex: String.raw`\text{X}(g) + \text{IE}_1 \rightarrow \text{X}^+(g) + e^-`,
        units: 'kJ/mol (or eV per atom)',
        note: 'Always endothermic (positive); spikes sharply when removing a core noble-gas electron.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Electron Configuration & Valence Group',
        problem:
          'Write the ground-state electron configuration of Oxygen (Z = 8) and Chlorine (Z = 17), and identify which has higher Pauling electronegativity.',
        steps: [
          'Oxygen (Z = 8): 1s² 2s² 2p⁴ → 6 valence electrons in n = 2 shell (Period 2, Group 16).',
          'Chlorine (Z = 17): [Ne] 3s² 3p⁵ → 7 valence electrons in n = 3 shell (Period 3, Group 17).',
          'Oxygen’s smaller n = 2 valence shell lies closer to the nucleus; O (χ = 3.44) exceeds Cl (χ = 3.16).',
        ],
        answer: 'O: 1s²2s²2p⁴, Cl: [Ne]3s²3p⁵; Oxygen is more electronegative (3.44 vs 3.16).',
      },
      {
        title: 'Worked Example 2: Comparing Isoelectronic Radii',
        problem:
          'Rank O²⁻, F⁻, Na⁺, and Mg²⁺ from largest to smallest ionic radius (all have 10 electrons, [Ne]).',
        steps: [
          'All four ions share 10 electrons (1s²2s²2p⁶) and identical shielding.',
          'Nuclear proton counts increase: O (Z = 8) < F (Z = 9) < Na (Z = 11) < Mg (Z = 12).',
          'Greater Z pulls the 10-electron cloud tighter inward.',
        ],
        answer: 'Largest to smallest radius: O²⁻ > F⁻ > Na⁺ > Mg²⁺.',
      },
    ],
    realWorldApplications: [
      'Semiconductor doping pairs Group 14 silicon with trace Group 13 (B) or Group 15 (P) valence neighbors.',
      'Lithium’s low ionization energy and tiny cation radius enable high energy-density rechargeable batteries.',
      'Fluorine and chlorine electronegativity differences govern PTFE (Teflon) stability and refrigerant polarity.',
    ],
    commonMisconceptions: [
      {
        myth: 'First ionization energy increases strictly monotonically across every single element in Period 2.',
        reality: 'Subshell dips occur from Be → B (higher-energy 2p vs 2s) and N → O (paired electron repulsion in a 2p orbital).',
      },
      {
        myth: 'Cations are larger than their parent neutral atoms because they are charged.',
        reality: 'Removing valence electrons eliminates or shrinks the outer shell and raises net inward attraction per remaining electron, making cations smaller.',
      },
    ],
    keyTakeaways: [
      'Across a period: Z_eff rises → radius shrinks, IE₁ rises, electronegativity rises.',
      'Down a group: extra shells (n) increase radius and weaken valence pull → IE₁ falls.',
      'Half-filled and filled subshell transitions cause subtle dips in ionization trends.',
    ],
    checkQuiz: [
      {
        question: 'Which Period 3 element has the smallest neutral atomic radius among Na, Mg, Al, and Cl?',
        options: ['Sodium (Na)', 'Magnesium (Mg)', 'Aluminium (Al)', 'Chlorine (Cl)'],
        correctIndex: 3,
        explanation: 'Across Period 3, rising effective nuclear charge Z_eff draws the n = 3 shell closest to the nucleus in Cl.',
      },
      {
        question: 'Why is the Na⁺ ion substantially smaller than a neutral Na atom?',
        options: [
          'It gains two neutrons',
          'Losing the single 3s¹ electron leaves the compact n = 2 core shell',
          'Its atomic number increases to 12',
          'Core shielding increases',
        ],
        correctIndex: 1,
        explanation: 'Ionizing Na → Na⁺ removes the entire 3s valence shell, dropping principal quantum level from n = 3 to n = 2.',
      },
    ],
    modelNote:
      'Orbital filling rules (Madeling/Aufbau order) have well-known transition-metal and f-block exceptions such as Cr ([Ar]3d⁵4s¹) and Cu ([Ar]3d¹⁰4s¹) due to d-subshell stability.',
    relatedSlugs: ['atomic-structure-and-chemical-bonding', 'stoichiometry-and-the-mole', 'redox-reactions-and-electrochemistry'],
    relatedResources: [
      {
        title: '118-Element Periodic Table Explorer',
        route: '/chemistry/periodic-table',
        kind: 'Reference',
      },
      {
        title: 'Bohr Atomic Orbitals (3D)',
        route: '/explorer-3d?model=chem-atom-shells',
        kind: '3D Model',
      },
      {
        title: 'Mole & Particle Calculator',
        route: '/tools/calculators?subject=chemistry&calc=chem-mole',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'chem-chemical-equilibrium',
    slug: 'chemical-equilibrium-and-le-chatelier',
    subject: 'chemistry',
    categoryId: 'physical-chemistry',
    categoryName: 'Physical Chemistry',
    title: 'Chemical Equilibrium & Le Chatelier’s Principle',
    summary:
      'Analyze reversible reactions using reaction quotients (Q vs K_c) and predict equilibrium shifts under concentration, pressure, and temperature changes.',
    prerequisites: ['Stoichiometry & The Mole Concept', 'Ideal Gas Law & Kinetic Theory'],
    explanation: [
      'Many chemical reactions are reversible: reactants convert into products (forward rate r_f) while products simultaneously recombine into reactants (reverse rate r_r). Dynamic equilibrium is reached when r_f = r_r ≠ 0, so macroscopic concentrations remain constant even though microscopic reactions continue.',
      'For a general balanced reaction aA + bB ⇌ cC + dD, the equilibrium constant K_c equals [C]^c[D]^d / ([A]^a[B]^b) evaluated with equilibrium molarities (omitting pure solids and pure liquids, whose activities are constant). Comparing the instantaneous reaction quotient Q against K_c predicts reaction direction: if Q < K_c the forward reaction dominates; if Q > K_c the reverse reaction dominates.',
      'Le Chatelier’s principle states that when a stress (concentration change, volume/pressure change on gases, or temperature shift) perturbs a system at equilibrium, the reaction shifts in the direction that partially counteracts the stress. Crucially, ONLY temperature alters the numerical value of K; adding a catalyst speeds up attainment of equilibrium equally in both directions without shifting position.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Write equilibrium constant expressions K_c and omit pure solids or liquids correctly.',
      'Compare Q with K_c to determine whether a reaction shifts forward, reverse, or is balanced.',
      'Predict shifts caused by concentration, gas pressure/volume, temperature, and catalysts.',
    ],
    diagramId: 'acid-base-ph-scale',
    diagramCaption:
      'Acid–base dissociation equilibria (HA ⇌ H⁺ + A⁻) obey the exact same Q vs K balance laws as gas-phase reactions.',
    keyDefinitions: [
      {
        term: 'Dynamic Equilibrium',
        definition:
          'State in a closed reversible system where forward and reverse reaction rates are equal and net concentrations stay constant.',
      },
      {
        term: 'Reaction Quotient (Q)',
        definition:
          'Mass-action ratio evaluated using current reactant and product concentrations at any moment to compare against K.',
      },
      {
        term: 'Le Chatelier’s Principle',
        definition:
          'Qualitative rule predicting that an equilibrated system shifts away from added stress in concentration, gas pressure, or heat.',
      },
    ],
    equations: [
      {
        label: 'Concentration Equilibrium Constant',
        formula: 'K_c = ([C]^c [D]^d) / ([A]^a [B]^b)',
        formulaTex: String.raw`K_c = \frac{[\text{C}]^c [\text{D}]^d}{[\text{A}]^a [\text{B}]^b}`,
        units: 'conventionally dimensionless (activity basis)',
        note: 'Exclude pure solids (s) and pure liquids (l) from Q and K_c expressions.',
      },
      {
        label: 'Gas-Phase Relationship (K_p vs K_c)',
        formula: 'K_p = K_c (RT)^(Δn_gas)',
        formulaTex: String.raw`K_p = K_c (RT)^{\Delta n_{\text{gas}}}`,
        units: 'R = 0.08206 L·atm/(mol·K), T in K',
        note: 'Δn_gas = moles of gaseous products minus moles of gaseous reactants.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Evaluating K_c for Haber-Bosch Synthesis',
        problem:
          'For N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g), measured equilibrium molarities in a closed vessel are [N₂] = 0.20 M, [H₂] = 0.50 M, and [NH₃] = 0.40 M. Calculate K_c.',
        steps: [
          'Write K_c = [NH₃]² / ([N₂][H₂]³) using stoichiometric exponents.',
          'Substitute equilibrium concentrations: K_c = (0.40)² / (0.20 × 0.50³) = 0.16 / (0.20 × 0.125) = 0.16 / 0.025.',
        ],
        answer: 'K_c = 6.4 (at the vessel’s fixed temperature).',
      },
      {
        title: 'Worked Example 2: Direction Prediction via Q vs K_c',
        problem:
          'If a new mixture of the reaction above gives Q_c = 12.0 at the same temperature where K_c = 6.4, which way does the net reaction proceed?',
        steps: [
          'Compare Q_c (12.0) to K_c (6.4): Q_c > K_c.',
          'Product concentration exceeds equilibrium balance, so reverse decomposition (2 NH₃ → N₂ + 3 H₂) proceeds faster until Q_c drops to 6.4.',
        ],
        answer: 'Net reaction shifts to the left (toward N₂ and H₂ reactants).',
      },
    ],
    realWorldApplications: [
      'Industrial Haber-Bosch ammonia reactors run at high pressure (~200 atm) to favour the fewer gas moles (4 → 2) and use an iron catalyst to accelerate rate.',
      'Hemoglobin–oxygen binding shifts across lung alveoli (high pO₂) vs metabolically active muscle (low pO₂, lower pH Bohr shift).',
      'Carbonated beverages stay dissolved under elevated CO₂ headspace pressure until opened.',
    ],
    commonMisconceptions: [
      {
        myth: 'At equilibrium, reactant and product concentrations must be equal ([Reactants] = [Products]).',
        reality: 'At equilibrium, forward and reverse RATES are equal; concentrations stay constant and depend on whether K >> 1 or K << 1.',
      },
      {
        myth: 'Adding a catalyst pushes an equilibrium toward higher product yield.',
        reality: 'Catalysts lower activation energy equally in both directions, reaching the same final K value sooner.',
      },
    ],
    keyTakeaways: [
      'Equilibrium means equal forward and reverse rates in a closed system, not zero motion.',
      'Compare Q to K: Q < K shifts right (products), Q > K shifts left (reactants).',
      'Only a temperature change alters the numerical equilibrium constant K.',
    ],
    checkQuiz: [
      {
        question: 'For the exothermic reaction N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) (ΔH < 0), what change increases equilibrium pressure yield AND equilibrium K?',
        options: [
          'Adding an iron catalyst',
          'Decreasing temperature',
          'Adding argon inert gas at constant volume',
          'Increasing container volume',
        ],
        correctIndex: 1,
        explanation: 'For an exothermic reaction, lowering temperature shifts equilibrium toward products and increases K.',
      },
      {
        question: 'If Q_c < K_c in a closed reaction vessel, which process initially occurs faster?',
        options: [
          'The reverse reaction',
          'The forward reaction toward products',
          'Neither; the system is already at equilibrium',
          'Precipitation only',
        ],
        correctIndex: 1,
        explanation: 'When Q_c < K_c, reactants exceed their equilibrium ratio, driving net forward conversion until Q_c = K_c.',
      },
    ],
    modelNote:
      'Elementary K_c expressions replace chemical activities with molar concentrations; concentrated ionic solutions (>0.1 M) deviate due to ion-pairing activity coefficients < 1.',
    relatedSlugs: ['acids-bases-and-ph', 'stoichiometry-and-the-mole', 'ideal-gas-law-and-thermodynamics'],
    relatedResources: [
      {
        title: '3D Chemical Reaction Simulator',
        route: '/simulations/reactions',
        kind: 'Simulation',
      },
      {
        title: 'Virtual Titration & Acid-Base Lab',
        route: '/labs',
        kind: 'Lab',
      },
      {
        title: 'Molarity (M) Calculator',
        route: '/tools/calculators?subject=chemistry&calc=chem-molarity',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'chem-electrochemistry',
    slug: 'redox-reactions-and-electrochemistry',
    subject: 'chemistry',
    categoryId: 'electrochemistry',
    categoryName: 'Electrochemistry',
    title: 'Redox Reactions & Electrochemistry',
    summary:
      'Track oxidation numbers and electron-transfer half-reactions, compute galvanic cell potentials E°_cell, and distinguish voltaic from electrolytic cells.',
    prerequisites: ['Atomic Structure & Chemical Bonding', 'Stoichiometry & The Mole Concept'],
    explanation: [
      'Oxidation–reduction (redox) reactions transfer electrons between chemical species. Oxidation corresponds to electron loss and an increase in oxidation state, whereas reduction corresponds to electron gain and a decrease in oxidation state. Both always occur together because electrons lost by the reducing agent must be accepted by the oxidizing agent.',
      'In both galvanic (voltaic, spontaneous ΔG < 0, E_cell > 0) and electrolytic (driven by external voltage) cells, oxidation ALWAYS takes place at the anode and reduction ALWAYS takes place at the cathode. A salt bridge completes the internal ionic circuit and maintains electrical neutrality without letting bulk solutions mix freely.',
      'Standard cell potential E°_cell combines standard reduction potentials (measured relative to the Standard Hydrogen Electrode at 298 K, 1 M, 1 atm): E°_cell = E°_cathode − E°_anode. Positive E°_cell confirms a spontaneous galvanic reaction converting chemical free energy directly into electrical work.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Assign oxidation numbers systematically and balance electron-transfer half-reactions.',
      'Identify anode, cathode, electron wire flow, and salt-bridge ion migration in a galvanic cell.',
      'Calculate E°_cell from standard reduction potentials to test thermodynamic spontaneity.',
    ],
    keyDefinitions: [
      {
        term: 'Anode & Cathode',
        definition:
          'Electrode where oxidation occurs (Anode) vs electrode where reduction occurs (Cathode) in every electrochemical cell.',
      },
      {
        term: 'Standard Cell Potential (E°_cell)',
        definition:
          'Open-circuit potential difference (in volts) between cathode and anode under standard 1 M, 1 atm, 298 K conditions.',
      },
      {
        term: 'Oxidizing vs Reducing Agent',
        definition:
          'The oxidizing agent accepts electrons and is itself reduced; the reducing agent donates electrons and is itself oxidized.',
      },
    ],
    equations: [
      {
        label: 'Standard Cell Potential',
        formula: 'E°_cell = E°_cathode − E°_anode',
        formulaTex: String.raw`E^{\circ}_{\text{cell}} = E^{\circ}_{\text{red, cathode}} - E^{\circ}_{\text{red, anode}}`,
        units: 'V (volts = J/C)',
        note: 'Use tabulated reduction potentials directly without multiplying E° by stoichiometric coefficients.',
      },
      {
        label: 'Gibbs Free Energy Connection',
        formula: 'ΔG° = −n · F · E°_cell',
        formulaTex: String.raw`\Delta G^{\circ} = -n F E^{\circ}_{\text{cell}}`,
        units: 'J/mol (n mol e⁻, F = 96,485 C/mol)',
        note: 'Positive E°_cell guarantees ΔG° < 0 (spontaneous forward cell reaction).',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Standard Potential of a Zn–Cu Daniell Cell',
        problem:
          'Given E°(Cu²⁺/Cu) = +0.34 V and E°(Zn²⁺/Zn) = −0.76 V, determine the anode, cathode, overall balanced reaction, and E°_cell.',
        steps: [
          'The higher reduction potential (+0.34 V > −0.76 V) undergoes reduction: Cu²⁺ + 2e⁻ → Cu at the cathode.',
          'Zn is oxidized at the anode: Zn → Zn²⁺ + 2e⁻; combined reaction: Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s).',
          'Compute E°_cell = E°_cathode − E°_anode = +0.34 − (−0.76) = +1.10 V.',
        ],
        answer: 'Zn anode, Cu cathode, E°_cell = +1.10 V (spontaneous galvanic battery).',
      },
      {
        title: 'Worked Example 2: Assigning Oxidation States',
        problem: 'Find the oxidation number of manganese (Mn) in the permanganate ion MnO₄⁻.',
        steps: [
          'Oxygen in compounds (excluding peroxides) carries oxidation number −2.',
          'Sum of oxidation numbers equals net ionic charge (−1): x + 4(−2) = −1 → x − 8 = −1.',
        ],
        answer: 'Mn has oxidation state +7 in MnO₄⁻, making MnO₄⁻ a strong oxidizing agent.',
      },
    ],
    realWorldApplications: [
      'Lithium-ion batteries and alkaline Zn/MnO₂ dry cells convert redox potential into portable electrical energy.',
      'Sacrificial zinc/magnesium anodes protect underground steel pipelines and ship hulls against rusting.',
      'Electroplating deposits protective chromium, copper, or silver layers onto industrial components.',
    ],
    commonMisconceptions: [
      {
        myth: 'Multiplying a half-reaction by 2 doubles its standard reduction potential E°.',
        reality: 'Electrode potential (J/C) is an intensive property independent of mole scale; E° stays identical even when coefficients double.',
      },
      {
        myth: 'The anode is always negatively charged in all electrochemical cells.',
        reality: 'In a spontaneous galvanic cell the anode is negative (−), whereas in an external-power electrolytic cell the anode is positive (+); oxidation at the anode is the universal rule.',
      },
    ],
    keyTakeaways: [
      'Oxidation always happens at the Anode (loss of e⁻); Reduction always happens at the Cathode (gain of e⁻).',
      'Galvanic cells yield E°_cell > 0 spontaneously; electrolytic cells require external work (> E_rev) to drive E° < 0 reactions.',
      'Electrons flow through the external wire from anode to cathode while ions balance charge across the salt bridge.',
    ],
    checkQuiz: [
      {
        question: 'Using E°(Ag⁺/Ag) = +0.80 V and E°(Cu²⁺/Cu) = +0.34 V, what is E°_cell for the spontaneous Cu–Ag galvanic cell?',
        options: ['+1.14 V', '+0.46 V', '−0.46 V', '+0.34 V'],
        correctIndex: 1,
        explanation: 'Ag⁺ has the higher reduction potential (cathode = +0.80 V), while Cu is oxidized (anode = +0.34 V): E°_cell = 0.80 − 0.34 = +0.46 V.',
      },
      {
        question: 'What role does a salt bridge play in a functioning galvanic cell?',
        options: [
          'Supplies extra electrons into the wire',
          'Allows anions/cations to migrate and preserve electrical neutrality',
          'Doubles the electrode surface area',
          'Prevents oxidation at the anode',
        ],
        correctIndex: 1,
        explanation: 'Without ion migration from the salt bridge, positive charge buildup at the anode and depletion at the cathode halt electron flow immediately.',
      },
    ],
    modelNote:
      'Non-standard concentrations shift cell voltage according to the Nernst equation (E = E° − (RT/nF) ln Q) rather than remaining fixed at E°.',
    relatedSlugs: ['atomic-structure-and-chemical-bonding', 'periodic-trends-and-electron-configuration', 'ohms-law-and-circuits'],
    relatedResources: [
      {
        title: '3D Chemical Reaction Simulator',
        route: '/simulations/reactions',
        kind: 'Simulation',
      },
      {
        title: 'DC Circuit Builder Workbench',
        route: '/simulations/circuits',
        kind: 'Simulation',
      },
      {
        title: 'Mole & Particle Calculator',
        route: '/tools/calculators?subject=chemistry&calc=chem-mole',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'chem-organic-fundamentals',
    slug: 'organic-chemistry-hydrocarbons-and-functional-groups',
    subject: 'chemistry',
    categoryId: 'organic-chemistry',
    categoryName: 'Organic Chemistry',
    title: 'Organic Chemistry: Hydrocarbons & Functional Groups',
    summary:
      'Understand carbon’s tetravalent bonding, saturated vs unsaturated hydrocarbons, structural isomerism, and defining functional groups from alcohols to carboxylic acids.',
    prerequisites: ['Atomic Structure & Chemical Bonding'],
    explanation: [
      'Organic chemistry studies carbon-based molecules, whose extraordinary diversity stems from carbon’s ability to form four stable covalent bonds (tetravalency) and link into chains, branched skeletons, rings, and multiple bonds with hydrogen, oxygen, nitrogen, and halogens.',
      'Hydrocarbons contain strictly carbon and hydrogen: saturated alkanes (general formula CₙH₂ₙ₊₂, sp³ tetrahedral 109.5° geometry such as methane CH₄) contain single σ bonds, whereas alkenes (C=C double bonds), alkynes (C≡C triple bonds), and conjugated aromatic rings like benzene (C₆H₆, delocalized π electrons) are unsaturated.',
      'Functional groups replace a C–H bond with characteristic heteroatom motifs that dictate physical boiling points and chemical reactivity—including hydroxyl alcohols (R–OH, like ethanol), carbonyl aldehydes/ketones (C=O), and weakly acidic carboxyl groups (–COOH, like acetic acid CH₃COOH).',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 6,
    learningObjectives: [
      'Distinguish alkanes, alkenes, alkynes, and aromatic benzene rings by hybridization and general formulas.',
      'Identify structural isomers sharing a molecular formula yet differing in connectivity.',
      'Predict hydrogen-bonding and solubility trends across hydrocarbons, alcohols, and carboxylic acids.',
    ],
    keyDefinitions: [
      {
        term: 'Functional Group',
        definition:
          'Specific atom or bonded cluster (such as –OH, –COOH, –NH₂) conferring predictable chemical behavior onto a carbon skeleton.',
      },
      {
        term: 'Structural (Constitutional) Isomers',
        definition:
          'Molecules sharing the same molecular formula (e.g., C₄H₁₀) whose atoms are bonded in different connectivity orders.',
      },
      {
        term: 'Aromatic Delocalization',
        definition:
          'Sharing of conjugated π electrons around a planar cyclic ring (such as benzene, C₆H₆), granting extra resonance stability.',
      },
    ],
    equations: [
      {
        label: 'Acyclic Alkane General Formula',
        formula: 'CₙH₂ₙ₊₂',
        formulaTex: String.raw`\text{C}_n\text{H}_{2n+2}`,
        units: 'integer carbon count n ≥ 1',
        note: 'Applies to non-cyclic saturated hydrocarbons; each ring or π bond reduces hydrogen count by 2.',
      },
      {
        label: 'Complete Hydrocarbon Combustion',
        formula: 'CₓHᵧ + (x + y/4) O₂ → x CO₂ + (y/2) H₂O',
        formulaTex: String.raw`\text{C}_x\text{H}_y + \left(x + \frac{y}{4}\right)\text{O}_2 \rightarrow x\,\text{CO}_2 + \frac{y}{2}\,\text{H}_2\text{O}`,
        units: 'stoichiometric molar ratio',
        note: 'Exothermic oxidation forming carbon dioxide and water in excess oxygen.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Formula & Molar Mass of Hexane',
        problem:
          'Determine the molecular formula and approximate molar mass of the 6-carbon saturated alkane hexane (C = 12.011, H = 1.008 g/mol).',
        steps: [
          'Apply CₙH₂ₙ₊₂ for n = 6: 2(6) + 2 = 14 → C₆H₁₄.',
          'Compute molar mass: (6 × 12.011) + (14 × 1.008) = 72.066 + 14.112 g/mol.',
        ],
        answer: 'C₆H₁₄ with molar mass 86.18 g/mol.',
      },
      {
        title: 'Worked Example 2: Comparing Alcohol vs Alkane Boiling Point',
        problem:
          'Ethane (C₂H₆, 30 g/mol) boils at −89 °C, whereas ethanol (C₂H₅OH, 46 g/mol) boils at +78 °C. Why?',
        steps: [
          'Ethane is non-polar and held together only by weak London dispersion forces.',
          'Ethanol contains a polar –OH group capable of strong intermolecular O–H···O hydrogen bonding.',
        ],
        answer: 'Hydrogen bonding in ethanol requires far more thermal energy to separate molecules into vapour.',
      },
    ],
    realWorldApplications: [
      'Natural gas (methane), LPG (propane/butane), and automotive fuels rely on alkane combustion enthalpies.',
      'Ethanol and acetic acid serve as industrial solvents, food fermentation products, and ester precursors.',
      'Aromatic rings form the structural backbone of pharmaceuticals such as aspirin and amino acid side chains.',
    ],
    commonMisconceptions: [
      {
        myth: 'Benzene alternates strictly between three short C=C double bonds and three long C–C single bonds.',
        reality: 'All six C–C bonds in benzene have identical intermediate length (~139 pm) due to resonance π-electron delocalization.',
      },
      {
        myth: 'Any molecule containing an –OH group behaves as a strong Arrhenius hydroxide base like NaOH.',
        reality: 'Alcohols (R–OH) feature covalent C–O bonds and are nearly neutral (pKa ≈ 16), unlike ionic Na⁺OH⁻.',
      },
    ],
    keyTakeaways: [
      'Carbon forms 4 covalent bonds in chains, branches, rings, and multiple bonds.',
      'Unsaturation lowers hydrogen count below CₙH₂ₙ₊₂ by 2 hydrogens per ring or π bond.',
      'Functional groups govern polarity, hydrogen bonding, acid–base behavior, and reaction sites.',
    ],
    checkQuiz: [
      {
        question: 'How many constitutional (structural) isomers exist for butane, C₄H₁₀?',
        options: ['1', '2 (n-butane and 2-methylpropane)', '3', '4'],
        correctIndex: 1,
        explanation: 'Four carbons can be arranged either as a straight 4-carbon chain (butane) or a branched 3-carbon chain with a methyl group (2-methylpropane).',
      },
      {
        question: 'Which functional group is present in acetic acid (ethanoic acid, CH₃COOH)?',
        options: ['Ether (R–O–R′)', 'Alkene (C=C)', 'Carboxyl group (–COOH)', 'Amine (–NH₂)'],
        correctIndex: 2,
        explanation: 'Acetic acid contains a carboxylic acid group (–COOH), making it a monoprotic weak acid in water.',
      },
    ],
    modelNote:
      'Skeletal line-angle drawings omit explicit hydrogens attached to carbons for clarity; every carbon vertex is understood to carry enough hydrogens to complete four bonds.',
    relatedSlugs: ['atomic-structure-and-chemical-bonding', 'acids-bases-and-ph', 'biomolecules-atp-and-enzyme-catalysis'],
    relatedResources: [
      {
        title: 'Methane (CH₄) 3D Model',
        route: '/explorer-3d?model=mol-methane',
        kind: '3D Model',
      },
      {
        title: 'Benzene (C₆H₆) Aromatic Ring (3D)',
        route: '/explorer-3d?model=mol-benzene',
        kind: '3D Model',
      },
      {
        title: 'Molecular Mass Formula Calculator',
        route: '/tools/calculators?subject=chemistry&calc=chem-molecular-mass',
        kind: 'Calculator',
      },
    ],
  },

  // =========================================================================
  // PHYSICS EXPANSION (+4 => 8 Physics lessons)
  // =========================================================================
  {
    id: 'phys-units-kinematics',
    slug: 'units-measurement-and-kinematics',
    subject: 'physics',
    categoryId: 'motion',
    categoryName: 'Motion',
    title: 'SI Units, Measurement & Kinematics',
    summary:
      'Master SI base units and dimensional analysis alongside 1D uniform-acceleration SUVAT equations and two-dimensional projectile trajectories.',
    prerequisites: ['Basic algebra and trigonometry'],
    explanation: [
      'Quantitative physics begins with consistent measurement in the International System of Units (SI): metre (m) for length, kilogram (kg) for mass, second (s) for time, and ampere (A) for electric current. Checking dimensional consistency ensures both sides of an equation share identical physical units before plugging in numbers.',
      'Kinematics describes motion geometrically without referencing forces. Displacement (Δx) and velocity (v) are vectors carrying direction, whereas distance and speed are non-negative scalars. When acceleration (a) stays constant along a straight line, velocity evolves linearly and position changes quadratically with time.',
      'In idealized two-dimensional projectile motion without air resistance, horizontal velocity stays constant (vₓ = v₀ cos θ, aₓ = 0) while vertical velocity accelerates downward at g ≈ 9.81 m/s². Because horizontal and vertical components are independent except for shared flight time, parabolic trajectories follow cleanly.',
    ],
    difficulty: 'Foundational',
    readingMinutes: 6,
    learningObjectives: [
      'Convert compound units such as km/h to SI m/s cleanly using dimensional analysis.',
      'Distinguish scalar distance/speed from vector displacement/velocity.',
      'Solve constant-acceleration 1D kinematics and level-ground projectile range problems.',
    ],
    diagramId: 'free-body-forces',
    diagramCaption:
      'Resolving motion into perpendicular horizontal and vertical components isolates constant velocity from gravitational acceleration.',
    keyDefinitions: [
      {
        term: 'Scalar vs Vector Quantity',
        definition:
          'Scalars possess magnitude only (speed, mass, time); vectors require both magnitude and direction (displacement, velocity, acceleration).',
      },
      {
        term: 'Instantaneous Acceleration',
        definition:
          'Rate of change of velocity vector with time (a = dv/dt), expressed in SI units m/s².',
      },
      {
        term: 'Dimensional Homogeneity',
        definition:
          'Every valid physical equation must carry matching physical dimensions (e.g., [L], [M], [T]) on both sides of the equals sign.',
      },
    ],
    equations: [
      {
        label: 'Velocity–Time Kinematics',
        formula: 'v = u + a · t',
        formulaTex: String.raw`v = u + a t`,
        units: 'm/s (v, u), m/s² (a), s (t)',
        note: 'Valid only for constant acceleration a.',
      },
      {
        label: 'Displacement–Time Kinematics',
        formula: 's = u·t + ½ · a · t²',
        formulaTex: String.raw`s = u t + \frac{1}{2} a t^2`,
        units: 'm (s), m/s (u), m/s² (a), s (t)',
        note: 'Independent of final velocity v.',
      },
      {
        label: 'Velocity–Displacement (Time-Free)',
        formula: 'v² = u² + 2 · a · s',
        formulaTex: String.raw`v^2 = u^2 + 2 a s`,
        units: 'm²/s²',
        note: 'Directly links speed change to distance moved under uniform acceleration.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Uniform Acceleration Distance',
        problem:
          'A cyclist starting at u = 4.0 m/s accelerates uniformly at a = 2.0 m/s² for t = 5.0 s. Calculate final speed v and distance s covered.',
        steps: [
          'Find final speed: v = u + a·t = 4.0 + (2.0)(5.0) = 14.0 m/s.',
          'Find displacement: s = u·t + ½·a·t² = (4.0)(5.0) + 0.5(2.0)(5.0)² = 20 + 25.',
        ],
        answer: 'v = 14.0 m/s and s = 45.0 m.',
      },
      {
        title: 'Worked Example 2: SI Unit Conversion (km/h to m/s)',
        problem: 'Convert a vehicle highway speed of 72 km/h into standard SI units (m/s).',
        steps: [
          'Multiply by conversion ratios: (72 km/h) × (1000 m / 1 km) × (1 h / 3600 s).',
          'Simplify: 72 / 3.6 = 20.0 m/s.',
        ],
        answer: '72 km/h = 20.0 m/s.',
      },
    ],
    realWorldApplications: [
      'Automotive braking distance scales with the square of initial speed (s = v² / 2a).',
      'Aviation flight telemetry separates crosswind ground-track vectors from vertical climb rate.',
      'Sports biomechanics tracks projectile release angle and spin to optimize long-jump and ball trajectories.',
    ],
    commonMisconceptions: [
      {
        myth: 'At the peak of a vertical throw, both velocity AND acceleration become zero.',
        reality: 'Vertical velocity briefly reaches zero at the apex, but gravitational acceleration remains 9.81 m/s² downward throughout flight.',
      },
      {
        myth: 'Negative acceleration always means an object is slowing down.',
        reality: 'Negative acceleration only indicates direction along the coordinate axis; an object moving in the negative direction with negative acceleration speeds up.',
      },
    ],
    keyTakeaways: [
      'Always convert km, cm, or km/h to SI metres, kilograms, and seconds before substituting into formulas.',
      'Uniform-acceleration SUVAT equations hold only when acceleration stays constant.',
      'Horizontal and vertical projectile components share flight time t but accelerate independently.',
    ],
    checkQuiz: [
      {
        question: 'Which physical quantity is correctly expressed in base SI units?',
        options: ['Speed in km/h', 'Mass in kg', 'Length in cm', 'Time in minutes'],
        correctIndex: 1,
        explanation: 'The kilogram (kg), metre (m), and second (s) are base SI units.',
      },
      {
        question: 'A ball is dropped from rest (u = 0) under uniform g = 9.8 m/s² (no air drag). How far does it fall in 2.0 s?',
        options: ['9.8 m', '19.6 m', '39.2 m', '4.9 m'],
        correctIndex: 1,
        explanation: 's = 0 + ½(9.8)(2.0)² = 0.5 × 9.8 × 4 = 19.6 m.',
      },
    ],
    modelNote:
      'Idealized projectile equations neglect aerodynamic drag, wind, Magnus lift, and Earth curvature; real atmospheric ranges are shorter.',
    relatedSlugs: ['newtons-laws-of-motion', 'work-energy-and-momentum', 'harmonic-motion-waves-and-sound'],
    relatedResources: [
      {
        title: 'Projectile Trajectory (3D Model)',
        route: '/explorer-3d?model=phys-projectile-3d',
        kind: '3D Model',
      },
      {
        title: 'Physics Simulation Centre (Projectiles & Free Fall)',
        route: '/simulations/physics',
        kind: 'Simulation',
      },
      {
        title: 'Projectile Motion Calculator',
        route: '/tools/calculators?subject=physics&calc=phys-projectile',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'phys-waves-sound',
    slug: 'harmonic-motion-waves-and-sound',
    subject: 'physics',
    categoryId: 'waves-and-sound',
    categoryName: 'Waves and Sound',
    title: 'Harmonic Motion, Mechanical Waves & Sound',
    summary:
      'Explore periodic restoring oscillation in pendulums and springs alongside longitudinal sound propagation, wave interference, and standing resonance.',
    prerequisites: ['SI Units, Measurement & Kinematics', 'Work, Energy & Linear Momentum'],
    explanation: [
      'Simple harmonic motion (SHM) occurs whenever a restoring force is directly proportional and opposite to displacement from equilibrium (F = −kx for an ideal spring). For a small-angle simple pendulum (θ ≤ 10°), period T depends only on length L and local gravity g, remaining independent of bob mass.',
      'Mechanical waves transport energy and momentum through an elastic medium without net transport of matter. In transverse waves (vibrating strings), particles oscillate perpendicular to propagation; in longitudinal sound waves, air molecules oscillate parallel to wave travel in alternating compressions and rarefactions.',
      'Wave speed v depends on medium properties (stiffness and density, or tension/linear density), whereas frequency f is fixed by the source. Wavelength therefore satisfies λ = v / f. When two coherent waves overlap, their displacements sum linearly (superposition), creating constructive interference in phase and destructive nodal cancellation out of phase.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Relate wave frequency, period, wavelength, and medium wave speed.',
      'Identify why simple-pendulum period depends on length and gravity rather than bob mass.',
      'Distinguish constructive interference (in-phase superposition) from destructive interference nodes.',
    ],
    diagramId: 'wave-refraction',
    diagramCaption:
      'Periodic wavefronts carry energy while frequency f stays invariant across medium interfaces.',
    keyDefinitions: [
      {
        term: 'Simple Harmonic Motion (SHM)',
        definition:
          'Oscillatory motion where acceleration is directly proportional to displacement from equilibrium and directed oppositely toward equilibrium.',
      },
      {
        term: 'Longitudinal vs Transverse Wave',
        definition:
          'Medium oscillation occurs parallel to energy travel in longitudinal waves (sound) vs perpendicular in transverse waves (stretched strings).',
      },
      {
        term: 'Principle of Superposition',
        definition:
          'Net displacement at any point where two or more waves overlap equals the algebraic sum of their individual displacements.',
      },
    ],
    equations: [
      {
        label: 'Wave Speed Equation',
        formula: 'v = f · λ',
        formulaTex: String.raw`v = f \lambda`,
        units: 'm/s (v), Hz (f), m (λ)',
        note: 'Wave speed v is governed by the medium; changing frequency changes wavelength inversely.',
      },
      {
        label: 'Simple Pendulum Period (Small Angle)',
        formula: 'T = 2π √(L / g)',
        formulaTex: String.raw`T = 2\pi \sqrt{\frac{L}{g}}`,
        units: 's (T), m (L), m/s² (g)',
        note: 'Accurate within <1% for oscillation amplitudes below ~15° without air damping.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Sound Wavelength in Air',
        problem:
          'A tuning fork emits a f = 686 Hz sound wave travelling through air at v = 343 m/s. Find its wavelength λ.',
        steps: [
          'Rearrange v = f·λ to solve for wavelength: λ = v / f.',
          'Compute λ = 343 / 686.',
        ],
        answer: 'λ = 0.50 m (50 cm).',
      },
      {
        title: 'Worked Example 2: Simple Pendulum Timing',
        problem:
          'What is the period T of a L = 0.98 m pendulum where g = 9.8 m/s²?',
        steps: [
          'Compute L / g = 0.98 / 9.8 = 0.10 s².',
          'Take square root: √0.10 ≈ 0.3162 s; multiply by 2π ≈ 6.2832.',
        ],
        answer: 'T ≈ 1.99 s (frequency f = 1/T ≈ 0.503 Hz).',
      },
    ],
    realWorldApplications: [
      'Noise-cancelling headphones emit inverted anti-phase pressure waves to create localized destructive interference.',
      'Ultrasound medical imaging reflects high-frequency (MHz) longitudinal waves off internal tissue boundaries.',
      'Acoustic instruments tune string tension and tube length to select resonant harmonic standing modes.',
    ],
    commonMisconceptions: [
      {
        myth: 'Sound waves can travel through empty space just like light.',
        reality: 'Sound is a mechanical pressure disturbance requiring a material medium (solid, liquid, or gas); vacuum blocks sound completely.',
      },
      {
        myth: 'Doubling the mass of a simple pendulum doubles its oscillation period.',
        reality: 'Gravitational pull scales with mass just like inertia, cancelling mass out of T = 2π√(L/g).',
      },
    ],
    keyTakeaways: [
      'Wave speed is set by the medium, while source frequency stays constant across boundaries.',
      'Superposition produces constructive peaks and destructive quiet nodes without destroying the underlying waves.',
      'Pendulum period depends on √(L/g), whereas frequency f = 1/T.',
    ],
    checkQuiz: [
      {
        question: 'If a wave in a uniform medium doubles in frequency from 220 Hz to 440 Hz, what happens to its wavelength?',
        options: ['Doubles', 'Halves', 'Stays identical', 'Quadruples'],
        correctIndex: 1,
        explanation: 'At constant wave speed v = f·λ, doubling f cuts wavelength λ in half.',
      },
      {
        question: 'What path difference between two identical in-phase waves produces destructive cancellation?',
        options: ['0 wavelengths', '1 full wavelength (λ)', '½ wavelength (λ/2)', '2 full wavelengths (2λ)'],
        correctIndex: 2,
        explanation: 'A half-wavelength offset aligns crest to trough (180° out of phase), cancelling net amplitude.',
      },
    ],
    modelNote:
      'Linear wave equations assume small-amplitude elastic restoring forces; extreme shock waves or finite-amplitude pendulums exhibit nonlinear frequency shifts.',
    relatedSlugs: ['waves-optics-and-refraction', 'units-measurement-and-kinematics', 'magnetism-and-electromagnetic-induction'],
    relatedResources: [
      {
        title: 'Physics Simulation Centre (3D Waves & SHM)',
        route: '/simulations/physics',
        kind: 'Simulation',
      },
      {
        title: 'Wave Speed Calculator (v = fλ)',
        route: '/tools/calculators?subject=physics&calc=phys-wave-speed',
        kind: 'Calculator',
      },
      {
        title: 'Wavelength Calculator',
        route: '/tools/calculators?subject=physics&calc=phys-wavelength',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'phys-magnetism-induction',
    slug: 'magnetism-and-electromagnetic-induction',
    subject: 'physics',
    categoryId: 'magnetism',
    categoryName: 'Magnetism',
    title: 'Magnetism & Electromagnetic Induction',
    summary:
      'Understand Lorentz magnetic forces on moving charges and currents, magnetic flux, Faraday–Lenz induction laws, and ideal transformer voltage scaling.',
    prerequisites: ['Ohm’s Law & DC Electric Circuits'],
    explanation: [
      'Magnetic fields (B, measured in tesla T) exert forces exclusively on moving electric charges and current-carrying conductors. The Lorentz magnetic force F = qvB sin θ acts perpendicular to both particle velocity v and magnetic field B, performing zero work while curving charged particles into circular or helical paths.',
      'Electric currents generate surrounding magnetic fields—such as concentric loops around a wire or uniform internal fields inside a solenoid—demonstrating that electricity and magnetism are unified components of electromagnetism.',
      'Faraday’s law establishes that changing magnetic flux (Φ = BA cos θ) through a closed conducting loop induces an electromotive force (emf). Lenz’s law captures energy conservation via the minus sign: induced current always flows in a direction producing a magnetic field that opposes the change in flux that created it.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Calculate magnetic force magnitude on moving charges (qvB sin θ) and current wires (BIL sin θ).',
      'Compute magnetic flux Φ = B A cos θ and explain the three ways flux can vary.',
      'Apply Faraday’s law, Lenz’s opposition rule, and the ideal transformer turns ratio.',
    ],
    keyDefinitions: [
      {
        term: 'Tesla (T)',
        definition:
          'SI unit of magnetic flux density equal to 1 N/(A·m) or 1 Wb/m².',
      },
      {
        term: 'Magnetic Flux (Φ_B)',
        definition:
          'Measure of total magnetic field lines passing perpendicularly through an area A: Φ_B = B A cos θ (in webers, Wb).',
      },
      {
        term: 'Lenz’s Law',
        definition:
          'Direction of any magnetically induced current creates a secondary field opposing the change in external magnetic flux.',
      },
    ],
    equations: [
      {
        label: 'Magnetic Force on Moving Charge',
        formula: 'F = |q| · v · B · sin θ',
        formulaTex: String.raw`F = |q|\, v\, B \sin\theta`,
        units: 'N (F), C (q), m/s (v), T (B)',
        note: 'Force vanishes when charge is stationary (v = 0) or moves parallel to B (θ = 0° or 180°).',
      },
      {
        label: 'Faraday–Lenz Law of Induction',
        formula: 'ε = −N · (ΔΦ_B / Δt)',
        formulaTex: String.raw`\varepsilon = -N \frac{\Delta \Phi_B}{\Delta t}`,
        units: 'V (ε), Wb (Φ_B = B A cos θ), s (Δt)',
        note: 'N is loop turn count; minus sign reflects Lenz opposition.',
      },
      {
        label: 'Ideal Transformer Voltage Ratio',
        formula: 'V_s / V_p = N_s / N_p',
        formulaTex: String.raw`\frac{V_s}{V_p} = \frac{N_s}{N_p}`,
        units: 'V (voltages), dimensionless turns N',
        note: 'Transformers require alternating or changing current (AC); steady DC produces zero secondary emf.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Lorentz Force on a Moving Ion',
        problem:
          'A positive charge q = 2.0 µC travels at v = 5.0 × 10⁴ m/s perpendicular (θ = 90°) to a uniform B = 0.40 T field. Compute the magnetic force magnitude.',
        steps: [
          'Convert charge to SI coulombs: q = 2.0 × 10⁻⁶ C.',
          'Apply F = q v B sin 90° = (2.0 × 10⁻⁶)(5.0 × 10⁴)(0.40)(1).',
        ],
        answer: 'F = 0.040 N (40 mN) perpendicular to both v and B.',
      },
      {
        title: 'Worked Example 2: Ideal Step-Down Transformer',
        problem:
          'An ideal AC transformer has N_p = 1000 primary turns and N_s = 200 secondary turns connected to V_p = 240 V AC. Find secondary output V_s.',
        steps: [
          'Apply V_s = V_p × (N_s / N_p).',
          'V_s = 240 × (200 / 1000) = 240 × 0.20.',
        ],
        answer: 'V_s = 48 V AC (with idealized 100% power transfer I_s = 5 I_p).',
      },
    ],
    realWorldApplications: [
      'Electric power generators spin copper coils through magnetic fields to convert mechanical turbine work into AC grid electricity.',
      'Step-up transmission transformers raise grid voltage to reduce resistive I²R cable losses over long distances.',
      'MRI scanners use high-field superconducting magnets to align nuclear proton spins for non-invasive imaging.',
    ],
    commonMisconceptions: [
      {
        myth: 'A strong stationary magnet placed beside a closed wire coil continuously generates electric current.',
        reality: 'Only a CHANGING magnetic flux (relative motion, changing B, or rotating loop area) induces voltage; static flux gives ε = 0.',
      },
      {
        myth: 'Transformers step up power output as well as voltage.',
        reality: 'By energy conservation, V_p I_p ≥ V_s I_s: stepping voltage up reduces available current proportionally.',
      },
    ],
    keyTakeaways: [
      'Magnetic forces act perpendicular to charge motion (v × B), steering particles without changing speed.',
      'Changing magnetic flux through N loops induces emf proportional to ΔΦ/Δt and opposes the change.',
      'Electromagnetic fields form self-sustaining transverse waves (light, radio) propagating at c.',
    ],
    checkQuiz: [
      {
        question: 'Under what condition does an electron experience ZERO magnetic force inside a uniform magnetic field B?',
        options: [
          'When moving perpendicular to B',
          'When moving parallel to B or sitting stationary',
          'When entering at 45° to B',
          'Negative charges never feel magnetic force',
        ],
        correctIndex: 1,
        explanation: 'Since F = |q|vB sin θ, if v = 0 or θ = 0°/180° (parallel), magnetic force is zero.',
      },
      {
        question: 'Why must transformers operate on alternating current (AC) rather than steady battery DC?',
        options: [
          'DC electrons are too slow',
          'Only changing primary current creates the changing magnetic flux ΔΦ/Δt needed by Faraday’s law',
          'DC destroys iron cores',
          'Transformers only conduct ions',
        ],
        correctIndex: 1,
        explanation: 'Faraday’s law requires dΦ/dt ≠ 0; steady DC produces constant flux after startup, yielding zero secondary emf.',
      },
    ],
    modelNote:
      'Ideal transformer relations neglect copper winding resistance, eddy-current heating, and magnetic flux leakage outside the laminated core.',
    relatedSlugs: ['ohms-law-and-circuits', 'waves-optics-and-refraction', 'redox-reactions-and-electrochemistry'],
    relatedResources: [
      {
        title: 'Electromagnetic Wave (3D Model)',
        route: '/explorer-3d?model=phys-em-wave-3d',
        kind: '3D Model',
      },
      {
        title: 'DC Circuit Builder Workbench',
        route: '/simulations/circuits',
        kind: 'Simulation',
      },
      {
        title: 'Electrical Power Calculator',
        route: '/tools/calculators?subject=physics&calc=phys-electrical-power',
        kind: 'Calculator',
      },
    ],
  },
  {
    id: 'phys-thermodynamics',
    slug: 'heat-specific-heat-and-thermodynamics',
    subject: 'physics',
    categoryId: 'thermodynamics',
    categoryName: 'Thermodynamics',
    title: 'Thermal Physics & Laws of Thermodynamics',
    summary:
      'Connect molecular kinetic temperature, calorimetry (Q = mcΔT), First Law energy balance (ΔU = Q − W), and Second Law entropy limits on heat engines.',
    prerequisites: ['Ideal Gas Law & Kinetic Theory', 'Work, Energy & Linear Momentum'],
    explanation: [
      'Temperature quantifies the average translational kinetic energy of microscopic particles, measured on the absolute Kelvin scale (T(K) = T(°C) + 273.15). Heat (Q) is thermal energy transferred spontaneously between systems due to a temperature difference—not a substance stored statically inside an object.',
      'In calorimetry without phase transitions, absorbed or released heat raises temperature proportionally to mass and specific heat capacity (Q = mcΔT). During melting or boiling, added energy supplies latent heat (Q = mL) to break intermolecular bonds while temperature stays constant.',
      'The First Law of Thermodynamics expresses energy conservation: internal energy change ΔU = Q − W (where Q is heat added to the system and W is work done BY the system). The Second Law establishes directional irreversibility—total entropy never decreases in an isolated system, capping any heat engine between reservoirs T_H and T_C at the Carnot efficiency limit η_max = 1 − T_C/T_H.',
    ],
    difficulty: 'Higher Secondary',
    readingMinutes: 7,
    learningObjectives: [
      'Distinguish temperature, internal thermal energy U, and transient heat transfer Q.',
      'Calculate calorimetry heat using Q = mcΔT and latent phase-change heat Q = mL.',
      'Apply ΔU = Q − W and Kelvin Carnot efficiency limits to thermodynamic cycles.',
    ],
    keyDefinitions: [
      {
        term: 'Specific Heat Capacity (c)',
        definition:
          'Thermal energy required to raise the temperature of 1 kg of a substance by 1 K (water c ≈ 4184 J/(kg·K)).',
      },
      {
        term: 'First Law of Thermodynamics',
        definition:
          'Conservation of internal energy: net change ΔU equals heat supplied Q minus macroscopic work W done by the system.',
      },
      {
        term: 'Entropy (S)',
        definition:
          'State function measuring microscopic disorder/energy dispersal; total entropy rises during irreversible natural processes.',
      },
    ],
    equations: [
      {
        label: 'Sensible Calorimetry Heat',
        formula: 'Q = m · c · ΔT',
        formulaTex: String.raw`Q = m c \Delta T`,
        units: 'J (Q), kg (m), J/(kg·K) (c), K or °C (ΔT)',
        note: 'Applies when no phase change (melting/boiling) occurs across the interval ΔT.',
      },
      {
        label: 'First Law Energy Balance',
        formula: 'ΔU = Q − W',
        formulaTex: String.raw`\Delta U = Q - W`,
        units: 'J (joules)',
        note: 'Using the engineering sign convention where W > 0 denotes expansion work done by the gas.',
      },
      {
        label: 'Maximum Carnot Efficiency',
        formula: 'η_max = 1 − (T_C / T_H)',
        formulaTex: String.raw`\eta_{\max} = 1 - \frac{T_C}{T_H}`,
        units: 'dimensionless ratio (0–1), temperatures STRICTLY in Kelvin',
        note: '100% thermal-to-work efficiency is physically impossible unless T_C = 0 K.',
      },
    ],
    workedExamples: [
      {
        title: 'Worked Example 1: Water Calorimetry Heating',
        problem:
          'How much thermal energy Q is required to heat 2.0 kg of liquid water (c = 4184 J/(kg·K)) from 20 °C to 35 °C?',
        steps: [
          'Temperature interval ΔT = 35 − 20 = 15 °C = 15 K (kelvin and Celsius interval sizes match).',
          'Substitute into Q = m c ΔT = (2.0)(4184)(15) = 125,520 J.',
        ],
        answer: 'Q = 125,520 J (≈ 125.5 kJ).',
      },
      {
        title: 'Worked Example 2: Carnot Engine Upper Efficiency Limit',
        problem:
          'A steam turbine operates between a hot boiler at T_H = 600 K and condenser cooling at T_C = 300 K. Find its theoretical maximum Carnot efficiency.',
        steps: [
          'Verify both temperatures are in absolute Kelvin (600 K and 300 K).',
          'Apply η_max = 1 − (T_C / T_H) = 1 − (300 / 600) = 1 − 0.50.',
        ],
        answer: 'η_max = 0.50 (50%); at least half of Q_H must be rejected as waste heat.',
      },
    ],
    realWorldApplications: [
      'Water’s unusually high specific heat buffers coastal climates and cools automotive engines.',
      'Steam power plants and jet engines remain bounded below Carnot efficiency despite frictionless bearings.',
      'Heat pumps and refrigerators transfer heat from cold interiors to warmer surroundings by supplying compressor work W.',
    ],
    commonMisconceptions: [
      {
        myth: 'Carnot efficiency can be calculated directly using temperatures in °C.',
        reality: 'Ratios T_C/T_H require absolute Kelvin temperatures (K); using °C gives wrong or even division-by-zero values at 0 °C.',
      },
      {
        myth: 'Ice melting at 0 °C stops absorbing heat because its thermometer reading stays constant.',
        reality: 'Latent heat of fusion breaks crystalline hydrogen bonds isothermally without changing average kinetic temperature.',
      },
    ],
    keyTakeaways: [
      'Heat Q and work W are energy transfers; internal energy U and entropy S are thermodynamic state properties.',
      'Calorimetry requires adding latent mL whenever a phase boundary is crossed.',
      'Always convert °C to Kelvin (T + 273.15) before evaluating Carnot or ideal-gas ratios.',
    ],
    checkQuiz: [
      {
        question: 'An engine absorbs 400 J of heat and performs 150 J of expansion work. What is the change in internal energy ΔU?',
        options: ['+550 J', '+250 J', '−250 J', '+150 J'],
        correctIndex: 1,
        explanation: 'By the First Law ΔU = Q − W = +400 J − 150 J = +250 J.',
      },
      {
        question: 'Why must a heat engine always reject some waste heat Q_C to a cold sink?',
        options: [
          'Pipes always leak metal heat',
          'Second Law entropy constraints forbid converting 100% of heat cyclically into work',
          'Specific heat of steam is negative',
          'First Law forbids work output',
        ],
        correctIndex: 1,
        explanation: 'Completing a cyclic engine requires rejecting enough heat to prevent net decrease in total entropy (Kelvin–Planck statement).',
      },
    ],
    modelNote:
      'Ideal Carnot efficiency assumes quasi-static reversible isothermal and adiabatic steps; real combustion engines achieve lower efficiencies due to friction, finite heat-transfer rates, and turbulence.',
    relatedSlugs: ['ideal-gas-law-and-thermodynamics', 'work-energy-and-momentum', 'chemical-equilibrium-and-le-chatelier'],
    relatedResources: [
      {
        title: 'Ideal Gas Law Calculator',
        route: '/tools/calculators?subject=chemistry&calc=chem-gas-laws',
        kind: 'Calculator',
      },
      {
        title: 'Mechanical Energy Calculator',
        route: '/tools/calculators?subject=physics&calc=phys-energy',
        kind: 'Calculator',
      },
      {
        title: 'Thermochemistry in Reaction Lab',
        route: '/simulations/reactions',
        kind: 'Simulation',
      },
    ],
  },
];
