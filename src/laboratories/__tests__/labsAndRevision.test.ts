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
import { SCIENCE_3D_MODELS } from '../../visualisations/models3d.ts';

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
