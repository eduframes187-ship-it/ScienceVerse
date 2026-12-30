import { ALL_CALCULATOR_SUMMARIES } from '../../calculators/calculatorMetadata.ts';
import { isValidCalculatorRoute } from '../../calculators/urlState.ts';
import { CATEGORY_LABELS, PERIODIC_ELEMENTS } from '../../data/periodicTable.ts';
import { FEATURED_TOOLS, RECENT_RESOURCES } from '../../data/resources.ts';
import { BIOLOGY_CATEGORIES, CHEMISTRY_CATEGORIES, PHYSICS_CATEGORIES } from '../../data/subjects.ts';
import { TOPIC_SUMMARIES } from '../../data/topicSummaries.ts';
import { TOPIC_RETRIEVAL_METADATA } from './topicRetrievalMetadata.ts';
import { isValidVirtualLabRoute } from '../../laboratories/labUrlState.ts';
import { PATHWAY_METADATA } from '../../simulations/pathways/pathwayMetadata.ts';
import { isValidPathwayRoute } from '../../simulations/pathways/pathwayUrlState.ts';
import { VERIFIED_REACTIONS } from '../../simulations/reactionBalancer.ts';
import { VALIDATED_MIXTURES } from '../../simulations/reactions/reactionLabDatabase.ts';
import { isValidExplorerRoute } from '../../visualisations/explorerUrlState.ts';
import { SCIENCE_3D_MODEL_SUMMARIES } from '../../visualisations/models3dMetadata.ts';
import type { AiReferenceLink, ScienceSubjectScope } from '../types.ts';
import { expandScienceRetrievalAliases } from './languageDetector.ts';

export interface RetrievedKnowledgeItem {
  id: string;
  title: string;
  subject: ScienceSubjectScope;
  kind: AiReferenceLink['kind'];
  route: string;
  excerpt: string;
  equations?: string[];
  modelNote?: string;
  score: number;
}

const VALID_STATIC_ROUTES = new Set([
  '/',
  '/biology',
  '/chemistry',
  '/chemistry/periodic-table',
  '/physics',
  '/search',
  '/bookmarks',
  '/passport',
  '/revision',
  '/simulations/reactions',
  '/simulations/circuits',
  '/simulations/optics',
  '/simulations/physics',
]);

const VALID_TOPIC_ROUTES = new Set(TOPIC_SUMMARIES.map((t) => `/topic/${t.subject}/${t.slug}`));
const VALID_CATEGORY_ROUTES = new Set(
  [...BIOLOGY_CATEGORIES, ...CHEMISTRY_CATEGORIES, ...PHYSICS_CATEGORIES].map(
    (c) => `/${c.subject}?category=${c.id}`,
  ),
);

/**
 * Ensures any route emitted by Phase 2 AI strictly resolves to an existing React Router page/resource.
 */
export function isValidScienceVerseRoute(route: string): boolean {
  if (!route || !route.startsWith('/')) return false;
  return (
    VALID_STATIC_ROUTES.has(route) ||
    VALID_TOPIC_ROUTES.has(route) ||
    isValidExplorerRoute(route, SCIENCE_3D_MODEL_SUMMARIES) ||
    isValidVirtualLabRoute(route) ||
    isValidPathwayRoute(route, PATHWAY_METADATA) ||
    isValidCalculatorRoute(route, ALL_CALCULATOR_SUMMARIES) ||
    VALID_CATEGORY_ROUTES.has(route)
  );
}

const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁺': '+', '⁻': '-', '⁰': '0', '¹': '1', '²': '2',
  '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
};

export function normalizeSubscriptsOnly(raw: string): string {
  return raw.replace(/[₀₁₂₃₄₅₆₇₈₉⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => SUB_MAP[ch] ?? ch);
}

export function normalizeScientificText(raw: string): string {
  return normalizeSubscriptsOnly(raw).toLowerCase();
}

const STOPWORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'for', 'of',
  'in', 'on', 'at', 'to', 'from', 'by', 'with', 'about', 'into', 'how', 'what',
  'why', 'when', 'where', 'which', 'who', 'explain', 'tell', 'me', 'give', 'show',
  'can', 'you', 'please', 'find', 'calculate', 'compute', 'solve', 'define',
]);

