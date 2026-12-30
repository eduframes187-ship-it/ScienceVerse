export function parseFiniteNumber(raw: string | undefined, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { ok: false, error: `Please enter a value for ${label}.` };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { ok: false, error: `${label} must be a valid finite number.` };
  }
  return { ok: true, value: num };
}

export function parsePositiveNumber(raw: string | undefined, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const res = parseFiniteNumber(raw, label);
  if (!res.ok) return res;
  if (res.value <= 0) {
    return { ok: false, error: `${label} must be greater than 0.` };
  }
  return res;
}

export function parseNonNegativeNumber(raw: string | undefined, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const res = parseFiniteNumber(raw, label);
  if (!res.ok) return res;
  if (res.value < 0) {
    return { ok: false, error: `${label} cannot be negative.` };
  }
  return res;
}

export function checkFiniteOutput(
  value: number,
  label: string,
): { ok: true; value: number } | { ok: false; error: string } {
  if (!Number.isFinite(value)) {
    return {
      ok: false,
      error: `${label} is outside the finite numerical range (overflow or undefined). Reduce extreme input magnitudes.`,
    };
  }
  return { ok: true, value };
}

export function formatSci(value: number, sigDigits = 4): string {
  if (!Number.isFinite(value)) return 'Out of range';
  if (value === 0) return '0';
  const digits = Math.max(1, sigDigits);
  const abs = Math.abs(value);
  if (abs >= 1e5 || abs < 1e-3) {
    return value.toExponential(digits - 1);
  }
  return Number(value.toPrecision(digits)).toString();
}

export function convertMassToKg(value: number, unit: string): number {
  switch (unit) {
    case 'g':
      return value / 1000;
    case 'mg':
      return value / 1e6;
    case 'kg':
    default:
      return value;
  }
}

export function convertMassToGrams(value: number, unit: string): number {
  switch (unit) {
    case 'kg':
      return value * 1000;
    case 'mg':
      return value / 1000;
    case 'g':
    default:
      return value;
  }
}

export function convertLengthToMeters(value: number, unit: string): number {
  switch (unit) {
    case 'km':
      return value * 1000;
    case 'cm':
      return value / 100;
    case 'mm':
      return value / 1000;
    case 'um':
      return value / 1e6;
    case 'nm':
      return value / 1e9;
    case 'm':
    default:
      return value;
  }
}

export function convertTimeToSeconds(value: number, unit: string): number {
  switch (unit) {
    case 'min':
      return value * 60;
    case 'h':
    case 'hr':
      return value * 3600;
    case 's':
    default:
      return value;
  }
}

export function convertSpeedToMs(value: number, unit: string): number {
  switch (unit) {
    case 'km/h':
      return value / 3.6;
    case 'm/s':
    default:
      return value;
  }
}

export function convertVolumeToLiters(value: number, unit: string): number {
  switch (unit) {
    case 'mL':
      return value / 1000;
    case 'L':
    default:
      return value;
  }
}

export function convertConcToMolar(value: number, unit: string): number {
  switch (unit) {
    case 'mM':
      return value / 1000;
    case 'uM':
      return value / 1e6;
    case 'M':
    case 'mol/L':
    default:
      return value;
  }
}

export function convertPressureToKpa(value: number, unit: string): number {
  switch (unit) {
    case 'atm':
      return value * 101.325;
    case 'bar':
      return value * 100;
    case 'Pa':
      return value / 1000;
    case 'kPa':
    default:
      return value;
  }
}

export function convertTempToKelvin(value: number, unit: string): number {
  switch (unit) {
    case 'C':
      return value + 273.15;
    case 'K':
    default:
      return value;
  }
}

export function convertFrequencyToHz(value: number, unit: string): number {
  switch (unit) {
    case 'kHz':
      return value * 1e3;
    case 'MHz':
      return value * 1e6;
    case 'GHz':
      return value * 1e9;
    case 'Hz':
    default:
      return value;
  }
}
