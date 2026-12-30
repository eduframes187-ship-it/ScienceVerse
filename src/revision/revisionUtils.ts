import type { DifficultyLevel, SubjectId } from '../types/science';

export type FlashcardKind = 'Definition' | 'Concept' | 'Formula' | 'Application';

export interface FlashcardItem {
  id: string;
  subject: SubjectId;
  topic: string;
  front: string;
  back: string;
  hint?: string;
  difficulty?: DifficultyLevel;
  cardType?: FlashcardKind;
}

export interface SpacedRepetitionState {
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  nextReviewIso: string; // YYYY-MM-DD
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
}

export interface MistakeRecord {
  id: string;
  questionId: string;
  subject: string;
  topic: string;
  prompt: string;
  explanation: string;
  missedCount: number;
  lastMissedAt: string;
}

export interface SavedQuestionRecord {
  id: string;
  subject: string;
  topic: string;
  prompt: string;
  explanation: string;
  savedAt: string;
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

/**
 * Deterministic SM-2 inspired spaced-repetition interval calculator (pure TS, unit-testable).
 */
export function computeNextReviewState(
  prev: SpacedRepetitionState | undefined,
  rating: ReviewRating,
  todayIso: string,
): SpacedRepetitionState {
  const baseEase = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 1;

  let intervalDays = 1;
  let repetitions = prevReps;
  let easeFactor = baseEase;

  if (rating === 'again') {
    intervalDays = 1;
    repetitions = 0;
    easeFactor = Math.max(1.3, baseEase - 0.2);
  } else if (rating === 'hard') {
    intervalDays = Math.max(2, Math.round(prevInterval * 1.2));
    repetitions = prevReps + 1;
    easeFactor = Math.max(1.3, baseEase - 0.1);
  } else if (rating === 'good') {
    intervalDays = prevReps === 0 ? 1 : prevReps === 1 ? 4 : Math.round(prevInterval * baseEase);
    repetitions = prevReps + 1;
  } else {
    intervalDays = prevReps === 0 ? 4 : Math.round(prevInterval * baseEase * 1.3);
    repetitions = prevReps + 1;
    easeFactor = Math.min(2.8, baseEase + 0.1);
  }

  const baseDate = new Date(`${todayIso}T00:00:00Z`);
  baseDate.setUTCDate(baseDate.getUTCDate() + intervalDays);
  const nextReviewIso = baseDate.toISOString().slice(0, 10);

  return {
    intervalDays,
    repetitions,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewIso,
    lastRating: rating,
  };
}
