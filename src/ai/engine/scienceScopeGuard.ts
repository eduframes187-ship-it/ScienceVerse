import { SCIENCE_3D_MODEL_SUMMARIES } from '../../visualisations/models3dMetadata.ts';
import type { ChatMessage, ScienceSubjectScope, ScopeClassificationKind } from '../types.ts';
import { expandScienceRetrievalAliases } from './languageDetector.ts';

export type UnsupportedCapabilityKind = 'translation' | 'image-analysis';

export interface ScopeClassification {
  kind: ScopeClassificationKind;
  subject: ScienceSubjectScope;
  confidence: number;
  reason: string;
  clarificationOptions?: string[];
  usedConversationContext: boolean;
  unsupportedCapability?: UnsupportedCapabilityKind;
}

const BIOLOGY_TERMS = [
  'biology', 'cell', 'cells', 'organelle', 'mitochondria', 'mitochondrion', 'chloroplast',
  'ribosome', 'nucleus', 'nucleoid', 'prokaryote', 'eukaryote', 'prokaryotic', 'eukaryotic',
  'dna', 'rna', 'mrna', 'trna', 'codon', 'anticodon', 'transcription', 'translation',
  'replication', 'helicase', 'polymerase', 'gene', 'genetics', 'allele', 'genotype', 'phenotype',
  'mendel', 'mendelian', 'punnett', 'hardy', 'weinberg', 'chromosome', 'mitosis', 'meiosis',
  'photosynthesis', 'calvin', 'thylakoid', 'chlorophyll', 'rubisco', 'respiration', 'glycolysis',
  'krebs', 'citric', 'pyruvate', 'atp', 'nadh', 'fadh2', 'enzyme', 'substrate', 'metabolism',
  'fermentation', 'osmosis', 'diffusion', 'membrane', 'heart', 'circulatory', 'respiratory',
  'neuron', 'synapse', 'axon', 'action potential', 'endocrine', 'hormone', 'insulin', 'glucagon',
  'kidney', 'nephron', 'evolution', 'natural selection', 'ecosystem', 'trophic', 'microscope',
  'specimen', 'bmi', 'body mass index', 'tissue', 'organ', 'blood', 'oxygen transport', 'hemoglobin',
  'urea cycle', 'beta oxidation', 'gluconeogenesis', 'glycogenesis', 'apoptosis', 'mapk',
];

const CHEMISTRY_TERMS = [
  'chemistry', 'chemical', 'atom', 'atomic', 'molecule', 'molecular', 'element', 'periodic table',
  'proton', 'neutron', 'electron', 'orbital', 'valence', 'ionic', 'covalent', 'metallic bond',
  'hydrogen bond', 'stoichiometry', 'mole', 'moles', 'molar mass', 'atomic mass', 'molecular mass',
  'molarity', 'molality', 'dilution', 'avogadro', 'empirical formula', 'limiting reagent',
  'percent composition', 'acid', 'base', 'alkali', 'ph', 'poh', 'titration', 'neutralisation',
  'neutralization', 'buffer', 'henderson-hasselbalch', 'pka', 'pkb', 'conjugate acid', 'conjugate base',
  'equilibrium', 'reaction quotient', 'ice table', 'kc', 'qc', 'le chatelier',
  'electrochemistry', 'electrochemical', 'cell potential', 'electrode potential', 'reduction potential',
  'nernst', 'faraday', 'cathode', 'anode', 'galvanic', 'voltaic',
  'kinetics', 'rate constant', 'rate law', 'integrated rate', 'half-life', 'arrhenius', 'activation energy',
  'indicator', 'phenolphthalein', 'reaction', 'reactant', 'product',
  'balance', 'balancing', 'combustion', 'decomposition', 'precipitation', 'precipitate', 'redox',
  'oxidation', 'reduction', 'enthalpy', 'entropy', 'gibbs', 'exothermic', 'endothermic', 'ideal gas',
  'boyle', 'charles', 'kelvin', 'kpa', 'atm', 'gas law', 'sodium', 'chloride', 'sulfate', 'nitrate',
  'carbonate', 'hydroxide', 'peroxide', 'methane', 'glucose', 'carbon', 'hydrogen', 'nitrogen',
  'oxygen', 'helium', 'lithium', 'calcium', 'potassium', 'magnesium', 'copper', 'iron', 'zinc',
  'water molecule', 'h2o', 'co2', 'nacl', 'hcl', 'naoh', 'h2so4', 'c6h12o6', 'nh4cl', 'h2o2',
  'cuso4', 'caco3', 'agno3', 'electronegativity', 'electron configuration', 'ionization energy', 'catalyst',
];

