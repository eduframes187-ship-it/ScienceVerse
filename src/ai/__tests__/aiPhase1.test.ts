import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createChatStorage,
  sanitizeMessageText,
  sortMessagesChronologically,
} from '../chatStorage.ts';
import { parseFormattedBlocks, parseInlineTokens } from '../scientificFormatter.ts';
import type { Conversation } from '../types.ts';

/**
 * Lightweight in-memory IDBFactory shim modeling the real IndexedDB lifecycle:
 * - Requests fire onsuccess/onerror asynchronously
 * - Microtasks from request callbacks drain before transaction auto-commit (setTimeout 0)
 * - Supports simulated open blocks, request errors, transaction errors, and aborts.
 */
function createMockIdbFactory(
  backingMap = new Map<string, Conversation>(),
  mode: 'ok' | 'fail-open' | 'fail-req' | 'fail-tx' | 'fail-abort' = 'ok',
): IDBFactory {
  return {
    open: () => {
      const openReq: Partial<IDBOpenDBRequest> = {};
      queueMicrotask(() => {
        if (mode === 'fail-open') {
          Object.assign(openReq, { error: new Error('Mock IDB open blocked') });
          openReq.onerror?.(new Event('error'));
          return;
        }

        const createTxBoundStore = (onRequestStart: () => void, onRequestEnd: () => void) => {
          const makeReq = <T>(exec: () => T): IDBRequest<T> => {
            onRequestStart();
            const req: Partial<IDBRequest<T>> = {};
            queueMicrotask(() => {
              try {
                if (mode === 'fail-req') {
                  Object.assign(req, { error: new Error('Mock request write/read failure') });
                  req.onerror?.(new Event('error'));
                  return;
                }
                const res = exec();
                Object.assign(req, { result: res });
                req.onsuccess?.(new Event('success'));
              } finally {
                onRequestEnd();
              }
            });
            return req as IDBRequest<T>;
          };

          return {
            getAll: () => makeReq(() => Array.from(backingMap.values()).map((c) => structuredClone(c))),
            get: (id: string) =>
              makeReq(() => (backingMap.has(id) ? structuredClone(backingMap.get(id)) : undefined)),
            put: (val: Conversation) =>
              makeReq(() => {
                backingMap.set(val.id, structuredClone(val));
                return val.id;
              }),
            delete: (id: string) =>
              makeReq(() => {
                backingMap.delete(id);
                return undefined;
              }),
            clear: () =>
              makeReq(() => {
                backingMap.clear();
                return undefined;
              }),
            createIndex: () => ({} as IDBIndex),
          };
        };

        const db = {
          objectStoreNames: { contains: () => true } as unknown as DOMStringList,
          createObjectStore: () =>
            createTxBoundStore(
              () => undefined,
              () => undefined,
            ) as unknown as IDBObjectStore,
          transaction: () => {
            let pendingRequests = 0;
            let txSettled = false;
            let commitScheduled = false;

            const settleTransaction = () => {
              if (txSettled || pendingRequests > 0) return;
              txSettled = true;
              if (mode === 'fail-tx' || mode === 'fail-req') {
                Object.assign(tx, { error: new Error('Mock transaction failure') });
                tx.onerror?.(new Event('error'));
              } else if (mode === 'fail-abort') {
                Object.assign(tx, { error: new Error('Mock transaction aborted') });
                tx.onabort?.(new Event('abort'));
              } else {
                tx.oncomplete?.(new Event('complete'));
              }
            };

            const scheduleCommit = () => {
              if (commitScheduled || txSettled) return;
              commitScheduled = true;
              // Fire transaction completion/error strictly on a macrotask after all request microtasks drain
              setTimeout(() => {
                commitScheduled = false;
                settleTransaction();
              }, 0);
            };

            const boundStore = createTxBoundStore(
              () => {
                pendingRequests++;
              },
              () => {
                pendingRequests = Math.max(0, pendingRequests - 1);
                if (pendingRequests === 0) scheduleCommit();
              },
            );

            const tx: Partial<IDBTransaction> = {
              objectStore: () => boundStore as unknown as IDBObjectStore,
            };

            // Also auto-commit empty transactions on the next macrotask just like native IndexedDB
            scheduleCommit();
            return tx as IDBTransaction;
          },
          close: () => undefined,
        };

        Object.assign(openReq, { result: db });
        openReq.onupgradeneeded?.(new Event('upgradeneeded') as IDBVersionChangeEvent);
        openReq.onsuccess?.(new Event('success'));
      });
      return openReq as IDBOpenDBRequest;
    },
    cmp: () => 0,
    databases: async () => [],
    deleteDatabase: () => ({} as IDBOpenDBRequest),
  } as IDBFactory;
}

