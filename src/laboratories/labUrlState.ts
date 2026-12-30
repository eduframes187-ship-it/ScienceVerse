export const VIRTUAL_LAB_DEFINITIONS = [
  { id: 'biology', label: '1. Biology Microscope Lab' },
  { id: 'chemistry', label: '2. Chemistry Titration Lab' },
  { id: 'reactions', label: '3. 3D Chemical Reaction Lab' },
  { id: 'physics', label: '4. DC Circuit Builder' },
  { id: 'optics', label: '5. 3D Optics Laboratory' },
] as const;

export type VirtualLabId = (typeof VIRTUAL_LAB_DEFINITIONS)[number]['id'];

export const DEFAULT_VIRTUAL_LAB_ID: VirtualLabId = 'biology';

const VALID_LAB_IDS = new Set<string>(VIRTUAL_LAB_DEFINITIONS.map((l) => l.id));
const ALLOWED_QUERY_KEYS = new Set(['lab']);

export interface ResolvedVirtualLabState {
  labId: VirtualLabId;
  isRequestedValid: boolean;
}

/**
 * Resolves `?lab=<id>` strictly against actual Virtual Labs definitions,
 * falling back safely to the default Biology Microscope Lab.
 */
export function resolveVirtualLabState(searchParams: URLSearchParams): ResolvedVirtualLabState {
  const rawLab = searchParams.get('lab');
  const isValid = Boolean(rawLab && VALID_LAB_IDS.has(rawLab));
  return {
    labId: isValid ? (rawLab as VirtualLabId) : DEFAULT_VIRTUAL_LAB_ID,
    isRequestedValid: isValid,
  };
}

/**
 * Builds `/labs` URLSearchParams while preserving unrelated query parameters.
 */
export function buildVirtualLabSearchParams(params: {
  existingParams?: URLSearchParams;
  labId: string;
}): URLSearchParams {
  const next = new URLSearchParams(params.existingParams);
  if (!VALID_LAB_IDS.has(params.labId)) {
    next.delete('lab');
    return next;
  }
  next.set('lab', params.labId);
  return next;
}

/**
 * Validates `/labs` routes strictly against defined virtual lab IDs.
 */
export function isValidVirtualLabRoute(route: string): boolean {
  if (!route || !route.startsWith('/labs')) return false;
  const qIdx = route.indexOf('?');
  const pathname = qIdx === -1 ? route : route.slice(0, qIdx);
  if (pathname !== '/labs') return false;
  if (qIdx === -1) return true;

  const rawQuery = route.slice(qIdx + 1);
  if (!rawQuery) return false;
  const search = new URLSearchParams(rawQuery);
  const seen = new Set<string>();
  for (const [key] of search.entries()) {
    if (!ALLOWED_QUERY_KEYS.has(key) || seen.has(key)) return false;
    seen.add(key);
  }
  const labId = search.get('lab');
  return Boolean(labId && VALID_LAB_IDS.has(labId));
}
