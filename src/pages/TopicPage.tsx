import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  XCircle,
} from 'lucide-react';
import { findTopic, TOPICS } from '../data/topics';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { recordTopicCompleted } from '../passport/passportStore';
import { Badge } from '../components/Badge';
import { BookmarkButton } from '../components/BookmarkButton';
import { MathFormula } from '../components/MathFormula';
import { TopicDiagram } from '../components/TopicDiagram';
import { cn } from '../utils/cn';

export function TopicPage() {
  const { subject = '', slug = '' } = useParams();
  const topic = findTopic(subject, slug);
  const { recordView } = useRecentlyViewed();
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  useEffect(() => {
    setQuizAnswers({});
    setQuizChecked(false);
    if (topic) {
      recordView({
        id: topic.id,
        title: topic.title,
        subject: topic.subject,
        route: `/topic/${topic.subject}/${topic.slug}`,
        categoryName: topic.categoryName,
      });
    }
  }, [topic, recordView]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-[#242A30] dark:text-[#EAE6DC]">Topic Not Found</h1>
        <p className="mt-2 text-sm text-[#464D53] dark:text-[#ABA599]">
          The requested topic could not be located in the curriculum index.
        </p>
        <Link
          to="/search"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#303C36] px-4 py-2 text-sm font-semibold text-white"
        >
          Browse All Topics
        </Link>
      </div>
    );
  }

  const related = TOPICS.filter((t) => topic.relatedSlugs.includes(t.slug));
  const route = `/topic/${topic.subject}/${topic.slug}`;
  const miniQuestions = topic.checkQuiz ?? [];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/${topic.subject}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="capitalize">Back to {topic.subject} Dashboard</span>
        </Link>

        <BookmarkButton
          id={topic.id}
          title={topic.title}
          subject={topic.subject}
          route={route}
          category={topic.categoryName}
          showLabel
        />
      </div>

      <header className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30] sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={topic.subject === 'biology' ? 'emerald' : topic.subject === 'chemistry' ? 'cyan' : 'violet'}
            className="capitalize"
          >
            {topic.subject}
          </Badge>
          <Badge variant="neutral">{topic.categoryName}</Badge>
          <Badge variant="blue">{topic.difficulty}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[#525960] dark:text-[#ABA599]">
            <Clock className="h-3.5 w-3.5" />
            {topic.readingMinutes} min read
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
          {topic.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{topic.summary}</p>
      </header>

      <div className="mt-8 space-y-8">
        {/* Prerequisites (when specified) */}
        {topic.prerequisites && topic.prerequisites.length > 0 && (
          <section className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-5 dark:border-[#3D464E] dark:bg-[#1E2328]">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#385362] dark:text-[#9BB4C2]">
              Prerequisites
            </h2>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {topic.prerequisites.map((pre) => (
                <li
                  key={pre}
                  className="rounded-full border border-[#C8C3B8] bg-[#EFECE3] px-3 py-1 text-xs font-medium text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
                >
                  {pre}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Learning Objectives */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
          <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Learning Objectives</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#464D53] dark:text-[#C5BFB3]">
            {topic.learningObjectives.map((obj) => (
              <li key={obj} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#718C9B]" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Detailed Explanation */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
            <BookOpen className="h-5 w-5 text-[#718C9B]" />
            <span>Core Explanation</span>
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#3A4046] dark:text-[#C5BFB3] sm:text-base">
            {topic.explanation.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </section>

        {/* Scientific Diagram */}
        {topic.diagramId && (
          <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
            <h2 className="mb-4 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Scientific Diagram</h2>
            <TopicDiagram diagramId={topic.diagramId} caption={topic.diagramCaption} />
          </section>
        )}

        {/* Equations */}
        {topic.equations.length > 0 && (
          <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
            <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Key Equations & SI Units</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {topic.equations.map((eq) => (
                <div
                  key={eq.label}
                  className="rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
                    {eq.label}
                  </p>
                  {eq.formulaTex ? (
                    <div className="mt-2 overflow-x-auto text-sm font-bold text-[#385362] dark:text-[#9BB4C2]">
                      <MathFormula tex={eq.formulaTex} />
                    </div>
                  ) : (
                    <p className="mt-2 font-mono text-sm font-bold text-[#385362] dark:text-[#9BB4C2]">{eq.formula}</p>
                  )}
                  <p className="mt-1 text-xs text-[#525960] dark:text-[#ABA599]">Units: {eq.units}</p>
                  {eq.note && <p className="mt-2 text-xs text-[#464D53] dark:text-[#C5BFB3]">{eq.note}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Key Definitions */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
          <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Important Definitions</h2>
          <dl className="mt-4 space-y-3">
            {topic.keyDefinitions.map((def) => (
              <div key={def.term} className="rounded-xl border border-[#D9D2C5] p-3.5 dark:border-[#3D464E]">
                <dt className="text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{def.term}</dt>
                <dd className="mt-1 text-sm text-[#464D53] dark:text-[#C5BFB3]">{def.definition}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Worked Examples */}
        {topic.workedExamples && topic.workedExamples.length > 0 && (
          <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
            <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Worked Examples</h2>
            <div className="mt-4 space-y-4">
              {topic.workedExamples.map((ex) => (
                <div
                  key={ex.title}
                  className="rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#385362] dark:text-[#9BB4C2]">
                    {ex.title}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#242A30] dark:text-[#EAE6DC]">{ex.problem}</p>
                  <ol className="mt-2.5 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                    {ex.steps.map((st, sIdx) => (
                      <li key={sIdx}>{st}</li>
                    ))}
                  </ol>
                  <p className="mt-3 rounded-lg border border-[#78977D]/45 bg-[#DFE7DF] px-3 py-1.5 text-xs font-bold text-[#2A3B2D] dark:bg-[#29362E] dark:text-[#C4D9C7]">
                    Answer: {ex.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Real-World Applications & Common Misconceptions */}
        {((topic.realWorldApplications && topic.realWorldApplications.length > 0) ||
          (topic.commonMisconceptions && topic.commonMisconceptions.length > 0)) && (
          <div className="grid gap-6 md:grid-cols-2">
            {topic.realWorldApplications && topic.realWorldApplications.length > 0 && (
              <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
                <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Real-World Applications</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#464D53] dark:text-[#C5BFB3]">
                  {topic.realWorldApplications.map((app) => (
                    <li key={app}>{app}</li>
                  ))}
                </ul>
              </section>
            )}

            {topic.commonMisconceptions && topic.commonMisconceptions.length > 0 && (
              <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
                <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Common Misconceptions</h2>
                <div className="mt-3 space-y-3">
                  {topic.commonMisconceptions.map((mc) => (
                    <div
                      key={mc.myth}
                      className="rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 text-xs dark:border-[#3D464E] dark:bg-[#1E2328]"
                    >
                      <p className="font-semibold text-[#6E3E26] dark:text-[#D49F96]">Misconception: {mc.myth}</p>
                      <p className="mt-1 text-[#3A4046] dark:text-[#C5BFB3]">
                        <strong>Scientific Reality:</strong> {mc.reality}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Key Takeaways & Model Scope */}
        <section className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30]">
          <h2 className="text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Key Takeaways</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#464D53] dark:text-[#C5BFB3]">
            {topic.keyTakeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {topic.modelNote && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Scientific Scope & Limitations:</strong> {topic.modelNote}
              </p>
            </div>
          )}
        </section>

        {/* Short Knowledge-Check Quiz */}
        {miniQuestions.length > 0 && (
          <section className="rounded-2xl border border-[#718C9B]/45 bg-[#DFE6EA] dark:bg-[#2A373E] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
                <ClipboardCheck className="h-5 w-5 text-[#718C9B]" />
                <span>Knowledge-Check Practice</span>
              </h2>
            </div>

            <div className="mt-4 space-y-4">
              {miniQuestions.map((q, qIdx) => {
                const chosen = quizAnswers[qIdx];
                return (
                  <div
                    key={q.question}
                    className="rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]"
                  >
                    <p className="text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = chosen === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizChecked}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                            className={cn(
                              'flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors',
                              !quizChecked && isChosen && 'border-[#718C9B] bg-[#DFE6EA] dark:bg-[#2A373E] text-cyan-800 dark:text-[#BFD2DC]',
                              !quizChecked && !isChosen && 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#D9D2C5]',
                              quizChecked && isRight && 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
                              quizChecked && isChosen && !isRight && 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200',
                            )}
                          >
                            <span>{opt}</span>
                            {quizChecked && isRight && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                            {quizChecked && isChosen && !isRight && <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizChecked && (
                      <p className="mt-2.5 text-xs text-[#464D53] dark:text-[#C5BFB3]">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex gap-3">
              {!quizChecked ? (
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length === 0}
                  onClick={() => {
                    setQuizChecked(true);
                    recordTopicCompleted(topic.slug);
                  }}
                  className="rounded-xl bg-[#303C36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B4A42] disabled:opacity-50"
                >
                  Check Understanding
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizChecked(false);
                  }}
                  className="rounded-xl border border-[#B6B0A4] bg-[#EFECE3] px-4 py-2 text-xs font-semibold text-[#242A30] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                >
                  Retry Check
                </button>
              )}
            </div>
          </section>
        )}

        {/* Related Interactive Tools, 3D Models & Labs */}
        {topic.relatedResources && topic.relatedResources.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
              Interactive Labs, 3D Models &amp; Calculators
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topic.relatedResources.map((res) => (
                <Link
                  key={res.route + res.title}
                  to={res.route}
                  className="flex items-center justify-between rounded-xl border border-[#78977D]/45 bg-[#E1E6DF] p-4 transition-colors hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#262E2A]"
                >
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#3A5A3E] dark:text-[#9BB59F]">
                      {res.kind}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{res.title}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#78977D]" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related Topics */}
        {related.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">Related Topics</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/topic/${rel.subject}/${rel.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#242A30]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{rel.title}</p>
                    <p className="text-xs capitalize text-[#525960] dark:text-[#ABA599]">
                      {rel.subject} · {rel.categoryName}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#718C9B]" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
