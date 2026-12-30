import { useMemo, useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2, Info, RotateCcw, Search, X } from 'lucide-react';
import type { CalculatorDefinition } from './types';
import {
  getCalculatorModeField,
  getCalculatorSolveForField,
  type CalculatorSubjectFilter,
} from './urlState';
import { MathFormula } from '../components/MathFormula';
import { Badge } from '../components/Badge';
import { cn } from '../utils/cn';

interface CalculatorWorkbenchProps {
  calculators: CalculatorDefinition[];
  initialCalcId?: string;
  initialSubject?: CalculatorSubjectFilter;
  initialMode?: string;
  initialSolveFor?: string;
  onSelectionChange?: (next: {
    subject: CalculatorSubjectFilter;
    calcId: string;
    mode?: string;
    solveFor?: string;
  }) => void;
}

function getDefaults(calc: CalculatorDefinition): Record<string, string> {
  return Object.fromEntries(calc.fields.map((f) => [f.name, f.defaultValue]));
}

function getNormalizedParamValue(
  field: ReturnType<typeof getCalculatorModeField>,
  value: string | undefined,
): string | undefined {
  if (!field || !value || value === field.defaultValue) return undefined;
  return field.options?.some((o) => o.value === value) ? value : undefined;
}

function makeSyncKey(
  subject: CalculatorSubjectFilter,
  calcId?: string,
  mode?: string,
  solveFor?: string,
): string {
  return `${subject}:${calcId ?? ''}:${mode ?? ''}:${solveFor ?? ''}`;
}

function isClassificationText(value: string): boolean {
  return value.length > 26 && /[a-zA-Z]{4,}/.test(value) && !/^[-+]?\d+(?:\.\d+)?e[+-]?\d+/i.test(value);
}

