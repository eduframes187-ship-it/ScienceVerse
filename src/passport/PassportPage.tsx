import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Box,
  CheckCircle2,
  Compass,
  Flame,
  FlaskConical,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  computeEarnedBadges,
  getDailyDiscoveryForDate,
  readPassport,
  recordDailyChallengeSolved,
  toggleStreaksPreference,
  type SciencePassportState,
} from './passportStore';
import { SCIENCE_3D_MODEL_SUMMARIES } from '../visualisations/models3dMetadata';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

export function PassportPage() {
  const [passport, setPassport] = useState<SciencePassportState>(() => readPassport());
  const todayIso = new Date().toISOString().slice(0, 10);
  const daily = getDailyDiscoveryForDate(todayIso);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [submittedDaily, setSubmittedDaily] = useState(
    passport.dailyChallengesSolvedDates.includes(todayIso),
  );

  const badges = computeEarnedBadges(passport);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleToggleStreak = () => {
    const next = toggleStreaksPreference(!passport.streaksEnabled);
    setPassport(next);
  };

  const handleSubmitDaily = () => {
    if (pickedOpt === null) return;
    setSubmittedDaily(true);
    if (pickedOpt === daily.correctIndex) {
      setPassport(recordDailyChallengeSolved(todayIso));
    }
  };

  return (
    <div className="sv-learning-zone-bg min-h-screen">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="emerald">Science Passport &amp; Discovery System</Badge>
            <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              Your Personal Science Passport
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              A genuine, locally stored record of the 3D exhibits you have inspected, laboratory experiments you ran,
              completed topics, scale levels, and earned discovery badges.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleStreak}
            aria-pressed={passport.streaksEnabled}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
              passport.streaksEnabled
                ? 'border-amber-400 bg-[#FEF6CB] text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            )}
          >
            <Flame className={cn('h-4 w-4', passport.streaksEnabled ? 'text-amber-600' : 'text-slate-400')} />
            <span>
              {passport.streaksEnabled
                ? `Optional Streak: ${passport.currentStreakDays} day(s)`
                : 'Enable Optional Learning Streak'}
            </span>
          </button>
        </div>

        {/* Summary Metrics (Strict Real Data Only) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: '3D Models Explored',
              value: `${passport.exploredModelIds.length} / ${SCIENCE_3D_MODEL_SUMMARIES.length}`,
              bg: 'bg-[#EFECE3] border-[#78977D]/55 dark:bg-[#262E2A] dark:border-[#78977D]/35',
              icon: Box,
              to: '/explorer-3d',
              cta: 'Open 3D Explorer',
            },
            {
              label: 'Topics Completed',
              value: String(passport.completedTopicSlugs.length),
              bg: 'bg-[#EFECE3] border-[#82799B]/55 dark:bg-[#2B2835] dark:border-[#82799B]/35',
              icon: Compass,
              to: '/biology',
              cta: 'Browse Core Topics',
            },
            {
              label: 'Experiments Logged',
              value: String(passport.experiments.length),
              bg: 'bg-[#EFECE3] border-[#B58261]/55 dark:bg-[#312923] dark:border-[#B58261]/35',
              icon: FlaskConical,
              to: '/labs',
              cta: 'Open Experiment Studio',
            },
            {
              label: 'Discovery Badges',
              value: `${unlockedCount} / ${badges.length}`,
              bg: 'bg-[#343D43] border-[#48535B] text-[#EAE6DC]',
              icon: Trophy,
              to: '/simulations/pathways',
              cta: 'Explore Pathway Atlas',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            const isDarkCard = stat.label === 'Discovery Badges';
            return (
              <Link
                key={stat.label}
                to={stat.to}
                className={`group rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-sm ${stat.bg}`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={cn('h-5 w-5', isDarkCard ? 'text-[#D1A284]' : 'text-[#303C36] dark:text-[#9BB59F]')} />
                  <ArrowRight className="h-4 w-4 text-[#718C9B] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className={cn('sv-font-display mt-3 text-2xl font-extrabold', isDarkCard ? 'text-[#EAE6DC]' : 'text-[#242A30] dark:text-[#EAE6DC]')}>
                  {stat.value}
                </p>
                <p className={cn('text-xs font-semibold', isDarkCard ? 'text-[#C8C3B8]' : 'text-[#525960] dark:text-[#ABA599]')}>
                  {stat.label}
                </p>
                <p className={cn('mt-2 text-[11px] font-bold', isDarkCard ? 'text-[#9BB59F]' : 'text-[#385362] dark:text-[#9BB4C2]')}>
                  {stat.cta} →
                </p>
              </Link>
            );
          })}
        </section>

        {/* Daily Discovery + Daily Challenge */}
        <section className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-6 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-teal-600 dark:text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-cyan-300">
                  Today’s Discovery ({todayIso})
                </span>
              </div>
              <h2 className="sv-font-display text-2xl font-bold text-slate-900 dark:text-white">{daily.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{daily.fact}</p>
              <Link
                to={daily.exploreRoute}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 dark:bg-cyan-600"
              >
                <span>Inspect Interactive Model</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60 lg:col-span-7">
              <Badge variant="violet">Daily Discovery Challenge</Badge>
              <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{daily.challengeQuestion}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {daily.options.map((opt, idx) => {
                  const chosen = pickedOpt === idx;
                  const isCorrect = idx === daily.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submittedDaily}
                      onClick={() => setPickedOpt(idx)}
                      className={cn(
                        'rounded-2xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors',
                        submittedDaily && isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : chosen
                            ? 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-cyan-950/50 dark:text-cyan-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {!submittedDaily ? (
                <button
                  type="button"
                  disabled={pickedOpt === null}
                  onClick={handleSubmitDaily}
                  className="mt-4 rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 dark:bg-emerald-600"
                >
                  Check Answer &amp; Stamp Passport
                </button>
              ) : (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{daily.explanation}</span>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Achievements & Activity Logs */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-7">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h2 className="sv-font-display text-lg font-bold text-slate-900 dark:text-white">
                Discovery Badges ({unlockedCount}/{badges.length})
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={cn(
                    'rounded-2xl border p-4 transition-colors',
                    b.unlocked
                      ? 'border-[#78977D]/60 bg-[#E1E7E0] dark:border-[#78977D]/45 dark:bg-[#2A352E]'
                      : 'border-[#C8C3B8] bg-[#E8E4DA] opacity-80 dark:border-[#3D464E] dark:bg-[#1E2328]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="sv-font-display text-sm font-bold text-slate-900 dark:text-white">
                      {b.title}
                    </span>
                    <Badge variant={b.unlocked ? 'emerald' : 'neutral'}>
                      {b.unlocked ? 'Unlocked' : 'Locked'}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{b.description}</p>
                  <p className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Goal: {b.requirement}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B1222] lg:col-span-5">
            <h2 className="sv-font-display text-lg font-bold text-slate-900 dark:text-white">
              Recent Passport Activity
            </h2>

            {passport.experiments.length === 0 &&
            passport.exploredModelIds.length === 0 &&
            passport.completedTopicSlugs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                No activity recorded yet. Visit Explore Mode, Inside the Science, or Virtual Experiment Studio to log
                real discoveries here!
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {passport.exploredModelIds.length > 0 && (
                  <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-900">
                    <p className="font-bold text-slate-800 dark:text-white">
                      Inspected 3D Exhibits ({passport.exploredModelIds.length})
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-teal-700 dark:text-cyan-400">
                      {passport.exploredModelIds.join(', ')}
                    </p>
                  </div>
                )}
                {passport.experiments.slice(0, 4).map((exp) => (
                  <div key={exp.id} className="rounded-2xl bg-[#FEF6CB] p-3.5 dark:bg-amber-950/30">
                    <p className="font-bold text-slate-900 dark:text-amber-200">{exp.labName}</p>
                    <p className="mt-0.5 text-slate-700 dark:text-slate-300">{exp.summary}</p>
                  </div>
                ))}
                {passport.quizzes.slice(0, 4).map((q) => (
                  <div key={q.id} className="rounded-2xl bg-[#F3E8FF] p-3.5 dark:bg-violet-950/30">
                    <p className="font-bold text-slate-900 dark:text-violet-200">{q.title}</p>
                    <p className="mt-0.5 font-mono text-slate-700 dark:text-slate-300">
                      Score: {q.score} / {q.total}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
