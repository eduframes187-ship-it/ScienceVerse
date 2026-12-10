import { useCallback, useEffect, useState } from 'react';

const LOCAL_SYNC_EVENT = 'scienceverse-local-storage';

interface LocalSyncDetail {
  key: string;
  value: unknown;
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // Ignore storage quota errors in restricted browsing contexts
        }
        queueMicrotask(() => {
          window.dispatchEvent(
            new CustomEvent<LocalSyncDetail>(LOCAL_SYNC_EVENT, {
              detail: { key, value: nextValue },
            }),
          );
        });
        return nextValue;
      });
    },
    [key],
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue) as T);
        } catch {
          // Ignore malformed external storage payloads
        }
      }
    };

    const handleLocalSync = (event: Event) => {
      const custom = event as CustomEvent<LocalSyncDetail>;
      if (custom.detail?.key === key) {
        setStoredValue(custom.detail.value as T);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(LOCAL_SYNC_EVENT, handleLocalSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(LOCAL_SYNC_EVENT, handleLocalSync);
    };
  }, [key]);

  return [storedValue, setValue];
}
