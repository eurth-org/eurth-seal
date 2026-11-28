/**
 * A small seeded random number generator (mulberry32). The same seed gives the same numbers on
 * every device and in every browser, which is what lets the same seed always make the same
 * seal: the wax edge and an ink stamp's wear come from here, never from Math.random.
 */

export type Rng = () => number;

/** Numbers from 0 (included) to 1 (not included), the same for the same seed. */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number between lo and hi. */
export const between = (r: Rng, lo: number, hi: number): number => lo + (hi - lo) * r();

/** A second stream from the same seed, for a different purpose, so changing one doesn't move the other. */
export const stream = (seed: number, purpose: number): Rng => rng((seed ^ Math.imul(purpose, 0x9e3779b1)) >>> 0);

/** The largest seed. Seeds are whole numbers from 1 to this. */
export const MAX_SEED = 0xffffffff;

/** A fresh seed: from the browser's cryptographic source where there is one. */
export function freshSeed(): number {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.getRandomValues) {
    const v = c.getRandomValues(new Uint32Array(1))[0] ?? 0;
    return v || 1;
  }
  return 1 + Math.floor(Math.random() * (MAX_SEED - 1));
}
