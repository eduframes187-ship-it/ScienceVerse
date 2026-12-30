import type { PathwayMetadata } from './pathwaySchema.ts';

/**
 * Lightweight metadata for all 40 biological pathways (names, categories,
 * equations, stages, enzyme names, and metabolites without 3D scene coordinates or quiz data).
 * Strictly synchronized with ADVANCED_PATHWAYS via parity tests.
 */
export const PATHWAY_METADATA: PathwayMetadata[] = [
  {
    "id": "cellular-respiration-3d",
    "catalogNumber": 0,
    "name": "Cellular Respiration (Integrated 5-Stage Showcase)",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "C₆H₁₂O₆ + 6 O₂ + ~30–32 ADP + ~30–32 Pᵢ → 6 CO₂ + 6 H₂O + ~30–32 ATP",
    "biologicalImportance": "Captures free energy from glucose oxidation into proton-motive force and ATP across cytosol and mitochondrion to power cellular work, ion gradients, and biosynthesis.",
    "simplificationScope": "Spatial organelle compartments combine cytoplasm outside the mitochondrial outer membrane with cut-away matrix and cristae complexes. Atomic electron clouds and dynamic enzyme conformational flaps are represented via colour-coded molecular clusters and mechanical subunits.",
    "stageCount": 5,
    "reactionCount": 14,
    "stages": [
      {
        "name": "1. Glycolysis (10 Steps)",
        "summary": "Cleaves 6-carbon glucose into two 3-carbon pyruvate molecules with a net yield of 2 ATP and 2 NADH."
      },
      {
        "name": "2. Pyruvate Oxidation",
        "summary": "PDH complex decarboxylates pyruvate, forming 2 Acetyl-CoA, 2 CO₂, and 2 NADH."
      },
      {
        "name": "3. Krebs Cycle (8 Steps)",
        "summary": "Cyclically oxidizes Acetyl-CoA to CO₂, generating 6 NADH, 2 FADH₂, and 2 GTP per glucose."
      },
      {
        "name": "4. Electron Transport Chain",
        "summary": "Transfers e⁻ along Complexes I–IV to O₂ (forming H₂O) while pumping H⁺ into intermembrane space."
      },
      {
        "name": "5. Chemiosmotic ATP Synthesis",
        "summary": "Proton influx rotates F₀ c-ring and γ-shaft inside F₁ α₃β₃, synthesizing ~26–28 ATP."
      }
    ],
    "enzymeNames": [
      "Hexokinase",
      "Phosphofructokinase-1 (PFK-1)",
      "Fructose-1,6-BP Aldolase & TPI",
      "GAPDH & Phosphoglycerate Kinase",
      "Mutase, Enolase & Pyruvate Kinase",
      "Pyruvate Dehydrogenase Complex (PDH)",
      "Citrate Synthase & Aconitase",
      "Isocitrate & α-KG Dehydrogenases",
      "Succinyl-CoA Synthetase",
      "Fumarase & Malate Dehydrogenase",
      "Complex I (NADH Dehydrogenase)",
      "Complex II (Succinate Dehydrogenase)",
      "Complex III (Cytochrome bc₁)",
      "Complex IV (Cytochrome c Oxidase)",
      "F₀F₁ ATP Synthase"
    ],
    "metabolites": [
      {
        "name": "D-Glucose",
        "formula": "C₆H₁₂O₆"
      },
      {
        "name": "Glucose-6-phosphate",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "Fructose-6-phosphate",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "Fructose-1,6-bisphosphate",
        "formula": "C₆H₁₀O₁₂P₂⁴⁻"
      },
      {
        "name": "Dihydroxyacetone phosphate",
        "formula": "C₃H₅O₆P²⁻"
      },
      {
        "name": "Glyceraldehyde-3-phosphate",
        "formula": "C₃H₅O₆P²⁻"
      },
      {
        "name": "1,3-Bisphosphoglycerate",
        "formula": "C₃H₄O₁₀P₂⁴⁻"
      },
      {
        "name": "3-Phosphoglycerate",
        "formula": "C₃H₄O₇P³⁻"
      },
      {
        "name": "2-Phosphoglycerate",
        "formula": "C₃H₄O₇P³⁻"
      },
      {
        "name": "Phosphoenolpyruvate",
        "formula": "C₃H₂O₆P³⁻"
      },
      {
        "name": "Pyruvate (×2)",
        "formula": "C₃H₃O₃⁻"
      },
      {
        "name": "Acetyl-CoA (×2)",
        "formula": "C₂₃H₃₈N₇O₁₇P₃S"
      },
      {
        "name": "Citrate",
        "formula": "C₆H₅O₇³⁻"
      },
      {
        "name": "Isocitrate",
        "formula": "C₆H₅O₇³⁻"
      },
      {
        "name": "α-Ketoglutarate",
        "formula": "C₅H₄O₅²⁻"
      },
      {
        "name": "Succinyl-CoA",
        "formula": "C₂₅H₄₀N₇O₁₉P₃S"
      },
      {
        "name": "Succinate",
        "formula": "C₄H₄O₄²⁻"
      },
      {
        "name": "Fumarate",
        "formula": "C₄H₂O₄²⁻"
      },
      {
        "name": "L-Malate",
        "formula": "C₄H₄O₅²⁻"
      },
      {
        "name": "Oxaloacetate",
        "formula": "C₄H₂O₅²⁻"
      },
      {
        "name": "NADH (Reduced Carrier)",
        "formula": "C₂₁H₂₉N₇O₁₄P₂"
      },
      {
        "name": "FADH₂ (Bound Flavin)",
        "formula": "C₂₇H₃₅N₉O₁₅P₂"
      },
      {
        "name": "Ubiquinone / Ubiquinol (Q / QH₂)",
        "formula": "C₅₉H₉₀O₄"
      },
      {
        "name": "Cytochrome c",
        "formula": "Heme-c Protein"
      },
      {
        "name": "Molecular Oxygen (O₂)",
        "formula": "O₂"
      },
      {
        "name": "Metabolic Water (H₂O)",
        "formula": "H₂O"
      },
      {
        "name": "Carbon Dioxide (CO₂ Released)",
        "formula": "CO₂"
      },
      {
        "name": "Electrochemical H⁺ Gradient",
        "formula": "H⁺"
      },
      {
        "name": "ADP + Inorganic Phosphate",
        "formula": "C₁₀H₁₅N₅O₁₀P₂ + HPO₄²⁻"
      },
      {
        "name": "Adenosine Triphosphate (ATP)",
        "formula": "C₁₀H₁₆N₅O₁₃P₃"
      }
    ]
  },
  {
    "id": "glycolysis-3d",
    "catalogNumber": 1,
    "name": "Glycolysis (Embden-Meyerhof-Parnas Pathway)",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "Glucose (6C) + 2 NAD⁺ + 2 ADP + 2 Pᵢ → 2 Pyruvate (3C) + 2 Net ATP + 2 NADH + 2 H⁺ + 2 H₂O",
    "biologicalImportance": "Universal cytoplasmic anaerobic breakdown of 6-carbon glucose into two 3-carbon pyruvates, generating rapid ATP even without oxygen and supplying carbon skeletons for biosynthesis.",
    "simplificationScope": "Displays key canonical 6-carbon and 3-carbon intermediates linearly along the cytosol workbench while grouping enediol/cis-trans transition states.",
    "stageCount": 2,
    "reactionCount": 4,
    "stages": [
      {
        "name": "1. Energy Investment Phase (Steps 1–5)",
        "summary": "Two ATP molecules phosphorylate glucose and fructose-6-phosphate before aldolase splits FBP into trioses."
      },
      {
        "name": "2. Oxidation & Payoff Phase (Steps 6–10)",
        "summary": "GAPDH reduces NAD⁺ to NADH (×2); PGK and Pyruvate Kinase synthesize 4 ATP gross via substrate-level phosphorylation."
      }
    ],
    "enzymeNames": [
      "Hexokinase & PFK-1 Pacemaker Complex",
      "Aldolase & Triose-P Isomerase",
      "GAPDH & Phosphoglycerate Kinase",
      "Enolase & Pyruvate Kinase"
    ],
    "metabolites": [
      {
        "name": "D-Glucose",
        "formula": "C₆H₁₂O₆"
      },
      {
        "name": "Glucose-6-Phosphate",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "Fructose-1,6-Bisphosphate",
        "formula": "C₆H₁₀O₁₂P₂⁴⁻"
      },
      {
        "name": "Glyceraldehyde-3-Phosphate (×2)",
        "formula": "C₃H₅O₆P²⁻"
      },
      {
        "name": "1,3-Bisphosphoglycerate (×2)",
        "formula": "C₃H₄O₁₀P₂⁴⁻"
      },
      {
        "name": "Phosphoenolpyruvate (×2)",
        "formula": "C₃H₂O₆P³⁻"
      },
      {
        "name": "Pyruvate (×2)",
        "formula": "C₃H₃O₃⁻"
      }
    ]
  },
  {
    "id": "pyruvate-oxidation-3d",
    "catalogNumber": 2,
    "name": "Pyruvate Oxidation (The PDH Link Reaction)",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "2 Pyruvate + 2 NAD⁺ + 2 CoA-SH → 2 Acetyl-CoA + 2 CO₂ + 2 NADH + 2 H⁺",
    "biologicalImportance": "Irreversibly commits carbohydrate-derived pyruvate carbons to mitochondrial Acetyl-CoA oxidation, linking cytosolic glycolysis to the Krebs Cycle.",
    "simplificationScope": "Displays one representative E1–E2–E3 catalytic catalytic triad rather than the full 60-subunit icosahedral mammalian E2 core.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Mitochondrial Pyruvate Import & E1 Decarboxylation",
        "summary": "Pyruvate enters via Mitochondrial Pyruvate Carrier (H⁺ symport) and loses CO₂ on TPP."
      },
      {
        "name": "2. E2 Thioester Transfer & E3 NAD⁺ Reduction",
        "summary": "Lipoamide transfers acetyl to CoA-SH while E3 regenerates oxidized lipoamide via FAD → NADH."
      }
    ],
    "enzymeNames": [
      "Mitochondrial Pyruvate Carrier (MPC1/2)",
      "Pyruvate Dehydrogenase Complex (E1–E2–E3)"
    ],
    "metabolites": [
      {
        "name": "Pyruvate (Cytosolic/IMS)",
        "formula": "C₃H₃O₃⁻"
      },
      {
        "name": "Carbon Dioxide (×2)",
        "formula": "CO₂"
      },
      {
        "name": "Acetyl-CoA (×2)",
        "formula": "C₂₃H₃₈N₇O₁₇P₃S"
      },
      {
        "name": "NADH + H⁺",
        "formula": "C₂₁H₂₉N₇O₁₄P₂"
      }
    ]
  },
  {
    "id": "krebs-3d",
    "catalogNumber": 3,
    "name": "Krebs (Citric Acid / TCA) Cycle",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "Acetyl-CoA + 3 NAD⁺ + FAD + GDP + Pᵢ + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + CoA-SH + 2 H⁺",
    "biologicalImportance": "Final cyclic hub oxidizing acetyl carbons to CO₂ while harvesting high-energy electrons (NADH/FADH₂) and supplying amphibolic precursors (heme, amino acids).",
    "simplificationScope": "Combines conformational citrate synthase open/close dynamics with representative 6C→5C→4C carbon-count nodes around the matrix ring.",
    "stageCount": 2,
    "reactionCount": 4,
    "stages": [
      {
        "name": "1. Condensation & Decarboxylation (6C → 5C → 4C)",
        "summary": "Citrate → Isocitrate → α-KG → Succinyl-CoA releases 2 CO₂ and 2 NADH."
      },
      {
        "name": "2. GTP Payoff & OAA Regeneration (4C → 4C)",
        "summary": "Succinyl-CoA → Succinate → Fumarate → Malate → OAA produces GTP, FADH₂, and 3rd NADH."
      }
    ],
    "enzymeNames": [
      "Citrate Synthase, Aconitase & Isocitrate DH",
      "α-KG DH & Succinyl-CoA Synthetase",
      "Succinate Dehydrogenase (Complex II)",
      "Fumarase & Malate Dehydrogenase"
    ],
    "metabolites": [
      {
        "name": "Citrate (6C)",
        "formula": "C₆H₅O₇³⁻"
      },
      {
        "name": "α-Ketoglutarate (5C)",
        "formula": "C₅H₄O₅²⁻"
      },
      {
        "name": "Succinyl-CoA (4C)",
        "formula": "C₂₅H₄₀N₇O₁₉P₃S"
      },
      {
        "name": "Succinate (4C)",
        "formula": "C₄H₄O₄²⁻"
      },
      {
        "name": "L-Malate (4C)",
        "formula": "C₄H₄O₅²⁻"
      },
      {
        "name": "Oxaloacetate (4C)",
        "formula": "C₄H₂O₅²⁻"
      }
    ]
  },
  {
    "id": "etc-3d",
    "catalogNumber": 4,
    "name": "Electron Transport Chain (Respiratory Complexes I–IV)",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "NADH + H⁺ + ½ O₂ → NAD⁺ + H₂O (10 H⁺ pumped)  |  FADH₂ + ½ O₂ → FAD + H₂O (6 H⁺ pumped)",
    "biologicalImportance": "Captures redox potential drop from NADH (-0.32 V) and FADH₂ to O₂ (+0.82 V) in controlled steps to pump protons into the intermembrane space.",
    "simplificationScope": "Complexes I–IV show transmembrane helices and primary electron paths rather than individual crystal-structure Fe-S cluster coordinates.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. NADH & Succinate Entry (CI & CII → CoQ)",
        "summary": "Complex I pumps 4 H⁺ per NADH; Complex II feeds CoQ with 0 H⁺."
      },
      {
        "name": "2. Q-Cycle & Water Reduction (CIII → Cyt c → CIV)",
        "summary": "Complex III (4 H⁺) and Complex IV (2 H⁺) pass single electrons to reduce O₂ → 2 H₂O."
      }
    ],
    "enzymeNames": [
      "Complex I (NADH:Ubiquinone Oxidoreductase)",
      "Complex II (Succinate Dehydrogenase)",
      "Complex III (Cytochrome bc₁ Complex)",
      "Complex IV (Cytochrome c Oxidase)"
    ],
    "metabolites": [
      {
        "name": "NADH (Matrix Donor)",
        "formula": "C₂₁H₂₉N₇O₁₄P₂"
      },
      {
        "name": "Ubiquinone / Ubiquinol (CoQ / CoQH₂)",
        "formula": "C₅₉H₉₀O₄"
      },
      {
        "name": "Cytochrome c (Reduced)",
        "formula": "Fe²⁺/Fe³⁺ Heme"
      },
      {
        "name": "Molecular Oxygen (O₂)",
        "formula": "O₂"
      },
      {
        "name": "Metabolic Water",
        "formula": "H₂O"
      }
    ]
  },
  {
    "id": "oxphos-atp-synthase-3d",
    "catalogNumber": 5,
    "name": "Oxidative Phosphorylation & F₀F₁ ATP Synthase",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "ADP³⁻ + Pᵢ²⁻ + ~4 H⁺(IMS) → ATP⁴⁻ + H₂O + ~4 H⁺(matrix)",
    "biologicalImportance": "Converts electrostatic voltage & pH energy stored across the cristae membrane into rotary mechanical torque that synthesizes >85% of aerobic human ATP.",
    "simplificationScope": "Depicts a 6-lobe α₃β₃ F₁ crown and c-ring rotor without individual stator b₂/δ peripheral stalk alpha-helices.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Proton-Motive Flux & F₀ c-Ring Torque",
        "summary": "Protons flow down Δp through F₀ half-channels, spinning the c-ring."
      },
      {
        "name": "2. F₁ Boyer Binding-Change & ATP Release",
        "summary": "120° γ-stalk steps flip β-subunits Open→Loose→Tight to synthesize & release 3 ATP per revolution."
      }
    ],
    "enzymeNames": [
      "ANT & Phosphate Translocase",
      "F₀F₁ ATP Synthase Molecular Motor"
    ],
    "metabolites": [
      {
        "name": "Intermembrane H⁺ Pool",
        "formula": "H⁺"
      },
      {
        "name": "ADP³⁻ + Pᵢ²⁻ (Matrix Substrates)",
        "formula": "C₁₀H₁₅N₅O₁₀P₂ + H₂PO₄⁻"
      },
      {
        "name": "Synthesized ATP⁴⁻",
        "formula": "C₁₀H₁₆N₅O₁₃P₃"
      }
    ]
  },
  {
    "id": "fermentation-3d",
    "catalogNumber": 6,
    "name": "Anaerobic Fermentation (Lactic Acid & Alcoholic)",
    "category": "Cellular Energy Metabolism",
    "overallEquation": "Lactic: Glucose → 2 Lactate⁻ + 2 H⁺ + 2 ATP  |  Alcoholic: Glucose → 2 Ethanol + 2 CO₂ + 2 ATP",
    "biologicalImportance": "Critical anaerobic redox salvage loop that reoxidizes NADH back into NAD⁺ so cytosolic GAPDH—and thus glycolytic ATP survival—can continue without oxygen.",
    "simplificationScope": "Illustrates the redox-coupled cofactor recycling loop for both animal lactic and yeast alcoholic pathways simultaneously.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Homolactic Fermentation (Mammals & Lactic Bacteria)",
        "summary": "LDH reduces pyruvate directly with NADH → L-Lactate + NAD⁺."
      },
      {
        "name": "2. Alcoholic Fermentation (Yeast & Microbes)",
        "summary": "Two-step decarboxylation (CO₂ loss) followed by acetaldehyde reduction → Ethanol + NAD⁺."
      }
    ],
    "enzymeNames": [
      "Lactate Dehydrogenase (LDH)",
      "Pyruvate Decarboxylase & Alcohol Dehydrogenase"
    ],
    "metabolites": [
      {
        "name": "Pyruvate",
        "formula": "C₃H₃O₃⁻"
      },
      {
        "name": "L-Lactate",
        "formula": "C₃H₅O₃⁻"
      },
      {
        "name": "Acetaldehyde + CO₂",
        "formula": "CH₃CHO"
      },
      {
        "name": "Ethanol + CO₂",
        "formula": "C₂H₅OH"
      }
    ]
  },
  {
    "id": "photosynthesis-overview-3d",
    "catalogNumber": 7,
    "name": "Photosynthesis Overview (Chloroplast Coupled System)",
    "category": "Photosynthesis",
    "overallEquation": "6 CO₂ + 6 H₂O + Light Photons → C₆H₁₂O₆ + 6 O₂",
    "biologicalImportance": "Primary planetary biosphere energy converter capturing solar photons into carbohydrate covalent bonds while replenishing atmospheric O₂.",
    "simplificationScope": "Combines multiple grana stacks into three representative columns linked to a single coupled Calvin Cycle track.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Light-Dependent Reactions (Thylakoid Grana)",
        "summary": "Photons excite PSII/PSI, split water into O₂, and build ATP + NADPH."
      },
      {
        "name": "2. Calvin Cycle Carbon Fixation (Stroma)",
        "summary": "ATP & NADPH drive CO₂ fixation into triose phosphates (G3P) and glucose."
      }
    ],
    "enzymeNames": [
      "Photosystems II & I Grana Supercomplex",
      "RuBisCO & Calvin Stroma Enzymes"
    ],
    "metabolites": [
      {
        "name": "Water (H₂O Electron Donor)",
        "formula": "H₂O"
      },
      {
        "name": "Molecular Oxygen (O₂ Gas)",
        "formula": "O₂"
      },
      {
        "name": "ATP & NADPH Energy Pool",
        "formula": "Assimilatory Power"
      },
      {
        "name": "Carbon Dioxide (CO₂)",
        "formula": "CO₂"
      },
      {
        "name": "Synthesized Hexose / Glucose Equivalent",
        "formula": "C₆H₁₂O₆"
      }
    ]
  },
  {
    "id": "light-reactions-3d",
    "catalogNumber": 8,
    "name": "Light-Dependent Reactions (Complete Z-Scheme)",
    "category": "Photosynthesis",
    "overallEquation": "2 H₂O + 2 NADP⁺ + ~3 ADP + ~3 Pᵢ + 8 Photons → O₂ + 2 NADPH + 2 H⁺ + ~3 ATP",
    "biologicalImportance": "Generates all ATP & NADPH required for carbon assimilation and maintains chloroplast redox balance.",
    "simplificationScope": "Displays one linear Z-scheme chain per membrane cross-section.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. PSII Excitation, Water Oxidation & Proton Accumulation",
        "summary": "P680 splits H₂O and transfers e⁻ via PQ → Cyt b₆f, acidifying the lumen."
      },
      {
        "name": "2. PSI Excitation → NADPH & CF₀CF₁ ATP Synthesis",
        "summary": "P700 reduces Fd → FNR (NADPH) while proton efflux spins CF₀CF₁ to make ATP."
      }
    ],
    "enzymeNames": [
      "Photosystem II (P680) + OEC",
      "Cytochrome b₆f Proton Pump",
      "Photosystem I (P700) + FNR",
      "Chloroplast CF₀CF₁ ATP Synthase"
    ],
    "metabolites": [
      {
        "name": "Water (2 H₂O)",
        "formula": "H₂O"
      },
      {
        "name": "Plastoquinone (PQ / PQH₂)",
        "formula": "C₅₃H₈₀O₂"
      },
      {
        "name": "Plastocyanin (PC)",
        "formula": "Cu¹⁺/Cu²⁺"
      },
      {
        "name": "NADPH (Stromal Reductant)",
        "formula": "C₂₁H₃₀N₇O₁₇P₃"
      },
      {
        "name": "Stromal ATP",
        "formula": "C₁₀H₁₆N₅O₁₃P₃"
      }
    ]
  },
  {
    "id": "psii-photolysis-3d",
    "catalogNumber": 9,
    "name": "Photosystem II & Photolysis (Water-Splitting OEC)",
    "category": "Photosynthesis",
    "overallEquation": "2 H₂O + 2 PQ + 4 H⁺(stroma) + 4 Photons → O₂ + 4 H⁺(lumen) + 2 PQH₂",
    "biologicalImportance": "The ONLY known biological catalyst capable of oxidizing abundant water (+0.82 V) at ambient temperature without external voltage.",
    "simplificationScope": "Summarizes the 4-flash Kok S-state cycle via primary P680*/OEC/QB stages.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Light Harvesting & P680* Charge Separation",
        "summary": "Exciton transfers to P680, ejecting an electron through Pheophytin → QA → QB."
      },
      {
        "name": "2. Kok Clock Mn₄CaO₅ Water Splitting & PQH₂ Exit",
        "summary": "OEC strips 4 electrons from 2 H₂O via TyrZ• to reduce P680⁺ while QB binds 2 H⁺(stroma) → PQH₂."
      }
    ],
    "enzymeNames": [
      "PSII Reaction Center (P680 / Pheo / QA–QB)",
      "Oxygen-Evolving Complex (Mn₄CaO₅)"
    ],
    "metabolites": [
      {
        "name": "Lumenal Water (2 H₂O)",
        "formula": "H₂O"
      },
      {
        "name": "Evolved O₂",
        "formula": "O₂"
      },
      {
        "name": "Reduced Plastoquinol (PQH₂)",
        "formula": "C₅₃H₈₂O₂"
      }
    ]
  },
  {
    "id": "photosynthetic-etc-3d",
    "catalogNumber": 10,
    "name": "Photosynthetic Electron Transport & Proton Gradient",
    "category": "Photosynthesis",
    "overallEquation": "PQH₂ + 2 PC(Cu²⁺) + 2 H⁺(stroma) → PQ + 2 PC(Cu¹⁺) + 4 H⁺(lumen)",
    "biologicalImportance": "Cytochrome b₆f couples plastoquinol oxidation to Q-cycle proton pumping, establishing >90% of chloroplast PMF as a transmembrane ΔpH gradient.",
    "simplificationScope": "Highlights the dimeric Cytochrome b₆f Q-cycle + CF₀CF₁ proton circuit.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Plastoquinol Oxidation & Q-Cycle at Cyt b₆f",
        "summary": "Doubles proton-to-electron stoichiometry (2 H⁺ pumped into lumen per e⁻)."
      },
      {
        "name": "2. ΔpH-Driven Proton Efflux at CF₀CF₁",
        "summary": "Proton return drives CF₀ 14-mer rotation and ATP synthesis in alkaline stroma."
      }
    ],
    "enzymeNames": [
      "Cytochrome b₆f Complex",
      "CF₀CF₁ ATP Synthase"
    ],
    "metabolites": [
      {
        "name": "Plastoquinol (PQH₂)",
        "formula": "C₅₃H₈₂O₂"
      },
      {
        "name": "Plastocyanin (Cu¹⁺)",
        "formula": "Cu¹⁺ Protein"
      },
      {
        "name": "Acidified Lumenal H⁺ Pool",
        "formula": "H⁺"
      },
      {
        "name": "Stromal ATP",
        "formula": "C₁₀H₁₆N₅O₁₃P₃"
      }
    ]
  },
  {
    "id": "psi-nadph-3d",
    "catalogNumber": 11,
    "name": "Photosystem I & Ferredoxin–NADP⁺ Reductase (NADPH)",
    "category": "Photosynthesis",
    "overallEquation": "2 PC(Cu¹⁺) + NADP⁺ + H⁺ + 2 Photons (700 nm) → 2 PC(Cu²⁺) + NADPH",
    "biologicalImportance": "Generates the strongest physiological reductant in aerobic cells (E°′ ≈ -1.2 V at P700*), empowering NADPH formation and thioredoxin metabolic switching.",
    "simplificationScope": "Highlights primary linear Fd → FNR electron path with a single cyclic diversion note.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. P700* Excitation & Iron-Sulfur Relay",
        "summary": "700 nm photon lifts electron from P700 through A₀/A₁/Fx/FA/FB; PC refills P700⁺."
      },
      {
        "name": "2. Ferredoxin Docking & FNR → NADPH Reduction",
        "summary": "Two Ferredoxin turnovers reduce FNR FAD → NADPH in the stroma."
      }
    ],
    "enzymeNames": [
      "Photosystem I (P700 / A₀ / A₁ / Fx-FA-FB)",
      "Ferredoxin–NADP⁺ Reductase (FNR)"
    ],
    "metabolites": [
      {
        "name": "Reduced Plastocyanin (PC Cu¹⁺)",
        "formula": "Cu¹⁺"
      },
      {
        "name": "Ferredoxin (Reduced [2Fe-2S])",
        "formula": "Fd(Fe²⁺)"
      },
      {
        "name": "NADPH (Stromal Pool)",
        "formula": "C₂₁H₃₀N₇O₁₇P₃"
      }
    ]
  },
  {
    "id": "calvin-3d",
    "catalogNumber": 12,
    "name": "Calvin–Benson Cycle (C₃ Carbon Fixation & Regeneration)",
    "category": "Photosynthesis",
    "overallEquation": "3 CO₂ + 9 ATP + 6 NADPH + 5 H₂O → 1 Net G3P (3C) + 9 ADP + 8 Pᵢ + 6 NADP⁺",
    "biologicalImportance": "Fixes >100 billion tons of atmospheric CO₂ annually into reduced triose phosphates powering plant biomass and global food webs.",
    "simplificationScope": "Combines the 11 pentose-phosphate shuffling enzymes of Phase 3 into the committed PRK/Regeneration stage.",
    "stageCount": 3,
    "reactionCount": 3,
    "stages": [
      {
        "name": "1. Carbon Fixation (RuBisCO Carboxylation)",
        "summary": "3 RuBP (5C) + 3 CO₂ cleave to 6 × 3-PGA (3C)."
      },
      {
        "name": "2. Reduction to Triose Phosphate (6 ATP + 6 NADPH)",
        "summary": "6 × 3-PGA → 6 G3P; 1 net G3P exits toward Sucrose/Starch."
      },
      {
        "name": "3. RuBP Acceptor Regeneration (3 ATP)",
        "summary": "5 × G3P (15C) rearrange into 3 × RuBP (15C) via PRK."
      }
    ],
    "enzymeNames": [
      "RuBisCO (Ribulose-1,5-Bisphosphate Carboxylase/Oxygenase)",
      "Stromal PGK & NADPH-GAPDH",
      "Transketolase / Phosphoribulokinase (PRK)"
    ],
    "metabolites": [
      {
        "name": "Ribulose-1,5-Bisphosphate (3× 5C)",
        "formula": "C₅H₈O₁₁P₂⁴⁻"
      },
      {
        "name": "3-Phosphoglycerate (6× 3C)",
        "formula": "C₃H₄O₇P³⁻"
      },
      {
        "name": "Glyceraldehyde-3-Phosphate (6× 3C)",
        "formula": "C₃H₅O₆P²⁻"
      }
    ]
  },
  {
    "id": "dna-replication-3d",
    "catalogNumber": 13,
    "name": "DNA Replication (Semi-Conservative Fork)",
    "category": "Genetics & Protein Synthesis",
    "overallEquation": "Parental dsDNA + dNTPs (dATP, dGTP, dCTP, dTTP) + ATP → 2 Identical Semi-Conservative dsDNA",
    "biologicalImportance": "Duplicates the complete genome with <1 error per 10⁹–10¹⁰ bases per cell division via proofreading and mismatch repair.",
    "simplificationScope": "Displays core replisome enzymatic activities spatially spread along the fork instead of a single dimeric trombone holoenzyme loop.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Unwinding & Priming (Helicase & Primase)",
        "summary": "Helicase melts H-bonds; SSB/RPA stabilizes ssDNA; Primase lays 3'-OH RNA starter."
      },
      {
        "name": "2. Leading Continuous & Lagging Okazaki Elongation + Ligation",
        "summary": "Polymerases extend 5'→3' from primers; RNA primers are excised and nick sealed by DNA Ligase."
      }
    ],
    "enzymeNames": [
      "DNA Helicase (MCM / DnaB) + Topoisomerase",
      "DNA Polymerase & Sliding Clamp Complex",
      "RNase H / Pol I & DNA Ligase"
    ],
    "metabolites": [
      {
        "name": "Parental dsDNA Duplex",
        "formula": "5'↔3' Helix"
      },
      {
        "name": "Short RNA Primer (Free 3'-OH)",
        "formula": "~10 nt RNA"
      },
      {
        "name": "Daughter Leading Strand (5'→3')",
        "formula": "Continuous DNA"
      },
      {
        "name": "Sealed Okazaki Fragment Duplex",
        "formula": "Ligated dsDNA"
      }
    ]
  },
  {
    "id": "transcription-3d",
    "catalogNumber": 14,
    "name": "Transcription (DNA → Pre-mRNA Synthesis)",
    "category": "Genetics & Protein Synthesis",
    "overallEquation": "DNA(Template 3'→5') + n rNTPs → Complementary RNA(5'→3') + n PPᵢ",
    "biologicalImportance": "Selective differential gene expression producing mRNA blueprints as well as structural rRNA, tRNA, and regulatory non-coding RNAs.",
    "simplificationScope": "Illustrates the conserved ~14-bp catalytic bubble and 8-bp RNA-DNA hybrid geometry.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Promoter Recognition & Open Bubble Formation",
        "summary": "TFs/σ recruit RNA Polymerase to promoter and melt DNA (~14 bp bubble)."
      },
      {
        "name": "2. 5'→3' Elongation & Termination Release",
        "summary": "Incorporates U instead of T (~40–80 nt/s), rewinds DNA behind, and terminates cleanly."
      }
    ],
    "enzymeNames": [
      "RNA Polymerase II Holoenzyme + TFs",
      "Cleavage / Rho Termination Factor"
    ],
    "metabolites": [
      {
        "name": "Promoter DNA & Coding Template",
        "formula": "TATA / -35,-10"
      },
      {
        "name": "Transient RNA–DNA Hybrid (Inside Bubble)",
        "formula": "~8 bp Duplex"
      },
      {
        "name": "Synthesized Primary RNA Transcript (5'→3')",
        "formula": "A, U, G, C Polymer"
      }
    ]
  },
  {
    "id": "rna-splicing-3d",
    "catalogNumber": 15,
    "name": "RNA Processing & Spliceosome Intron Lariat Excision",
    "category": "Genetics & Protein Synthesis",
    "overallEquation": "Pre-mRNA (Capless, Introns) → 5'-m⁷G Cap + Spliced Exons + 3'-Poly(A) Tail (+ Excised Lariat)",
    "biologicalImportance": "Protects mRNA from exonuclease decay, enables nuclear pore export & ribosome recognition, and expands human proteome diversity (~20,000 genes → >100,000 proteins) via alternative splicing.",
    "simplificationScope": "Represents the multi-megadalton U1–U6 spliceosome transitions around a single conserved GU–A–AG intron.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Co-Transcriptional 5' m⁷G Capping",
        "summary": "Adds inverted 5'-5' triphosphate m⁷G cap protecting 5' end and recruiting eIF4E."
      },
      {
        "name": "2. Two-Step Spliceosome Intron Lariat & 3' Poly(A) Tail",
        "summary": "Two transesterifications excise intron lariat without net ATP bond gain in cleavage itself, followed by ~200 nt Poly(A) addition."
      }
    ],
    "enzymeNames": [
      "5' Capping Enzymes (Triphosphatase / Guanylyltransferase / MTase)",
      "Spliceosome Ribozyme Core (U1/U2/U4/U5/U6 snRNPs)"
    ],
    "metabolites": [
      {
        "name": "Unprocessed Pre-mRNA (Exon-Intron-Exon)",
        "formula": "5'pppN...GU...A...AG"
      },
      {
        "name": "Excised Intron Lariat",
        "formula": "2',5'-Branched Loop"
      },
      {
        "name": "Mature Spliced & Polyadenylated mRNA",
        "formula": "m⁷G-Exon1·Exon2-A₂₀₀"
      }
    ]
  },
  {
    "id": "translation-3d",
    "catalogNumber": 16,
    "name": "Translation (Ribosomal Polypeptide Synthesis)",
    "category": "Genetics & Protein Synthesis",
    "overallEquation": "mRNA (n Codons) + n Aminoacyl-tRNAs + 2n GTP (Elongation) → Polypeptide + n tRNAs + 2n GDP",
    "biologicalImportance": "Decodes linear 4-letter nucleic acid sequence via the genetic code into functional 3D catalytic and structural proteins.",
    "simplificationScope": "Animates A→P→E elongation cycle without depicting individual eIF4F mRNA closed-loop bridges.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Initiation at AUG Codon & Charged tRNA-Met",
        "summary": "Small subunit locates AUG start codon and clamps with Large subunit so Met-tRNAᵢ occupies P site."
      },
      {
        "name": "2. A-Site Decoding, Ribozyme Peptide Bond & EF-G Translocation",
        "summary": "EF-Tu/eEF1A screens codon-anticodon fit; 28S rRNA forms peptide bond; EF-G/eEF2 shifts 1 codon."
      }
    ],
    "enzymeNames": [
      "80S/70S Ribosome (Peptidyl Transferase Ribozyme)",
      "EF-G Translocase & Stop Release Factor (eRF1)"
    ],
    "metabolites": [
      {
        "name": "Incoming Charged Aminoacyl-tRNA (A-Site)",
        "formula": "3'-CCA-Ester-aa"
      },
      {
        "name": "Peptidyl-tRNA (P-Site Intermediate)",
        "formula": "tRNA-Peptide"
      },
      {
        "name": "Released Folded Polypeptide (N→C)",
        "formula": "Protein Chain"
      }
    ]
  },
  {
    "id": "protein-folding-3d",
    "catalogNumber": 17,
    "name": "Protein Folding, Chaperonins & Post-Translational Modification",
    "category": "Genetics & Protein Synthesis",
    "overallEquation": "Nascent Chain + Chaperones (ATP) + ER/Golgi Enzymes → Native 3D Structure (S–S, Glycans, Phospho/Cleavage)",
    "biologicalImportance": "Translates 1D linear polypeptide information (Anfinsen principle) in crowded cellular interiors into functional 3D folds without toxic amyloid aggregation.",
    "simplificationScope": "Follows one secretory/cytosolic prototype across cytosolic folding and ER/Golgi maturation.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Hydrophobic Collapse & ATP Chaperonin Folding Cage",
        "summary": "HSP70 clamps nascent hydrophobic patches while TRiC/GroEL provides an isolated Anfinsen folding chamber."
      },
      {
        "name": "2. ER Disulfide Bridging, Glycosylation & Golgi Sorting",
        "summary": "PDI forms oxidizing S–S crosslinks, OST adds N-glycans, and Golgi adds targeting tags."
      }
    ],
    "enzymeNames": [
      "HSP70 & GroEL/TRiC Chaperonin Cage",
      "PDI, OST N-Glycosyltransferase & Golgi Kinases"
    ],
    "metabolites": [
      {
        "name": "Unfolded Nascent Polypeptide",
        "formula": "Exposed Hydrophobics"
      },
      {
        "name": "Folded Tertiary Protein Domain",
        "formula": "Native α/β Core"
      },
      {
        "name": "Post-Translationally Modified Protein",
        "formula": "Mature Functional Unit"
      }
    ]
  },
  {
    "id": "gluconeogenesis-3d",
    "catalogNumber": 18,
    "name": "Gluconeogenesis (Fasting Glucose Synthesis)",
    "category": "Carbohydrate Metabolism",
    "overallEquation": "2 Pyruvate + 4 ATP + 2 GTP + 2 NADH + 2 H⁺ + 4 H₂O → Glucose + 4 ADP + 2 GDP + 6 Pᵢ + 2 NAD⁺",
    "biologicalImportance": "Maintains fasting arterial glucose (~4.5–5.5 mM) for brain neurons and erythrocytes using lactate (Cori), alanine (Cahill), or glycerol.",
    "simplificationScope": "Highlights the 3 irreversible kinase bypasses and 7 shared reversible glycolytic equilibria.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Bypass 1: Pyruvate Carboxylase + PEPCK (2 ATP + 2 GTP)",
        "summary": "Converts Pyruvate → OAA → PEP bypassing Pyruvate Kinase."
      },
      {
        "name": "2. Bypasses 2 & 3: FBPase-1 & ER Glucose-6-Phosphatase",
        "summary": "Cleaves C-1 phosphate (FBPase-1) and C-6 phosphate inside ER lumen releasing free Glucose."
      }
    ],
    "enzymeNames": [
      "Pyruvate Carboxylase & PEPCK",
      "Fructose-1,6-Bisphosphatase-1 (FBPase-1)",
      "ER Glucose-6-Phosphatase (G6Pase)"
    ],
    "metabolites": [
      {
        "name": "Pyruvate (2× 3C)",
        "formula": "C₃H₃O₃⁻"
      },
      {
        "name": "Oxaloacetate / Malate Shuttle (4C)",
        "formula": "C₄H₂O₅²⁻"
      },
      {
        "name": "Phosphoenolpyruvate (PEP)",
        "formula": "C₃H₂O₆P³⁻"
      },
      {
        "name": "Fructose-1,6-Bisphosphate",
        "formula": "C₆H₁₀O₁₂P₂⁴⁻"
      },
      {
        "name": "Free D-Glucose (Exported via GLUT2)",
        "formula": "C₆H₁₂O₆"
      }
    ]
  },
  {
    "id": "glycogenesis-3d",
    "catalogNumber": 19,
    "name": "Glycogenesis (Branched Polymer Storage)",
    "category": "Carbohydrate Metabolism",
    "overallEquation": "Glucose-6-P + UTP + Glycogen(n) → Glycogen(n+1) + UDP + 2 Pᵢ (costs 2 ~P equiv including ATP for G6P + UTP)",
    "biologicalImportance": "Packs tens of thousands of osmotically inert glucose residues with multiple non-reducing ends for rapid hormonal mobilization.",
    "simplificationScope": "Illustrates one branching event onto a representative outer tier chain.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Sugar Nucleotide Activation (G6P → G1P → UDP-Glucose)",
        "summary": "PGM shifts phosphate to C-1; Pyrophosphorylase exchanges PPᵢ (cleaved irreversibly by PPase) to build UDP-Glucose."
      },
      {
        "name": "2. α(1→4) Elongation & α(1→6) Branching Enzyme",
        "summary": "Glycogen Synthase appends C-4 OH onto UDP-Glucose; Branching enzyme moves a ~7-residue block onto C-6."
      }
    ],
    "enzymeNames": [
      "Phosphoglucomutase & UDP-Glc Pyrophosphorylase",
      "Glycogenin, Glycogen Synthase & Branching Enzyme"
    ],
    "metabolites": [
      {
        "name": "Glucose-6-Phosphate",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "UDP-Glucose (Activated Donor)",
        "formula": "C₁₅H₂₄N₂O₁₇P₂"
      },
      {
        "name": "Branched Glycogen Polymer",
        "formula": "(C₆H₁₀O₅)ₙ"
      }
    ]
  },
  {
    "id": "glycogenolysis-3d",
    "catalogNumber": 20,
    "name": "Glycogenolysis (Phosphorolytic Mobilization)",
    "category": "Carbohydrate Metabolism",
    "overallEquation": "Glycogen(n) + Pᵢ → Glycogen(n-1) + Glucose-1-P  →  Glucose-6-P (NO ATP spent!)",
    "biologicalImportance": "Rapidly liberates stored glucose phosphate in muscle during fight-or-flight bursts and in liver during fasting without wasting cytosolic ATP.",
    "simplificationScope": "Follows degradation along a single outer branch segment and α(1→6) branch fork.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Phosphorolytic Cleavage to Glucose-1-Phosphate",
        "summary": "Glycogen Phosphorylase uses PLP + Pᵢ to cleave α(1→4) bonds until 4 units from branch point."
      },
      {
        "name": "2. Debranching Enzyme & Phosphoglucomutase → G6P",
        "summary": "Transfers 3-glucose block & hydrolyzes α(1→6) glucose; PGM converts G1P ⇌ G6P."
      }
    ],
    "enzymeNames": [
      "Glycogen Phosphorylase (PLP-Dependent Dimer)",
      "Debranching Enzyme & Phosphoglucomutase"
    ],
    "metabolites": [
      {
        "name": "Glycogen Non-Reducing Ends",
        "formula": "(C₆H₁₀O₅)ₙ"
      },
      {
        "name": "Glucose-1-Phosphate (~90% Yield)",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "Glucose-6-Phosphate (Energy Hub)",
        "formula": "C₆H₁₁O₉P²⁻"
      }
    ]
  },
  {
    "id": "ppp-3d",
    "catalogNumber": 21,
    "name": "Pentose Phosphate Pathway (Hexose Monophosphate Shunt)",
    "category": "Carbohydrate Metabolism",
    "overallEquation": "3 Glucose-6-P + 6 NADP⁺ + 3 H₂O → 2 Fructose-6-P + G3P + 3 CO₂ + 6 NADPH + 6 H⁺",
    "biologicalImportance": "Diverts cytosolic G6P when cells need NADPH (fatty acid/steroid synthesis & glutathione antioxidant defense) or Ribose-5-P (nucleotide & nucleic acid synthesis).",
    "simplificationScope": "Highlights canonical irreversible oxidative G6P→Ru5P reactions and non-oxidative C2/C3 carbon shuffling.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Oxidative Phase (G6PDH & 6-PGDH → 2 NADPH + CO₂)",
        "summary": "Irreversibly produces 2 NADPH antioxidant/biosynthetic reducing equivalents and Ribulose-5-P."
      },
      {
        "name": "2. Non-Oxidative Sugar Shuffling (Ribose-5-P / F6P / G3P)",
        "summary": "Reversibly converts 3× C5 into Ribose-5-P for nucleotides or F6P + G3P for Glycolysis."
      }
    ],
    "enzymeNames": [
      "G6PDH, Lactonase & 6-Phosphogluconate DH",
      "Ribose-5-P Isomerase, Transketolase (TPP) & Transaldolase"
    ],
    "metabolites": [
      {
        "name": "Glucose-6-Phosphate (6C)",
        "formula": "C₆H₁₁O₉P²⁻"
      },
      {
        "name": "Ribulose-5-Phosphate (5C) + 2 NADPH",
        "formula": "C₅H₉O₈P²⁻"
      },
      {
        "name": "Ribose-5-Phosphate (5C Nucleotide Sugar)",
        "formula": "C₅H₉O₈P²⁻"
      },
      {
        "name": "Recycled Glycolytic Intermediates (F6P + G3P)",
        "formula": "6C + 3C"
      }
    ]
  },
  {
    "id": "beta-oxidation-3d",
    "catalogNumber": 22,
    "name": "Fatty Acid β-Oxidation & Carnitine Shuttle",
    "category": "Lipid Metabolism",
    "overallEquation": "Palmitoyl-CoA (C16) + 7 CoA + 7 FAD + 7 NAD⁺ + 7 H₂O → 8 Acetyl-CoA + 7 FADH₂ + 7 NADH + 7 H⁺",
    "biologicalImportance": "Highest-density biological energy harvest pathway (~9 kcal/g), sustaining skeletal muscle, heart (~70% basal fuel!), and fasting liver gluconeogenesis/ketogenesis.",
    "simplificationScope": "Follows one C16 → C14 cleavage cycle (×7 total turns for complete Palmitoyl-CoA breakdown).",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Cytosolic Activation & Carnitine Acyl Shuttle",
        "summary": "Acyl-CoA Synthetase spends 2 ~P equiv; CPT-I / CACT / CPT-II swap Carnitine across IMM."
      },
      {
        "name": "2. Mitochondrial 4-Step Spiral (FAD → H₂O → NAD⁺ → Thiolase)",
        "summary": "Cleaves 2-carbon Acetyl-CoA per cycle while harvesting 1 FADH₂ + 1 NADH."
      }
    ],
    "enzymeNames": [
      "Acyl-CoA Synthetase & CPT-I / CACT / CPT-II Shuttle",
      "Matrix β-Oxidation Spiral (Acyl-CoA DH, Hydratase, OH-DH, Thiolase)"
    ],
    "metabolites": [
      {
        "name": "Palmitoyl-CoA (C16 Cytosol)",
        "formula": "C₁₆H₃₁O-SCoA"
      },
      {
        "name": "Acyl-Carnitine Translocase Complex",
        "formula": "C₂₃H₄₃NO₄"
      },
      {
        "name": "trans-Δ²-Enoyl-CoA → L-β-Hydroxyacyl-CoA → β-Ketoacyl-CoA",
        "formula": "R-CO-CH₂-CO-SCoA"
      },
      {
        "name": "Acetyl-CoA (×8) + 7 FADH₂ + 7 NADH",
        "formula": "8× 2C Units"
      }
    ]
  },
  {
    "id": "fatty-acid-synthesis-3d",
    "catalogNumber": 23,
    "name": "De Novo Fatty Acid Synthesis (Citrate Shuttle & FAS)",
    "category": "Lipid Metabolism",
    "overallEquation": "8 Acetyl-CoA + 7 ATP + 14 NADPH + 14 H⁺ → Palmitate (C16) + 8 CoA + 7 ADP + 7 Pᵢ + 14 NADP⁺ + 6 H₂O",
    "biologicalImportance": "Converts excess dietary carbohydrate carbons after high-carbohydrate meals into compact anhydrous long-chain lipid energy reserves in liver and adipose.",
    "simplificationScope": "Shows one complete 2-carbon Malonyl-ACP condensation + reduction cycle summing across 7 cycles to Palmitate.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Citrate Shuttle & Committed ACC Malonyl-CoA Step",
        "summary": "Citrate exports acetyl equivalents; ACC uses Biotin + ATP + HCO₃⁻ to create 3C Malonyl-CoA."
      },
      {
        "name": "2. Dimeric Fatty Acid Synthase (FASN) ACP Spiral",
        "summary": "Condenses Malonyl-ACP releasing CO₂ and performs 2 NADPH reductions → Palmitate (C16)."
      }
    ],
    "enzymeNames": [
      "ATP-Citrate Lyase & Acetyl-CoA Carboxylase (ACC)",
      "Fatty Acid Synthase (FASN) Multi-Enzyme Dimer"
    ],
    "metabolites": [
      {
        "name": "Exported Mitochondrial Citrate",
        "formula": "C₆H₅O₇³⁻"
      },
      {
        "name": "Malonyl-CoA (3C Committed Donor)",
        "formula": "C₂₄H₃₈N₇O₁₉P₃S"
      },
      {
        "name": "Synthesized Palmitate (16:0)",
        "formula": "CH₃(CH₂)₁₄COO⁻"
      }
    ]
  },
  {
    "id": "lipogenesis-3d",
    "catalogNumber": 24,
    "name": "Lipogenesis (Triacylglycerol Esterification & Storage)",
    "category": "Lipid Metabolism",
    "overallEquation": "Glycerol-3-Phosphate + 3 Acyl-CoA → Triacylglycerol (TG) + 3 CoA-SH + Pᵢ",
    "biologicalImportance": "Packages toxic free fatty acids into inert neutral triacylglycerol droplets — packing ~6× more usable energy per gram hydrated weight than glycogen.",
    "simplificationScope": "Follows classical Kennedy G3P-esterification into adipocyte droplet & hepatic VLDL packaging.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. G3P Backbone & Dual Acylation → Phosphatidate",
        "summary": "GPAT and AGPAT attach two Acyl-CoAs onto C-1 and C-2 of Glycerol-3-Phosphate."
      },
      {
        "name": "2. Lipin Phosphatase & DGAT → Triacylglycerol Droplet",
        "summary": "Cleaves Pᵢ to Diacylglycerol and adds 3rd Acyl-CoA into hydrophobic neutral TG core."
      }
    ],
    "enzymeNames": [
      "GPAT, AGPAT & Lipin Phosphatidate Phosphatase",
      "Diacylglycerol Acyltransferase (DGAT1/2)"
    ],
    "metabolites": [
      {
        "name": "Glycerol-3-Phosphate + 3 Acyl-CoAs",
        "formula": "C₃H₉O₆P + 3 RCO-SCoA"
      },
      {
        "name": "Phosphatidate (Phosphatidic Acid)",
        "formula": "Diacyl-G3P"
      },
      {
        "name": "Triacylglycerol (Stored Droplet Core)",
        "formula": "Triester Neutral Lipid"
      }
    ]
  },
  {
    "id": "lipolysis-3d",
    "catalogNumber": 25,
    "name": "Lipolysis (Hormonal Fat Mobilization)",
    "category": "Lipid Metabolism",
    "overallEquation": "Triacylglycerol + 3 H₂O → Glycerol + 3 Free Fatty Acids (FFA → Bound to Serum Albumin)",
    "biologicalImportance": "Releases energy-rich fatty acids and gluconeogenic glycerol during fasting, stress, and prolonged endurance exercise.",
    "simplificationScope": "Illustrates sequential lipase steps in a white adipocyte mobilized under glucagon/epinephrine.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. PKA–Perilipin Switch & ATGL Cleavage (TAG → DAG)",
        "summary": "PKA phosphorylates Perilipin (releasing CGI-58) + HSL, activating ATGL first cut."
      },
      {
        "name": "2. HSL & MGL Complete Hydrolysis → FFA + Glycerol Export",
        "summary": "HSL cleaves DAG → MAG and MGL frees final FFA + Glycerol to bloodstream."
      }
    ],
    "enzymeNames": [
      "PKA Switch + Adipose Triglyceride Lipase (ATGL·CGI-58)",
      "Hormone-Sensitive Lipase (HSL) & MGL"
    ],
    "metabolites": [
      {
        "name": "Protected TAG Lipid Droplet",
        "formula": "Perilipin-Coated TAG"
      },
      {
        "name": "Diacylglycerol & Monoacylglycerol",
        "formula": "Partially Cleaved Glycerides"
      },
      {
        "name": "3 Free Fatty Acids (Albumin) + Glycerol",
        "formula": "Exported Substrates"
      }
    ]
  },
  {
    "id": "ketogenesis-3d",
    "catalogNumber": 26,
    "name": "Ketogenesis (Hepatic Matrix Water-Soluble Ketone Bodies)",
    "category": "Lipid Metabolism",
    "overallEquation": "2 Acetyl-CoA + H₂O → Acetoacetate + 2 CoA-SH + H⁺  (+ NADH → D-β-Hydroxybutyrate + NAD⁺)",
    "biologicalImportance": "Transforms lipid-derived Acetyl-CoA in liver mitochondria into water-soluble blood fuels capable of crossing the blood-brain barrier during starvation (sparing muscle protein from total catabolism!).",
    "simplificationScope": "Depicts hepatic mitochondrial ketone synthesis and NADH-linked redox interconversion.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Thiolase & HMGCS2 Condensation → HMG-CoA",
        "summary": "Three Acetyl-CoA equivalents combine into 6-carbon HMG-CoA freeing 2 CoA-SH."
      },
      {
        "name": "2. HMG-CoA Lyase Cleavage & β-Hydroxybutyrate Export",
        "summary": "Frees Acetoacetate (+1 Acetyl-CoA) and reduces much to D-β-Hydroxybutyrate."
      }
    ],
    "enzymeNames": [
      "Mitochondrial Thiolase (ACAT1) & HMG-CoA Synthase 2",
      "HMG-CoA Lyase & D-β-Hydroxybutyrate Dehydrogenase"
    ],
    "metabolites": [
      {
        "name": "Surplus Hepatic Acetyl-CoA",
        "formula": "2C Units"
      },
      {
        "name": "β-Hydroxy-β-Methylglutaryl-CoA (HMG-CoA)",
        "formula": "C₂₇H₄₄N₇O₂₀P₃S"
      },
      {
        "name": "Acetoacetate & D-β-Hydroxybutyrate",
        "formula": "C₄H₅O₃⁻ / C₄H₇O₃⁻"
      }
    ]
  },
  {
    "id": "ketolysis-3d",
    "catalogNumber": 27,
    "name": "Ketolysis (Extrahepatic Ketone Oxidation)",
    "category": "Lipid Metabolism",
    "overallEquation": "D-β-Hydroxybutyrate + NAD⁺ + Succinyl-CoA + CoA-SH → 2 Acetyl-CoA + NADH + Succinate",
    "biologicalImportance": "Enables brain neurons, cardiac muscle, and renal cortex to oxidize liver-derived ketone bodies cleanly inside their mitochondria during prolonged fasting.",
    "simplificationScope": "Follows extrahepatic matrix conversion directly into the Krebs TCA ring.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. β-HB Reoxidation & SCOT CoA Activation",
        "summary": "BDH1 reverses β-HB → Acetoacetate (+1 NADH); SCOT swaps CoA from Succinyl-CoA."
      },
      {
        "name": "2. Thiolase Cleavage → 2 Acetyl-CoA Entering Krebs",
        "summary": "Thiolase splits Acetoacetyl-CoA → 2 Acetyl-CoA feeding Krebs Cycle & OxPhos."
      }
    ],
    "enzymeNames": [
      "BDH1 & SCOT (Succinyl-CoA:3-Ketoacid CoA Transferase)",
      "Mitochondrial Acetoacetyl-CoA Thiolase"
    ],
    "metabolites": [
      {
        "name": "Imported D-β-Hydroxybutyrate",
        "formula": "C₄H₇O₃⁻"
      },
      {
        "name": "Acetoacetyl-CoA",
        "formula": "C₂₅H₄₀N₇O₁₈P₃S"
      },
      {
        "name": "2× Acetyl-CoA (Feeding Krebs)",
        "formula": "2× C₂₃H₃₈N₇O₁₇P₃S"
      }
    ]
  },
  {
    "id": "urea-cycle-3d",
    "catalogNumber": 28,
    "name": "Urea Cycle (Krebs–Henseleit Nitrogen Disposal)",
    "category": "Amino Acid Metabolism",
    "overallEquation": "NH₄⁺ + HCO₃⁻ + Aspartate + 3 ATP + 2 H₂O → Urea (CH₄N₂O) + Fumarate + 2 ADP + AMP + 4 Pᵢ + 5 H⁺",
    "biologicalImportance": "Exclusively converts neurotoxic free ammonia (NH₄⁺) generated from protein turnover into neutral water-soluble Urea in mammalian liver.",
    "simplificationScope": "Highlights exact nitrogen tracking across the 5 enzymatic steps and the ORNT1 membrane bridge.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Matrix Fixation (CPS-I + OTC → Citrulline Export)",
        "summary": "CPS-I uses 2 ATP (+NAG) to build Carbamoyl-P; OTC transfers onto Ornithine → Citrulline exported to cytosol."
      },
      {
        "name": "2. Cytosolic 2nd Nitrogen, Fumarate & Urea Release",
        "summary": "ASS appends Aspartate (-ATP→AMP+PPᵢ); ASL cuts Fumarate; Arginase hydrolyzes Urea restoring Ornithine."
      }
    ],
    "enzymeNames": [
      "CPS-I (NAG-Dependent) & Ornithine Transcarbamylase (OTC)",
      "ASS, ASL & Hepatocyte Arginase-1"
    ],
    "metabolites": [
      {
        "name": "Ammonia (NH₄⁺) + Bicarbonate (HCO₃⁻)",
        "formula": "1st Nitrogen"
      },
      {
        "name": "L-Citrulline (Shuttle Intermediate)",
        "formula": "C₆H₁₃N₃O₃"
      },
      {
        "name": "Argininosuccinate → L-Arginine (+Fumarate Exit)",
        "formula": "2nd N from Asp"
      },
      {
        "name": "Urea (Exported) + Recycled L-Ornithine",
        "formula": "CO(NH₂)₂"
      }
    ]
  },
  {
    "id": "transamination-3d",
    "catalogNumber": 29,
    "name": "Transamination (PLP Aminotransferase Nitrogen Funnelling)",
    "category": "Amino Acid Metabolism",
    "overallEquation": "L-Amino Acid + α-Ketoglutarate ⇌ α-Keto Acid + L-Glutamate (via PLP / PMP Ping-Pong)",
    "biologicalImportance": "Reversibly strips α-amino nitrogen without releasing toxic free ammonia into blood, funnelling amino groups cleanly onto Glutamate (and synthesizes non-essential amino acids!).",
    "simplificationScope": "Represents conserved ALT/AST Ping-Pong transamination around a covalent PLP Schiff base.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Half-Reaction 1 (\"Ping\"): Amino Donor → PMP + α-Keto Acid",
        "summary": "Amino acid forms external aldimine with PLP, hydrolyzing off α-keto acid and leaving NH₂ on PMP."
      },
      {
        "name": "2. Half-Reaction 2 (\"Pong\"): α-KG + PMP → Glutamate + PLP",
        "summary": "α-Ketoglutarate accepts amino group from PMP creating L-Glutamate and restoring PLP."
      }
    ],
    "enzymeNames": [
      "Aminotransferase (ALT / AST) + PLP Schiff-Base Ring",
      "PLP Aldimine Restoration Site (Pong Step)"
    ],
    "metabolites": [
      {
        "name": "Incoming L-Amino Acid (e.g. Alanine / Aspartate)",
        "formula": "R-CH(NH₃⁺)COO⁻"
      },
      {
        "name": "α-Keto Acid Skeleton (e.g. Pyruvate / OAA)",
        "formula": "R-CO-COO⁻"
      },
      {
        "name": "L-Glutamate (Collected Nitrogen Carrier)",
        "formula": "C₅H₉NO₄"
      }
    ]
  },
  {
    "id": "oxidative-deamination-3d",
    "catalogNumber": 30,
    "name": "Oxidative Deamination (Glutamate Dehydrogenase)",
    "category": "Amino Acid Metabolism",
    "overallEquation": "L-Glutamate + NAD(P)⁺ + H₂O ⇌ α-Ketoglutarate + NH₄⁺ + NAD(P)H + H⁺",
    "biologicalImportance": "The primary hepatic gateway freeing amino nitrogen as NH₄⁺ right inside the mitochondrial matrix next to Urea Cycle CPS-I, replenishing α-KG simultaneously.",
    "simplificationScope": "Illustrates matrix GDH catabolic deamination alongside its reversible reductive amination safeguard.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Hydride Abstraction to α-Iminoglutarate (+NADH)",
        "summary": "GDH strips hydride onto NAD⁺ (or NADP⁺) forming Schiff-base α-iminoglutarate intermediate."
      },
      {
        "name": "2. Hydrolysis Liberation → NH₄⁺ (Urea) & α-KG (Krebs)",
        "summary": "Water hydrolyzes imine releasing α-KG to TCA and free NH₄⁺ immediately to CPS-I."
      }
    ],
    "enzymeNames": [
      "Glutamate Dehydrogenase (GLUD1 Hexameric Allosteric Complex)"
    ],
    "metabolites": [
      {
        "name": "L-Glutamate (Funnelled Substrate)",
        "formula": "C₅H₉NO₄"
      },
      {
        "name": "α-Ketoglutarate (Recycled Acceptor)",
        "formula": "C₅H₄O₅²⁻"
      },
      {
        "name": "Free Ammonium Ion (NH₄⁺ → CPS-I)",
        "formula": "NH₄⁺"
      }
    ]
  },
  {
    "id": "amino-acid-overview-3d",
    "catalogNumber": 31,
    "name": "Amino Acid Metabolism Overview (Inter-Organ N & Carbon Fates)",
    "category": "Amino Acid Metabolism",
    "overallEquation": "20 Amino Acids → Inter-Organ Alanine/Glutamine → Urea (N Disposal) + 7 Metabolic Carbon Entry Points",
    "biologicalImportance": "Coordinates non-toxic inter-organ nitrogen transport (no safe storage polymer exists for amino acids!) while recycling carbon skeletons into glucose, ketones, ATP, heme, and neurotransmitters.",
    "simplificationScope": "Consolidates 20 individual catabolic degradation routes into their 7 canonical converging intermediates + safe N transport.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Peripheral Glutamine & Cahill Alanine Nitrogen Shuttling",
        "summary": "Glutamine (2 N) & Alanine safely escort peripheral amino-group wastes to hepatocytes & kidney."
      },
      {
        "name": "2. 7 Converging Carbon Fates (Glucogenic vs Ketogenic)",
        "summary": "Carbon skeletons funnel cleanly into 5 Glucogenic TCA/Pyr sites or 2 Ketogenic Acetyl/AcAc sites."
      }
    ],
    "enzymeNames": [
      "Glutamine Synthetase / Glutaminase & ALT Cahill Loop",
      "Convergent AA Catabolic Enzymes (e.g. PAH / BCKDH / Mutase)"
    ],
    "metabolites": [
      {
        "name": "Circulating Alanine & Glutamine Carriers",
        "formula": "Safe Blood Carriers"
      },
      {
        "name": "Glucogenic Fates (Pyr, α-KG, Succ-CoA, Fum, OAA)",
        "formula": "Net Glucose Builders"
      },
      {
        "name": "Ketogenic Fates (Acetyl-CoA / Acetoacetyl-CoA)",
        "formula": "2-Carbon Ketone Builders"
      }
    ]
  },
  {
    "id": "insulin-signalling-3d",
    "catalogNumber": 32,
    "name": "Insulin Signalling Pathway (Fed Anabolic Cascade)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "Insulin + α₂β₂ IR → pTyr-IRS1 → PI3K (PIP₂ → PIP₃) → PDK1 / Akt → GLUT4 + Glycogen Synthase + mTORC1",
    "biologicalImportance": "Master anabolic endocrine broadcast telling skeletal muscle, adipose tissue, and liver to uptake glucose, store glycogen/lipids, and halt gluconeogenesis.",
    "simplificationScope": "Highlights the canonical metabolic IRS-1 → PI3K → Akt arm alongside Shc/MAPK mitogenic branch note.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Receptor Autophosphorylation, IRS-1 & PI3K → PIP₃",
        "summary": "Insulin stabilizes active kinase dimer; IR phosphorylates IRS-1 docking p85/p110 PI3K."
      },
      {
        "name": "2. PDK1/Akt Metabolic Switch → GLUT4, Glycogen & mTORC1",
        "summary": "Akt phosphorylates AS160 (GLUT4 vesicle fusion), GSK3β (unlocks Glycogen Synthase), and PDE3B."
      }
    ],
    "enzymeNames": [
      "Insulin Receptor (α₂β₂ RTK) + IRS-1 + PI3K",
      "PDK1 & Akt (Protein Kinase B) Master Node"
    ],
    "metabolites": [
      {
        "name": "Insulin Hormone (51-aa Polypeptide)",
        "formula": "A/B Chains (S–S)"
      },
      {
        "name": "PIP₃ Lipid Anchor (Inner Leaflet)",
        "formula": "PI(3,4,5)P₃"
      },
      {
        "name": "GLUT4 Glucose Transport & Glycogen Storage",
        "formula": "GS ON · PEPCK OFF"
      }
    ]
  },
  {
    "id": "glucagon-signalling-3d",
    "catalogNumber": 33,
    "name": "Glucagon Signalling Pathway (Fasting Catabolic Cascade)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "Glucagon + Hepatic GCGR (Gs) → Adenylyl Cyclase (ATP → cAMP) → PKA → Glycogenolysis ↑ + GNG ↑ + Glycolysis ↓",
    "biologicalImportance": "Protects brain neurons from lethal fasting hypoglycemia by rapidly shifting liver from glucose consumer to systemic glucose exporter.",
    "simplificationScope": "Illustrates classical Gsα → cAMP → PKA liver cascades governing glycogenolysis, gluconeogenesis, and ketogenesis.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. GCGR Activation, Gsα·GTP Exchange & cAMP Surge",
        "summary": "Glucagon converts GCGR into a GEF loading GTP onto Gsα, activating Adenylyl Cyclase."
      },
      {
        "name": "2. PKA Release: Glycogenolysis ↑, Glycolysis ↓ & CREB GNG ↑",
        "summary": "4 cAMP molecules free PKA catalytic subunits to phosphorylate Phosphorylase Kinase, PFK-2/FBPase-2, Pyruvate Kinase & CREB."
      }
    ],
    "enzymeNames": [
      "Glucagon GPCR (GCGR) → Gsα → Adenylyl Cyclase",
      "Protein Kinase A (PKA R₂C₂ → 2 Active C)"
    ],
    "metabolites": [
      {
        "name": "Glucagon Hormone (29-aa Peptide)",
        "formula": "Fasting Hormone"
      },
      {
        "name": "Cyclic AMP (cAMP Second Messenger)",
        "formula": "C₁₀H₁₂N₅O₆P"
      },
      {
        "name": "CREB GNG Transcripts + Exported Glucose",
        "formula": "Blood Glycemia"
      }
    ]
  },
  {
    "id": "gpcr-signalling-3d",
    "catalogNumber": 34,
    "name": "GPCR Signalling (7-TM Heterotrimeric G-Protein Switch)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "Ligand + 7-TM GPCR + Gα(GDP)βγ + GTP → Gα·GTP + Gβγ (Effector Switch) → RGS Hydrolysis → Gα·GDP",
    "biologicalImportance": "Largest receptor superfamily in the human genome (~35% of all FDA-approved pharmaceuticals act directly on GPCRs!).",
    "simplificationScope": "Unifies Gs, Gi, and Gq signaling outputs alongside canonical GRK/β-arrestin desensitization.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. 7-TM GEF Activation & Gα·GTP / Gβγ Dissociation",
        "summary": "Ligand tilts TM helices, popping GDP out so abundant GTP binds Gα."
      },
      {
        "name": "2. Effector Amplification (AC / PLCβ) & RGS / β-Arrestin Reset",
        "summary": "Gs/Gi tune AC cAMP while Gq activates PLCβ (IP₃+DAG) until RGS hydrolyzes GTP and β-arrestin desensitizes."
      }
    ],
    "enzymeNames": [
      "7-TM GPCR & Gαβγ Trimer",
      "Adenylyl Cyclase / PLCβ + RGS GAP & GRK/β-Arrestin"
    ],
    "metabolites": [
      {
        "name": "GPCR Agonist (Photon, Epinephrine, Glucagon, Odorant)",
        "formula": "Diverse Agonists"
      },
      {
        "name": "Active Gα·GTP + Dissociated Gβγ",
        "formula": "Molecular Timer"
      },
      {
        "name": "Second Messengers (cAMP or IP₃ / DAG / Ca²⁺)",
        "formula": "Amplified Signal"
      }
    ]
  },
  {
    "id": "rtk-signalling-3d",
    "catalogNumber": 35,
    "name": "Receptor Tyrosine Kinase (RTK) Signalling",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "2 Growth Factor + 2 RTK Monomers + ATP → Phospho-Tyr RTK Dimer → SH2/PTB Scaffold Complex",
    "biologicalImportance": "Translates extracellular mitogens and trophic growth cues directly across a single transmembrane helix into coordinated growth, motility, and differentiation.",
    "simplificationScope": "Displays prototypic EGF/PDGF receptor dimerization rather than disulfide-linked pre-dimeric Insulin Receptor.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Ligand-Induced Dimerization & Activation-Loop Autophosphorylation",
        "summary": "Monomers dimerize, releasing kinase autoinhibition via reciprocal tyrosine phosphorylation."
      },
      {
        "name": "2. SH2 Scaffold Recruitment → MAPK / PI3K / PLCγ Branches",
        "summary": "Flanking tail tyrosines recruit SH2 adaptors launching synchronized growth & survival pathways."
      }
    ],
    "enzymeNames": [
      "RTK Dimer Catalytic Core (e.g. EGFR / PDGFR)",
      "SH2 Docking Effectors (Grb2 / p85-PI3K / PLCγ)"
    ],
    "metabolites": [
      {
        "name": "Growth Factor Dimer (EGF / PDGF / VEGF)",
        "formula": "Paracrine Ligand"
      },
      {
        "name": "Phospho-Tyrosine Docking Tail (SH2 Magnet)",
        "formula": "pY-X-X-Φ Motifs"
      },
      {
        "name": "Multi-Pathway Output (MAPK / PI3K / PLCγ)",
        "formula": "SH2 Assembly"
      }
    ]
  },
  {
    "id": "mapk-erk-3d",
    "catalogNumber": 36,
    "name": "MAPK / ERK Signalling Cascade (Ras → Raf → MEK → ERK)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "pTyr-RTK → Grb2·SOS → Ras·GTP → Raf(MAPKKK) → MEK1/2(MAPKK) → ERK1/2(MAPK) → Nuclear c-Fos / Cyclin D1",
    "biologicalImportance": "Conserved 3-kinase intracellular module converting analog extracellular mitogen intensity into switch-like ultrasensitive proliferative commitment.",
    "simplificationScope": "Illustrates the canonical Ras → Raf → MEK1/2 → ERK1/2 proliferative cascade without scaffold JIP/KSR stoichiometry.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Grb2–SOS Adaptor & Ras·GTP Switch Activation",
        "summary": "Grb2 docks on RTK pTyr and brings SOS to swap GDP→GTP on membrane-anchored Ras."
      },
      {
        "name": "2. 3-Tier Cascade (Raf → MEK → ERK) & Nuclear Division Program",
        "summary": "Raf activates dual-specificity MEK1/2; doubly phosphorylated ERK enters nucleus activating Myc & Cyclin D1."
      }
    ],
    "enzymeNames": [
      "Grb2 (SH3-SH2-SH3) + SOS (Ras-GEF)",
      "Raf (MAPKKK) → MEK1/2 (MAPKK) → ERK1/2 (MAPK)"
    ],
    "metabolites": [
      {
        "name": "Membrane-Anchored Ras·GTP",
        "formula": "Farnesylated GTPase"
      },
      {
        "name": "Phospho-Raf → Dual-Specificity MEK1/2",
        "formula": "3-Tier Kinase Bridge"
      },
      {
        "name": "Nuclear Active ERK1/2 → Elk1 / Myc / Cyclin D1",
        "formula": "Mitogenic Output"
      }
    ]
  },
  {
    "id": "jak-stat-3d",
    "catalogNumber": 37,
    "name": "JAK–STAT Signalling (Direct Receptor-to-Nucleus Bypass)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "Cytokine + Receptor·JAK₂ + STAT + ATP → pTyr-STAT Dimer → Direct Nuclear Transcription",
    "biologicalImportance": "Ultra-direct, fastest pathway connecting cell-surface cytokine receptors to nuclear chromatin transcription WITHOUT any intermediate second messengers or kinase ladders!",
    "simplificationScope": "Illustrates canonical Interferon/EPO/IL-6 receptor-JAK-STAT1/3/5 core assembly + SOCS loop.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Cytokine Dimerization & Non-Covalent JAK Cross-Activation",
        "summary": "Ligand shifts pre-paired receptors so JAK1/2 trans-phosphorylate activation loops and receptor tyrosines."
      },
      {
        "name": "2. STAT Reciprocal SH2 Dimerization & Nuclear Gene Burst",
        "summary": "Phosphorylated STAT monomers snap head-to-tail via SH2 domains and import immediately into Nucleus."
      }
    ],
    "enzymeNames": [
      "Cytokine Receptor·Janus Kinase (JAK1/2/3/TYK2) Pair",
      "STAT Nuclear Translocator & SOCS / SHP-1 Terminator"
    ],
    "metabolites": [
      {
        "name": "Cytokine / Hormone Ligand (EPO, IFNγ, GH)",
        "formula": "Immune/Growth Cue"
      },
      {
        "name": "Reciprocal pTyr-STAT Dimer",
        "formula": "SH2–pTyr Handshake"
      },
      {
        "name": "Nuclear Antiviral / Erythroid / SOCS Genes",
        "formula": "Direct mRNA Synthesis"
      }
    ]
  },
  {
    "id": "calcium-signalling-3d",
    "catalogNumber": 38,
    "name": "Calcium Signalling (IP₃ Spike, ER Store Release & Calmodulin)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "Gq/RTK → PLC(PIP₂ → DAG + IP₃) → ER IP₃R Channel (Cytosol Ca²⁺ 100 nM → >1 µM) → Ca²⁺·Calmodulin → CaMKII / Calcineurin",
    "biologicalImportance": "Universal fast ionic switch governing muscle contraction, neurotransmitter vesicle fusion, egg fertilization waves, insulin secretion, and T-cell NFAT immunity.",
    "simplificationScope": "Combines agonist-triggered IP₃R ER release, EF-hand Calmodulin switching, and ATP-driven SERCA recovery.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. PLCβ/γ PIP₂ Cleavage → IP₃ & ER Ca²⁺ Wave Release",
        "summary": "IP₃ opens ligand-gated ER Ca²⁺ channels releasing massive local sparks/waves (RyR amplification)."
      },
      {
        "name": "2. Calmodulin EF-Hand Decoding & SERCA / PMCA Reset",
        "summary": "4 Ca²⁺ load Calmodulin to activate CaMKII/MLCK/Calcineurin and synergize DAG+Ca²⁺ on PKC before SERCA resets."
      }
    ],
    "enzymeNames": [
      "Phospholipase C (PLCβ / PLCγ) & ER IP₃ Receptor Channel",
      "Calmodulin, CaMKII, PKC & SERCA Ca²⁺-ATPase"
    ],
    "metabolites": [
      {
        "name": "Inositol-1,4,5-Trisphosphate (IP₃) + Membrane DAG",
        "formula": "C₆H₁₅O₁₅P₃ + DAG"
      },
      {
        "name": "Released Cytosolic Ca²⁺ Wave Ions",
        "formula": "Ca²⁺ Ions"
      },
      {
        "name": "Ca²⁺₄·Calmodulin & CaMKII / Calcineurin-NFAT Output",
        "formula": "4-Ca²⁺ Switch"
      }
    ]
  },
  {
    "id": "apoptosis-3d",
    "catalogNumber": 39,
    "name": "Apoptosis Signalling (Extrinsic DISC & Intrinsic Apoptosome)",
    "category": "Cell & Hormonal Signalling",
    "overallEquation": "FasL/DISC (Caspase-8) OR Cellular Stress → Bax/Bak MOMP (Cyt c) → Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7",
    "biologicalImportance": "Sculpts embryonic digits/neural wiring, deletes autoreactive lymphocytes, and eliminates pre-malignant DNA-damaged cells cleanly inside membrane-sealed apoptotic bodies without spilling necrotic toxins.",
    "simplificationScope": "Connects canonical Extrinsic DISC, tBid crosstalk, Bcl-2/Bax MOMP gate, and Apaf-1 Apoptosome proteolysis.",
    "stageCount": 2,
    "reactionCount": 2,
    "stages": [
      {
        "name": "1. Extrinsic DISC (Caspase-8) & Intrinsic Bcl-2/Bax MOMP Decision",
        "summary": "Death receptors activate Caspase-8 (cleaving Bid → tBid), converging with DNA-damage BH3 proteins to oligomerize Bax/Bak pores."
      },
      {
        "name": "2. Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7",
        "summary": "Cytosolic Cyt c builds the heptameric Apoptosome triggering Caspase-9 → exponential Caspase-3/7 proteolytic dismantling."
      }
    ],
    "enzymeNames": [
      "Fas/FADD DISC (Caspase-8) & Bcl-2 / Bax-Bak OMM Gate",
      "Apaf-1 Apoptosome (Caspase-9) → Executioner Caspase-3/7"
    ],
    "metabolites": [
      {
        "name": "Extrinsic Death Signal (FasL / TNF) or p53 Intrinsic Stress",
        "formula": "Initiator Trigger"
      },
      {
        "name": "Released Cytosolic Cytochrome c + Smac/DIABLO",
        "formula": "OMM Pore Escape"
      },
      {
        "name": "Sealed Apoptotic Bodies (180-bp DNA + PS Eat-Me)",
        "formula": "No Tissue Inflammation"
      }
    ]
  }
];
