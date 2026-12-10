import { useMemo, useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2, Info, RotateCcw, Search } from 'lucide-react';
import type { CalculatorDefinition } from './types';
import { MathFormula } from '../components/MathFormula';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

interface CalculatorWorkbenchProps {
  calculators: CalculatorDefinition[];
  initialCalcId?: string;
  initialSubject?: 'all' | 'biology' | 'chemistry' | 'physics';
}

function getDefaults(calc: CalculatorDefinition): Record<string, string> {
  return Object.fromEntries(calc.fields.map((f) => [f.name, f.defaultValue]));
}

export function CalculatorWorkbench({
  calculators,
  initialCalcId,
  initialSubject = 'all',
}: CalculatorWorkbenchProps) {
  const [subject, setSubject] = useState<'all' | 'biology' | 'chemistry' | 'physics'>(initialSubject);
  const [search, setSearch] = useState('');

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return calculators.filter((c) => {
      if (subject !== 'all' && c.subject !== subject) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [calculators, subject, search]);

  const initialCalc =
    calculators.find((c) => c.id === initialCalcId) ?? filteredList[0] ?? calculators[0];

  const [selectedId, setSelectedId] = useState<string>(initialCalc.id);
  const activeCalc =
    filteredList.find((c) => c.id === selectedId) ??
    calculators.find((c) => c.id === selectedId) ??
    filteredList[0] ??
    calculators[0];

  const [valuesByCalc, setValuesByCalc] = useState<Record<string, Record<string, string>>>({});

  const currentInputs = valuesByCalc[activeCalc.id] ?? getDefaults(activeCalc);
  const result = useMemo(() => activeCalc.calculate(currentInputs), [activeCalc, currentInputs]);

  const updateField = (fieldName: string, value: string) => {
    setValuesByCalc((prev) => ({
      ...prev,
      [activeCalc.id]: {
        ...(prev[activeCalc.id] ?? getDefaults(activeCalc)),
        [fieldName]: value,
      },
    }));
  };

  const applyValues = (nextValues: Record<string, string>) => {
    setValuesByCalc((prev) => ({
      ...prev,
      [activeCalc.id]: nextValues,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Subject Tabs + Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `All (${calculators.length})` },
              { id: 'biology', label: `Biology (${calculators.filter((c) => c.subject === 'biology').length})` },
              { id: 'chemistry', label: `Chemistry (${calculators.filter((c) => c.subject === 'chemistry').length})` },
              { id: 'physics', label: `Physics (${calculators.filter((c) => c.subject === 'physics').length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubject(tab.id);
                const firstInTab = calculators.find((c) => tab.id === 'all' || c.subject === tab.id);
                if (firstInTab && tab.id !== 'all' && activeCalc.subject !== tab.id) {
                  setSelectedId(firstInTab.id);
                }
              }}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                subject === tab.id
                  ? 'border-[#718C9B] bg-[#303C36] text-white'
                  : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] hover:bg-slate-100 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find calculator (e.g. pH, Ohm, BMI)…"
            aria-label="Search calculators"
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] pl-9 pr-3 text-xs text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Calculator Selector List */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-3 dark:border-[#3D464E] dark:bg-[#242A30]">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Select Tool ({filteredList.length})
            </p>
            <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
              {filteredList.length === 0 ? (
                <p className="px-2 py-4 text-xs text-[#525960]">No calculators match your search.</p>
              ) : (
                filteredList.map((calc) => {
                  const isActive = calc.id === activeCalc.id;
                  return (
                    <button
                      key={calc.id}
                      type="button"
                      onClick={() => setSelectedId(calc.id)}
                      className={cn(
                        'flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors',
                        isActive
                          ? 'bg-[#DFE6EA] dark:bg-[#2A373E] text-[#385362] dark:text-[#9BB4C2]'
                          : 'text-[#3A4046] hover:bg-slate-100 dark:text-[#C5BFB3] dark:hover:bg-slate-800/70',
                      )}
                    >
                      <span className="text-xs font-bold">{calc.name}</span>
                      <span className="text-[11px] capitalize opacity-75">
                        {calc.subject} · {calc.category}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Active Calculator Panel */}
        <section className="space-y-5 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-6 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D9D2C5] pb-4 dark:border-[#3D464E]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    activeCalc.subject === 'biology'
                      ? 'emerald'
                      : activeCalc.subject === 'chemistry'
                        ? 'cyan'
                        : 'violet'
                  }
                  className="capitalize"
                >
                  {activeCalc.subject}
                </Badge>
                <Badge variant="neutral">{activeCalc.category}</Badge>
              </div>
              <h2 className="mt-2 flex items-center gap-2 text-xl font-extrabold text-[#242A30] dark:text-[#EAE6DC]">
                <Calculator className="h-5 w-5 text-[#718C9B]" />
                <span>{activeCalc.name}</span>
              </h2>
              <p className="mt-1 text-sm text-[#464D53] dark:text-[#C5BFB3]">{activeCalc.description}</p>
            </div>

            <button
              type="button"
              onClick={() => applyValues(getDefaults(activeCalc))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8C3B8] px-3 py-1.5 text-xs font-medium text-[#464D53] hover:bg-[#E8E4DA] dark:border-[#3D464E] dark:text-[#C5BFB3] dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Formula & Variables */}
          <div className="rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Governing Formula
            </p>
            <div className="mt-1 text-base text-[#242A30] dark:text-[#BFD2DC]">
              <MathFormula tex={activeCalc.formulaTex} displayMode />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-[#C8C3B8]/80 pt-2.5 text-xs text-[#464D53] dark:border-[#3D464E] dark:text-[#C5BFB3]">
              {activeCalc.variables.map((v) => (
                <span key={v.symbol}>
                  <strong className="font-mono text-[#242A30] dark:text-[#EAE6DC]">{v.symbol}</strong>: {v.meaning} (
                  <span className="text-[#385362] dark:text-[#9BB4C2]">{v.unit}</span>)
                </span>
              ))}
            </div>
          </div>

          {/* Presets */}
          {activeCalc.presets && activeCalc.presets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">Examples:</span>
              {activeCalc.presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyValues(preset.values)}
                  className="rounded-lg border border-[#718C9B]/45 bg-[#DFE6EA] dark:bg-[#2A373E] px-2.5 py-1 text-xs font-medium text-[#385362] hover:bg-[#3B4A42]/20 dark:text-[#9BB4C2]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          {/* Input Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            {activeCalc.fields.map((field) => (
              <div key={field.name} className={field.type === 'text' ? 'sm:col-span-2' : ''}>
                <label
                  htmlFor={`${activeCalc.id}-${field.name}`}
                  className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#3A4046] dark:text-[#D9D2C5]"
                >
                  <span>{field.label}</span>
                  {field.unit && (
                    <span className="font-mono text-[11px] font-normal text-[#525960] dark:text-[#ABA599]">
                      {field.unit}
                    </span>
                  )}
                </label>

                {field.type === 'select' ? (
                  <select
                    id={`${activeCalc.id}-${field.name}`}
                    value={currentInputs[field.name] ?? field.defaultValue}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-3 text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`${activeCalc.id}-${field.name}`}
                    type={field.type}
                    value={currentInputs[field.name] ?? field.defaultValue}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    min={field.min}
                    step={field.step}
                    className="h-10 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-3 text-sm font-mono text-[#242A30] focus:border-[#718C9B] focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Results or Validation Error */}
          {!result.ok ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-[#718C9B]/45 bg-[#DFE6EA] dark:bg-[#2A373E] p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {result.outputs.map((out) => (
                  <div
                    key={out.label}
                    className={cn(
                      'rounded-xl border p-3.5',
                      out.highlight
                        ? 'border-[#718C9B]/55 bg-[#EFECE3] dark:bg-[#0D1830]'
                        : 'border-[#C8C3B8] bg-[#EFECE3]/70 dark:border-[#3D464E] dark:bg-[#1E2328]/50',
                    )}
                  >
                    <p className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">{out.label}</p>
                    <p className="mt-1 font-mono text-lg font-extrabold text-[#242A30] dark:text-[#9BB4C2]">
                      {out.value}{' '}
                      {out.unit && <span className="text-xs font-semibold text-[#525960] dark:text-[#ABA599]">{out.unit}</span>}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#464D53] dark:text-[#C5BFB3]">
                  Calculation Steps
                </h3>
                <ol className="mt-2 space-y-1.5 text-xs font-mono text-[#3A4046] dark:text-[#C5BFB3]">
                  {result.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#718C9B]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <p className="text-xs leading-relaxed text-[#3A4046] dark:text-[#D9D2C5]">
                <strong>Interpretation:</strong> {result.interpretation}
              </p>
            </div>
          )}

          {activeCalc.assumptions && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>Assumptions & Scope:</strong> {activeCalc.assumptions}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
