// Five distinct hand-drawn X stroke-path variants, authored in a 0..1 unit
// box. Each variant is two independent pen strokes with slightly different
// bow, overshoot and asymmetry so they read as genuinely different marks
// rather than one path rotated.

export type XVariant = { a: string; b: string };

export const X_VARIANTS: XVariant[] = [
  {
    a: "M0.08,0.10 C0.28,0.38 0.55,0.55 0.92,0.90",
    b: "M0.90,0.12 C0.66,0.40 0.40,0.55 0.10,0.88",
  },
  {
    a: "M0.00,0.05 C0.35,0.33 0.62,0.60 1.00,0.98",
    b: "M0.98,0.02 C0.60,0.36 0.35,0.66 0.02,1.00",
  },
  {
    a: "M0.12,0.15 C0.30,0.28 0.70,0.66 0.88,0.85",
    b: "M0.87,0.14 C0.60,0.40 0.46,0.50 0.14,0.92",
  },
  {
    a: "M0.10,0.08 C0.24,0.28 0.36,0.40 0.50,0.50 C0.64,0.60 0.80,0.78 0.92,0.94",
    b: "M0.92,0.10 C0.70,0.34 0.55,0.50 0.40,0.62 C0.27,0.72 0.15,0.85 0.05,0.95",
  },
  {
    a: "M0.05,0.16 C0.40,0.24 0.50,0.70 0.95,0.86",
    b: "M0.95,0.10 C0.55,0.30 0.50,0.70 0.05,0.92",
  },
];

import { seededIndex } from "./rng";

export function pickXVariant(seedKey: string): XVariant {
  return X_VARIANTS[seededIndex(seedKey, X_VARIANTS.length)];
}
