import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import { PERIODIC_ELEMENTS } from '../../data/periodicTable.ts';
import {
  ALL_CALCULATOR_SUMMARIES,
  BIOLOGY_CALCULATOR_SUMMARIES,
  CHEMISTRY_CALCULATOR_SUMMARIES,
  PHYSICS_CALCULATOR_SUMMARIES,
} from '../calculatorMetadata.ts';
import { CALCULATOR_COUNTS } from '../counts.ts';
import {
  ALL_CALCULATORS,
  BIOLOGY_CALCULATORS,
  CHEMISTRY_CALCULATORS,
  PHYSICS_CALCULATORS,
} from '../index.ts';
import {
  buildCalculatorSearchParams,
  getCalculatorModeField,
  getCalculatorSolveForField,
  isValidCalculatorRoute,
  resolveCalculatorUrlState,
} from '../urlState.ts';
import { parseChemicalFormula } from '../chemistry/formulaParser.ts';
import { STOICHIOMETRY_AND_SOLUTIONS_CALCULATORS } from '../chemistry/stoichiometryAndSolutions.ts';
import { ACIDS_BASES_BUFFERS_CALCULATORS } from '../chemistry/acidsBasesBuffers.ts';
import { GAS_LAWS_CALCULATORS } from '../chemistry/gasLaws.ts';
import { EQUILIBRIUM_AND_KINETICS_CALCULATORS } from '../chemistry/equilibriumAndKinetics.ts';
import { ELECTROCHEMISTRY_CALCULATORS } from '../chemistry/electrochemistry.ts';
import { MECHANICS_AND_MOTION_CALCULATORS } from '../physics/mechanicsAndMotion.ts';
import { ELECTRICITY_CALCULATORS } from '../physics/electricity.ts';
import { WAVES_AND_OPTICS_CALCULATORS } from '../physics/wavesAndOptics.ts';
import { THERMAL_PHYSICS_CALCULATORS } from '../physics/thermalPhysics.ts';
import {
  convertConcToMolar,
  convertFrequencyToHz,
  convertLengthToMeters,
  convertMassToGrams,
  convertMassToKg,
  convertPressureToKpa,
  convertSpeedToMs,
  convertTempToKelvin,
  convertTimeToSeconds,
  convertVolumeToLiters,
  formatSci,
} from '../utils.ts';

function getCalc(id: string) {
  const found = ALL_CALCULATORS.find((c) => c.id === id);
  assert.ok(found, `Expected calculator "${id}" to exist`);
  return found;
}

test('Periodic table contains all 118 unique elements', () => {
  assert.equal(PERIODIC_ELEMENTS.length, 118);
  const nums = new Set(PERIODIC_ELEMENTS.map((e) => e.atomicNumber));
  const syms = new Set(PERIODIC_ELEMENTS.map((e) => e.symbol));
  assert.equal(nums.size, 118);
  assert.equal(syms.size, 118);
  assert.equal(PERIODIC_ELEMENTS[0].symbol, 'H');
  assert.equal(PERIODIC_ELEMENTS[117].symbol, 'Og');
});

test('Calculator registry counts match current scope (6 Bio, 15 Chem, 21 Phys)', () => {
  assert.equal(BIOLOGY_CALCULATORS.length, 6);
  assert.equal(CHEMISTRY_CALCULATORS.length, 15);
  assert.equal(PHYSICS_CALCULATORS.length, 21);
  assert.equal(ALL_CALCULATORS.length, 42);
});

test('Every calculator produces valid output with its default field values', () => {
  for (const calc of ALL_CALCULATORS) {
    const defaults = Object.fromEntries(calc.fields.map((f) => [f.name, f.defaultValue]));
    const res = calc.calculate(defaults);
    assert.equal(res.ok, true, `Calculator ${calc.id} failed on defaults: ${!res.ok ? res.error : ''}`);
  }
});

test('Biology calculators match known scientific cases', () => {
  const bmi = getCalc('bio-bmi').calculate({ mass: '75', height: '1.5', heightUnit: 'm' });
  assert.equal(bmi.ok, true);
  if (bmi.ok) assert.equal(bmi.outputs[0].value, '33.33');

  const hw = getCalc('bio-hardy-weinberg').calculate({ mode: 'q2', value: '0.09' });
  assert.equal(hw.ok, true);
  if (hw.ok) {
    assert.equal(hw.outputs[0].value, '0.7000');
    assert.equal(hw.outputs[1].value, '0.3000');
    assert.ok(hw.outputs[3].value.startsWith('0.4200'));
  }

  const mag = getCalc('bio-magnification').calculate({
    imageSize: '25',
    imageUnit: 'mm',
    actualSize: '50',
    actualUnit: 'um',
  });
  assert.equal(mag.ok, true);
  if (mag.ok) assert.equal(mag.outputs[0].value, '500×');

  const div = getCalc('bio-cell-division').calculate({ n0: '100', time: '4', genTime: '0.5' });
  assert.equal(div.ok, true);
  if (div.ok) assert.equal(div.outputs[1].value, '25600');
});

test('Chemistry formula parser and calculators match known cases', () => {
  const water = parseChemicalFormula('H2O');
  assert.equal(water.ok, true);
  if (water.ok) assert.ok(Math.abs(water.totalMass - 18.015) < 0.01);

  const caoh2 = parseChemicalFormula('Ca(OH)2');
  assert.equal(caoh2.ok, true);
  if (caoh2.ok) assert.ok(Math.abs(caoh2.totalMass - 74.092) < 0.02);

  const ph = getCalc('chem-ph').calculate({ species: 'H', concentration: '0.001' });
  assert.equal(ph.ok, true);
  if (ph.ok) assert.equal(ph.outputs[0].value, '3.000');

  const gas = getCalc('chem-gas-laws').calculate({
    solveFor: 'V',
    p: '101.325',
    v: '1',
    n: '1',
    t: '273.15',
  });
  assert.equal(gas.ok, true);
  if (gas.ok) assert.ok(Math.abs(Number(gas.outputs[0].value) - 22.414) < 0.01);

  const emp = getCalc('chem-empirical-formula').calculate({
    composition: 'C:40.0, H:6.7, O:53.3',
    targetMolarMass: '180.16',
  });
  assert.equal(emp.ok, true);
  if (emp.ok) {
    assert.equal(emp.outputs[0].value, 'CH2O');
    assert.equal(emp.outputs[2].value, 'C6H12O6');
  }

  const invalidFormula = parseChemicalFormula('Xx2');
  assert.equal(invalidFormula.ok, false);
});

test('Physics calculators match known cases and reject invalid inputs', () => {
  const resNet = getCalc('phys-resistance').calculate({ resistors: '6, 6' });
  assert.equal(resNet.ok, true);
  if (resNet.ok) {
    assert.equal(resNet.outputs[0].value, '12');
    assert.equal(resNet.outputs[1].value, '3');
  }

  const lens = getCalc('phys-lens').calculate({ focal: '15', do: '30' });
  assert.equal(lens.ok, true);
  if (lens.ok) {
    assert.equal(lens.outputs[0].value, '30');
    assert.equal(lens.outputs[1].value, '-1');
  }

  const ke = getCalc('phys-kinetic-energy').calculate({ mass: '2', speed: '10' });
  assert.equal(ke.ok, true);
  if (ke.ok) assert.equal(ke.outputs[0].value, '100');

  const badZeroFocal = getCalc('phys-lens').calculate({ focal: '0', do: '30' });
  assert.equal(badZeroFocal.ok, false);

  const badAngle = getCalc('phys-projectile').calculate({ v0: '20', angle: '120' });
  assert.equal(badAngle.ok, false);
});

test('Phase 4 Subgroup 1: dilute pH water auto-ionization, hydrates, limiting reagent nanomoles & empirical validation', () => {
  // Ultra-dilute strong acid & base account for Kw = 1e-14 without flipping acid/base sign
  const acid1e7 = getCalc('chem-ph').calculate({ species: 'H', concentration: '1e-7' });
  assert.equal(acid1e7.ok, true);
  if (acid1e7.ok) {
    assert.equal(acid1e7.outputs[0].value, '6.791');
    assert.equal(acid1e7.outputs[4].value, 'Acidic');
  }

  const acid1e8 = getCalc('chem-ph').calculate({ species: 'H', concentration: '1e-8' });
  assert.equal(acid1e8.ok, true);
  if (acid1e8.ok) {
    assert.equal(acid1e8.outputs[0].value, '6.978');
    assert.equal(acid1e8.outputs[4].value, 'Acidic');
  }

  const base1e8 = getCalc('chem-ph').calculate({ species: 'OH', concentration: '1e-8' });
  assert.equal(base1e8.ok, true);
  if (base1e8.ok) {
    assert.equal(base1e8.outputs[0].value, '7.022');
    assert.equal(base1e8.outputs[4].value, 'Basic (Alkaline)');
  }

  const neutral1e12 = getCalc('chem-ph').calculate({ species: 'H', concentration: '1e-12' });
  assert.equal(neutral1e12.ok, true);
  if (neutral1e12.ok) {
    assert.equal(neutral1e12.outputs[0].value, '7.000');
    assert.match(neutral1e12.outputs[4].value, /Neutral/);
  }

  // Formula parser: hydrates & invalid zero subscripts / empty groups
  const cuso4Hydrate = parseChemicalFormula('CuSO4·5H2O');
  assert.equal(cuso4Hydrate.ok, true);
  if (cuso4Hydrate.ok) {
    assert.ok(Math.abs(cuso4Hydrate.totalMass - 249.685) < 0.05);
  }
  assert.equal(parseChemicalFormula('MgSO4*7H2O').ok, true);
  assert.equal(parseChemicalFormula('Na2CO3•10H2O').ok, true);

  const hydrateCalc = getCalc('chem-molecular-mass').calculate({ formula: 'CuSO4·5H2O' });
  assert.equal(hydrateCalc.ok, true);
  if (hydrateCalc.ok) assert.ok(Math.abs(Number(hydrateCalc.outputs[0].value) - 249.685) < 0.05);

  assert.equal(parseChemicalFormula('H0O').ok, false);
  assert.equal(parseChemicalFormula('Ca(OH)0').ok, false);
  assert.equal(parseChemicalFormula('CuSO4·0H2O').ok, false);
  assert.equal(parseChemicalFormula('H2()O').ok, false);
  assert.equal(parseChemicalFormula('[]').ok, false);

  // Limiting reagent: nanomole-scale imbalance must NOT hit fixed 1e-9 match bug
  const nanoLimit = getCalc('chem-limiting-reagent').calculate({
    massA: '4.032e-9', // 2e-9 mol H2 -> extent = 1e-9
    molarA: '2.016',
    coeffA: '2',
    massB: '1.5999e-8', // 5e-10 mol O2 -> extent = 5e-10 (limiting!)
    molarB: '31.998',
    coeffB: '1',
    molarC: '18.015',
    coeffC: '2',
  });
  assert.equal(nanoLimit.ok, true);
  if (nanoLimit.ok) assert.equal(nanoLimit.outputs[0].value, 'Reactant B');

  const nanoMatch = getCalc('chem-limiting-reagent').calculate({
    massA: '4.032e-9',
    molarA: '2.016',
    coeffA: '2',
    massB: '3.1998e-8', // 1e-9 mol O2 -> extent = 1e-9
    molarB: '31.998',
    coeffB: '1',
    molarC: '18.015',
    coeffC: '2',
  });
  assert.equal(nanoMatch.ok, true);
  if (nanoMatch.ok) assert.match(nanoMatch.outputs[0].value, /Stoichiometric match/);

  // Empirical formula validation: duplicate elements, malformed pairs, impossible/invalid target molar mass
  assert.equal(
    getCalc('chem-empirical-formula').calculate({ composition: 'C:20, C:20, H:6.7, O:53.3', targetMolarMass: '' }).ok,
    false,
  );
  assert.equal(
    getCalc('chem-empirical-formula').calculate({ composition: 'C=40, H:6.7', targetMolarMass: '' }).ok,
    false,
  );
  assert.equal(
    getCalc('chem-empirical-formula').calculate({ composition: 'C:40.0, H:6.7, O:53.3', targetMolarMass: '-180' }).ok,
    false,
  );
  assert.equal(
    getCalc('chem-empirical-formula').calculate({ composition: 'C:40.0, H:6.7, O:53.3', targetMolarMass: '10' }).ok,
    false,
  );
  assert.equal(
    getCalc('chem-empirical-formula').calculate({ composition: 'C:40.0, H:6.7, O:53.3', targetMolarMass: '45' }).ok,
    false,
  );
});

