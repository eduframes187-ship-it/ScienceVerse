import test from 'node:test';
import assert from 'node:assert/strict';
import { SCIENTIFIC_SCALES } from '../scaleHierarchy.ts';
import { CONCEPT_GRAPH_EDGES, CONCEPT_GRAPH_NODES } from '../conceptGraph.ts';
import { SCIENCE_TIMELINE } from '../timelineData.ts';
import {
  computeEarnedBadges,
  DAILY_DISCOVERIES,
  getDailyDiscoveryForDate,
  type SciencePassportState,
} from '../passportStore.ts';
import { buildOfflineStudyPackHtml, escapeHtml, type OfflineStudySheet } from '../offlineManager.ts';
import { MUSEUM_EXHIBITS, MUSEUM_ZONES } from '../museum/museumExhibitsData.ts';

test('Inside the Science includes all 7 ordered scales from Organism to Atom', () => {
  assert.deepEqual(
    SCIENTIFIC_SCALES.map((s) => s.id),
    ['organism', 'organ', 'tissue', 'cell', 'organelle', 'molecule', 'atom'],
  );
  for (let i = 1; i < SCIENTIFIC_SCALES.length; i++) {
    assert.ok(SCIENTIFIC_SCALES[i].exponentMeters <= SCIENTIFIC_SCALES[i - 1].exponentMeters);
  }
});

test('Concept Universe graph has valid node references for every edge and valid routes', () => {
  const ids = new Set(CONCEPT_GRAPH_NODES.map((n) => n.id));
  for (const node of CONCEPT_GRAPH_NODES) {
    assert.ok(node.route.startsWith('/'));
    assert.ok(node.summary.length > 10);
  }
  for (const edge of CONCEPT_GRAPH_EDGES) {
    assert.ok(ids.has(edge.from), `Missing edge source: ${edge.from}`);
    assert.ok(ids.has(edge.to), `Missing edge target: ${edge.to}`);
  }
});

test('Science Timeline events are chronologically ordered with verified related routes', () => {
  assert.ok(SCIENCE_TIMELINE.length >= 8);
  for (let i = 1; i < SCIENCE_TIMELINE.length; i++) {
    assert.ok(SCIENCE_TIMELINE[i].year >= SCIENCE_TIMELINE[i - 1].year);
    assert.ok(SCIENCE_TIMELINE[i].relatedRoute.startsWith('/'));
  }
});

test('Daily Discovery selects deterministically and Passport badge unlocks evaluate accurately', () => {
  assert.ok(DAILY_DISCOVERIES.length >= 4);
  const a = getDailyDiscoveryForDate('2026-12-09');
  const b = getDailyDiscoveryForDate('2026-12-09');
  assert.equal(a.id, b.id);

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
  assert.equal(computeEarnedBadges(activeState).filter((x) => x.unlocked).length, 6);
});

test('Offline HTML study pack escapes HTML entities cleanly and includes selected study sheets', () => {
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  const sampleSheets: OfflineStudySheet[] = [
    {
      id: 'sheet-cell',
      subject: 'biology',
      kind: 'Summary',
      topicTag: 'Cell Biology',
      title: 'Eukaryotic Organelles & Bioenergetics',
      summary: 'Key structures of nucleus, mitochondria, and chloroplasts.',
      bulletPoints: ['Mitochondria synthesize ATP via oxidative phosphorylation.'],
    },
  ];
  const html = buildOfflineStudyPackHtml(sampleSheets);
  assert.ok(html.includes('SCIENCEVERSE — Offline Study Pack'));
  assert.ok(html.includes(escapeHtml(sampleSheets[0].title)));
});

test('3D Science Exhibit Museum covers all 7 halls and valid interactive routes', () => {
  assert.deepEqual(
    MUSEUM_ZONES.map((z) => z.id),
    ['atrium', 'biology', 'chemistry', 'physics', 'astronomy', 'earth', 'history'],
  );
  const zoneIds = new Set(MUSEUM_ZONES.map((z) => z.id));
  assert.ok(MUSEUM_EXHIBITS.length >= 10);
  for (const ex of MUSEUM_EXHIBITS) {
    assert.ok(zoneIds.has(ex.zoneId), `Invalid zoneId: ${ex.zoneId}`);
    assert.ok(ex.targetRoute.startsWith('/'), `Invalid route: ${ex.targetRoute}`);
  }
});
