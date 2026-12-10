import assert from 'node:assert/strict';
import test from 'node:test';
import { balanceChemicalEquation, VERIFIED_REACTIONS } from '../reactionBalancer.ts';
import { BIOLOGICAL_PATHWAYS } from '../biologicalPathwaysData.ts';
import {
  computeSnellsRefraction,
  simulateFreeFall,
  simulatePendulumAndShm,
  simulateProjectile,
  simulateWave,
} from '../physicsSimEngines.ts';
import { analyzeEducationalCircuit } from '../circuitEngine.ts';
import { ADVANCED_PATHWAYS } from '../pathways/pathwayCatalog.ts';
import { computePathwayExpansionProgress } from '../pathways/learning/pathwayTracker.ts';
import {
  buildAtlasAssessmentSuite,
  getPathwayVisualMode,
  getRelatedPathways,
  searchAtlasPathways,
} from '../pathways/learning/pathwayAtlasEngine.ts';
import {
  getAtlasPathwayStatus,
  markAtlasExplorationCompleted,
  readAtlasProgress,
  recordAtlasAssessmentCompleted,
  recordAtlasReactionVisited,
} from '../pathways/learning/pathwayProgressStore.ts';
import { CELLULAR_RESPIRATION_PATHWAY } from '../pathways/cellularRespirationData.ts';
import { CIRCUIT_EXPERIMENTS, solveMixedCircuitLab } from '../circuits/circuitLabEngine.ts';
import {
  CHEMICAL_SUBSTANCES,
  lookupValidatedMixture,
  VALIDATED_MIXTURES,
} from '../reactions/reactionLabDatabase.ts';
import {
  FREE_LAB_EXPERIMENTS,
  solveFreePlacementCircuit,
  type CircuitWire,
  type PlacedCircuitComponent,
} from '../circuits/freeCircuitSolver.ts';
import {
  GUIDED_OPTICS_EXPERIMENTS,
  simulateOpticsBench,
} from '../optics/opticsEngine.ts';

test('Chemical equation balancer solves standard and parenthesized reactions', () => {
  const ironSteam = balanceChemicalEquation('Fe + H2O -> Fe3O4 + H2');
  assert.equal(ironSteam.ok, true);
  if (ironSteam.ok) {
    assert.equal(ironSteam.balancedEquation, '3 Fe + 4 H2O -> Fe3O4 + 4 H2');
    for (const row of ironSteam.atomCounts) {
      assert.equal(row.reactantsCount, row.productsCount);
    }
  }

  const precip = balanceChemicalEquation('Pb(NO3)2 + KI -> PbI2 + KNO3');
  assert.equal(precip.ok, true);
  if (precip.ok) {
    assert.equal(precip.balancedEquation, 'Pb(NO3)2 + 2 KI -> PbI2 + 2 KNO3');
  }

  for (const ex of VERIFIED_REACTIONS) {
    const res = balanceChemicalEquation(ex.unbalanced);
    assert.equal(res.ok, true, `Failed balancing ${ex.title}`);
    if (res.ok) {
      assert.equal(res.balancedEquation, ex.balanced);
    }
  }
});

test('Chemical equation balancer rejects impossible or unsupported equations', () => {
  const mismatch = balanceChemicalEquation('H2 + O2 -> CO2');
  assert.equal(mismatch.ok, false);

  const charged = balanceChemicalEquation('Fe2+ -> Fe3+');
  assert.equal(charged.ok, false);
});

test('Biological Pathway Explorer includes all 8 required pathways', () => {
  assert.equal(BIOLOGICAL_PATHWAYS.length, 8);
  for (const p of BIOLOGICAL_PATHWAYS) {
    assert.ok(p.steps.length >= 3);
    assert.ok(p.simplificationNote.length > 10);
  }
});