const PHYSICS_TERMS = [
  'physics', 'motion', 'kinematics', 'speed', 'velocity', 'acceleration', 'displacement',
  'distance', 'projectile', 'free fall', 'gravity', 'gravitational', 'newton', 'force', 'mass',
  'weight', 'friction', 'inertia', 'momentum', 'impulse', 'work done', 'kinetic energy',
  'potential energy', 'mechanical energy', 'conservation of energy', 'power', 'watt', 'joule',
  'torque', 'pendulum', 'shm', 'harmonic motion', 'wave', 'waves', 'wavelength', 'frequency',
  'amplitude', 'hertz', 'interference', 'diffraction', 'refraction', 'reflection', 'snell',
  'critical angle', 'total internal reflection', 'optics', 'mirror', 'mirrors', 'lens', 'lenses',
  'concave', 'convex', 'focal length', 'magnification', 'real image', 'virtual image',
  'electricity', 'circuit', 'circuits', 'voltage', 'volt', 'current', 'ampere', 'resistance',
  'resistor', 'ohm', 'kirchhoff', 'kcl', 'kvl', 'capacitor', 'capacitance', 'diode', 'led',
  'transistor', 'potentiometer', 'series circuit', 'parallel circuit', 'electrical power',
  'magnetic', 'electromagnetic', 'thermodynamics', 'heat capacity', 'specific heat', 'sensible heat',
  'latent heat', 'thermal energy', 'calorimetry', 'heat of fusion', 'heat of vaporization', 'kelvin',
];

const MATH_CONTEXT_SIGNALS = [
  'calculate', 'compute', 'solve', 'equation', 'formula', 'derive', 'derivative', 'integral',
  'quadratic', 'algebra', 'factor', 'polynomial', 'matrix', 'percent', 'tip', 'interest rate',
  'triangle', 'hypotenuse', 'logarithm', 'log', 'sine', 'cosine', 'x^2', 'dx',
];

const OBVIOUS_OUT_OF_SCOPE_PATTERNS = [
  /\b(recipe|cooking|biryani|pasta|cake|bake|movie|cinema|actor|actress|celebrity|song|lyrics|cricket|football|world cup|ipl|nba|stock market|crypto|bitcoin|politics|election|president|prime minister|horoscope|astrology|zodiac|poem|novel|essay on my holiday|translate this email|tax|gst)\b/i,
];

const AMBIGUOUS_SINGLE_TERMS: Record<string, string[]> = {
  cell: ['Biology (eukaryotic/prokaryotic living cell)', 'Chemistry/Physics (electrochemical or battery cell)'],
  power: ['Physics (mechanical/electrical power P = W/t or P = VI)', 'Chemistry (pH/logarithmic powers)'],
  work: ['Physics (mechanical work W = F·d cosθ)', 'Chemistry (thermodynamic PΔV work)'],
  energy: ['Physics (kinetic, potential, and electrical energy)', 'Biology (ATP and cellular respiration)', 'Chemistry (enthalpy and activation energy)'],
  reaction: ['Chemistry (chemical reactions & equation balancing)', 'Physics (Newton’s Third Law action–reaction force pairs)'],
  wave: ['Physics (mechanical, sound & electromagnetic waves)', 'Chemistry (electron wavefunctions / orbitals)'],
  nucleus: ['Biology (eukaryotic genetic organelle)', 'Chemistry/Physics (atomic nucleus of protons & neutrons)'],
};