test('Phase 4 Subgroup 1: orthogonal work zeroing, vertical projectile, strict resistance tokens & overflow guard', () => {
  const work90 = getCalc('phys-work').calculate({ force: '50', distance: '8', angle: '90' });
  assert.equal(work90.ok, true);
  if (work90.ok) {
    assert.equal(work90.outputs[0].value, '0');
    assert.match(work90.interpretation, /zero work done perpendicular to motion/i);
  }

  const work60 = getCalc('phys-work').calculate({ force: '50', distance: '8', angle: '60' });
  assert.equal(work60.ok, true);
  if (work60.ok) assert.equal(work60.outputs[0].value, '200');

  const proj90 = getCalc('phys-projectile').calculate({ v0: '20', angle: '90' });
  assert.equal(proj90.ok, true);
  if (proj90.ok) {
    assert.equal(proj90.outputs[0].value, '0'); // Horizontal Range = 0
    assert.equal(proj90.outputs[3].value, '0, 20'); // vx = 0, vy = 20
  }

  assert.equal(getCalc('phys-resistance').calculate({ resistors: '6, abc, 12' }).ok, false);
  assert.equal(getCalc('phys-resistance').calculate({ resistors: '6, , 12' }).ok, false);

  const cellOverflow = getCalc('bio-cell-division').calculate({ n0: '100', time: '10000', genTime: '0.5' });
  assert.equal(cellOverflow.ok, false);
  if (!cellOverflow.ok) assert.match(cellOverflow.error, /numerical range|overflow/i);

  const cellLargeValid = getCalc('bio-cell-division').calculate({ n0: '10', time: '25', genTime: '0.5' });
  assert.equal(cellLargeValid.ok, true);
});

test('Phase 4 Subgroup 2: all 42 calculators carry assumptions, valid presets, and synchronized dynamic counts', () => {
  assert.equal(CALCULATOR_COUNTS.total, ALL_CALCULATORS.length);
  assert.equal(CALCULATOR_COUNTS.biology, BIOLOGY_CALCULATORS.length);
  assert.equal(CALCULATOR_COUNTS.chemistry, CHEMISTRY_CALCULATORS.length);
  assert.equal(CALCULATOR_COUNTS.physics, PHYSICS_CALCULATORS.length);

  for (const calc of ALL_CALCULATORS) {
    assert.ok(
      typeof calc.assumptions === 'string' && calc.assumptions.trim().length >= 12,
      `Expected concise assumptions on "${calc.id}"`,
    );
    assert.ok(
      Array.isArray(calc.presets) && calc.presets.length >= 1,
      `Expected example presets on "${calc.id}"`,
    );
    const defaults = Object.fromEntries(calc.fields.map((f) => [f.name, f.defaultValue]));
    for (const preset of calc.presets ?? []) {
      const res = calc.calculate({ ...defaults, ...preset.values });
      assert.equal(
        res.ok,
        true,
        `Preset "${preset.label}" failed on "${calc.id}": ${!res.ok ? res.error : ''}`,
      );
    }
  }
});

test('Phase 4 Subgroup 2: unit conversions and mode-aware field visibility/labels', () => {
  // Chemistry unit conversions
  const moleMg = getCalc('chem-mole').calculate({ mass: '500', massUnit: 'mg', molarMass: '180.16' });
  assert.equal(moleMg.ok, true);
  if (moleMg.ok) assert.ok(Math.abs(Number(moleMg.outputs[0].value) - 0.5 / 180.16) < 1e-5);

  const phMm = getCalc('chem-ph').calculate({ species: 'H', concentration: '10', concUnit: 'mM' });
  assert.equal(phMm.ok, true);
  if (phMm.ok) assert.equal(phMm.outputs[0].value, '2.000');

  const dilL = getCalc('chem-dilution').calculate({
    solveFor: 'C2',
    c1: '6.0',
    volUnit: 'L',
    v2: '2.0',
    third: '0.25',
  });
  assert.equal(dilL.ok, true);
  if (dilL.ok) assert.equal(dilL.outputs[0].value, '0.75');

  const gasAtmC = getCalc('chem-gas-laws').calculate({
    solveFor: 'V',
    p: '1',
    pUnit: 'atm',
    n: '1',
    t: '0',
    tUnit: 'C',
  });
  assert.equal(gasAtmC.ok, true);
  if (gasAtmC.ok) assert.ok(Math.abs(Number(gasAtmC.outputs[0].value) - 22.414) < 0.01);

  assert.equal(
    getCalc('chem-gas-laws').calculate({ solveFor: 'V', p: '1', pUnit: 'atm', n: '1', t: '-280', tUnit: 'C' }).ok,
    false,
  );

  // Physics unit conversions & consistent optics length units
  const speedKmh = getCalc('phys-speed').calculate({ distance: '120', distUnit: 'km', time: '1.5', timeUnit: 'h' });
  assert.equal(speedKmh.ok, true);
  if (speedKmh.ok) assert.equal(speedKmh.outputs[1].value, '80');

  const forceG = getCalc('phys-force').calculate({ mass: '500', massUnit: 'g', accel: '4' });
  assert.equal(forceG.ok, true);
  if (forceG.ok) assert.equal(forceG.outputs[0].value, '2');

  const keMixed = getCalc('phys-kinetic-energy').calculate({ mass: '1500', massUnit: 'kg', speed: '72', speedUnit: 'km/h' });
  assert.equal(keMixed.ok, true);
  if (keMixed.ok) assert.equal(Number(keMixed.outputs[0].value), 300000);

  const waveMhz = getCalc('phys-wave-speed').calculate({ freq: '2', freqUnit: 'MHz', wavelength: '0.00077' });
  assert.equal(waveMhz.ok, true);
  if (waveMhz.ok) assert.equal(waveMhz.outputs[0].value, '1540');

  const wavelengthGhz = getCalc('phys-wavelength').calculate({ speed: '2.998e8', freq: '100', freqUnit: 'MHz' });
  assert.equal(wavelengthGhz.ok, true);
  if (wavelengthGhz.ok) assert.equal(wavelengthGhz.outputs[0].value, '2.998');

  const lensM = getCalc('phys-lens').calculate({ focal: '0.2', do: '0.4', lengthUnit: 'm' });
  assert.equal(lensM.ok, true);
  if (lensM.ok) {
    assert.equal(lensM.outputs[0].value, '0.4');
    assert.equal(lensM.outputs[0].unit, 'm');
    assert.equal(lensM.outputs[3].value, '5');
  }

  const mirrorMm = getCalc('phys-mirror').calculate({ focal: '100', do: '250', lengthUnit: 'mm' });
  assert.equal(mirrorMm.ok, true);
  if (mirrorMm.ok) {
    assert.equal(mirrorMm.outputs[0].unit, 'mm');
    assert.equal(mirrorMm.outputs[2].value, '200');
  }

  const projKmh = getCalc('phys-projectile').calculate({ v0: '72', speedUnit: 'km/h', angle: '45' });
  assert.equal(projKmh.ok, true);
  if (projKmh.ok) assert.equal(projKmh.outputs[0].value, '40.79');

  // Mode-aware field visibility & dynamic label/unit metadata
  const gasCalc = getCalc('chem-gas-laws');
  const gasVisibleForP = gasCalc.fields
    .filter((f) => !f.visibleWhen || f.visibleWhen({ solveFor: 'P' }))
    .map((f) => f.name);
  assert.ok(!gasVisibleForP.includes('p') && !gasVisibleForP.includes('pUnit'));
  assert.ok(gasVisibleForP.includes('v') && gasVisibleForP.includes('n') && gasVisibleForP.includes('t'));

  const ohmCalc = getCalc('phys-ohms-law');
  const ohmVisibleForV = ohmCalc.fields
    .filter((f) => !f.visibleWhen || f.visibleWhen({ solveFor: 'V' }))
    .map((f) => f.name);
  assert.ok(!ohmVisibleForV.includes('v'));
  assert.ok(ohmVisibleForV.includes('i') && ohmVisibleForV.includes('r'));

  const freqCalc = getCalc('phys-frequency');
  const freqPeriodFields = freqCalc.fields.filter((f) => !f.visibleWhen || f.visibleWhen({ mode: 'period' }));
  assert.equal(freqPeriodFields.some((f) => f.name === 'b'), false);
  const freqPrimary = freqCalc.fields.find((f) => f.name === 'a');
  assert.equal(freqPrimary?.getLabel?.({ mode: 'period' }), 'Oscillation Period (T)');
  assert.equal(freqPrimary?.getUnit?.({ mode: 'period' }), 's');

  const dilCalc = getCalc('chem-dilution');
  const dilThird = dilCalc.fields.find((f) => f.name === 'third');
  assert.equal(dilThird?.getLabel?.({ solveFor: 'C2', volUnit: 'L' }), 'Stock Volume Used (V₁)');
  assert.equal(dilThird?.getUnit?.({ solveFor: 'C2', volUnit: 'L' }), 'L');
});

test('Phase 4 Subgroup 3 (1/5): Heat and Thermal Energy sensible/latent modes, units, signs, validation & visibility', () => {
  const heatCalc = getCalc('phys-heat-thermal');

  // Mode A — Sensible heat: heating water 2 kg × 4186 × 10 K = 83,720 J
  const waterHeat = heatCalc.calculate({
    mode: 'sensible',
    mass: '2',
    massUnit: 'kg',
    specificHeat: '4186',
    tInitial: '20',
    tFinal: '30',
  });
  assert.equal(waterHeat.ok, true);
  if (waterHeat.ok) {
    assert.equal(waterHeat.outputs[0].value, '83720');
    assert.equal(waterHeat.outputs[0].unit, 'J');
    assert.equal(waterHeat.outputs[1].value, '83.72');
    assert.equal(waterHeat.outputs[1].unit, 'kJ');
    assert.match(waterHeat.outputs[3].value, /Absorbed/i);
  }

  // Cooling water: negative ΔT gives negative Q
  const waterCool = heatCalc.calculate({
    mode: 'sensible',
    mass: '2',
    massUnit: 'kg',
    specificHeat: '4186',
    tInitial: '30',
    tFinal: '15',
  });
  assert.equal(waterCool.ok, true);
  if (waterCool.ok) {
    assert.equal(Number(waterCool.outputs[0].value), -125580);
    assert.match(waterCool.outputs[3].value, /Released/i);
  }

  // Gram-to-kilogram conversion in sensible mode (500 g aluminium, 25 -> 85 °C = 27,000 J)
  const gramSensible = heatCalc.calculate({
    mode: 'sensible',
    mass: '500',
    massUnit: 'g',
    specificHeat: '900',
    tInitial: '25',
    tFinal: '85',
  });
  assert.equal(gramSensible.ok, true);
  if (gramSensible.ok) {
    assert.equal(gramSensible.outputs[0].value, '27000');
    assert.equal(gramSensible.outputs[1].value, '27');
  }

  // Zero temperature difference produces zero energy
  const zeroDeltaT = heatCalc.calculate({
    mode: 'sensible',
    mass: '2',
    massUnit: 'kg',
    specificHeat: '4186',
    tInitial: '25',
    tFinal: '25',
  });
  assert.equal(zeroDeltaT.ok, true);
  if (zeroDeltaT.ok) {
    assert.equal(zeroDeltaT.outputs[0].value, '0');
    assert.equal(zeroDeltaT.outputs[1].value, '0');
  }

  // Mode B — Latent heat: melting 1 kg ice (334,000 J/kg = 334 kJ)
  const meltIce = heatCalc.calculate({
    mode: 'latent',
    mass: '1',
    massUnit: 'kg',
    latentHeat: '334000',
  });
  assert.equal(meltIce.ok, true);
  if (meltIce.ok) {
    assert.equal(Number(meltIce.outputs[0].value), 334000);
    assert.equal(meltIce.outputs[1].value, '334');
    assert.match(meltIce.outputs[2].value, /ΔT = 0/);
  }

  // Gram-to-kilogram conversion in latent mode (250 g ice = 83,500 J)
  const gramLatent = heatCalc.calculate({
    mode: 'latent',
    mass: '250',
    massUnit: 'g',
    latentHeat: '334000',
  });
  assert.equal(gramLatent.ok, true);
  if (gramLatent.ok) {
    assert.equal(gramLatent.outputs[0].value, '83500');
    assert.equal(gramLatent.outputs[1].value, '83.5');
  }

  // Validation: zero/negative/missing/invalid/overflow inputs
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '0', specificHeat: '4186', tInitial: '20', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '-2', specificHeat: '4186', tInitial: '20', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '2', specificHeat: '0', tInitial: '20', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '2', specificHeat: '-400', tInitial: '20', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'latent', mass: '1', latentHeat: '0' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'latent', mass: '1', latentHeat: '-100' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '', specificHeat: '4186', tInitial: '20', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '2', specificHeat: '4186', tInitial: 'abc', tFinal: '30' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'sensible', mass: '1e306', specificHeat: '1e5', tInitial: '0', tFinal: '100' }).ok, false);
  assert.equal(heatCalc.calculate({ mode: 'latent', mass: '1e306', latentHeat: '1e5' }).ok, false);

  // Mode switching field visibility
  const sensibleFields = heatCalc.fields
    .filter((f) => !f.visibleWhen || f.visibleWhen({ mode: 'sensible' }))
    .map((f) => f.name);
  assert.ok(sensibleFields.includes('specificHeat') && sensibleFields.includes('tInitial') && sensibleFields.includes('tFinal'));
  assert.ok(!sensibleFields.includes('latentHeat'));

  const latentFields = heatCalc.fields
    .filter((f) => !f.visibleWhen || f.visibleWhen({ mode: 'latent' }))
    .map((f) => f.name);
  assert.ok(latentFields.includes('latentHeat'));
  assert.ok(!latentFields.includes('specificHeat') && !latentFields.includes('tInitial') && !latentFields.includes('tFinal'));
});

