import { useMemo, useState } from 'react';
import { Bookmark, Brain, CheckCircle2, Layers, RotateCw, Trash2 } from 'lucide-react';
import { REVISION_FLASHCARDS } from './flashcardsData';
import { useRevisionStore } from './useRevisionStore';
import type { ReviewRating } from './revisionUtils';
import type { SubjectId } from '../types/science';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

type RevisionTab = 'flashcards' | 'mistakes' | 'saved';

export function SmartRevisionPage() {
  const [tab, setTab] = useState<RevisionTab>('flashcards');
  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [dueOnly, setDueOnly] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const { srsMap, mistakes, savedQuestions, rateFlashcard, resolveMistake, toggleSaveQuestion } =
    useRevisionStore();

  const todayIso = new Date().toISOString().slice(0, 10);

  const visibleCards = useMemo(() => {
    return REVISION_FLASHCARDS.filter((c) => {
      if (subject !== 'all' && c.subject !== subject) return false;
      if (dueOnly) {
        const state = srsMap[c.id];
        if (state && state.nextReviewIso > todayIso) return false;
      }
      return true;
    });
  }, [subject, dueOnly, srsMap, todayIso]);

  const activeCard = visibleCards[cardIndex % Math.max(1, visibleCards.length)];
  const activeSrs = activeCard ? srsMap[activeCard.id] : undefined;
  const dueCount = REVISION_FLASHCARDS.filter((c) => {
    const st = srsMap[c.id];
    return !st || st.nextReviewIso <= todayIso;
  }).length;

  const handleRate = (rating: ReviewRating) => {
    if (!activeCard) return;
    rateFlashcard(activeCard.id, rating);
    setFlipped(false);
    setCardIndex((i) => (i + 1) % Math.max(1, visibleCards.length));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Badge variant="cyan">Smart Revision System</Badge>
        <h1 className="mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
          Flashcards, Mistake Tracking & Spaced Repetition
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#464D53] dark:text-[#C5BFB3]">
          Review active-recall flashcards with spaced repetition intervals, revisit tracked mistakes, and drill saved
          questions.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]">
          <p className="text-xs text-[#525960] dark:text-[#ABA599]">Flashcards Due Today</p>
          <p className="mt-1 text-2xl font-extrabold text-[#385362] dark:text-[#9BB4C2]">
            {dueCount} / {REVISION_FLASHCARDS.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]">
          <p className="text-xs text-[#525960] dark:text-[#ABA599]">Tracked Mistakes</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">{mistakes.length}</p>
        </div>
        <div className="rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]">
          <p className="text-xs text-[#525960] dark:text-[#ABA599]">Saved Questions</p>
          <p className="mt-1 text-2xl font-extrabold text-violet-600 dark:text-violet-400">
            {savedQuestions.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'flashcards', label: 'Spaced-Repetition Flashcards', icon: Brain },
            { id: 'mistakes', label: `Mistake Tracker (${mistakes.length})`, icon: Layers },
            { id: 'saved', label: `Saved Questions (${savedQuestions.length})`, icon: Bookmark },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors',
                tab === t.id
                  ? 'border-[#718C9B] bg-[#303C36] text-white'
                  : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* FLASHCARDS */}
      {tab === 'flashcards' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['all', 'biology', 'chemistry', 'physics'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSubject(s);
                    setCardIndex(0);
                    setFlipped(false);
                  }}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-semibold capitalize',
                    subject === s
                      ? 'border-[#718C9B] bg-[#303C36] text-white'
                      : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setDueOnly((v) => !v);
                setCardIndex(0);
                setFlipped(false);
              }}
              className="rounded-lg border border-[#C8C3B8] bg-[#EFECE3] px-3 py-1.5 text-xs font-semibold text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#D9D2C5]"
            >
              {dueOnly ? 'Showing: Due Today' : 'Showing: All Cards'}
            </button>
          </div>

          {!activeCard ? (
            <div className="rounded-2xl border border-dashed border-[#B6B0A4] p-8 text-center text-sm text-[#525960] dark:border-[#3D464E]">
              All filtered flashcards are up to date! Toggle &ldquo;Showing: All Cards&rdquo; to review early.
            </div>
          ) : (
            <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="cyan" className="capitalize">{activeCard.subject}</Badge>
                  <Badge variant="neutral">{activeCard.topic}</Badge>
                  {activeCard.cardType && <Badge variant="blue">{activeCard.cardType}</Badge>}
                  {activeCard.difficulty && <Badge variant="emerald">{activeCard.difficulty}</Badge>}
                </div>
                <span className="font-mono text-[#525960] dark:text-[#ABA599]">
                  {activeSrs ? `Next due: ${activeSrs.nextReviewIso} (${activeSrs.intervalDays}d)` : 'New card'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="mt-5 flex min-h-44 w-full flex-col items-center justify-center rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-6 text-center transition-colors hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#1E2328]"
              >
                <span className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#385362] dark:text-[#9BB4C2]">
                  {flipped ? 'Answer / Explanation' : 'Prompt (Click to Flip)'}
                </span>
                <p className="max-w-xl text-base font-bold text-[#242A30] dark:text-[#EAE6DC] sm:text-lg">
                  {flipped ? activeCard.back : activeCard.front}
                </p>
                {!flipped && activeCard.hint && (
                  <p className="mt-3 text-xs text-[#525960] dark:text-[#ABA599]">Hint: {activeCard.hint}</p>
                )}
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#525960]">
                  <RotateCw className="h-3.5 w-3.5" />
                  Flip card
                </span>
              </button>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#525960] dark:text-[#ABA599]">
                  Rate recall to schedule spaced repetition:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'again', label: 'Again (1d)', cls: 'bg-rose-600 hover:bg-rose-500 text-white' },
                      { id: 'hard', label: 'Hard', cls: 'bg-amber-600 hover:bg-amber-500 text-white' },
                      { id: 'good', label: 'Good', cls: 'bg-[#303C36] hover:bg-[#3B4A42] text-white' },
                      { id: 'easy', label: 'Easy', cls: 'bg-emerald-600 hover:bg-emerald-500 text-white' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => handleRate(btn.id)}
                      className={cn('rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors', btn.cls)}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* MISTAKE TRACKER */}
      {tab === 'mistakes' && (
        <section className="space-y-3">
          {mistakes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#B6B0A4] p-8 text-center text-sm text-[#525960] dark:border-[#3D464E]">
              No missed questions recorded yet. Questions missed in the Exam Arena appear here automatically for
              targeted revision.
            </div>
          ) : (
            mistakes.map((m) => (
              <article
                key={m.id}
                className="rounded-2xl border border-amber-500/25 bg-[#EFECE3] p-5 dark:bg-[#242A30]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="amber">Missed {m.missedCount}×</Badge>
                    <Badge variant="neutral">{m.subject}</Badge>
                    <span className="text-xs text-[#525960]">{m.topic}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => resolveMistake(m.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Mastered</span>
                  </button>
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{m.prompt}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                  <strong>Explanation:</strong> {m.explanation}
                </p>
              </article>
            ))
          )}
        </section>
      )}

      {/* SAVED QUESTIONS */}
      {tab === 'saved' && (
        <section className="space-y-3">
          {savedQuestions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#B6B0A4] p-8 text-center text-sm text-[#525960] dark:border-[#3D464E]">
              No questions saved yet. Use the &ldquo;Save to Revision&rdquo; button in the Exam Arena to bookmark tough
              questions.
            </div>
          ) : (
            savedQuestions.map((q) => (
              <article
                key={q.id}
                className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="violet">{q.subject}</Badge>
                    <span className="text-xs text-[#525960]">{q.topic}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveQuestion(q)}
                    aria-label="Remove saved question"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{q.prompt}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}
