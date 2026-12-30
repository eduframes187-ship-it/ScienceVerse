import { ArrowUpRight, Atom, Info, Pause, Play, Square, User, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ChatMessage } from '../types';
import { parseFormattedBlocks, type InlineToken } from '../scientificFormatter';
import type { SpeechSynthesisSnapshot } from '../voice/speechSynthesisService';
import { MathFormula } from '../../components/MathFormula';
import { cn } from '../../utils/cn';

interface AiMessageBubbleProps {
  message: ChatMessage;
  speechState?: SpeechSynthesisSnapshot;
  onSpeakMessage?: (messageId: string, content: string) => void;
  onPauseSpeech?: () => void;
  onResumeSpeech?: () => void;
  onStopSpeech?: () => void;
}

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string) {
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (tok.type) {
      case 'bold':
        return (
          <strong key={key} className="font-bold">
            {tok.value}
          </strong>
        );
      case 'code':
        return (
          <code
            key={key}
            className="rounded bg-[#242A30]/10 px-1.5 py-0.5 font-mono text-[12px] dark:bg-[#EAE6DC]/15"
          >
            {tok.value}
          </code>
        );
      case 'math':
        return <MathFormula key={key} tex={tok.tex} className="align-middle" />;
      case 'text':
      default:
        return <span key={key}>{tok.value}</span>;
    }
  });
}

function formatMessageTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function AiMessageBubble({
  message,
  speechState,
  onSpeakMessage,
  onPauseSpeech,
  onResumeSpeech,
  onStopSpeech,
}: AiMessageBubbleProps) {
  const blocks = parseFormattedBlocks(message.content);
  const timeLabel = formatMessageTime(message.createdAt);
  const isActiveSpeechMessage = Boolean(
    speechState &&
      speechState.activeMessageId === message.id &&
      (speechState.status === 'speaking' || speechState.status === 'paused'),
  );
  const isSpeakingThis = isActiveSpeechMessage && speechState?.status === 'speaking';
  const isPausedThis = isActiveSpeechMessage && speechState?.status === 'paused';

  if (message.role === 'system') {
    return (
      <div className="flex justify-center" role="status">
        <div className="inline-flex max-w-[92%] items-start gap-2 rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] px-3.5 py-2 text-xs text-[#464D53] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#ABA599]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#718C9B]" />
          <div>
            <p className="leading-relaxed">{message.content}</p>
            {timeLabel && <p className="mt-0.5 text-[10px] opacity-75">{timeLabel}</p>}
          </div>
        </div>
      </div>
    );
  }

  const isUser = message.role === 'user';

  return (
    <div className={cn('flex gap-2.5', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div
          aria-hidden="true"
          className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[#78977D]/45 bg-[#303C36] text-[#9BB59F]"
        >
          <Atom className="h-4 w-4" />
        </div>
      )}

      <div
        className={cn(
          'max-w-[84%] rounded-2xl border px-3.5 py-2.5 text-sm shadow-sm',
          isUser
            ? 'rounded-br-md border-[#78977D]/55 bg-[#303C36] text-[#EAE6DC]'
            : 'rounded-bl-md border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]',
        )}
      >
        <div className="mb-1 flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-wider opacity-75">
          <span>{isUser ? 'You' : 'ScienceVerse AI'}</span>
          {timeLabel && <span>{timeLabel}</span>}
        </div>

        {!isUser &&
          ((message.provenance && message.provenance.length > 0) ||
            (message.detectedLanguage && message.detectedLanguage.code !== 'en')) && (
            <div className="mb-2 flex flex-wrap items-center gap-1">
              {message.provenance?.map((tag, idx) => (
                <span
                  key={`${message.id}-prov-${idx}`}
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[9.5px] font-semibold',
                    tag.kind === 'calculated'
                      ? 'border-[#78977D]/55 bg-[#78977D]/15 text-[#27462C] dark:text-[#A9C7AD]'
                      : tag.kind === 'retrieved'
                        ? 'border-[#718C9B]/55 bg-[#718C9B]/15 text-[#294352] dark:text-[#9BB4C2]'
                        : tag.kind === 'redirect' || tag.kind === 'clarification'
                          ? 'border-[#B58261]/55 bg-[#B58261]/15 text-[#66412A] dark:text-[#D1A284]'
                          : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#525960] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#ABA599]',
                  )}
                >
                  {tag.label}
                </span>
              ))}
              {message.detectedLanguage && message.detectedLanguage.code !== 'en' && (
                <span className="rounded-full border border-[#82799B]/45 bg-[#82799B]/15 px-2 py-0.5 text-[9.5px] font-semibold text-[#473E5E] dark:text-[#BDB5D4]">
                  {message.detectedLanguage.label} ({Math.round(message.detectedLanguage.confidence * 100)}%)
                </span>
              )}
            </div>
          )}

        <div className="space-y-2 leading-relaxed">
          {blocks.map((block, bIdx) => {
            const key = `${message.id}-blk-${bIdx}`;
            switch (block.type) {
              case 'display-math':
                return (
                  <div
                    key={key}
                    className={cn(
                      'rounded-xl px-3 py-1.5',
                      isUser ? 'bg-[#242A30]/60' : 'bg-[#E8E4DA] dark:bg-[#242A30]',
                    )}
                  >
                    <MathFormula tex={block.tex} displayMode />
                  </div>
                );
              case 'unordered-list':
                return (
                  <ul key={key} className="list-disc space-y-1 pl-4 text-sm">
                    {block.items.map((itemTokens, iIdx) => (
                      <li key={`${key}-li-${iIdx}`}>{renderInlineTokens(itemTokens, `${key}-li-${iIdx}`)}</li>
                    ))}
                  </ul>
                );
              case 'ordered-list':
                return (
                  <ol key={key} className="list-decimal space-y-1 pl-4 text-sm">
                    {block.items.map((itemTokens, iIdx) => (
                      <li key={`${key}-oli-${iIdx}`}>{renderInlineTokens(itemTokens, `${key}-oli-${iIdx}`)}</li>
                    ))}
                  </ol>
                );
              case 'paragraph':
              default:
                return <p key={key}>{renderInlineTokens(block.tokens, key)}</p>;
            }
          })}
        </div>

        {!isUser && message.references && message.references.length > 0 && (
          <div className="mt-2.5 border-t border-[#C8C3B8]/80 pt-2 dark:border-[#3D464E]">
            <p className="mb-1.5 text-[9.5px] font-bold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Verified ScienceVerse Resources
            </p>
            <div className="flex flex-wrap gap-1.5">
              {message.references.map((ref, rIdx) => (
                <Link
                  key={`${message.id}-ref-${rIdx}`}
                  to={ref.route}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-1 text-[10.5px] font-semibold text-[#242A30] transition-colors hover:border-[#78977D] hover:text-[#303C36] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC] dark:hover:border-[#9BB59F]"
                >
                  <span>{ref.title}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 opacity-75" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {!isUser && speechState && onSpeakMessage && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#C8C3B8]/70 pt-2 dark:border-[#3D464E]/80">
            {!speechState.isSupported ? (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#525960] dark:text-[#ABA599]">
                <VolumeX className="h-3.5 w-3.5 shrink-0" />
                <span>Read aloud unavailable in this browser</span>
              </span>
            ) : isActiveSpeechMessage ? (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Speech playback controls">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#78977D]/50 bg-[#78977D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#27462C] dark:text-[#A9C7AD]">
                  <Volume2 className="h-3 w-3" />
                  <span>{isPausedThis ? 'Paused' : 'Speaking'}</span>
                </span>
                {speechState.supportsPauseResume && (isSpeakingThis ? onPauseSpeech : onResumeSpeech) && (
                  <button
                    type="button"
                    onClick={isSpeakingThis ? onPauseSpeech : onResumeSpeech}
                    aria-label={isSpeakingThis ? 'Pause reading aloud' : 'Resume reading aloud'}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-1 text-[10.5px] font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
                  >
                    {isSpeakingThis ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{isSpeakingThis ? 'Pause' : 'Resume'}</span>
                  </button>
                )}
                {onStopSpeech && (
                  <button
                    type="button"
                    onClick={onStopSpeech}
                    aria-label="Stop reading aloud"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#B97C72]/60 bg-[#EDE0DD] px-2 py-1 text-[10.5px] font-semibold text-[#7A352E] hover:bg-[#B97C72]/20 dark:border-[#B97C72]/45 dark:bg-[#3D2C2A] dark:text-[#E3C1BB]"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onSpeakMessage(message.id, message.content)}
                aria-label="Speak answer aloud"
                className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#E8E4DA] px-2.5 py-1 text-[10.5px] font-semibold text-[#242A30] transition-colors hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC] dark:hover:border-[#9BB59F]"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#78977D]" />
                <span>Speak</span>
              </button>
            )}

            {isActiveSpeechMessage && speechState.omittedMathNotice && (
              <span className="text-[10px] text-[#525960] dark:text-[#ABA599]">
                Complex equations kept on screen
              </span>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div
          aria-hidden="true"
          className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] text-[#303C36] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#9BB59F]"
        >
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
