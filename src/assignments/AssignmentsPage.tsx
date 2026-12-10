import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Clock, FileCheck, RotateCcw, Send } from 'lucide-react';
import { ASSIGNMENTS_CATALOG } from './assignmentsData';
import type { SubjectId } from '../types/science';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

interface AssignmentSubmissionState {
  answers: Record<string, string>;
  submittedAt?: string;
}

export function AssignmentsPage() {
  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [store, setStore] = useLocalStorage<Record<string, AssignmentSubmissionState>>(
    'scienceverse-assignments',
    {},
  );
  const [selectedId, setSelectedId] = useState<string>(ASSIGNMENTS_CATALOG[0].id);

  const visibleAssignments = useMemo(
    () => ASSIGNMENTS_CATALOG.filter((a) => subject === 'all' || a.subject === subject),
    [subject],
  );

  const activeAssignment =
    visibleAssignments.find((a) => a.id === selectedId) ?? visibleAssignments[0] ?? ASSIGNMENTS_CATALOG[0];

  const activeState = store[activeAssignment.id] ?? { answers: {} };
  const isSubmitted = Boolean(activeState.submittedAt);

  const submittedCount = ASSIGNMENTS_CATALOG.filter((a) => Boolean(store[a.id]?.submittedAt)).length;
  const progressPct = Math.round((submittedCount / ASSIGNMENTS_CATALOG.length) * 100);

  const updateAnswer = (qId: string, value: string) => {
    setStore((prev) => {
      const current = prev[activeAssignment.id] ?? { answers: {} };
      return {
        ...prev,
        [activeAssignment.id]: {
          ...current,
          answers: { ...current.answers, [qId]: value },
        },
      };
    });
  };

  const handleSubmitAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setStore((prev) => {
      const current = prev[activeAssignment.id] ?? { answers: {} };
      return {
        ...prev,
        [activeAssignment.id]: {
          ...current,
          submittedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleResetAssignment = () => {
    setStore((prev) => ({
      ...prev,
      [activeAssignment.id]: { answers: {}, submittedAt: undefined },
    }));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header + Progress Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30] md:flex-row md:items-center">
        <div>
          <Badge variant="blue">Version 3.0 · Assignment Centre</Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC]">
            Practice Assignments & Guided Review
          </h1>
          <p className="mt-1 text-sm text-[#464D53] dark:text-[#C5BFB3]">
            Complete structured Biology, Chemistry, and Physics problem sets locally in your browser and compare with
            model solutions upon submission.
          </p>
        </div>

        <div className="w-full shrink-0 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328] md:w-64">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#464D53] dark:text-[#C5BFB3]">Overall Progress</span>
            <span className="font-mono text-[#385362] dark:text-[#9BB4C2]">
              {submittedCount}/{ASSIGNMENTS_CATALOG.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Subject Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'biology', 'chemistry', 'physics'] as const).map((subj) => (
          <button
            key={subj}
            type="button"
            onClick={() => setSubject(subj)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition-colors',
              subject === subj
                ? 'border-[#718C9B] bg-[#303C36] text-white'
                : 'border-[#C8C3B8] bg-[#EFECE3] text-[#3A4046] hover:bg-[#E8E4DA] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
            )}
          >
            {subj === 'all' ? 'All Subjects' : subj}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Assignment Selector */}
        <aside className="space-y-2.5 lg:col-span-4">
          {visibleAssignments.map((item) => {
            const state = store[item.id];
            const done = Boolean(state?.submittedAt);
            const hasDraft = !done && Object.values(state?.answers ?? {}).some((v) => v.trim().length > 0);
            const isActive = item.id === activeAssignment.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  'w-full rounded-2xl border p-4 text-left transition-all',
                  isActive
                    ? 'border-[#718C9B] bg-[#DFE6EA] dark:bg-[#2A373E]'
                    : 'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#242A30]',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      item.subject === 'biology'
                        ? 'emerald'
                        : item.subject === 'chemistry'
                          ? 'cyan'
                          : 'violet'
                    }
                    className="capitalize"
                  >
                    {item.subject}
                  </Badge>
                  <span className="text-[11px] font-semibold">
                    {done ? (
                      <span className="text-emerald-600 dark:text-emerald-400">Submitted ✓</span>
                    ) : hasDraft ? (
                      <span className="text-amber-600 dark:text-amber-400">In Progress</span>
                    ) : (
                      <span className="text-[#525960]">Not Started</span>
                    )}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{item.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-[#525960] dark:text-[#ABA599]">
                  <Clock className="h-3 w-3" />
                  {item.estimatedMinutes} min · {item.questions.length} prompts
                </p>
              </button>
            );
          })}
        </aside>

        {/* Assignment Workspace */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-8">
          <div className="border-b border-[#D9D2C5] pb-4 dark:border-[#3D464E]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-[#718C9B]" />
                <h2 className="text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">{activeAssignment.title}</h2>
              </div>
              {isSubmitted && (
                <Badge variant="emerald">
                  <FileCheck className="h-3.5 w-3.5" />
                  Submitted
                </Badge>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
              <strong>Instructions:</strong> {activeAssignment.instructions}
            </p>
          </div>

          <form onSubmit={handleSubmitAssignment} className="mt-5 space-y-6">
            {activeAssignment.questions.map((q, idx) => (
              <div key={q.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={q.id}
                    className="text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]"
                  >
                    Question {idx + 1}: {q.prompt}
                  </label>
                  <Badge variant="neutral" className="shrink-0">
                    {q.marks} marks
                  </Badge>
                </div>

                <textarea
                  id={q.id}
                  rows={4}
                  disabled={isSubmitted}
                  value={activeState.answers[q.id] ?? ''}
                  onChange={(e) => updateAnswer(q.id, e.target.value)}
                  placeholder="Write your explanation, formula, and final units here…"
                  className="w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-3 text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none disabled:opacity-75 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                />

                {isSubmitted && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs leading-relaxed text-[#3A4046] dark:text-[#D9D2C5]">
                    <p className="mb-1 flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Model Guidance</span>
                    </p>
                    <p>{q.modelGuidance}</p>
                  </div>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D9D2C5] pt-4 dark:border-[#3D464E]">
              <span className="text-xs text-[#525960] dark:text-[#ABA599]">
                Drafts and submissions are saved locally in your browser.
              </span>

              {!isSubmitted ? (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#303C36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B4A42]"
                >
                  <Send className="h-4 w-4" />
                  <span>Submit Assignment</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetAssignment}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#B6B0A4] bg-[#EFECE3] px-4 py-2 text-xs font-semibold text-[#242A30] hover:bg-[#E8E4DA] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Revise & Resubmit</span>
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
