import { formatAiTextForSpeech } from './speechTextFormatter.ts';

export type SpeechPlaybackStatus = 'idle' | 'speaking' | 'paused' | 'error' | 'unsupported';

export interface SpeechSynthesisSnapshot {
  isSupported: boolean;
  supportsPauseResume: boolean;
  hasVoices: boolean;
  status: SpeechPlaybackStatus;
  activeMessageId: string | null;
  errorMessage: string | null;
  omittedMathNotice: boolean;
}

export interface SpeechUtteranceLike {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  voice?: SpeechSynthesisVoice | null;
  onstart: (() => void) | null;
  onpause: (() => void) | null;
  onresume: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
}

export interface SpeechSynthesisApiLike {
  speaking?: boolean;
  paused?: boolean;
  pending?: boolean;
  speak(utterance: SpeechUtteranceLike): void;
  cancel(): void;
  pause?: () => void;
  resume?: () => void;
  getVoices?: () => SpeechSynthesisVoice[];
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export interface SpeechRuntimeDeps {
  synthesis?: SpeechSynthesisApiLike | null;
  createUtterance?: (text: string) => SpeechUtteranceLike;
}

export interface SpeechSynthesisController {
  getSnapshot: () => SpeechSynthesisSnapshot;
  subscribe: (listener: (snapshot: SpeechSynthesisSnapshot) => void) => () => void;
  speak: (messageId: string, rawContent: string) => boolean;
  pause: () => boolean;
  resume: () => boolean;
  stop: () => void;
  dispose: () => void;
}

function resolveDefaultSynthesis(deps?: SpeechRuntimeDeps): {
  synthesis: SpeechSynthesisApiLike | null;
  createUtterance: ((text: string) => SpeechUtteranceLike) | null;
} {
  if (deps && deps.synthesis !== undefined) {
    return {
      synthesis: deps.synthesis,
      createUtterance:
        deps.createUtterance ??
        (typeof SpeechSynthesisUtterance !== 'undefined'
          ? (t: string) => new SpeechSynthesisUtterance(t) as unknown as SpeechUtteranceLike
          : null),
    };
  }

  if (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    window.speechSynthesis &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  ) {
    return {
      synthesis: window.speechSynthesis as unknown as SpeechSynthesisApiLike,
      createUtterance: (t: string) => new SpeechSynthesisUtterance(t) as unknown as SpeechUtteranceLike,
    };
  }

  return { synthesis: null, createUtterance: null };
}

function readAvailableVoices(synthesis: SpeechSynthesisApiLike | null): SpeechSynthesisVoice[] {
  if (!synthesis || typeof synthesis.getVoices !== 'function') return [];
  try {
    return synthesis.getVoices() ?? [];
  } catch {
    return [];
  }
}

/**
 * Manages single-session Text-to-Speech playback using browser-native SpeechSynthesis.
 * - Strictly user-initiated (never autoplays).
 * - Cancels prior overlapping speech before starting a new message.
 * - Supports Stop and Pause/Resume where the browser implements them cleanly.
 * - Cancels cleanly on close, navigation, clear, or unmount.
 */
export function createSpeechSynthesisController(deps?: SpeechRuntimeDeps): SpeechSynthesisController {
  const { synthesis, createUtterance } = resolveDefaultSynthesis(deps);
  const isSupported = Boolean(synthesis && createUtterance);
  const supportsPauseResume = Boolean(
    synthesis && typeof synthesis.pause === 'function' && typeof synthesis.resume === 'function',
  );

  const listeners = new Set<(snapshot: SpeechSynthesisSnapshot) => void>();
  let activeToken = 0;
  let activeUtterance: SpeechUtteranceLike | null = null;
  let disposed = false;

  let snapshot: SpeechSynthesisSnapshot = {
    isSupported,
    supportsPauseResume,
    hasVoices: readAvailableVoices(synthesis).length > 0,
    status: isSupported ? 'idle' : 'unsupported',
    activeMessageId: null,
    errorMessage: isSupported
      ? null
      : 'Text-to-speech is unavailable in this browser. Written responses remain shown above.',
    omittedMathNotice: false,
  };

  const emit = () => {
    for (const listener of listeners) {
      listener(snapshot);
    }
  };

  const updateSnapshot = (patch: Partial<SpeechSynthesisSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    emit();
  };

  const handleVoicesChanged = () => {
    if (disposed || !synthesis) return;
    const hasVoices = readAvailableVoices(synthesis).length > 0;
    if (hasVoices !== snapshot.hasVoices) {
      updateSnapshot({ hasVoices });
    }
  };

  if (synthesis && typeof synthesis.addEventListener === 'function') {
    synthesis.addEventListener('voiceschanged', handleVoicesChanged);
  }

  const detachUtterance = (utterance: SpeechUtteranceLike | null) => {
    if (!utterance) return;
    utterance.onstart = null;
    utterance.onpause = null;
    utterance.onresume = null;
    utterance.onend = null;
    utterance.onerror = null;
  };

  const cancelCurrent = (nextStatus: SpeechPlaybackStatus = 'idle', errorMessage: string | null = null) => {
    activeToken += 1;
    detachUtterance(activeUtterance);
    activeUtterance = null;
    if (synthesis) {
      try {
        synthesis.cancel();
      } catch {
        // Ignore browser cancel errors if queue is already empty
      }
    }
    if (!disposed) {
      updateSnapshot({
        status: nextStatus,
        activeMessageId: null,
        errorMessage,
        omittedMathNotice: false,
      });
    }
  };

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      listener(snapshot);
      return () => {
        listeners.delete(listener);
      };
    },
    speak: (messageId, rawContent) => {
      if (disposed) return false;
      if (!isSupported || !synthesis || !createUtterance) {
        updateSnapshot({
          status: 'unsupported',
          activeMessageId: null,
          errorMessage: 'Text-to-speech is not supported in this browser.',
        });
        return false;
      }

      const formatted = formatAiTextForSpeech(rawContent);
      if (!formatted.text) {
        updateSnapshot({
          status: 'error',
          activeMessageId: null,
          errorMessage: 'There is no readable text content to speak in this message.',
          omittedMathNotice: false,
        });
        return false;
      }

      cancelCurrent('idle', null);
      const token = activeToken;

      const utterance = createUtterance(formatted.text);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Pick a clean English voice when browser exposes voices; otherwise allow OS default fallback
      const voices = readAvailableVoices(synthesis);
      if (voices.length > 0) {
        const englishVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('en') && v.localService) ??
          voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
      }

