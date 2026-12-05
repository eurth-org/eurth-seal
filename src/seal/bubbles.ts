/**
 * Bubbles and wear in the wax (SEAL-06): air caught in the wax as it was poured, small pits in
 * the field the matrix pressed down, and nicks worn into the raised rims, legend and device.
 * All from the seed, so the same seed always makes the same bubbles; how many follows one
 * amount, from 0 (clean, as every seal was before) to 100.
 *
 * Flat, as the suite is: only the wax's own two tones. Bubbles in the spilled wax are dots and
 * small rings in the pressed tone; pits in the field are specks in the wax tone; worn spots are
 * cut out of the raised parts with a mask, so the field shows through.
 */
import { matrixReach, sampleSmooth, waxEdge, type SpillRule } from './edge';
import { evenPoints, r2, radialProfile, type Outline, type Point } from './geometry';
import { between, stream } from './rng';
import { CENTRE, outline, type Shape } from './shapes';
import type { Gap } from './wear';

export const MAX_BUBBLES = 100;

export interface Bubble {
  x: number;
  y: number;
  r: number;
  /** A larger bubble shows as a ring: its rim, with the wax inside. */
  ring: boolean;
}

export interface WaxMarks {
  /** In the wax that spilled past the matrix. */
  spilled: Bubble[];
  /** In the field the matrix pressed down. */
  field: Bubble[];
  /** Worn out of the raised parts. */
  worn: Gap[];
}

const NONE: WaxMarks = { spilled: [], field: [], worn: [] };

/** How many of each, for an amount from 0 to 100. */
export const counts = (amount: number): { spilled: number; field: number; worn: number; nicks: number } => {
  const a = Math.max(0, Math.min(MAX_BUBBLES, Math.round(amount))) / MAX_BUBBLES;
  return { spilled: Math.round(a * 50), field: Math.round(a * 30), worn: Math.round(a * 80), nicks: Math.round(a * 6) };
};

/** The marks for a seal's seed, shape, spill and amount. */
export function waxMarks(shape: Shape, seed: number, rule: SpillRule, amount: number): WaxMarks {
  const n = counts(amount);
  if (!n.spilled && !n.field && !n.worn) return NONE;
  // Streams of their own, so the bubbles never move the edge (stream 1) or the stamp's wear (2).
  const r = stream(seed, 5);
  const reach = matrixReach(shape);
  // The wax's own edge, as it is drawn: bubbles stay well inside it.
  const drawn = sampleSmooth(waxEdge(shape, seed, rule).points);
  const ring: Outline = { segments: drawn.map((p, i) => ({ k: 'L' as const, from: p, to: drawn[(i + 1) % drawn.length] as Point })) };
  const edge = radialProfile(ring, CENTRE);

  const spilled: Bubble[] = [];
  for (let tries = 0; spilled.length < n.spilled && tries < n.spilled * 8; tries++) {
    const angle = between(r, 0, 2 * Math.PI);
    const size = r() < 0.3 ? between(r, 2.2, 3.6) : between(r, 0.8, 1.8);
    const inner = reach(angle) + 3 + size;
    const outer = edge(angle) - 3 - size;
    if (outer <= inner) continue;
    const d = between(r, inner, outer);
    spilled.push({ x: CENTRE[0] + d * Math.cos(angle), y: CENTRE[1] + d * Math.sin(angle), r: size, ring: size > 2 });
  }

  const field: Bubble[] = [];
  for (let i = 0; i < n.field; i++) {
    const angle = between(r, 0, 2 * Math.PI);
    const d = Math.sqrt(r()) * (reach(angle) - 6);
    const size = r() < 0.15 ? between(r, 1.6, 2.6) : between(r, 0.6, 1.4);
    field.push({ x: CENTRE[0] + d * Math.cos(angle), y: CENTRE[1] + d * Math.sin(angle), r: size, ring: false });
  }

  const worn: Gap[] = [];
  for (let i = 0; i < n.worn; i++) {
    const angle = between(r, 0, 2 * Math.PI);
    const d = Math.sqrt(r()) * (reach(angle) - 2);
    const rx = r() < 0.1 ? between(r, 1.8, 3.2) : between(r, 0.6, 1.6);
    worn.push({ x: CENTRE[0] + d * Math.cos(angle), y: CENTRE[1] + d * Math.sin(angle), rx, ry: rx * between(r, 0.5, 1), turn: Math.round(between(r, 0, 180)) });
  }
  // Where the rim took the most wear: short runs of nicks along it.
  const rim = outline(shape, 4);
  for (let j = 0; j < n.nicks; j++) {
    const count = 2 + Math.floor(r() * 4);
    for (const { p, angle } of evenPoints(rim, 220, r() * 2000).slice(0, count * 2).filter((_, k) => k % 2 === 0)) {
      worn.push({ x: p[0], y: p[1], rx: between(r, 1.5, 3.5), ry: between(r, 0.6, 1.2), turn: Math.round((angle * 180) / Math.PI) });
    }
  }
  return { spilled, field, worn };
}

/** Bubbles as SVG: dots, or rings for the larger ones. */
export const bubbleShapes = (list: readonly Bubble[], colour: string): string =>
  list.map((b) => (b.ring ? `<circle cx="${r2(b.x)}" cy="${r2(b.y)}" r="${r2(b.r)}" fill="none" stroke="${colour}" stroke-width="1.1"/>` : `<circle cx="${r2(b.x)}" cy="${r2(b.y)}" r="${r2(b.r)}" fill="${colour}"/>`)).join('');
