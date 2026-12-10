import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import type { SearchEntry } from '../types/science';
import { querySearchIndex } from '../data/searchIndex';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

type FilterType = 'all' | 'biology' | 'chemistry' | 'physics' | 'interdisciplinary';
type KindFilter = 'all' | SearchEntry['kind'];

const KIND_FILTERS: Array<{ id: KindFilter; label: string }> = [
  { id: 'all', label: 'All Types' },
  { id: 'Topic', label: 'Topics' },
  { id: 'Category', label: 'Disciplines & Classes' },
  { id: '3D Model', label: '3D Models' },
  { id: 'Pathway', label: 'Pathways' },
  { id: 'Experiment', label: 'Experiments' },
  { id: 'Tool', label: 'Calculators & Tools' },
  { id: 'Resource', label: 'Notes & Timeline' },
  { id: 'Quiz', label: 'Quizzes' },
];

const FILTERS: Array<{ id: FilterType; label: string }> = [
  { id: 'all', label: 'All Subjects' },
  { id: 'biology', label: 'Biology' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'physics', label: 'Physics' },
  { id: 'interdisciplinary', label: 'Tools & Multi-Subject' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<FilterType>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');

  const results = useMemo(() => querySearchIndex(query, filter, kindFilter), [query, filter, kindFilter]);

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="cyan">Global Index</Badge>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Search SCIENCEVERSE</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Search across Biology, Chemistry, and Physics disciplines, structured topics, scientific tools, 3D models,
          and educational resources.
        </p>
      </div>

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Try 'mitochondria', 'pH', 'Ohm', 'stoichiometry', or '3D'…"
          aria-label="Filter SCIENCEVERSE index"
          className="h-12 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] pl-12 pr-4 text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none focus:ring-2 focus:ring-[#718C9B]/25 dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
        />
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              filter === item.id
                ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                : 'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap gap-1.5">
        {KIND_FILTERS.map((kf) => (
          <button
            key={kf.id}
            type="button"
            onClick={() => setKindFilter(kf.id)}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors',
              kindFilter === kf.id
                ? 'border-[#343D43] bg-[#343D43] text-[#EAE6DC]'
                : 'border-[#C8C3B8] bg-[#D9D2C5]/60 text-[#242A30] hover:bg-[#EFECE3] dark:border-[#3D464E] dark:bg-[#2C3339] dark:text-[#D9D2C5]',
            )}
          >
            {kf.label}
          </button>
        ))}
      </div>

      <p className="mb-4 text-xs font-medium text-[#525960] dark:text-[#ABA599]">
        Showing {results.length} {results.length === 1 ? 'result' : 'results'}
        {query.trim() ? ` for “${query.trim()}”` : ''}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C8C3B8] bg-[#EFECE3] p-8 text-center dark:border-[#3D464E] dark:bg-[#242A30]">
          <p className="text-sm font-medium text-[#242A30] dark:text-[#EAE6DC]">
            No matching topics, tools, or disciplines found.
          </p>
          <button
            type="button"
            onClick={() => {
              handleQueryChange('');
              setFilter('all');
              setKindFilter('all');
            }}
            className="mt-3 text-xs font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {results.map((entry) => (
            <Link
              key={entry.id}
              to={entry.route}
              className="group flex items-center justify-between gap-4 rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 transition-all hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#242A30]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      entry.subject === 'biology'
                        ? 'emerald'
                        : entry.subject === 'chemistry'
                          ? 'cyan'
                          : entry.subject === 'physics'
                            ? 'amber'
                            : 'blue'
                    }
                    className="capitalize"
                  >
                    {entry.subject}
                  </Badge>
                  <span className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">{entry.kind}</span>
                </div>
                <h2 className="sv-font-display mt-1.5 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  {entry.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#464D53] dark:text-[#C5BFB3]">{entry.subtitle}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#718C9B] transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
