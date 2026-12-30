/**
 * Lightweight static calculator inventory summary used on initial entry routes
 * so '/' avoids eagerly bundling all calculator engines (~85 kB raw).
 * Strictly synchronized with ALL_CALCULATORS.length in calculators.test.ts.
 */
export const CALCULATOR_COUNTS = {
  total: 42,
  biology: 6,
  chemistry: 15,
  physics: 21,
} as const;
