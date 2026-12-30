import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  Camera,
  History,
  ImagePlus,
  Mic,
  MicOff,
  Minimize2,
  Plus,
  Send,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import type { Conversation } from '../types';
import { Badge } from '../../components/Badge';
import {
  ALLOWED_IMAGE_ACCEPT_ATTR,
  createEphemeralImagePreview,
  formatImageFileSize,
  IMAGE_PREVIEW_LIMITATION_NOTE,
  isCameraCaptureSupported,
  revokeImagePreview,
  type EphemeralImagePreview,
} from '../image/imageAttachmentUtils';
import {
  createSpeechRecognitionController,
  getDefaultVoiceInputLang,
  isSpeechRecognitionSupported,
  VOICE_INPUT_LANGUAGES,
  type SpeechRecognitionController,
  type SpeechRecognitionStatus,
} from '../voice/speechRecognitionService';
import {
  createSpeechSynthesisController,
  type SpeechSynthesisController,
  type SpeechSynthesisSnapshot,
} from '../voice/speechSynthesisService';
import { AiConversationHistory } from './AiConversationHistory';
import { AiMessageBubble } from './AiMessageBubble';

interface AiConversationDrawerProps {
  id: string;
  isOpen: boolean;
  isLoading: boolean;
  isSaving: boolean;
  storageAvailable: boolean;
  storageError: string | null;
  conversations: Conversation[];
  activeConversation: Conversation | null;
  onClose: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
  onSendMessage: (content: string, options?: { voiceHintLang?: string }) => void;
}

const SAMPLE_STARTERS = [
  { label: 'Biology · ATP Yield', text: 'How does ATP synthase generate ATP using $H^+$ gradients?' },
  { label: 'Chemistry · Reaction', text: 'Explain $2H_2 + O_2 \\rightarrow 2H_2O$ stoichiometry.' },
  { label: 'Physics · Kinematics', text: 'Derive $s = ut + \\frac{1}{2}at^2$ for constant acceleration.' },
];

function combineDraftWithTranscript(baseDraft: string, transcript: string): string {
  const base = baseDraft.trimEnd();
  if (!base) return transcript;
  if (!transcript) return base;
  return `${base} ${transcript}`;
}

