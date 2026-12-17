export type ChatRole = 'user' | 'assistant' | 'system';

export type ScienceSubjectScope = 'biology' | 'chemistry' | 'physics' | 'interdisciplinary';

export type SupportedLanguageCode = 'en' | 'ta' | 'hi' | 'es' | 'fr' | 'de';

export type ScopeClassificationKind =
  | 'in-scope'
  | 'math-in-science'
  | 'ambiguous'
  | 'pure-math-redirect'
  | 'out-of-scope';

export type ProvenanceBadgeKind =
  | 'calculated'
  | 'retrieved'
  | 'explanation'
  | 'redirect'
  | 'clarification'
  | 'fallback';

export interface LanguageDetectionResult {
  code: SupportedLanguageCode;
  label: string;
  script: 'latin' | 'tamil' | 'devanagari' | 'other';
  confidence: number;
  isFallback: boolean;
  /** Phase 2 retrieves & solves using verified English scientific sources (no fake translation) */
  responseLanguage: 'en';
  nativeFramingSupported: boolean;
  translationAvailable: false;
  voiceHintUsed?: string;
}

export interface AiReferenceLink {
  title: string;
  route: string;
  kind: 'Topic' | 'Pathway' | 'Calculator' | 'Simulation' | '3D Model' | 'Lab' | 'Resource';
  subject: ScienceSubjectScope;
}

export interface AiProvenanceTag {
  kind: ProvenanceBadgeKind;
  label: string;
}

export interface ChatMessageMetadata {
  detectedLanguage?: LanguageDetectionResult;
  subjectScope?: ScienceSubjectScope;
  scopeKind?: ScopeClassificationKind;
  provenance?: AiProvenanceTag[];
  references?: AiReferenceLink[];
}

export interface ChatMessage extends ChatMessageMetadata {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  /** Monotonic sequence within a conversation so same-millisecond messages keep exact order */
  order: number;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface StorageOperationResult<T> {
  ok: boolean;
  data: T;
  storageAvailable: boolean;
  error?: string;
}