test('Phase 4 Subgroup 3 (2/5): Buffer pH Calculator Modes A-D, validation, visibility & scientific accuracy', () => {
  const bufCalc = getCalc('chem-buffer-ph');

  // Mode A: Equal concentrations -> pH = pKa
  const eqAcetic = bufCalc.calculate({ mode: 'pka', pka: '4.76', concUnit: 'mol/L', baseConc: '0.10', acidConc: '0.10' });
  assert.equal(eqAcetic.ok, true);
  if (eqAcetic.ok) {
    assert.equal(eqAcetic.outputs[0].value, '4.760');
    assert.equal(eqAcetic.outputs[1].value, '1');
    assert.equal(eqAcetic.outputs[2].value, '0.2');
    assert.equal(eqAcetic.outputs[2].unit, 'mol/L');
  }

  // Mode A: 10:1 base:acid -> pH = pKa + 1; 1:10 -> pH = pKa - 1; shared mM units cancel identically
  const base10 = bufCalc.calculate({ mode: 'pka', pka: '4.76', concUnit: 'mM', baseConc: '100', acidConc: '10' });
  assert.equal(base10.ok, true);
  if (base10.ok) {
    assert.equal(base10.outputs[0].value, '5.760');
    assert.equal(base10.outputs[1].value, '10');
    assert.equal(base10.outputs[2].unit, 'mM');
  }

  const acid10 = bufCalc.calculate({ mode: 'pka', pka: '4.76', concUnit: 'mol/L', baseConc: '0.01', acidConc: '0.10' });
  assert.equal(acid10.ok, true);
  if (acid10.ok) {
    assert.equal(acid10.outputs[0].value, '3.760');
    assert.equal(acid10.outputs[1].value, '0.1');
  }

  // Mode B: Buffer pH from Ka
  const fromKa1e4 = bufCalc.calculate({ mode: 'ka', ka: '1e-4', concUnit: 'mol/L', baseConc: '1.0', acidConc: '0.1' });
  assert.equal(fromKa1e4.ok, true);
  if (fromKa1e4.ok) {
    assert.equal(fromKa1e4.outputs[0].value, '4.000'); // calculated pKa
    assert.equal(fromKa1e4.outputs[1].value, '5.000'); // 4.000 + log10(10)
    assert.equal(fromKa1e4.outputs[2].value, '10');
  }

  const smallKa = bufCalc.calculate({ mode: 'ka', ka: '1e-10', concUnit: 'mol/L', baseConc: '0.05', acidConc: '0.05' });
  assert.equal(smallKa.ok, true);
  if (smallKa.ok) {
    assert.equal(smallKa.outputs[0].value, '10.000');
    assert.equal(smallKa.outputs[1].value, '10.000');
  }

  // Mode C: Required conjugate base [A-]
  const reqBaseEqual = bufCalc.calculate({ mode: 'base', targetPh: '4.76', pka: '4.76', concUnit: 'mol/L', acidConc: '0.20' });
  assert.equal(reqBaseEqual.ok, true);
  if (reqBaseEqual.ok) assert.equal(reqBaseEqual.outputs[0].value, '0.2');

  const reqBase10x = bufCalc.calculate({ mode: 'base', targetPh: '5.76', pka: '4.76', concUnit: 'mM', acidConc: '50' });
  assert.equal(reqBase10x.ok, true);
  if (reqBase10x.ok) {
    assert.equal(reqBase10x.outputs[0].value, '500');
    assert.equal(reqBase10x.outputs[0].unit, 'mM');
  }

  // Mode D: Required weak acid [HA]
  const reqAcidEqual = bufCalc.calculate({ mode: 'acid', targetPh: '7.21', pka: '7.21', concUnit: 'mol/L', baseConc: '0.15' });
  assert.equal(reqAcidEqual.ok, true);
  if (reqAcidEqual.ok) assert.equal(reqAcidEqual.outputs[0].value, '0.15');

  const reqAcid10x = bufCalc.calculate({ mode: 'acid', targetPh: '3.76', pka: '4.76', concUnit: 'mol/L', baseConc: '0.02' });
  assert.equal(reqAcid10x.ok, true);
  if (reqAcid10x.ok) assert.equal(reqAcid10x.outputs[0].value, '0.2');

  // Validation, boundary, overflow & underflow rejection
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '4.76', baseConc: '0', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '4.76', baseConc: '-0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '4.76', baseConc: '0.1', acidConc: '0' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '4.76', baseConc: 'abc', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '', baseConc: '0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'pka', pka: '-50', baseConc: '0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'ka', ka: '0', baseConc: '0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'ka', ka: '-1e-5', baseConc: '0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'ka', ka: '1e-80', baseConc: '0.1', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'base', targetPh: '25', pka: '4.76', acidConc: '0.1' }).ok, false);
  assert.equal(bufCalc.calculate({ mode: 'base', targetPh: '15', pka: '0', acidConc: '1e305' }).ok, false); // overflow
  assert.equal(bufCalc.calculate({ mode: 'base', targetPh: '0', pka: '20', acidConc: '1e-305' }).ok, false); // underflow

  // Mode-aware field visibility & formula equations
  const visible = (mode: string) =>
    bufCalc.fields.filter((f) => !f.visibleWhen || f.visibleWhen({ mode })).map((f) => f.name);

  assert.ok(visible('pka').includes('pka') && !visible('pka').includes('ka') && !visible('pka').includes('targetPh'));
  assert.ok(visible('ka').includes('ka') && !visible('ka').includes('pka'));
  assert.ok(visible('base').includes('targetPh') && visible('base').includes('acidConc') && !visible('base').includes('baseConc'));
  assert.ok(visible('acid').includes('targetPh') && visible('acid').includes('baseConc') && !visible('acid').includes('acidConc'));

  assert.match(bufCalc.getFormulaTex?.({ mode: 'ka' }) ?? '', /-\\log_\{10\}\(K_a\)/);
  assert.match(bufCalc.getFormulaTex?.({ mode: 'base' }) ?? '', /10\^\{\\mathrm\{pH\} - \\mathrm\{p\}K_a\}/);
  assert.match(bufCalc.getFormulaTex?.({ mode: 'acid' }) ?? '', /\\frac\{\[\\mathrm\{A\}\^-\]\}/);
});

