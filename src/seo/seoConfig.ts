import { findTopicSummary } from '../data/topicSummaries.ts';
import { CALCULATOR_COUNTS } from '../calculators/counts.ts';

export const SITE_ORIGIN = 'https://scienceverse-rosy.vercel.app';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, follow';
}

const STATIC_ROUTE_SEO: Record<string, Omit<RouteSeoMetadata, 'canonicalUrl'>> = {
  '/': {
    title: 'SCIENCEVERSE — Explore Science Beyond Boundaries',
    description:
      `Interactive Biology, Chemistry, and Physics platform with a 40-module 3D Biology Pathway Atlas, virtual laboratories, 3D Science Explorer, and ${CALCULATOR_COUNTS.total} verified calculators.`,
    robots: 'index, follow',
  },
  '/biology': {
    title: 'Biology Learning Centre — Interactive 3D Cells, Genetics & Atlas | SCIENCEVERSE',
    description:
      'Explore Cell Biology, Genetics, Physiology, Biochemistry, and the 40-module Scientific 3D Biology Pathway Atlas with diagrams and interactive visuals.',
    robots: 'index, follow',
  },
  '/chemistry': {
    title: 'Chemistry Learning Centre — Periodic Table, Reactions & Molecules | SCIENCEVERSE',
    description:
      'Study atomic structure, stoichiometry, acids and bases, interactive 118-element Periodic Table, chemical reaction simulator, and Chemistry calculators.',
    robots: 'index, follow',
  },
  '/chemistry/periodic-table': {
    title: 'Interactive 118-Element Periodic Table Explorer | SCIENCEVERSE',
    description:
      'Inspect all 118 chemical elements with electron configurations, electronegativity, ionization trends, physical states, and orbital blocks.',
    robots: 'index, follow',
  },
  '/physics': {
    title: 'Physics Learning Centre — Mechanics, Optics, Circuits & Waves | SCIENCEVERSE',
    description:
      'Master Newtonian mechanics, electricity, waves, geometrical optics, 3D field visualizations, and verified Physics numerical calculators.',
    robots: 'index, follow',
  },
  '/simulations/pathways': {
    title: 'Scientific 3D Biology Pathway Atlas (40 Interactive Pathways) | SCIENCEVERSE',
    description:
      'Explore 39 canonical biochemical and signalling pathways plus the integrated Cellular Respiration showcase using interactive 3D scenes, hybrid diagrams, and stage timelines.',
    robots: 'index, follow',
  },
  '/simulations/reactions': {
    title: '3D Chemical Reaction Simulator & Equation Balancer | SCIENCEVERSE',
    description:
      'Mix validated reagents in 3D test tubes, observe precipitates, gas evolution, and thermal trends, and balance chemical equations automatically.',
    robots: 'index, follow',
  },
  '/simulations/circuits': {
    title: 'Free-Placement DC Circuit Builder & Electrical Solver | SCIENCEVERSE',
    description:
      'Build series, parallel, transistor, and RC circuits on an interactive workbench with live MNA voltage, current, power, and fault diagnostics.',
    robots: 'index, follow',
  },
  '/simulations/optics': {
    title: 'Interactive 3D Optics Laboratory — Mirrors & Lenses | SCIENCEVERSE',
    description:
      'Simulate concave and convex mirrors and thin lenses in real time with dynamic ray tracing, Cartesian lens/mirror equations, and Snell refraction mode.',
    robots: 'index, follow',
  },
  '/simulations/physics': {
    title: 'Physics Simulation Centre — Projectiles, SHM & 3D Waves | SCIENCEVERSE',
    description:
      'Experiment with projectile kinematics, free fall, simple pendulum harmonic motion, 3D wave interference, and Snell refraction.',
    robots: 'index, follow',
  },
  '/labs': {
    title: 'Virtual Scientific Laboratories — Microscope, Titration & Circuits | SCIENCEVERSE',
    description:
      'Conduct simulated Biology microscope observations, Chemistry acid-base titrations, and Physics circuit experiments with transparent simulation bounds.',
    robots: 'index, follow',
  },
  '/explorer-3d': {
    title: '3D Science Explorer — 19 Interactive Three.js Models | SCIENCEVERSE',
    description:
      'Rotate, dissect, and inspect 19 Three.js 3D models across cells, organelles, DNA, human organs, organic molecules, orbitals, crystals, and Physics fields.',
    robots: 'index, follow',
  },
  '/tools/calculators': {
    title: `${CALCULATOR_COUNTS.total} Verified Scientific Calculators — Biology, Chemistry & Physics | SCIENCEVERSE`,
    description:
      'Compute SI-unit Biology, Chemistry, and Physics formulas with step-by-step equations, unit guidance, and strict input validation.',
    robots: 'index, follow',
  },
  '/passport': {
    title: 'Science Passport & Daily Discovery Badges | SCIENCEVERSE',
    description:
      'Track completed science topics, explored 3D models, virtual lab experiments, optional learning streaks, and Daily Discovery milestones.',
    robots: 'index, follow',
  },
  '/revision': {
    title: 'Smart Revision — Spaced Repetition & Active-Recall Flashcards | SCIENCEVERSE',
    description:
      'Review active-recall science flashcards with spaced repetition intervals and manage saved study notes across Biology, Chemistry, and Physics.',
    robots: 'index, follow',
  },
  '/search': {
    title: 'Search SCIENCEVERSE Topics, Models & Calculators',
    description: 'Search SCIENCEVERSE interactive science topics, 3D models, pathways, experiments, and calculators.',
    robots: 'noindex, follow',
  },
  '/bookmarks': {
    title: 'Saved Bookmarks | SCIENCEVERSE',
    description: 'Your locally saved SCIENCEVERSE topics and study links.',
    robots: 'noindex, follow',
  },
};

export const PUBLIC_SITEMAP_PATHS: string[] = Object.entries(STATIC_ROUTE_SEO)
  .filter(([, meta]) => meta.robots === 'index, follow')
  .map(([routePath]) => routePath);

export function normalizePathname(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const trimmed = rawPath.replace(/\/+$/, '');
  return trimmed || '/';
}

export function resolveSeoMetadata(rawPathname: string): RouteSeoMetadata {
  const pathname = normalizePathname(rawPathname);

  const staticMeta = STATIC_ROUTE_SEO[pathname];
  if (staticMeta) {
    return {
      ...staticMeta,
      canonicalUrl: `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`,
    };
  }

  const topicMatch = /^\/topic\/([^/]+)\/([^/]+)$/.exec(pathname);
  if (topicMatch) {
    const [, subject, slug] = topicMatch;
    const topic = findTopicSummary(subject, slug);
    if (topic) {
      return {
        title: `${topic.title} — ${topic.categoryName} | SCIENCEVERSE`,
        description: topic.summary,
        canonicalUrl: `${SITE_ORIGIN}/topic/${topic.subject}/${topic.slug}`,
        robots: 'index, follow',
      };
    }
    return {
      title: 'Topic Not Found | SCIENCEVERSE',
      description: 'The requested SCIENCEVERSE curriculum topic could not be found.',
      canonicalUrl: `${SITE_ORIGIN}${pathname}`,
      robots: 'noindex, follow',
    };
  }

  return {
    title: 'Page Not Found | SCIENCEVERSE',
    description: 'The requested SCIENCEVERSE page does not exist.',
    canonicalUrl: `${SITE_ORIGIN}${pathname}`,
    robots: 'noindex, follow',
  };
}
