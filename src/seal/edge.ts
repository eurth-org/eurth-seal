/**
 * The wax edge: an uneven outline that spills past the matrix, made from the seed.
 *
 * Round the matrix, in each of `POINTS` directions, the wax reaches past the matrix's own
 * edge by a spill between `min` and `max`. How far, direction by direction, comes from a few
 * slow waves with random strengths and phases (two, three, five and seven times round), so
 * the edge swells and dips without jitter; on top of that, wax seals get one to three runs,
 * where the wax flowed further before it set. The points are joined by a smooth closed curve
 * (Catmull-Rom, written as cubic Béziers).
 *
 * The same seed always makes the same edge. The edge never cuts into the matrix, and never
 * leaves the 400-unit frame. tests/edge.test.ts holds the guide's worked example.
 */
import { radialProfile, r2, type Point } from './geometry';
import { stream, between } from './rng';
import { CENTRE, FRAME, outline, type Shape } from './shapes';

export const POINTS = 96;

export interface SpillRule {
  /** The least the wax spills past the matrix, in units. */
  min: number;
  /** The most, before runs. */
  max: number;
  /** How many runs: none for a cast pendant seal, one to three for a seal pressed onto the page. */
  runs: readonly [number, number];
  /** How much further a run reaches, at most. */
  run: number;
}

export const WAX_SPILL: SpillRule = { min: 12, max: 32, runs: [1, 3], run: 20 };
export const PENDANT_SPILL: SpillRule = { min: 5, max: 13, runs: [0, 0], run: 0 };

/** The furthest any edge reaches from the centre: inside the frame, with room to spare. */
export const REACH = FRAME / 2 - 6;

const WAVES = [2, 3, 5, 7] as const;

export interface WaxEdge {
  /** The edge's points, one per direction, starting straight up and turning clockwise. */
  points: Point[];
  /** How far past the matrix each point reaches. */
  spill: number[];
  /** The closed SVG path. */
  d: string;
}

/** Where the matrix's own edge is, direction by direction. */
export const matrixReach = (shape: Shape): ((angle: number) => number) => radialProfile(outline(shape, 0), CENTRE);

export const angleOf = (i: number): number => -Math.PI / 2 + (2 * Math.PI * i) / POINTS;

/** How far past the matrix the wax reaches in each direction, for a seed. */
export function spillFor(seed: number, rule: SpillRule): number[] {
  const r = stream(seed, 1);
  const strengths = WAVES.map((k) => between(r, 0.3, 1) / Math.pow(k, 0.6));
  const phases = WAVES.map(() => between(r, 0, 2 * Math.PI));
  const total = strengths.reduce((a, b) => a + b, 0);
  const count = rule.runs[0] + Math.floor(r() * (rule.runs[1] - rule.runs[0] + 1));
  const runs = Array.from({ length: count }, () => ({ at: between(r, 0, 2 * Math.PI), width: between(r, 0.16, 0.34), height: between(r, 0.45, 1) * rule.run }));
  return Array.from({ length: POINTS }, (_, i) => {
    const a = angleOf(i);
    const wave = WAVES.reduce((sum, k, j) => sum + strengths[j]! * Math.sin(k * a + phases[j]!), 0) / total;
    let spill = rule.min + (rule.max - rule.min) * ((wave + 1) / 2);
    for (const run of runs) {
      const d = Math.atan2(Math.sin(a - run.at), Math.cos(a - run.at));
      spill += run.height * Math.exp(-((d / run.width) ** 2));
    }
    return spill;
  });
}

/** A smooth closed curve through points: Catmull-Rom, as cubic Béziers. */
export function smoothPath(points: readonly Point[]): string {
  const n = points.length;
  if (n < 3) return '';
  const p = (i: number) => points[((i % n) + n) % n]!;
  const parts = [`M${r2(p(0)[0])} ${r2(p(0)[1])}`];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    parts.push(`C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(p2[0])} ${r2(p2[1])}`);
  }
  return parts.join('') + 'Z';
}

/**
 * The points of an edge for spills, `t` of the way spread (0: hugging the matrix, 1: fully
 * spread). Used for the edge itself and for the wax spreading when a seal is pressed.
 */
export function edgePoints(shape: Shape, spill: readonly number[], t = 1, scale = 1): Point[] {
  const reach = matrixReach(shape);
  return spill.map((s, i) => {
    const a = angleOf(i);
    const r = Math.min(REACH, reach(a) * scale + s * scale * t);
    return [CENTRE[0] + r * Math.cos(a), CENTRE[1] + r * Math.sin(a)];
  });
}

/** The wax edge for a shape and a seed. */
export function waxEdge(shape: Shape, seed: number, rule: SpillRule = WAX_SPILL, scale = 1): WaxEdge {
  const spill = spillFor(seed, rule);
  const points = edgePoints(shape, spill, 1, scale);
  return { points, spill, d: smoothPath(points) };
}

/** Points along the smooth curve, for checking it: `per` between each pair of edge points. */
export function sampleSmooth(points: readonly Point[], per = 8): Point[] {
  const n = points.length;
  const p = (i: number) => points[((i % n) + n) % n]!;
  const out: Point[] = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const u = 1 - t;
      out.push([
        u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0],
        u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1],
      ]);
    }
  }
  return out;
}