test('Phase 4 Subgroup 3 (3/5): Chemical Equilibrium Calculator Modes A-D, ICE table, validation & presets', () => {
  const eqCalc = getCalc('chem-equilibrium');

  // Mode A: Kc = ([C]^c * [D]^d) / ([A]^a * [B]^b) with stoichiometric exponents
  // Reaction: 2A + 1B ⇌ 1C + 3D; [A]=0.5 -> 0.25, [B]=0.5 -> 0.5 => denom = 0.125; [C]=2 -> 2, [D]=0.5 -> 0.125 => num = 0.25; Kc = 2
  const kcRes = eqCalc.calculate({
    mode: 'kc',
    coeffA: '2',
    coeffB: '1',
    coeffC: '1',
    coeffD: '3',
    concA: '0.5',
    concB: '0.5',
    concC: '2',
    concD: '0.5',
  });
  assert.equal(kcRes.ok, true);
  if (kcRes.ok) {
    assert.equal(kcRes.outputs[0].value, '2');
    assert.equal(kcRes.outputs[1].value, '0.25');
    assert.equal(kcRes.outputs[2].value, '0.125');
  }

  // Mode A validation: zero concentration, negative concentration, non-integer coefficients
  assert.equal(
    eqCalc.calculate({ mode: 'kc', coeffA: '1', coeffB: '1', coeffC: '1', coeffD: '1', concA: '0', concB: '1', concC: '1', concD: '1' }).ok,
    false,
  );
  assert.equal(
    eqCalc.calculate({ mode: 'kc', coeffA: '1', coeffB: '1', coeffC: '1', coeffD: '1', concA: '1', concB: '-0.5', concC: '1', concD: '1' }).ok,
    false,
  );
  assert.equal(
    eqCalc.calculate({ mode: 'kc', coeffA: '1.5', coeffB: '1', coeffC: '1', coeffD: '1', concA: '1', concB: '1', concC: '1', concD: '1' }).ok,
    false,
  );

  // Mode B: Qc calculation and comparison against Kc (<, >, =, and omitted)
  const qcForward = eqCalc.calculate({
    mode: 'qc',
    coeffA: '1',
    coeffB: '1',
    coeffC: '1',
    coeffD: '1',
    concA: '1.0',
    concB: '1.0',
    concC: '0.5',
    concD: '0.5',
    knownKc: '4',
  });
  assert.equal(qcForward.ok, true);
  if (qcForward.ok) {
    assert.equal(qcForward.outputs[0].value, '0.25');
    assert.match(qcForward.outputs[4].value, /Net forward reaction/i);
  }

  const qcReverse = eqCalc.calculate({
    mode: 'qc',
    coeffA: '1',
    coeffB: '1',
    coeffC: '1',
    coeffD: '1',
    concA: '0.2',
    concB: '0.2',
    concC: '1.0',
    concD: '1.0',
    knownKc: '4',
  });
  assert.equal(qcReverse.ok, true);
  if (qcReverse.ok) {
    assert.equal(qcReverse.outputs[0].value, '25');
    assert.match(qcReverse.outputs[4].value, /Net reverse reaction/i);
  }

  const qcAtEq = eqCalc.calculate({
    mode: 'qc',
    coeffA: '1',
    coeffB: '1',
    coeffC: '2',
    coeffD: '1',
    concA: '0.5',
    concB: '0.5',
    concC: '1.0',
    concD: '1.0',
    knownKc: '4',
  });
  assert.equal(qcAtEq.ok, true);
  if (qcAtEq.ok) {
    assert.equal(qcAtEq.outputs[0].value, '4');
    assert.match(qcAtEq.outputs[4].value, /At equilibrium/i);
  }

  const qcNoKc = eqCalc.calculate({
    mode: 'qc',
    coeffA: '1',
    coeffB: '1',
    coeffC: '1',
    coeffD: '1',
    concA: '1.0',
    concB: '1.0',
    concC: '0.5',
    concD: '0.5',
    knownKc: '',
  });
  assert.equal(qcNoKc.ok, true);
  if (qcNoKc.ok) {
    assert.equal(qcNoKc.outputs[0].value, '0.25');
    assert.match(qcNoKc.outputs[3].value, /supply Kc/i);
  }
  assert.equal(
    eqCalc.calculate({
      mode: 'qc',
      coeffA: '1',
      coeffB: '1',
      coeffC: '1',
      coeffD: '1',
      concA: '1.0',
      concB: '1.0',
      concC: '0.5',
      concD: '0.5',
      knownKc: '-4',
    }).ok,
    false,
  );

  // Mode C: 1:1 ICE table presets, reverse shift from product-only start & validation
  const iceProdFav = eqCalc.calculate({ mode: 'ice', initA: '1.0', initB: '0', iceKc: '4' });
  assert.equal(iceProdFav.ok, true);
  if (iceProdFav.ok) {
    assert.equal(iceProdFav.outputs[0].value, '0.8');
    assert.equal(iceProdFav.outputs[1].value, '0.2');
    assert.equal(iceProdFav.outputs[2].value, '0.8');
    assert.ok(iceProdFav.table && iceProdFav.table.headers.includes('Initial (mol/L)'));
    assert.equal(iceProdFav.table?.rows[0][3], '0.2');
    assert.equal(iceProdFav.table?.rows[1][3], '0.8');
  }

  const iceReactFav = eqCalc.calculate({ mode: 'ice', initA: '1.0', initB: '0', iceKc: '0.25' });
  assert.equal(iceReactFav.ok, true);
  if (iceReactFav.ok) {
    assert.equal(iceReactFav.outputs[0].value, '0.2');
    assert.equal(iceReactFav.outputs[1].value, '0.8');
    assert.equal(iceReactFav.outputs[2].value, '0.2');
  }

  // Product-only start (A0=0, B0=1.0, Kc=4): reverse reaction -> x = -0.2, [A]eq = 0.2, [B]eq = 0.8
  const iceProductOnly = eqCalc.calculate({ mode: 'ice', initA: '0', initB: '1.0', iceKc: '4' });
  assert.equal(iceProductOnly.ok, true);
  if (iceProductOnly.ok) {
    assert.equal(iceProductOnly.outputs[0].value, '-0.2');
    assert.equal(iceProductOnly.outputs[1].value, '0.2');
    assert.equal(iceProductOnly.outputs[2].value, '0.8');
  }

  // Non-zero mixed initial mixture (A0=0.6, B0=0.4, Kc=4): x = (2.4-0.4)/5 = 0.4 -> [A]eq=0.2, [B]eq=0.8
  const iceMixed = eqCalc.calculate({ mode: 'ice', initA: '0.6', initB: '0.4', iceKc: '4' });
  assert.equal(iceMixed.ok, true);
  if (iceMixed.ok) {
    assert.equal(iceMixed.outputs[0].value, '0.4');
    assert.equal(iceMixed.outputs[1].value, '0.2');
    assert.equal(iceMixed.outputs[2].value, '0.8');
  }

  assert.equal(eqCalc.calculate({ mode: 'ice', initA: '0', initB: '0', iceKc: '4' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'ice', initA: '-1', initB: '0', iceKc: '4' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'ice', initA: '1', initB: '-0.1', iceKc: '4' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'ice', initA: '1', initB: '0', iceKc: '0' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'ice', initA: '1', initB: '0', iceKc: '-2' }).ok, false);

  // Mode D: K from standard Gibbs energy (ΔG° = -5.708 kJ/mol at 298.15 K -> K ≈ 10)
  const gibbs10 = eqCalc.calculate({ mode: 'gibbs', deltaG: '-5.708', deltaGUnit: 'kJ/mol', tempK: '298.15' });
  assert.equal(gibbs10.ok, true);
  if (gibbs10.ok) {
    const kVal = Number(gibbs10.outputs[0].value);
    assert.ok(Math.abs(kVal - 10) < 0.01, `Expected K ≈ 10, got ${gibbs10.outputs[0].value}`);
  }

  const gibbsPositive = eqCalc.calculate({ mode: 'gibbs', deltaG: '10', deltaGUnit: 'kJ/mol', tempK: '298.15' });
  assert.equal(gibbsPositive.ok, true);
  if (gibbsPositive.ok) assert.ok(Number(gibbsPositive.outputs[0].value) < 1);

  const gibbsNegativeJ = eqCalc.calculate({ mode: 'gibbs', deltaG: '-10000', deltaGUnit: 'J/mol', tempK: '298.15' });
  assert.equal(gibbsNegativeJ.ok, true);
  if (gibbsNegativeJ.ok) assert.ok(Number(gibbsNegativeJ.outputs[0].value) > 1);

  assert.equal(eqCalc.calculate({ mode: 'gibbs', deltaG: '-5.708', deltaGUnit: 'kJ/mol', tempK: '0' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'gibbs', deltaG: '-5.708', deltaGUnit: 'kJ/mol', tempK: '-298' }).ok, false);
  assert.equal(eqCalc.calculate({ mode: 'gibbs', deltaG: '-5000', deltaGUnit: 'kJ/mol', tempK: '298.15' }).ok, false); // overflow
  assert.equal(eqCalc.calculate({ mode: 'gibbs', deltaG: '5000', deltaGUnit: 'kJ/mol', tempK: '298.15' }).ok, false); // underflow

  // Mode-aware field visibility & dynamic KaTeX formula rendering
  const visible = (mode: string) =>
    eqCalc.fields.filter((f) => !f.visibleWhen || f.visibleWhen({ mode })).map((f) => f.name);

  assert.ok(visible('kc').includes('coeffA') && visible('kc').includes('concA') && !visible('kc').includes('knownKc') && !visible('kc').includes('initA'));
  assert.ok(visible('qc').includes('knownKc') && visible('qc').includes('concA') && !visible('qc').includes('deltaG'));
  assert.ok(visible('ice').includes('initA') && visible('ice').includes('initB') && visible('ice').includes('iceKc') && !visible('ice').includes('coeffA'));
  assert.ok(visible('gibbs').includes('deltaG') && visible('gibbs').includes('tempK') && !visible('gibbs').includes('initA'));

  assert.match(eqCalc.getFormulaTex?.({ mode: 'qc' }) ?? '', /Q_c =/);
  assert.match(eqCalc.getFormulaTex?.({ mode: 'ice' }) ?? '', /B_0 \+ x/);
  assert.match(eqCalc.getFormulaTex?.({ mode: 'gibbs' }) ?? '', /\\Delta G\^\{\\circ\}|Delta G\^\\circ/);
});

test('Phase 4 Subgroup 3 (4/5): Electrochemistry Calculator Modes A-D, log K safety, Nernst & validation', () => {
  const elCalc = getCalc('chem-electrochemistry');

  // Mode A: Positive, negative, and zero standard cell potential (reduction potentials vs SHE)
  const daniell = elCalc.calculate({ mode: 'cell', eCathode: '0.34', eAnode: '-0.76' });
  assert.equal(daniell.ok, true);
  if (daniell.ok) {
    assert.equal(daniell.outputs[0].value, '1.1');
    assert.match(daniell.outputs[1].value, /spontaneous/i);
  }

  const nonSpont = elCalc.calculate({ mode: 'cell', eCathode: '-0.76', eAnode: '0.34' });
  assert.equal(nonSpont.ok, true);
  if (nonSpont.ok) {
    assert.equal(nonSpont.outputs[0].value, '-1.1');
    assert.match(nonSpont.outputs[1].value, /non-spontaneous/i);
  }

  const zeroCell = elCalc.calculate({ mode: 'cell', eCathode: '0', eAnode: '0' });
  assert.equal(zeroCell.ok, true);
  if (zeroCell.ok) {
    assert.equal(zeroCell.outputs[0].value, '0');
    assert.match(zeroCell.outputs[1].value, /balance|ΔG° = 0/i);
  }

  assert.equal(elCalc.calculate({ mode: 'cell', eCathode: 'NaN', eAnode: '0' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'cell', eCathode: '0.34', eAnode: '' }).ok, false);

  // Mode B: Gibbs free energy ΔG° = -nFE°cell (independent ref: -2 * 96485.33212 * 1.10 = -212267.73 J/mol = -212.27 kJ/mol)
  const gibbsDaniell = elCalc.calculate({ mode: 'gibbs', eCellInput: '1.10', electrons: '2' });
  assert.equal(gibbsDaniell.ok, true);
  if (gibbsDaniell.ok) {
    assert.ok(Math.abs(Number(gibbsDaniell.outputs[0].value) - -212.27) < 0.02);
    assert.ok(Math.abs(Number(gibbsDaniell.outputs[1].value) - -212268) < 2);
    assert.match(gibbsDaniell.outputs[2].value, /ΔG° < 0/i);
  }

  const gibbsNonSpont = elCalc.calculate({ mode: 'gibbs', eCellInput: '-0.50', electrons: '1' });
  assert.equal(gibbsNonSpont.ok, true);
  if (gibbsNonSpont.ok) {
    assert.ok(Math.abs(Number(gibbsNonSpont.outputs[0].value) - 48.243) < 0.01);
    assert.match(gibbsNonSpont.outputs[2].value, /ΔG° > 0/i);
  }

  // Electron-number validation (positive integer n required)
  assert.equal(elCalc.calculate({ mode: 'gibbs', eCellInput: '1.10', electrons: '0' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'gibbs', eCellInput: '1.10', electrons: '-2' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'gibbs', eCellInput: '1.10', electrons: '1.5' }).ok, false);

  // Mode C: Equilibrium constant from E°cell at 298.15 K and 500 K
  // Ref at 298.15 K: ln K = 212267.730664 / 2478.95702956 = 85.6278; log10 K = 37.1877; K = 1.5407e37
  const eq298 = elCalc.calculate({ mode: 'eq', eCellInput: '1.10', electrons: '2', tempK: '298.15' });
  assert.equal(eq298.ok, true);
  if (eq298.ok) {
    assert.ok(Math.abs(Number(eq298.outputs[0].value) - 85.6278) < 0.002);
    assert.ok(Math.abs(Number(eq298.outputs[1].value) - 37.1877) < 0.002);
    assert.ok(Math.abs(Number(eq298.outputs[2].value) - 1.5407e37) < 1e33);
  }

  // Ref at 500 K: ln K = 212267.730664 / (8.314462618 * 500) = 51.0598
  const eq500 = elCalc.calculate({ mode: 'eq', eCellInput: '1.10', electrons: '2', tempK: '500' });
  assert.equal(eq500.ok, true);
  if (eq500.ok) {
    assert.ok(Math.abs(Number(eq500.outputs[0].value) - 51.0598) < 0.002);
  }

  // Very large & very small logarithmic results (beyond IEEE-754 exp range ±700) handled safely without Infinity/0
  const eqHuge = elCalc.calculate({ mode: 'eq', eCellInput: '10', electrons: '2', tempK: '298.15' });
  assert.equal(eqHuge.ok, true);
  if (eqHuge.ok) {
    assert.ok(Number(eqHuge.outputs[0].value) > 770);
    assert.match(eqHuge.outputs[2].value, /Omitted from Float64/);
    assert.match(eqHuge.outputs[3].value, /overflows IEEE-754/i);
  }

  const eqTiny = elCalc.calculate({ mode: 'eq', eCellInput: '-10', electrons: '2', tempK: '298.15' });
  assert.equal(eqTiny.ok, true);
  if (eqTiny.ok) {
    assert.ok(Number(eqTiny.outputs[0].value) < -770);
    assert.match(eqTiny.outputs[2].value, /Omitted from Float64/);
    assert.match(eqTiny.outputs[3].value, /underflows IEEE-754/i);
  }

  assert.equal(elCalc.calculate({ mode: 'eq', eCellInput: '1.10', electrons: '2', tempK: '0' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'eq', eCellInput: '1e305', electrons: '2', tempK: '298.15' }).ok, false);

  // Mode D: Nernst equation at Q = 1, Q < 1, Q > 1, extreme Q, and invalid Q
  const nernstEq1 = elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '1' });
  assert.equal(nernstEq1.ok, true);
  if (nernstEq1.ok) {
    assert.equal(nernstEq1.outputs[0].value, '1.1');
    assert.equal(nernstEq1.outputs[1].value, '0');
  }

  // Q = 0.01 -> E = 1.10 + 0.059159 = 1.1592 V
  const nernstSmallQ = elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '0.01' });
  assert.equal(nernstSmallQ.ok, true);
  if (nernstSmallQ.ok) {
    assert.ok(Math.abs(Number(nernstSmallQ.outputs[0].value) - 1.15916) < 0.0005);
  }

  // Q = 100 -> E = 1.10 - 0.059159 = 1.0408 V
  const nernstLargeQ = elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '100' });
  assert.equal(nernstLargeQ.ok, true);
  if (nernstLargeQ.ok) {
    assert.ok(Math.abs(Number(nernstLargeQ.outputs[0].value) - 1.04084) < 0.0005);
  }

  // Extreme positive Q (1e200 and 1e-200) and overflow/underflow rejections
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '1e200' }).ok, true);
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '1e-200' }).ok, true);
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '0' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '-5' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '1e400' }).ok, false);
  assert.equal(elCalc.calculate({ mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '1e-350' }).ok, false);

  // Mode-aware field visibility & dynamic KaTeX formulas
  const visible = (mode: string) =>
    elCalc.fields.filter((f) => !f.visibleWhen || f.visibleWhen({ mode })).map((f) => f.name);

  assert.ok(visible('cell').includes('eCathode') && visible('cell').includes('eAnode') && !visible('cell').includes('electrons'));
  assert.ok(visible('gibbs').includes('eCellInput') && visible('gibbs').includes('electrons') && !visible('gibbs').includes('tempK'));
  assert.ok(visible('eq').includes('tempK') && visible('eq').includes('electrons') && !visible('eq').includes('reactionQ'));
  assert.ok(visible('nernst').includes('reactionQ') && visible('nernst').includes('tempK') && !visible('nernst').includes('eCathode'));

  assert.match(elCalc.getFormulaTex?.({ mode: 'gibbs' }) ?? '', /-n F E\^\\circ/);
  assert.match(elCalc.getFormulaTex?.({ mode: 'eq' }) ?? '', /\\ln K =/);
  assert.match(elCalc.getFormulaTex?.({ mode: 'nernst' }) ?? '', /\\ln Q/);
});

