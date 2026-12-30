# SCIENCEVERSE — Explore Science Beyond Boundaries

**Understand. Experiment. Discover.**

SCIENCEVERSE is an interactive, open-access science education platform focused on **Biology, Chemistry, and Physics**. It combines immersive 3D visualisations, scientific simulations, virtual laboratories, calculators, and interactive learning experiences.

## Core Modules

### 1. Interactive Visual Experience
- Light-first visual design with optional dark mode.
- Distinct visual environments for Biology, Chemistry, and Physics.
- Interactive scientific illustrations and learning experiences.

### 2. Scientific Tools and Calculators
- **42 verified scientific calculators** across Biology (`6`), Chemistry (`15`), and Physics (`21`), including dedicated multi-mode calculators for Heat & Thermal Energy, Buffer pH, Chemical Equilibrium, Electrochemistry, and Chemical Kinetics.
- SI units, unit conversions, dynamic KaTeX mathematical equations, input validation, stated model assumptions, and step-by-step derivations.
- Interactive 118-element Periodic Table.

### 3. 3D Science Explorer
- 19 interactive WebGL models powered by Three.js.
- Cells, DNA, human anatomy, enzymes, molecular structures, atomic models, and physics concepts.
- Interactive camera controls, model exploration, and visual features.

### 4. Scientific Simulations
- **Scientific 3D Biology Pathway Atlas:** 39 canonical pathways + 1 integrated Cellular Respiration showcase (40 interactive modules).
- **Chemical Reaction Visualiser:** Automated chemical equation balancing and interactive 3D test-tube reaction simulator.
- **Physics Simulation Centre:** Wave interference, projectile motion, free fall, pendulum motion, and 3D optics laboratory.
- **Interactive Circuit Builder:** Free-placement DC circuit builder and MNA solver.

### 5. Virtual Scientific Laboratories
- Biology microscope laboratory with simulated magnification.
- Chemistry acid-base titration laboratory.
- Physics electrical circuit laboratory.
- Educational experiments with simulated readings clearly identified.

### 6. Learning, Revision & ScienceVerse AI
- **25 Structured Curriculum Lessons** across Biology (`9`), Chemistry (`8`), and Physics (`8`) with interactive SVG diagrams, key equations, and check quizzes.
- **Smart Revision (`/revision`):** `36` spaced-repetition active-recall flashcards, mistake tracking, and saved questions.
- **Science Passport (`/passport`):** Local progress tracking across completed topics, explored 3D models, lab logs, Daily Discovery challenges, and optional study streaks.
- **Ask ScienceVerse AI:** Offline Biology, Chemistry, and Physics assistant backed by local retrieval, deterministic solver integration, KaTeX formatting, IndexedDB conversation history, browser voice input/output, and preview-only image attachment handling (no external LLM/vision/translation APIs).

## Technology Stack

- React
- TypeScript
- Vite
- Three.js
- Tailwind CSS

## Running Locally

**Prerequisites:** Node.js 20+ and npm.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Deployment

SCIENCEVERSE can be deployed using Vercel, Netlify, or Cloudflare Pages.

- Build command: `npm run build`
- Output directory: `dist`

The project includes Vercel deployment configuration.

## Scientific Accuracy and Limitations

- Virtual laboratory readings are clearly identified as simulated data.
- 3D scientific and anatomical models are educational representations.
- Scientific simulations are intended for learning and exploration, not as substitutes for real laboratory measurements.

---

**SCIENCEVERSE — Explore. Understand. Discover.**