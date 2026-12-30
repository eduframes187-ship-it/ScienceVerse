import { computeSnellsRefraction, simulateProjectile } from '../../../simulations/physicsSimEngines.ts';
import {
  SCI_NUM,
  extractAccelerationMs2,
  extractCurrentA,
  extractDimensionlessNamedNumber,
  extractFrequencyHz,
  extractLabeledSciNumber,
  extractLengthMeters,
  extractMassKg,
  extractResistanceOhm,
  extractSpeedMs,
  extractStrictEqualsNumber,
  extractTimeSeconds,
  extractUnitNumber,
  extractVoltageV,
  parseSciLiteral,
} from './quantityExtractors.ts';
import {
  type SolverBridgeResult,
  makeCalcIdRef,
  makeRef,
  runCalculatorHelper,
} from './solverFormatters.ts';

export function solveHeatThermal(norm: string, lower: string): SolverBridgeResult | null {
  const hasLatentCue =
    /\b(?:latent\s+heat|heat\s+of\s+(?:fusion|vaporization|vaporisation)|phase\s+(?:change|transition)\s+heat)\b/i.test(lower) ||
    /\bq\s*=\s*m\s*\*?\s*l\b/i.test(lower);
  const hasSensibleCue =
    /\b(?:sensible\s+heat|specific\s+heat(?:\s+capacity)?|thermal\s+energy(?:\s+transfer(?:red)?)?|calorimetry|heat\s+transferred)\b/i.test(lower) ||
    /\bq\s*=\s*m\s*\*?\s*c\s*\*?\s*(?:delta|Δ)?\s*t\b/i.test(lower);

  if (!hasLatentCue && !hasSensibleCue) return null;

  const ref = makeRef(
    'Heat and Thermal Energy',
    '/tools/calculators?subject=physics&calc=phys-heat-thermal',
    'Calculator',
    'physics',
  );

  // Safeguard: distinguish isothermal latent heat from temperature-change sensible heat
  const hasTempCue =
    /\b(?:initial\s+temp|final\s+temp|delta\s*t|ΔT|temperature\s+change)\b/i.test(lower) ||
    /from\s+-?\d+(?:\.\d+)?\s*(?:°?C|K)\s+to\s+-?\d+(?:\.\d+)?\s*(?:°?C|K)/i.test(norm);

  if (hasLatentCue && (/\bspecific\s+heat\b/i.test(lower) || hasTempCue)) {
    return {
      status: 'error',
      solverName: 'Heat and Thermal Energy',
      subject: 'physics',
      error:
        'Latent heat (Q = mL at constant temperature, ΔT = 0) and sensible heat (Q = mcΔT for temperature change without phase transition) are distinct thermodynamic stages. Ask for each stage separately.',
      reference: ref,
    };
  }

  const mQty = extractMassKg(norm);
  const hasComputeOrNum = /\d/.test(lower) || /\b(?:calculate|find|compute|solve)\b/i.test(lower);

  if (hasLatentCue) {
    let latentVal: number | null = null;
    const steps: string[] = [];
    if (mQty?.conversionNote) steps.push(mQty.conversionNote);

    const kjKg = norm.match(new RegExp(`${SCI_NUM}\\s*kJ\\/kg\\b`, 'i'));
    const jKg = norm.match(new RegExp(`${SCI_NUM}\\s*J\\/kg\\b`, 'i'));
    if (kjKg) {
      const raw = parseSciLiteral(kjKg[1]);
      if (raw !== null) {
        latentVal = raw * 1000;
        steps.push(`Convert latent heat to SI: ${raw} kJ/kg = ${latentVal} J/kg`);
      }
    } else if (jKg) {
      latentVal = parseSciLiteral(jKg[1]);
    } else {
      latentVal =
        extractLabeledSciNumber(norm, '\\blatent\\s+heat\\b') ??
        extractStrictEqualsNumber(norm, '\\bL_?[fv]?\\b');
    }

    if (mQty && latentVal !== null) {
      return runCalculatorHelper(
        'phys-heat-thermal',
        { mode: 'latent', mass: String(mQty.value), massUnit: 'kg', latentHeat: String(latentVal) },
        'Heat and Thermal Energy',
        steps,
      );
    }

    if (hasComputeOrNum) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg or g)');
      if (latentVal === null) missing.push('Specific latent heat L (J/kg or kJ/kg)');
      return {
        status: 'missing-inputs',
        solverName: 'Heat and Thermal Energy',
        subject: 'physics',
        missingFields: missing,
        message: 'For isothermal latent heat ($Q = mL$), provide substance mass ($m$) and specific latent heat ($L$ in J/kg or kJ/kg).',
        reference: makeCalcIdRef('phys-heat-thermal', 'Heat and Thermal Energy', 'physics', 'latent'),
      };
    }
    return null;
  }

  // Sensible Heat: Q = m c ΔT
  const steps: string[] = [];
  if (mQty?.conversionNote) steps.push(mQty.conversionNote);

  let specificHeat: number | null = null;
  const cKjMatch = norm.match(new RegExp(`${SCI_NUM}\\s*kJ\\/\\(?kg\\s*[·*]?\\s*(?:°?C|K)\\)?`, 'i'));
  const cJgMatch = norm.match(new RegExp(`${SCI_NUM}\\s*J\\/\\(?g\\s*[·*]?\\s*(?:°?C|K)\\)?`, 'i'));
  const cSiMatch = norm.match(new RegExp(`${SCI_NUM}\\s*J\\s*(?:\\/\\(?kg\\s*[·*]?\\s*(?:°?C|K)\\)?|\\s*kg\\^-1\\s*K\\^-1)`, 'i'));

  if (cKjMatch) {
    const raw = parseSciLiteral(cKjMatch[1]);
    if (raw !== null) {
      specificHeat = raw * 1000;
      steps.push(`Convert specific heat capacity to SI: ${raw} kJ/(kg·K) = ${specificHeat} J/(kg·K)`);
    }
  } else if (cJgMatch) {
    const raw = parseSciLiteral(cJgMatch[1]);
    if (raw !== null) {
      specificHeat = raw * 1000;
      steps.push(`Convert specific heat capacity to SI: ${raw} J/(g·K) = ${specificHeat} J/(kg·K)`);
    }
  } else if (cSiMatch) {
    specificHeat = parseSciLiteral(cSiMatch[1]);
  } else {
    specificHeat =
      extractLabeledSciNumber(norm, '\\bspecific\\s+heat(?:\\s+capacity)?\\b') ??
      extractStrictEqualsNumber(norm, '\\bc\\b');
  }

  let tInitial: string | null = null;
  let tFinal: string | null = null;

  const fromToMatch = norm.match(
    /(?:from|between)\s+(-?\d+(?:\.\d+)?)\s*(°?C|K)?\s+(?:to|and)\s+(-?\d+(?:\.\d+)?)\s*(°?C|K)\b/i,
  );
  if (fromToMatch) {
    const v1 = Number(fromToMatch[1]);
    const u1 = (fromToMatch[2] ?? fromToMatch[4]).toUpperCase();
    const v2 = Number(fromToMatch[3]);
    const u2 = fromToMatch[4].toUpperCase();
    if (Number.isFinite(v1) && Number.isFinite(v2)) {
      if (u1.includes('C') !== u2.includes('C')) {
        const k1 = u1.includes('C') ? Number((v1 + 273.15).toFixed(4)) : v1;
        const k2 = u2.includes('C') ? Number((v2 + 273.15).toFixed(4)) : v2;
        steps.push(`Align temperature scales to Kelvin: Tᵢ = ${k1} K, T_f = ${k2} K`);
        tInitial = String(k1);
        tFinal = String(k2);
      } else {
        tInitial = String(v1);
        tFinal = String(v2);
      }
    }
  } else {
    const tiMatch = norm.match(/\b(?:T_?i|T1|initial\s+temp(?:erature)?)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(°?C|K)?/i);
    const tfMatch = norm.match(/\b(?:T_?f|T2|final\s+temp(?:erature)?)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(°?C|K)?/i);
    if (tiMatch && tfMatch) {
      const v1 = Number(tiMatch[1]);
      const v2 = Number(tfMatch[1]);
      const u1 = tiMatch[2]?.toUpperCase() ?? '';
      const u2 = tfMatch[2]?.toUpperCase() ?? '';
      if (Number.isFinite(v1) && Number.isFinite(v2)) {
        if (u1 && u2 && u1.includes('C') !== u2.includes('C')) {
          const k1 = u1.includes('C') ? Number((v1 + 273.15).toFixed(4)) : v1;
          const k2 = u2.includes('C') ? Number((v2 + 273.15).toFixed(4)) : v2;
          steps.push(`Align temperature scales to Kelvin: Tᵢ = ${k1} K, T_f = ${k2} K`);
          tInitial = String(k1);
          tFinal = String(k2);
        } else {
          tInitial = String(v1);
          tFinal = String(v2);
        }
      }
    } else {
      const coolMatch = norm.match(
        /\b(?:drops?|decreases?|cools?|falls?)\s+by\s+(-?\d+(?:\.\d+)?)\s*(°?C|K)\b/i,
      );
      const riseMatch = norm.match(
        /\b(?:rises?|increases?|warms?|heats?|change(?:\s+of)?|ΔT|delta\s*T)\s*(?:by|=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(°?C|K)\b/i,
      );
      if (coolMatch) {
        const dt = -Math.abs(Number(coolMatch[1]));
        tInitial = '0';
        tFinal = String(dt);
        steps.push(`Use temperature change ΔT = ${dt} K`);
      } else if (riseMatch) {
        const dt = Number(riseMatch[1]);
        tInitial = '0';
        tFinal = String(dt);
        steps.push(`Use temperature change ΔT = ${dt} K`);
      }
    }
  }

  if (mQty && specificHeat !== null && tInitial !== null && tFinal !== null) {
    return runCalculatorHelper(
      'phys-heat-thermal',
      {
        mode: 'sensible',
        mass: String(mQty.value),
        massUnit: 'kg',
        specificHeat: String(specificHeat),
        tInitial,
        tFinal,
      },
      'Heat and Thermal Energy',
      steps,
    );
  }

  if (hasComputeOrNum) {
    const missing: string[] = [];
    if (!mQty) missing.push('Mass m with unit (kg or g)');
    if (specificHeat === null) missing.push('Specific heat capacity c in J/(kg·K)');
    if (tInitial === null || tFinal === null) missing.push('Initial & final temperatures (or ΔT with °C/K)');
    return {
      status: 'missing-inputs',
      solverName: 'Heat and Thermal Energy',
      subject: 'physics',
      missingFields: missing,
      message: 'For sensible heat ($Q = mc\\Delta T$), provide mass ($m$), specific heat capacity ($c$), and initial/final temperatures (or $\\Delta T$).',
      reference: ref,
    };
  }
  return null;
}

