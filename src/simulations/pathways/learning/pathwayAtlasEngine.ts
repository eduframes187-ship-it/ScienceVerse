import type { PathwayCategory, PathwayDefinition } from '../pathwaySchema.ts';

export type PathwayVisualMode = 'full-3d' | 'diagram' | 'hybrid';

export type AtlasQuestionKind = 'mcq' | 'sequence' | 'identification' | 'equation';

export interface AtlasAssessmentQuestion {
  id: string;
  kind: AtlasQuestionKind;
  prompt: string;
  hint: string;
  revisionReactionIndex: number;
  explanation: string;
  // Used for mcq, identification, and equation
  options?: string[];
  correctIndex?: number;
  // Used for sequence ordering
  orderedItems?: string[];
  initialItems?: string[];
}

const FULL_3D_IDS = new Set([
  'oxphos-atp-synthase-3d',
  'psii-photolysis-3d',
  'dna-replication-3d',
  'transcription-3d',
  'rna-splicing-3d',
  'translation-3d',
  'protein-folding-3d',
]);

const HYBRID_IDS = new Set([
  'cellular-respiration-3d',
  'etc-3d',
  'photosynthesis-overview-3d',
  'light-reactions-3d',
  'photosynthetic-etc-3d',
  'psi-nadph-3d',
  'insulin-signalling-3d',
  'glucagon-signalling-3d',
  'gpcr-signalling-3d',
  'rtk-signalling-3d',
  'mapk-erk-signalling-3d',
  'jak-stat-signalling-3d',
  'calcium-signalling-3d',
  'apoptosis-signalling-3d',
]);

export function getPathwayVisualMode(pathway: PathwayDefinition): PathwayVisualMode {
  if (FULL_3D_IDS.has(pathway.id)) return 'full-3d';
  if (HYBRID_IDS.has(pathway.id)) return 'hybrid';
  return 'diagram';
}

export function getVisualModeBadgeLabel(mode: PathwayVisualMode): string {
  switch (mode) {
    case 'full-3d':
      return 'Full 3D Model';
    case 'hybrid':
      return 'Hybrid 3D + Diagram';
    case 'diagram':
      return 'Interactive Diagram';
  }
}

export function searchAtlasPathways(
  pathways: PathwayDefinition[],
  query: string,
  category: 'All' | PathwayCategory = 'All',
): PathwayDefinition[] {
  const q = query.trim().toLowerCase();
  return pathways.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (!q) return true;
    if (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.overallEquation.toLowerCase().includes(q) ||
      p.biologicalImportance.toLowerCase().includes(q)
    ) {
      return true;
    }
    if (
      p.enzymes.some(
        (e) => e.name.toLowerCase().includes(q) || e.shortLabel.toLowerCase().includes(q),
      )
    ) {
      return true;
    }
    if (
      p.metabolites.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.shortLabel.toLowerCase().includes(q) ||
          (m.formula ?? '').toLowerCase().includes(q),
      )
    ) {
      return true;
    }
    return p.compartments.some((c) => c.name.toLowerCase().includes(q));
  });
}

