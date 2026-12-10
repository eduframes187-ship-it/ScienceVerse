import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PeriodicTableExplorer } from './PeriodicTableExplorer';
import { Badge } from '../../components/Badge';

export function PeriodicTablePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/chemistry"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Chemistry Dashboard</span>
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant="cyan">Version 2.0 · Live Dataset</Badge>
          <Badge variant="neutral">118 Verified Elements</Badge>
        </div>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Interactive Periodic Table of Elements
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Explore all 118 elements by atomic number, category, group, period, and electron configuration. Unmeasured
          superheavy properties are explicitly noted rather than estimated.
        </p>
      </div>

      <PeriodicTableExplorer />
    </div>
  );
}