test('IndexedDB chatStorage supports create, persist, reopen, rename, delete, and clear operations', { timeout: 5000 }, async () => {
  const backing = new Map<string, Conversation>();
  const storage = createChatStorage(createMockIdbFactory(backing));

  assert.equal(storage.isAvailable(), true);

  // 1. Creation & auto-titling on first user message
  const created = await storage.createConversation();
  assert.equal(created.ok, true);
  assert.equal(created.data.title, 'New Science Chat');

  const convId = created.data.id;
  const appended1 = await storage.appendMessage(convId, 'user', 'Explain oxidative phosphorylation in mitochondria', 1000);
  assert.equal(appended1.ok, true);
  assert.equal(appended1.data?.title, 'Explain oxidative phosphorylation in mito...');

  // 2. Reopening via fresh client instance against same persistent backing store
  const reopenedStorage = createChatStorage(createMockIdbFactory(backing));
  const reopened = await reopenedStorage.getConversation(convId);
  assert.equal(reopened.ok, true);
  assert.equal(reopened.data?.messages.length, 1);
  assert.equal(reopened.data?.messages[0].content, 'Explain oxidative phosphorylation in mitochondria');

  // 3. Renaming + rejecting empty title
  const emptyRename = await reopenedStorage.renameConversation(convId, '   ');
  assert.equal(emptyRename.ok, false);

  const renamed = await reopenedStorage.renameConversation(convId, 'Mitochondria & ATP Yield');
  assert.equal(renamed.ok, true);
  assert.equal(renamed.data?.title, 'Mitochondria & ATP Yield');

  // 4. Individual deletion leaves other chats intact
  const second = await reopenedStorage.createConversation('Optics Snell Law');
  assert.equal((await reopenedStorage.listConversations()).data.length, 2);

  const delRes = await reopenedStorage.deleteConversation(convId);
  assert.equal(delRes.ok, true);
  const afterDelete = await reopenedStorage.listConversations();
  assert.equal(afterDelete.data.length, 1);
  assert.equal(afterDelete.data[0].id, second.data.id);

  // 5. Clear all history
  const cleared = await reopenedStorage.clearAllConversations();
  assert.equal(cleared.ok, true);
  assert.equal((await reopenedStorage.listConversations()).data.length, 0);
});

test('chatStorage maintains strict chronological message ordering and strips binary data URIs', { timeout: 5000 }, async () => {
  const backing = new Map<string, Conversation>();
  const storage = createChatStorage(createMockIdbFactory(backing));

  const conv = await storage.createConversation('Kinetics');
  const id = conv.data.id;

  // Same millisecond messages preserve insertion sequence cleanly
  await storage.appendMessage(id, 'user', 'First: v = u + at', 5000);
  await storage.appendMessage(id, 'system', 'Second notice', 5000);
  await storage.appendMessage(id, 'assistant', 'Third step explanation', 5000);
  // Out-of-order timestamp gets sorted chronologically
  await storage.appendMessage(id, 'user', 'Earlier note', 4000);

  const loaded = await storage.getConversation(id);
  assert.deepEqual(
    loaded.data?.messages.map((m) => m.content),
    ['Earlier note', 'First: v = u + at', 'Second notice', 'Third step explanation'],
  );

  // Verify direct sorter utility as well
  const sorted = sortMessagesChronologically([
    { id: '2', role: 'user', content: 'b', createdAt: 20, order: 1 },
    { id: '1', role: 'user', content: 'a', createdAt: 20, order: 0 },
  ]);
  assert.deepEqual(sorted.map((x) => x.id), ['1', '2']);

  // Strip embedded data URIs cleanly so large image/audio binaries are never stored
  const cleaned = sanitizeMessageText('Check data:image/png;base64,AAAA1234 please');
  assert.equal(cleaned, 'Check [attachment omitted] please');

  // Auto-derived title strips raw LaTeX delimiters cleanly for plain-text headers
  const chemConv = await storage.createConversation();
  const chemUpdated = await storage.appendMessage(
    chemConv.data.id,
    'user',
    'Explain $C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O$',
    6000,
  );
  assert.equal(chemUpdated.data?.title, 'Explain C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O');
});

test('chatStorage handles unavailable IndexedDB, request errors, blocked opens, and transaction aborts gracefully', { timeout: 5000 }, async () => {
  const unavailable = createChatStorage(null);
  assert.equal(unavailable.isAvailable(), false);
  const listUnavail = await unavailable.listConversations();
  assert.equal(listUnavail.ok, false);
  assert.equal(listUnavail.storageAvailable, false);
  assert.deepEqual(listUnavail.data, []);

  const blocked = createChatStorage(createMockIdbFactory(new Map(), 'fail-open'));
  const resOpenErr = await blocked.createConversation('Blocked Test');
  assert.equal(resOpenErr.ok, false);
  assert.match(resOpenErr.error ?? '', /blocked/i);

  const reqFail = createChatStorage(createMockIdbFactory(new Map(), 'fail-req'));
  const resReqErr = await reqFail.createConversation('Request Fail Test');
  assert.equal(resReqErr.ok, false);
  assert.match(resReqErr.error ?? '', /failure/i);

  const txFail = createChatStorage(createMockIdbFactory(new Map(), 'fail-tx'));
  const resTxErr = await txFail.listConversations();
  assert.equal(resTxErr.ok, false);
  assert.match(resTxErr.error ?? '', /failure|abort/i);

  const txAbort = createChatStorage(createMockIdbFactory(new Map(), 'fail-abort'));
  const resAbortErr = await txAbort.listConversations();
  assert.equal(resAbortErr.ok, false);
  assert.match(resAbortErr.error ?? '', /abort/i);
});

test('scientificFormatter safely tokenizes KaTeX equations, chemical reactions, and lists without raw HTML', { timeout: 5000 }, () => {
  const inline = parseInlineTokens('Water is $H_2O$ and `<script>alert(1)</script>` with **bold**');
  assert.equal(inline.some((t) => t.type === 'math' && t.tex === 'H_2O'), true);
  assert.equal(inline.some((t) => t.type === 'bold' && t.value === 'bold'), true);

  const blocks = parseFormattedBlocks(
    'Reaction:\n\n$$2H_2 + O_2 \\rightarrow 2H_2O$$\n\n1. Step one $E = mc^2$\n2. Step two ΔG < 0',
  );
  assert.equal(blocks.some((b) => b.type === 'display-math' && b.tex.includes('\\rightarrow')), true);
  assert.equal(blocks.some((b) => b.type === 'ordered-list' && b.items.length === 2), true);
});