const FOLLOWUP_PHRASES = [
  'what about', 'how about', 'explain more', 'explain that', 'step by step', 'steps',
  'show steps', 'why', 'how does it work', 'convert', 'and if', 'what if', 'another example',
  'formula', 'equation', 'in biology', 'in chemistry', 'in physics', 'more detail',
];

const SCIENCE_UNIT_REGEX =
  /\b\d+(?:\.\d+)?\s*(?:m\/s\^?2?|m\/s|km\/h|kg|g\/mol|g|mol\/l|mol|mM|uM|µM|L|mL|kPa|atm|kJ\/mol|J\/mol|kJ\/kg|J\/kg|J\/\(kg[·*]?K\)|K|°C|C|N|J|kJ|W|V|A|Ω|ohm|Hz|nm|cm|mm|M|uF|µF|s\^-?1)\b/;

const CHEMICAL_ARROW_REGEX = /(?:->|→|=>|⇌)/;
const CHEMICAL_FORMULA_HINT = /\b(?:H2O|CO2|O2|N2|H2|NaOH|HCl|H2SO4|CH4|C6H12O6|NaCl|CaCO3|Fe2O3|Pb\(NO3\)2|Ca\(OH\)2|NH4Cl|H2O2|AgNO3|CuSO4)\b/i;

const MODEL_SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

const MODEL_STOP_TOKENS = new Set([
  '3d', 'model', 'and', 'of', 'the', 'ring', 'simplified', 'shells', 'orbitals',
  'rays', 'fields', 'chamber', 'regions', 'site', 'complex', 'converging', 'optical',
]);

const GENERIC_SINGLE_MODEL_TOKENS = new Set([
  'water', 'human', 'animal', 'plant', 'cell', 'cells', 'carbon', 'oxide', 'dioxide',
  'acid', 'atom', 'double', 'helix', 'heart', 'brain', 'active', 'crystal', 'lattice',
  'ionic', 'convex', 'lens', 'wave', 'fields', 'trajectory', 'apex',
]);

interface DerivedModelMatcher {
  id: string;
  subject: 'biology' | 'chemistry' | 'physics';
  phrases: string[];
  distinctiveTokens: string[];
  contextualTokens: string[];
  formulas: string[];
}

const EXPLORER_MODEL_MATCHERS: DerivedModelMatcher[] = SCIENCE_3D_MODEL_SUMMARIES.map((m) => {
  const ascii = m.name.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (ch) => MODEL_SUB_MAP[ch] ?? ch);
  const parenMatches = Array.from(ascii.matchAll(/\(([^)]+)\)/g), (g) => g[1]);
  const formulas = parenMatches
    .flatMap((inner) => inner.split(/[^A-Za-z0-9]+/))
    .filter((tok) => tok.length >= 3 && /[A-Z]/.test(tok) && (/\d/.test(tok) || /^[A-Z][a-z]/.test(tok)))
    .map((tok) => tok.toLowerCase());

  const cleanedBase = ascii
    .replace(/\([^)]*\)/g, ' ')
    .replace(/α-d-/gi, ' ')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleanedBase.split(' ').filter((w) => w.length >= 3 && !MODEL_STOP_TOKENS.has(w));
  const phrases: string[] = [];
  if (cleanedBase.split(' ').length >= 2) {
    phrases.push(cleanedBase);
  }
  for (let i = 0; i < words.length - 1; i++) {
    phrases.push(`${words[i]} ${words[i + 1]}`);
  }
  if (/\bb-dna\b/i.test(ascii)) phrases.push('b-dna', 'dna');
  if (/\bem wave\b|\b3d e & b\b/i.test(ascii)) phrases.push('em wave');

  const distinctiveTokens = words.filter((w) => w.length >= 5 && !GENERIC_SINGLE_MODEL_TOKENS.has(w));
  const contextualTokens = words.filter((w) => GENERIC_SINGLE_MODEL_TOKENS.has(w));

  return {
    id: m.id,
    subject: m.subject,
    phrases: Array.from(new Set(phrases)),
    distinctiveTokens: Array.from(new Set(distinctiveTokens)),
    contextualTokens: Array.from(new Set(contextualTokens)),
    formulas: Array.from(new Set(formulas)),
  };
});