test('Phase 4 Subgroup 3 (5/5): Chemical Kinetics Calculator Modes A-E, edge cases & Arrhenius checks', () => {
  const kinCalc = getCalc('chem-kinetics');

  // Mode A: Reactant disappearance & product formation rates + invalid validation
  const reactRate = kinCalc.calculate({ mode: 'rate', speciesRole: 'reactant', cInit: '0.80', cFinal: '0.50', elapsedTime: '30' });
  assert.equal(reactRate.ok, true);
  if (reactRate.ok) {
    assert.equal(reactRate.outputs[0].value, '0.01');
    assert.equal(reactRate.outputs[1].value, '−0.3');
  }

  const prodRate = kinCalc.calculate({ mode: 'rate', speciesRole: 'product', cInit: '0.0', cFinal: '0.60', elapsedTime: '20' });
  assert.equal(prodRate.ok, true);
  if (prodRate.ok) {
    assert.equal(prodRate.outputs[0].value, '0.03');
    assert.equal(prodRate.outputs[1].value, '+0.6');
  }

  assert.equal(kinCalc.calculate({ mode: 'rate', speciesRole: 'reactant', cInit: '0.50', cFinal: '0.80', elapsedTime: '10' }).ok, false);
  assert.equal(kinCalc.calculate({ mode: 'rate', speciesRole: 'product', cInit: '0.80', cFinal: '0.50', elapsedTime: '10' }).ok, false);
  assert.equal(kinCalc.calculate({ mode: 'rate', speciesRole: 'reactant', cInit: '0.80', cFinal: '0.50', elapsedTime: '0' }).ok, false);
  assert.equal(kinCalc.calculate({ mode: 'rate', speciesRole: 'reactant', cInit: '-0.1', cFinal: '0.50', elapsedTime: '10' }).ok, false);

  // Mode B: Rate law & rate constant for 0th, 1st, 2nd, 3rd, and higher orders + zero concentration guards
  const rl0 = kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.012', concA: '0', concB: '0.5', orderM: '0', orderN: '0' });
  assert.equal(rl0.ok, true);
  if (rl0.ok) {
    assert.equal(rl0.outputs[0].value, '0.012');
    assert.equal(rl0.outputs[0].unit, 'mol/(L·s)');
    assert.equal(rl0.outputs[1].value, '0');
  }

  const rl1 = kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.025', concA: '0.50', concB: '1.0', orderM: '1', orderN: '0' });
  assert.equal(rl1.ok, true);
  if (rl1.ok) {
    assert.equal(rl1.outputs[0].value, '0.05');
    assert.equal(rl1.outputs[0].unit, 's⁻¹');
  }

  const rl2 = kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.04', concA: '0.50', concB: '0.40', orderM: '1', orderN: '1' });
  assert.equal(rl2.ok, true);
  if (rl2.ok) {
    assert.equal(rl2.outputs[0].value, '0.2');
    assert.equal(rl2.outputs[0].unit, 'L/(mol·s)');
    assert.equal(rl2.outputs[1].value, '2');
  }

  const rl4 = kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.016', concA: '2', concB: '1', orderM: '3', orderN: '1' });
  assert.equal(rl4.ok, true);
  if (rl4.ok) {
    assert.equal(rl4.outputs[0].value, '0.002');
    assert.equal(rl4.outputs[0].unit, '(mol·L⁻¹)^(-3)·s⁻¹');
  }

  assert.equal(kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.025', concA: '0', concB: '1.0', orderM: '1', orderN: '0' }).ok, false);
  assert.equal(kinCalc.calculate({ mode: 'ratelaw', measuredRate: '0.025', concA: '0.50', concB: '1.0', orderM: '1.5', orderN: '0' }).ok, false);

  // Mode C: Integrated rate laws (0th, 1st, 2nd), zero-order exact endpoint & negative rejection
  const int0Mid = kinCalc.calculate({ mode: 'integrated', kineticsOrder: '0', conc0: '1.0', rateConst: '0.05', decayTime: '10' });
  assert.equal(int0Mid.ok, true);
  if (int0Mid.ok) assert.equal(int0Mid.outputs[0].value, '0.5');

  const int0ExactEnd = kinCalc.calculate({ mode: 'integrated', kineticsOrder: '0', conc0: '1.0', rateConst: '0.05', decayTime: '20' });
  assert.equal(int0ExactEnd.ok, true);
  if (int0ExactEnd.ok) {
    assert.equal(int0ExactEnd.outputs[0].value, '0');
    assert.equal(int0ExactEnd.outputs[2].value, '0.00%');
  }

  assert.equal(kinCalc.calculate({ mode: 'integrated', kineticsOrder: '0', conc0: '1.0', rateConst: '0.05', decayTime: '25' }).ok, false);

  // 1st order: [A]0 = 1.0, k = 0.05, t = 20 -> 1 * exp(-1) = 0.367879
  const int1 = kinCalc.calculate({ mode: 'integrated', kineticsOrder: '1', conc0: '1.0', rateConst: '0.05', decayTime: '20' });
  assert.equal(int1.ok, true);
  if (int1.ok) assert.ok(Math.abs(Number(int1.outputs[0].value) - 0.36788) < 0.0005);

  // 2nd order: 1/[A]t = 1/1.0 + 0.5*2 = 2 -> [A]t = 0.5
  const int2 = kinCalc.calculate({ mode: 'integrated', kineticsOrder: '2', conc0: '1.0', rateConst: '0.5', decayTime: '2' });
  assert.equal(int2.ok, true);
  if (int2.ok) assert.equal(int2.outputs[0].value, '0.5');

  assert.equal(kinCalc.calculate({ mode: 'integrated', kineticsOrder: '1', conc0: '1.0', rateConst: '10', decayTime: '100' }).ok, false); // exp(-1000) underflow

  // Mode D: Half-life for 0th, 1st, 2nd orders + k = 0 infinite half-life
  const th0 = kinCalc.calculate({ mode: 'halflife', kineticsOrder: '0', conc0: '2.0', rateConst: '0.1' });
  assert.equal(th0.ok, true);
  if (th0.ok) assert.equal(th0.outputs[0].value, '10');

  const th1 = kinCalc.calculate({ mode: 'halflife', kineticsOrder: '1', rateConst: '0.01' });
  assert.equal(th1.ok, true);
  if (th1.ok) {
    assert.ok(Math.abs(Number(th1.outputs[0].value) - 69.3147) < 0.01);
    assert.equal(th1.outputs[1].unit, 'min');
  }

  const th2 = kinCalc.calculate({ mode: 'halflife', kineticsOrder: '2', conc0: '0.5', rateConst: '0.2' });
  assert.equal(th2.ok, true);
  if (th2.ok) assert.equal(th2.outputs[0].value, '10');

  const thZeroK = kinCalc.calculate({ mode: 'halflife', kineticsOrder: '1', rateConst: '0' });
  assert.equal(thZeroK.ok, true);
  if (thZeroK.ok) assert.match(thZeroK.outputs[0].value, /∞.*No reaction/);

  // Mode E: Arrhenius single-T, two-T, Ea units (kJ/mol vs J/mol), overflow/underflow & invalid values
  // Ref single-T: Ea = 50000 J/mol, T = 298.15 K -> -Ea/RT = -20.16977; k = 1e11 * exp(-20.16977) = 173.932
  const arrSingleKj = kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'single', actEnergy: '50', eaUnit: 'kJ/mol', freqFactor: '1e11', tempK: '298.15' });
  const arrSingleJ = kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'single', actEnergy: '50000', eaUnit: 'J/mol', freqFactor: '1e11', tempK: '298.15' });
  assert.equal(arrSingleKj.ok, true);
  assert.equal(arrSingleJ.ok, true);
  if (arrSingleKj.ok && arrSingleJ.ok) {
    assert.ok(Math.abs(Number(arrSingleKj.outputs[0].value) - 173.932) < 0.1);
    assert.equal(arrSingleKj.outputs[0].value, arrSingleJ.outputs[0].value);
  }

  // Ref two-T: Ea = 50 kJ/mol, k1 = 0.01, T1 = 298.15 K, T2 = 318.15 K -> ln(k2/k1) = 1.26778, k2 = 0.035530
  const arrTwoT = kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'twoT', actEnergy: '50', eaUnit: 'kJ/mol', rateK1: '0.01', temp1K: '298.15', temp2K: '318.15' });
  assert.equal(arrTwoT.ok, true);
  if (arrTwoT.ok) {
    assert.ok(Math.abs(Number(arrTwoT.outputs[0].value) - 0.03553) < 0.0002);
    assert.ok(Math.abs(Number(arrTwoT.outputs[1].value) - 3.553) < 0.01);
  }

  assert.equal(kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'single', actEnergy: '5000', eaUnit: 'kJ/mol', freqFactor: '1e11', tempK: '298.15' }).ok, false); // underflow
  assert.equal(kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'twoT', actEnergy: '5000', eaUnit: 'kJ/mol', rateK1: '0.01', temp1K: '200', temp2K: '1000' }).ok, false); // overflow
  assert.equal(kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'single', actEnergy: '50', eaUnit: 'kJ/mol', freqFactor: '1e11', tempK: '0' }).ok, false);
  assert.equal(kinCalc.calculate({ mode: 'arrhenius', arrheniusForm: 'single', actEnergy: 'abc', eaUnit: 'kJ/mol', freqFactor: '1e11', tempK: '298.15' }).ok, false);

  // Field visibility & dynamic formulas across modes
  const visible = (inputs: Record<string, string>) =>
    kinCalc.fields.filter((f) => !f.visibleWhen || f.visibleWhen(inputs)).map((f) => f.name);

  assert.ok(visible({ mode: 'rate' }).includes('speciesRole') && !visible({ mode: 'rate' }).includes('rateConst'));
  assert.ok(visible({ mode: 'ratelaw' }).includes('orderM') && visible({ mode: 'ratelaw' }).includes('measuredRate'));
  assert.ok(visible({ mode: 'integrated', kineticsOrder: '1' }).includes('decayTime') && visible({ mode: 'integrated', kineticsOrder: '1' }).includes('conc0'));
  assert.ok(!visible({ mode: 'halflife', kineticsOrder: '1' }).includes('conc0'));
  assert.ok(visible({ mode: 'halflife', kineticsOrder: '2' }).includes('conc0'));
  assert.ok(visible({ mode: 'arrhenius', arrheniusForm: 'single' }).includes('freqFactor') && !visible({ mode: 'arrhenius', arrheniusForm: 'single' }).includes('rateK1'));
  assert.ok(visible({ mode: 'arrhenius', arrheniusForm: 'twoT' }).includes('rateK1') && !visible({ mode: 'arrhenius', arrheniusForm: 'twoT' }).includes('freqFactor'));

  assert.match(kinCalc.getFormulaTex?.({ mode: 'rate', speciesRole: 'product' }) ?? '', /Delta\[\\mathrm\{P\}\]/);
  assert.match(kinCalc.getFormulaTex?.({ mode: 'ratelaw' }) ?? '', /k\[\\mathrm\{A\}\]\^m/);
  assert.match(kinCalc.getFormulaTex?.({ mode: 'integrated', kineticsOrder: '2' }) ?? '', /\\frac\{1\}\{\[\\mathrm\{A\}\]_t\}/);
  assert.match(kinCalc.getFormulaTex?.({ mode: 'halflife', kineticsOrder: '0' }) ?? '', /2k/);
  assert.match(kinCalc.getFormulaTex?.({ mode: 'arrhenius', arrheniusForm: 'twoT' }) ?? '', /\\frac\{k_2\}\{k_1\}/);
});

