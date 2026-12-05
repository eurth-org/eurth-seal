/**
 * Plain geometry for outlines: a closed path made of lines, quadratic curves and elliptical
 * arcs, that can be written as SVG path data, measured, and walked along. The matrix shapes,
 * the rims, the legend's baselines and the wax edge are all built on it.
 *
 * Coordinates are SVG's: x to the right, y downwards. An angle of 0 points right and angles
 * grow clockwise on screen, so a path that starts at the top and turns clockwise has its
 * left hand towards the outside: text set on it stands upright at the top.
 */

export type Point = readonly [number, number];

export type Segment =
  | { k: 'L'; from: Point; to: Point }
  | { k: 'Q'; from: Point; c: Point; to: Point }
  /** An arc of an axis-aligned ellipse, from angle a0 to a1 (radians; a1 > a0 turns clockwise). */
  | { k: 'A'; centre: Point; rx: number; ry: number; a0: number; a1: number };

/** A closed outline: its segments, in order, each starting where the last one ended. */
export interface Outline {
  segments: readonly Segment[];
}

const STEPS = 96;

/** Two decimals: enough for any picture, and small in the file. */
export const r2 = (n: number): string => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};

const ellipsePoint = (centre: Point, rx: number, ry: number, a: number): Point => [centre[0] + rx * Math.cos(a), centre[1] + ry * Math.sin(a)];

/** The point a fraction t (0 to 1) of the way along one segment, by its own parameter. */
export function segmentPoint(s: Segment, t: number): Point {
  if (s.k === 'L') return [s.from[0] + (s.to[0] - s.from[0]) * t, s.from[1] + (s.to[1] - s.from[1]) * t];
  if (s.k === 'Q') {
    const u = 1 - t;
    return [u * u * s.from[0] + 2 * u * t * s.c[0] + t * t * s.to[0], u * u * s.from[1] + 2 * u * t * s.c[1] + t * t * s.to[1]];
  }
  return ellipsePoint(s.centre, s.rx, s.ry, s.a0 + (s.a1 - s.a0) * t);
}

export const segmentStart = (s: Segment): Point => segmentPoint(s, 0);

/** The SVG path data of an outline, closed. */
export function pathData(outline: Outline): string {
  const first = outline.segments[0];
  if (!first) return '';
  const start = segmentStart(first);
  const parts = [`M${r2(start[0])} ${r2(start[1])}`];
  for (const s of outline.segments) {
    if (s.k === 'L') parts.push(`L${r2(s.to[0])} ${r2(s.to[1])}`);
    else if (s.k === 'Q') parts.push(`Q${r2(s.c[0])} ${r2(s.c[1])} ${r2(s.to[0])} ${r2(s.to[1])}`);
    else {
      // An SVG arc command can't draw a whole ellipse, so long arcs go in halves.
      const pieces = Math.max(1, Math.ceil(Math.abs(s.a1 - s.a0) / Math.PI));
      for (let i = 1; i <= pieces; i++) {
        const a = s.a0 + ((s.a1 - s.a0) * i) / pieces;
        const end = ellipsePoint(s.centre, s.rx, s.ry, a);
        const sweep = s.a1 > s.a0 ? 1 : 0;
        parts.push(`A${r2(s.rx)} ${r2(s.ry)} 0 0 ${sweep} ${r2(end[0])} ${r2(end[1])}`);
      }
    }
  }
  parts.push('Z');
  return parts.join('');
}

/** The open path data (no Z), for a baseline that text runs along. */
export const openPathData = (outline: Outline): string => pathData(outline).replace(/Z$/, '');

interface Table {
  points: Point[];
  /** Distance along the outline at each point. */
  at: number[];
}

const tables = new WeakMap<Outline, Table>();

function table(outline: Outline): Table {
  const known = tables.get(outline);
  if (known) return known;
  const points: Point[] = [];
  const at: number[] = [];
  let length = 0;
  let last: Point | null = null;
  for (const s of outline.segments) {
    const steps = s.k === 'L' ? 1 : STEPS;
    for (let i = last ? 1 : 0; i <= steps; i++) {
      const p = segmentPoint(s, i / steps);
      if (last) length += Math.hypot(p[0] - last[0], p[1] - last[1]);
      points.push(p);
      at.push(length);
      last = p;
    }
  }
  const made = { points, at };
  tables.set(outline, made);
  return made;
}

/** How long the outline is, all the way round. */
export const pathLength = (outline: Outline): number => table(outline).at.at(-1) ?? 0;

/** The point at a distance along the outline, and the direction it runs there (radians). */
export function pointAt(outline: Outline, distance: number): { p: Point; angle: number } {
  const { points, at } = table(outline);
  const total = at.at(-1) ?? 0;
  if (points.length < 2 || total === 0) return { p: points[0] ?? [0, 0], angle: 0 };
  const d = ((distance % total) + total) % total;
  let lo = 0;
  let hi = at.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (at[mid]! <= d) lo = mid;
    else hi = mid;
  }
  const a = points[lo]!;
  const b = points[hi]!;
  const span = at[hi]! - at[lo]! || 1;
  const t = (d - at[lo]!) / span;
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

/** Points spread evenly along the outline, starting at its start. */
export function evenPoints(outline: Outline, count: number, offset = 0): { p: Point; angle: number }[] {
  const total = pathLength(outline);
  return Array.from({ length: count }, (_, i) => pointAt(outline, offset + (total * i) / count));
}