function hasWordToken(text: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

function matchSupportedExplorerModels(
  expandedLower: string,
  rawLower: string,
): Array<{ id: string; subject: 'biology' | 'chemistry' | 'physics' }> {
  const has3DOrModelContext = /\b(?:3d|model|explorer|molecule|structure|geometry|inspect|show|explore|view|visuali[sz]e)\b/i.test(
    expandedLower,
  );
  const hits: Array<{ id: string; subject: 'biology' | 'chemistry' | 'physics' }> = [];

  for (const m of EXPLORER_MODEL_MATCHERS) {
    const matchedFormula = m.formulas.some((f) => hasWordToken(rawLower, f) || hasWordToken(expandedLower, f));
    const matchedPhrase = m.phrases.some((p) => expandedLower.includes(p));
    const matchedDistinctive = m.distinctiveTokens.some((t) => hasWordToken(expandedLower, t));
    const matchedContextual =
      has3DOrModelContext &&
      /\b(?:3d\s+model|explorer|molecular\s+structure)\b/i.test(expandedLower) &&
      m.contextualTokens.some((t) => hasWordToken(expandedLower, t));

    if (matchedFormula || matchedPhrase || matchedDistinctive || matchedContextual) {
      hits.push({ id: m.id, subject: m.subject });
    }
  }
  return hits;
}

function scoreKeywords(text: string, terms: string[]): string[] {
  const hits: string[] = [];
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = term.includes(' ') ? new RegExp(escaped, 'i') : new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) hits.push(term);
  }
  return hits;
}

function getRecentScopeFromHistory(history: ChatMessage[]): ScienceSubjectScope | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    if (msg.subjectScope && msg.scopeKind !== 'out-of-scope' && msg.scopeKind !== 'pure-math-redirect') {
      return msg.subjectScope;
    }
  }
  return null;
}

const UNSUPPORTED_TRANSLATION_TARGET_REGEX =
  /\btranslate\b.*\b(?:into|to|in)\s+(?:tamil|hindi|spanish|french|german|english|telugu|malayalam|kannada|bengali|marathi|urdu|arabic|chinese|japanese|korean|portuguese|italian|russian|[a-z]+\s+language)\b/i;

const UNSUPPORTED_TRANSLATE_PHRASE_REGEX =
  /\btranslate\s+(?:this|that|it|above|the\s+(?:explanation|answer|response|summary|definition|text|notes?))\b/i;

const UNSUPPORTED_TRANSLATE_GENERIC_REGEX = /\btranslate\b/i;

const BIO_OR_GEOM_TRANSLATE_EXCLUSIONS =
  /\b(?:mrna|rna|codon|anticodon|ribosome|trna|polypeptide|amino\s+acid|protein\s+synthesis|axis|axes|vector|coordinate|coordinates|polygon|shape)\b/i;

const UNSUPPORTED_IMAGE_ACTION_REGEX =
  /\b(?:analyze|analyse|inspect|examine|read|interpret|scan|describe|identify|check|diagnose|classify)\b[^?.!]*\b(?:this|the\s+attached|the\s+uploaded|my)\s+(?:[a-z0-9-]+\s+){0,3}(?:image|photo|picture|screenshot|diagram|figure|micrograph|slide|scan|chart|graph)\b/i;

