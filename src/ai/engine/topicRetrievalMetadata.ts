import type { KeyDefinition } from '../../types/science';

export interface TopicRetrievalMetadata {
  keyDefinitions: KeyDefinition[];
  equations: string[];
  modelNote?: string;
  explanationKeywords: string;
}

/**
 * Compact AI retrieval metadata keyed by topic ID (definitions, top equations,
 * model note, and deduplicated explanation vocabulary) so knowledgeRetriever.ts
 * avoids importing full lesson prose, worked examples, and quizzes from topics.ts.
 */
export const TOPIC_RETRIEVAL_METADATA: Record<string, TopicRetrievalMetadata> = {
  "bio-cell-structure": {
    "keyDefinitions": [
      {
        "term": "Organelle",
        "definition": "A specialized intracellular structure performing a distinct biochemical function within a cell."
      },
      {
        "term": "Nucleoid",
        "definition": "An irregular, non-membrane-bound region in prokaryotes containing the primary circular DNA molecule."
      },
      {
        "term": "Endosymbiosis",
        "definition": "Evolutionary origin of mitochondria and chloroplasts from ancestral engulfed prokaryotes."
      }
    ],
    "equations": [
      "Optical Magnification: M = Image Size / Actual Size (× (dimensionless))",
      "Surface-Area-to-Volume Ratio (Sphere): SA / V = 3 / r (m⁻¹ (or µm⁻¹))"
    ],
    "modelNote": "Textbook organelle diagrams illustrate generalized idealized cells; real cells vary widely in organelle density depending on tissue specialization.",
    "explanationKeywords": "all living organisms composed cells smallest units capable independent metabolism reproduction modern cell theory establishes that arise pre existing carry hereditary information dna prokaryotic bacteria archaea lack membrane enclosed nucleus their circular chromosome resides nucleoid region alongside 70s ribosomes surrounding wall eukaryotic animals plants fungi protists partition biochemical processes specialized bound organelles including mitochondria endoplasmic reticulum golgi apparatus lysosomes algae chloroplasts"
  },
  "bio-dna-central-dogma": {
    "keyDefinitions": [
      {
        "term": "Codon",
        "definition": "A sequence of three consecutive mRNA nucleotides specifying a particular amino acid or stop signal."
      },
      {
        "term": "RNA Polymerase",
        "definition": "Enzyme that synthesizes an RNA transcript complementary to a DNA template strand."
      },
      {
        "term": "Semi-conservative Replication",
        "definition": "Replication mechanism in which each daughter DNA molecule retains one parental strand."
      }
    ],
    "equations": [
      "Chargaff Pairing Constraint: %A = %T,   %G = %C,   %A + %G = 50% (mol %)"
    ],
    "modelNote": "This summary presents the core canonical pathway; eukaryotic gene expression also involves splicing, chromatin remodeling, and post-translational modification.",
    "explanationKeywords": "deoxyribonucleic acid dna stores genetic information antiparallel nucleotide strands stabilized complementary base pairing adenine pairs thymine via two hydrogen bonds cytosine guanine three during semi conservative replication helicase unwinds double helix polymerase synthesizes new strand direction yielding helices each containing one original gene expression follows central dogma rna transcribes messenger mrna using uracil instead ribosomes translate codons polypeptide chains transfer trna anticodons"
  },
  "bio-cellular-respiration": {
    "keyDefinitions": [
      {
        "term": "ATP (Adenosine Triphosphate)",
        "definition": "Primary energy currency of the cell, releasing free energy upon hydrolysis to ADP and Pᵢ."
      },
      {
        "term": "Chemiosmosis",
        "definition": "ATP synthesis driven by a proton (H⁺) electrochemical gradient across a membrane."
      }
    ],
    "equations": [
      "Overall Aerobic Respiration Summary: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + Energy (ATP + heat) (mol)"
    ],
    "modelNote": "ATP yield figures (~30–32 ATP) are modern physiological estimates rather than fixed stoichiometric constants.",
    "explanationKeywords": "cellular respiration oxidizes glucose carbon dioxide water while conserving free energy adenosine triphosphate atp glycolysis occurs cytosol without oxygen converting one two pyruvate molecules net yield nadh aerobic eukaryotes enters mitochondrial matrix forms acetyl coa krebs citric acid cycle generating fadh2 those electron carriers power proton pumping across inner membrane so synthase produces bulk 30 32 total per typical mammalian estimates"
  },
  "bio-photosynthesis": {
    "keyDefinitions": [
      {
        "term": "RuBisCO",
        "definition": "Ribulose-1,5-bisphosphate carboxylase-oxygenase, catalyzing carbon fixation in the Calvin cycle."
      },
      {
        "term": "Photolysis",
        "definition": "Light-driven splitting of water molecules at Photosystem II releasing O₂, protons, and electrons."
      }
    ],
    "equations": [
      "Net Photosynthesis Equation: 6 CO₂ + 6 H₂O + Light → C₆H₁₂O₆ + 6 O₂ (mol)"
    ],
    "explanationKeywords": "oxygenic photosynthesis plants algae cyanobacteria converts light energy water atmospheric co2 carbohydrates molecular oxygen dependent reactions inside thylakoid membranes split h2o release o2 generate atp nadph surrounding chloroplast stroma calvin cycle uses rubisco fix onto rubp consuming synthesize glyceraldehyde phosphate g3p"
  },
  "bio-mendelian-genetics": {
    "keyDefinitions": [
      {
        "term": "Allele",
        "definition": "An alternative molecular form of a gene located at a specific chromosomal locus."
      },
      {
        "term": "Hardy-Weinberg Equilibrium",
        "definition": "Null model describing constant allele and genotype frequencies in the absence of evolutionary forces."
      }
    ],
    "equations": [
      "Hardy-Weinberg Equations: p + q = 1,   p² + 2pq + q² = 1 (frequency (0–1))"
    ],
    "explanationKeywords": "diploid organisms inherit two copies alleles each autosomal gene one parent gregor mendel law segregation states that allele pairs separate during gamete formation meiosis so carries per locus independent assortment genes different chromosomes far apart same chromosome assort independently metaphase"
  },
  "bio-human-circulatory": {
    "keyDefinitions": [
      {
        "term": "Cardiac Output",
        "definition": "Volume of blood pumped by each ventricle per minute, equal to heart rate × stroke volume."
      },
      {
        "term": "Alveoli",
        "definition": "Microscopic air sacs in the lungs specialized for rapid O₂/CO₂ diffusion."
      }
    ],
    "equations": [
      "Cardiac Output: CO = HR × SV (L/min (HR in beats/min, SV in L/beat))"
    ],
    "explanationKeywords": "human cardiovascular system uses four chambered heart driving two loops pulmonary circuit right ventricle lungs left atrium systemic body tissues thin alveolar membranes dense capillary beds allow passive diffusion o2 blood co2 air down their partial pressure gradients"
  },
  "bio-nervous-endocrine": {
    "keyDefinitions": [
      {
        "term": "Synapse",
        "definition": "Junction where an axon terminal communicates with another neuron or effector cell."
      },
      {
        "term": "Negative Feedback",
        "definition": "Regulatory loop where a physiological response counteracts the initial stimulus."
      }
    ],
    "equations": [],
    "explanationKeywords": "homeostasis relies two complementary control networks nervous system sends rapid millisecond action potentials along axons neurotransmitters across synapses whereas endocrine secretes hormones bloodstream sustained systemic regulation negative feedback loops such as insulin glucagon blood glucose hypothalamic pituitary thyroid signaling stabilize internal physiological variables"
  },
  "chem-atomic-bonding": {
    "keyDefinitions": [
      {
        "term": "Electronegativity",
        "definition": "A measure of an atom’s tendency to attract shared bonding electrons toward itself."
      },
      {
        "term": "Valence Electrons",
        "definition": "Electrons in the outermost principal energy shell available for bond formation."
      }
    ],
    "equations": [
      "Mass Number Relation: A = Z + N (nucleon count (dimensionless))"
    ],
    "modelNote": "Bond-type thresholds (e.g., ΔEN ≈ 1.7–2.0) are useful rules of thumb; real bonds exist on a continuous spectrum.",
    "explanationKeywords": "atoms consist dense positively charged nucleus protons neutrons surrounded electrons occupying quantized orbitals chemical reactivity governed primarily outermost valence interact large electronegativity differences favor electron transfer electrostatic attraction ionic bonding nacl smaller shared pairs covalent h2o ch4 while delocalized bind metal cations metallic lattices"
  },
  "chem-stoichiometry-mole": {
    "keyDefinitions": [
      {
        "term": "Molar Mass (M)",
        "definition": "Mass of one mole of a substance, expressed in g/mol (or kg/mol in strict SI)."
      },
      {
        "term": "Limiting Reagent",
        "definition": "The reactant completely consumed first, determining the maximum theoretical product yield."
      }
    ],
    "equations": [
      "Moles from Mass: n = m / M (mol (m in g, M in g/mol))",
      "Molarity & Dilution: c = n / V,   C₁V₁ = C₂V₂ (mol/L, L)"
    ],
    "explanationKeywords": "because atoms molecules extraordinarily small chemistry counts entities moles one mole contains exactly 02214076 1023 elementary avogadro constant balanced chemical equations express molar ratios between reactants products conserving every element atom count comparing available divided stoichiometric coefficients identifies limiting reagent that caps maximum theoretical product yield"
  },
  "chem-acids-bases-ph": {
    "keyDefinitions": [
      {
        "term": "pH",
        "definition": "Negative base-10 logarithm of hydrogen ion activity (approximated by molar concentration [H⁺] in dilute solutions)."
      },
      {
        "term": "Conjugate Base",
        "definition": "Species remaining after a Brønsted-Lowry acid donates a proton."
      }
    ],
    "equations": [
      "pH & Water Autoionization (25 °C): pH = −log₁₀[H⁺],   pH + pOH = 14.00 (dimensionless)"
    ],
    "explanationKeywords": "br nsted lowry model acid proton h+ donor base acceptor aqueous solution protons associate water molecules form hydronium ions h3o+ pure undergoes slight autoionization ion product kw oh 10 14 25 298 15 because hydrogen concentrations span many orders magnitude acidity measured logarithmic ph scale"
  },
  "chem-gas-laws": {
    "keyDefinitions": [
      {
        "term": "Ideal Gas",
        "definition": "Theoretical gas composed of point particles with negligible volume and no intermolecular forces except elastic collisions."
      }
    ],
    "equations": [
      "Ideal Gas Law: PV = nRT   (R = 8.314 J·mol⁻¹·K⁻¹) (P in Pa, V in m³, n in mol, T in K)"
    ],
    "modelNote": "The ideal gas equation neglects finite molecular volume and intermolecular attractions; van der Waals corrections are required at high pressure.",
    "explanationKeywords": "macroscopic state dilute gas described pressure volume amount substance absolute thermodynamic temperature kelvin combining boyle charles avogadro empirical laws yields ideal equation pv nrt 31446 mol"
  },
  "phys-newtons-laws": {
    "keyDefinitions": [
      {
        "term": "Inertia",
        "definition": "Resistance of any physical object to a change in its state of velocity, quantified by mass."
      },
      {
        "term": "Newton (N)",
        "definition": "SI unit of force equal to 1 kg·m/s²."
      }
    ],
    "equations": [
      "Newton’s Second Law (Constant Mass): ∑F = m · a (N (kg·m/s²))",
      "Universal Gravitation: F = G · (m₁m₂) / r² (N (G ≈ 6.6743 × 10⁻¹¹ N·m²/kg²))"
    ],
    "modelNote": "Newtonian mechanics applies accurately when speeds are much less than c (speed of light) and scales exceed atomic wavelengths.",
    "explanationKeywords": "sir isaac newton three laws form foundation classical mechanics macroscopic objects moving far below speed light first law inertia object remains rest uniform straight line motion unless acted upon nonzero net external force second acceleration directly proportional inversely mass ma third whenever body exerts equal magnitude opposite direction"
  },
  "phys-ohms-law": {
    "keyDefinitions": [
      {
        "term": "Resistance (R)",
        "definition": "Opposition to steady electric current, measured in ohms (Ω = V/A)."
      },
      {
        "term": "Electrical Power (P)",
        "definition": "Rate of electrical energy transfer or dissipation, measured in watts (W = J/s)."
      }
    ],
    "equations": [
      "Ohm’s Law & Power: V = I · R,   P = V · I = I²R (V (volts), I (amperes), R (ohms), P (watts))",
      "Series & Parallel Resistance: R_series = ∑Rᵢ,   1 / R_parallel = ∑(1 / Rᵢ) (Ω)"
    ],
    "explanationKeywords": "electric current measures rate flow charge driven potential difference voltage volts ohmic conductors constant temperature proportional ir series circuit same flows through every component resistances add directly eq r1 r2 parallel branch shares reciprocal"
  },
  "phys-optics-waves": {
    "keyDefinitions": [
      {
        "term": "Refractive Index (n)",
        "definition": "Ratio of the speed of light in vacuum (c) to its phase speed in a medium (v)."
      }
    ],
    "equations": [
      "Wave Speed & Snell’s Law: v = f · λ,   n₁ sin θ₁ = n₂ sin θ₂ (v (m/s), f (Hz), λ (m))",
      "Thin Lens Formula: 1 / f = 1 / d₀ + 1 / dᵢ (m or cm)"
    ],
    "explanationKeywords": "waves transfer energy momentum without net transport medium matter wave speed equals frequency multiplied wavelength light crosses boundary between media different refractive indices its change while remains constant bending ray according snell law curved lenses exploit refraction converge diverge rays"
  },
  "phys-work-energy": {
    "keyDefinitions": [
      {
        "term": "Joule (J)",
        "definition": "SI unit of work and energy equal to 1 N·m = 1 kg·m²/s²."
      }
    ],
    "equations": [
      "Kinetic & Gravitational Potential Energy: KE = ½mv²,   PE_g = mgh (J (joules))",
      "Linear Momentum: p = m · v (kg·m/s)"
    ],
    "explanationKeywords": "mechanical work transfers energy force causes displacement fd cos theorem net equals change kinetic mv2 isolated system no external impulse total linear momentum mv conserved both elastic inelastic collisions whereas only"
  },
  "bio-cell-division": {
    "keyDefinitions": [
      {
        "term": "Diploid (2n) vs Haploid (n)",
        "definition": "Diploid cells carry two homologous sets of chromosomes (one from each parent; 2n = 46 in humans), whereas haploid gametes carry a single set (n = 23)."
      },
      {
        "term": "Sister Chromatids",
        "definition": "Two identical DNA copies synthesized during S phase and joined at a shared centromere until anaphase separation."
      },
      {
        "term": "Crossing Over (Synapsis)",
        "definition": "Reciprocal exchange of chromatid segments between non-sister chromatids of homologous chromosomes during Prophase I."
      }
    ],
    "equations": [
      "Exponential Cell Doubling: N(t) = N₀ · 2^(t / g) (cells (N), hours or min (t, g))",
      "Independent Assortment Combinations: Combinations = 2ⁿ (distinct chromosomal sets)"
    ],
    "modelNote": "Idealized cell-cycle timelines represent rapidly dividing model cells; differentiated neurons or cardiomyocytes may remain quiescent in G₀ indefinitely.",
    "explanationKeywords": "multicellular organisms grow repair damaged tissues reproduce through regulated nuclear cytoplasmic division during interphase g1 g2 phases eukaryotic cell grows duplicates all chromosomal dna phase joined sister chromatids verifies integrity spindle checkpoints before entering mitosis preserves ploidy 2n across prophase metaphase anaphase telophase followed cytokinesis yielding two genetically identical diploid daughter cells tissue maintenance asexual growth meiosis carries out one round replication sequential divisions ii produce four distinct haploid gametes homologous chromosome pairing crossing over plus independent assortment generate genetic variation essential sexual reproduction"
  },
  "bio-biomolecules-enzymes": {
    "keyDefinitions": [
      {
        "term": "Active Site & Induced Fit",
        "definition": "The enzyme pocket where substrate binds, accompanied by a subtle conformational shift that strains substrate bonds toward the transition state."
      },
      {
        "term": "Activation Energy (E_a)",
        "definition": "Minimum energy barrier colliding reactant molecules must overcome to reach the transition state and form products."
      },
      {
        "term": "Denaturation",
        "definition": "Loss of a protein’s native tertiary/quaternary 3D structure (and catalytic activity) caused by excessive heat, extreme pH, or chaotropes."
      }
    ],
    "equations": [
      "Michaelis-Menten Kinetics: v₀ = (V_max · [S]) / (K_m + [S]) (mol·L⁻¹·s⁻¹ (v₀, V_max), mol·L⁻¹ (K_m, [S]))",
      "ATP Hydrolysis Standard Free Energy: ATP + H₂O → ADP + Pᵢ  (ΔG°′ ≈ −30.5 kJ/mol) (kJ/mol)"
    ],
    "modelNote": "Simple Michaelis-Menten curves assume steady-state single-substrate binding without allosteric cooperativity; multi-subunit enzymes like hemoglobin/PFK-1 exhibit sigmoidal kinetics.",
    "explanationKeywords": "living cells assemble four major biomolecule families smaller monomers via condensation dehydration synthesis carbohydrates monosaccharides linked fuels structural cellulose lipids hydrophobic glycerol fatty acid esters forming bilayers dense energy stores proteins amino polypeptides folding 3d functional conformations nucleic acids nucleotide polymers storing transmitting genetic code enzymes biological catalysts mostly globular that accelerate biochemical reactions binding substrates geometrically chemically complementary active site induced fit stabilizing transition state lowering activation barrier dramatically raises reaction rate without altering overall thermodynamic consumed velocity rises temperature up optimum before non covalent hydrogen bonds interactions unravel denaturation extremes ph alter side chain ionization reducing substrate affinity catalytic turnover"
  },
  "chem-periodic-trends": {
    "keyDefinitions": [
      {
        "term": "Effective Nuclear Charge (Z_eff)",
        "definition": "Net positive pull experienced by an outer valence electron after subtracting inner-shell shielding (S) from total protons (Z)."
      },
      {
        "term": "First Ionization Energy (IE₁)",
        "definition": "Minimum energy required to remove one mole of electrons from neutral gaseous atoms to form +1 gaseous cations."
      },
      {
        "term": "Electronegativity",
        "definition": "A dimensionless measure (Pauling scale, F = 3.98) of an atom’s tendency to attract shared bonding electrons toward itself."
      }
    ],
    "equations": [
      "Effective Nuclear Charge (Core Estimate): Z_eff ≈ Z − S (dimensionless nuclear charge units)",
      "First Ionization Process: X(g) + IE₁ → X⁺(g) + e⁻ (kJ/mol (or eV per atom))"
    ],
    "modelNote": "Orbital filling rules (Madeling/Aufbau order) have well-known transition-metal and f-block exceptions such as Cr ([Ar]3d⁵4s¹) and Cu ([Ar]3d¹⁰4s¹) due to d-subshell stability.",
    "explanationKeywords": "elements periodic table ordered increasing atomic number placing matching valence electron configurations vertical groups parallel chemical reactivity electrons fill orbitals order energy following aufbau principle pauli exclusion maximum two opposite spin per orbital hund rule across period left right protons added nucleus while enter same principal shell minimal extra shielding effective nuclear charge eff stronger inward attraction contracts radius elevates first ionization pauling electronegativity descending group adds entire new higher expanding despite rising because core inner shells shield effectively consequently removing outermost requires less down"
  },
  "chem-chemical-equilibrium": {
    "keyDefinitions": [
      {
        "term": "Dynamic Equilibrium",
        "definition": "State in a closed reversible system where forward and reverse reaction rates are equal and net concentrations stay constant."
      },
      {
        "term": "Reaction Quotient (Q)",
        "definition": "Mass-action ratio evaluated using current reactant and product concentrations at any moment to compare against K."
      },
      {
        "term": "Le Chatelier’s Principle",
        "definition": "Qualitative rule predicting that an equilibrated system shifts away from added stress in concentration, gas pressure, or heat."
      }
    ],
    "equations": [
      "Concentration Equilibrium Constant: K_c = ([C]^c [D]^d) / ([A]^a [B]^b) (conventionally dimensionless (activity basis))",
      "Gas-Phase Relationship (K_p vs K_c): K_p = K_c (RT)^(Δn_gas) (R = 0.08206 L·atm/(mol·K), T in K)"
    ],
    "modelNote": "Elementary K_c expressions replace chemical activities with molar concentrations; concentrated ionic solutions (>0.1 M) deviate due to ion-pairing activity coefficients < 1.",
    "explanationKeywords": "many chemical reactions reversible reactants convert products forward rate while simultaneously recombine reverse dynamic equilibrium reached so macroscopic concentrations remain constant even though microscopic continue general balanced reaction aa bb cc dd equals evaluated molarities omitting pure solids liquids whose activities comparing instantaneous quotient against predicts direction dominates le chatelier principle states that stress concentration change volume pressure gases temperature shift perturbs system shifts partially counteracts crucially only alters numerical value adding catalyst speeds up attainment equally both directions without shifting position"
  },
  "chem-electrochemistry": {
    "keyDefinitions": [
      {
        "term": "Anode & Cathode",
        "definition": "Electrode where oxidation occurs (Anode) vs electrode where reduction occurs (Cathode) in every electrochemical cell."
      },
      {
        "term": "Standard Cell Potential (E°_cell)",
        "definition": "Open-circuit potential difference (in volts) between cathode and anode under standard 1 M, 1 atm, 298 K conditions."
      },
      {
        "term": "Oxidizing vs Reducing Agent",
        "definition": "The oxidizing agent accepts electrons and is itself reduced; the reducing agent donates electrons and is itself oxidized."
      }
    ],
    "equations": [
      "Standard Cell Potential: E°_cell = E°_cathode − E°_anode (V (volts = J/C))",
      "Gibbs Free Energy Connection: ΔG° = −n · F · E°_cell (J/mol (n mol e⁻, F = 96,485 C/mol))"
    ],
    "modelNote": "Non-standard concentrations shift cell voltage according to the Nernst equation (E = E° − (RT/nF) ln Q) rather than remaining fixed at E°.",
    "explanationKeywords": "oxidation reduction redox reactions transfer electrons between chemical species corresponds electron loss increase state whereas gain decrease both always occur together because lost reducing agent must accepted oxidizing galvanic voltaic spontaneous cell electrolytic driven external voltage cells takes place anode cathode salt bridge completes internal ionic circuit maintains electrical neutrality without letting bulk solutions mix freely standard potential combines potentials measured relative hydrogen electrode 298 atm positive confirms reaction converting free energy directly work"
  },
  "chem-organic-fundamentals": {
    "keyDefinitions": [
      {
        "term": "Functional Group",
        "definition": "Specific atom or bonded cluster (such as –OH, –COOH, –NH₂) conferring predictable chemical behavior onto a carbon skeleton."
      },
      {
        "term": "Structural (Constitutional) Isomers",
        "definition": "Molecules sharing the same molecular formula (e.g., C₄H₁₀) whose atoms are bonded in different connectivity orders."
      },
      {
        "term": "Aromatic Delocalization",
        "definition": "Sharing of conjugated π electrons around a planar cyclic ring (such as benzene, C₆H₆), granting extra resonance stability."
      }
    ],
    "equations": [
      "Acyclic Alkane General Formula: CₙH₂ₙ₊₂ (integer carbon count n ≥ 1)",
      "Complete Hydrocarbon Combustion: CₓHᵧ + (x + y/4) O₂ → x CO₂ + (y/2) H₂O (stoichiometric molar ratio)"
    ],
    "modelNote": "Skeletal line-angle drawings omit explicit hydrogens attached to carbons for clarity; every carbon vertex is understood to carry enough hydrogens to complete four bonds.",
    "explanationKeywords": "organic chemistry studies carbon based molecules whose extraordinary diversity stems ability form four stable covalent bonds tetravalency link chains branched skeletons rings multiple hydrogen oxygen nitrogen halogens hydrocarbons contain strictly saturated alkanes general formula h2 sp3 tetrahedral 109 geometry such as methane ch4 single whereas alkenes double alkynes triple conjugated aromatic like benzene c6h6 delocalized electrons unsaturated functional groups replace bond characteristic heteroatom motifs that dictate physical boiling points chemical reactivity including hydroxyl alcohols oh ethanol carbonyl aldehydes ketones weakly acidic carboxyl cooh acetic acid ch3cooh"
  },
  "phys-units-kinematics": {
    "keyDefinitions": [
      {
        "term": "Scalar vs Vector Quantity",
        "definition": "Scalars possess magnitude only (speed, mass, time); vectors require both magnitude and direction (displacement, velocity, acceleration)."
      },
      {
        "term": "Instantaneous Acceleration",
        "definition": "Rate of change of velocity vector with time (a = dv/dt), expressed in SI units m/s²."
      },
      {
        "term": "Dimensional Homogeneity",
        "definition": "Every valid physical equation must carry matching physical dimensions (e.g., [L], [M], [T]) on both sides of the equals sign."
      }
    ],
    "equations": [
      "Velocity–Time Kinematics: v = u + a · t (m/s (v, u), m/s² (a), s (t))",
      "Displacement–Time Kinematics: s = u·t + ½ · a · t² (m (s), m/s (u), m/s² (a), s (t))"
    ],
    "modelNote": "Idealized projectile equations neglect aerodynamic drag, wind, Magnus lift, and Earth curvature; real atmospheric ranges are shorter.",
    "explanationKeywords": "quantitative physics begins consistent measurement international system units si metre length kilogram kg mass second time ampere electric current checking dimensional consistency ensures both sides equation share identical physical before plugging numbers kinematics describes motion geometrically without referencing forces displacement velocity vectors carrying direction whereas distance speed non negative scalars acceleration stays constant along straight line evolves linearly position changes quadratically idealized two projectile air resistance horizontal v0 cos while vertical accelerates downward 81 s2 because components independent except shared flight parabolic trajectories follow cleanly"
  },
  "phys-waves-sound": {
    "keyDefinitions": [
      {
        "term": "Simple Harmonic Motion (SHM)",
        "definition": "Oscillatory motion where acceleration is directly proportional to displacement from equilibrium and directed oppositely toward equilibrium."
      },
      {
        "term": "Longitudinal vs Transverse Wave",
        "definition": "Medium oscillation occurs parallel to energy travel in longitudinal waves (sound) vs perpendicular in transverse waves (stretched strings)."
      },
      {
        "term": "Principle of Superposition",
        "definition": "Net displacement at any point where two or more waves overlap equals the algebraic sum of their individual displacements."
      }
    ],
    "equations": [
      "Wave Speed Equation: v = f · λ (m/s (v), Hz (f), m (λ))",
      "Simple Pendulum Period (Small Angle): T = 2π √(L / g) (s (T), m (L), m/s² (g))"
    ],
    "modelNote": "Linear wave equations assume small-amplitude elastic restoring forces; extreme shock waves or finite-amplitude pendulums exhibit nonlinear frequency shifts.",
    "explanationKeywords": "simple harmonic motion shm occurs whenever restoring force directly proportional opposite displacement equilibrium kx ideal spring small angle pendulum 10 period depends only length local gravity remaining independent bob mass mechanical waves transport energy momentum through elastic medium without net matter transverse vibrating strings particles oscillate perpendicular propagation longitudinal sound air molecules parallel wave travel alternating compressions rarefactions speed properties stiffness density tension linear whereas frequency fixed source wavelength therefore satisfies two coherent overlap their displacements sum linearly superposition creating constructive interference phase destructive nodal cancellation out"
  },
  "phys-magnetism-induction": {
    "keyDefinitions": [
      {
        "term": "Tesla (T)",
        "definition": "SI unit of magnetic flux density equal to 1 N/(A·m) or 1 Wb/m²."
      },
      {
        "term": "Magnetic Flux (Φ_B)",
        "definition": "Measure of total magnetic field lines passing perpendicularly through an area A: Φ_B = B A cos θ (in webers, Wb)."
      },
      {
        "term": "Lenz’s Law",
        "definition": "Direction of any magnetically induced current creates a secondary field opposing the change in external magnetic flux."
      }
    ],
    "equations": [
      "Magnetic Force on Moving Charge: F = |q| · v · B · sin θ (N (F), C (q), m/s (v), T (B))",
      "Faraday–Lenz Law of Induction: ε = −N · (ΔΦ_B / Δt) (V (ε), Wb (Φ_B = B A cos θ), s (Δt))"
    ],
    "modelNote": "Ideal transformer relations neglect copper winding resistance, eddy-current heating, and magnetic flux leakage outside the laminated core.",
    "explanationKeywords": "magnetic fields measured tesla exert forces exclusively moving electric charges current carrying conductors lorentz force qvb sin acts perpendicular both particle velocity field performing zero work while curving charged particles circular helical paths currents generate surrounding such as concentric loops around wire uniform internal inside solenoid demonstrating that electricity magnetism unified components electromagnetism faraday law establishes changing flux ba cos through closed conducting loop induces electromotive emf lenz captures energy conservation via minus sign induced always flows direction producing opposes change created it"
  },
  "phys-thermodynamics": {
    "keyDefinitions": [
      {
        "term": "Specific Heat Capacity (c)",
        "definition": "Thermal energy required to raise the temperature of 1 kg of a substance by 1 K (water c ≈ 4184 J/(kg·K))."
      },
      {
        "term": "First Law of Thermodynamics",
        "definition": "Conservation of internal energy: net change ΔU equals heat supplied Q minus macroscopic work W done by the system."
      },
      {
        "term": "Entropy (S)",
        "definition": "State function measuring microscopic disorder/energy dispersal; total entropy rises during irreversible natural processes."
      }
    ],
    "equations": [
      "Sensible Calorimetry Heat: Q = m · c · ΔT (J (Q), kg (m), J/(kg·K) (c), K or °C (ΔT))",
      "First Law Energy Balance: ΔU = Q − W (J (joules))"
    ],
    "modelNote": "Ideal Carnot efficiency assumes quasi-static reversible isothermal and adiabatic steps; real combustion engines achieve lower efficiencies due to friction, finite heat-transfer rates, and turbulence.",
    "explanationKeywords": "temperature quantifies average translational kinetic energy microscopic particles measured absolute kelvin scale 273 15 heat thermal transferred spontaneously between systems due difference not substance stored statically inside object calorimetry without phase transitions absorbed released raises proportionally mass specific capacity mc during melting boiling added supplies latent ml break intermolecular bonds while stays constant first law thermodynamics expresses conservation internal change system work done second establishes directional irreversibility total entropy never decreases isolated capping any engine reservoirs carnot efficiency limit max"
  }
};
