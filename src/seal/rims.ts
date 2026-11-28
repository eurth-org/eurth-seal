/**
 * The rims of a matrix: plain shapes along an outline. A plain line; beads; a rope of short
 * slanting strands; or a row of small dots. Each is drawn on the centre line of its rim, which
 * takes `RIM_BAND` units of the matrix.
 */
import { evenPoints, pathData, pathLength, r2 } from './geometry';
import type { RimStyle } from './model';
import { outline, type Shape } from './shapes';

export const RIM_BAND = 9;
/** The outer rim's centre line, inside the matrix's edge. */
export const OUTER_RIM = 6;

export const RIMS: readonly { id: RimStyle; name: string; words: string }[] = [
  { id: 'line', name: 'Plain line', words: 'a plain line' },
  { id: 'beaded', name: 'Beaded', words: 'a beaded border' },
  { id: 'rope', name: 'Rope', words: 'a rope border' },
  { id: 'dotted', name: 'Dotted', words: 'a dotted line' },
];

/** One rim, as SVG, in one colour. */
export function rimSvg(style: RimStyle, shape: Shape, inset: number, colour: string, scale = 1): string {
  const line = outline(shape, inset, scale);
  const length = pathLength(line);
  switch (style) {
    case 'line':
      return `<path d="${pathData(line)}" fill="none" stroke="${colour}" stroke-width="${r2(3.2 * scale)}"/>`;
    case 'beaded': {
      const count = Math.max(12, Math.round(length / (9.5 * scale)));
      return `<g fill="${colour}">${evenPoints(line, count).map(({ p }) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(3.1 * scale)}"/>`).join('')}</g>`;
    }
    case 'rope': {
      const count = Math.max(16, Math.round(length / (5.2 * scale)));
      return `<g fill="${colour}">${evenPoints(line, count)
        .map(({ p, angle }) => `<ellipse cx="${r2(p[0])}" cy="${r2(p[1])}" rx="${r2(4.4 * scale)}" ry="${r2(1.5 * scale)}" transform="rotate(${r2((angle * 180) / Math.PI + 55)} ${r2(p[0])} ${r2(p[1])})"/>`)
        .join('')}</g>`;
    }
    case 'dotted': {
      const count = Math.max(20, Math.round(length / (5.6 * scale)));
      return `<g fill="${colour}">${evenPoints(line, count).map(({ p }) => `<circle cx="${r2(p[0])}" cy="${r2(p[1])}" r="${r2(1.5 * scale)}"/>`).join('')}</g>`;
    }
  }
}
