import type { SupportedLanguageCode } from '../types.ts';

export type SpeechRecognitionStatus = 'idle' | 'listening' | 'unsupported' | 'error';

export type SpeechRecognitionErrorCode =
  | 'unsupported'
  | 'permission-denied'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'unknown';

export interface VoiceLanguageOption {
  bcp47: string;
  shortCode: SupportedLanguageCode;
  label: string;
}

export const VOICE_INPUT_LANGUAGES: VoiceLanguageOption[] = [
  { bcp47: 'en-US', shortCode: 'en', label: 'English' },
  { bcp47: 'ta-IN', shortCode: 'ta', label: 'Tamil' },
  { bcp47: 'hi-IN', shortCode: 'hi', label: 'Hindi' },
  { bcp47: 'es-ES', shortCode: 'es', label: 'Spanish' },
  { bcp47: 'fr-FR', shortCode: 'fr', label: 'French' },
  { bcp47: 'de-DE', shortCode: 'de', label: 'German' },
];

export interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultAlternativeLike | undefined;
}

export interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export interface SpeechRecognitionCallbacks {
  onStatusChange?: (status: SpeechRecognitionStatus, errorMessage: string | null) => void;
  onTranscript?: (transcript: string, isFinal: boolean) => void;
}

export interface SpeechRecognitionController {
  isSupported: boolean;
  start: (lang?: string) => boolean;
  stop: () => void;
  dispose: () => void;
}

export function getSpeechRecognitionConstructor(
  globalScope: unknown = typeof window !== 'undefined' ? window : undefined,
): SpeechRecognitionConstructor | null {
  if (!globalScope || typeof globalScope !== 'object') return null;
  const scope = globalScope as Record<string, unknown>;
  const standard = scope.SpeechRecognition;
  if (typeof standard === 'function') {
    return standard as SpeechRecognitionConstructor;
  }
  const webkit = scope.webkitSpeechRecognition;
  if (typeof webkit === 'function') {
    return webkit as SpeechRecognitionConstructor;
  }
  return null;
}

export function isSpeechRecognitionSupported(globalScope?: unknown): boolean {
  return getSpeechRecognitionConstructor(globalScope) !== null;
}

export function getDefaultVoiceInputLang(browserLanguage?: string): string {
  const raw = (
    browserLanguage ??
    (typeof navigator !== 'undefined' ? navigator.language : '')
  )
    .trim()
    .toLowerCase();
  if (!raw) return 'en-US';
  const match = VOICE_INPUT_LANGUAGES.find(
    (opt) => opt.bcp47.toLowerCase() === raw || opt.shortCode === raw.split(/[-_]/)[0],
  );
  return match?.bcp47 ?? 'en-US';
}

export function mapSpeechRecognitionError(rawError: string): {
  code: SpeechRecognitionErrorCode;
  message: string;
} {
  switch (rawError) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        code: 'permission-denied',
        message: 'Microphone permission was denied. Enable mic access in your browser settings or type your question.',
      };
    case 'no-speech':
      return {
        code: 'no-speech',
        message: 'No speech was detected. Try speaking clearly closer to your microphone.',
      };
    case 'audio-capture':
      return {
        code: 'audio-capture',
        message: 'No working microphone was detected on this device.',
      };
    case 'network':
      return {
        code: 'network',
        message: 'Browser speech recognition service is unreachable right now. You can type your question below.',
      };
    case 'aborted':
      return {
        code: 'aborted',
        message: '',
      };
    default:
      return {
        code: 'unknown',
        message: 'Voice input stopped due to a browser speech error. Please review or type your question.',
      };
  }
}

/**
 * Extracts finalized and current interim transcript segments cleanly from a SpeechRecognition result list.
 */