test('Phase 4 Subgroup 4: UI consistency, dynamic units, optional/decimal metadata, mode switching & edge formatting', () => {
  // 1. Dynamic unit tracking on Biology & Chemistry calculators
  const bmi = getCalc('bio-bmi');
  const bmiHeight = bmi.fields.find((f) => f.name === 'height');
  const bmiMass = bmi.fields.find((f) => f.name === 'mass');
  assert.equal(bmiMass?.step, 'any');
  assert.equal(bmiHeight?.step, 'any');
  assert.equal(bmiHeight?.getUnit?.({ heightUnit: 'm' }), 'm');
  assert.equal(bmiHeight?.getUnit?.({ heightUnit: 'cm' }), 'cm');

  const hw = getCalc('bio-hardy-weinberg');
  assert.equal(hw.fields.find((f) => f.name === 'value')?.step, 'any');

  const mag = getCalc('bio-magnification');
  assert.equal(mag.fields.find((f) => f.name === 'imageSize')?.getUnit?.({ imageUnit: 'um' }), 'µm');
  assert.equal(mag.fields.find((f) => f.name === 'actualSize')?.getUnit?.({ actualUnit: 'nm' }), 'nm');

  // 2. Display unit µM consistency without breaking uM input conversion
  const ph = getCalc('chem-ph');
  assert.equal(ph.fields.find((f) => f.name === 'concentration')?.getUnit?.({ concUnit: 'uM' }), 'µM');
  const phMicro = ph.calculate({ species: 'H', concentration: '100', concUnit: 'uM' });
  assert.equal(phMicro.ok, true);
  if (phMicro.ok) {
    assert.equal(phMicro.outputs[0].value, '4.000');
    assert.match(phMicro.steps[0], /100 µM = 1\.000e-4 mol\/L/);
  }

  const buf = getCalc('chem-buffer-ph');
  assert.equal(buf.fields.find((f) => f.name === 'baseConc')?.getUnit?.({ concUnit: 'uM' }), 'µM');
  const bufMicro = buf.calculate({ mode: 'pka', pka: '4.76', concUnit: 'uM', baseConc: '50', acidConc: '50' });
  assert.equal(bufMicro.ok, true);
  if (bufMicro.ok) assert.equal(bufMicro.outputs[2].unit, 'µM');

  // 3. Required vs optional metadata integrity across all 42 calculators
  assert.equal(getCalc('chem-equilibrium').fields.find((f) => f.name === 'knownKc')?.required, false);
  assert.equal(getCalc('chem-empirical-formula').fields.find((f) => f.name === 'targetMolarMass')?.required, false);

  // 4. Mode switching + preset default-merging consistency across all 42 calculators
  for (const calc of ALL_CALCULATORS) {
    const defaults = Object.fromEntries(calc.fields.map((f) => [f.name, f.defaultValue]));
    const modeField = calc.fields.find((f) => f.type === 'select' && f.options && f.options.length > 0);
    if (modeField?.options) {
      for (const opt of modeField.options) {
        const merged = { ...defaults, ...calc.presets?.[0]?.values, [modeField.name]: opt.value };
        const res = calc.calculate(merged);
        assert.equal(
          res.ok,
          true,
          `Mode switch ${calc.id}.${modeField.name}=${opt.value} after preset failed: ${!res.ok ? res.error : ''}`,
        );
        const tex = calc.getFormulaTex ? calc.getFormulaTex(merged) : calc.formulaTex;
        assert.ok(tex.trim().length > 0, `Empty formulaTex on ${calc.id} (${opt.value})`);
      }
    }
  }

  // 5. Edge-case formatSci precision & boundary behavior
  assert.equal(formatSci(0, 4), '0');
  assert.equal(formatSci(-12.345, 4), '-12.35');
  assert.equal(formatSci(0.0005, 4), '5.000e-4');
  assert.equal(formatSci(123456, 4), '1.235e+5');
  assert.equal(formatSci(Number.POSITIVE_INFINITY, 4), 'Out of range');
});

