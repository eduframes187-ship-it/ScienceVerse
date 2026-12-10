export type AtlasPathwayStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Exploration Completed'
  | 'Assessment Completed';

export interface AtlasProgressState {
  visitedReactionStepsByPathway: Record<string, string[]>;
  explorationCompletedIds: string[];
  assessmentScores: Record<string, { score: number; total: number; completedAt: string }>;
  favouriteIds: string[];
  recentIds: string[];
}

const ATLAS_PROGRESS_KEY = 'scienceverse.pathwayAtlas.v1';

const DEFAULT_ATLAS_PROGRESS: AtlasProgressState = {
  visitedReactionStepsByPathway: {},
  explorationCompletedIds: [],
  assessmentScores: {},
  favouriteIds: [],
  recentIds: [],
};

export function readAtlasProgress(): AtlasProgressState {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_ATLAS_PROGRESS };
    const raw = localStorage.getItem(ATLAS_PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_ATLAS_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<AtlasProgressState>;
    return {
      visitedReactionStepsByPathway:
        parsed.visitedReactionStepsByPathway && typeof parsed.visitedReactionStepsByPathway === 'object'
          ? parsed.visitedReactionStepsByPathway
          : {},
      explorationCompletedIds: Array.isArray(parsed.explorationCompletedIds) ? parsed.explorationCompletedIds : [],
      assessmentScores:
        parsed.assessmentScores && typeof parsed.assessmentScores === 'object' ? parsed.assessmentScores : {},
      favouriteIds: Array.isArray(parsed.favouriteIds) ? parsed.favouriteIds : [],
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [],
    };
  } catch {
    return { ...DEFAULT_ATLAS_PROGRESS };
  }
}

export function writeAtlasProgress(next: AtlasProgressState): AtlasProgressState {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ATLAS_PROGRESS_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function getAtlasPathwayStatus(state: AtlasProgressState, pathwayId: string): AtlasPathwayStatus {
  if (state.assessmentScores[pathwayId]) {
    return 'Assessment Completed';
  }
  if (state.explorationCompletedIds.includes(pathwayId)) {
    return 'Exploration Completed';
  }
  const visited = state.visitedReactionStepsByPathway[pathwayId];
  if (visited && visited.length > 0) {
    return 'In Progress';
  }
  return 'Not Started';
}

export function recordAtlasPathwayOpened(state: AtlasProgressState, pathwayId: string): AtlasProgressState {
  const deduped = [pathwayId, ...state.recentIds.filter((id) => id !== pathwayId)].slice(0, 8);
  return writeAtlasProgress({
    ...state,
    recentIds: deduped,
  });
}

export function recordAtlasReactionVisited(
  state: AtlasProgressState,
  pathwayId: string,
  reactionId: string,
  totalReactions: number,
): AtlasProgressState {
  const existing = state.visitedReactionStepsByPathway[pathwayId] ?? [];
  const nextVisited = existing.includes(reactionId) ? existing : [...existing, reactionId];
  const explorationDone =
    totalReactions > 0 && nextVisited.length >= totalReactions && !state.explorationCompletedIds.includes(pathwayId)
      ? [...state.explorationCompletedIds, pathwayId]
      : state.explorationCompletedIds;

  return writeAtlasProgress({
    ...state,
    visitedReactionStepsByPathway: {
      ...state.visitedReactionStepsByPathway,
      [pathwayId]: nextVisited,
    },
    explorationCompletedIds: explorationDone,
  });
}

export function markAtlasExplorationCompleted(state: AtlasProgressState, pathwayId: string): AtlasProgressState {
  if (state.explorationCompletedIds.includes(pathwayId)) return state;
  return writeAtlasProgress({
    ...state,
    explorationCompletedIds: [...state.explorationCompletedIds, pathwayId],
  });
}

export function recordAtlasAssessmentCompleted(
  state: AtlasProgressState,
  pathwayId: string,
  score: number,
  total: number,
): AtlasProgressState {
  return writeAtlasProgress({
    ...state,
    explorationCompletedIds: state.explorationCompletedIds.includes(pathwayId)
      ? state.explorationCompletedIds
      : [...state.explorationCompletedIds, pathwayId],
    assessmentScores: {
      ...state.assessmentScores,
      [pathwayId]: {
        score,
        total,
        completedAt: new Date().toISOString(),
      },
    },
  });
}

export function toggleAtlasFavourite(state: AtlasProgressState, pathwayId: string): AtlasProgressState {
  const exists = state.favouriteIds.includes(pathwayId);
  const nextFavs = exists
    ? state.favouriteIds.filter((id) => id !== pathwayId)
    : [...state.favouriteIds, pathwayId];
  return writeAtlasProgress({
    ...state,
    favouriteIds: nextFavs,
  });
}

export function resetAtlasProgress(): AtlasProgressState {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ATLAS_PROGRESS_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
  return { ...DEFAULT_ATLAS_PROGRESS };
}
