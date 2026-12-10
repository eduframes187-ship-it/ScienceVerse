import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_STYLES,
  PERIODIC_ELEMENTS,
  type ElementCategory,
  type PeriodicElement,
} from '../../data/periodicTable';
import { Badge } from '../../components/Badge';
import { cn } from '../../utils/cn';

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as ElementCategory[];

export function PeriodicTableExplorer() {
  const [selected, setSelected] = useState<PeriodicElement>(PERIODIC_ELEMENTS[5]); // Default: Carbon (C)
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ElementCategory>('all');

  const matchesElement = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (el: PeriodicElement) => {
      const catOk = categoryFilter === 'all' || el.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        el.name.toLowerCase().includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        String(el.atomicNumber) === q
      );
    };
  }, [search, categoryFilter]);

  const matchCount = useMemo(
    () => PERIODIC_ELEMENTS.filter((el) => matchesElement(el)).length,
    [matchesElement],
  );

  return (
    <div className="space-y-6">
      {/* Controls & Legend */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30] sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find by name, symbol, or atomic number (e.g. Fe, 79)…"
              aria-label="Filter periodic table elements"
              className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] pl-9 pr-8 text-xs text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear element filter"
                className="absolute right-2 top-2 text-slate-400 hover:text-[#464D53] dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">
            Highlighting <strong className="text-[#242A30] dark:text-[#EAE6DC]">{matchCount}</strong> of 118 elements
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by element category">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
              categoryFilter === 'all'
                ? 'border-[#718C9B] bg-[#303C36] text-white'
                : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] hover:bg-slate-100 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
            )}
          >
            All (118)
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                categoryFilter === cat
                  ? 'border-cyan-400 ring-2 ring-cyan-500/40 ' + CATEGORY_STYLES[cat]
                  : CATEGORY_STYLES[cat] + ' opacity-85 hover:opacity-100',
              )}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Periodic Table Grid + Inspector */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="overflow-x-auto rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-3 dark:border-[#3D464E] dark:bg-[#242A30] sm:p-4 xl:col-span-8">
          <div
            className="grid min-w-[780px] gap-1"
            style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
            role="grid"
            aria-label="Periodic Table of 118 Elements"
          >
            {/* Group Labels */}
            {Array.from({ length: 18 }, (_, i) => (
              <div
                key={`grp-${i + 1}`}
                className="pb-1 text-center font-mono text-[10px] font-semibold text-slate-400"
                style={{ gridRow: 1, gridColumn: i + 1 }}
              >
                {i + 1}
              </div>
            ))}

            {/* Elements */}
            {PERIODIC_ELEMENTS.map((el) => {
              const active = selected.atomicNumber === el.atomicNumber;
              const matched = matchesElement(el);

              return (
                <button
                  key={el.atomicNumber}
                  type="button"
                  onClick={() => setSelected(el)}
                  style={{ gridRow: el.gridRow + 1, gridColumn: el.gridCol }}
                  aria-label={`${el.name} (${el.symbol}), atomic number ${el.atomicNumber}`}
                  aria-pressed={active}
                  className={cn(
                    'flex h-12 flex-col items-center justify-between rounded-md border p-0.5 text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400',
                    CATEGORY_STYLES[el.category],
                    active && 'ring-2 ring-cyan-400 shadow-md scale-[1.04] z-10',
                    !matched && 'opacity-20',
                  )}
                >
                  <span className="self-start pl-0.5 font-mono text-[8px] leading-none opacity-80">
                    {el.atomicNumber}
                  </span>
                  <span className="text-xs font-bold leading-none">{el.symbol}</span>
                  <span className="w-full truncate px-0.5 text-[7px] leading-none opacity-85">
                    {el.name}
                  </span>
                </button>
              );
            })}

            {/* f-block spacer indicator */}
            <div
              style={{ gridRow: 9, gridColumn: '1 / span 3' }}
              className="flex items-center justify-end pr-2 text-[10px] font-semibold text-indigo-500 dark:text-indigo-300"
            >
              57–71 Lanthanides →
            </div>
            <div
              style={{ gridRow: 10, gridColumn: '1 / span 3' }}
              className="flex items-center justify-end pr-2 text-[10px] font-semibold text-fuchsia-500 dark:text-fuchsia-300"
            >
              89–103 Actinides →
            </div>
          </div>
        </div>

        {/* Element Inspector Panel */}
        <aside
          aria-label="Selected element details"
          className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 dark:border-[#3D464E] dark:bg-[#242A30] xl:col-span-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className={cn('flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2', CATEGORY_STYLES[selected.category])}>
              <span className="font-mono text-xs font-semibold">{selected.atomicNumber}</span>
              <span className="text-2xl font-extrabold leading-tight">{selected.symbol}</span>
              <span className="font-mono text-[10px]">
                {selected.massIsApproximate ? `[${selected.atomicMass}]` : selected.atomicMass}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <Badge variant="cyan">{CATEGORY_LABELS[selected.category]}</Badge>
              <h3 className="mt-2 text-2xl font-extrabold text-[#242A30] dark:text-[#EAE6DC]">{selected.name}</h3>
              <p className="text-xs text-[#525960] dark:text-[#ABA599]">
                Atomic Number {selected.atomicNumber} · {selected.block}-block
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{selected.summary}</p>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1E2328]">
              <dt className="text-[11px] text-[#525960] dark:text-[#ABA599]">Atomic Mass</dt>
              <dd className="mt-0.5 font-mono font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {selected.massIsApproximate ? `[${selected.atomicMass}] u` : `${selected.atomicMass} u`}
              </dd>
            </div>

            <div className="rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1E2328]">
              <dt className="text-[11px] text-[#525960] dark:text-[#ABA599]">Period / Group</dt>
              <dd className="mt-0.5 font-mono font-bold text-[#242A30] dark:text-[#EAE6DC]">
                P{selected.period} · {selected.group ? `Group ${selected.group}` : 'f-block'}
              </dd>
            </div>

            <div className="rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1E2328]">
              <dt className="text-[11px] text-[#525960] dark:text-[#ABA599]">Phase (STP)</dt>
              <dd className="mt-0.5 font-semibold text-[#242A30] dark:text-[#EAE6DC]">{selected.phaseSTP}</dd>
            </div>

            <div className="rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1E2328]">
              <dt className="text-[11px] text-[#525960] dark:text-[#ABA599]">Pauling EN</dt>
              <dd className="mt-0.5 font-mono font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {selected.electronegativity !== null ? selected.electronegativity.toFixed(2) : 'Not available'}
              </dd>
            </div>
          </dl>

          <div className="mt-3 rounded-xl border border-[#D9D2C5] bg-[#E8E4DA] p-3 text-xs dark:border-[#3D464E] dark:bg-[#1E2328]">
            <span className="text-[11px] text-[#525960] dark:text-[#ABA599]">Electron Configuration</span>
            <p className="mt-0.5 font-mono font-bold text-[#385362] dark:text-[#9BB4C2]">{selected.electronConfig}</p>
            {selected.configNote && (
              <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-300">{selected.configNote}</p>
            )}
          </div>

          {selected.massIsApproximate && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-900 dark:text-amber-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Bracketed mass indicates the mass number of a canonical long-lived isotope (no stable natural isotope).
              </span>
            </div>
          )}

          <div className="mt-4 border-t border-[#D9D2C5] pt-3 dark:border-[#3D464E]">
            <Link
              to="/tools/calculators?subject=chemistry&calc=chem-molecular-mass"
              className="text-xs font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
            >
              Calculate molar mass with {selected.symbol} in Molecular Mass Tool →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
