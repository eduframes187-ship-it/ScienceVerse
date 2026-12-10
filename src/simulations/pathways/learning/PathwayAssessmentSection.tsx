import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  SkipForward,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { PathwayDefinition } from '../pathwaySchema';
import {
  buildAtlasAssessmentSuite,
  type AtlasAssessmentQuestion,
  type AtlasQuestionKind,
} from './pathwayAtlasEngine';
import { Badge } from '../../../components/Badge';
import { cn } from '../../../utils/cn';

interface PathwayAssessmentSectionProps {
  pathway: PathwayDefinition;
  previousBest?: { score: number; total: number };
  onCompleteAssessment: (score: number, total: number) => void;
  onJumpToAtlasStage: (reactionIndex: number) => void;
}

const KIND_LABELS: Record<AtlasQuestionKind, string> = {
  mcq: 'Concept Check (MCQ)',
  sequence: 'Sequence Ordering',
  identification: 'Molecule / Enzyme ID',
  equation: 'Equation & Reasoning',
};

export function PathwayAssessmentSection({
  pathway,
  previousBest,
  onCompleteAssessment,
  onJumpToAtlasStage,
}: PathwayAssessmentSectionProps) {
  const questions = buildAtlasAssessmentSuite(pathway);
  const [skipped, setSkipped] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [sequenceDrafts, setSequenceDrafts] = useState<Record<string, string[]>>({});
  const [sequenceChecked, setSequenceChecked] = useState<Record<string, boolean>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [savedReport, setSavedReport] = useState(false);

  useEffect(() => {
    setSkipped(false);
    setSelectedOptions({});
    setSequenceChecked({});
    setHintsOpen({});
    setSavedReport(false);
    const initialDrafts: Record<string, string[]> = {};
    for (const q of buildAtlasAssessmentSuite(pathway)) {
      if (q.kind === 'sequence' && q.initialItems) {
        initialDrafts[q.id] = [...q.initialItems];
      }
    }
    setSequenceDrafts(initialDrafts);
  }, [pathway]);

  const isQuestionAnswered = (q: AtlasAssessmentQuestion): boolean => {
    if (q.kind === 'sequence') return Boolean(sequenceChecked[q.id]);
    return typeof selectedOptions[q.id] === 'number';
  };

  const isQuestionCorrect = (q: AtlasAssessmentQuestion): boolean => {
    if (q.kind === 'sequence') {
      const cur = sequenceDrafts[q.id] ?? q.initialItems ?? [];
      const expected = q.orderedItems ?? [];
      return (
        Boolean(sequenceChecked[q.id]) &&
        cur.length === expected.length &&
        cur.every((item, idx) => item === expected[idx])
      );
    }
    return selectedOptions[q.id] === q.correctIndex;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;
  const correctCount = questions.filter(isQuestionCorrect).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  useEffect(() => {
    if (allAnswered && !savedReport) {
      setSavedReport(true);
      onCompleteAssessment(correctCount, questions.length);
    }
  }, [allAnswered, savedReport, correctCount, questions.length, onCompleteAssessment]);

  const moveSequenceItem = (qid: string, fromIdx: number, delta: -1 | 1) => {
    if (sequenceChecked[qid]) return;
    setSequenceDrafts((prev) => {
      const list = [...(prev[qid] ?? [])];
      const toIdx = fromIdx + delta;
      if (toIdx < 0 || toIdx >= list.length) return prev;
      const tmp = list[fromIdx];
      list[fromIdx] = list[toIdx];
      list[toIdx] = tmp;
      return { ...prev, [qid]: list };
    });
  };

  const resetAssessment = () => {
    const initialDrafts: Record<string, string[]> = {};
    for (const q of questions) {
      if (q.kind === 'sequence' && q.initialItems) {
        initialDrafts[q.id] = [...q.initialItems];
      }
    }
    setSelectedOptions({});
    setSequenceDrafts(initialDrafts);
    setSequenceChecked({});
    setHintsOpen({});
    setSavedReport(false);
  };

  return (
    <section
      id="atlas-assessment-section"
      aria-labelledby="atlas-assessment-heading"
      className="rounded-3xl border border-[#78977D]/45 bg-[#EFECE3] p-6 text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8C3B8] pb-4 dark:border-[#3D464E]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="forest">Section 3 · Optional Assessment</Badge>
            <span className="text-xs font-semibold text-[#525960] dark:text-[#ABA599]">
              {answeredCount} / {questions.length} completed
            </span>
            {previousBest && (
              <span className="rounded-full bg-[#303C36] px-2.5 py-0.5 text-[11px] font-bold text-[#9BB59F]">
                Saved Score: {previousBest.score}/{previousBest.total}
              </span>
            )}
          </div>
          <h2 id="atlas-assessment-heading" className="sv-font-display mt-2 text-xl font-extrabold">
            Pathway Understanding Check — {pathway.name}
          </h2>
          <p className="mt-1 text-xs text-[#464D53] dark:text-[#C5BFB3]">
            Verify stage sequence, enzyme catalysts, and stoichiometry after studying the Atlas. You can skip anytime
            and jump directly back to any reaction stage to revise.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetAssessment}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 py-1.5 text-xs font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#EAE6DC]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Check
          </button>
          <button
            type="button"
            onClick={() => setSkipped((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] px-3 py-1.5 text-xs font-semibold text-[#242A30] hover:border-[#B58261] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#EAE6DC]"
          >
            <SkipForward className="h-3.5 w-3.5" />
            {skipped ? 'Show Assessment' : 'Skip Assessment'}
          </button>
        </div>
      </div>

      {skipped ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 text-xs dark:border-[#3D464E] dark:bg-[#1B2126]">
          <p className="text-[#464D53] dark:text-[#C5BFB3]">
            Assessment collapsed — feel free to keep exploring any 3D pathway or learning tab above.
          </p>
          <button
            type="button"
            onClick={() => setSkipped(false)}
            className="rounded-xl bg-[#303C36] px-3 py-1.5 font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
          >
            Resume Assessment
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {questions.map((q, qIdx) => {
            const answered = isQuestionAnswered(q);
            const correct = isQuestionCorrect(q);
            const showHint = Boolean(hintsOpen[q.id]);

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1B2126]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#78977D]/45 bg-[#303C36] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C7DACB]">
                    <HelpCircle className="h-3 w-3" /> {KIND_LABELS[q.kind]}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C8C3B8] bg-[#EFECE3] px-2.5 py-1 text-[11px] font-semibold text-[#464D53] hover:border-[#B58261] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#C5BFB3]"
                    >
                      <Lightbulb className="h-3 w-3 text-[#B58261]" />
                      {showHint ? 'Hide Hint' : 'Hint'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToAtlasStage(q.revisionReactionIndex)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#78977D]/45 bg-[#EFECE3] px-2.5 py-1 text-[11px] font-semibold text-[#303C36] hover:bg-[#DFE8E0] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#9BB59F]"
                    >
                      <Compass className="h-3 w-3" /> Revise in Atlas
                    </button>
                  </div>
                </div>

                <p className="mt-2.5 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  Q{qIdx + 1}. {q.prompt}
                </p>

                {showHint && (
                  <p className="mt-2 rounded-xl border border-[#B58261]/40 bg-[#EFECE3] p-2.5 text-xs text-[#6A452C] dark:bg-[#2B2520] dark:text-[#E2C6B3]">
                    <span className="font-bold">Hint:</span> {q.hint}
                  </p>
                )}

                {q.kind === 'sequence' ? (
                  <div className="mt-3 space-y-2">
                    {(sequenceDrafts[q.id] ?? q.initialItems ?? []).map((item, idx, arr) => {
                      const expectedItem = q.orderedItems?.[idx];
                      const slotRight = answered && item === expectedItem;
                      const slotWrong = answered && item !== expectedItem;
                      return (
                        <div
                          key={`${item}-${idx}`}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-medium',
                            !answered && 'border-[#C8C3B8] bg-[#EFECE3] dark:border-[#3D464E] dark:bg-[#242A30]',
                            slotRight && 'border-[#78977D] bg-[#78977D]/20 font-bold',
                            slotWrong && 'border-[#B97C72] bg-[#B97C72]/20 font-bold',
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#303C36] text-[10px] font-bold text-[#EAE6DC]">
                              {idx + 1}
                            </span>
                            <span>{item}</span>
                          </div>
                          {!answered && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Move ${item} up`}
                                disabled={idx === 0}
                                onClick={() => moveSequenceItem(q.id, idx, -1)}
                                className="rounded-lg border border-[#C8C3B8] p-1 text-[#242A30] disabled:opacity-35 dark:border-[#48535B] dark:text-[#EAE6DC]"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Move ${item} down`}
                                disabled={idx === arr.length - 1}
                                onClick={() => moveSequenceItem(q.id, idx, 1)}
                                className="rounded-lg border border-[#C8C3B8] p-1 text-[#242A30] disabled:opacity-35 dark:border-[#48535B] dark:text-[#EAE6DC]"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {!answered && (
                      <button
                        type="button"
                        onClick={() => setSequenceChecked((prev) => ({ ...prev, [q.id]: true }))}
                        className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#303C36] px-3.5 py-2 text-xs font-bold text-[#EAE6DC] hover:bg-[#3B4A42]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#9BB59F]" /> Check Stage Order
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 grid gap-2">
                    {(q.options ?? []).map((opt, oIdx) => {
                      const picked = selectedOptions[q.id];
                      const chosen = picked === oIdx;
                      const right = oIdx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOptions((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition',
                            !answered &&
                              'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#242A30]',
                            answered && right && 'border-[#78977D] bg-[#78977D]/25 font-bold',
                            answered && chosen && !right && 'border-[#B97C72] bg-[#B97C72]/25 font-bold',
                            answered && !chosen && !right && 'border-[#C8C3B8]/50 opacity-70 dark:border-[#3D464E]/50',
                          )}
                        >
                          <span>{opt}</span>
                          {answered && right && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#496A50] dark:text-[#9BB59F]" />}
                          {answered && chosen && !right && <XCircle className="h-4 w-4 shrink-0 text-[#B97C72]" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {answered && (
                  <p
                    className={cn(
                      'mt-3 rounded-xl p-3 text-xs leading-relaxed',
                      correct
                        ? 'bg-[#78977D]/20 text-[#242A30] dark:text-[#EAE6DC]'
                        : 'bg-[#B97C72]/20 text-[#242A30] dark:text-[#EAE6DC]',
                    )}
                  >
                    <span className="font-bold">{correct ? 'Correct: ' : 'Explanation: '}</span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {allAnswered && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#78977D] bg-[#303C36] p-5 text-[#EAE6DC]">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#242A30] text-[#D1A284]">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9BB59F]">
                    Assessment Complete · Saved Locally
                  </p>
                  <p className="sv-font-display text-lg font-extrabold">
                    Score: {correctCount} / {questions.length} ({Math.round((correctCount / questions.length) * 100)}%)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetAssessment}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE6DC]/25 bg-[#242A30] px-4 py-2 text-xs font-bold text-[#EAE6DC] hover:border-[#9BB59F]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Retry Questions
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
