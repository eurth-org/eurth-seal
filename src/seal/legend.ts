/**
 * The legend fits itself. It runs round the rim clockwise, starting at the top just after a
 * small cross or star, and its size and spacing follow its length:
 *
 * 1. Letters are measured with a table of advances for bold system-ui capitals (Arial's, which
 *    system fonts match closely), in ems. The browser is then told the exact length each line
 *    must take (`textLength`), so the fit holds whatever font the device has.
 * 2. One line is tried first, with the letters spaced a seventh of an em apart (`TRACKING`).
 *    The size that fills the ring that way is the legend's size, up to `MAX_SIZE`; a short
 *    legend at the largest size is spaced more widely to fill the ring, up to `MAX_TRACKING`.
 * 3. If one line would be smaller than `MIN_ONE_LINE`, the legend takes a second, inner line:
 *    it is split between words where the two lines are most evenly filled, and both lines
 *    share one size.
 * 4. Nothing is ever set smaller than `FLOOR`. A legend that would need to be is set at the
 *    floor and pressed together (`squeezed`). At the longest legend the model allows that
 *    happens on no shape (tests/legend.test.ts).
 *
 * The band a legend fills depends on its size, and the length of its line on the band, so
 * the size is found by a few rounds of refinement. All sizes are in the seal's 400-unit frame.
 * The guide's worked examples are tested against this module.
 */
import { pathLength, roundCorners, type Outline } from './geometry';
import type { Mark } from './model';
import { CENTRE, outline, type Shape } from './shapes';

export const MAX_SIZE = 30;
export const MIN_ONE_LINE = 15;
export const MAX_TWO_LINES = 21;
export const FLOOR = 9;
export const TRACKING = 0.14;
export const MAX_TRACKING = 0.5;
/** Cap height of the bold capitals, as a share of the size. */
export const CAP = 0.72;
/** Where the legend's band begins: inside the outer rim. */
export const BAND_TOP = 15;
/** The space a mark takes at the top, in ems, before and after it: half each side. */
export const MARK_SPACE = 1.7;
/** Without a mark the legend still keeps a little space at the top. */
export const OPEN_SPACE = 0.8;
/** Between two lines, in ems. */
export const LINE_GAP = 0.42;
/**
 * How far before and after a corner the baseline starts to turn, in ems. A square, a shield
 * and a pointed oval have corners; the legend's baseline rounds them, so its letters lean
 * into a corner one by one instead of jumping a quarter turn between two of them.
 */
export const ROUNDING = 1.5;

/** The baseline a legend runs along: the shape's outline at that inset, its corners rounded. */
export function baseline(shape: Shape, inset: number, size: number): Outline {
  const cut = ROUNDING * size;
  return roundCorners(outline(shape, inset, 1, CENTRE, cut), cut);
}

// Advances of bold capitals, digits and common signs, per 1000 units of the em.
const BOLD: Record<string, number> = {
  A: 722, B: 722, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 556, K: 722, L: 611, M: 833,
  N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, b: 611, c: 556, d: 611, e: 556, f: 333, g: 611, h: 611, i: 278, j: 278, k: 556, l: 278, m: 889,
  n: 611, o: 611, p: 611, q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778, x: 556, y: 556, z: 500,
  ' ': 278, '.': 278, ',': 278, ':': 333, ';': 333, '-': 333, '–': 556, '—': 1000, "'": 238, '’': 278, '‘': 278,
  '"': 474, '“': 500, '”': 500, '&': 722, '·': 278, '•': 350, '!': 333, '?': 611, '(': 333, ')': 333, '/': 278,
  '+': 584, '*': 389, '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556, '8': 556, '9': 556,
};

/** How wide one character is, in ems. */
export function advance(ch: string): number {
  const known = BOLD[ch];
  if (known !== undefined) return known / 1000;
  const base = ch.normalize('NFD')[0] ?? ch;
  const accented = BOLD[base];
  if (accented !== undefined) return accented / 1000;
  const code = ch.codePointAt(0) ?? 0;
  // Chinese, Japanese and Korean characters, and full-width forms, are a full em.
  if ((code >= 0x2e80 && code <= 0xa4cf) || (code >= 0xac00 && code <= 0xd7af) || (code >= 0xf900 && code <= 0xfaff) || (code >= 0xff00 && code <= 0xffef) || code >= 0x20000) return 1;
  return 0.65;
}

/** The width of a text in ems, without spacing. */
export const width = (text: string): number => Array.from(text).reduce((sum, ch) => sum + advance(ch), 0);

export interface LegendLine {
  text: string;
  /** Where its baseline runs: this far inside the matrix's outer edge. */
  inset: number;
  /** The length of that baseline, all the way round. */
  pathLength: number;
  /** Where the text starts along the baseline. */
  start: number;
  /** The length the text takes, spacing included: the SVG's textLength. */
  length: number;
  /** Space between letters, in units. */
  spacing: number;
}

