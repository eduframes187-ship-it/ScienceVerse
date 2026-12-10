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

export function formatSci(value: number, sigDigits = 4): string {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e5 || abs < 1e-3) {
    return value.toExponential(sigDigits - 1);
  }
  return Number(value.toPrecision(sigDigits)).toString();
}
