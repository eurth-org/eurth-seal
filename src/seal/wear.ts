/**
 * The worn look of an ink stamp or a name seal: small gaps where the ink didn't take, from the
 * seed. Plain shapes only (dots, and a few nicks along the edge), cut out of the impression
 * with a mask, so the stamp stays one flat colour. The same seed always wears the same way.
 */
import { MAX_BUBBLES as MAX_WEAR } from './bubbles';
import { evenPoints, r2 } from './geometry';
import { between, stream } from './rng';
import { CENTRE, HALF, outline, type Shape } from './shapes';

export interface Gap {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Turn, in degrees. */
  turn: number;
}

/**
 * How worn a stamp or name seal is when nobody says otherwise: the amount the worn look had
 * before it had a slider, so links from then keep their seal.
 */
export const WORN = 50;

/**
 * The gaps for a seed and an amount from 0 (clean) to 100: speckles over the face, and nicks
 * along the rim. At WORN they are exactly the worn look from before the slider; less keeps the
 * first of them, more adds blotches and nicks from a stream of their own, so turning the slider
 * up only ever adds gaps and never moves the ones already there.
 */
export function wearGaps(shape: Shape, seed: number, amount = WORN): Gap[] {
  if (amount <= 0) return [];
  const r = stream(seed, 2);
  const { a, b } = HALF[shape];
  const speckles: Gap[] = [];
  const count = 70 + Math.floor(r() * 40);
  for (let i = 0; i < count; i++) {
    const big = r() < 0.12;
    const rx = big ? between(r, 2.2, 4.2) : between(r, 0.7, 2);
    speckles.push({ x: CENTRE[0] + between(r, -a, a), y: CENTRE[1] + between(r, -b, b), rx, ry: rx * between(r, 0.6, 1), turn: Math.round(between(r, 0, 180)) });
  }
  // Nicks where the rim met the paper unevenly: a few runs of narrow slits along the edge.
  const edge = outline(shape, 3);
  const nickRuns = (r: () => number, runs: number): Gap[][] =>
    Array.from({ length: runs }, () => {
      const start = r();
      const count = 3 + Math.floor(r() * 5);
      return evenPoints(edge, 200, start * 1000)
        .slice(0, count * 2)
        .filter((_, i) => i % 2 === 0)
        .map(({ p, angle }) => ({ x: p[0], y: p[1], rx: between(r, 2, 5), ry: between(r, 0.8, 1.6), turn: Math.round((angle * 180) / Math.PI) }));
    });
  const runs = nickRuns(r, 3 + Math.floor(r() * 3));
  const part = Math.min(1, amount / WORN);
  const gaps = [...speckles.slice(0, Math.round(speckles.length * part)), ...runs.slice(0, Math.round(runs.length * part)).flat()];
  if (amount <= WORN) return gaps;
  // Past the usual wear: blotches where the ink or paste didn't take at all, more speckles,
  // and more nicks, all growing with the amount.
  const more = (Math.min(amount, MAX_WEAR) - WORN) / (MAX_WEAR - WORN);
  const x = stream(seed, 6);
  for (let i = 0; i < Math.round(110 * more); i++) {
    const blotch = x() < 0.08;
    const rx = blotch ? between(x, 4, 8) : between(x, 0.7, 2.4);
    gaps.push({ x: CENTRE[0] + between(x, -a, a), y: CENTRE[1] + between(x, -b, b), rx, ry: rx * between(x, 0.5, 1), turn: Math.round(between(x, 0, 180)) });
  }
  return [...gaps, ...nickRuns(stream(seed, 7), Math.round(6 * more)).flat()];
}

/** The gaps as the inside of an SVG mask: black shapes cut the ink away. */
export const gapShapes = (gaps: readonly Gap[]): string =>
  gaps.map((g) => `<ellipse cx="${r2(g.x)}" cy="${r2(g.y)}" rx="${r2(g.rx)}" ry="${r2(g.ry)}" transform="rotate(${g.turn} ${r2(g.x)} ${r2(g.y)})"/>`).join('');