export interface FittedLegend {
  /** Empty for no legend. */
  lines: LegendLine[];
  size: number;
  /** Where the legend's band ends, inside the matrix's outer edge: the field starts below it. */
  bottom: number;
  /** True when even the floor size needed the letters pressed together. */
  squeezed: boolean;
}

const gaps = (text: string): number => Math.max(0, Array.from(text).length - 1);

/** Where the baselines of one or two lines run, for a size. */
const baselines = (size: number, count: number): number[] =>
  count === 1 ? [BAND_TOP + CAP * size] : [BAND_TOP + CAP * size, BAND_TOP + CAP * size + (LINE_GAP + CAP) * size];

/** The size at which a text fills a length with the usual spacing. */
const fillSize = (text: string, length: number, space: number): number => length / (width(text) + TRACKING * gaps(text) + space);

/**
 * Splits a legend into two lines between words, so that each fills its own ring about as
 * evenly as the other. A legend of one long word is split between letters.
 */
export function split(text: string, outer: number, inner: number, space: number): [string, string] {
  const words = text.split(' ');
  // Splits between words, and one between letters at the even point, which only wins when no
  // split between words comes near it (a legend of one very long word).
  const candidates: { parts: [string, string]; penalty: number }[] = [];
  for (let i = 1; i < words.length; i++) candidates.push({ parts: [words.slice(0, i).join(' '), words.slice(i).join(' ')], penalty: 0 });
  const chars = Array.from(text);
  const at = Math.min(chars.length - 1, Math.max(1, Math.round((chars.length * outer) / (outer + inner))));
  candidates.push({ parts: [chars.slice(0, at).join('').trim(), chars.slice(at).join('').trim()], penalty: 0.35 });
  let best = candidates[0]!.parts;
  let bestScore = Infinity;
  for (const { parts: c, penalty } of candidates) {
    // The size each line would want on its own; the closer the two, the better the split.
    const a = fillSize(c[0], outer, space);
    const b = fillSize(c[1], inner, OPEN_SPACE);
    const score = Math.abs(Math.log(a / b)) + penalty;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function layLine(text: string, size: number, inset: number, shape: Shape, space: number): LegendLine & { squeeze: boolean } {
  const total = pathLength(baseline(shape, inset, size));
  const room = total - space * size;
  const natural = size * width(text);
  const n = gaps(text);
  let spacing = n ? (room - natural) / n : 0;
  let squeeze = false;
  if (spacing > MAX_TRACKING * size) spacing = MAX_TRACKING * size;
  if (spacing < -0.02 * size) {
    // Too long even at this size: the browser is told to press the letters together.
    squeeze = true;
    spacing = -0.02 * size;
  }
  const length = squeeze ? room : natural + spacing * n;
  return { text, inset, pathLength: total, start: (space / 2) * size, length, spacing, squeeze };
}

/**
 * Fits a legend to a shape. The text is taken as given (capitals are applied before), with
 * runs of spaces made single.
 */
export function fitLegend(rawText: string, mark: Mark, shape: Shape): FittedLegend {
  const text = rawText.replace(/\s+/g, ' ').trim();
  if (!text) return { lines: [], size: 0, bottom: 0, squeezed: false };
  const space = mark === 'none' ? OPEN_SPACE : MARK_SPACE;

  // One line: the size that fills the ring, refined as the ring moves in with the size.
  let size = MAX_SIZE;
  for (let i = 0; i < 6; i++) {
    const total = pathLength(baseline(shape, baselines(size, 1)[0]!, size));
    size = Math.min(MAX_SIZE, fillSize(text, total, space));
  }
  if (size >= MIN_ONE_LINE) {
    const line = layLine(text, size, baselines(size, 1)[0]!, shape, space);
    return { lines: [stripSqueeze(line)], size, bottom: line.inset + 0.3 * size, squeezed: line.squeeze };
  }

  // Two lines, one size.
  let parts: [string, string] = [text, ''];
  size = MAX_TWO_LINES;
  for (let i = 0; i < 6; i++) {
    const [b1, b2] = baselines(size, 2) as [number, number];
    const outer = pathLength(baseline(shape, b1, size));
    const inner = pathLength(baseline(shape, b2, size));
    parts = split(text, outer, inner, space);
    size = Math.min(MAX_TWO_LINES, fillSize(parts[0], outer, space), fillSize(parts[1], inner, OPEN_SPACE));
  }
  size = Math.max(FLOOR, size);
  const [b1, b2] = baselines(size, 2) as [number, number];
  const first = layLine(parts[0], size, b1, shape, space);
  const second = layLine(parts[1], size, b2, shape, OPEN_SPACE);
  return {
    lines: [stripSqueeze(first), stripSqueeze(second)],
    size,
    bottom: second.inset + 0.3 * size,
    squeezed: first.squeeze || second.squeeze,
  };
}

const stripSqueeze = ({ squeeze: _, ...line }: LegendLine & { squeeze: boolean }): LegendLine => line;
