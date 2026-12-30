import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeAcidBaseTitration,
  computeCalibratedMeasurement,
  computeCircuitBench,
  computeExtendedTitration,
  computeMicroscopeReadout,
  INDICATOR_SPECS,
  MICROSCOPE_SPECIMENS,
} from '../labEngines.ts';
import { computeNextReviewState } from '../../revision/revisionUtils.ts';
import { REVISION_FLASHCARDS } from '../../revision/flashcardsData.ts';
import { findTopic, TOPICS } from '../../data/topics.ts';
import { findTopicSummary, TOPIC_SUMMARIES } from '../../data/topicSummaries.ts';
import { TOPIC_SEARCH_TERMS } from '../../data/topicSearchMetadata.ts';
import { TOPIC_RETRIEVAL_METADATA } from '../../ai/engine/topicRetrievalMetadata.ts';
import { BIOLOGY_CATEGORIES, CHEMISTRY_CATEGORIES, PHYSICS_CATEGORIES } from '../../data/subjects.ts';
import {
  isValidScienceVerseRoute,
  normalizeScientificText,
  retrieveScienceKnowledge,
} from '../../ai/engine/knowledgeRetriever.ts';
import {
  buildVirtualLabSearchParams,
  DEFAULT_VIRTUAL_LAB_ID,
  isValidVirtualLabRoute,
  resolveVirtualLabState,
  VIRTUAL_LAB_DEFINITIONS,
} from '../labUrlState.ts';
import {
  buildExplorerSearchParams,
  isValidExplorerRoute,
  resolveExplorerModelState,
} from '../../visualisations/explorerUrlState.ts';
import { SCIENCE_3D_MODELS } from '../../visualisations/models3d.ts';
import { SCIENCE_3D_MODEL_SUMMARIES } from '../../visualisations/models3dMetadata.ts';
import { querySearchIndex, SEARCH_INDEX } from '../../data/searchIndex.ts';

test('Acid-base titration simulation hits pH 7.00 at exact equivalence point', () => {
  const eq = computeAcidBaseTitration({
    acidConcentrationM: 0.1,
    acidVolumeMl: 25,
    baseConcentrationM: 0.1,
    baseAddedMl: 25,
  });
  assert.equal(eq.pH, 7);
  assert.equal(eq.isAtEquivalence, true);

  const acidic = computeAcidBaseTitration({
    acidConcentrationM: 0.1,
    acidVolumeMl: 25,
    baseConcentrationM: 0.1,
    baseAddedMl: 0,
  });
  assert.equal(acidic.pH, 1);
  assert.equal(acidic.indicatorColor, 'Colorless (Acidic)');
});

test('Circuit bench computes series, parallel, and open-switch states accurately', () => {
  const parallel = computeCircuitBench({
    voltageV: 12,
    r1Ohm: 6,
    r2Ohm: 6,
    topology: 'parallel',
    switchClosed: true,
  });
  assert.equal(parallel.rEqOhm, 3);
  assert.equal(parallel.currentA, 4);

  const open = computeCircuitBench({
    voltageV: 12,
    r1Ohm: 6,
    r2Ohm: 6,
    topology: 'series',
    switchClosed: false,
  });
  assert.equal(open.currentA, 0);
});

test('Microscope FOV scales inversely with magnification', () => {
  const spec = MICROSCOPE_SPECIMENS[0];
  const low = computeMicroscopeReadout(10, 4, spec);
  const high = computeMicroscopeReadout(10, 40, spec);
  assert.equal(low.totalMag, 40);
  assert.equal(high.totalMag, 400);
  assert.ok(Math.abs(low.fovMm / 10 - high.fovMm) < 1e-6);
});

test('Spaced repetition advances intervals cleanly for Good/Easy and resets on Again', () => {
  const r1 = computeNextReviewState(undefined, 'good', '2026-12-09');
  assert.equal(r1.intervalDays, 1);
  const r2 = computeNextReviewState(r1, 'good', '2026-12-10');
  assert.equal(r2.intervalDays, 4);
  const reset = computeNextReviewState(r2, 'again', '2026-12-14');
  assert.equal(reset.intervalDays, 1);
  assert.equal(reset.repetitions, 0);
});

