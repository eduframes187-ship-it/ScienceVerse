import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  History,
  Minimize2,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { Conversation } from '../types';
import { Badge } from '../../components/Badge';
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
  onSendMessage: (content: string) => void;
}

const SAMPLE_STARTERS = [
  { label: 'Biology · ATP Yield', text: 'How does ATP synthase generate ATP using $H^+$ gradients?' },
  { label: 'Chemistry · Reaction', text: 'Explain $2H_2 + O_2 \\rightarrow 2H_2O$ stoichiometry.' },
  { label: 'Physics · Kinematics', text: 'Derive $s = ut + \\frac{1}{2}at^2$ for constant acceleration.' },
];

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
  const [showHistory, setShowHistory] = useState(false);
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const justSubmittedEnterRef = useRef(false);
  const submitGuardTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitGuardTimerRef.current !== null) {
        window.clearTimeout(submitGuardTimerRef.current);
      }
    };
  }, []);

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
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed || isSaving) return;
    onSendMessage(trimmed);
    setDraft('');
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

      {showHistory ? (
        <AiConversationHistory
          conversations={conversations}
          activeConversationId={activeConversation?.id ?? null}
          onSelectConversation={(cid) => {
            onSelectConversation(cid);
            setShowHistory(false);
          }}
          onNewChat={() => {
            onNewChat();
            setShowHistory(false);
          }}
          onRenameConversation={onRenameConversation}
          onDeleteConversation={onDeleteConversation}
          onClearAll={onClearAll}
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
              messages.map((msg) => <AiMessageBubble key={msg.id} message={msg} />)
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
                    return;
                  }
                  justSubmittedEnterRef.current = false;
                  setDraft(e.target.value);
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
              Press Enter to ask · Shift+Enter for newline · Bio / Chem / Phys verified retrieval &amp; solvers.
            </p>
          </form>
        </>
      )}
    </section>
  );
}