const UNSUPPORTED_IMAGE_QUESTION_REGEX =
  /\b(?:what(?:'s| is)\s+(?:in|shown\s+in|on|depicted\s+in)|explain)\s+(?:this|the\s+attached|the\s+uploaded|my)\s+(?:[a-z0-9-]+\s+){0,3}(?:image|photo|picture|screenshot|diagram|figure|micrograph|slide|scan)\b/i;

const UNSUPPORTED_IMAGE_UPLOAD_REGEX =
  /\b(?:(?:attached|uploaded)\s+(?:image|photo|picture|screenshot|diagram|micrograph)|(?:in|from)\s+this\s+(?:image|photo|picture|screenshot|diagram|micrograph))\b/i;

function detectUnsupportedCapabilityRequest(text: string): UnsupportedCapabilityKind | undefined {
  if (
    UNSUPPORTED_IMAGE_ACTION_REGEX.test(text) ||
    UNSUPPORTED_IMAGE_QUESTION_REGEX.test(text) ||
    UNSUPPORTED_IMAGE_UPLOAD_REGEX.test(text)
  ) {
    return 'image-analysis';
  }

  if (
    UNSUPPORTED_TRANSLATION_TARGET_REGEX.test(text) ||
    UNSUPPORTED_TRANSLATE_PHRASE_REGEX.test(text) ||
    (UNSUPPORTED_TRANSLATE_GENERIC_REGEX.test(text) && !BIO_OR_GEOM_TRANSLATE_EXCLUSIONS.test(text))
  ) {
    return 'translation';
  }

  return undefined;
}

/**
 * Classifies whether a question belongs inside SCIENCEVERSE (Biology, Chemistry, Physics,
 * or math applied directly to science), requires clarification, or should be politely redirected.
 */
export function classifyScienceScope(
  rawQuery: string,
  history: ChatMessage[] = [],
): ScopeClassification {
  const trimmed = rawQuery.trim();
  const unsupportedCapability = detectUnsupportedCapabilityRequest(trimmed);
  if (unsupportedCapability) {
    return {
      kind: 'out-of-scope',
      subject: 'interdisciplinary',
      confidence: 0.95,
      reason:
        unsupportedCapability === 'translation'
          ? 'Full language translation is not yet supported in this offline Phase 2 release.'
          : 'Image and diagram vision analysis is not yet implemented in this release.',
      usedConversationContext: false,
      unsupportedCapability,
    };
  }

  const expanded = [trimmed, ...expandScienceRetrievalAliases(trimmed)].join(' ').toLowerCase();

  const bioHits = scoreKeywords(expanded, BIOLOGY_TERMS);
  const chemHits = scoreKeywords(expanded, CHEMISTRY_TERMS);
  const physHits = scoreKeywords(expanded, PHYSICS_TERMS);

  // Match supported 3D Explorer models directly from canonical metadata without assuming every "3D model" is chemistry
  const modelHits = matchSupportedExplorerModels(expanded, trimmed.toLowerCase());
  for (const mh of modelHits) {
    if (mh.subject === 'biology') bioHits.push(`3d-model:${mh.id}`);
    else if (mh.subject === 'chemistry') chemHits.push(`3d-model:${mh.id}`);
    else physHits.push(`3d-model:${mh.id}`);
  }

  if (CHEMICAL_ARROW_REGEX.test(trimmed)) chemHits.push('reaction-arrow');
  if (CHEMICAL_FORMULA_HINT.test(trimmed)) chemHits.push('chemical-formula');
  if (SCIENCE_UNIT_REGEX.test(trimmed)) {
    if (/\b(?:mol|g\/mol|mol\/l|M|mM|uM|µM|pH|pKa|atm|kPa|kJ\/mol|J\/mol|mL|L)\b/.test(trimmed)) chemHits.push('chem-unit');
    if (/\b(?:m\/s|km\/h|N|J|kJ|J\/kg|kJ\/kg|W|V|A|Ω|ohm|Hz|cm|kg)\b/.test(trimmed)) physHits.push('phys-unit');
  }

  const totalScienceHits = bioHits.length + chemHits.length + physHits.length;

  // Check if explicit non-science request appears WITHOUT strong scientific context
  const matchesOutOfScopeTopic = OBVIOUS_OUT_OF_SCOPE_PATTERNS.some((re) => re.test(expanded));
  if (matchesOutOfScopeTopic && totalScienceHits === 0) {
    return {
      kind: 'out-of-scope',
      subject: 'interdisciplinary',
      confidence: 0.9,
      reason: 'Question concerns a non-science topic outside Biology, Chemistry, and Physics.',
      usedConversationContext: false,
    };
  }

  // Handle pure-math queries only when zero science signals exist
  const hasMathSignal =
    scoreKeywords(expanded, MATH_CONTEXT_SIGNALS).length > 0 ||
    /\d+\s*[+\-*/=^]\s*\d+/.test(trimmed) ||
    /\b\d*x\s*[+\-*/=^]/i.test(trimmed);

  // Determine strongest science discipline
  const counts: Array<{ subject: 'biology' | 'chemistry' | 'physics'; n: number }> = [
    { subject: 'biology' as const, n: bioHits.length },
    { subject: 'chemistry' as const, n: chemHits.length },
    { subject: 'physics' as const, n: physHits.length },
  ].sort((a, b) => b.n - a.n);

  const top = counts[0];
  const second = counts[1];

  // Check ambiguous single-term science prompts when user gave no distinguishing context
  const cleanedWords = expanded
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['what', 'is', 'are', 'a', 'an', 'the', 'explain', 'define', 'about', 'mean', 'does'].includes(w));

  if (cleanedWords.length <= 2) {
    for (const word of cleanedWords) {
      if (word in AMBIGUOUS_SINGLE_TERMS) {
        const recentScope = getRecentScopeFromHistory(history);
        if (recentScope && recentScope !== 'interdisciplinary') {
          return {
            kind: 'in-scope',
            subject: recentScope,
            confidence: 0.72,
            reason: `Resolved ambiguous term "${word}" using active ${recentScope} conversation context.`,
            usedConversationContext: true,
          };
        }
        return {
          kind: 'ambiguous',
          subject: 'interdisciplinary',
          confidence: 0.45,
          reason: `The term "${word}" has different meanings across SCIENCEVERSE disciplines.`,
          clarificationOptions: AMBIGUOUS_SINGLE_TERMS[word],
          usedConversationContext: false,
        };
      }
    }
  }

  if (totalScienceHits > 0) {
    const resolvedSubject: ScienceSubjectScope =
      top.n > 0 && second.n > 0 && top.n === second.n && totalScienceHits <= 2
        ? 'interdisciplinary'
        : top.subject;

    return {
      kind: hasMathSignal ? 'math-in-science' : 'in-scope',
      subject: resolvedSubject,
      confidence: Number(Math.min(0.97, 0.65 + totalScienceHits * 0.08).toFixed(2)),
      reason: `Matched ${resolvedSubject} terminology (${[...bioHits, ...chemHits, ...physHits].slice(0, 4).join(', ')}).`,
      usedConversationContext: false,
    };
  }

  // Follow-up continuity from active science chat history
  const recentScope = getRecentScopeFromHistory(history);
  const looksLikeFollowUp =
    recentScope !== null &&
    (FOLLOWUP_PHRASES.some((p) => expanded.includes(p)) || cleanedWords.length <= 5);

  if (recentScope && looksLikeFollowUp && !matchesOutOfScopeTopic) {
    return {
      kind: hasMathSignal ? 'math-in-science' : 'in-scope',
      subject: recentScope,
      confidence: 0.68,
      reason: `Continued from active ${recentScope} conversation context.`,
      usedConversationContext: true,
    };
  }

  if (hasMathSignal) {
    return {
      kind: 'pure-math-redirect',
      subject: 'interdisciplinary',
      confidence: 0.82,
      reason: 'Pure mathematics detected without an explicit Biology, Chemistry, or Physics scientific context.',
      usedConversationContext: false,
    };
  }

  if (cleanedWords.length <= 2 && /^(hi|hello|hey|help|namaste|vanakkam|hola|bonjour|hallo)$/i.test(trimmed)) {
    return {
      kind: 'ambiguous',
      subject: 'interdisciplinary',
      confidence: 0.5,
      reason: 'Greeting without a specific science question yet.',
      clarificationOptions: [
        'Biology (cells, DNA, enzymes, pathways, genetics)',
        'Chemistry (molar mass, pH, reactions, gas laws, stoichiometry)',
        'Physics (kinematics, forces, circuits, optics, waves)',
      ],
      usedConversationContext: false,
    };
  }

  return {
    kind: 'out-of-scope',
    subject: 'interdisciplinary',
    confidence: 0.62,
    reason: 'No Biology, Chemistry, or Physics concepts were detected with sufficient confidence.',
    usedConversationContext: false,
  };
}