/**
 * Expands case-sensitive SI unit tokens (such as mA, kΩ, mV, MHz) BEFORE lowercasing
 * so milliamperes (mA) never collides with Newton's second-law acceleration term (ma)
 * and Omega symbols (Ω / Ω) are preserved as resistance tokens.
 */
function expandCaseSensitiveScientificUnits(raw: string): string {
  return normalizeSubscriptsOnly(raw)
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?mA(?![A-Za-z])/g, '$1milliampere milliamperes ampere current ohm electrical ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?(?:µA|uA)(?![A-Za-z])/g, '$1microampere microamperes ampere current electrical ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?kA(?![A-Za-z])/g, '$1kiloampere ampere current electrical ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?(?:kΩ|kΩ|kohm|kohms)(?![A-Za-z])/gi, '$1kiloohm kiloohms ohm ohms resistance electrical ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?(?:MΩ|MΩ)(?![A-Za-z])/g, '$1megaohm ohm ohms resistance electrical ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?\s*)?(?:mΩ|mΩ)(?![A-Za-z])/g, '$1milliohm ohm ohms resistance electrical ')
    .replace(/(?:Ω|Ω)/g, ' ohm ohms resistance ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?)\s*mV(?![A-Za-z])/g, '$1 millivolt millivolts volt voltage ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?)\s*kV(?![A-Za-z])/g, '$1 kilovolt kilovolts volt voltage ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?)\s*V(?![A-Za-z])/g, '$1 volt volts voltage ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?)\s*A(?![A-Za-z])/g, '$1 ampere amperes current ')
    .replace(/(?<![A-Za-z])(\d+(?:\.\d+)?)\s*(?:kHz|MHz|GHz|Hz)(?![A-Za-z])/g, '$1 hertz frequency wave ');
}

export function tokenizeScienceQuery(rawQuery: string): string[] {
  const aliases = expandScienceRetrievalAliases(rawQuery);
  const unitExpanded = expandCaseSensitiveScientificUnits(rawQuery);
  const combined = normalizeScientificText([unitExpanded, ...aliases].join(' '));
  const rawTokens = combined.split(/[^a-z0-9+]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  return Array.from(new Set(rawTokens));
}

function scoreFieldMatch(tokens: string[], fieldText: string, weight: number): number {
  if (!fieldText || tokens.length === 0) return 0;
  const norm = normalizeScientificText(fieldText);
  let score = 0;
  for (const tok of tokens) {
    if (norm === tok) {
      score += weight * 2.2;
    } else if (new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(norm)) {
      score += weight;
    } else if (tok.length >= 4 && norm.includes(tok)) {
      score += weight * 0.6;
    }
  }
  return score;
}

function applySubjectAffinity(
  score: number,
  itemSubject: ScienceSubjectScope,
  preferredSubject?: ScienceSubjectScope,
): number {
  if (!preferredSubject || preferredSubject === 'interdisciplinary' || itemSubject === 'interdisciplinary') {
    return score;
  }
  return itemSubject === preferredSubject ? score * 1.2 : score * 0.55;
}

function getExactPhraseBonus(normQuery: string, title: string): number {
  const normTitle = normalizeScientificText(title);
  // Normalize parenthetical annotations cleanly (e.g. "Krebs (Citric Acid / TCA) Cycle" -> "krebs cycle")
  const simplifiedTitle = normTitle.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  let bonus = 0;
  if (normTitle.includes(normQuery) && normQuery.length >= 4) bonus += 10;

  // Check multi-word bi-grams from user query against both raw & simplified title
  const words = normQuery
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (normTitle.includes(bigram)) bonus += 7;
    else if (simplifiedTitle.includes(bigram)) bonus += 8;
  }
  return bonus;
}