const RELATED_PARTNER_MAP: Record<string, string[]> = {
  'cellular-respiration-3d': ['glycolysis-3d', 'pyruvate-oxidation-3d', 'krebs-3d', 'oxphos-atp-synthase-3d'],
  'glycolysis-3d': ['pyruvate-oxidation-3d', 'fermentation-3d', 'gluconeogenesis-3d', 'cellular-respiration-3d'],
  'pyruvate-oxidation-3d': ['glycolysis-3d', 'krebs-3d', 'cellular-respiration-3d', 'beta-oxidation-3d'],
  'krebs-3d': ['pyruvate-oxidation-3d', 'etc-3d', 'cellular-respiration-3d', 'urea-cycle-3d'],
  'etc-3d': ['krebs-3d', 'oxphos-atp-synthase-3d', 'cellular-respiration-3d', 'photosynthetic-etc-3d'],
  'oxphos-atp-synthase-3d': ['etc-3d', 'cellular-respiration-3d', 'light-reactions-3d', 'krebs-3d'],
  'fermentation-3d': ['glycolysis-3d', 'cellular-respiration-3d', 'pyruvate-oxidation-3d', 'gluconeogenesis-3d'],
  'photosynthesis-overview-3d': ['light-reactions-3d', 'psii-photolysis-3d', 'calvin-3d', 'psi-nadph-3d'],
  'calvin-3d': ['photosynthesis-overview-3d', 'psi-nadph-3d', 'light-reactions-3d', 'glycolysis-3d'],
  'dna-replication-3d': ['transcription-3d', 'rna-splicing-3d', 'translation-3d', 'apoptosis-signalling-3d'],
  'transcription-3d': ['dna-replication-3d', 'rna-splicing-3d', 'translation-3d', 'protein-folding-3d'],
  'rna-splicing-3d': ['transcription-3d', 'translation-3d', 'dna-replication-3d', 'protein-folding-3d'],
  'translation-3d': ['transcription-3d', 'rna-splicing-3d', 'protein-folding-3d', 'dna-replication-3d'],
  'insulin-signalling-3d': ['glycolysis-3d', 'glycogenesis-3d', 'lipogenesis-3d', 'glucagon-signalling-3d'],
  'glucagon-signalling-3d': ['glycogenolysis-3d', 'gluconeogenesis-3d', 'lipolysis-3d', 'insulin-signalling-3d'],
};

export function getRelatedPathways(
  pathway: PathwayDefinition,
  allPathways: PathwayDefinition[],
): PathwayDefinition[] {
  const mappedIds = RELATED_PARTNER_MAP[pathway.id] ?? [];
  const results: PathwayDefinition[] = [];
  for (const id of mappedIds) {
    const found = allPathways.find((p) => p.id === id && p.id !== pathway.id);
    if (found) results.push(found);
  }
  for (const cand of allPathways) {
    if (results.length >= 4) break;
    if (cand.id !== pathway.id && cand.category === pathway.category && !results.some((r) => r.id === cand.id)) {
      results.push(cand);
    }
  }
  return results.slice(0, 4);
}

function deterministicShuffle(items: string[], seedStr: string): string[] {
  if (items.length <= 1) return [...items];
  const copy = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  // Rotate and swap so the initial sequence is never trivially identical when length >= 2
  const shift = 1 + (seed % (copy.length - 1));
  const rotated = [...copy.slice(shift), ...copy.slice(0, shift)];
  if (rotated.every((val, idx) => val === items[idx])) {
    const tmp = rotated[0];
    rotated[0] = rotated[1];
    rotated[1] = tmp;
  }
  return rotated;
}

