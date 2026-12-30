import type { CalculatorDefinition } from '../types.ts';
import {
  physAcceleration,
  physEnergy,
  physForce,
  physGravity,
  physKineticEnergy,
  physMomentum,
  physPotentialEnergy,
  physPower,
  physProjectile,
  physSpeed,
  physVelocity,
  physWork,
} from './mechanicsAndMotion.ts';
import { physElectricalPower, physOhmsLaw, physResistance } from './electricity.ts';
import { physFrequency, physLens, physMirror, physWaveSpeed, physWavelength } from './wavesAndOptics.ts';
import { physHeatThermal } from './thermalPhysics.ts';

/**
 * Aggregated Physics calculator registry preserving original ordering across all 21 calculators.
 */
export const PHYSICS_CALCULATORS: CalculatorDefinition[] = [
  physSpeed,
  physVelocity,
  physAcceleration,
  physForce,
  physWork,
  physEnergy,
  physPower,
  physMomentum,
  physKineticEnergy,
  physPotentialEnergy,
  physOhmsLaw,
  physElectricalPower,
  physResistance,
  physWaveSpeed,
  physFrequency,
  physWavelength,
  physLens,
  physMirror,
  physProjectile,
  physGravity,
  physHeatThermal,
];
