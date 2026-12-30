export interface ConvertedQuantity {
  value: number;
  conversionNote?: string;
}

export const SCI_NUM = String.raw`(-?\d+(?:\.\d+)?(?:e[+-]?\d+|\s*[×*x]\s*10\^?\(?-?\d+\)?)?)`;

export function parseSciLiteral(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const expMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*[×*x]\s*10\^?\(?(-?\d+)\)?$/i);
  if (expMatch) {
    const val = Number(`${expMatch[1]}e${expMatch[2]}`);
    return Number.isFinite(val) ? val : null;
  }
  const val = Number(trimmed.replace(/\s+/g, ''));
  return Number.isFinite(val) ? val : null;
}

/**
 * Matches a number immediately followed by a complete unit token, never followed by '/'
 * so compound rates like '9.8 m/s^2' cannot match 'm'.
 */
export function extractUnitNumber(text: string, unitGroup: string): number | null {
  const regex = new RegExp(`(-?\\d+(?:\\.\\d+)?)\\s*(?:${unitGroup})(?![A-Za-z0-9_Ω°/])`, 'i');
  const match = text.match(regex);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

/**
 * Named fallback ONLY when the extracted number is NOT followed by an alphabetical unit
 * (so "mass 1500 g" never treats 1500 as kg, and "height 5 lb" never pretends SI).
 */
export function extractDimensionlessNamedNumber(text: string, namesGroup: string): number | null {
  const regex = new RegExp(`\\b(?:${namesGroup})\\s*(?:=|:|is|of)?\\s*(-?\\d+(?:\\.\\d+)?)(?!\\s*[a-zA-Z°Ωµ])`, 'i');
  const match = text.match(regex);
  if (!match) return null;
  const val = Number(match[1]);
  return Number.isFinite(val) ? val : null;
}

export function extractStrictEqualsNumber(text: string, symbolOrPhraseRegex: string, sci = true): number | null {
  const numPart = sci ? SCI_NUM : '(-?\\d+(?:\\.\\d+)?)';
  const re = new RegExp(`(?:${symbolOrPhraseRegex})\\s*(?:=|:|is)\\s*${numPart}`, 'i');
  const m = text.match(re);
  return m ? parseSciLiteral(m[1]) : null;
}

export function extractLabeledSciNumber(text: string, labelPattern: string): number | null {
  const re = new RegExp(`(?:${labelPattern})\\s*(?:=|:|is|of)?\\s*${SCI_NUM}`, 'i');
  const m = text.match(re);
  return m ? parseSciLiteral(m[1]) : null;
}

export function extractMassKg(text: string): ConvertedQuantity | null {
  const kg = extractUnitNumber(text, 'kg|kilogram|kilograms');
  if (kg !== null) return { value: kg };

  const g = extractUnitNumber(text, 'g|gram|grams');
  if (g !== null) {
    const val = g / 1000;
    return { value: val, conversionNote: `Convert mass to SI: ${g} g = ${val} kg` };
  }

  const mg = extractUnitNumber(text, 'mg|milligram|milligrams');
  if (mg !== null) {
    const val = mg / 1e6;
    return { value: val, conversionNote: `Convert mass to SI: ${mg} mg = ${val} kg` };
  }

  return null;
}

export function extractLengthMeters(text: string): ConvertedQuantity | null {
  const km = extractUnitNumber(text, 'km|kilometer|kilometers|kilometre|kilometres');
  if (km !== null) {
    const val = km * 1000;
    return { value: val, conversionNote: `Convert length to SI: ${km} km = ${val} m` };
  }

  const meters = extractUnitNumber(text, 'm|meter|meters|metre|metres');
  if (meters !== null) return { value: meters };

  const cm = extractUnitNumber(text, 'cm|centimeter|centimeters|centimetre|centimetres');
  if (cm !== null) {
    const val = cm / 100;
    return { value: val, conversionNote: `Convert length to SI: ${cm} cm = ${val} m` };
  }

  const mm = extractUnitNumber(text, 'mm|millimeter|millimeters|millimetre|millimetres');
  if (mm !== null) {
    const val = mm / 1000;
    return { value: val, conversionNote: `Convert length to SI: ${mm} mm = ${val} m` };
  }

  const nm = extractUnitNumber(text, 'nm|nanometer|nanometers|nanometre|nanometres');
  if (nm !== null) {
    const val = nm * 1e-9;
    return { value: val, conversionNote: `Convert length to SI: ${nm} nm = ${val} m` };
  }

  return null;
}

export function extractTimeSeconds(text: string): ConvertedQuantity | null {
  const hr = extractUnitNumber(text, 'h|hr|hrs|hour|hours');
  if (hr !== null) {
    const val = hr * 3600;
    return { value: val, conversionNote: `Convert time to SI: ${hr} h = ${val} s` };
  }

  const min = extractUnitNumber(text, 'min|mins|minute|minutes');
  if (min !== null) {
    const val = min * 60;
    return { value: val, conversionNote: `Convert time to SI: ${min} min = ${val} s` };
  }

  const sec = text.match(/(-?\d+(?:\.\d+)?)\s*(?:s|sec|secs|second|seconds)\b(?!\s*(?:\^|-\s*1|⁻¹|\/))/i);
  if (sec) {
    const val = Number(sec[1]);
    if (Number.isFinite(val)) return { value: val };
  }

  return null;
}

export function extractSpeedMs(text: string): ConvertedQuantity | null {
  const kmh = text.match(/(-?\d+(?:\.\d+)?)\s*(?:km\/h|kmph|kph)\b/i);
  if (kmh) {
    const raw = Number(kmh[1]);
    if (Number.isFinite(raw)) {
      const val = raw / 3.6;
      return { value: val, conversionNote: `Convert speed to SI: ${raw} km/h = ${Number(val.toFixed(4))} m/s` };
    }
  }

  const ms = text.match(/(-?\d+(?:\.\d+)?)\s*m\/s\b(?!\s*\^?\s*2)/i);
  if (ms) {
    const raw = Number(ms[1]);
    if (Number.isFinite(raw)) return { value: raw };
  }

  return null;
}

export function extractAccelerationMs2(text: string): number | null {
  const m = text.match(/(-?\d+(?:\.\d+)?)\s*m\/s(?:\^?2|²)(?![A-Za-z0-9_])/i);
  if (m) {
    const val = Number(m[1]);
    if (Number.isFinite(val)) return val;
  }
  return extractDimensionlessNamedNumber(text, 'acceleration|accel|a');
}

export function extractFrequencyHz(text: string): ConvertedQuantity | null {
  const mhz = extractUnitNumber(text, 'MHz|megahertz');
  if (mhz !== null) {
    const val = mhz * 1e6;
    return { value: val, conversionNote: `Convert frequency to SI: ${mhz} MHz = ${val} Hz` };
  }

  const khz = extractUnitNumber(text, 'kHz|kilohertz');
  if (khz !== null) {
    const val = khz * 1000;
    return { value: val, conversionNote: `Convert frequency to SI: ${khz} kHz = ${val} Hz` };
  }

  const hz = extractUnitNumber(text, 'Hz|hertz');
  if (hz !== null) return { value: hz };

  return null;
}

export function extractVoltageV(text: string): ConvertedQuantity | null {
  const kv = extractUnitNumber(text, 'kV|kilovolt|kilovolts');
  if (kv !== null) {
    const val = kv * 1000;
    return { value: val, conversionNote: `Convert voltage to SI: ${kv} kV = ${val} V` };
  }
  const mv = extractUnitNumber(text, 'mV|millivolt|millivolts');
  if (mv !== null) {
    const val = mv / 1000;
    return { value: val, conversionNote: `Convert voltage to SI: ${mv} mV = ${val} V` };
  }
  const v = extractUnitNumber(text, 'V|volt|volts');
  if (v !== null) return { value: v };
  return null;
}

export function extractCurrentA(text: string): ConvertedQuantity | null {
  const ma = extractUnitNumber(text, 'mA|milliamp|milliamps|milliampere|milliamperes');
  if (ma !== null) {
    const val = ma / 1000;
    return { value: val, conversionNote: `Convert current to SI: ${ma} mA = ${val} A` };
  }
  const a = extractUnitNumber(text, 'A|amp|amps|ampere|amperes');
  if (a !== null) return { value: a };
  return null;
}

export function extractResistanceOhm(text: string): ConvertedQuantity | null {
  const mohm = extractUnitNumber(text, 'MΩ|Mohm|Mohms|megaohm|megaohms');
  if (mohm !== null) {
    const val = mohm * 1e6;
    return { value: val, conversionNote: `Convert resistance to SI: ${mohm} MΩ = ${val} Ω` };
  }
  const kohm = extractUnitNumber(text, 'kΩ|kohm|kohms|kiloohm|kiloohms');
  if (kohm !== null) {
    const val = kohm * 1000;
    return { value: val, conversionNote: `Convert resistance to SI: ${kohm} kΩ = ${val} Ω` };
  }
  const ohm = extractUnitNumber(text, 'Ω|ohm|ohms');
  if (ohm !== null) return { value: ohm };
  return null;
}

export function extractConcWithUnitM(text: string, labelPattern: string): ConvertedQuantity | null {
  const re = new RegExp(`(?:${labelPattern})\\s*(?:=|:|is|of)?\\s*${SCI_NUM}\\s*(M|mol\\/L|mM|µM|uM)?(?![A-Za-z])`, 'i');
  const m = text.match(re);
  if (!m) return null;
  const raw = parseSciLiteral(m[1]);
  if (raw === null) return null;
  const u = (m[2] ?? '').trim();
  if (u === 'mM') {
    const val = raw / 1000;
    return { value: val, conversionNote: `Convert ${raw} mM = ${val} mol/L` };
  }
  if (u === 'µM' || u === 'uM') {
    const val = raw / 1e6;
    return { value: val, conversionNote: `Convert ${raw} µM = ${val} mol/L` };
  }
  if (!u && !/\[[A-Za-z0-9+\-₀₁₂]+\]/.test(m[0])) {
    // Allow unlabeled concentration only when bracket concentration notation [X] was used
    return null;
  }
  return { value: raw };
}

export function extractKelvinTemp(text: string, labelPattern?: string): ConvertedQuantity | null {
  const pattern = labelPattern
    ? new RegExp(`(?:${labelPattern})\\s*(?:=|:|is|at|of)?\\s*(-?\\d+(?:\\.\\d+)?)\\s*(°?C|K)\\b`, 'i')
    : /(?:\bat\s+|temperature\s*(?:=|:|is|of)?\s*|T\s*(?:=|:)\s*)(-?\d+(?:\.\d+)?)\s*(°?C|K)\b/i;
  const m = text.match(pattern);
  if (!m) return null;
  const raw = Number(m[1]);
  if (!Number.isFinite(raw)) return null;
  const unit = m[2].toUpperCase();
  if (unit.includes('C')) {
    const k = Number((raw + 273.15).toFixed(4));
    return { value: k, conversionNote: `Convert temperature to SI: ${raw} °C = ${k} K` };
  }
  return { value: raw };
}