test('Phase 4 Subgroup 5: shared unit conversions, cross-calculator consistency & numerical reliability across all 42 calculators', () => {
  // 1. Exhaustive shared SI conversion utility checks
  assert.equal(convertMassToKg(250, 'g'), 0.25);
  assert.equal(convertMassToKg(500, 'mg'), 0.0005);
  assert.equal(convertMassToGrams(1.5, 'kg'), 1500);
  assert.equal(convertMassToGrams(250, 'mg'), 0.25);
  assert.equal(convertLengthToMeters(2.5, 'km'), 2500);
  assert.equal(convertLengthToMeters(25, 'cm'), 0.25);
  assert.equal(convertLengthToMeters(50, 'mm'), 0.05);
  assert.equal(convertLengthToMeters(1000, 'um'), 0.001);
  assert.equal(convertLengthToMeters(500, 'nm'), 5e-7);
  assert.equal(convertTimeToSeconds(2.5, 'min'), 150);
  assert.equal(convertTimeToSeconds(1.5, 'h'), 5400);
  assert.equal(convertSpeedToMs(72, 'km/h'), 20);
  assert.equal(convertVolumeToLiters(250, 'mL'), 0.25);
  assert.equal(convertConcToMolar(250, 'mM'), 0.25);
  assert.equal(convertConcToMolar(500, 'uM'), 0.0005);
  assert.equal(convertPressureToKpa(1, 'atm'), 101.325);
  assert.equal(convertPressureToKpa(1.5, 'bar'), 150);
  assert.equal(convertPressureToKpa(5000, 'Pa'), 5);
  assert.equal(convertTempToKelvin(-273.15, 'C'), 0);
  assert.equal(convertTempToKelvin(25, 'C'), 298.15);
  assert.equal(convertFrequencyToHz(2.4, 'GHz'), 2.4e9);
  assert.equal(convertFrequencyToHz(100, 'MHz'), 1e8);
  assert.equal(convertFrequencyToHz(5, 'kHz'), 5000);

  // 2. Exhaustive representation check: verify independent reference & boundary behavior for every calculator ID
  const verifiedCases: Array<{
    id: string;
    valid: Record<string, string>;
    outputIndex?: number;
    expectedFirstNumber?: number;
    tol?: number;
    expectedExact?: string;
    invalid?: Record<string, string>;
  }> = [
    { id: 'bio-bmi', valid: { mass: '72', height: '1.80', heightUnit: 'm' }, expectedFirstNumber: 22.22, tol: 0.02, invalid: { mass: '70', height: '1e-200', heightUnit: 'm' } },
    { id: 'bio-hardy-weinberg', valid: { mode: 'q2', value: '0.16' }, expectedFirstNumber: 0.6, tol: 1e-4, invalid: { mode: 'p', value: '1.2' } },
    { id: 'bio-genetic-prob', valid: { parent1: 'Aa', parent2: 'aa' }, expectedExact: '0.00 (0%)', invalid: { parent1: 'invalid', parent2: 'Aa' } },
    { id: 'bio-magnification', valid: { imageSize: '40', imageUnit: 'mm', actualSize: '80', actualUnit: 'um' }, expectedExact: '500×', invalid: { imageSize: '1e305', imageUnit: 'mm', actualSize: '1e-10', actualUnit: 'nm' } },
    { id: 'bio-fov', valid: { fov1: '2.0', m1: '40', m2: '400' }, expectedExact: '0.2 mm', invalid: { fov1: '1e308', m1: '1e5', m2: '1' } },
    { id: 'bio-cell-division', valid: { n0: '50', time: '3', genTime: '1' }, outputIndex: 1, expectedFirstNumber: 400, tol: 1e-6, invalid: { n0: '50', time: '5000', genTime: '0.5' } },
    { id: 'chem-mole', valid: { mass: '44.01', massUnit: 'g', molarMass: '44.01' }, expectedFirstNumber: 1, tol: 1e-5, invalid: { mass: '0', massUnit: 'g', molarMass: '18' } },
    { id: 'chem-molarity', valid: { moles: '0.25', volume: '500', volUnit: 'mL' }, expectedFirstNumber: 0.5, tol: 1e-5, invalid: { moles: '1', volume: '0', volUnit: 'L' } },
    { id: 'chem-molality', valid: { moles: '0.6', solventMass: '1500', massUnit: 'g' }, expectedFirstNumber: 0.4, tol: 1e-5, invalid: { moles: '1', solventMass: '0', massUnit: 'kg' } },
    { id: 'chem-molecular-mass', valid: { formula: 'Ca(OH)2' }, expectedFirstNumber: 74.092, tol: 0.05, invalid: { formula: 'Ca()2' } },
    { id: 'chem-percent-comp', valid: { formula: 'CH4' }, expectedFirstNumber: 16.043, tol: 0.02, invalid: { formula: 'Xy2' } },
    { id: 'chem-dilution', valid: { solveFor: 'V1', c1: '0.3', volUnit: 'L', v2: '1.0', third: '0.3' }, expectedExact: '1', invalid: { solveFor: 'V1', c1: '1', volUnit: 'L', v2: '1', third: '2' } },
    { id: 'chem-ph', valid: { species: 'H', concentration: '1e-7', concUnit: 'mol/L' }, expectedFirstNumber: 6.791, tol: 0.005, invalid: { species: 'H', concentration: '0', concUnit: 'mol/L' } },
    { id: 'chem-gas-laws', valid: { solveFor: 'V', p: '1', pUnit: 'atm', n: '1', t: '0', tUnit: 'C' }, expectedFirstNumber: 22.414, tol: 0.02, invalid: { solveFor: 'V', p: '1', pUnit: 'atm', n: '1', t: '-273.15', tUnit: 'C' } },
    { id: 'chem-stoichiometry', valid: { massA: '16.04', molarA: '16.04', coeffA: '1', molarB: '44.01', coeffB: '1' }, outputIndex: 2, expectedFirstNumber: 44.01, tol: 1e-2, invalid: { massA: '1e305', molarA: '1', coeffA: '1', molarB: '1e10', coeffB: '1' } },
    { id: 'chem-empirical-formula', valid: { composition: 'H:11.19, O:88.81', targetMolarMass: '' }, expectedExact: 'H2O', invalid: { composition: 'C:40, C:60', targetMolarMass: '' } },
    { id: 'chem-limiting-reagent', valid: { massA: '2.016', molarA: '2.016', coeffA: '2', massB: '31.998', molarB: '31.998', coeffB: '1', molarC: '18.015', coeffC: '2' }, expectedExact: 'Reactant A', invalid: { massA: '-1', molarA: '2', coeffA: '1', massB: '2', molarB: '2', coeffB: '1', molarC: '4', coeffC: '1' } },
    { id: 'chem-buffer-ph', valid: { mode: 'base', targetPh: '5.76', pka: '4.76', concUnit: 'mol/L', acidConc: '0.1' }, expectedFirstNumber: 1, tol: 1e-6, invalid: { mode: 'ka', ka: '0', baseConc: '0.1', acidConc: '0.1' } },
    { id: 'chem-equilibrium', valid: { mode: 'ice', initA: '0', initB: '1.0', iceKc: '4' }, expectedFirstNumber: -0.2, tol: 1e-6, invalid: { mode: 'ice', initA: '0', initB: '0', iceKc: '4' } },
    { id: 'chem-electrochemistry', valid: { mode: 'nernst', eCellInput: '1.10', electrons: '2', tempK: '298.15', reactionQ: '100' }, expectedFirstNumber: 1.04084, tol: 5e-4, invalid: { mode: 'nernst', eCellInput: '1.10', electrons: '1.5', tempK: '298.15', reactionQ: '1' } },
    { id: 'chem-kinetics', valid: { mode: 'halflife', kineticsOrder: '2', conc0: '0.5', rateConst: '0.2' }, expectedFirstNumber: 10, tol: 1e-6, invalid: { mode: 'integrated', kineticsOrder: '0', conc0: '1', rateConst: '0.5', decayTime: '3' } },
    { id: 'phys-speed', valid: { distance: '72', distUnit: 'km', time: '2', timeUnit: 'h' }, expectedFirstNumber: 10, tol: 1e-6, invalid: { distance: '10', distUnit: 'm', time: '0', timeUnit: 's' } },
    { id: 'phys-velocity', valid: { displacement: '-90', time: '15' }, expectedFirstNumber: -6, tol: 1e-6, invalid: { displacement: '1e308', time: '0.1' } },
    { id: 'phys-acceleration', valid: { u: '10', v: '30', t: '4' }, expectedFirstNumber: 5, tol: 1e-6, invalid: { u: '0', v: '1e308', t: '0.1' } },
    { id: 'phys-force', valid: { mass: '500', massUnit: 'g', accel: '-4' }, expectedFirstNumber: -2, tol: 1e-6, invalid: { mass: '0', massUnit: 'kg', accel: '4' } },
    { id: 'phys-work', valid: { force: '50', distance: '8', angle: '180' }, expectedFirstNumber: -400, tol: 1e-6, invalid: { force: '-5', distance: '8', angle: '0' } },
    { id: 'phys-energy', valid: { mass: '2', massUnit: 'kg', speed: '36', speedUnit: 'km/h', height: '0', heightUnit: 'm' }, expectedFirstNumber: 100, tol: 1e-4, invalid: { mass: '2', massUnit: 'kg', speed: '-5', speedUnit: 'm/s', height: '0', heightUnit: 'm' } },
    { id: 'phys-power', valid: { work: '-600', time: '3' }, expectedFirstNumber: -200, tol: 1e-6, invalid: { work: '1e308', time: '0.1' } },
    { id: 'phys-momentum', valid: { mass: '10', velocity: '-5' }, expectedFirstNumber: -50, tol: 1e-6, invalid: { mass: '1e305', velocity: '1e10' } },
    { id: 'phys-kinetic-energy', valid: { mass: '2000', massUnit: 'g', speed: '36', speedUnit: 'km/h' }, expectedFirstNumber: 100, tol: 1e-4, invalid: { mass: '0', massUnit: 'kg', speed: '10', speedUnit: 'm/s' } },
    { id: 'phys-potential-energy', valid: { mass: '10', massUnit: 'kg', height: '100', heightUnit: 'cm', gravity: '9.8' }, expectedFirstNumber: 98, tol: 1e-4, invalid: { mass: '10', massUnit: 'kg', height: '1', heightUnit: 'm', gravity: '0' } },
    { id: 'phys-ohms-law', valid: { solveFor: 'V', i: '0', r: '100' }, expectedFirstNumber: 0, tol: 1e-6, invalid: { solveFor: 'V', i: '1e305', r: '1e10' } },
    { id: 'phys-electrical-power', valid: { voltage: '12', current: '2.5' }, expectedFirstNumber: 30, tol: 1e-6, invalid: { voltage: '1e305', current: '1e10' } },
    { id: 'phys-resistance', valid: { resistors: '6, 6' }, expectedFirstNumber: 12, tol: 1e-6, invalid: { resistors: '6, 0' } },
    { id: 'phys-wave-speed', valid: { freq: '2', freqUnit: 'MHz', wavelength: '0.0005' }, expectedFirstNumber: 1000, tol: 1e-4, invalid: { freq: '-10', freqUnit: 'Hz', wavelength: '1' } },
    { id: 'phys-frequency', valid: { mode: 'period', a: '0.02' }, expectedFirstNumber: 50, tol: 1e-6, invalid: { mode: 'period', a: '0' } },
    { id: 'phys-wavelength', valid: { speed: '340', freq: '170', freqUnit: 'Hz' }, expectedFirstNumber: 2, tol: 1e-6, invalid: { speed: '340', freq: '0', freqUnit: 'Hz' } },
    { id: 'phys-lens', valid: { focal: '1e14', do: '1e14', lengthUnit: 'cm' }, expectedExact: '∞ (at infinity)', invalid: { focal: '0', do: '10', lengthUnit: 'cm' } },
    { id: 'phys-mirror', valid: { focal: '-15', do: '30', lengthUnit: 'cm' }, expectedFirstNumber: -10, tol: 1e-4, invalid: { focal: '0', do: '10', lengthUnit: 'cm' } },
    { id: 'phys-projectile', valid: { v0: '20', speedUnit: 'm/s', angle: '0' }, expectedFirstNumber: 0, tol: 1e-6, invalid: { v0: '20', speedUnit: 'm/s', angle: '95' } },
    { id: 'phys-gravity', valid: { m1: '1e200', m2: '1e200', r: '1e180' }, expectedFirstNumber: 6.674e29, tol: 1e26, invalid: { m1: '1', m2: '1', r: '0' } },
    { id: 'phys-heat-thermal', valid: { mode: 'sensible', mass: '500', massUnit: 'g', specificHeat: '900', tInitial: '60', tFinal: '20' }, expectedFirstNumber: -18000, tol: 1e-3, invalid: { mode: 'latent', mass: '1', massUnit: 'kg', latentHeat: '0' } },
  ];

  assert.equal(verifiedCases.length, 42);
  assert.equal(new Set(verifiedCases.map((c) => c.id)).size, 42);

  for (const tc of verifiedCases) {
    const calc = getCalc(tc.id);
    const res = calc.calculate(tc.valid);
    assert.equal(res.ok, true, `Valid case failed for ${tc.id}: ${!res.ok ? res.error : ''}`);
    if (res.ok) {
      const idx = tc.outputIndex ?? 0;
      if (tc.expectedExact !== undefined) {
        assert.equal(res.outputs[idx].value, tc.expectedExact, `Mismatch on ${tc.id}`);
      } else if (tc.expectedFirstNumber !== undefined) {
        const actual = Number(res.outputs[idx].value);
        assert.ok(
          Math.abs(actual - tc.expectedFirstNumber) <= (tc.tol ?? 1e-4),
          `Expected ${tc.id} ≈ ${tc.expectedFirstNumber}, got ${res.outputs[idx].value}`,
        );
      }
    }
    if (tc.invalid) {
      assert.equal(calc.calculate(tc.invalid).ok, false, `Expected invalid rejection for ${tc.id}`);
    }
  }

  // Exact zero solvent in C2 === C1 dilution without floating-point residual dust
  const exactSameConc = getCalc('chem-dilution').calculate({
    solveFor: 'V1',
    c1: '0.3',
    volUnit: 'L',
    v2: '1.0',
    third: '0.3',
  });
  assert.equal(exactSameConc.ok, true);
  if (exactSameConc.ok) assert.equal(exactSameConc.outputs[1].value, '0');

  // 3. Cross-calculator scientific consistency checks
  // Chem: Molar mass -> Mole -> Molarity vs Dilution
  const h2oMm = getCalc('chem-molecular-mass').calculate({ formula: 'H2O' });
  assert.equal(h2oMm.ok, true);
  if (h2oMm.ok) {
    const moleRes = getCalc('chem-mole').calculate({ mass: h2oMm.outputs[0].value, massUnit: 'g', molarMass: h2oMm.outputs[0].value });
    assert.equal(moleRes.ok, true);
    if (moleRes.ok) {
      const molarRes = getCalc('chem-molarity').calculate({ moles: moleRes.outputs[0].value, volume: '2', volUnit: 'L' });
      const dilRes = getCalc('chem-dilution').calculate({ solveFor: 'C2', c1: '2.0', volUnit: 'L', v2: '2.0', third: '0.5' });
      assert.equal(molarRes.ok, true);
      assert.equal(dilRes.ok, true);
      if (molarRes.ok && dilRes.ok) {
        assert.ok(Math.abs(Number(molarRes.outputs[0].value) - Number(dilRes.outputs[0].value)) < 1e-4);
      }
    }
  }

  // Chem: Electrochemistry ΔG° & K (Mode B/C) vs Chemical Equilibrium K from ΔG° (Mode D)
  const ecGibbs = getCalc('chem-electrochemistry').calculate({ mode: 'gibbs', eCellInput: '1.10', electrons: '2' });
  const ecK = getCalc('chem-electrochemistry').calculate({ mode: 'eq', eCellInput: '1.10', electrons: '2', tempK: '298.15' });
  assert.equal(ecGibbs.ok, true);
  assert.equal(ecK.ok, true);
  if (ecGibbs.ok && ecK.ok) {
    const eqFromDg = getCalc('chem-equilibrium').calculate({
      mode: 'gibbs',
      deltaG: ecGibbs.outputs[1].value,
      deltaGUnit: 'J/mol',
      tempK: '298.15',
    });
    assert.equal(eqFromDg.ok, true);
    if (eqFromDg.ok) {
      const relErr = Math.abs(Number(ecK.outputs[2].value) - Number(eqFromDg.outputs[0].value)) / Number(ecK.outputs[2].value);
      assert.ok(relErr < 5e-4, `Electrochemistry vs Equilibrium K mismatch: relErr=${relErr}`);
    }
  }

  // Chem: Kinetics half-life (Mode D) plugged into Integrated 1st-order decay (Mode C) == 50% [A]0
  const kinHalf = getCalc('chem-kinetics').calculate({ mode: 'halflife', kineticsOrder: '1', rateConst: '0.02' });
  assert.equal(kinHalf.ok, true);
  if (kinHalf.ok) {
    const kinDecay = getCalc('chem-kinetics').calculate({
      mode: 'integrated',
      kineticsOrder: '1',
      conc0: '1.0',
      rateConst: '0.02',
      decayTime: kinHalf.outputs[0].value,
    });
    assert.equal(kinDecay.ok, true);
    if (kinDecay.ok) assert.ok(Math.abs(Number(kinDecay.outputs[0].value) - 0.5) < 5e-4);
  }

  // Phys: Ohm's Law I = V/R agrees with Electrical Power P = V*I (= V^2/R)
  const ohm = getCalc('phys-ohms-law').calculate({ solveFor: 'I', v: '12', r: '24' });
  assert.equal(ohm.ok, true);
  if (ohm.ok) {
    const pwr = getCalc('phys-electrical-power').calculate({ voltage: '12', current: ohm.outputs[0].value });
    assert.equal(pwr.ok, true);
    if (pwr.ok) assert.equal(Number(pwr.outputs[0].value), 6);
  }

  // Phys: Wave speed -> Frequency -> Wavelength round-trip
  const ws = getCalc('phys-wave-speed').calculate({ freq: '440', freqUnit: 'Hz', wavelength: '0.78' });
  assert.equal(ws.ok, true);
  if (ws.ok) {
    const freqCheck = getCalc('phys-frequency').calculate({ mode: 'wave', a: ws.outputs[0].value, b: '0.78' });
    const lamCheck = getCalc('phys-wavelength').calculate({ speed: ws.outputs[0].value, freq: '440', freqUnit: 'Hz' });
    assert.equal(freqCheck.ok, true);
    assert.equal(lamCheck.ok, true);
    if (freqCheck.ok && lamCheck.ok) {
      assert.ok(Math.abs(Number(freqCheck.outputs[0].value) - 440) < 0.5);
      assert.ok(Math.abs(Number(lamCheck.outputs[0].value) - 0.78) < 1e-3);
    }
  }
});