export function CalculatorWorkbench({
  calculators,
  initialCalcId,
  initialSubject = 'all',
  initialMode,
  initialSolveFor,
  onSelectionChange,
}: CalculatorWorkbenchProps) {
  const [subject, setSubject] = useState<CalculatorSubjectFilter>(initialSubject);
  const [search, setSearch] = useState('');
  const [prevSyncKey, setPrevSyncKey] = useState(() =>
    makeSyncKey(initialSubject, initialCalcId, initialMode, initialSolveFor),
  );

  const initialCalc =
    calculators.find((c) => c.id === initialCalcId) ??
    calculators.find((c) => initialSubject === 'all' || c.subject === initialSubject) ??
    calculators[0];

  const [selectedId, setSelectedId] = useState<string>(initialCalc.id);

  const [valuesByCalc, setValuesByCalc] = useState<Record<string, Record<string, string>>>(() => {
    const modeField = getCalculatorModeField(initialCalc);
    const solveForField = getCalculatorSolveForField(initialCalc);
    if (
      (modeField && initialMode && modeField.options?.some((o) => o.value === initialMode)) ||
      (solveForField && initialSolveFor && solveForField.options?.some((o) => o.value === initialSolveFor))
    ) {
      return {
        [initialCalc.id]: {
          ...getDefaults(initialCalc),
          ...(modeField && initialMode ? { mode: initialMode } : {}),
          ...(solveForField && initialSolveFor ? { solveFor: initialSolveFor } : {}),
        },
      };
    }
    return {};
  });

  const syncKey = makeSyncKey(initialSubject, initialCalcId, initialMode, initialSolveFor);
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    setSubject(initialSubject);
    const nextCalc =
      calculators.find((c) => c.id === initialCalcId) ??
      calculators.find((c) => initialSubject === 'all' || c.subject === initialSubject) ??
      calculators[0];
    setSelectedId(nextCalc.id);

    const modeField = getCalculatorModeField(nextCalc);
    const solveForField = getCalculatorSolveForField(nextCalc);
    const targetMode = modeField ? (initialMode ?? modeField.defaultValue) : undefined;
    const targetSolveFor = solveForField ? (initialSolveFor ?? solveForField.defaultValue) : undefined;

    if (targetMode !== undefined || targetSolveFor !== undefined) {
      setValuesByCalc((prev) => {
        const existing = prev[nextCalc.id] ?? getDefaults(nextCalc);
        const modeChanged = targetMode !== undefined && existing.mode !== targetMode;
        const solveForChanged = targetSolveFor !== undefined && existing.solveFor !== targetSolveFor;
        if (!modeChanged && !solveForChanged) return prev;
        return {
          ...prev,
          [nextCalc.id]: {
            ...existing,
            ...(targetMode !== undefined ? { mode: targetMode } : {}),
            ...(targetSolveFor !== undefined ? { solveFor: targetSolveFor } : {}),
          },
        };
      });
    }
  }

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

  const activeCalc =
    filteredList.find((c) => c.id === selectedId) ??
    calculators.find((c) => c.id === selectedId) ??
    filteredList[0] ??
    calculators[0];

  const currentInputs = valuesByCalc[activeCalc.id] ?? getDefaults(activeCalc);
  const result = useMemo(() => activeCalc.calculate(currentInputs), [activeCalc, currentInputs]);

  const notifyUrlSelection = (
    nextSubject: CalculatorSubjectFilter,
    nextCalc: CalculatorDefinition,
    nextInputs: Record<string, string>,
  ) => {
    const modeField = getCalculatorModeField(nextCalc);
    const solveForField = getCalculatorSolveForField(nextCalc);
    const nextMode = getNormalizedParamValue(modeField, nextInputs.mode);
    const nextSolveFor = getNormalizedParamValue(solveForField, nextInputs.solveFor);
    setPrevSyncKey(makeSyncKey(nextSubject, nextCalc.id, nextMode, nextSolveFor));
    onSelectionChange?.({
      subject: nextSubject,
      calcId: nextCalc.id,
      ...(nextMode ? { mode: nextMode } : {}),
      ...(nextSolveFor ? { solveFor: nextSolveFor } : {}),
    });
  };

  const updateField = (fieldName: string, value: string) => {
    const nextInputs = {
      ...(valuesByCalc[activeCalc.id] ?? getDefaults(activeCalc)),
      [fieldName]: value,
    };
    setValuesByCalc((prev) => ({
      ...prev,
      [activeCalc.id]: nextInputs,
    }));

    const modeField = getCalculatorModeField(activeCalc);
    const solveForField = getCalculatorSolveForField(activeCalc);
    if ((fieldName === 'mode' && modeField) || (fieldName === 'solveFor' && solveForField)) {
      notifyUrlSelection(subject, activeCalc, nextInputs);
    }
  };

  const applyValues = (nextValues: Record<string, string>) => {
    const merged = {
      ...getDefaults(activeCalc),
      ...nextValues,
    };
    const prevMode = currentInputs.mode;
    const prevSolveFor = currentInputs.solveFor;
    setValuesByCalc((prev) => ({
      ...prev,
      [activeCalc.id]: merged,
    }));
    const modeField = getCalculatorModeField(activeCalc);
    const solveForField = getCalculatorSolveForField(activeCalc);
    if (
      (modeField && merged.mode !== prevMode) ||
      (solveForField && merged.solveFor !== prevSolveFor)
    ) {
      notifyUrlSelection(subject, activeCalc, merged);
    }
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
              aria-pressed={subject === tab.id}
              onClick={() => {
                setSubject(tab.id);
                const firstInTab = calculators.find((c) => tab.id === 'all' || c.subject === tab.id);
                const nextCalc =
                  firstInTab && tab.id !== 'all' && activeCalc.subject !== tab.id ? firstInTab : activeCalc;
                if (nextCalc.id !== selectedId) {
                  setSelectedId(nextCalc.id);
                }
                const nextInputs = valuesByCalc[nextCalc.id] ?? getDefaults(nextCalc);
                notifyUrlSelection(tab.id, nextCalc, nextInputs);
              }}
              className={cn(
                'min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B]',
                subject === tab.id
                  ? 'border-[#718C9B] bg-[#303C36] text-white'
                  : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#3A4046] hover:bg-[#E2DDD0] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#C5BFB3] dark:hover:bg-[#343D43]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#525960] dark:text-[#ABA599]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && search) {
                e.preventDefault();
                setSearch('');
              }
            }}
            placeholder="Find calculator (e.g. pH, Ohm, BMI)…"
            aria-label="Search calculators"
            className="h-9 w-full rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] pl-9 pr-8 text-xs text-[#242A30] focus:border-[#718C9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear calculator search"
              className="absolute right-2 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#525960] hover:bg-[#D9D2C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B] dark:text-[#ABA599] dark:hover:bg-[#343D43]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Calculator Selector List */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-3 dark:border-[#3D464E] dark:bg-[#242A30]">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Select Tool ({filteredList.length})
            </p>
            <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
              {filteredList.length === 0 ? (
                <p className="px-2 py-4 text-xs text-[#525960] dark:text-[#ABA599]">No calculators match your search.</p>
              ) : (
                filteredList.map((calc) => {
                  const isActive = calc.id === activeCalc.id;
                  return (
                    <button
                      key={calc.id}
                      type="button"
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => {
                        if (calc.id === activeCalc.id && initialCalcId === calc.id) return;
                        setSelectedId(calc.id);
                        const nextInputs = valuesByCalc[calc.id] ?? getDefaults(calc);
                        notifyUrlSelection(subject, calc, nextInputs);
                      }}
                      className={cn(
                        'flex min-h-[40px] w-full flex-col rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B]',
                        isActive
                          ? 'bg-[#DFE6EA] text-[#385362] dark:bg-[#2A373E] dark:text-[#9BB4C2]'
                          : 'text-[#3A4046] hover:bg-[#E2DDD0] dark:text-[#C5BFB3] dark:hover:bg-[#343D43]',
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
        <section
          aria-label={activeCalc.name}
          className="min-w-0 space-y-5 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 sm:p-6 dark:border-[#3D464E] dark:bg-[#242A30] lg:col-span-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D9D2C5] pb-4 dark:border-[#3D464E]">
            <div className="min-w-0 flex-1">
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
                <Calculator className="h-5 w-5 shrink-0 text-[#718C9B]" />
                <span>{activeCalc.name}</span>
              </h2>
              <p className="mt-1 text-sm text-[#464D53] dark:text-[#C5BFB3]">{activeCalc.description}</p>
            </div>

            <button
              type="button"
              onClick={() => applyValues(getDefaults(activeCalc))}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#C8C3B8] px-3 py-1.5 text-xs font-medium text-[#3A4046] hover:bg-[#E2DDD0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B] dark:border-[#3D464E] dark:text-[#D9D2C5] dark:hover:bg-[#343D43]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Formula & Variables */}
          <div className="min-w-0 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1E2328]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
              Governing Formula
            </p>
            <div className="mt-1 min-w-0 overflow-x-auto text-base text-[#242A30] dark:text-[#BFD2DC]">
              <MathFormula
                tex={activeCalc.getFormulaTex ? activeCalc.getFormulaTex(currentInputs) : activeCalc.formulaTex}
                displayMode
              />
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
                  className="min-h-[34px] rounded-lg border border-[#718C9B]/45 bg-[#DFE6EA] px-3 py-1.5 text-left text-xs font-medium text-[#385362] hover:bg-[#CED9DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B] dark:bg-[#2A373E] dark:text-[#9BB4C2] dark:hover:bg-[#34444D]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          {/* Input Fields */}
          <form
            noValidate
            onSubmit={(e) => e.preventDefault()}
            aria-label={`${activeCalc.name} inputs`}
            className="grid gap-4 sm:grid-cols-2"
          >
            {activeCalc.fields
              .filter((field) => !field.visibleWhen || field.visibleWhen(currentInputs))
              .map((field) => {
                const resolvedLabel = field.getLabel ? field.getLabel(currentInputs) : field.label;
                const resolvedUnit = field.getUnit ? field.getUnit(currentInputs) : field.unit;
                const isRequired = field.required !== false && field.type !== 'select';
                const errorId = !result.ok ? `${activeCalc.id}-error` : undefined;

                return (
                  <div key={field.name} className={cn('min-w-0', field.type === 'text' && 'sm:col-span-2')}>
                    <label
                      htmlFor={`${activeCalc.id}-${field.name}`}
                      className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs font-semibold text-[#3A4046] dark:text-[#D9D2C5]"
                    >
                      <span>
                        {resolvedLabel}
                        {field.type !== 'select' && (
                          <span className="ml-1 text-[10px] font-normal text-[#525960] dark:text-[#ABA599]">
                            {isRequired ? '*' : '(optional)'}
                          </span>
                        )}
                      </span>
                      {resolvedUnit && (
                        <span className="font-mono text-[11px] font-normal text-[#525960] dark:text-[#ABA599]">
                          {resolvedUnit}
                        </span>
                      )}
                    </label>

                    {field.type === 'select' ? (
                      <select
                        id={`${activeCalc.id}-${field.name}`}
                        value={currentInputs[field.name] ?? field.defaultValue}
                        onChange={(e) => updateField(field.name, e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-3 text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B] dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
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
                        required={isRequired}
                        aria-required={isRequired}
                        aria-describedby={errorId}
                        className="h-10 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-3 font-mono text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none focus:ring-2 focus:ring-[#718C9B]/35 dark:border-[#3D464E] dark:bg-[#1E2328] dark:text-[#EAE6DC]"
                      />
                    )}
                  </div>
                );
              })}
          </form>

          {/* Results or Validation Error */}
          <div aria-live="polite" aria-atomic="false">
            {!result.ok ? (
              <div
                id={`${activeCalc.id}-error`}
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0 break-words">{result.error}</span>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-[#718C9B]/45 bg-[#DFE6EA] p-4 sm:p-5 dark:bg-[#2A373E]">
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.outputs.map((out) => {
                    const isTextSummary = isClassificationText(out.value);
                    return (
                      <div
                        key={out.label}
                        className={cn(
                          'min-w-0 rounded-xl border p-3.5',
                          out.highlight
                            ? 'border-[#718C9B]/55 bg-[#EFECE3] dark:bg-[#1E252C]'
                            : 'border-[#C8C3B8] bg-[#EFECE3]/75 dark:border-[#3D464E] dark:bg-[#1E2328]/70',
                        )}
                      >
                        <p className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">{out.label}</p>
                        <p
                          className={cn(
                            'mt-1 break-words text-[#242A30] dark:text-[#BFD2DC]',
                            isTextSummary ? 'text-sm font-semibold leading-snug' : 'font-mono text-lg font-extrabold',
                          )}
                        >
                          {out.value}{' '}
                          {out.unit && (
                            <span className="font-mono text-xs font-semibold text-[#525960] dark:text-[#ABA599]">
                              {out.unit}
                            </span>
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {result.table && (
                  <div className="min-w-0">
                    {result.table.title && (
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#464D53] dark:text-[#C5BFB3]">
                        {result.table.title}
                      </h3>
                    )}
                    <div className="mt-2 overflow-x-auto rounded-xl border border-[#C8C3B8] bg-[#EFECE3] dark:border-[#3D464E] dark:bg-[#1E2328]/70">
                      <table className="w-full min-w-[320px] border-collapse text-left font-mono text-xs">
                        <thead>
                          <tr className="border-b border-[#C8C3B8] bg-[#E8E4DA] dark:border-[#3D464E] dark:bg-[#242A30]">
                            {result.table.headers.map((header) => (
                              <th
                                key={header}
                                scope="col"
                                className="px-3 py-2 font-semibold text-[#242A30] dark:text-[#EAE6DC]"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D9D2C5] dark:divide-[#343D43]">
                          {result.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={cn(
                                    'px-3 py-2',
                                    cIdx === 0
                                      ? 'font-bold text-[#242A30] dark:text-[#EAE6DC]'
                                      : 'text-[#3A4046] dark:text-[#C5BFB3]',
                                  )}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#464D53] dark:text-[#C5BFB3]">
                    Calculation Steps
                  </h3>
                  <ol className="mt-2 space-y-1.5 font-mono text-xs text-[#3A4046] dark:text-[#C5BFB3]">
                    {result.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#718C9B]" />
                        <span className="min-w-0 break-words">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="break-words text-xs leading-relaxed text-[#3A4046] dark:text-[#D9D2C5]">
                  <strong>Interpretation:</strong> {result.interpretation}
                </p>
              </div>
            )}
          </div>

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
