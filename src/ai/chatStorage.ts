import type {
  AiProvenanceTag,
  AiReferenceLink,
  ChatMessage,
  ChatMessageMetadata,
  ChatRole,
  Conversation,
  StorageOperationResult,
} from './types.ts';

const DB_NAME = 'scienceverse-ai-db';
const DB_VERSION = 1;
const STORE_NAME = 'conversations';
const MAX_MESSAGE_CHARS = 8000;
const MAX_TITLE_CHARS = 80;

function generateId(prefix: string): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Strips any unexpected binary/data-URI attachments so only clean text content is persisted.
 */
export function sanitizeMessageText(raw: string): string {
  const withoutDataUris = raw.replace(/data:(?:image|audio|video)\/[^\s)]+/gi, '[attachment omitted]');
  return withoutDataUris.trim().slice(0, MAX_MESSAGE_CHARS);
}

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

export function deriveConversationTitle(firstPrompt: string): string {
  const clean = sanitizeMessageText(firstPrompt)
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\(rightarrow|to)\b/g, '→')
    .replace(/\\(leftrightarrow|rightleftharpoons)\b/g, '⇌')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(
      /(?<=[A-Za-z0-9])_\{?([0-9]+)\}?/g,
      (_, digits: string) => [...digits].map((d) => SUBSCRIPT_DIGITS[Number(d)] ?? d).join(''),
    )
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 'New Science Chat';
  if (clean.length <= 44) return clean;
  return `${clean.slice(0, 41).trimEnd()}...`;
}

export function sortMessagesChronologically(messages: ChatMessage[]): ChatMessage[] {
  return [...messages].sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.order - b.order;
  });
}

export function sanitizeConversation(conv: Conversation): Conversation {
  const cleanMessages: ChatMessage[] = sortMessagesChronologically(
    (Array.isArray(conv.messages) ? conv.messages : []).map((msg, idx) => {
      const cleanRefs: AiReferenceLink[] | undefined = Array.isArray(msg.references)
        ? msg.references.filter(
            (r): r is AiReferenceLink =>
              Boolean(r) &&
              typeof r.title === 'string' &&
              typeof r.route === 'string' &&
              r.route.startsWith('/'),
          )
        : undefined;
      const cleanProv: AiProvenanceTag[] | undefined = Array.isArray(msg.provenance)
        ? msg.provenance.filter(
            (p): p is AiProvenanceTag =>
              Boolean(p) && typeof p.kind === 'string' && typeof p.label === 'string',
          )
        : undefined;

      return {
        id: typeof msg.id === 'string' && msg.id ? msg.id : generateId('msg'),
        role: msg.role === 'user' || msg.role === 'assistant' || msg.role === 'system' ? msg.role : 'user',
        content: sanitizeMessageText(typeof msg.content === 'string' ? msg.content : ''),
        createdAt: typeof msg.createdAt === 'number' && Number.isFinite(msg.createdAt) ? msg.createdAt : conv.createdAt,
        order: typeof msg.order === 'number' && Number.isFinite(msg.order) ? msg.order : idx,
        ...(msg.detectedLanguage ? { detectedLanguage: msg.detectedLanguage } : {}),
        ...(msg.subjectScope ? { subjectScope: msg.subjectScope } : {}),
        ...(msg.scopeKind ? { scopeKind: msg.scopeKind } : {}),
        ...(cleanProv && cleanProv.length > 0 ? { provenance: cleanProv } : {}),
        ...(cleanRefs && cleanRefs.length > 0 ? { references: cleanRefs } : {}),
      };
    }),
  ).filter((m) => m.content.length > 0);

  return {
    id: conv.id || generateId('conv'),
    title: (conv.title || 'New Science Chat').trim().slice(0, MAX_TITLE_CHARS) || 'New Science Chat',
    createdAt: typeof conv.createdAt === 'number' && Number.isFinite(conv.createdAt) ? conv.createdAt : Date.now(),
    updatedAt: typeof conv.updatedAt === 'number' && Number.isFinite(conv.updatedAt) ? conv.updatedAt : Date.now(),
    messages: cleanMessages,
  };
}