test('Physics simulation engines compute accurate projectile, wave, and optics values', () => {
  const proj = simulateProjectile(20, 45);
  assert.ok(Math.abs(proj.range - 40.79) < 0.1);
  assert.ok(Math.abs(proj.maxHeight - 10.2) < 0.1);

  const fall = simulateFreeFall(19.6133);
  assert.ok(Math.abs(fall.impactTime - 2.0) < 0.02);

  const shm = simulatePendulumAndShm(0.9936, 10);
  assert.ok(Math.abs(shm.period - 2.0) < 0.02);

  const wave = simulateWave(1, 5, 2);
  assert.equal(wave.speed, 10);

  const tir = computeSnellsRefraction(1.5, 1.0, 60);
  assert.equal(tir.totalInternalReflection, true);
});

test('Circuit builder flags open switch, reverse LED, and DC series capacitor accurately', () => {
  const cap = analyzeEducationalCircuit({
    batteryV: 9,
    switchClosed: true,
    topology: 'series',
    ledForwardBiased: true,
    components: [
      { id: '1', kind: 'resistor', label: 'R1', resistanceOhm: 100 },
      { id: '2', kind: 'capacitor', label: 'C1', resistanceOhm: 0 },
    ],
  });
  assert.equal(cap.totalCurrentA, 0);
  assert.ok(cap.warnings.length > 0);

  const revLed = analyzeEducationalCircuit({
    batteryV: 9,
    switchClosed: true,
    topology: 'series',
    ledForwardBiased: false,
    components: [{ id: '1', kind: 'led', label: 'LED', resistanceOhm: 220 }],
  });
  assert.equal(revLed.totalCurrentA, 0);
  assert.ok(revLed.warnings.length > 0);

  const par = analyzeEducationalCircuit({
    batteryV: 12,
    switchClosed: true,
    topology: 'parallel',
    ledForwardBiased: true,
    components: [
      { id: '1', kind: 'resistor', label: 'R1', resistanceOhm: 6 },
      { id: '2', kind: 'resistor', label: 'R2', resistanceOhm: 6 },
    ],
  });
  assert.equal(par.equivalentResistanceOhm, 3);
  assert.equal(par.totalCurrentA, 4);
});

test('Cellular Respiration 3D showcase covers all 5 stages, validated intermediates, Complexes I-IV, and ATP synthase', () => {
  assert.equal(CELLULAR_RESPIRATION_PATHWAY.stages.length, 5);
  assert.ok(CELLULAR_RESPIRATION_PATHWAY.atpAccounting && CELLULAR_RESPIRATION_PATHWAY.atpAccounting.length >= 4);
  assert.ok(CELLULAR_RESPIRATION_PATHWAY.atpYieldSummary.includes('30–32 ATP'));

  const metIds = new Set(CELLULAR_RESPIRATION_PATHWAY.metabolites.map((m) => m.id));
  const requiredMetabolites = [
    'glc', 'g6p', 'f6p', 'fbp', 'dhap', 'g3p', 'bpg13', 'pg3', 'pg2', 'pep', 'pyr',
    'accoa', 'cit', 'icit', 'akg', 'scoa', 'succ', 'fum', 'mal', 'oaa',
    'coq', 'cytc', 'o2', 'h2o',
  ];
  for (const id of requiredMetabolites) {
    assert.ok(metIds.has(id), `Missing metabolite: ${id}`);
  }

  const enzIds = new Set(CELLULAR_RESPIRATION_PATHWAY.enzymes.map((e) => e.id));
  for (const id of ['enz-c1', 'enz-c2', 'enz-c3', 'enz-c4', 'enz-atpsynth', 'enz-pdh']) {
    assert.ok(enzIds.has(id), `Missing respiratory complex/enzyme: ${id}`);
  }
});

