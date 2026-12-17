import { Atom, Info, User } from 'lucide-react';
import type { ChatMessage } from '../types';
import { parseFormattedBlocks, type InlineToken } from '../scientificFormatter';
import { MathFormula } from '../../components/MathFormula';
import { cn } from '../../utils/cn';

interface AiMessageBubbleProps {
  message: ChatMessage;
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

export function AiMessageBubble({ message }: AiMessageBubbleProps) {
  const blocks = parseFormattedBlocks(message.content);
  const timeLabel = formatMessageTime(message.createdAt);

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
