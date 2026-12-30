import { useSearchParams } from 'react-router-dom';
import { ALL_CALCULATORS } from './index';
import {
  buildCalculatorSearchParams,
  resolveCalculatorUrlState,
  type CalculatorSubjectFilter,
} from './urlState';
import { CalculatorWorkbench } from './CalculatorWorkbench';
import { Badge } from '../components/Badge';

export function CalculatorsDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const resolved = resolveCalculatorUrlState(searchParams, ALL_CALCULATORS);

  const handleSelectionChange = ({
    subject,
    calcId,
    mode,
    solveFor,
  }: {
    subject: CalculatorSubjectFilter;
    calcId: string;
    mode?: string;
    solveFor?: string;
  }) => {
    const nextParams = buildCalculatorSearchParams({
      existingParams: searchParams,
      subject,
      calcId,
      mode,
      solveFor,
      calculators: ALL_CALCULATORS,
    });
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Badge variant="cyan">Version 2.0 · Live Scientific Computation</Badge>
        <h1 className="sv-font-display mt-2 text-3xl font-extrabold text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
          Scientific Calculators Suite
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#464D53] dark:text-[#C5BFB3]">
          {ALL_CALCULATORS.length} interactive calculators across Biology, Chemistry, and Physics featuring KaTeX formulas, SI units, input
          validation, step-by-step solutions, and stated model assumptions.
        </p>
      </div>

      <CalculatorWorkbench
        calculators={ALL_CALCULATORS}
        initialSubject={resolved.subject}
        initialCalcId={resolved.calcParamValid ? resolved.calc.id : undefined}
        initialMode={resolved.mode}
        initialSolveFor={resolved.solveFor}
        onSelectionChange={handleSelectionChange}
      />
    </div>
  );
}