      activeUtterance = utterance;

      utterance.onstart = () => {
        if (disposed || token !== activeToken) return;
        updateSnapshot({
          status: 'speaking',
          activeMessageId: messageId,
          errorMessage: null,
          omittedMathNotice: formatted.hasOmittedComplexMath,
        });
      };

      utterance.onpause = () => {
        if (disposed || token !== activeToken) return;
        updateSnapshot({ status: 'paused' });
      };

      utterance.onresume = () => {
        if (disposed || token !== activeToken) return;
        updateSnapshot({ status: 'speaking' });
      };

      utterance.onend = () => {
        if (token !== activeToken) return;
        detachUtterance(utterance);
        activeUtterance = null;
        if (!disposed) {
          updateSnapshot({
            status: 'idle',
            activeMessageId: null,
            errorMessage: null,
            omittedMathNotice: false,
          });
        }
      };

      utterance.onerror = (event) => {
        if (token !== activeToken) return;
        const code = (event?.error ?? '').toLowerCase();
        detachUtterance(utterance);
        activeUtterance = null;
        if (code === 'canceled' || code === 'interrupted') {
          if (!disposed) {
            updateSnapshot({
              status: 'idle',
              activeMessageId: null,
              errorMessage: null,
              omittedMathNotice: false,
            });
          }
          return;
        }
        if (!disposed) {
          updateSnapshot({
            status: 'error',
            activeMessageId: null,
            errorMessage: 'Browser speech playback failed or no compatible voice is installed on this device.',
            omittedMathNotice: false,
          });
        }
      };

      updateSnapshot({
        status: 'speaking',
        activeMessageId: messageId,
        errorMessage: null,
        omittedMathNotice: formatted.hasOmittedComplexMath,
      });

      try {
        synthesis.speak(utterance);
        return true;
      } catch {
        cancelCurrent('error', 'Could not start speech synthesis in this browser.');
        return false;
      }
    },
    pause: () => {
      if (disposed || !supportsPauseResume || !synthesis || snapshot.status !== 'speaking') {
        return false;
      }
      try {
        synthesis.pause?.();
        updateSnapshot({ status: 'paused' });
        return true;
      } catch {
        return false;
      }
    },
    resume: () => {
      if (disposed || !supportsPauseResume || !synthesis || snapshot.status !== 'paused') {
        return false;
      }
      try {
        synthesis.resume?.();
        updateSnapshot({ status: 'speaking' });
        return true;
      } catch {
        return false;
      }
    },
    stop: () => {
      cancelCurrent('idle', null);
    },
    dispose: () => {
      disposed = true;
      if (synthesis && typeof synthesis.removeEventListener === 'function') {
        synthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      }
      cancelCurrent('idle', null);
      listeners.clear();
    },
  };
}