test('3D Explorer includes Biology, Chemistry, and Physics models across all categories', () => {
  assert.equal(SCIENCE_3D_MODELS.length, 19);
  const subjects = new Set(SCIENCE_3D_MODELS.map((m) => m.subject));
  assert.ok(subjects.has('biology'));
  assert.ok(subjects.has('chemistry'));
  assert.ok(subjects.has('physics'));
  for (const model of SCIENCE_3D_MODELS) {
    assert.ok(model.nodes.length >= 3);
    assert.ok(model.limitationNote.length > 10);
  }
});

test('Microscope Lab calibrates micrometer divisions across 8 biological specimens', () => {
  assert.equal(MICROSCOPE_SPECIMENS.length, 8);
  const spec = MICROSCOPE_SPECIMENS[0];
  const ro = computeMicroscopeReadout(10, 40, spec); // 400x => 450 um FOV
  assert.equal(Math.round(ro.fovUm), 450);
  const cal = computeCalibratedMeasurement(ro.fovUm, 0.5);
  assert.equal(cal.measuredUm, 225);
  assert.equal(cal.ocularTickUm, 45);
});

test('Extended weak-acid CH3COOH titration hits pH ≈ pKa at half-equivalence and basic equivalence > 8.2', () => {
  assert.equal(INDICATOR_SPECS.length, 4);
  const halfEq = computeExtendedTitration({
    acidType: 'weak-acetic',
    acidConcentrationM: 0.1,
    acidVolumeMl: 25,
    baseConcentrationM: 0.1,
    baseAddedMl: 12.5,
    indicatorId: 'phenolphthalein',
  });
  assert.ok(Math.abs(halfEq.pH - 4.74) < 0.06, `Expected pH ≈ 4.74, got ${halfEq.pH}`);

  const eq = computeExtendedTitration({
    acidType: 'weak-acetic',
    acidConcentrationM: 0.1,
    acidVolumeMl: 25,
    baseConcentrationM: 0.1,
    baseAddedMl: 25,
    indicatorId: 'phenolphthalein',
  });
  assert.ok(eq.pH > 8.2 && eq.pH < 9.2);
  assert.equal(eq.isAtEquivalence, true);
  assert.equal(eq.indicatorLabel, 'Pale Pink (Endpoint)');
});

