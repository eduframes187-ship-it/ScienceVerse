import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { SubjectId } from '../types/science';

export interface RecentTopicEntry {
  id: string;
  title: string;
  subject: SubjectId;
  route: string;
  categoryName: string;
  viewedAt: string;
}

const MAX_RECENT = 6;

export function useRecentlyViewed() {
  const [recentTopics, setRecentTopics] = useLocalStorage<RecentTopicEntry[]>(
    'scienceverse-recent-topics',
    [],
  );

  const recordView = useCallback(
    (entry: Omit<RecentTopicEntry, 'viewedAt'>) => {
      setRecentTopics((prev) => {
        const filtered = prev.filter((item) => item.id !== entry.id);
        return [{ ...entry, viewedAt: new Date().toISOString() }, ...filtered].slice(0, MAX_RECENT);
      });
    },
    [setRecentTopics],
  );

  return { recentTopics, recordView };
}
