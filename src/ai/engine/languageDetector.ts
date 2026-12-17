import type { LanguageDetectionResult, SupportedLanguageCode } from '../types.ts';

interface LanguageProfile {
  code: SupportedLanguageCode;
  label: string;
  diacritics?: RegExp;
  stopwords: string[];
  scienceHints: Record<string, string>;
}

const LATIN_PROFILES: LanguageProfile[] = [
  {
    code: 'es',
    label: 'Spanish',
    diacritics: /[áéíóúüñ¿¡]/i,
    stopwords: ['qué', 'que', 'cómo', 'como', 'cuál', 'cual', 'por', 'para', 'una', 'unos', 'del', 'las', 'los', 'es', 'son', 'sobre', 'entre'],
    scienceHints: {
      fotosintesis: 'photosynthesis',
      fotosíntesis: 'photosynthesis',
      fuerza: 'force',
      masa: 'mass',
      velocidad: 'velocity',
      aceleracion: 'acceleration',
      aceleración: 'acceleration',
      energia: 'energy',
      energía: 'energy',
      quimica: 'chemistry',
      química: 'chemistry',
      biologia: 'biology',
      biología: 'biology',
      fisica: 'physics',
      física: 'physics',
      agua: 'water',
      celula: 'cell',
      célula: 'cell',
      molar: 'molar',
      respiracion: 'respiration',
      respiración: 'respiration',
    },
  },
  {
    code: 'fr',
    label: 'French',
    diacritics: /[àâçéèêëîïôùûüÿœæ]/i,
    stopwords: ['qu', 'est', 'quel', 'quelle', 'comment', 'pourquoi', 'avec', 'dans', 'les', 'des', 'une', 'sur', 'pour', 'pas'],
    scienceHints: {
      photosynthese: 'photosynthesis',
      photosynthèse: 'photosynthesis',
      force: 'force',
      masse: 'mass',
      vitesse: 'velocity',
      acceleration: 'acceleration',
      accélération: 'acceleration',
      energie: 'energy',
      énergie: 'energy',
      chimie: 'chemistry',
      biologie: 'biology',
      physique: 'physics',
      eau: 'water',
      cellule: 'cell',
      molaire: 'molar',
      respiration: 'respiration',
    },
  },
  {
    code: 'de',
    label: 'German',
    diacritics: /[äöüß]/i,
    stopwords: ['was', 'ist', 'wie', 'warum', 'welche', 'welcher', 'und', 'der', 'die', 'das', 'ein', 'eine', 'mit', 'für', 'von'],
    scienceHints: {
      photosynthese: 'photosynthesis',
      kraft: 'force',
      masse: 'mass',
      geschwindigkeit: 'velocity',
      beschleunigung: 'acceleration',
      energie: 'energy',
      chemie: 'chemistry',
      biologie: 'biology',
      physik: 'physics',
      wasser: 'water',
      zelle: 'cell',
      molmasse: 'molar mass',
      atmung: 'respiration',
    },
  },
];

const ENGLISH_HINTS = new Set([
  'what', 'how', 'why', 'when', 'where', 'which', 'who', 'explain', 'calculate', 'compute',
  'find', 'solve', 'balance', 'define', 'compare', 'difference', 'between', 'derive',
  'show', 'the', 'is', 'are', 'of', 'in', 'to', 'for', 'with', 'from', 'does', 'do', 'an', 'a',
]);

