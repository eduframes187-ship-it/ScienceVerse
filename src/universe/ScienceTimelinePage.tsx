import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { SCIENCE_TIMELINE } from './timelineData';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

export function ScienceTimelinePage() {
  const [subject, setSubject] = useState<'all' | 'biology' | 'chemistry' | 'physics'>('all');

  const events = SCIENCE_TIMELINE.filter((e) => subject === 'all' || e.subject === subject);

  return (
    <div className="sv-grid-bg min-h-screen">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="orange">Science Timeline · 1609 – 1953</Badge>
            <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
              Breakthroughs in Scientific History
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Trace pivotal discoveries across Astronomy, Cell Biology, Atomic Theory, Periodicity, Electromagnetism, and
              Molecular Genetics—and launch the live SCIENCEVERSE model behind each discovery.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'biology', 'chemistry', 'physics'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSubject(item)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors',
                  subject === item
                    ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <ol className="relative space-y-5 border-l-2 border-[#78977D]/45 pl-6">
          {events.map((ev) => (
            <li
              key={ev.id}
              className="relative rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30]"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#78977D] bg-[#E8E4DA] dark:bg-[#242A30]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#343D43] px-3 py-1 font-mono text-xs font-bold text-[#EAE6DC]">
                    <Clock className="h-3 w-3 text-[#B58261]" />
                    {ev.yearLabel}
                  </span>
                  <Badge
                    variant={
                      ev.subject === 'biology' ? 'emerald' : ev.subject === 'chemistry' ? 'cyan' : 'amber'
                    }
                    className="capitalize"
                  >
                    {ev.subject}
                  </Badge>
                </div>
                <span className="text-xs font-semibold text-[#525960] dark:text-[#ABA599]">
                  {ev.scientistOrGroup}
                </span>
              </div>

              <h2 className="sv-font-display mt-3 text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {ev.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{ev.summary}</p>
              <p className="mt-2 text-xs text-[#525960] dark:text-[#ABA599]">
                <strong>Lasting Significance:</strong> {ev.significance}
              </p>

              <div className="mt-4">
                <Link
                  to={ev.relatedRoute}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-1.5 text-xs font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#EAE6DC]"
                >
                  <span>Explore Related Module</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
