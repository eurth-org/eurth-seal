// The worn look as Seal launched with it, before it had a slider (5 December 2026), kept to check
// the usual wear still draws exactly this. Never change it.
/**
 * The worn look of an ink stamp or a name seal: small gaps where the ink didn't take, from the
 * seed. Plain shapes only (dots, and a few nicks along the edge), cut out of the impression
 * with a mask, so the stamp stays one flat colour. The same seed always wears the same way.
 */
import { evenPoints, r2 } from '../../src/seal/geometry';
import { between, stream } from '../../src/seal/rng';
import { CENTRE, HALF, outline, type Shape } from '../../src/seal/shapes';

export interface Gap {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Turn, in degrees. */
  turn: number;
}

/** The gaps for a seed: speckles over the face, and nicks along the rim. */
export function wearGaps(shape: Shape, seed: number): Gap[] {
  const r = stream(seed, 2);
  const { a, b } = HALF[shape];
  const gaps: Gap[] = [];
  const speckles = 70 + Math.floor(r() * 40);
  for (let i = 0; i < speckles; i++) {
    const big = r() < 0.12;
    const rx = big ? between(r, 2.2, 4.2) : between(r, 0.7, 2);
    gaps.push({ x: CENTRE[0] + between(r, -a, a), y: CENTRE[1] + between(r, -b, b), rx, ry: rx * between(r, 0.6, 1), turn: Math.round(between(r, 0, 180)) });
  }
  // Nicks where the rim met the paper unevenly: a few runs of narrow slits along the edge.
  const edge = outline(shape, 3);
  const runs = 3 + Math.floor(r() * 3);
  for (let j = 0; j < runs; j++) {
    const start = r();
    const count = 3 + Math.floor(r() * 5);
    for (const { p, angle } of evenPoints(edge, 200, start * 1000).slice(0, count * 2).filter((_, i) => i % 2 === 0)) {
      gaps.push({ x: p[0], y: p[1], rx: between(r, 2, 5), ry: between(r, 0.8, 1.6), turn: Math.round((angle * 180) / Math.PI) });
    }
  }
  return gaps;
}

/** The gaps as the inside of an SVG mask: black shapes cut the ink away. */
export const gapShapes = (gaps: readonly Gap[]): string =>
  gaps.map((g) => `<ellipse cx="${r2(g.x)}" cy="${r2(g.y)}" rx="${r2(g.rx)}" ry="${r2(g.ry)}" transform="rotate(${g.turn} ${r2(g.x)} ${r2(g.y)})"/>`).join('');