export function collectRecognitionTranscript(event: SpeechRecognitionEventLike): {
  transcript: string;
  hasFinal: boolean;
} {
  let finalPart = '';
  let interimPart = '';
  let hasFinal = false;

  for (let i = 0; i < event.results.length; i++) {
    const result = event.results[i];
    if (!result || result.length === 0) continue;
    const alt = result[0];
    const chunk = typeof alt?.transcript === 'string' ? alt.transcript : '';
    if (!chunk) continue;
    if (result.isFinal) {
      finalPart += chunk;
      hasFinal = true;
    } else {
      interimPart += chunk;
    }
  }

  const combined = `${finalPart}${interimPart}`.replace(/\s+/g, ' ').trim();
  return { transcript: combined, hasFinal };
}

/**
 * Creates a bounded, turn-based native Web Speech API controller.
 * - Never listens continuously in the background (continuous = false).
 * - Never auto-submits transcripts; puts text into editable draft for user confirmation.
 * - Detaches listeners cleanly on stop or unmount.
 */
export function createSpeechRecognitionController(
  callbacks: SpeechRecognitionCallbacks,
  ctorOverride?: SpeechRecognitionConstructor | null,
): SpeechRecognitionController {
  const ctor = ctorOverride !== undefined ? ctorOverride : getSpeechRecognitionConstructor();
  if (!ctor) {
    return {
      isSupported: false,
      start: () => {
        callbacks.onStatusChange?.(
          'unsupported',
          'Voice input (Web Speech API) is not supported in this browser. Type your question instead.',
        );
        return false;
      },
      stop: () => undefined,
      dispose: () => undefined,
    };
  }

  let activeInstance: BrowserSpeechRecognition | null = null;
  let disposed = false;
  let sawError = false;

  const detach = (instance: BrowserSpeechRecognition | null) => {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
  };

  const cleanupInstance = (abortSession: boolean) => {
    const current = activeInstance;
    activeInstance = null;
    if (!current) return;
    detach(current);
    try {
      if (abortSession) {
        current.abort();
      } else {
        current.stop();
      }
    } catch {
      // Ignore invalid state errors if recognition has already ended
    }
  };

  return {
    isSupported: true,
    start: (lang = getDefaultVoiceInputLang()) => {
      if (disposed) return false;
      cleanupInstance(true);
      sawError = false;

      let recognition: BrowserSpeechRecognition;
      try {
        recognition = new ctor();
      } catch {
        callbacks.onStatusChange?.(
          'error',
          'Could not initialize browser voice recognition.',
        );
        return false;
      }

      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      activeInstance = recognition;

      recognition.onstart = () => {
        if (disposed || activeInstance !== recognition) return;
        callbacks.onStatusChange?.('listening', null);
      };

      recognition.onresult = (event) => {
        if (disposed || activeInstance !== recognition) return;
        const { transcript, hasFinal } = collectRecognitionTranscript(event);
        if (transcript) {
          callbacks.onTranscript?.(transcript, hasFinal);
        }
      };

      recognition.onerror = (event) => {
        if (disposed || activeInstance !== recognition) return;
        const mapped = mapSpeechRecognitionError(event?.error ?? '');
        if (mapped.code === 'aborted') {
          sawError = true;
          cleanupInstance(false);
          callbacks.onStatusChange?.('idle', null);
          return;
        }
        sawError = true;
        cleanupInstance(false);
        callbacks.onStatusChange?.('error', mapped.message);
      };

      recognition.onend = () => {
        if (activeInstance !== recognition) return;
        detach(recognition);
        activeInstance = null;
        if (!disposed && !sawError) {
          callbacks.onStatusChange?.('idle', null);
        }
      };

      try {
        recognition.start();
        callbacks.onStatusChange?.('listening', null);
        return true;
      } catch {
        cleanupInstance(true);
        callbacks.onStatusChange?.(
          'error',
          'Unable to start microphone listening. Check browser permissions and try again.',
        );
        return false;
      }
    },
    stop: () => {
      const current = activeInstance;
      if (!current) {
        if (!disposed) callbacks.onStatusChange?.('idle', null);
        return;
      }
      try {
        current.stop();
      } catch {
        cleanupInstance(false);
        if (!disposed) callbacks.onStatusChange?.('idle', null);
      }
    },
    dispose: () => {
      disposed = true;
      cleanupInstance(true);
    },
  };
}