test('All 39 canonical 3D pathways (+ integrated Respiration showcase) maintain valid biochemical cross-references and learning requirements', () => {
  assert.equal(ADVANCED_PATHWAYS.length, 40);
  const progress = computePathwayExpansionProgress(ADVANCED_PATHWAYS);
  assert.equal(progress.totalCanonical, 39);
  assert.equal(progress.completedCount, 39);
  assert.equal(progress.byCategory.length, 7);

  const seenIds = new Set<string>();
  const seenNumbers = new Set<number>();

  for (const p of ADVANCED_PATHWAYS) {
    assert.ok(!seenIds.has(p.id), `Duplicate pathway id: ${p.id}`);
    seenIds.add(p.id);
    assert.ok(!seenNumbers.has(p.catalogNumber), `Duplicate catalogNumber: ${p.catalogNumber}`);
    seenNumbers.add(p.catalogNumber);
    assert.ok(p.stages.length >= 1, `${p.id}: expected >= 1 stage`);
    assert.ok(p.reactions.length >= 2, `${p.id}: expected >= 2 reactions`);
    assert.ok(p.inputsSummary.length >= 1 && p.outputsSummary.length >= 1, `${p.id}: missing inputs/outputs`);
    assert.ok(p.regulationSummary.length >= 1 && p.clinicalRelevance.length >= 1, `${p.id}: missing regulation/clinical`);
    assert.ok(p.commonMisconceptions.length >= 1, `${p.id}: missing misconceptions`);
    assert.ok(p.visualReference.keyVisualCues.length >= 1, `${p.id}: missing visual reference cues`);
    assert.ok(p.quizQuestions.length >= 1, `${p.id}: missing quiz questions`);
    for (const q of p.quizQuestions) {
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${p.id}: invalid quiz index in ${q.id}`);
    }
    assert.ok(p.simplificationScope.length > 20, `${p.id}: missing simplificationScope`);
    assert.ok(p.references.length >= 1, `${p.id}: missing scientific references`);

    const compIds = new Set(p.compartments.map((c) => c.id));
    const stageIds = new Set(p.stages.map((s) => s.id));
    const metIds = new Set(p.metabolites.map((m) => m.id));
    const enzIds = new Set(p.enzymes.map((e) => e.id));

    for (const m of p.metabolites) {
      assert.ok(compIds.has(m.compartmentId), `${p.id}: metabolite ${m.id} invalid compartment ${m.compartmentId}`);
      assert.ok(stageIds.has(m.stageId), `${p.id}: metabolite ${m.id} invalid stage ${m.stageId}`);
    }
    for (const e of p.enzymes) {
      assert.ok(compIds.has(e.compartmentId), `${p.id}: enzyme ${e.id} invalid compartment ${e.compartmentId}`);
      assert.ok(stageIds.has(e.stageId), `${p.id}: enzyme ${e.id} invalid stage ${e.stageId}`);
    }
    for (const r of p.reactions) {
      assert.ok(r.level1Overview.length > 10 && r.level4Educational.length > 10, `${p.id}: reaction ${r.id} missing level depth`);
      assert.ok(stageIds.has(r.stageId), `${p.id}: reaction ${r.id} invalid stage ${r.stageId}`);
      assert.ok(enzIds.has(r.enzymeId), `${p.id}: reaction ${r.id} invalid enzyme ${r.enzymeId}`);
      for (const rid of r.reactantIds) {
        assert.ok(metIds.has(rid), `${p.id}: reaction ${r.id} invalid reactant ${rid}`);
      }
      for (const pid of r.productIds) {
        assert.ok(metIds.has(pid), `${p.id}: reaction ${r.id} invalid product ${pid}`);
      }
    }
  }
});

test('Virtual Physics Circuit Lab solves 12 experiments including Mixed KCL/KVL, RC Charging/Discharging, and Short Protection', () => {
  assert.equal(CIRCUIT_EXPERIMENTS.length, 12);

  // Mixed Series-Parallel (100 || (200 || 200)) at 10 V => R_eq = 200 Ohm, I = 0.05 A
  const mixedExp = CIRCUIT_EXPERIMENTS.find((e) => e.id === 'mixed-circuits')!;
  const mixedRes = solveMixedCircuitLab({
    supplyVoltageV: mixedExp.supplyVoltageV,
    switchClosed: true,
    topology: mixedExp.topology,
    sourceMode: 'dc-supply',
    waveform: 'dc',
    frequencyHz: 50,
    elapsedSeconds: 0,
    rcDischarging: false,
    components: mixedExp.components,
  });
  assert.equal(mixedRes.status, 'conducting');
  assert.equal(mixedRes.equivalentResistanceOhm, 200);
  assert.equal(mixedRes.totalCurrentA, 0.05);
  assert.equal(mixedRes.branchACurrentA, 0.025);
  assert.equal(mixedRes.branchBCurrentA, 0.025);
  assert.equal(mixedRes.kclErrorA, 0);
  assert.equal(mixedRes.kvlSumV, 0);

  // RC Charging at t = tau = 1.0 s => V_C = V0 * (1 - 1/e) ~= 63.2% of 9 V = 5.689 V
  const rcChargeExp = CIRCUIT_EXPERIMENTS.find((e) => e.id === 'capacitor-charging')!;
  const rcRes = solveMixedCircuitLab({
    supplyVoltageV: 9,
    switchClosed: true,
    topology: 'series',
    sourceMode: 'dc-supply',
    waveform: 'dc',
    frequencyHz: 50,
    elapsedSeconds: 1.0,
    rcDischarging: false,
    components: rcChargeExp.components,
  });
  assert.equal(rcRes.tauSeconds, 1);
  assert.ok(Math.abs(rcRes.capacitorVoltageV - 9 * (1 - Math.exp(-1))) < 0.02);

  // Short-circuit trip test
  const shortExp = CIRCUIT_EXPERIMENTS.find((e) => e.id === 'short-open-faults')!;
  const shortRes = solveMixedCircuitLab({
    supplyVoltageV: 9,
    switchClosed: true,
    topology: 'series',
    sourceMode: 'dc-supply',
    waveform: 'dc',
    frequencyHz: 50,
    elapsedSeconds: 0,
    rcDischarging: false,
    components: shortExp.components,
  });
  assert.equal(shortRes.status, 'short-circuit');
  assert.ok(shortRes.warnings.length > 0);
});

test('3D Chemical Reaction Simulator validates reactant pairs, unknown combinations, and Sodium + Water hazard gate', () => {
  assert.ok(CHEMICAL_SUBSTANCES.length >= 15);
  assert.ok(VALIDATED_MIXTURES.length >= 10);

  const subIds = new Set(CHEMICAL_SUBSTANCES.map((s) => s.id));
  for (const mix of VALIDATED_MIXTURES) {
    assert.ok(subIds.has(mix.reactantIds[0]), `Missing reactant ${mix.reactantIds[0]}`);
    assert.ok(subIds.has(mix.reactantIds[1]), `Missing reactant ${mix.reactantIds[1]}`);
    assert.ok(mix.references.length >= 1, `Missing citation on ${mix.id}`);
  }

  // Order independence
  const pb1 = lookupValidatedMixture('pbno32', 'ki');
  const pb2 = lookupValidatedMixture('ki', 'pbno32');
  assert.ok(pb1 && pb2 && pb1.id === pb2.id);

  // Unknown/arbitrary pair must return null rather than inventing a reaction
  assert.equal(lookupValidatedMixture('nacl', 'caco3'), null);
  assert.equal(lookupValidatedMixture('hcl', 'hcl'), null);

  // Special hazardous demo metadata present
  const naH2o = lookupValidatedMixture('na', 'h2o');
  assert.ok(naH2o && naH2o.isHazardousDemo === true && naH2o.hazardDisclaimer && naH2o.endTempC > 80);
});

test('Free-placement MNA solver verifies series voltage divider KCL/KVL accuracy', () => {
  const components: PlacedCircuitComponent[] = [
    { id: 'bat', type: 'battery', label: '9V Battery', x: 100, y: 200, rotationDeg: 90, voltageV: 9, resistanceOhm: 0 },
    { id: 'r1', type: 'resistor', label: 'R1', x: 250, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 100 },
    { id: 'r2', type: 'resistor', label: 'R2', x: 400, y: 200, rotationDeg: 90, voltageV: 0, resistanceOhm: 200 },
  ];
  const wires: CircuitWire[] = [
    { id: 'w1', fromCompId: 'bat', fromTerm: 0, toCompId: 'r1', toTerm: 0 },
    { id: 'w2', fromCompId: 'r1', fromTerm: 1, toCompId: 'r2', toTerm: 0 },
    { id: 'w3', fromCompId: 'r2', fromTerm: 1, toCompId: 'bat', toTerm: 1 },
  ];
  const res = solveFreePlacementCircuit({ components, wires, elapsedSeconds: 1 });
  assert.equal(res.status, 'solved');
  assert.ok(Math.abs(res.totalSourceCurrentA - 0.03) < 1e-4, `Expected 0.03A, got ${res.totalSourceCurrentA}`);
  assert.ok(Math.abs(Math.abs(res.componentResults['r2'].voltageDropV) - 6.0) < 1e-3);
  assert.ok(res.kclMaxErrorA < 1e-9);
  assert.ok(res.kvlSampleResidualV < 1e-9);
});

test('Free-placement MNA solver verifies parallel branch currents and preset checks', () => {
  const parallel = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'guided-parallel-kcl');
  assert.ok(parallel);
  const res = solveFreePlacementCircuit({
    components: parallel.components,
    wires: parallel.wires,
    elapsedSeconds: 1,
  });
  assert.equal(res.status, 'solved');
  if (parallel.checkPass) assert.ok(parallel.checkPass(res, parallel.components));

  const challenge = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'challenge-led-fuse');
  assert.ok(challenge);
  const resCh = solveFreePlacementCircuit({
    components: challenge.components,
    wires: challenge.wires,
    elapsedSeconds: 1,
  });
  if (challenge.checkPass) assert.ok(challenge.checkPass(resCh, challenge.components));
});

test('Free-placement MNA solver catches blown fuse and incorrect ammeter short warnings', () => {
  const components: PlacedCircuitComponent[] = [
    { id: 'src', type: 'battery', label: '12V', x: 100, y: 200, rotationDeg: 90, voltageV: 12, resistanceOhm: 0.1 },
    { id: 'amm', type: 'ammeter', label: 'A1', x: 250, y: 200, rotationDeg: 90, voltageV: 0, resistanceOhm: 0.05 },
    { id: 'fuse', type: 'fuse', label: 'F1', x: 250, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0.05, fuseRatingA: 1.0 },
  ];
  const wires: CircuitWire[] = [
    { id: 'w1', fromCompId: 'src', fromTerm: 0, toCompId: 'fuse', toTerm: 0 },
    { id: 'w2', fromCompId: 'fuse', fromTerm: 1, toCompId: 'amm', toTerm: 0 },
    { id: 'w3', fromCompId: 'amm', fromTerm: 1, toCompId: 'src', toTerm: 1 },
  ];
  const res = solveFreePlacementCircuit({ components, wires, elapsedSeconds: 1 });
  assert.equal(res.status, 'fuse-blown');
  assert.ok(res.warnings.length > 0);
});

test('Optics engine verifies Concave Mirror Cartesian equation (At C -> real inverted m=-1, Inside F -> virtual erect)', () => {
  const base = {
    elementKind: 'concave-mirror' as const,
    focalLengthMagCm: 15,
    elementPosCm: 90,
    objectPosCm: 60, // |u| = 30 = 2f (At C)
    screenPosCm: 60,
    objectHeightCm: 5,
    isInfinityObject: false,
    tiltDeg: 0,
    glassIndex: 1.52,
    tracingMode: 'paraxial' as const,
    showRayBox: false,
  };
  const atC = simulateOpticsBench(base);
  assert.equal(atC.fSignedCm, -15);
  assert.equal(atC.uSignedCm, -30);
  assert.equal(atC.vSignedCm, -30);
  assert.equal(atC.magnification, -1);
  assert.equal(atC.nature, 'Real');
  assert.equal(atC.orientation, 'Inverted');
  assert.equal(atC.screenSharpnessScore, 1);

  const atF = simulateOpticsBench({ ...base, objectPosCm: 75 });
  assert.equal(atF.vSignedCm, null);
  assert.equal(atF.nature, 'At Infinity');

  const insideF = simulateOpticsBench({ ...base, objectPosCm: 80 }); // u = -10
  assert.equal(insideF.vSignedCm, 30);
  assert.equal(insideF.nature, 'Virtual');
  assert.equal(insideF.orientation, 'Erect');
  assert.equal(insideF.sizeRelation, 'Magnified');
});

test('Optics engine verifies Convex Lens thin lens equation (Beyond 2F, Inside F virtual extensions) & Snell mode', () => {
  const realCase = simulateOpticsBench({
    elementKind: 'convex-lens',
    focalLengthMagCm: 20,
    elementPosCm: 75,
    objectPosCm: 15, // u = -60 (Beyond 2F) -> 1/v = 1/20 - 1/60 = 1/30 -> v = +30
    screenPosCm: 105,
    objectHeightCm: 6,
    isInfinityObject: false,
    tiltDeg: 0,
    glassIndex: 1.52,
    tracingMode: 'paraxial',
    showRayBox: true,
  });
  assert.equal(realCase.vSignedCm, 30);
  assert.equal(realCase.magnification, -0.5);
  assert.equal(realCase.nature, 'Real');
  assert.equal(realCase.sizeRelation, 'Diminished');
  assert.ok(realCase.rays.some((r) => r.kind === 'raybox'));

  const virtualLens = simulateOpticsBench({
    elementKind: 'convex-lens',
    focalLengthMagCm: 20,
    elementPosCm: 75,
    objectPosCm: 65, // u = -10 -> v = -20
    screenPosCm: 100,
    objectHeightCm: 4,
    isInfinityObject: false,
    tiltDeg: 0,
    glassIndex: 1.65,
    tracingMode: 'snell-exact',
    showRayBox: false,
  });
  assert.equal(virtualLens.vSignedCm, -20);
  assert.equal(virtualLens.nature, 'Virtual');
  assert.equal(virtualLens.orientation, 'Erect');
  assert.ok(virtualLens.rays.some((r) => r.kind === 'extension'));
  assert.ok(virtualLens.aberrationSpreadCm > 0);
});

test('Optics engine guarantees Convex Mirror & Concave Lens always form Virtual Erect Diminished images', () => {
  assert.equal(GUIDED_OPTICS_EXPERIMENTS.length, 6);
  for (const kind of ['convex-mirror', 'concave-lens'] as const) {
    for (const dist of [10, 25, 50]) {
      const res = simulateOpticsBench({
        elementKind: kind,
        focalLengthMagCm: 18,
        elementPosCm: 90,
        objectPosCm: 90 - dist,
        screenPosCm: 60,
        objectHeightCm: 6,
        isInfinityObject: false,
        tiltDeg: 0,
        glassIndex: 1.52,
        tracingMode: 'paraxial',
        showRayBox: false,
      });
      assert.equal(res.nature, 'Virtual');
      assert.equal(res.orientation, 'Erect');
      assert.equal(res.sizeRelation, 'Diminished');
    }
  }
});

test('Free-placement solver models 3-pin Potentiometer voltage divider and 3-pin NPN Transistor switching', () => {
  const divider = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'guided-divider');
  assert.ok(divider);
  const divRes = solveFreePlacementCircuit({
    components: divider.components,
    wires: divider.wires,
    elapsedSeconds: 1,
  });
  assert.equal(divRes.status, 'solved');
  // 10V across 1k potentiometer at wiperFraction 0.4 -> bottom arm (0.6) gives 6.0 V on voltmeter
  const vmDrop = Math.abs(divRes.componentResults['vd-vm'].voltageDropV);
  assert.ok(Math.abs(vmDrop - 6.0) < 0.05, `Expected ~6.0V divider output, got ${vmDrop}`);

  const bjtExp = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'guided-bjt');
  assert.ok(bjtExp);
  const bjtOn = solveFreePlacementCircuit({
    components: bjtExp.components,
    wires: bjtExp.wires,
    elapsedSeconds: 1,
  });
  assert.ok(bjtOn.componentResults['bj-led'].currentA > 0.005);

  const bjtCut = solveFreePlacementCircuit({
    components: bjtExp.components.map((c) => (c.id === 'bj-sw' ? { ...c, closed: false } : c)),
    wires: bjtExp.wires,
    elapsedSeconds: 1,
  });
  assert.ok(bjtCut.componentResults['bj-led'].currentA < 0.001);
});

test('Free-placement solver simulates Capacitor Charging & Discharging and validates all 7 presets', () => {
  assert.equal(FREE_LAB_EXPERIMENTS.length, 7);
  for (const exp of FREE_LAB_EXPERIMENTS) {
    const res = solveFreePlacementCircuit({
      components: exp.components,
      wires: exp.wires,
      elapsedSeconds: 0.25,
    });
    assert.ok(res.kclMaxErrorA < 1e-7, `KCL residual too high in ${exp.id}`);
  }

  const rc = FREE_LAB_EXPERIMENTS.find((e) => e.id === 'guided-rc');
  assert.ok(rc);
  const chEarly = solveFreePlacementCircuit({ components: rc.components, wires: rc.wires, elapsedSeconds: 0.05 });
  const chLate = solveFreePlacementCircuit({ components: rc.components, wires: rc.wires, elapsedSeconds: 8.0 });
  assert.ok(chEarly.totalSourceCurrentA > chLate.totalSourceCurrentA);

  const dischComps = rc.components
    .filter((c) => c.type !== 'dc-supply')
    .map((c) => (c.type === 'capacitor' ? { ...c, discharging: true, initialCapVoltageV: 9 } : c));
  const dischWires = [
    { id: 'dw1', fromCompId: 'rc-cap', fromTerm: 0, toCompId: 'rc-sw', toTerm: 0 },
    { id: 'dw2', fromCompId: 'rc-sw', fromTerm: 1, toCompId: 'rc-r', toTerm: 0 },
    { id: 'dw3', fromCompId: 'rc-r', fromTerm: 1, toCompId: 'rc-cap', toTerm: 1 },
  ];
  const dischRes = solveFreePlacementCircuit({ components: dischComps, wires: dischWires, elapsedSeconds: 0.2 });
  assert.ok(dischRes.componentResults['rc-r'].currentA > 0.005);
});

test('Scientific 3D Biology Pathway Atlas maps 39 canonical + 1 showcase = 40, enzyme search, hybrid modes, progress, and multi-format assessments', () => {
  assert.equal(ADVANCED_PATHWAYS.length, 40);
  const modes = new Set(ADVANCED_PATHWAYS.map((p) => getPathwayVisualMode(p)));
  assert.ok(modes.has('full-3d'));
  assert.ok(modes.has('hybrid'));
  assert.ok(modes.has('diagram'));

  assert.equal(getPathwayVisualMode(CELLULAR_RESPIRATION_PATHWAY), 'hybrid');

  // Deep enzyme & metabolite search
  const rubiscoHits = searchAtlasPathways(ADVANCED_PATHWAYS, 'RuBisCO');
  assert.ok(rubiscoHits.some((p) => p.id === 'calvin-3d'));

  // Related pathways
  const related = getRelatedPathways(CELLULAR_RESPIRATION_PATHWAY, ADVANCED_PATHWAYS);
  assert.ok(related.length >= 3);

  // Multi-format assessments for pathways
  const suite = buildAtlasAssessmentSuite(CELLULAR_RESPIRATION_PATHWAY);
  const kinds = new Set(suite.map((q) => q.kind));
  assert.ok(kinds.has('mcq'));
  assert.ok(kinds.has('sequence'));
  assert.ok(kinds.has('identification'));
  assert.ok(kinds.has('equation'));

  // Progress store status lifecycle
  let st = readAtlasProgress();
  assert.equal(getAtlasPathwayStatus(st, 'glycolysis'), 'Not Started');
  st = recordAtlasReactionVisited(st, 'glycolysis', 'gly-r1', 10);
  assert.equal(getAtlasPathwayStatus(st, 'glycolysis'), 'In Progress');
  st = markAtlasExplorationCompleted(st, 'glycolysis');
  assert.equal(getAtlasPathwayStatus(st, 'glycolysis'), 'Exploration Completed');
  st = recordAtlasAssessmentCompleted(st, 'glycolysis', 4, 5);
  assert.equal(getAtlasPathwayStatus(st, 'glycolysis'), 'Assessment Completed');
});
