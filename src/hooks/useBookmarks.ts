import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { SubjectId } from '../types/science';

export interface BookmarkEntry {
  id: string;
  title: string;
  subject: SubjectId | 'interdisciplinary';
  route: string;
  category?: string;
  savedAt: string;
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useLocalStorage<BookmarkEntry[]>('scienceverse-bookmarks', []);

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some((item) => item.id === id),
    [bookmarks],
  );

  const toggleBookmark = useCallback(
    (entry: Omit<BookmarkEntry, 'savedAt'>) => {
      setBookmarks((prev) => {
        const exists = prev.some((item) => item.id === entry.id);
        if (exists) {
          return prev.filter((item) => item.id !== entry.id);
        }
        return [{ ...entry, savedAt: new Date().toISOString() }, ...prev];
      });
    },
    [setBookmarks],
  );

  const removeBookmark = useCallback(
    (id: string) => {
      setBookmarks((prev) => prev.filter((item) => item.id !== id));
    },
    [setBookmarks],
  );

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
  }, [setBookmarks]);

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearBookmarks,
  };
}
