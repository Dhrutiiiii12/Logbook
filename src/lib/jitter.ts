import { seededRange } from "./rng";

export type Jitter = { dy: number; rotate: number };

/** Stable per-line hand-writing jitter, seeded on a key (typically the date). */
export function lineJitter(key: string): Jitter {
  return {
    dy: seededRange(`${key}:dy`, -1.5, 1.5),
    rotate: seededRange(`${key}:rot`, -0.4, 0.4),
  };
}

/** Small wobble offset for chart line points, seeded on key + index. */
export function pointWobble(key: string, index: number): number {
  return seededRange(`${key}:wobble:${index}`, -1.2, 1.2);
}
