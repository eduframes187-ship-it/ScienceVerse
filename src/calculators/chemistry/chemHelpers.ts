import { formatSci, parsePositiveNumber } from '../utils.ts';

export const GAS_CONSTANT_SI = 8.314462618; // J·mol^-1·K^-1

export function parsePositiveIntegerValue(
  raw: string | undefined,
  label: string,
  maxAllowed: number,
  domainHint: string,
): { ok: true; value: number } | { ok: false; error: string } {
  const res = parsePositiveNumber(raw, label);
  if (!res.ok) return res;
  if (!Number.isInteger(res.value)) {
    return {
      ok: false,
      error: `${label} must be a positive integer (1, 2, 3, …) ${domainHint}.`,
    };
  }
  if (res.value > maxAllowed) {
    return {
      ok: false,
      error: `${label} exceeds the supported positive integer range (1–${maxAllowed}).`,
    };
  }
  return res;
}

export function formatSignedDelta(value: number): string {
  if (Math.abs(value) <= 1e-12) return '0';
  return value > 0 ? `+${formatSci(value, 4)}` : `−${formatSci(Math.abs(value), 4)}`;
}
