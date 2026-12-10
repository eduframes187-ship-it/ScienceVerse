import assert from 'node:assert/strict';
import test from 'node:test';
import { PERIODIC_ELEMENTS } from '../../data/periodicTable.ts';
import {
  ALL_CALCULATORS,
  BIOLOGY_CALCULATORS,
  CHEMISTRY_CALCULATORS,
  PHYSICS_CALCULATORS,
} from '../index.ts';
import { parseChemicalFormula } from '../chemistry/formulaParser.ts';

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

test('Calculator registry counts match Version 2.0 scope (6 Bio, 11 Chem, 20 Phys)', () => {
  assert.equal(BIOLOGY_CALCULATORS.length, 6);
  assert.equal(CHEMISTRY_CALCULATORS.length, 11);
  assert.equal(PHYSICS_CALCULATORS.length, 20);
  assert.equal(ALL_CALCULATORS.length, 37);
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
