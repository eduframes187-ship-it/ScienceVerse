import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import {
  GENERAL_QUIZ_BANK,
  type GeneralQuizDifficulty,
  type GeneralQuizQuestion,
} from './questionBank';
import type { SubjectId } from '../types/science';
import { TopicDiagram } from '../components/TopicDiagram';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

type QuizAnswer = number | boolean | string | number[];

function evaluateAnswer(q: GeneralQuizQuestion, answer: QuizAnswer | undefined): boolean {
  if (answer === undefined) return false;
  switch (q.format) {
    case 'mcq':
    case 'diagram':
      return answer === q.correctIndex;
    case 'true-false':
      return answer === q.correctBoolean;
    case 'fill-blank': {
      if (typeof answer !== 'string') return false;
      const norm = answer.trim().toLowerCase();
      return q.acceptedAnswers.some((a) => a.toLowerCase() === norm);
    }
    case 'numerical': {
      if (typeof answer !== 'string' || !answer.trim()) return false;
      const val = Number(answer.trim());
      return Number.isFinite(val) && Math.abs(val - q.correctValue) <= q.tolerance;
    }
    case 'match': {
      if (!Array.isArray(answer) || answer.length !== q.leftItems.length) return false;
      return q.correctRightIndices.every((expected, idx) => answer[idx] === expected);
    }
  }
}

function isAnswered(q: GeneralQuizQuestion, answer: QuizAnswer | undefined): boolean {
  if (answer === undefined) return false;
  if (typeof answer === 'string') return answer.trim().length > 0;
  if (q.format === 'match' && Array.isArray(answer)) {
    return answer.length === q.leftItems.length && answer.every((v) => v >= 0);
  }
  return true;
}