/**
 * Searches verified SCIENCEVERSE datasets (TOPIC_SUMMARIES + TOPIC_RETRIEVAL_METADATA,
 * PATHWAY_METADATA, VALIDATED_MIXTURES, VERIFIED_REACTIONS, ALL_CALCULATOR_SUMMARIES,
 * SCIENCE_3D_MODEL_SUMMARIES, PERIODIC_ELEMENTS, FEATURED_TOOLS, RECENT_RESOURCES).
 * Never invents sources or routes.
 */
export function retrieveScienceKnowledge(
  rawQuery: string,
  preferredSubject?: ScienceSubjectScope,
  maxResults = 4,
): RetrievedKnowledgeItem[] {
  const tokens = tokenizeScienceQuery(rawQuery);
  if (tokens.length === 0) return [];

  const candidates: RetrievedKnowledgeItem[] = [];
  const normQuery = normalizeScientificText(rawQuery.trim());

  // Homonym guard: "cell" in electrochemical queries must not surface irrelevant Biology cell topics/models
  const hasElectrochemicalCellContext =
    /\b(?:cell\s+potential|electrode\s+potential|electrochem(?:istry|ical)|cathode|anode|nernst|galvanic|voltaic|electrolytic|faraday|redox|half[-\s]?cell|salt\s+bridge)\b/i.test(
      normQuery,
    ) || /e°?\s*cell|e0\s*cell/i.test(normQuery);
  const hasBiologicalCellContext =
    /\b(?:mitosis|meiosis|eukaryot(?:ic|e)?|prokaryot(?:ic|e)?|organelles?|chromosomes?|diploid|haploid|interphase|prophase|metaphase|anaphase|telophase|cytokinesis|nucleoid|ribosomes?|cell\s+division|cell\s+cycle|plasma\s+membrane|cell\s+wall|plant\s+cell|animal\s+cell|biology|biological|organism|axon|neuron|action\s+potential)\b/i.test(
      normQuery,
    );
  const suppressBiologyCellHomonym =
    hasElectrochemicalCellContext && !hasBiologicalCellContext && preferredSubject !== 'biology';

  // 1. Core Topic Lessons
  for (const topic of TOPIC_SUMMARIES) {
    if (suppressBiologyCellHomonym && topic.id.startsWith('bio-cell-')) {
      continue;
    }
    const meta = TOPIC_RETRIEVAL_METADATA[topic.id];
    const keyDefinitions = meta?.keyDefinitions ?? [];
    const explanationKeywords = meta?.explanationKeywords ?? '';
    let score =
      scoreFieldMatch(tokens, topic.title, 6) +
      scoreFieldMatch(tokens, topic.categoryName, 3.5) +
      scoreFieldMatch(tokens, topic.summary, 2.5) +
      scoreFieldMatch(tokens, keyDefinitions.map((d) => `${d.term} ${d.definition}`).join(' '), 2.2) +
      scoreFieldMatch(tokens, explanationKeywords, 1.4) +
      getExactPhraseBonus(normQuery, topic.title);

    score = applySubjectAffinity(score, topic.subject, preferredSubject);

    const route = `/topic/${topic.subject}/${topic.slug}`;
    if (score >= 4.5 && isValidScienceVerseRoute(route)) {
      const defHighlight = keyDefinitions[0]
        ? `${keyDefinitions[0].term}: ${keyDefinitions[0].definition}`
        : '';
      candidates.push({
        id: topic.id,
        title: topic.title,
        subject: topic.subject,
        kind: 'Topic',
        route,
        excerpt: `${topic.summary}${defHighlight ? ` ${defHighlight}` : ''}`,
        equations: meta?.equations ?? [],
        modelNote: meta?.modelNote,
        score,
      });
    }
  }

  // 2. 40 Biological Pathways
  for (const pw of PATHWAY_METADATA) {
    const pathwayCorpus = [
      pw.category,
      pw.overallEquation,
      pw.biologicalImportance,
      ...pw.stages.map((s) => `${s.name} ${s.summary}`),
      ...pw.enzymeNames,
      ...pw.metabolites.map((m) => `${m.name} ${m.formula ?? ''}`),
    ].join(' ');

    let score =
      scoreFieldMatch(tokens, pw.name, 6.2) +
      scoreFieldMatch(tokens, pw.category, 3) +
      scoreFieldMatch(tokens, pathwayCorpus, 1.8) +
      getExactPhraseBonus(normQuery, pw.name);

    score = applySubjectAffinity(score, 'biology', preferredSubject);

    const route = `/simulations/pathways?pathway=${pw.id}`;
    if (score >= 5 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `pw-${pw.id}`,
        title: `Biological Pathway: ${pw.name}`,
        subject: 'biology',
        kind: 'Pathway',
        route,
        excerpt: `${pw.biologicalImportance} Stages (${pw.stageCount}): ${pw.stages
          .slice(0, 4)
          .map((s) => s.name)
          .join(' → ')}.`,
        equations: [pw.overallEquation],
        modelNote: pw.simplificationScope,
        score,
      });
    }
  }

  // 3. Validated Chemical Mixtures & Balanced Reaction Examples
  for (const mix of VALIDATED_MIXTURES) {
    let score =
      scoreFieldMatch(tokens, mix.title, 5) +
      scoreFieldMatch(tokens, `${mix.balancedEquation} ${mix.reactionType}`, 3.5) +
      scoreFieldMatch(tokens, mix.scientificExplanation, 2);

    score = applySubjectAffinity(score, 'chemistry', preferredSubject);

    const route = '/simulations/reactions';
    if (score >= 5.5 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `mix-${mix.id}`,
        title: mix.title,
        subject: 'chemistry',
        kind: 'Simulation',
        route,
        excerpt: `${mix.scientificExplanation}${mix.isHazardousDemo && mix.hazardDisclaimer ? ` [Safety: ${mix.hazardDisclaimer}]` : ''}`,
        equations: [mix.balancedEquation],
        score,
      });
    }
  }

  for (const rxn of VERIFIED_REACTIONS) {
    let score =
      scoreFieldMatch(tokens, rxn.title, 5) +
      scoreFieldMatch(tokens, `${rxn.balanced} ${rxn.category}`, 3.2) +
      scoreFieldMatch(tokens, rxn.explanation, 2);

    score = applySubjectAffinity(score, 'chemistry', preferredSubject);

    const route = '/simulations/reactions';
    if (score >= 5.5 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `rxn-${rxn.id}`,
        title: rxn.title,
        subject: 'chemistry',
        kind: 'Simulation',
        route,
        excerpt: `${rxn.reactantsSummary} → ${rxn.productsSummary}. ${rxn.explanation}`,
        equations: [rxn.balanced],
        score,
      });
    }
  }

  // 4. Periodic Table Elements
  for (const el of PERIODIC_ELEMENTS) {
    const catLabel = CATEGORY_LABELS[el.category] ?? el.category;
    const exactElementName = tokens.includes(el.name.toLowerCase());
    const hasPeriodicContext = tokens.some((t) =>
      ['element', 'atomic', 'periodic', 'mass', 'electron', 'configuration', 'proton', 'symbol'].includes(t),
    );
    const hasElementCue =
      exactElementName ||
      (el.symbol.length >= 2 && tokens.includes(el.symbol.toLowerCase())) ||
      hasPeriodicContext;

    if (!hasElementCue) continue;

    let score =
      scoreFieldMatch(tokens, `${el.name} ${el.symbol}`, 5.5) +
      scoreFieldMatch(tokens, `${catLabel} ${el.electronConfig} ${el.summary}`, 1.6);
    if (exactElementName && hasPeriodicContext) {
      score += 3.5;
    }
    score = applySubjectAffinity(score, 'chemistry', preferredSubject);

    const route = '/chemistry/periodic-table';
    if (score >= 6 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `el-${el.atomicNumber}`,
        title: `${el.name} (${el.symbol}) — Element #${el.atomicNumber}`,
        subject: 'chemistry',
        kind: 'Resource',
        route,
        excerpt: `Atomic mass ${el.atomicMass} u · ${catLabel} · Electron configuration ${el.electronConfig} · Phase at STP: ${el.phaseSTP}. ${el.summary}`,
        score,
      });
    }
  }

  // 5. 3D Models
  for (const model of SCIENCE_3D_MODEL_SUMMARIES) {
    if (
      suppressBiologyCellHomonym &&
      model.subject === 'biology' &&
      /\bcell\b/i.test(`${model.name} ${model.category}`)
    ) {
      continue;
    }
    let score =
      scoreFieldMatch(tokens, model.name, 5.2) +
      scoreFieldMatch(tokens, `${model.category} ${model.formulaOrSubtitle} ${model.description}`, 2.1) +
      getExactPhraseBonus(normQuery, model.name);
    score = applySubjectAffinity(score, model.subject, preferredSubject);

    const route = `/explorer-3d?model=${model.id}`;
    if (score >= 5 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `m3d-${model.id}`,
        title: `3D Model: ${model.name}`,
        subject: model.subject,
        kind: '3D Model',
        route,
        excerpt: `${model.formulaOrSubtitle ? `${model.formulaOrSubtitle} — ` : ''}${model.description}`,
        score,
      });
    }
  }

  // 6. Verified Calculators & Interactive Labs
  for (const calc of ALL_CALCULATOR_SUMMARIES) {
    // Prevent generic words like "mass" on chemistry/physics queries from surfacing BMI Calculator
    if (calc.id === 'bio-bmi') {
      const hasBmiContext = /\b(?:bmi|body\s+mass\s+index|height|obesity|overweight|underweight|human)\b/i.test(normQuery);
      if (!hasBmiContext) continue;
    }
    if (suppressBiologyCellHomonym && calc.id === 'bio-cell-division') {
      continue;
    }

    let score =
      scoreFieldMatch(tokens, calc.name, 5) +
      scoreFieldMatch(tokens, `${calc.category} ${calc.description}`, 2.3) +
      getExactPhraseBonus(normQuery, calc.name);
    score = applySubjectAffinity(score, calc.subject, preferredSubject);

    const route = `/tools/calculators?subject=${calc.subject}&calc=${calc.id}`;
    if (score >= 5.2 && isValidScienceVerseRoute(route)) {
      candidates.push({
        id: `calc-${calc.id}`,
        title: calc.name,
        subject: calc.subject,
        kind: 'Calculator',
        route,
        excerpt: `${calc.description} Inputs: ${calc.fieldLabels.join(', ')}.`,
        equations: [`$${calc.formulaTex}$`],
        modelNote: calc.assumptions,
        score,
      });
    }
  }

  for (const tool of FEATURED_TOOLS) {
    let score =
      scoreFieldMatch(tokens, tool.name, 4.8) +
      scoreFieldMatch(tokens, `${tool.description} ${tool.highlights.join(' ')}`, 2);
    score = applySubjectAffinity(score, tool.subject, preferredSubject);

    if (score >= 5 && isValidScienceVerseRoute(tool.route)) {
      candidates.push({
        id: `tool-${tool.id}`,
        title: tool.name,
        subject: tool.subject,
        kind: tool.kind.toLowerCase().includes('lab') ? 'Lab' : 'Simulation',
        route: tool.route,
        excerpt: tool.description,
        score,
      });
    }
  }

  for (const res of RECENT_RESOURCES) {
    let score =
      scoreFieldMatch(tokens, res.title, 4.8) +
      scoreFieldMatch(tokens, res.summary, 2);
    score = applySubjectAffinity(score, res.subject, preferredSubject);

    if (score >= 5 && isValidScienceVerseRoute(res.route)) {
      candidates.push({
        id: `res-${res.id}`,
        title: res.title,
        subject: res.subject,
        kind: 'Resource',
        route: res.route,
        excerpt: res.summary,
        score,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const seenRoutes = new Set<string>();
  const results: RetrievedKnowledgeItem[] = [];

  for (const item of candidates) {
    if (seenRoutes.has(item.route)) continue;
    seenRoutes.add(item.route);
    results.push(item);
    if (results.length >= maxResults) break;
  }

  return results;
}
