import { useState } from 'react';
import { Check, MessageSquare, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Conversation } from '../types';
import { cn } from '../../utils/cn';

interface AiConversationHistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAll: () => void;
}

function formatUpdatedDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function AiConversationHistory({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onClearAll,
}: AiConversationHistoryProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setDraftTitle(conv.title);
  };

  const commitRename = (id: string) => {
    if (draftTitle.trim()) {
      onRenameConversation(id, draftTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#EFECE3] p-4 dark:bg-[#242A30]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#C8C3B8] pb-3 dark:border-[#3D464E]">
        <div>
          <h3 className="sv-font-display text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">
            Saved Conversations ({conversations.length})
          </h3>
          <p className="text-[11px] text-[#525960] dark:text-[#ABA599]">
            Stored locally in IndexedDB on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex items-center gap-1 rounded-xl bg-[#303C36] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Chat</span>
        </button>
      </div>

      {conversations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#C8C3B8] p-6 text-center dark:border-[#3D464E]">
          <MessageSquare className="h-7 w-7 text-[#78977D]" />
          <p className="mt-2 text-sm font-semibold text-[#242A30] dark:text-[#EAE6DC]">No saved chats yet</p>
          <p className="mt-1 text-xs text-[#525960] dark:text-[#ABA599]">
            Start a new conversation to save Biology, Chemistry, or Physics notes locally.
          </p>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto pr-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              const isEditing = editingId === conv.id;

              return (
                <div
                  key={conv.id}
                  className={cn(
                    'rounded-2xl border p-3 transition-colors',
                    isActive
                      ? 'border-[#78977D] bg-[#E3EBE4] dark:border-[#78977D]/70 dark:bg-[#303C36]/75'
                      : 'border-[#C8C3B8] bg-[#E8E4DA] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#1E2328]',
                  )}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(conv.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        aria-label="Conversation title"
                        autoFocus
                        className="flex-1 rounded-lg border border-[#78977D] bg-[#EFECE3] px-2.5 py-1 text-xs text-[#242A30] focus:outline-none dark:bg-[#242A30] dark:text-[#EAE6DC]"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(conv.id)}
                        aria-label="Save conversation name"
                        className="rounded-lg bg-[#303C36] p-1.5 text-[#EAE6DC] hover:bg-[#3B4A42]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel rename"
                        className="rounded-lg border border-[#C8C3B8] p-1.5 text-[#464D53] dark:border-[#3D464E] dark:text-[#C5BFB3]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conv.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-bold text-[#242A30] dark:text-[#EAE6DC]">{conv.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#525960] dark:text-[#ABA599]">
                          {conv.messages.length} {conv.messages.length === 1 ? 'message' : 'messages'} ·{' '}
                          {formatUpdatedDate(conv.updatedAt)}
                        </p>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startRename(conv)}
                          aria-label={`Rename ${conv.title}`}
                          title="Rename chat"
                          className="rounded-lg p-1.5 text-[#525960] hover:bg-[#D9D2C5] hover:text-[#242A30] dark:text-[#ABA599] dark:hover:bg-[#343D43] dark:hover:text-[#EAE6DC]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteConversation(conv.id)}
                          aria-label={`Delete ${conv.title}`}
                          title="Delete chat"
                          className="rounded-lg p-1.5 text-[#9A4B42] hover:bg-[#B97C72]/20 dark:text-[#E3C1BB]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-[#C8C3B8] pt-3 dark:border-[#3D464E]">
            {confirmClearAll ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#B97C72]/50 bg-[#B97C72]/15 px-3 py-2 text-xs">
                <span className="font-semibold text-[#7A352E] dark:text-[#E3C1BB]">Delete all saved chats?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClearAll(false);
                    }}
                    className="rounded-lg bg-[#9A4B42] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#823C35]"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded-lg border border-[#C8C3B8] bg-[#EFECE3] px-2.5 py-1 text-[11px] font-semibold text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 py-2 text-xs font-semibold text-[#9A4B42] transition hover:border-[#B97C72] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#E3C1BB]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All History</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