export function AiConversationDrawer({
  id,
  isOpen,
  isLoading,
  isSaving,
  storageAvailable,
  storageError,
  conversations,
  activeConversation,
  onClose,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onClearAll,
  onSendMessage,
}: AiConversationDrawerProps) {
  const { pathname } = useLocation();
  const [showHistory, setShowHistory] = useState(false);
  const [draft, setDraft] = useState('');

  // Voice Input (Speech-to-Text) state — strictly user-initiated and editable before send
  const speechRecSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const [voiceLang, setVoiceLang] = useState(() => getDefaultVoiceInputLang());
  const [voiceInputStatus, setVoiceInputStatus] = useState<SpeechRecognitionStatus>(() =>
    isSpeechRecognitionSupported() ? 'idle' : 'unsupported',
  );
  const [voiceInputError, setVoiceInputError] = useState<string | null>(null);
  const voiceControllerRef = useRef<SpeechRecognitionController | null>(null);
  const voiceBaseDraftRef = useRef('');
  const pendingVoiceHintLangRef = useRef<string | null>(null);

  // Voice Output (Text-to-Speech) state — single active session
  const speechSynthRef = useRef<SpeechSynthesisController | null>(null);
  const [speechState, setSpeechState] = useState<SpeechSynthesisSnapshot>(() => ({
    isSupported:
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined',
    supportsPauseResume: false,
    hasVoices: false,
    status:
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
        ? 'idle'
        : 'unsupported',
    activeMessageId: null,
    errorMessage: null,
    omittedMathNotice: false,
  }));

  // Preview-only Image Attachment state — never saved to IndexedDB or sent externally
  const cameraSupported = useMemo(() => isCameraCaptureSupported(), []);
  const [imagePreview, setImagePreview] = useState<EphemeralImagePreview | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isCheckingImage, setIsCheckingImage] = useState(false);
  const imagePreviewRef = useRef<EphemeralImagePreview | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const justSubmittedEnterRef = useRef(false);
  const submitGuardTimerRef = useRef<number | null>(null);

  const clearSelectedImage = useCallback(() => {
    if (imagePreviewRef.current) {
      revokeImagePreview(imagePreviewRef.current);
      imagePreviewRef.current = null;
    }
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  }, []);

  useEffect(() => {
    const synth = createSpeechSynthesisController();
    speechSynthRef.current = synth;
    const unsubscribe = synth.subscribe(setSpeechState);

    const voiceCtrl = createSpeechRecognitionController({
      onStatusChange: (status, errMsg) => {
        setVoiceInputStatus(status);
        setVoiceInputError(errMsg);
      },
      onTranscript: (transcript) => {
        pendingVoiceHintLangRef.current = voiceLangRef.current;
        setDraft(combineDraftWithTranscript(voiceBaseDraftRef.current, transcript));
      },
    });
    voiceControllerRef.current = voiceCtrl;

    return () => {
      unsubscribe();
      voiceCtrl.dispose();
      voiceControllerRef.current = null;
      synth.dispose();
      speechSynthRef.current = null;
      if (imagePreviewRef.current) {
        revokeImagePreview(imagePreviewRef.current);
        imagePreviewRef.current = null;
      }
      if (submitGuardTimerRef.current !== null) {
        window.clearTimeout(submitGuardTimerRef.current);
      }
    };
  }, []);

  // Sync latest voiceLang into pending hint ref on transcript callbacks cleanly
  const voiceLangRef = useRef(voiceLang);
  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  const stopActiveAudioSessions = useCallback(() => {
    voiceControllerRef.current?.stop();
    speechSynthRef.current?.stop();
  }, []);

  // Stop speech & mic cleanly whenever route changes, drawer closes, or active chat switches
  useEffect(() => {
    if (!isOpen) {
      stopActiveAudioSessions();
      clearSelectedImage();
    }
  }, [isOpen, stopActiveAudioSessions, clearSelectedImage]);

  useEffect(() => {
    stopActiveAudioSessions();
  }, [pathname, activeConversation?.id, stopActiveAudioSessions]);

  useEffect(() => {
    if (showHistory) {
      voiceControllerRef.current?.stop();
    }
  }, [showHistory]);

  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    if (isOpen && !showHistory) {
      inputRef.current?.focus();
    }
  }, [isOpen, showHistory]);

  useEffect(() => {
    if (!showHistory) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, showHistory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopActiveAudioSessions();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stopActiveAudioSessions]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed || isSaving) return;
    if (voiceInputStatus === 'listening') {
      voiceControllerRef.current?.stop();
    }
    const hintLang = pendingVoiceHintLangRef.current ?? undefined;
    pendingVoiceHintLangRef.current = null;
    onSendMessage(trimmed, hintLang ? { voiceHintLang: hintLang } : undefined);
    setDraft('');
    clearSelectedImage();
  };

  const handleToggleVoiceInput = () => {
    setVoiceInputError(null);
    if (!speechRecSupported) {
      setVoiceInputStatus('unsupported');
      setVoiceInputError(
        'Voice input (Web Speech API) is unavailable in this browser. Type your question instead.',
      );
      return;
    }
    if (voiceInputStatus === 'listening') {
      voiceControllerRef.current?.stop();
      return;
    }
    voiceBaseDraftRef.current = draft;
    pendingVoiceHintLangRef.current = voiceLangRef.current;
    voiceControllerRef.current?.start(voiceLangRef.current);
  };

  const handleImageFilePicked = async (file: File | undefined) => {
    if (!file) return;
    setImageError(null);
    setIsCheckingImage(true);
    const result = await createEphemeralImagePreview(file);
    setIsCheckingImage(false);
    if (!result.ok) {
      setImageError(result.error);
      return;
    }
    if (imagePreviewRef.current) {
      revokeImagePreview(imagePreviewRef.current);
    }
    imagePreviewRef.current = result.preview;
    setImagePreview(result.preview);
  };

  const handleSpeakMessage = (messageId: string, content: string) => {
    speechSynthRef.current?.speak(messageId, content);
  };

  return (
    <section
      id={id}
      role="dialog"
      aria-label="ScienceVerse AI Assistant"
      aria-modal="false"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden border border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] shadow-2xl dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC] md:inset-auto md:bottom-5 md:right-5 md:top-20 md:w-[460px] md:max-w-[calc(100vw-2rem)] md:rounded-3xl"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 border-b border-[#343D43] bg-[#242A30] px-4 py-3 text-[#EAE6DC]">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#78977D]/45 bg-[#303C36] text-[#9BB59F]">
            <Atom className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="sv-font-display shrink-0 whitespace-nowrap text-sm font-extrabold tracking-wide text-[#EAE6DC]">
                ScienceVerse <span className="text-[#9BB59F]">AI</span>
              </h2>
              <Badge variant="forest" className="hidden shrink-0 whitespace-nowrap px-2 py-0 text-[10px] min-[420px]:inline-flex">
                Offline Engine
              </Badge>
            </div>
            <p className="truncate text-[10.5px] text-[#B8B2A6]">
              {activeConversation ? activeConversation.title : 'Biology · Chemistry · Physics'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              setShowHistory(false);
            }}
            aria-label="New chat"
            title="New Chat"
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#48535B] bg-[#343D43] px-2.5 text-xs font-semibold text-[#EAE6DC] hover:border-[#78977D]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-expanded={showHistory}
            aria-label="Toggle chat history"
            title="Chat History"
            className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#48535B] bg-[#343D43] px-2.5 text-xs font-semibold text-[#EAE6DC] hover:border-[#718C9B]"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{showHistory ? 'Chat' : 'History'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close ScienceVerse AI"
            title="Minimize"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#48535B] bg-[#343D43] text-[#EAE6DC] hover:border-[#B97C72]"
          >
            <Minimize2 className="hidden h-3.5 w-3.5 md:block" />
            <X className="h-4 w-4 md:hidden" />
          </button>
        </div>
      </header>

      {/* Storage Notice if IndexedDB is blocked or threw an error */}
      {(!storageAvailable || storageError) && (
        <div
          role="alert"
          className="flex items-start gap-2 border-b border-[#B58261]/40 bg-[#EBE0D6] px-4 py-2 text-xs text-[#4A3020] dark:bg-[#3B2E26] dark:text-[#E2C6B3]"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B58261]" />
          <span>
            {storageError ?? 'IndexedDB storage is unavailable in this browser; chats will persist for this session only.'}
          </span>
        </div>
      )}

      {/* Speech playback error notice */}
      {speechState.status === 'error' && speechState.errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 border-b border-[#B97C72]/40 bg-[#EDE0DD] px-4 py-2 text-xs text-[#6B2D26] dark:bg-[#3D2C2A] dark:text-[#E3C1BB]"
        >
          <span className="flex items-center gap-1.5">
            <VolumeX className="h-3.5 w-3.5 shrink-0" />
            <span>{speechState.errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => speechSynthRef.current?.stop()}
            aria-label="Dismiss speech error"
            className="rounded px-1.5 py-0.5 font-semibold hover:bg-[#B97C72]/20"
          >
            Dismiss
          </button>
        </div>
      )}

      {showHistory ? (
        <AiConversationHistory
          conversations={conversations}
          activeConversationId={activeConversation?.id ?? null}
          onSelectConversation={(cid) => {
            stopActiveAudioSessions();
            clearSelectedImage();
            onSelectConversation(cid);
            setShowHistory(false);
          }}
          onNewChat={() => {
            stopActiveAudioSessions();
            clearSelectedImage();
            onNewChat();
            setShowHistory(false);
          }}
          onRenameConversation={onRenameConversation}
          onDeleteConversation={(cid) => {
            if (activeConversation?.id === cid) {
              stopActiveAudioSessions();
              clearSelectedImage();
            }
            onDeleteConversation(cid);
          }}
          onClearAll={() => {
            stopActiveAudioSessions();
            clearSelectedImage();
            onClearAll();
          }}
        />
      ) : (
        <>
          {/* Message Viewport */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#E8E4DA] p-4 dark:bg-[#1B2126]">
            {isLoading ? (
              <div role="status" className="space-y-3 p-2">
                <div className="h-4 w-40 rounded-full bg-[#D9D2C5] dark:bg-[#343D43]" />
                <div className="h-16 rounded-2xl bg-[#D9D2C5] dark:bg-[#343D43]" />
                <p className="text-xs text-[#525960] dark:text-[#ABA599]">Loading saved conversations…</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#78977D]/45 bg-[#EFECE3] p-4 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#303C36] dark:text-[#9BB59F]">
                    <Sparkles className="h-4 w-4" />
                    <span>ScienceVerse AI · Offline Retrieval &amp; Solver</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#242A30] dark:text-[#EAE6DC]">
                    Hello! I&apos;m ScienceVerse AI. Ask Biology, Chemistry, or Physics questions to retrieve verified
                    SCIENCEVERSE lessons, pathways, and deterministic calculator or equation solutions.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge variant="emerald">Biology</Badge>
                    <Badge variant="cyan">Chemistry</Badge>
                    <Badge variant="amber">Physics</Badge>
                    <Badge variant="neutral">Verified Solvers &amp; KaTeX</Badge>
                  </div>
                  <p className="mt-3 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-2.5 text-[11px] leading-relaxed text-[#464D53] dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#ABA599]">
                    Scope is strictly Biology, Chemistry, and Physics (math is used only for scientific problems).
                    Answers come deterministically from SCIENCEVERSE&apos;s verified local library and calculators —
                    no paid APIs or unverified guesses. Conversations save locally in IndexedDB.
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
                    Try Formatting Science Formulas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_STARTERS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          setDraft(s.text);
                          inputRef.current?.focus();
                        }}
                        className="rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-2.5 py-1.5 text-left text-[11px] font-semibold text-[#242A30] transition hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <AiMessageBubble
                  key={msg.id}
                  message={msg}
                  speechState={speechState}
                  onSpeakMessage={handleSpeakMessage}
                  onPauseSpeech={() => speechSynthRef.current?.pause()}
                  onResumeSpeech={() => speechSynthRef.current?.resume()}
                  onStopSpeech={() => speechSynthRef.current?.stop()}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="border-t border-[#C8C3B8] bg-[#EFECE3] p-3 dark:border-[#3D464E] dark:bg-[#242A30]"
          >
            {/* Voice listening / error status */}
            {voiceInputStatus === 'listening' && (
              <div
                role="status"
                aria-live="polite"
                className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#78977D]/60 bg-[#DFE7DF] px-3 py-1.5 text-[11px] font-semibold text-[#2A3B2D] dark:border-[#78977D]/45 dark:bg-[#29362E] dark:text-[#C4D9C7]"
              >
                <span className="flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5 shrink-0" />
                  <span>Listening ({voiceLang}) — review or edit your transcript before sending.</span>
                </span>
                <button
                  type="button"
                  onClick={() => voiceControllerRef.current?.stop()}
                  className="rounded-lg bg-[#303C36] px-2 py-0.5 text-[10.5px] font-bold text-[#EAE6DC]"
                >
                  Stop
                </button>
              </div>
            )}

            {voiceInputError && (
              <div
                role="alert"
                className="mb-2 flex items-start justify-between gap-2 rounded-xl border border-[#B58261]/50 bg-[#EBE0D6] px-3 py-1.5 text-[11px] text-[#4A3020] dark:bg-[#3B2E26] dark:text-[#E2C6B3]"
              >
                <span>{voiceInputError}</span>
                <button
                  type="button"
                  onClick={() => setVoiceInputError(null)}
                  aria-label="Dismiss voice notice"
                  className="shrink-0 rounded p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {imageError && (
              <div
                role="alert"
                className="mb-2 flex items-start justify-between gap-2 rounded-xl border border-[#B97C72]/55 bg-[#EDE0DD] px-3 py-1.5 text-[11px] text-[#6B2D26] dark:bg-[#3D2C2A] dark:text-[#E3C1BB]"
              >
                <span>{imageError}</span>
                <button
                  type="button"
                  onClick={() => setImageError(null)}
                  aria-label="Dismiss image error"
                  className="shrink-0 rounded p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {imagePreview && (
              <div className="mb-2 flex items-start gap-2.5 rounded-2xl border border-[#718C9B]/55 bg-[#E8E4DA] p-2.5 dark:border-[#3D464E] dark:bg-[#1B2126]">
                <img
                  src={imagePreview.objectUrl}
                  alt={`Preview of ${imagePreview.name}`}
                  className="h-14 w-14 shrink-0 rounded-xl border border-[#C8C3B8] object-cover dark:border-[#3D464E]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-[#242A30] dark:text-[#EAE6DC]">
                        {imagePreview.name}
                      </span>
                      <span className="shrink-0 rounded-full border border-[#B58261]/55 bg-[#EBE0D6] px-1.5 py-0.5 text-[9.5px] font-bold text-[#4A3020] dark:bg-[#3B2E26] dark:text-[#E2C6B3]">
                        Preview Only
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      aria-label="Remove selected image"
                      title="Remove image preview"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#C8C3B8] bg-[#EFECE3] text-[#464D53] hover:border-[#B97C72] hover:text-[#7A352E] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#C5BFB3]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-[10px] font-medium text-[#525960] dark:text-[#ABA599]">
                    {formatImageFileSize(imagePreview.sizeBytes)}
                    {imagePreview.width && imagePreview.height
                      ? ` · ${imagePreview.width}×${imagePreview.height}px`
                      : ''}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#464D53] dark:text-[#C5BFB3]">
                    {IMAGE_PREVIEW_LIMITATION_NOTE}
                  </p>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_IMAGE_ACCEPT_ATTR}
              onChange={(e) => {
                const picked = e.target.files?.[0];
                e.target.value = '';
                void handleImageFilePicked(picked);
              }}
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            />

            {cameraSupported && (
              <input
                ref={cameraInputRef}
                type="file"
                accept={ALLOWED_IMAGE_ACCEPT_ATTR}
                capture="environment"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  e.target.value = '';
                  void handleImageFilePicked(picked);
                }}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
            )}

            {/* Accessible Voice & Preview Toolbar */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleVoiceInput}
                  disabled={!speechRecSupported}
                  aria-pressed={voiceInputStatus === 'listening'}
                  aria-label={
                    !speechRecSupported
                      ? 'Voice input unavailable in this browser'
                      : voiceInputStatus === 'listening'
                        ? 'Stop voice input'
                        : 'Start voice input'
                  }
                  title={
                    !speechRecSupported
                      ? 'Voice input (Web Speech API) is unavailable in this browser'
                      : voiceInputStatus === 'listening'
                        ? 'Stop listening'
                        : 'Speak a question (review text before sending)'
                  }
                  className={
                    voiceInputStatus === 'listening'
                      ? 'inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#B97C72] bg-[#EDE0DD] px-2.5 text-[11px] font-bold text-[#7A352E] dark:bg-[#3D2C2A] dark:text-[#E3C1BB]'
                      : 'inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 text-[11px] font-semibold text-[#242A30] hover:border-[#78977D] disabled:cursor-not-allowed disabled:opacity-55 dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#EAE6DC]'
                  }
                >
                  {voiceInputStatus === 'listening' ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5 text-[#78977D]" />
                  )}
                  <span>
                    {!speechRecSupported
                      ? 'Mic unavailable'
                      : voiceInputStatus === 'listening'
                        ? 'Stop mic'
                        : 'Voice'}
                  </span>
                </button>

                {speechRecSupported && (
                  <select
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value)}
                    disabled={voiceInputStatus === 'listening'}
                    aria-label="Voice input language"
                    className="h-8 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-2 text-[11px] font-medium text-[#242A30] focus:border-[#78977D] focus:outline-none disabled:opacity-55 dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#EAE6DC]"
                  >
                    {VOICE_INPUT_LANGUAGES.map((opt) => (
                      <option key={opt.bcp47} value={opt.bcp47}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isCheckingImage}
                  aria-label="Select image for local preview (no AI image analysis)"
                  title="Select PNG/JPEG/WEBP image for preview only (no OCR or image analysis)"
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 text-[11px] font-semibold text-[#242A30] hover:border-[#718C9B] disabled:opacity-55 dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#EAE6DC]"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-[#718C9B]" />
                  <span>{isCheckingImage ? 'Checking…' : 'Image preview'}</span>
                </button>

                {cameraSupported && (
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={isCheckingImage}
                    aria-label="Capture photo for local preview (no AI image analysis)"
                    title="Take photo for local preview only (no OCR or image analysis)"
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 text-[11px] font-semibold text-[#242A30] hover:border-[#718C9B] disabled:opacity-55 dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#EAE6DC]"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#718C9B]" />
                    <span className="hidden sm:inline">Camera</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={2}
                value={draft}
                onBeforeInput={(e) => {
                  if (justSubmittedEnterRef.current) {
                    e.preventDefault();
                  }
                }}
                onChange={(e) => {
                  if (justSubmittedEnterRef.current && e.target.value === '\n') {
                    justSubmittedEnterRef.current = false;
                    e.target.value = '';
                    setDraft('');
                    pendingVoiceHintLangRef.current = null;
                    return;
                  }
                  justSubmittedEnterRef.current = false;
                  const next = e.target.value;
                  if (!next.trim()) {
                    pendingVoiceHintLangRef.current = null;
                  }
                  setDraft(next);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    justSubmittedEnterRef.current = true;
                    if (submitGuardTimerRef.current !== null) {
                      window.clearTimeout(submitGuardTimerRef.current);
                    }
                    submitGuardTimerRef.current = window.setTimeout(() => {
                      justSubmittedEnterRef.current = false;
                      submitGuardTimerRef.current = null;
                    }, 120);
                    handleSubmit();
                  } else if (e.shiftKey && e.key === 'Enter') {
                    justSubmittedEnterRef.current = false;
                  }
                }}
                aria-label="Ask a Biology, Chemistry, or Physics question"
                placeholder="Ask Biology, Chemistry, or Physics (e.g. balance Fe + O2 -> Fe2O3)…"
                className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] px-3.5 py-2.5 text-sm text-[#242A30] placeholder-[#525960] focus:border-[#78977D] focus:outline-none dark:border-[#3D464E] dark:bg-[#1B2126] dark:text-[#EAE6DC] dark:placeholder-[#9E978B]"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSaving}
                aria-label="Send message"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#303C36] text-[#EAE6DC] transition hover:bg-[#3B4A42] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[10.5px] text-[#525960] dark:text-[#ABA599]">
              Press Enter to ask · Shift+Enter for newline · Voice text is editable before sending.
            </p>
          </form>
        </>
      )}
    </section>
  );
}
