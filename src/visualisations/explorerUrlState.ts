import type { Science3DModel } from './models3d.ts';

export interface ResolvedExplorerUrlState {
  model: Science3DModel;
  isRequestedValid: boolean;
}

const ALLOWED_QUERY_KEYS = new Set(['model']);

/**
 * Resolves `?model=<id>` safely against actual 3D Explorer models,
 * falling back to the default model without mutating URL history.
 */
export function resolveExplorerModelState(
  searchParams: URLSearchParams,
  models: Science3DModel[],
): ResolvedExplorerUrlState {
  const rawModel = searchParams.get('model');
  const matched = rawModel ? models.find((m) => m.id === rawModel) : undefined;
  return {
    model: matched ?? models[0],
    isRequestedValid: Boolean(matched),
  };
}

/**
 * Builds `/explorer-3d` URLSearchParams while preserving unrelated query parameters.
 */
export function buildExplorerSearchParams(params: {
  existingParams?: URLSearchParams;
  modelId: string;
  models: Science3DModel[];
}): URLSearchParams {
  const next = new URLSearchParams(params.existingParams);
  const exists = params.models.some((m) => m.id === params.modelId);
  if (!exists) {
    next.delete('model');
    return next;
  }
  next.set('model', params.modelId);
  return next;
}

/**
 * Validates `/explorer-3d` routes against actual 3D Explorer model IDs.
 */
export function isValidExplorerRoute(route: string, models: ReadonlyArray<{ id: string }>): boolean {
  if (!route || !route.startsWith('/explorer-3d')) return false;
  const qIdx = route.indexOf('?');
  const pathname = qIdx === -1 ? route : route.slice(0, qIdx);
  if (pathname !== '/explorer-3d') return false;
  if (qIdx === -1) return true;

  const rawQuery = route.slice(qIdx + 1);
  if (!rawQuery) return false;
  const search = new URLSearchParams(rawQuery);
  const seen = new Set<string>();
  for (const [key] of search.entries()) {
    if (!ALLOWED_QUERY_KEYS.has(key) || seen.has(key)) return false;
    seen.add(key);
  }
  const modelId = search.get('model');
  return Boolean(modelId && models.some((m) => m.id === modelId));
}