test('Phase 5 Subgroup 2A: Calculator URL resolution, mode/solveFor validation, and query preservation', () => {
  // 1. Valid calculator and valid mode
  const validEq = resolveCalculatorUrlState(
    new URLSearchParams('subject=chemistry&calc=chem-equilibrium&mode=ice'),
    ALL_CALCULATORS,
  );
  assert.equal(validEq.subject, 'chemistry');
  assert.equal(validEq.calc.id, 'chem-equilibrium');
  assert.equal(validEq.calcParamValid, true);
  assert.equal(validEq.mode, 'ice');
  assert.equal(validEq.solveFor, undefined);

  // 2. Invalid calculator falls back safely to subject/default without accepting invalid mode
  const badCalc = resolveCalculatorUrlState(
    new URLSearchParams('subject=chemistry&calc=does-not-exist&mode=ice'),
    ALL_CALCULATORS,
  );
  assert.equal(badCalc.subject, 'chemistry');
  assert.equal(badCalc.calc.subject, 'chemistry');
  assert.equal(badCalc.calcParamValid, false);
  assert.equal(badCalc.mode, undefined);

  // 3. Invalid mode falls back safely (mode: undefined) while keeping valid calc
  const badMode = resolveCalculatorUrlState(
    new URLSearchParams('subject=chemistry&calc=chem-kinetics&mode=bogus-mode'),
    ALL_CALCULATORS,
  );
  assert.equal(badMode.calc.id, 'chem-kinetics');
  assert.equal(badMode.calcParamValid, true);
  assert.equal(badMode.mode, undefined);

  // 4. Calculator with no mode selector ignores any mode parameter
  const noModeCalc = resolveCalculatorUrlState(
    new URLSearchParams('subject=biology&calc=bio-bmi&mode=ice'),
    ALL_CALCULATORS,
  );
  assert.equal(noModeCalc.calc.id, 'bio-bmi');
  assert.equal(noModeCalc.mode, undefined);
  assert.equal(noModeCalc.solveFor, undefined);

  // 5. solveFor selector works cleanly and never mixes with mode
  const ohmSolve = resolveCalculatorUrlState(
    new URLSearchParams('subject=physics&calc=phys-ohms-law&solveFor=V'),
    ALL_CALCULATORS,
  );
  assert.equal(ohmSolve.calc.id, 'phys-ohms-law');
  assert.equal(ohmSolve.solveFor, 'V');
  assert.equal(ohmSolve.mode, undefined);

  const ohmWrongParam = resolveCalculatorUrlState(
    new URLSearchParams('subject=physics&calc=phys-ohms-law&mode=V'),
    ALL_CALCULATORS,
  );
  assert.equal(ohmWrongParam.solveFor, undefined);
  assert.equal(ohmWrongParam.mode, undefined);

  // 6. Preserve unrelated query parameters when building updated selection URLs & omit defaults
  const existing = new URLSearchParams('utm_source=classroom&subject=chemistry&calc=chem-ph');
  const nextIce = buildCalculatorSearchParams({
    existingParams: existing,
    subject: 'chemistry',
    calcId: 'chem-equilibrium',
    mode: 'ice',
    calculators: ALL_CALCULATORS,
  });
  assert.equal(nextIce.get('utm_source'), 'classroom');
  assert.equal(nextIce.get('calc'), 'chem-equilibrium');
  assert.equal(nextIce.get('mode'), 'ice');

  const nextDefaultKc = buildCalculatorSearchParams({
    existingParams: nextIce,
    subject: 'chemistry',
    calcId: 'chem-equilibrium',
    mode: 'kc',
    calculators: ALL_CALCULATORS,
  });
  assert.equal(nextDefaultKc.get('utm_source'), 'classroom');
  assert.equal(nextDefaultKc.get('mode'), null); // Default mode omitted cleanly

  // 7. Route validation rejects invalid calc/mode/subject/arbitrary query params
  assert.equal(isValidCalculatorRoute('/tools/calculators', ALL_CALCULATORS), true);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=ice', ALL_CALCULATORS), true);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=physics&calc=phys-ohms-law&solveFor=R', ALL_CALCULATORS), true);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=biology&calc=chem-equilibrium', ALL_CALCULATORS), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=bad', ALL_CALCULATORS), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=biology&calc=bio-bmi&mode=ice', ALL_CALCULATORS), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&evil=1', ALL_CALCULATORS), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=physics&calc=phys-ohms-law&mode=V', ALL_CALCULATORS), false);
});

test('Phase 5 Subgroup 3B-2: CALCULATOR_SUMMARIES parity with ALL_CALCULATORS & decoupled consumers', () => {
  assert.equal(ALL_CALCULATOR_SUMMARIES.length, 42);
  assert.equal(ALL_CALCULATOR_SUMMARIES.length, ALL_CALCULATORS.length);
  assert.equal(BIOLOGY_CALCULATOR_SUMMARIES.length, BIOLOGY_CALCULATORS.length);
  assert.equal(CHEMISTRY_CALCULATOR_SUMMARIES.length, CHEMISTRY_CALCULATORS.length);
  assert.equal(PHYSICS_CALCULATOR_SUMMARIES.length, PHYSICS_CALCULATORS.length);

  const ids = new Set(ALL_CALCULATOR_SUMMARIES.map((c) => c.id));
  assert.equal(ids.size, ALL_CALCULATOR_SUMMARIES.length, 'Duplicate calculator summary IDs detected');

  for (const full of ALL_CALCULATORS) {
    const matches = ALL_CALCULATOR_SUMMARIES.filter((c) => c.id === full.id);
    assert.equal(matches.length, 1, `Expected exactly one summary for calculator ${full.id}`);
    const summary = matches[0];
    assert.equal(summary.name, full.name);
    assert.equal(summary.subject, full.subject);
    assert.equal(summary.category, full.category);
    assert.equal(summary.description, full.description);
    assert.equal(summary.formulaTex, full.formulaTex);
    assert.equal(summary.assumptions, full.assumptions);
    assert.deepEqual(
      summary.variableMeanings,
      full.variables.map((v) => v.meaning),
    );
    assert.deepEqual(
      summary.fieldLabels,
      full.fields.map((f) => f.label),
    );

    const expectedRouteFields: Array<{ name: 'mode' | 'solveFor'; defaultValue: string; options: string[] }> = [];
    const modeField = getCalculatorModeField(full);
    if (modeField) {
      expectedRouteFields.push({
        name: 'mode',
        defaultValue: modeField.defaultValue,
        options: (modeField.options ?? []).map((o) => o.value),
      });
    }
    const solveForField = getCalculatorSolveForField(full);
    if (solveForField) {
      expectedRouteFields.push({
        name: 'solveFor',
        defaultValue: solveForField.defaultValue,
        options: (solveForField.options ?? []).map((o) => o.value),
      });
    }
    assert.deepEqual(summary.routeFields ?? [], expectedRouteFields);

    const baseRoute = `/tools/calculators?subject=${full.subject}&calc=${full.id}`;
    assert.equal(isValidCalculatorRoute(baseRoute, ALL_CALCULATOR_SUMMARIES), true);
    for (const rf of expectedRouteFields) {
      for (const opt of rf.options) {
        assert.equal(
          isValidCalculatorRoute(`${baseRoute}&${rf.name}=${opt}`, ALL_CALCULATOR_SUMMARIES),
          isValidCalculatorRoute(`${baseRoute}&${rf.name}=${opt}`, ALL_CALCULATORS),
        );
      }
    }
  }

  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=biology&calc=chem-equilibrium', ALL_CALCULATOR_SUMMARIES), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=bad', ALL_CALCULATOR_SUMMARIES), false);
  assert.equal(isValidCalculatorRoute('/tools/calculators?subject=physics&calc=phys-ohms-law&mode=V', ALL_CALCULATOR_SUMMARIES), false);

  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  for (const relPath of [
    'src/calculators/calculatorMetadata.ts',
    'src/data/searchIndex.ts',
    'src/ai/engine/knowledgeRetriever.ts',
    'src/subjects/biology/BiologyDashboard.tsx',
    'src/subjects/chemistry/ChemistryDashboard.tsx',
    'src/subjects/physics/PhysicsDashboard.tsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.doesNotMatch(
      src,
      /\bimport\b[^\n]*(?:calculators\/index|\.\.\/\.\.\/calculators['"]|chemistryCalculators|physicsCalculators|biologyCalculators)/,
      `${relPath} must use calculatorMetadata instead of heavyweight calculator compute engines`,
    );
  }
});

test('Phase 5 Subgroup 3C-3: Chemistry & Physics domain module boundaries, exact ordering & dependency direction', () => {
  // Chemistry domain partition (9 + 2 + 1 + 2 + 1 = 15)
  const chemDomainCalcs = [
    ...STOICHIOMETRY_AND_SOLUTIONS_CALCULATORS,
    ...ACIDS_BASES_BUFFERS_CALCULATORS,
    ...GAS_LAWS_CALCULATORS,
    ...EQUILIBRIUM_AND_KINETICS_CALCULATORS,
    ...ELECTROCHEMISTRY_CALCULATORS,
  ];
  assert.equal(STOICHIOMETRY_AND_SOLUTIONS_CALCULATORS.length, 9);
  assert.equal(ACIDS_BASES_BUFFERS_CALCULATORS.length, 2);
  assert.equal(GAS_LAWS_CALCULATORS.length, 1);
  assert.equal(EQUILIBRIUM_AND_KINETICS_CALCULATORS.length, 2);
  assert.equal(ELECTROCHEMISTRY_CALCULATORS.length, 1);
  assert.equal(chemDomainCalcs.length, CHEMISTRY_CALCULATORS.length);
  assert.equal(new Set(chemDomainCalcs.map((c) => c.id)).size, 15);

  const expectedChemOrder = [
    'chem-mole',
    'chem-molarity',
    'chem-molality',
    'chem-molecular-mass',
    'chem-percent-comp',
    'chem-dilution',
    'chem-ph',
    'chem-gas-laws',
    'chem-stoichiometry',
    'chem-empirical-formula',
    'chem-limiting-reagent',
    'chem-buffer-ph',
    'chem-equilibrium',
    'chem-electrochemistry',
    'chem-kinetics',
  ];
  assert.deepEqual(CHEMISTRY_CALCULATORS.map((c) => c.id), expectedChemOrder);
  for (const domainCalc of chemDomainCalcs) {
    const agg = CHEMISTRY_CALCULATORS.find((c) => c.id === domainCalc.id);
    assert.equal(domainCalc, agg, `Expected exact identity match for ${domainCalc.id}`);
  }

  // Physics domain partition (12 + 3 + 5 + 1 = 21)
  const physDomainCalcs = [
    ...MECHANICS_AND_MOTION_CALCULATORS,
    ...ELECTRICITY_CALCULATORS,
    ...WAVES_AND_OPTICS_CALCULATORS,
    ...THERMAL_PHYSICS_CALCULATORS,
  ];
  assert.equal(MECHANICS_AND_MOTION_CALCULATORS.length, 12);
  assert.equal(ELECTRICITY_CALCULATORS.length, 3);
  assert.equal(WAVES_AND_OPTICS_CALCULATORS.length, 5);
  assert.equal(THERMAL_PHYSICS_CALCULATORS.length, 1);
  assert.equal(physDomainCalcs.length, PHYSICS_CALCULATORS.length);
  assert.equal(new Set(physDomainCalcs.map((c) => c.id)).size, 21);

  const expectedPhysOrder = [
    'phys-speed',
    'phys-velocity',
    'phys-acceleration',
    'phys-force',
    'phys-work',
    'phys-energy',
    'phys-power',
    'phys-momentum',
    'phys-kinetic-energy',
    'phys-potential-energy',
    'phys-ohms-law',
    'phys-electrical-power',
    'phys-resistance',
    'phys-wave-speed',
    'phys-frequency',
    'phys-wavelength',
    'phys-lens',
    'phys-mirror',
    'phys-projectile',
    'phys-gravity',
    'phys-heat-thermal',
  ];
  assert.deepEqual(PHYSICS_CALCULATORS.map((c) => c.id), expectedPhysOrder);
  for (const domainCalc of physDomainCalcs) {
    const agg = PHYSICS_CALCULATORS.find((c) => c.id === domainCalc.id);
    assert.equal(domainCalc, agg, `Expected exact identity match for ${domainCalc.id}`);
  }

  // Global counts remain synchronized
  assert.equal(ALL_CALCULATORS.length, 42);
  assert.equal(BIOLOGY_CALCULATORS.length + CHEMISTRY_CALCULATORS.length + PHYSICS_CALCULATORS.length, 42);

  // Domain modules must never import aggregate registries (no circular dependencies)
  const rootDir = path.resolve(import.meta.dirname, '..', '..', '..');
  for (const relPath of [
    'src/calculators/chemistry/chemHelpers.ts',
    'src/calculators/chemistry/stoichiometryAndSolutions.ts',
    'src/calculators/chemistry/acidsBasesBuffers.ts',
    'src/calculators/chemistry/gasLaws.ts',
    'src/calculators/chemistry/equilibriumAndKinetics.ts',
    'src/calculators/chemistry/electrochemistry.ts',
    'src/calculators/physics/mechanicsAndMotion.ts',
    'src/calculators/physics/electricity.ts',
    'src/calculators/physics/wavesAndOptics.ts',
    'src/calculators/physics/thermalPhysics.ts',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.doesNotMatch(
      src,
      /\bimport\b[^\n]*(?:calculators\/index|\.\.\/index|chemistryCalculators|physicsCalculators)/,
      `${relPath} must not import aggregate calculator index modules`,
    );
  }
});
