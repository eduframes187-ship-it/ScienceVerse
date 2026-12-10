import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEarnedBadges,
  DAILY_DISCOVERIES,
  getDailyDiscoveryForDate,
  type SciencePassportState,
} from '../passportStore.ts';
import { ASSIGNMENTS_CATALOG } from '../../assignments/assignmentsData.ts';

test('Daily Discovery selects deterministically and uses valid non-deleted routes', () => {
  assert.ok(DAILY_DISCOVERIES.length >= 4);
  const a = getDailyDiscoveryForDate('2026-12-09');
  const b = getDailyDiscoveryForDate('2026-12-09');
  assert.equal(a.id, b.id);
  for (const item of DAILY_DISCOVERIES) {
    assert.ok(item.exploreRoute.startsWith('/'));
    assert.ok(!item.exploreRoute.startsWith('/explore?'));
  }
});

test('Passport badge unlocks evaluate accurately while preserving badge IDs and state schema', () => {
  const emptyState: SciencePassportState = {
    completedTopicSlugs: [],
    exploredModelIds: [],
    exploredScales: [],
    experiments: [],
    quizzes: [],
    dailyChallengesSolvedDates: [],
    streaksEnabled: false,
    currentStreakDays: 0,
    lastActiveDate: null,
  };
  assert.equal(computeEarnedBadges(emptyState).filter((x) => x.unlocked).length, 0);

  const activeState: SciencePassportState = {
    ...emptyState,
    exploredModelIds: ['bio-dna-3d', 'mol-benzene', 'mol-water', 'bio-cell-3d', 'phys-em-wave-3d'],
    exploredScales: ['organism', 'organ', 'cell', 'atom'],
    experiments: [{ id: 'e1', labName: 'Titration', summary: 'pH 7.00', timestamp: '2026-12-09T00:00:00Z' }],
    dailyChallengesSolvedDates: ['2026-12-09'],
    completedTopicSlugs: ['eukaryotic-cells'],
  };
  const badges = computeEarnedBadges(activeState);
  assert.equal(badges.filter((x) => x.unlocked).length, 6);
  assert.ok(badges.some((b) => b.id === 'badge-museum-curator' && b.unlocked));
});

test('Recovered standalone Assignments catalog preserves all 4 curriculum assignments', () => {
  assert.equal(ASSIGNMENTS_CATALOG.length, 4);
  const ids = ASSIGNMENTS_CATALOG.map((a) => a.id);
  assert.deepEqual(ids, ['assign-bio-1', 'assign-bio-2', 'assign-chem-1', 'assign-phys-1']);
});
