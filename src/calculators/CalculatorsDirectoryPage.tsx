import { useSearchParams } from 'react-router-dom';
import { ALL_CALCULATORS } from './index';
import { CalculatorWorkbench } from './CalculatorWorkbench';
import { Badge } from '../components/Badge';

export function CalculatorsDirectoryPage() {
  const [searchParams] = useSearchParams();
  const subjectParam = searchParams.get('subject');
  const calcParam = searchParams.get('calc') ?? undefined;

  const initialSubject =
    subjectParam === 'biology' || subjectParam === 'chemistry' || subjectParam === 'physics'
      ? subjectParam
      : 'all';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="cyan">Version 2.0 · Live Scientific Computation</Badge>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Scientific Calculators Suite
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          37 interactive calculators across Biology, Chemistry, and Physics featuring KaTeX formulas, SI units, input
          validation, step-by-step solutions, and stated model assumptions.
        </p>
      </div>

      <CalculatorWorkbench
        key={`${initialSubject}-${calcParam ?? 'default'}`}
        calculators={ALL_CALCULATORS}
        initialSubject={initialSubject}
        initialCalcId={calcParam}
      />
    </div>
  );
}
