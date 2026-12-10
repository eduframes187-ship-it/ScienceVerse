import { useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  computeNextReviewState,
  type MistakeRecord,
  type ReviewRating,
  type SavedQuestionRecord,
  type SpacedRepetitionState,
} from './revisionUtils';

export function useRevisionStore() {
  const [srsMap, setSrsMap] = useLocalStorage<Record<string, SpacedRepetitionState>>(
    'scienceverse-revision-srs',
    {},
  );
  const [mistakes, setMistakes] = useLocalStorage<MistakeRecord[]>('scienceverse-revision-mistakes', []);
  const [savedQuestions, setSavedQuestions] = useLocalStorage<SavedQuestionRecord[]>(
    'scienceverse-revision-saved-questions',
    [],
  );

  const rateFlashcard = useCallback(
    (cardId: string, rating: ReviewRating) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      setSrsMap((prev) => ({
        ...prev,
        [cardId]: computeNextReviewState(prev[cardId], rating, todayIso),
      }));
    },
    [setSrsMap],
  );

  const recordMistakes = useCallback(
    (items: Array<{ questionId: string; subject: string; topic: string; prompt: string; explanation: string }>) => {
      if (items.length === 0) return;
      const now = new Date().toISOString();
      setMistakes((prev) => {
        const next = [...prev];
        for (const item of items) {
          const existingIdx = next.findIndex((m) => m.questionId === item.questionId);
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              missedCount: next[existingIdx].missedCount + 1,
              lastMissedAt: now,
            };
          } else {
            next.unshift({
              id: `mist-${item.questionId}`,
              ...item,
              missedCount: 1,
              lastMissedAt: now,
            });
          }
        }
        return next.slice(0, 60);
      });
    },
    [setMistakes],
  );

  const resolveMistake = useCallback(
    (id: string) => {
      setMistakes((prev) => prev.filter((m) => m.id !== id));
    },
    [setMistakes],
  );

  const toggleSaveQuestion = useCallback(
    (q: Omit<SavedQuestionRecord, 'savedAt'>) => {
      setSavedQuestions((prev) => {
        const exists = prev.some((item) => item.id === q.id);
        if (exists) return prev.filter((item) => item.id !== q.id);
        return [{ ...q, savedAt: new Date().toISOString() }, ...prev];
      });
    },
    [setSavedQuestions],
  );

  const isQuestionSaved = useCallback(
    (id: string) => savedQuestions.some((item) => item.id === id),
    [savedQuestions],
  );

  return {
    srsMap,
    mistakes,
    savedQuestions,
    rateFlashcard,
    recordMistakes,
    resolveMistake,
    toggleSaveQuestion,
    isQuestionSaved,
  };
}
