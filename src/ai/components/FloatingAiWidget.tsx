import { useCallback, useEffect, useRef, useState } from 'react';
import { Atom } from 'lucide-react';
import { defaultChatStorage } from '../chatStorage';
import type { Conversation } from '../types';
import { AiConversationDrawer } from './AiConversationDrawer';

const DRAWER_ID = 'scienceverse-ai-drawer';

export function FloatingAiWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(() => defaultChatStorage.isAvailable());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      launcherRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  const reloadConversations = useCallback(async () => {
    setIsLoading(true);
    const res = await defaultChatStorage.listConversations();
    setStorageAvailable(res.storageAvailable);
    if (!res.ok) {
      setStorageError(res.error ?? 'Failed to load local chat history.');
    } else {
      setStorageError(null);
    }
    setConversations(res.data);
    setActiveId((prev) => {
      if (prev && res.data.some((c) => c.id === prev)) return prev;
      return res.data[0]?.id ?? null;
    });
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void reloadConversations();
  }, [reloadConversations]);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleNewChat = async () => {
    setIsSaving(true);
    const created = await defaultChatStorage.createConversation();
    setStorageAvailable(created.storageAvailable);
    if (!created.ok) {
      setStorageError(created.error ?? null);
    }
    setConversations((prev) => [created.data, ...prev.filter((c) => c.id !== created.data.id)]);
    setActiveId(created.data.id);
    setIsSaving(false);
  };

  const handleRenameConversation = async (id: string, title: string) => {
    const res = await defaultChatStorage.renameConversation(id, title);
    setStorageAvailable(res.storageAvailable);
    if (!res.ok) {
      setStorageError(res.error ?? null);
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
      return;
    }
    if (res.data) {
      const updated = res.data;
      setConversations((prev) =>
        [updated, ...prev.filter((c) => c.id !== id)].sort((a, b) => b.updatedAt - a.updatedAt),
      );
    }
  };

  const handleDeleteConversation = async (id: string) => {
    const res = await defaultChatStorage.deleteConversation(id);
    setStorageAvailable(res.storageAvailable);
    if (!res.ok) {
      setStorageError(res.error ?? null);
    }
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleClearAll = async () => {
    const res = await defaultChatStorage.clearAllConversations();
    setStorageAvailable(res.storageAvailable);
    if (!res.ok) {
      setStorageError(res.error ?? null);
    }
    setConversations([]);
    setActiveId(null);
  };

  const handleSendMessage = async (content: string) => {
    setIsSaving(true);
    let targetId = activeId;

    if (!targetId) {
      const created = await defaultChatStorage.createConversation();
      targetId = created.data.id;
      setConversations((prev) => [created.data, ...prev]);
      setActiveId(targetId);
    }

    const userRes = await defaultChatStorage.appendMessage(targetId, 'user', content, Date.now());
    setStorageAvailable(userRes.storageAvailable);

    if (userRes.ok && userRes.data) {
      const updated = userRes.data;
      // Add an explicit honest Phase 1 status notice once per conversation (no invented AI response)
      const hasNotice = updated.messages.some((m) => m.role === 'system');
      if (!hasNotice) {
        const noticeRes = await defaultChatStorage.appendMessage(
          targetId,
          'system',
          'Saved locally in IndexedDB. Automated Biology, Chemistry & Physics AI reasoning will connect in Phase 2.',
          Date.now() + 1,
        );
        if (noticeRes.ok && noticeRes.data) {
          const withNotice = noticeRes.data;
          setConversations((prev) =>
            [withNotice, ...prev.filter((c) => c.id !== targetId)].sort((a, b) => b.updatedAt - a.updatedAt),
          );
          setIsSaving(false);
          return;
        }
      }
      setConversations((prev) =>
        [updated, ...prev.filter((c) => c.id !== targetId)].sort((a, b) => b.updatedAt - a.updatedAt),
      );
    } else {
      // Fallback in-memory session state if IndexedDB is blocked
      setStorageError(userRes.error ?? 'Saved in memory for this session.');
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetId) return c;
          const nextOrder = c.messages.length > 0 ? Math.max(...c.messages.map((m) => m.order)) + 1 : 0;
          return {
            ...c,
            updatedAt: Date.now(),
            messages: [
              ...c.messages,
              {
                id: `mem-${Date.now()}`,
                role: 'user',
                content,
                createdAt: Date.now(),
                order: nextOrder,
              },
            ],
          };
        }),
      );
    }

    setIsSaving(false);
  };

  return (
    <>
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls={DRAWER_ID}
          aria-label="Ask ScienceVerse AI"
          className="fixed z-40 inline-flex items-center gap-2 rounded-full border border-[#78977D]/70 bg-[#242A30] px-3.5 py-2.5 text-xs font-bold text-[#EAE6DC] shadow-lg transition-transform hover:-translate-y-0.5 hover:border-[#9BB59F] hover:bg-[#303C36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB59F] sm:text-[13px]"
          style={{
            bottom: 'calc(0.875rem + env(safe-area-inset-bottom))',
            right: 'calc(1rem + env(safe-area-inset-right))',
          }}
        >
          <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-[#303C36] text-[#9BB59F] ring-1 ring-[#78977D]/50">
            <Atom className="h-3.5 w-3.5" />
          </span>
          <span>Ask ScienceVerse AI</span>
        </button>
      )}

      <AiConversationDrawer
        id={DRAWER_ID}
        isOpen={isOpen}
        isLoading={isLoading}
        isSaving={isSaving}
        storageAvailable={storageAvailable}
        storageError={storageError}
        conversations={conversations}
        activeConversation={activeConversation}
        onClose={handleClose}
        onNewChat={() => void handleNewChat()}
        onSelectConversation={setActiveId}
        onRenameConversation={(cid, title) => void handleRenameConversation(cid, title)}
        onDeleteConversation={(cid) => void handleDeleteConversation(cid)}
        onClearAll={() => void handleClearAll()}
        onSendMessage={(text) => void handleSendMessage(text)}
      />
    </>
  );
}