function formatSec(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuizCentrePage() {
  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [topic, setTopic] = useState<string>('All');
  const [difficulty, setDifficulty] = useState<'All' | GeneralQuizDifficulty>('All');
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [started, setStarted] = useState<boolean>(true);

  const availableTopics = useMemo(() => {
    const set = new Set(
      GENERAL_QUIZ_BANK.filter((q) => subject === 'all' || q.subject === subject).map((q) => q.topic),
    );
    return ['All', ...Array.from(set)];
  }, [subject]);

  const filteredQuestions = useMemo(() => {
    return GENERAL_QUIZ_BANK.filter((q) => {
      if (subject !== 'all' && q.subject !== subject) return false;
      if (topic !== 'All' && q.topic !== topic) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [subject, topic, difficulty]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setElapsedSeconds(0);
  }, [filteredQuestions]);

  useEffect(() => {
    if (!started || submitted || !timerEnabled || filteredQuestions.length === 0) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, submitted, timerEnabled, filteredQuestions.length]);

  const score = filteredQuestions.reduce(
    (acc, q) => (evaluateAnswer(q, answers[q.id]) ? acc + 1 : acc),
    0,
  );

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setStarted(true);
  };

  const currentQ = filteredQuestions[currentIdx];
  const answeredCount = filteredQuestions.filter((q) => isAnswered(q, answers[q.id])).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="violet">Version 3.0 · Multi-Format Quiz Centre</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
            Interactive Science Quiz Centre
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#464D53] dark:text-[#C5BFB3]">
            Practice Multiple Choice, True/False, Fill in the Blanks, Numerical, Matching, and Diagram questions across
            Biology, Chemistry, and Physics.
          </p>
        </div>

        {timerEnabled && started && (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-3.5 py-2 font-mono text-xs font-bold text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#9BB4C2]">
            <Clock className="h-4 w-4" />
            <span>Elapsed {formatSec(elapsedSeconds)}</span>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <section className="grid gap-3 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30] sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#464D53] dark:text-[#C5BFB3]">Subject</label>
          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value as 'all' | SubjectId);
              setTopic('All');
            }}
            aria-label="Filter quiz by subject"
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 text-xs font-semibold text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
          >
            <option value="all">All Subjects ({GENERAL_QUIZ_BANK.length})</option>
            <option value="biology">Biology</option>
            <option value="chemistry">Chemistry</option>
            <option value="physics">Physics</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#464D53] dark:text-[#C5BFB3]">Topic</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Filter quiz by topic"
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 text-xs font-semibold text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
          >
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#464D53] dark:text-[#C5BFB3]">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'All' | GeneralQuizDifficulty)}
            aria-label="Filter quiz by difficulty"
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 text-xs font-semibold text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
          >
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setTimerEnabled((v) => !v)}
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 text-xs font-semibold text-[#3A4046] hover:bg-slate-100 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#D9D2C5]"
          >
            Timer: {timerEnabled ? 'On' : 'Off'}
          </button>
        </div>
      </section>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#B6B0A4] p-8 text-center text-sm text-[#525960] dark:border-[#3D464E]">
          No questions match the selected subject, topic, and difficulty combination.
        </div>
      ) : submitted ? (
        <section className="space-y-5 rounded-2xl border border-[#718C9B]/45 bg-[#EFECE3] p-6 dark:bg-[#242A30]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9D2C5] pb-4 dark:border-[#3D464E]">
            <div>
              <Badge variant={score / filteredQuestions.length >= 0.7 ? 'emerald' : 'cyan'}>
                Quiz Results
              </Badge>
              <h2 className="mt-2 text-2xl font-extrabold text-[#242A30] dark:text-[#EAE6DC]">
                Score: {score} / {filteredQuestions.length} (
                {Math.round((score / filteredQuestions.length) * 100)}%)
              </h2>
              {timerEnabled && (
                <p className="text-xs text-[#525960] dark:text-[#ABA599]">
                  Time taken: {formatSec(elapsedSeconds)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-xl bg-[#303C36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B4A42]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry Quiz</span>
            </button>
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => {
              const ok = evaluateAnswer(q, answers[q.id]);
              return (
                <div
                  key={q.id}
                  className={cn(
                    'rounded-xl border p-4 text-xs',
                    ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#242A30] dark:text-[#EAE6DC]">
                      Q{idx + 1} · {q.subject.toUpperCase()} · {q.topic} ({q.format})
                    </span>
                    <span className={cn('inline-flex items-center gap-1 font-bold', ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')}>
                      {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {ok ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#242A30] dark:text-[#EAE6DC]">{q.prompt}</p>
                  <p className="mt-2 leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Question Card */}
          <section className="space-y-5 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9D2C5] pb-3 dark:border-[#3D464E]">
              <span className="text-xs font-bold text-[#525960] dark:text-[#ABA599]">
                Question {currentIdx + 1} of {filteredQuestions.length}
              </span>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={
                    currentQ.subject === 'biology'
                      ? 'emerald'
                      : currentQ.subject === 'chemistry'
                        ? 'cyan'
                        : 'violet'
                  }
                  className="capitalize"
                >
                  {currentQ.subject}
                </Badge>
                <Badge variant="blue">{currentQ.format}</Badge>
                <Badge variant="neutral">{currentQ.difficulty}</Badge>
              </div>
            </div>

            {currentQ.format === 'diagram' && <TopicDiagram diagramId={currentQ.diagramId} />}

            <h2 className="text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">{currentQ.prompt}</h2>

            {(currentQ.format === 'mcq' || currentQ.format === 'diagram') && (
              <div className="grid gap-2.5">
                {currentQ.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                    className={cn(
                      'rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors',
                      answers[currentQ.id] === idx
                        ? 'border-[#718C9B] bg-[#DFE6EA] dark:bg-[#2A373E] text-cyan-800 dark:text-[#BFD2DC]'
                        : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#D9D2C5]',
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {currentQ.format === 'true-false' && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { val: true, label: 'True' },
                  { val: false, label: 'False' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.val }))}
                    className={cn(
                      'rounded-xl border py-3 text-sm font-bold transition-colors',
                      answers[currentQ.id] === opt.val
                        ? 'border-[#718C9B] bg-[#DFE6EA] dark:bg-[#2A373E] text-cyan-800 dark:text-[#BFD2DC]'
                        : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#D9D2C5]',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {(currentQ.format === 'fill-blank' || currentQ.format === 'numerical') && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#525960] dark:text-[#ABA599]">
                  {currentQ.format === 'numerical'
                    ? `Enter numerical value (${currentQ.unit})`
                    : 'Type your answer'}
                </label>
                <input
                  type={currentQ.format === 'numerical' ? 'number' : 'text'}
                  step="any"
                  value={typeof answers[currentQ.id] === 'string' ? (answers[currentQ.id] as string) : ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))}
                  placeholder="Enter answer…"
                  className="h-11 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-4 font-mono text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                />
              </div>
            )}

            {currentQ.format === 'match' && (
              <div className="space-y-3">
                {currentQ.leftItems.map((leftLabel, rowIdx) => {
                  const arr = Array.isArray(answers[currentQ.id])
                    ? (answers[currentQ.id] as number[])
                    : currentQ.leftItems.map(() => -1);

                  return (
                    <div
                      key={leftLabel}
                      className="flex flex-col gap-2 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#3D464E] dark:bg-[#1E2328]"
                    >
                      <span className="text-sm font-semibold text-[#242A30] dark:text-[#EAE6DC]">
                        {rowIdx + 1}. {leftLabel}
                      </span>
                      <select
                        value={arr[rowIdx] ?? -1}
                        onChange={(e) => {
                          const next = [...arr];
                          next[rowIdx] = Number(e.target.value);
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: next }));
                        }}
                        className="h-9 rounded-lg border border-[#C8C3B8] bg-[#EFECE3] px-3 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-slate-800 dark:text-[#EAE6DC]"
                      >
                        <option value={-1}>Select match…</option>
                        {currentQ.rightItems.map((r, rIdx) => (
                          <option key={r} value={rIdx}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#D9D2C5] pt-4 dark:border-[#3D464E]">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-[#C8C3B8] px-4 py-2 text-xs font-semibold text-[#3A4046] disabled:opacity-40 dark:border-[#3D464E] dark:text-[#D9D2C5]"
              >
                ← Previous
              </button>

              <div className="flex gap-2">
                {currentIdx < filteredQuestions.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(filteredQuestions.length - 1, i + 1))}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-800"
                  >
                    Next →
                  </button>
                )}
                <button
                  type="button"
                  disabled={answeredCount === 0}
                  onClick={() => setSubmitted(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#303C36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B4A42] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit ({answeredCount}/{filteredQuestions.length})</span>
                </button>
              </div>
            </div>
          </section>

          {/* Navigation Palette */}
          <aside className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-4">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#464D53] dark:text-[#C5BFB3]">
              <ClipboardCheck className="h-4 w-4 text-[#718C9B]" />
              <span>Question Navigation</span>
            </h3>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {filteredQuestions.map((q, idx) => {
                const done = isAnswered(q, answers[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={cn(
                      'flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold',
                      idx === currentIdx && 'ring-2 ring-cyan-400',
                      done
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                        : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#464D53] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-[#525960] dark:text-[#ABA599]">
              Answered {answeredCount} of {filteredQuestions.length} questions
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