export function buildAtlasAssessmentSuite(pathway: PathwayDefinition): AtlasAssessmentQuestion[] {
  const questions: AtlasAssessmentQuestion[] = [];

  // 1. Verified MCQ(s)
  for (let i = 0; i < Math.min(2, pathway.quizQuestions.length); i++) {
    const q = pathway.quizQuestions[i];
    questions.push({
      id: `${pathway.id}-${q.id}`,
      kind: 'mcq',
      prompt: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      hint: `Inspect the active stages of ${pathway.name} in Section 1 (${pathway.stages[0]?.compartmentName ?? 'primary compartment'}).`,
      revisionReactionIndex: Math.min(i, Math.max(0, pathway.reactions.length - 1)),
      explanation: q.explanation,
    });
  }

  // 2. Sequence Ordering Question from stages or reactions
  const orderedLabels =
    pathway.stages.length >= 3
      ? pathway.stages.slice(0, 4).map((s) => `${s.name} (${s.compartmentName})`)
      : pathway.reactions.slice(0, 4).map((r) => r.title);

  if (orderedLabels.length >= 3) {
    questions.push({
      id: `${pathway.id}-seq-1`,
      kind: 'sequence',
      prompt: `Arrange these key phases of ${pathway.name} in their correct biological sequence (first to last):`,
      orderedItems: orderedLabels,
      initialItems: deterministicShuffle(orderedLabels, pathway.id),
      hint: `Use the Horizontal Stage Timeline under the 3D/Diagram viewer in Section 1 to follow stages 1 → ${orderedLabels.length}.`,
      revisionReactionIndex: 0,
      explanation: `Correct biological progression: ${orderedLabels.join(' → ')}.`,
    });
  }

  // 3. Enzyme / Molecule Identification Question
  const targetRxn = pathway.reactions[Math.min(1, pathway.reactions.length - 1)] ?? pathway.reactions[0];
  const targetEnz = pathway.enzymes.find((e) => e.id === targetRxn?.enzymeId) ?? pathway.enzymes[0];
  if (targetRxn && targetEnz) {
    const distractorEnzymes = pathway.enzymes.filter((e) => e.id !== targetEnz.id).slice(0, 2).map((e) => e.name);
    const fallbacks = ['Hexokinase (glycolytic control)', 'ATP synthase F₀F₁ complex', 'RuBisCO carboxylase'].filter(
      (n) => n !== targetEnz.name && !distractorEnzymes.includes(n),
    );
    const rawOpts = [targetEnz.name, ...distractorEnzymes, ...fallbacks].slice(0, 4);
    const orderedOpts = deterministicShuffle(rawOpts, `${pathway.id}-enz`);
    const correctIdx = orderedOpts.indexOf(targetEnz.name);
    questions.push({
      id: `${pathway.id}-id-1`,
      kind: 'identification',
      prompt: `Which enzyme or molecular complex directly drives Step ${targetRxn.stepNumber} ("${targetRxn.title}")?`,
      options: orderedOpts,
      correctIndex: correctIdx >= 0 ? correctIdx : 0,
      hint: `Select Step ${targetRxn.stepNumber} in Section 1 and inspect the catalysing enzyme in "${pathway.stages.find((s) => s.id === targetRxn.stageId)?.compartmentName ?? 'the active compartment'}".`,
      revisionReactionIndex: Math.max(0, pathway.reactions.indexOf(targetRxn)),
      explanation: `${targetEnz.name} (${targetEnz.ecOrFamily || 'biological catalyst'}) catalyses ${targetRxn.title}: ${targetEnz.functionDesc}`,
    });
  }

  // 4. Overall Equation / Thermodynamic Reasoning Question
  const firstRxn = pathway.reactions[0];
  if (firstRxn) {
    const primaryCompartment = pathway.compartments[0]?.name ?? 'cellular compartment';
    const eqCorrect = `${pathway.overallEquation} — occurring in ${primaryCompartment}`;
    const eqWrong1 = `${pathway.overallEquation} — occurring exclusively outside the plasma membrane via free diffusion`;
    const eqWrong2 = `A zero-energy passive equilibrium requiring no enzyme specificity or cofactor coupling`;
    const eqOpts = deterministicShuffle([eqCorrect, eqWrong1, eqWrong2], `${pathway.id}-eq`);
    questions.push({
      id: `${pathway.id}-eq-1`,
      kind: 'equation',
      prompt: `Which statement accurately describes the overall stoichiometry and compartmental context of ${pathway.name}?`,
      options: eqOpts,
      correctIndex: Math.max(0, eqOpts.indexOf(eqCorrect)),
      hint: `Review the overall reaction equation in the header and Section 2 under "Inputs & Outputs".`,
      revisionReactionIndex: 0,
      explanation: `${pathway.name} summarises as "${pathway.overallEquation}" inside ${primaryCompartment}. ${pathway.biologicalImportance}`,
    });
  }

  return questions;
}
