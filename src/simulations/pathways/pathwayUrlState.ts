import type { PathwayDefinition } from './pathwaySchema.ts';

export interface ResolvedPathwayUrlState {
  pathway: PathwayDefinition;
  isRequestedValid: boolean;
}

const ALLOWED_QUERY_KEYS = new Set(['pathway']);

/**
 * Resolves `?pathway=<id>` safely against all 40 pathway catalog entries,
 * falling back cleanly to the flagship showcase entry when absent or invalid.
 */
export function resolvePathwayUrlState(
  searchParams: URLSearchParams,
  pathways: PathwayDefinition[],
): ResolvedPathwayUrlState {
  const rawId = searchParams.get('pathway');
  const matched = rawId ? pathways.find((p) => p.id === rawId) : undefined;
  return {
    pathway: matched ?? pathways[0],
    isRequestedValid: Boolean(matched),
  };
}

/**
 * Builds `/simulations/pathways` URLSearchParams while preserving unrelated query parameters.
 */
export function buildPathwaySearchParams(params: {
  existingParams?: URLSearchParams;
  pathwayId: string;
  pathways: PathwayDefinition[];
}): URLSearchParams {
  const next = new URLSearchParams(params.existingParams);
  const exists = params.pathways.some((p) => p.id === params.pathwayId);
  if (!exists) {
    next.delete('pathway');
    return next;
  }
  next.set('pathway', params.pathwayId);
  return next;
}

/**
 * Validates `/simulations/pathways` routes strictly against catalog IDs.
 */
export function isValidPathwayRoute(route: string, pathways: ReadonlyArray<{ id: string }>): boolean {
  if (!route || !route.startsWith('/simulations/pathways')) return false;
  const qIdx = route.indexOf('?');
  const pathname = qIdx === -1 ? route : route.slice(0, qIdx);
  if (pathname !== '/simulations/pathways') return false;
  if (qIdx === -1) return true;

  const rawQuery = route.slice(qIdx + 1);
  if (!rawQuery) return false;
  const search = new URLSearchParams(rawQuery);
  const seen = new Set<string>();
  for (const [key] of search.entries()) {
    if (!ALLOWED_QUERY_KEYS.has(key) || seen.has(key)) return false;
    seen.add(key);
  }
  const pathwayId = search.get('pathway');
  return Boolean(pathwayId && pathways.some((p) => p.id === pathwayId));
}
