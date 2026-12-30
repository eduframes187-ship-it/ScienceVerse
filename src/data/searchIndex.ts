import type { SearchEntry } from '../types/science';
import { BIOLOGY_CATEGORIES, CHEMISTRY_CATEGORIES, PHYSICS_CATEGORIES } from './subjects.ts';
import { TOPIC_SUMMARIES } from './topicSummaries.ts';
import { TOPIC_SEARCH_TERMS } from './topicSearchMetadata.ts';
import { FEATURED_TOOLS, RECENT_RESOURCES } from './resources.ts';
import { ALL_CALCULATOR_SUMMARIES } from '../calculators/calculatorMetadata.ts';
import { SCIENCE_3D_MODEL_SUMMARIES } from '../visualisations/models3dMetadata.ts';
import { PATHWAY_METADATA } from '../simulations/pathways/pathwayMetadata.ts';

export const SEARCH_INDEX: SearchEntry[] = [
  ...TOPIC_SUMMARIES.map((topic) => ({
    id: `topic-${topic.id}`,
    title: topic.title,
    subtitle: `${topic.categoryName} · ${topic.readingMinutes} min read`,
    subject: topic.subject,
    kind: 'Topic' as const,
    route: `/topic/${topic.subject}/${topic.slug}`,
    keywords: [
      topic.title,
      topic.categoryName,
      topic.summary,
      ...(TOPIC_SEARCH_TERMS[topic.id] ?? []),
    ].join(' '),
  })),
  ...[...BIOLOGY_CATEGORIES, ...CHEMISTRY_CATEGORIES, ...PHYSICS_CATEGORIES].map((cat) => ({
    id: `cat-${cat.subject}-${cat.id}`,
    title: cat.name,
    subtitle: `${cat.subject.charAt(0).toUpperCase() + cat.subject.slice(1)} Discipline · ${cat.highlights.slice(0, 2).join(', ')}`,
    subject: cat.subject,
    kind: 'Category' as const,
    route: `/${cat.subject}?category=${cat.id}`,
    keywords: [cat.name, cat.description, ...cat.highlights].join(' '),
  })),
  ...FEATURED_TOOLS.map((tool) => ({
    id: `tool-${tool.id}`,
    title: tool.name,
    subtitle: `${tool.kind} · ${tool.status}`,
    subject: tool.subject,
    kind: 'Tool' as const,
    route: tool.route,
    keywords: [tool.name, tool.description, tool.kind, ...tool.highlights].join(' '),
  })),
  ...ALL_CALCULATOR_SUMMARIES.map((calc) => ({
    id: `calc-${calc.id}`,
    title: calc.name,
    subtitle: `${calc.subject.charAt(0).toUpperCase() + calc.subject.slice(1)} Calculator · ${calc.category}`,
    subject: calc.subject,
    kind: 'Tool' as const,
    route: `/tools/calculators?subject=${calc.subject}&calc=${calc.id}`,
    keywords: [calc.name, calc.category, calc.description, ...calc.variableMeanings].join(' '),
  })),
  ...RECENT_RESOURCES.map((res) => ({
    id: `res-${res.id}`,
    title: res.title,
    subtitle: `Study Resource · ${res.kind}`,
    subject: res.subject,
    kind: 'Resource' as const,
    route: res.route,
    keywords: [res.title, res.summary, res.kind].join(' '),
  })),
  {
    id: 'mod-smart-revision',
    title: 'Smart Revision System',
    subtitle: 'Flashcards, Mistake Tracker & Spaced Repetition',
    subject: 'interdisciplinary',
    kind: 'Tool',
    route: '/revision',
    keywords: 'smart revision flashcards spaced repetition mistakes saved questions',
  },
  {
    id: 'mod-optics-lab',
    title: 'Interactive 3D Optics Laboratory',
    subtitle: 'Concave/Convex Mirrors & Lenses, Cartesian Equations & Snell Ray Tracing',
    subject: 'physics',
    kind: 'Experiment',
    route: '/simulations/optics',
    keywords: 'optics concave mirror convex lens focal length ray diagram snell magnification',
  },
  {
    id: 'mod-pathways',
    title: '3D Biological Pathway Platform (39 Pathways)',
    subtitle: '40 Interactive 3D Pathways across Energy, Photosynthesis, Genetics, Carbs, Lipids, Amino Acids & Signalling',
    subject: 'biology',
    kind: 'Tool',
    route: '/simulations/pathways',
    keywords: 'cellular respiration glycolysis pyruvate oxidation krebs etc atp synthase fermentation photosynthesis light reactions psii photolysis psi nadph calvin cycle dna replication transcription rna splicing translation protein folding gluconeogenesis glycogenesis glycogenolysis ppp beta oxidation fatty acid synthesis lipogenesis lipolysis ketogenesis ketolysis urea cycle transamination deamination insulin glucagon gpcr rtk mapk erk jak stat calcium apoptosis',
  },
  {
    id: 'mod-reactions',
    title: 'Chemical Reaction Visualiser & Equation Balancer',
    subtitle: 'Exact Balancer & 8 Verified Reaction Types',
    subject: 'chemistry',
    kind: 'Tool',
    route: '/simulations/reactions',
    keywords: 'chemical equation balancer synthesis decomposition redox combustion precipitation',
  },
  {
    id: 'mod-physics-sims',
    title: 'Physics Simulation Centre',
    subtitle: 'Projectile, Free Fall, Pendulum, Waves, 3D Interference & Optics',
    subject: 'physics',
    kind: 'Experiment',
    route: '/simulations/physics',
    keywords: 'projectile free fall pendulum shm wave snell refraction lens interference experiment simulation',
  },
  {
    id: 'exp-labs-bio-microscope',
    title: 'Virtual Biology Microscope Experiment',
    subtitle: 'Prepared slide inspection, field-of-view & magnification lab',
    subject: 'biology',
    kind: 'Experiment',
    route: '/labs?lab=biology',
    keywords: 'microscope cell slide magnification fov biology lab experiment',
  },
  {
    id: 'exp-labs-chem-titration',
    title: 'Acid-Base Titration Experiment Bench',
    subtitle: 'Burette, pipette, pH curve & phenolphthalein endpoint lab',
    subject: 'chemistry',
    kind: 'Experiment',
    route: '/labs?lab=chemistry',
    keywords: 'titration acid base burette pipette ph indicator neutralization experiment',
  },
  {
    id: 'exp-labs-phys-circuit',
    title: 'DC Circuit Measurement & Ohm Bench',
    subtitle: 'Series/parallel resistance, ammeter, voltmeter & switch experiment',
    subject: 'physics',
    kind: 'Experiment',
    route: '/labs?lab=physics',
    keywords: 'circuit ammeter voltmeter series parallel switch resistor experiment',
  },
  {
    id: 'mod-science-passport',
    title: 'Science Passport & Daily Discovery',
    subtitle: 'Completed topics, explored 3D models, experiments, badges & streaks',
    subject: 'interdisciplinary',
    kind: 'Tool',
    route: '/passport',
    keywords: 'science passport achievements badges daily discovery challenge streak',
  },
  ...SCIENCE_3D_MODEL_SUMMARIES.map((model) => ({
    id: `m3d-${model.id}`,
    title: `3D Model: ${model.name}`,
    subtitle: `${model.category} · ${model.formulaOrSubtitle}`,
    subject: model.subject,
    kind: '3D Model' as const,
    route: `/explorer-3d?model=${model.id}`,
    keywords: `${model.name} ${model.category} ${model.formulaOrSubtitle} ${model.description} 3d model`,
  })),
  ...PATHWAY_METADATA.map((pw) => ({
    id: `pw-${pw.id}`,
    title: `Pathway: ${pw.name}`,
    subtitle: `${pw.category} · ${pw.stageCount} stages · ${pw.reactionCount} reactions`,
    subject: 'biology' as const,
    kind: 'Pathway' as const,
    route: `/simulations/pathways?pathway=${pw.id}`,
    keywords: `${pw.name} ${pw.category} ${pw.overallEquation} ${pw.enzymeNames.join(' ')} ${pw.metabolites.map((m) => m.name).join(' ')} pathway`,
  })),
];

export function querySearchIndex(
  query: string,
  subjectFilter: 'all' | 'biology' | 'chemistry' | 'physics' | 'interdisciplinary' = 'all',
  kindFilter: 'all' | SearchEntry['kind'] = 'all',
): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  return SEARCH_INDEX.filter((entry) => {
    const subjectMatch = subjectFilter === 'all' || entry.subject === subjectFilter;
    const kindMatch = kindFilter === 'all' || entry.kind === kindFilter;
    if (!subjectMatch || !kindMatch) return false;
    if (!normalized) return true;
    return (
      entry.title.toLowerCase().includes(normalized) ||
      entry.subtitle.toLowerCase().includes(normalized) ||
      entry.keywords.toLowerCase().includes(normalized)
    );
  });
}
