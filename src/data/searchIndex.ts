import type { SearchEntry } from '../types/science';
import { BIOLOGY_CATEGORIES, CHEMISTRY_CATEGORIES, PHYSICS_CATEGORIES } from './subjects';
import { TOPICS } from './topics';
import { FEATURED_TOOLS, RECENT_RESOURCES } from './resources';
import { ALL_CALCULATORS } from '../calculators';
import { SCIENCE_3D_MODELS } from '../visualisations/models3d';
import { BIOLOGICAL_PATHWAYS } from '../simulations/biologicalPathwaysData';
import { SCIENTIFIC_SCALES } from '../universe/scaleHierarchy';
import { SCIENCE_TIMELINE } from '../universe/timelineData';

export const SEARCH_INDEX: SearchEntry[] = [
  ...TOPICS.map((topic) => ({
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
      ...topic.keyDefinitions.map((d) => d.term),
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
  ...ALL_CALCULATORS.map((calc) => ({
    id: `calc-${calc.id}`,
    title: calc.name,
    subtitle: `${calc.subject.charAt(0).toUpperCase() + calc.subject.slice(1)} Calculator · ${calc.category}`,
    subject: calc.subject,
    kind: 'Tool' as const,
    route: `/tools/calculators?subject=${calc.subject}&calc=${calc.id}`,
    keywords: [calc.name, calc.category, calc.description, ...calc.variables.map((v) => v.meaning)].join(' '),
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
    route: '/labs',
    keywords: 'microscope cell slide magnification fov biology lab experiment',
  },
  {
    id: 'exp-labs-chem-titration',
    title: 'Acid-Base Titration Experiment Bench',
    subtitle: 'Burette, pipette, pH curve & phenolphthalein endpoint lab',
    subject: 'chemistry',
    kind: 'Experiment',
    route: '/labs',
    keywords: 'titration acid base burette pipette ph indicator neutralization experiment',
  },
  {
    id: 'exp-labs-phys-circuit',
    title: 'DC Circuit Measurement & Ohm Bench',
    subtitle: 'Series/parallel resistance, ammeter, voltmeter & switch experiment',
    subject: 'physics',
    kind: 'Experiment',
    route: '/labs',
    keywords: 'circuit ammeter voltmeter series parallel switch resistor experiment',
  },
  {
    id: 'quiz-centre-entry',
    title: 'SCIENCEVERSE Quiz Centre',
    subtitle: '6-format interactive quizzes across Biology, Chemistry & Physics',
    subject: 'interdisciplinary',
    kind: 'Quiz',
    route: '/quizzes',
    keywords: 'quiz mcq true false numerical matching diagram questions test',
  },
  {
    id: 'mod-explore-museum',
    title: 'Explore Mode · Interactive Science Museum',
    subtitle: 'Guided 3D tours, annotations, related concepts & adaptive graphics',
    subject: 'interdisciplinary',
    kind: 'Tool',
    route: '/explore',
    keywords: 'explore mode science museum 3d tour annotations guided',
  },
  {
    id: 'mod-inside-science',
    title: 'Inside the Science · 7-Scale Zoom Hierarchy',
    subtitle: 'Organism → Organ → Tissue → Cell → Organelle → Molecule → Atom',
    subject: 'biology',
    kind: 'Tool',
    route: '/inside-science',
    keywords: 'scale hierarchy organism organ tissue cell organelle molecule atom zoom',
  },
  {
    id: 'mod-concept-universe',
    title: 'Concept Universe · Visual Knowledge Graph',
    subtitle: 'Interactive cross-subject graph of topics, formulas & pathways',
    subject: 'interdisciplinary',
    kind: 'Tool',
    route: '/concept-universe',
    keywords: 'concept universe knowledge graph map relationships formulas pathways',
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
  {
    id: 'mod-science-timeline',
    title: 'Science Discovery Timeline',
    subtitle: 'Chronological milestones from Galileo & Hooke to DNA double helix',
    subject: 'interdisciplinary',
    kind: 'Resource',
    route: '/timeline',
    keywords: 'timeline history discoveries scientists hooke newton mendeleev dna',
  },
  ...SCIENCE_3D_MODELS.map((model) => ({
    id: `m3d-${model.id}`,
    title: `3D Model: ${model.name}`,
    subtitle: `${model.category} · ${model.formulaOrSubtitle}`,
    subject: model.subject,
    kind: '3D Model' as const,
    route: `/explore?model=${model.id}`,
    keywords: `${model.name} ${model.category} ${model.formulaOrSubtitle} ${model.description} 3d model`,
  })),
  ...BIOLOGICAL_PATHWAYS.map((pw) => ({
    id: `pw-${pw.id}`,
    title: `Pathway: ${pw.name}`,
    subtitle: `${pw.location} · ${pw.steps.length} animated stages`,
    subject: 'biology' as const,
    kind: 'Pathway' as const,
    route: '/simulations/pathways',
    keywords: `${pw.name} ${pw.location} ${pw.overallInput} ${pw.overallOutput} ${pw.summary} pathway`,
  })),
  ...SCIENTIFIC_SCALES.map((sc) => ({
    id: `scale-${sc.id}`,
    title: `Scale: ${sc.title} (${sc.approxSizeLabel})`,
    subtitle: `${sc.observationTool} · Inside the Science`,
    subject: sc.subject,
    kind: 'Resource' as const,
    route: `/inside-science?scale=${sc.id}`,
    keywords: `${sc.title} ${sc.approxSizeLabel} ${sc.keyStructures.join(' ')} scale`,
  })),
  ...SCIENCE_TIMELINE.map((ev) => ({
    id: `tl-${ev.id}`,
    title: `${ev.yearLabel} — ${ev.title}`,
    subtitle: `${ev.scientistOrGroup} · Science Timeline`,
    subject: ev.subject,
    kind: 'Resource' as const,
    route: '/timeline',
    keywords: `${ev.yearLabel} ${ev.scientistOrGroup} ${ev.title} ${ev.summary} timeline`,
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