test('Expanded lessons (25) and Revision flashcards (36) maintain strict schema, route, and quiz integrity', () => {
  const bio = TOPICS.filter((t) => t.subject === 'biology');
  const chem = TOPICS.filter((t) => t.subject === 'chemistry');
  const phys = TOPICS.filter((t) => t.subject === 'physics');
  assert.ok(bio.length >= 7, `Expected >= 7 bio lessons, got ${bio.length}`);
  assert.ok(chem.length >= 7, `Expected >= 7 chem lessons, got ${chem.length}`);
  assert.ok(phys.length >= 7, `Expected >= 7 phys lessons, got ${phys.length}`);
  assert.equal(TOPICS.length, 25);

  const ids = new Set(TOPICS.map((t) => t.id));
  const slugs = new Set(TOPICS.map((t) => t.slug));
  assert.equal(ids.size, TOPICS.length, 'Duplicate lesson IDs detected');
  assert.equal(slugs.size, TOPICS.length, 'Duplicate lesson slugs detected');

  const validCategoryIds = new Set([
    ...BIOLOGY_CATEGORIES.map((c) => `biology:${c.id}`),
    ...CHEMISTRY_CATEGORIES.map((c) => `chemistry:${c.id}`),
    ...PHYSICS_CATEGORIES.map((c) => `physics:${c.id}`),
  ]);

  for (const t of TOPICS) {
    assert.ok(validCategoryIds.has(`${t.subject}:${t.categoryId}`), `Invalid category ${t.categoryId} on ${t.id}`);
    assert.ok(t.learningObjectives.length >= 2);
    assert.ok(t.explanation.length >= 2);
    assert.ok(t.keyDefinitions.length >= 1);
    assert.ok(t.keyTakeaways.length >= 2);
    for (const relSlug of t.relatedSlugs) {
      assert.ok(slugs.has(relSlug), `Broken relatedSlug "${relSlug}" in ${t.id}`);
    }
    if (t.relatedResources) {
      for (const res of t.relatedResources) {
        assert.ok(isValidScienceVerseRoute(res.route), `Invalid resource route "${res.route}" in ${t.id}`);
      }
    }
    if (t.checkQuiz) {
      for (const q of t.checkQuiz) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid quiz answer key in ${t.id}`);
        assert.ok(q.explanation.length > 5);
      }
    }
  }

  assert.ok(REVISION_FLASHCARDS.length >= 30);
  assert.equal(REVISION_FLASHCARDS.length, 36);
  const fcIds = new Set(REVISION_FLASHCARDS.map((f) => f.id));
  assert.equal(fcIds.size, REVISION_FLASHCARDS.length, 'Duplicate flashcard IDs detected');
  for (const originalId of [
    'fc-bio-1', 'fc-bio-2', 'fc-bio-3',
    'fc-chem-1', 'fc-chem-2', 'fc-chem-3',
    'fc-phys-1', 'fc-phys-2', 'fc-phys-3',
  ]) {
    assert.ok(fcIds.has(originalId), `Original flashcard ID ${originalId} missing`);
  }
  assert.equal(REVISION_FLASHCARDS.filter((f) => f.subject === 'biology').length, 12);
  assert.equal(REVISION_FLASHCARDS.filter((f) => f.subject === 'chemistry').length, 12);
  assert.equal(REVISION_FLASHCARDS.filter((f) => f.subject === 'physics').length, 12);
});

test('Phase 5 Subgroup 2B: 3D Explorer and Virtual Labs deep-link resolution, preservation & search links', () => {
  // 1. 3D Explorer valid, invalid, missing, and query-preserving resolution
  for (const model of SCIENCE_3D_MODELS) {
    const resolved = resolveExplorerModelState(new URLSearchParams(`model=${model.id}`), SCIENCE_3D_MODELS);
    assert.equal(resolved.isRequestedValid, true);
    assert.equal(resolved.model.id, model.id);
    assert.equal(isValidExplorerRoute(`/explorer-3d?model=${model.id}`, SCIENCE_3D_MODELS), true);
  }

  const missingModel = resolveExplorerModelState(new URLSearchParams(''), SCIENCE_3D_MODELS);
  assert.equal(missingModel.isRequestedValid, false);
  assert.equal(missingModel.model.id, SCIENCE_3D_MODELS[0].id);

  const badModel = resolveExplorerModelState(new URLSearchParams('model=unknown-model'), SCIENCE_3D_MODELS);
  assert.equal(badModel.isRequestedValid, false);
  assert.equal(badModel.model.id, SCIENCE_3D_MODELS[0].id);
  assert.equal(isValidExplorerRoute('/explorer-3d?model=unknown-model', SCIENCE_3D_MODELS), false);
  assert.equal(isValidExplorerRoute('/explorer-3d?model=mol-benzene&evil=1', SCIENCE_3D_MODELS), false);

  const preservedModelParams = buildExplorerSearchParams({
    existingParams: new URLSearchParams('utm_source=guide&model=mol-water'),
    modelId: 'phys-em-wave-3d',
    models: SCIENCE_3D_MODELS,
  });
  assert.equal(preservedModelParams.get('utm_source'), 'guide');
  assert.equal(preservedModelParams.get('model'), 'phys-em-wave-3d');

  // 2. Virtual Labs: every defined lab ID resolves, invalid/missing falls back, and Search links match
  assert.equal(VIRTUAL_LAB_DEFINITIONS.length, 5);
  for (const lab of VIRTUAL_LAB_DEFINITIONS) {
    const resolved = resolveVirtualLabState(new URLSearchParams(`lab=${lab.id}`));
    assert.equal(resolved.isRequestedValid, true);
    assert.equal(resolved.labId, lab.id);
    assert.equal(isValidVirtualLabRoute(`/labs?lab=${lab.id}`), true);
  }

  const missingLab = resolveVirtualLabState(new URLSearchParams(''));
  assert.equal(missingLab.isRequestedValid, false);
  assert.equal(missingLab.labId, DEFAULT_VIRTUAL_LAB_ID);

  const badLab = resolveVirtualLabState(new URLSearchParams('lab=not-a-lab'));
  assert.equal(badLab.isRequestedValid, false);
  assert.equal(badLab.labId, DEFAULT_VIRTUAL_LAB_ID);
  assert.equal(isValidVirtualLabRoute('/labs?lab=not-a-lab'), false);
  assert.equal(isValidVirtualLabRoute('/labs?lab=chemistry&extra=1'), false);

  const preservedLabParams = buildVirtualLabSearchParams({
    existingParams: new URLSearchParams('ref=topic&lab=biology'),
    labId: 'optics',
  });
  assert.equal(preservedLabParams.get('ref'), 'topic');
  assert.equal(preservedLabParams.get('lab'), 'optics');

  // Search index entries point to specific /labs?lab=... routes and valid 3D Explorer routes
  const bioLabEntry = SEARCH_INDEX.find((e) => e.id === 'exp-labs-bio-microscope');
  const chemLabEntry = SEARCH_INDEX.find((e) => e.id === 'exp-labs-chem-titration');
  const physLabEntry = SEARCH_INDEX.find((e) => e.id === 'exp-labs-phys-circuit');
  assert.equal(bioLabEntry?.route, '/labs?lab=biology');
  assert.equal(chemLabEntry?.route, '/labs?lab=chemistry');
  assert.equal(physLabEntry?.route, '/labs?lab=physics');
  assert.ok(isValidScienceVerseRoute(bioLabEntry!.route));
  assert.ok(isValidScienceVerseRoute(chemLabEntry!.route));
  assert.ok(isValidScienceVerseRoute(physLabEntry!.route));
});

test('Phase 5 Subgroup 3B-1: TOPIC_SUMMARIES parity and decoupled initial-route imports', () => {
  assert.equal(TOPIC_SUMMARIES.length, 25);
  assert.equal(TOPIC_SUMMARIES.length, TOPICS.length);

  const summaryIds = new Set(TOPIC_SUMMARIES.map((s) => s.id));
  const summarySlugs = new Set(TOPIC_SUMMARIES.map((s) => s.slug));
  assert.equal(summaryIds.size, TOPIC_SUMMARIES.length, 'Duplicate topic summary IDs detected');
  assert.equal(summarySlugs.size, TOPIC_SUMMARIES.length, 'Duplicate topic summary slugs detected');

  for (const fullTopic of TOPICS) {
    const matching = TOPIC_SUMMARIES.filter((s) => s.id === fullTopic.id);
    assert.equal(matching.length, 1, `Expected exactly one summary for topic ${fullTopic.id}`);
    const summary = matching[0];
    assert.equal(summary.slug, fullTopic.slug);
    assert.equal(summary.subject, fullTopic.subject);
    assert.equal(summary.categoryId, fullTopic.categoryId);
    assert.equal(summary.categoryName, fullTopic.categoryName);
    assert.equal(summary.title, fullTopic.title);
    assert.equal(summary.summary, fullTopic.summary);
    assert.equal(summary.difficulty, fullTopic.difficulty);
    assert.equal(summary.readingMinutes, fullTopic.readingMinutes);
    assert.equal(Boolean(summary.popular), Boolean(fullTopic.popular));

    const foundSummary = findTopicSummary(fullTopic.subject, fullTopic.slug);
    const foundFull = findTopic(fullTopic.subject, fullTopic.slug);
    assert.equal(foundSummary?.id, foundFull?.id);
  }

  assert.equal(findTopicSummary('physics', 'does-not-exist'), undefined);
  assert.equal(findTopicSummary('chemistry', 'prokaryotic-and-eukaryotic-cells'), undefined);

  // Verify topicSummaries.ts carries only lightweight metadata (no full prose/examples/quizzes/topics imports)
  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  const summariesSrc = fs.readFileSync(path.join(rootDir, 'src', 'data', 'topicSummaries.ts'), 'utf8');
  assert.doesNotMatch(summariesSrc, /\bimport\b[^\n]*\btopics(?:Expansion)?\b/);
  assert.doesNotMatch(summariesSrc, /\b(?:explanation|workedExamples|commonMisconceptions|checkQuiz)\s*:/);

  for (const initialFile of [
    'src/pages/HomePage.tsx',
    'src/seo/seoConfig.ts',
    'src/subjects/biology/BiologyDashboard.tsx',
    'src/subjects/chemistry/ChemistryDashboard.tsx',
    'src/subjects/physics/PhysicsDashboard.tsx',
  ]) {
    const content = fs.readFileSync(path.join(rootDir, initialFile), 'utf8');
    assert.doesNotMatch(
      content,
      /\bimport\b[^\n]*\bdata\/topics(?:\.ts)?['"]/,
      `${initialFile} must import topicSummaries instead of full topics.ts`,
    );
  }
});

test('Phase 5 Subgroup 3B-2: SCIENCE_3D_MODEL_SUMMARIES parity with SCIENCE_3D_MODELS & decoupled consumers', () => {
  assert.equal(SCIENCE_3D_MODEL_SUMMARIES.length, 19);
  assert.equal(SCIENCE_3D_MODEL_SUMMARIES.length, SCIENCE_3D_MODELS.length);

  const ids = new Set(SCIENCE_3D_MODEL_SUMMARIES.map((m) => m.id));
  assert.equal(ids.size, SCIENCE_3D_MODEL_SUMMARIES.length, 'Duplicate 3D model summary IDs detected');

  for (const full of SCIENCE_3D_MODELS) {
    const matches = SCIENCE_3D_MODEL_SUMMARIES.filter((m) => m.id === full.id);
    assert.equal(matches.length, 1, `Expected exactly one metadata entry for 3D model ${full.id}`);
    const summary = matches[0];
    assert.equal(summary.name, full.name);
    assert.equal(summary.subject, full.subject);
    assert.equal(summary.category, full.category);
    assert.equal(summary.formulaOrSubtitle, full.formulaOrSubtitle);
    assert.equal(summary.description, full.description);
    assert.equal(isValidExplorerRoute(`/explorer-3d?model=${summary.id}`, SCIENCE_3D_MODEL_SUMMARIES), true);
  }

  assert.equal(isValidExplorerRoute('/explorer-3d?model=nonexistent-model', SCIENCE_3D_MODEL_SUMMARIES), false);
  assert.equal(isValidExplorerRoute('/explorer-3d?model=mol-benzene&extra=1', SCIENCE_3D_MODEL_SUMMARIES), false);

  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  for (const relPath of [
    'src/visualisations/models3dMetadata.ts',
    'src/data/searchIndex.ts',
    'src/ai/engine/knowledgeRetriever.ts',
    'src/passport/PassportPage.tsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.doesNotMatch(
      src,
      /\bimport\b[^\n]*visualisations\/models3d(?:\.ts)?['"]|\bimport\b[^\n]*['"]\.\/models3d(?:\.ts)?['"]/,
      `${relPath} must use models3dMetadata instead of full models3d.ts`,
    );
  }
});

test('Phase 5 Subgroup 3C-6: Decoupled topic search & AI retrieval metadata parity, import boundaries & coverage', () => {
  assert.equal(TOPICS.length, 25);
  assert.equal(Object.keys(TOPIC_SEARCH_TERMS).length, 25);
  assert.equal(Object.keys(TOPIC_RETRIEVAL_METADATA).length, 25);

  const topicSearchEntries = SEARCH_INDEX.filter((e) => e.kind === 'Topic');
  assert.equal(topicSearchEntries.length, 25);
  assert.equal(new Set(topicSearchEntries.map((e) => e.id)).size, 25);
  assert.equal(new Set(topicSearchEntries.map((e) => e.route)).size, 25);

  for (const fullTopic of TOPICS) {
    // 1. Search terms & index discoverability parity
    assert.deepEqual(
      TOPIC_SEARCH_TERMS[fullTopic.id],
      fullTopic.keyDefinitions.map((d) => d.term),
      `Mismatch in TOPIC_SEARCH_TERMS for ${fullTopic.id}`,
    );
    const searchEntry = topicSearchEntries.find((e) => e.id === `topic-${fullTopic.id}`);
    assert.ok(searchEntry, `Missing SEARCH_INDEX entry for ${fullTopic.id}`);
    assert.equal(searchEntry.subject, fullTopic.subject);
    assert.equal(searchEntry.route, `/topic/${fullTopic.subject}/${fullTopic.slug}`);
    assert.equal(isValidScienceVerseRoute(searchEntry.route), true);

    const searchMatches = querySearchIndex(fullTopic.title, fullTopic.subject, 'Topic');
    assert.ok(
      searchMatches.some((m) => m.route === searchEntry.route),
      `querySearchIndex failed to discover ${fullTopic.title}`,
    );

    // 2. AI retrieval metadata parity (definitions, equations, modelNote, explanation vocabulary)
    const meta = TOPIC_RETRIEVAL_METADATA[fullTopic.id];
    assert.ok(meta, `Missing TOPIC_RETRIEVAL_METADATA for ${fullTopic.id}`);
    assert.deepEqual(meta.keyDefinitions, fullTopic.keyDefinitions);
    assert.deepEqual(
      meta.equations,
      fullTopic.equations.slice(0, 2).map((eq) => `${eq.label}: ${eq.formula} (${eq.units})`),
    );
    assert.equal(meta.modelNote, fullTopic.modelNote);

    const stop = new Set([
      'been', 'being', 'have', 'with', 'that', 'from', 'into', 'this', 'they',
      'when', 'than', 'each', 'both', 'which', 'their', 'where', 'about',
      'what', 'explain', 'tell', 'give', 'show', 'please', 'find', 'calculate',
      'compute', 'solve', 'define',
    ]);
    const metaTokens = new Set(meta.explanationKeywords.split(/\s+/).filter(Boolean));
    const expectedRawWords = normalizeScientificText(fullTopic.explanation.join(' '))
      .split(/[^a-z0-9+]+/)
      .filter((w) => w.length >= 4 && !stop.has(w));
    for (const w of expectedRawWords) {
      assert.ok(metaTokens.has(w), `Missing explanation keyword "${w}" in AI metadata for ${fullTopic.id}`);
    }

    // 3. Full lesson prose/quizzes still resolve cleanly when opening TopicPage
    const resolvedFull = findTopic(fullTopic.subject, fullTopic.slug);
    assert.ok(resolvedFull && resolvedFull.explanation.length >= 2);
  }

  // 4. Keyword search & alias retrieval across Biology, Chemistry & Physics
  assert.ok(querySearchIndex('Endosymbiosis', 'biology', 'Topic').some((e) => e.route === '/topic/biology/prokaryotic-and-eukaryotic-cells'));
  assert.ok(querySearchIndex('Stoichiometry', 'chemistry', 'Topic').some((e) => e.route === '/topic/chemistry/stoichiometry-and-the-mole'));
  assert.ok(querySearchIndex('SUVAT', 'physics', 'Topic').some((e) => e.route === '/topic/physics/units-measurement-and-kinematics'));

  const bioAi = retrieveScienceKnowledge('Explain semi-conservative DNA replication and codons', 'biology', 4);
  assert.ok(bioAi.some((h) => h.route === '/topic/biology/dna-replication-and-protein-synthesis'));

  const chemAi = retrieveScienceKnowledge('Explain Brønsted-Lowry proton transfer and pH scale', 'chemistry', 4);
  assert.ok(chemAi.some((h) => h.route === '/topic/chemistry/acids-bases-and-ph'));

  const physAi = retrieveScienceKnowledge('Explain Faraday-Lenz electromagnetic induction laws and Lorentz force', 'physics', 4);
  assert.ok(physAi.some((h) => h.route === '/topic/physics/magnetism-and-electromagnetic-induction'));

  // 5. Strict import boundary: search & AI retrieval never import topics.ts or topicsExpansion.ts
  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  for (const relPath of [
    'src/data/topicSearchMetadata.ts',
    'src/ai/engine/topicRetrievalMetadata.ts',
    'src/data/searchIndex.ts',
    'src/ai/engine/knowledgeRetriever.ts',
    'src/ai/engine/scienceScopeGuard.ts',
    'src/ai/engine/responseComposer.ts',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.doesNotMatch(
      src,
      /\bimport\b[^\n]*(?:data\/topics|\/topics(?:\.ts)?['"]|topicsExpansion)/,
      `${relPath} must not import full topics.ts or topicsExpansion.ts`,
    );
  }
});
