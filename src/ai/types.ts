export type ChatRole = 'user' | 'assistant' | 'system';

export type ScienceSubjectScope = 'biology' | 'chemistry' | 'physics';

export interface ChatMessage {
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