/**
 * How far the outline reaches from a centre in each direction: a function of the angle. Every
 * outline here is star-shaped round its centre, so one distance per direction is enough.
 */
export function radialProfile(outline: Outline, centre: Point): (angle: number) => number {
  const { points } = table(outline);
  const polar = points
    .map((p) => ({ a: Math.atan2(p[1] - centre[1], p[0] - centre[0]), r: Math.hypot(p[0] - centre[0], p[1] - centre[1]) }))
    .sort((x, y) => x.a - y.a);
  // Wrap round so that every angle has a neighbour on either side.
  const wrapped = [{ a: polar.at(-1)!.a - 2 * Math.PI, r: polar.at(-1)!.r }, ...polar, { a: polar[0]!.a + 2 * Math.PI, r: polar[0]!.r }];
  return (angle: number) => {
    const a = Math.atan2(Math.sin(angle), Math.cos(angle));
    let lo = 0;
    let hi = wrapped.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (wrapped[mid]!.a <= a) lo = mid;
      else hi = mid;
    }
    const x = wrapped[lo]!;
    const y = wrapped[hi]!;
    const t = y.a === x.a ? 0 : (a - x.a) / (y.a - x.a);
    return x.r + (y.r - x.r) * t;
  };
}

// —— Rounding corners ——————————————————————————————————————————————————————————————————————

const SAMPLES = 200;

/** The direction a segment runs at its parameter t, in radians. */
function direction(s: Segment, t: number): number {
  const e = 1e-4;
  const a = segmentPoint(s, Math.max(0, t - e));
  const b = segmentPoint(s, Math.min(1, t + e));
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}

/** How long a segment is, measured finely. */
function segmentLength(s: Segment): number {
  if (s.k === 'L') return Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]);
  let length = 0;
  let last = segmentPoint(s, 0);
  for (let i = 1; i <= SAMPLES; i++) {
    const p = segmentPoint(s, i / SAMPLES);
    length += Math.hypot(p[0] - last[0], p[1] - last[1]);
    last = p;
  }
  return length;
}

/** The parameter a distance along a segment from its start. */
function paramAt(s: Segment, distance: number): number {
  if (s.k === 'L') return distance / (segmentLength(s) || 1);
  let length = 0;
  let last = segmentPoint(s, 0);
  for (let i = 1; i <= SAMPLES; i++) {
    const p = segmentPoint(s, i / SAMPLES);
    const step = Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (length + step >= distance) return (i - 1 + (distance - length) / (step || 1)) / SAMPLES;
    length += step;
    last = p;
  }
  return 1;
}

/** The part of a segment between two of its parameters. */
function piece(s: Segment, t0: number, t1: number): Segment {
  if (s.k === 'L') return { k: 'L', from: segmentPoint(s, t0), to: segmentPoint(s, t1) };
  if (s.k === 'A') return { ...s, a0: s.a0 + (s.a1 - s.a0) * t0, a1: s.a0 + (s.a1 - s.a0) * t1 };
  // A quadratic's own control point for the piece, by blossoming.
  const w0 = (1 - t0) * (1 - t1);
  const w1 = (1 - t0) * t1 + t0 * (1 - t1);
  const w2 = t0 * t1;
  const c: Point = [w0 * s.from[0] + w1 * s.c[0] + w2 * s.to[0], w0 * s.from[1] + w1 * s.c[1] + w2 * s.to[1]];
  return { k: 'Q', from: segmentPoint(s, t0), c, to: segmentPoint(s, t1) };
}

/** A corner is where the outline turns by more than this between one segment and the next. */
const CORNER = 0.2;

/**
 * The outline with its corners rounded: wherever one segment meets the next at an angle, both
 * are cut back by `cut` (never more than 40% of either) and joined by a quadratic curve whose
 * control point is the old corner, so the direction turns smoothly. Text set along it turns
 * through the corner letter by letter instead of all at once. A corner at the very start is
 * shared between the start and the end, so the outline still starts at the same point.
 */
export function roundCorners(outline: Outline, cut: number): Outline {
  const segs = outline.segments;
  const n = segs.length;
  if (!n || cut <= 0) return outline;
  const turn = (i: number): boolean => {
    const d = direction(segs[(i + 1) % n]!, 0) - direction(segs[i]!, 1);
    return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > CORNER;
  };
  // Corner i sits at the end of segment i.
  const corners = segs.map((_, i) => turn(i));
  if (!corners.some(Boolean)) return outline;
  const lengths = segs.map(segmentLength);
  const out: Segment[] = [];
  let opening: Segment | null = null;
  const trimmed = segs.map((s, i) => {
    const len = lengths[i]!;
    const head = corners[(i - 1 + n) % n] ? Math.min(cut, 0.4 * len) : 0;
    const tail = corners[i] ? Math.min(cut, 0.4 * len) : 0;
    return { seg: piece(s, paramAt(s, head), paramAt(s, len - tail)), head, tail };
  });
  for (let i = 0; i < n; i++) {
    out.push(trimmed[i]!.seg);
    if (!corners[i]) continue;
    const next = trimmed[(i + 1) % n]!.seg;
    const join: Segment = { k: 'Q', from: segmentPoint(trimmed[i]!.seg, 1), c: segmentPoint(segs[i]!, 1), to: segmentStart(next) };
    if (i === n - 1) {
      // The corner at the start: half the join opens the outline, half closes it.
      opening = piece(join, 0.5, 1);
      out.push(piece(join, 0, 0.5));
    } else out.push(join);
  }
  return { segments: opening ? [opening, ...out] : out };
}
