import { normalizeSubscriptsOnly } from './knowledgeRetriever.ts';
import { runBiologySolvers } from './solvers/biologySolvers.ts';
import { runPrimaryChemistrySolvers, runSecondaryChemistrySolvers } from './solvers/chemistrySolvers.ts';
import { runPhysicsSolvers } from './solvers/physicsSolvers.ts';
import type { SolverBridgeResult } from './solvers/solverFormatters.ts';

export type { SolverBridgeResult };

/**
 * Deterministic dispatcher connecting verified calculators and simulation engines
 * from SCIENCEVERSE without fabricating missing parameters, silent unit mismatches, or invalid error recoveries.
 */
export function runSolverBridge(rawQuery: string): SolverBridgeResult {
  const norm = normalizeSubscriptsOnly(rawQuery.trim());
  const lower = norm.toLowerCase();

  return (
    runPrimaryChemistrySolvers(rawQuery, norm, lower) ??
    runPhysicsSolvers(norm, lower) ??
    runSecondaryChemistrySolvers(norm, lower) ??
    runBiologySolvers(norm, lower) ??
    { status: 'none' }
  );
}