export interface ChatStorageClient {
  isAvailable(): boolean;
  listConversations(): Promise<StorageOperationResult<Conversation[]>>;
  getConversation(id: string): Promise<StorageOperationResult<Conversation | null>>;
  createConversation(title?: string): Promise<StorageOperationResult<Conversation>>;
  saveConversation(conversation: Conversation): Promise<StorageOperationResult<Conversation>>;
  appendMessage(
    conversationId: string,
    role: ChatRole,
    content: string,
    timestamp?: number,
    metadata?: ChatMessageMetadata,
  ): Promise<StorageOperationResult<Conversation | null>>;
  renameConversation(id: string, title: string): Promise<StorageOperationResult<Conversation | null>>;
  deleteConversation(id: string): Promise<StorageOperationResult<boolean>>;
  clearAllConversations(): Promise<StorageOperationResult<boolean>>;
}

function getDefaultIdbFactory(): IDBFactory | null {
  try {
    if (typeof globalThis !== 'undefined' && 'indexedDB' in globalThis && globalThis.indexedDB) {
      return globalThis.indexedDB;
    }
    return null;
  } catch {
    return null;
  }
}

export function createChatStorage(idbOverride?: IDBFactory | null): ChatStorageClient {
  const resolveFactory = (): IDBFactory | null =>
    idbOverride !== undefined ? idbOverride : getDefaultIdbFactory();

  const openDb = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const factory = resolveFactory();
      if (!factory) {
        reject(new Error('IndexedDB is unavailable in this browsing context.'));
        return;
      }
      try {
        const req = factory.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('Failed to open ScienceVerse AI database.'));
        req.onblocked = () => reject(new Error('ScienceVerse AI database open was blocked.'));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to access IndexedDB.'));
      }
    });
  };

  const withStore = async <T>(
    mode: IDBTransactionMode,
    runner: (store: IDBObjectStore) => Promise<T>,
  ): Promise<T> => {
    const db = await openDb();
    try {
      const tx = db.transaction(STORE_NAME, mode);
      const txDone = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
      });
      // Prevent unhandled rejection if runner(store) rejects before txDone settles
      txDone.catch(() => undefined);

      const store = tx.objectStore(STORE_NAME);
      const [result] = await Promise.all([runner(store), txDone]);
      return result;
    } finally {
      db.close();
    }
  };

  const requestToPromise = <T>(req: IDBRequest<T>): Promise<T> =>
    new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed.'));
    });

  const handleFailure = <T>(fallback: T, err: unknown): StorageOperationResult<T> => {
    const available = Boolean(resolveFactory());
    const message = err instanceof Error ? err.message : 'Local conversation storage encountered an error.';
    return {
      ok: false,
      data: fallback,
      storageAvailable: available,
      error: message,
    };
  };

  const listConversations = async (): Promise<StorageOperationResult<Conversation[]>> => {
    try {
      const records = await withStore('readonly', (store) =>
        requestToPromise(store.getAll() as IDBRequest<Conversation[]>),
      );
      const cleaned = records
        .map(sanitizeConversation)
        .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
      return { ok: true, data: cleaned, storageAvailable: true };
    } catch (err) {
      return handleFailure<Conversation[]>([], err);
    }
  };

  const getConversation = async (id: string): Promise<StorageOperationResult<Conversation | null>> => {
    try {
      const found = await withStore('readonly', (store) =>
        requestToPromise(store.get(id) as IDBRequest<Conversation | undefined>),
      );
      return {
        ok: true,
        data: found ? sanitizeConversation(found) : null,
        storageAvailable: true,
      };
    } catch (err) {
      return handleFailure<Conversation | null>(null, err);
    }
  };

  const saveConversation = async (conversation: Conversation): Promise<StorageOperationResult<Conversation>> => {
    const clean = sanitizeConversation(conversation);
    try {
      await withStore('readwrite', (store) => requestToPromise(store.put(clean)));
      return { ok: true, data: clean, storageAvailable: true };
    } catch (err) {
      return handleFailure<Conversation>(clean, err);
    }
  };

  const createConversation = async (title = 'New Science Chat'): Promise<StorageOperationResult<Conversation>> => {
    const now = Date.now();
    const fresh: Conversation = {
      id: generateId('conv'),
      title: title.trim().slice(0, MAX_TITLE_CHARS) || 'New Science Chat',
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    return saveConversation(fresh);
  };

  const appendMessage = async (
    conversationId: string,
    role: ChatRole,
    content: string,
    timestamp = Date.now(),
    metadata?: ChatMessageMetadata,
  ): Promise<StorageOperationResult<Conversation | null>> => {
    const cleanContent = sanitizeMessageText(content);
    if (!cleanContent) {
      return { ok: false, data: null, storageAvailable: Boolean(resolveFactory()), error: 'Empty message ignored.' };
    }
    try {
      const existingRes = await getConversation(conversationId);
      if (!existingRes.ok) {
        return existingRes;
      }
      const existing = existingRes.data;
      if (!existing) {
        return { ok: false, data: null, storageAvailable: true, error: 'Conversation not found.' };
      }

      const nextOrder =
        existing.messages.length > 0 ? Math.max(...existing.messages.map((m) => m.order)) + 1 : 0;
      const msg: ChatMessage = {
        id: generateId('msg'),
        role,
        content: cleanContent,
        createdAt: timestamp,
        order: nextOrder,
        ...(metadata?.detectedLanguage ? { detectedLanguage: metadata.detectedLanguage } : {}),
        ...(metadata?.subjectScope ? { subjectScope: metadata.subjectScope } : {}),
        ...(metadata?.scopeKind ? { scopeKind: metadata.scopeKind } : {}),
        ...(metadata?.provenance && metadata.provenance.length > 0 ? { provenance: metadata.provenance } : {}),
        ...(metadata?.references && metadata.references.length > 0 ? { references: metadata.references } : {}),
      };

      const isDefaultTitle = existing.title === 'New Science Chat' && role === 'user' && existing.messages.length === 0;
      const updated: Conversation = {
        ...existing,
        title: isDefaultTitle ? deriveConversationTitle(cleanContent) : existing.title,
        updatedAt: Math.max(existing.updatedAt, timestamp),
        messages: sortMessagesChronologically([...existing.messages, msg]),
      };
      const saved = await saveConversation(updated);
      return {
        ok: saved.ok,
        data: saved.data,
        storageAvailable: saved.storageAvailable,
        error: saved.error,
      };
    } catch (err) {
      return handleFailure<Conversation | null>(null, err);
    }
  };

  const renameConversation = async (
    id: string,
    title: string,
  ): Promise<StorageOperationResult<Conversation | null>> => {
    const trimmed = title.trim().slice(0, MAX_TITLE_CHARS);
    if (!trimmed) {
      return { ok: false, data: null, storageAvailable: Boolean(resolveFactory()), error: 'Title cannot be empty.' };
    }
    try {
      const existing = await getConversation(id);
      if (!existing.ok) return existing;
      if (!existing.data) {
        return { ok: false, data: null, storageAvailable: true, error: 'Conversation not found.' };
      }
      const updated: Conversation = {
        ...existing.data,
        title: trimmed,
        updatedAt: Date.now(),
      };
      const saved = await saveConversation(updated);
      return {
        ok: saved.ok,
        data: saved.data,
        storageAvailable: saved.storageAvailable,
        error: saved.error,
      };
    } catch (err) {
      return handleFailure<Conversation | null>(null, err);
    }
  };

  const deleteConversation = async (id: string): Promise<StorageOperationResult<boolean>> => {
    try {
      await withStore('readwrite', (store) => requestToPromise(store.delete(id)));
      return { ok: true, data: true, storageAvailable: true };
    } catch (err) {
      return handleFailure<boolean>(false, err);
    }
  };

  const clearAllConversations = async (): Promise<StorageOperationResult<boolean>> => {
    try {
      await withStore('readwrite', (store) => requestToPromise(store.clear()));
      return { ok: true, data: true, storageAvailable: true };
    } catch (err) {
      return handleFailure<boolean>(false, err);
    }
  };

  return {
    isAvailable: () => Boolean(resolveFactory()),
    listConversations,
    getConversation,
    createConversation,
    saveConversation,
    appendMessage,
    renameConversation,
    deleteConversation,
    clearAllConversations,
  };
}

export const defaultChatStorage = createChatStorage();