export function runPhysicsSolvers(norm: string, lower: string): SolverBridgeResult | null {
  // 3F. Heat & Thermal Energy Calculator (sensible Q = mcΔT and latent Q = mL)
  const heatRes = solveHeatThermal(norm, lower);
  if (heatRes) return heatRes;

  // 4. Wave Speed Calculator (BEFORE generic Speed d/t)
  if (/\b(?:wave\s+speed|wavelength)\b/i.test(lower) || (/\bhz\b/i.test(lower) && /\bwavelength|wave\b/i.test(lower))) {
    const fQty = extractFrequencyHz(norm);
    const lQty = extractLengthMeters(norm);
    if (fQty && lQty) {
      const steps = [fQty.conversionNote, lQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-wave-speed',
        { freq: String(fQty.value), wavelength: String(lQty.value) },
        'Wave Speed Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!fQty) missing.push('Frequency f (Hz, kHz, or MHz)');
      if (!lQty) missing.push('Wavelength λ (m, cm, mm, or nm)');
      return {
        status: 'missing-inputs',
        solverName: 'Wave Speed Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute wave speed ($v = f \\cdot \\lambda$), provide both frequency (Hz) and wavelength (m).',
        reference: makeRef('Wave Speed Calculator', '/tools/calculators?subject=physics&calc=phys-wave-speed', 'Calculator', 'physics'),
      };
    }
  }

  // 5. Optics Thin Lens & Spherical Mirror Calculators
  if (/\b(?:convex|concave|converging|diverging|thin|spherical)?\s*(?:lens|mirror)\b/i.test(lower) && /\d/.test(lower)) {
    const isMirror = /\bmirror\b/i.test(lower);
    const isDivergingElement = isMirror ? /\bconvex\s+mirror\b/i.test(lower) : /\b(?:concave|diverging)\s+lens\b/i.test(lower);
    const isConvergingElement = isMirror ? /\bconcave\s+mirror\b/i.test(lower) : /\b(?:convex|converging)\s+lens\b/i.test(lower);

    // Extract labeled focal length and object distance (calculator uses cm cleanly)
    const focalSectionMatch = norm.match(/\b(?:focal(?:\s+length)?|f)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i);
    const radiusMatch = !focalSectionMatch
      ? norm.match(/\b(?:radius(?:\s+of\s+curvature)?|R)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i)
      : null;
    const doMatch = norm.match(/\b(?:object\s+distance|d_?o|u)\s*(?:=|:|is|of)?\s*(-?\d+(?:\.\d+)?)\s*(cm|mm|m)?\b/i);

    const toCm = (rawVal: number, unit?: string): { val: number; note?: string } | null => {
      const u = unit?.toLowerCase();
      if (!u) return null; // Never invent missing unit silently unless user gave unit
      if (u === 'cm') return { val: rawVal };
      if (u === 'm') return { val: rawVal * 100, note: `Convert ${rawVal} m = ${rawVal * 100} cm` };
      if (u === 'mm') return { val: rawVal / 10, note: `Convert ${rawVal} mm = ${rawVal / 10} cm` };
      return null;
    };

    const rawF = focalSectionMatch
      ? toCm(Number(focalSectionMatch[1]), focalSectionMatch[2])
      : radiusMatch
        ? toCm(Number(radiusMatch[1]) / 2, radiusMatch[2])
        : null;
    const rawDo = doMatch ? toCm(Number(doMatch[1]), doMatch[2]) : null;

    const calcId = isMirror ? 'phys-mirror' : 'phys-lens';
    const calcName = isMirror ? 'Spherical Mirror Formula Calculator' : 'Thin Lens Formula Calculator';

    if (rawF && rawDo) {
      let signedF = rawF.val;
      const steps: string[] = [rawF.note, rawDo.note].filter((s): s is string => Boolean(s));
      if (radiusMatch) {
        steps.unshift(`Focal length magnitude f = R / 2`);
      }
      if (signedF > 0 && isDivergingElement) {
        signedF = -signedF;
        steps.push(`Apply sign convention for diverging ${isMirror ? 'convex mirror' : 'concave lens'}: f = ${signedF} cm`);
      } else if (signedF > 0 && isConvergingElement) {
        steps.push(`Apply sign convention for converging ${isMirror ? 'concave mirror' : 'convex lens'}: f = +${signedF} cm`);
      }

      return runCalculatorHelper(calcId, { focal: String(signedF), do: String(rawDo.val) }, calcName, steps);
    }

    if (/\b(?:calculate|find|compute|image\s+distance)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!rawF) missing.push('Focal length f with unit (e.g. f = 15 cm)');
      if (!rawDo) missing.push('Object distance d_o with unit (e.g. object distance = 30 cm)');
      return {
        status: 'missing-inputs',
        solverName: calcName,
        subject: 'physics',
        missingFields: missing,
        message: 'Specify focal length (f) and object distance (d_o) with explicit length units (cm or m).',
        reference: makeRef(calcName, `/tools/calculators?subject=physics&calc=${calcId}`, 'Calculator', 'physics'),
      };
    }
  }

  // 6. Ohm's Law Solver (supports V, mV, kV; A, mA; Ω, kΩ, MΩ)
  if (/\b(?:ohm'?s?\s*law|voltage|current|resistance)\b/i.test(lower) && /\d/.test(lower)) {
    const vQty = extractVoltageV(norm);
    const iQty = extractCurrentA(norm);
    const rQty = extractResistanceOhm(norm);

    const vVal = vQty?.value ?? null;
    const iVal = iQty?.value ?? null;
    const rVal = rQty?.value ?? null;

    const countKnown = [vVal, iVal, rVal].filter((x) => x !== null).length;
    if (countKnown >= 2) {
      const steps = [vQty?.conversionNote, iQty?.conversionNote, rQty?.conversionNote].filter((s): s is string =>
        Boolean(s),
      );
      if (vVal !== null && rVal !== null && iVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'I', v: String(vVal), r: String(rVal) }, 'Ohm’s Law Calculator', steps);
      }
      if (iVal !== null && rVal !== null && vVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'V', i: String(iVal), r: String(rVal) }, 'Ohm’s Law Calculator', steps);
      }
      if (vVal !== null && iVal !== null && rVal === null) {
        return runCalculatorHelper('phys-ohms-law', { solveFor: 'R', v: String(vVal), i: String(iVal) }, 'Ohm’s Law Calculator', steps);
      }
    }

    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (vVal === null) missing.push('Voltage (V in Volts)');
      if (iVal === null) missing.push('Current (I in A or mA)');
      if (rVal === null) missing.push('Resistance (R in Ω or kΩ)');
      return {
        status: 'missing-inputs',
        solverName: 'Ohm’s Law Calculator',
        subject: 'physics',
        missingFields: missing.slice(0, 2),
        message: 'Solving V = I·R requires any two known quantities with explicit electrical units (V, A/mA, or Ω/kΩ).',
        reference: makeRef('Ohm’s Law Calculator', '/tools/calculators?subject=physics&calc=phys-ohms-law', 'Calculator', 'physics'),
      };
    }
  }

  // 7. Kinetic Energy Calculator (mass with g->kg + speed with km/h->m/s)
  if (/\bkinetic\s+energy\b/i.test(lower)) {
    const mQty = extractMassKg(norm);
    const vQty = extractSpeedMs(norm);
    if (mQty && vQty) {
      const steps = [mQty.conversionNote, vQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-kinetic-energy',
        { mass: String(mQty.value), speed: String(vQty.value) },
        'Kinetic Energy Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg, g, or mg)');
      if (!vQty) missing.push('Speed v with unit (m/s or km/h)');
      return {
        status: 'missing-inputs',
        solverName: 'Kinetic Energy Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute kinetic energy ($KE = \\frac{1}{2}mv^2$), provide both mass (kg or g) and speed (m/s or km/h).',
        reference: makeRef('Kinetic Energy Calculator', '/tools/calculators?subject=physics&calc=phys-kinetic-energy', 'Calculator', 'physics'),
      };
    }
  }

  // 8. Gravitational Potential Energy Calculator (dimension-safe meters: rejects m/s^2)
  if (/\bpotential\s+energy\b/i.test(lower) && /\d/.test(lower)) {
    const mQty = extractMassKg(norm);
    const hQty = extractLengthMeters(norm);
    const gExplicit = norm.match(/(-?\d+(?:\.\d+)?)\s*m\/s\^?2\b/i);
    if (mQty && hQty) {
      const steps = [mQty.conversionNote, hQty.conversionNote].filter((s): s is string => Boolean(s));
      const gVal = gExplicit ? gExplicit[1] : '9.80665';
      return runCalculatorHelper(
        'phys-potential-energy',
        { mass: String(mQty.value), height: String(hQty.value), gravity: gVal },
        'Gravitational Potential Energy',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg or g)');
      if (!hQty) missing.push('Vertical height h with unit (m, cm, or km)');
      return {
        status: 'missing-inputs',
        solverName: 'Gravitational Potential Energy',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute gravitational potential energy ($PE_g = mgh$), provide mass (kg or g) and height (m).',
        reference: makeRef('Gravitational Potential Energy', '/tools/calculators?subject=physics&calc=phys-potential-energy', 'Calculator', 'physics'),
      };
    }
  }

  // 9. Newton's 2nd Law Force Calculator (with g->kg conversion)
  if (/\b(?:net\s+)?force\b/i.test(lower) && /\d/.test(lower)) {
    const mQty = extractMassKg(norm);
    const aVal = extractAccelerationMs2(norm);
    if (mQty && aVal !== null) {
      const steps = mQty.conversionNote ? [mQty.conversionNote] : [];
      return runCalculatorHelper(
        'phys-force',
        { mass: String(mQty.value), accel: String(aVal) },
        'Force Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!mQty) missing.push('Mass m with unit (kg or g)');
      if (aVal === null) missing.push('Acceleration a (m/s²)');
      return {
        status: 'missing-inputs',
        solverName: 'Force Calculator (Newton’s 2nd Law)',
        subject: 'physics',
        missingFields: missing,
        message: 'To compute net force ($F = m a$), provide mass (kg or g) and acceleration (m/s²).',
        reference: makeRef('Force Calculator (Newton’s 2nd Law)', '/tools/calculators?subject=physics&calc=phys-force', 'Calculator', 'physics'),
      };
    }
  }

  // 10. Speed / Velocity Calculator (with km->m & h/min->s conversions)
  if (/\b(?:average\s+)?speed\b/i.test(lower) && /\d/.test(lower)) {
    const dQty = extractLengthMeters(norm);
    const tQty = extractTimeSeconds(norm);
    if (dQty && tQty) {
      const steps = [dQty.conversionNote, tQty.conversionNote].filter((s): s is string => Boolean(s));
      return runCalculatorHelper(
        'phys-speed',
        { distance: String(dQty.value), time: String(tQty.value) },
        'Speed Calculator',
        steps,
      );
    }
    if (/\b(?:calculate|find|compute|solve)\b/i.test(lower)) {
      const missing: string[] = [];
      if (!dQty) missing.push('Distance d with unit (m, km, cm)');
      if (!tQty) missing.push('Time t with unit (s, min, hours)');
      return {
        status: 'missing-inputs',
        solverName: 'Speed Calculator',
        subject: 'physics',
        missingFields: missing,
        message: 'To calculate speed ($v = d/t$), provide both distance (m or km) and time (s, min, or h).',
        reference: makeRef('Speed Calculator', '/tools/calculators?subject=physics&calc=phys-speed', 'Calculator', 'physics'),
      };
    }
  }

  // 11. Projectile Motion Engine
  if (/\bprojectile\b/i.test(lower)) {
    const vQty = extractSpeedMs(norm);
    const v0 = vQty?.value ?? null;
    const angle = extractUnitNumber(norm, '°|deg|degree|degrees') ?? extractDimensionlessNamedNumber(norm, 'angle|theta');
    const simRef = makeRef('Physics Simulation Centre — Projectile Motion', '/simulations/physics', 'Simulation', 'physics');
    if (v0 !== null && angle !== null) {
      if (v0 <= 0 || angle <= 0 || angle >= 90) {
        return {
          status: 'error',
          solverName: 'Projectile Motion Simulator',
          subject: 'physics',
          error: 'Initial launch speed v₀ must be > 0 m/s and launch angle must be between 0° and 90°.',
          reference: simRef,
        };
      }
      const sim = simulateProjectile(v0, angle);
      const steps = [
        ...(vQty?.conversionNote ? [vQty.conversionNote] : []),
        `Launch speed v₀ = ${Number(v0.toFixed(4))} m/s at angle θ = ${angle}° using g = 9.80665 m/s²`,
        `Time of flight T = 2·v₀·sin(θ)/g = ${sim.tFlight.toFixed(2)} s`,
        `Range R = v₀·cos(θ)·T = ${sim.range.toFixed(2)} m; Max Height H = ${sim.maxHeight.toFixed(2)} m`,
      ];
      return {
        status: 'solved',
        solverName: 'Projectile Motion Simulator',
        subject: 'physics',
        outputs: [
          { label: 'Time of Flight', value: sim.tFlight.toFixed(2), unit: 's' },
          { label: 'Maximum Height', value: sim.maxHeight.toFixed(2), unit: 'm' },
          { label: 'Horizontal Range', value: sim.range.toFixed(2), unit: 'm' },
        ],
        steps,
        summary: `Ideal flat-ground projectile without air drag reaches ${sim.maxHeight.toFixed(2)} m peak height and lands ${sim.range.toFixed(2)} m away after ${sim.tFlight.toFixed(2)} s.`,
        assumptions: 'Uniform gravity g = 9.80665 m/s², flat launch/landing elevation, negligible aerodynamic drag.',
        reference: simRef,
      };
    }
    if (/\b(?:calculate|find|compute|simulate)\b/i.test(lower)) {
      const missing: string[] = [];
      if (v0 === null) missing.push('Launch speed v₀ (m/s or km/h)');
      if (angle === null) missing.push('Launch angle θ (degrees, 1°–89°)');
      return {
        status: 'missing-inputs',
        solverName: 'Projectile Motion Simulator',
        subject: 'physics',
        missingFields: missing,
        message: 'To simulate projectile range and maximum height, provide launch speed (m/s or km/h) and angle (°).',
        reference: simRef,
      };
    }
  }

  // 12. Snell's Law Refraction Engine
  if (/\bsnell\b|\brefract(?:ion|ed)\b|\bcritical\s+angle\b/i.test(lower) && /\d/.test(lower)) {
    const n1Match = norm.match(/\bn1\s*(?:=|:)?\s*(-?\d+(?:\.\d+)?)/i);
    const n2Match = norm.match(/\bn2\s*(?:=|:)?\s*(-?\d+(?:\.\d+)?)/i);
    const theta1 =
      extractUnitNumber(norm, '°|deg|degree|degrees') ?? extractDimensionlessNamedNumber(norm, 'angle|incident|theta1');
    const optRef = makeRef('Physics Simulation Centre — Snell Refraction', '/simulations/physics', 'Simulation', 'physics');

    if (n1Match && n2Match && theta1 !== null) {
      const n1 = Number(n1Match[1]);
      const n2 = Number(n2Match[1]);
      if (n1 <= 0 || n2 <= 0 || theta1 < 0 || theta1 >= 90) {
        return {
          status: 'error',
          solverName: 'Snell Refraction Engine',
          subject: 'physics',
          error: 'Refractive indices must be > 0 and incident angle must be between 0° and 90°.',
          reference: optRef,
        };
      }
      const res = computeSnellsRefraction(n1, n2, theta1);
      return {
        status: 'solved',
        solverName: 'Snell Refraction Engine',
        subject: 'physics',
        outputs: res.totalInternalReflection
          ? [
              { label: 'Outcome', value: 'Total Internal Reflection (TIR)' },
              { label: 'Reflected Angle', value: String(res.reflectedDeg), unit: '°' },
              ...(res.criticalDeg !== null ? [{ label: 'Critical Angle', value: String(res.criticalDeg), unit: '°' }] : []),
            ]
          : [
              { label: 'Refracted Angle (θ₂)', value: String(res.refractedDeg), unit: '°' },
              { label: 'Reflected Angle', value: String(res.reflectedDeg), unit: '°' },
              ...(res.criticalDeg !== null ? [{ label: 'Critical Angle', value: String(res.criticalDeg), unit: '°' }] : []),
            ],
        steps: [
          `Snell’s Law: n₁ sin(θ₁) = n₂ sin(θ₂) with n₁ = ${n1}, n₂ = ${n2}, θ₁ = ${theta1}°`,
          res.totalInternalReflection
            ? `sin(θ₂) > 1 (θ₁ exceeds critical angle ${res.criticalDeg}°) → Total Internal Reflection occurs.`
            : `θ₂ = arcsin((${n1}/${n2})·sin(${theta1}°)) = ${res.refractedDeg}°.`,
        ],
        summary: res.totalInternalReflection
          ? `Light undergoes Total Internal Reflection because θ₁ (${theta1}°) exceeds the critical angle (${res.criticalDeg}°).`
          : `Light bends to ${res.refractedDeg}° in the second medium.`,
        reference: optRef,
      };
    }
  }

  return null;
}
