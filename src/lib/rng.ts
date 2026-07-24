// Deterministic seeded randomness so hand-drawn wobble is stable across
// renders (same date + habitId always produces the same jitter/X variant).

function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns a seeded PRNG in [0, 1), stable for the given key. */
export function seededRandom(key: string): () => number {
  const seedFn = xmur3(key);
  return mulberry32(seedFn());
}

/** Deterministic float in [min, max) seeded on key. */
export function seededRange(key: string, min: number, max: number): number {
  const r = seededRandom(key)();
  return min + r * (max - min);
}

/** Deterministic integer index in [0, count) seeded on key. */
export function seededIndex(key: string, count: number): number {
  const r = seededRandom(key)();
  return Math.floor(r * count) % count;
}