const TAMIL_RANGE = /[\u0B80-\u0BFF]/g;
const DEVANAGARI_RANGE = /[\u0900-\u097F]/g;
const OTHER_NON_LATIN_RANGE = /[\u0600-\u06FF\u0400-\u04FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/g;

function normalizeVoiceLanguageCode(voiceHint?: string): SupportedLanguageCode | null {
  if (!voiceHint) return null;
  const prefix = voiceHint.trim().toLowerCase().split(/[-_]/)[0];
  if (prefix === 'en' || prefix === 'ta' || prefix === 'hi' || prefix === 'es' || prefix === 'fr' || prefix === 'de') {
    return prefix;
  }
  return null;
}

/**
 * Zero-dependency language detector combining Unicode script counts and function-word heuristics.
 * Distinguishes detection from full translation: Phase 2 retrieval/solvers operate on verified English
 * resources while optionally adding honest native framing for Tamil, Hindi, Spanish, French, and German.
 */
export function detectQuestionLanguage(
  rawText: string,
  options?: { voiceHintLang?: string },
): LanguageDetectionResult {
  const text = rawText.trim();
  const voiceCode = normalizeVoiceLanguageCode(options?.voiceHintLang);

  if (!text) {
    return {
      code: voiceCode ?? 'en',
      label: languageLabelForCode(voiceCode ?? 'en'),
      script: voiceCode === 'ta' ? 'tamil' : voiceCode === 'hi' ? 'devanagari' : 'latin',
      confidence: voiceCode ? 0.5 : 0.4,
      isFallback: true,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  const tamilCount = (text.match(TAMIL_RANGE) ?? []).length;
  const devanagariCount = (text.match(DEVANAGARI_RANGE) ?? []).length;
  const otherNonLatinCount = (text.match(OTHER_NON_LATIN_RANGE) ?? []).length;
  const letterTotal = Math.max(1, (text.match(/\p{L}/gu) ?? []).length);

  if (tamilCount >= 2 && tamilCount / letterTotal >= 0.2) {
    return {
      code: 'ta',
      label: 'Tamil',
      script: 'tamil',
      confidence: Number(Math.min(0.98, 0.78 + (tamilCount / letterTotal) * 0.2).toFixed(2)),
      isFallback: false,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  if (devanagariCount >= 2 && devanagariCount / letterTotal >= 0.2) {
    return {
      code: 'hi',
      label: 'Hindi',
      script: 'devanagari',
      confidence: Number(Math.min(0.98, 0.78 + (devanagariCount / letterTotal) * 0.2).toFixed(2)),
      isFallback: false,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  if (otherNonLatinCount >= 2 && otherNonLatinCount / letterTotal >= 0.35) {
    // Unsupported script cleanly falls back to English without pretending translation support
    return {
      code: 'en',
      label: 'English (Fallback)',
      script: 'other',
      confidence: 0.35,
      isFallback: true,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  const tokens = text
    .toLowerCase()
    .split(/[^a-zA-Z\u00C0-\u017F]+/)
    .filter(Boolean);

  let englishHits = 0;
  for (const tok of tokens) {
    if (ENGLISH_HINTS.has(tok)) englishHits += 1;
  }

  let bestLatin: { code: SupportedLanguageCode; label: string; score: number } | null = null;
  for (const profile of LATIN_PROFILES) {
    let score = 0;
    if (profile.diacritics && profile.diacritics.test(text)) {
      score += 1.4;
    }
    for (const tok of tokens) {
      if (profile.stopwords.includes(tok)) score += 1.1;
      if (tok in profile.scienceHints) score += 0.9;
    }
    if (score >= 1.5 && (!bestLatin || score > bestLatin.score)) {
      bestLatin = { code: profile.code, label: profile.label, score };
    }
  }

  if (bestLatin && bestLatin.score > englishHits * 1.1) {
    return {
      code: bestLatin.code,
      label: bestLatin.label,
      script: 'latin',
      confidence: Number(Math.min(0.92, 0.55 + bestLatin.score * 0.08).toFixed(2)),
      isFallback: false,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  if (englishHits >= 1) {
    return {
      code: 'en',
      label: 'English',
      script: 'latin',
      confidence: Number(Math.min(0.95, 0.65 + englishHits * 0.07).toFixed(2)),
      isFallback: false,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
    };
  }

  if (voiceCode && voiceCode !== 'en' && tokens.length <= 3) {
    return {
      code: voiceCode,
      label: languageLabelForCode(voiceCode),
      script: voiceCode === 'ta' ? 'tamil' : voiceCode === 'hi' ? 'devanagari' : 'latin',
      confidence: 0.6,
      isFallback: false,
      responseLanguage: 'en',
      nativeFramingSupported: true,
      translationAvailable: false,
      voiceHintUsed: options?.voiceHintLang,
    };
  }

  // Symbolic / short queries (e.g. "H2O + O2", "F = 10 N") fall back safely to English
  return {
    code: 'en',
    label: 'English',
    script: 'latin',
    confidence: 0.5,
    isFallback: true,
    responseLanguage: 'en',
    nativeFramingSupported: true,
    translationAvailable: false,
    ...(options?.voiceHintLang ? { voiceHintUsed: options.voiceHintLang } : {}),
  };
}

export function languageLabelForCode(code: SupportedLanguageCode): string {
  switch (code) {
    case 'ta':
      return 'Tamil';
    case 'hi':
      return 'Hindi';
    case 'es':
      return 'Spanish';
    case 'fr':
      return 'French';
    case 'de':
      return 'German';
    case 'en':
    default:
      return 'English';
  }
}

/**
 * Expands known foreign science terms into English retrieval aliases without altering the original query.
 * Only used to help non-English queries locate verified English SCIENCEVERSE knowledge entries.
 */
export function expandScienceRetrievalAliases(rawText: string): string[] {
  const lower = rawText.toLowerCase();
  const extras = new Set<string>();

  for (const profile of LATIN_PROFILES) {
    for (const [foreign, english] of Object.entries(profile.scienceHints)) {
      if (lower.includes(foreign)) {
        extras.add(english);
      }
    }
  }

  // Common Hindi & Tamil science terms for safe local retrieval matching
  const nonLatinMap: Array<[string, string]> = [
    ['प्रकाश संश्लेषण', 'photosynthesis'],
    ['कोशिका', 'cell'],
    ['डीएनए', 'dna'],
    ['बल', 'force'],
    ['वेग', 'velocity'],
    ['त्वरण', 'acceleration'],
    ['ऊर्जा', 'energy'],
    ['पानी', 'water H2O'],
    ['जल', 'water H2O'],
    ['अम्ल', 'acid pH'],
    ['क्षार', 'base pH'],
    ['ओम', 'ohm resistance voltage'],
    ['ஒளிச்சேர்க்கை', 'photosynthesis'],
    ['செல்', 'cell'],
    ['விசை', 'force'],
    ['திசைவேகம்', 'velocity'],
    ['முடுக்கம்', 'acceleration'],
    ['ஆற்றல்', 'energy'],
    ['நீர்', 'water H2O'],
    ['அமிலம்', 'acid pH'],
    ['காரம்', 'base pH'],
  ];

  for (const [term, mapped] of nonLatinMap) {
    if (lower.includes(term)) extras.add(mapped);
  }

  return Array.from(extras);
}
