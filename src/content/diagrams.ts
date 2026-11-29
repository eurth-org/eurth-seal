/**
 * The guide's diagrams, drawn by the tool's own code at build time: the parts of a seal, a
 * matrix beside its impression, and the order a name seal is read in. Each is a picture on a
 * paper ground with labels in the writing colour, so it reads the same in both themes.
 */
import { FONT, xml } from '../seal/device';
import { cleanSeal, type Seal } from '../seal/model';
import { layout, sealParts } from '../seal/render';
import { OUTER_RIM } from '../seal/rims';
import { CENTRE, HALF } from '../seal/shapes';
import { PAPER } from '../seal/wax';
import { r2 } from '../seal/geometry';
import { waxEdge } from '../seal/edge';

export interface Diagram {
  svg: string;
  width: number;
  height: number;
  alt: string;
}

const open = (w: number, h: number, alt: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${xml(alt)}"><rect width="${w}" height="${h}" rx="12" fill="${PAPER.paper}"/>`;

const label = (x: number, y: number, text: string, anchor: 'start' | 'end' | 'middle' = 'start', size = 17) =>
  `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="${PAPER.writing}">${xml(text)}</text>`;

const leader = (x1: number, y1: number, x2: number, y2: number) =>
  `<path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="${PAPER.writing}" stroke-width="1.5"/><circle cx="${r2(x2)}" cy="${r2(y2)}" r="3.5" fill="${PAPER.writing}"/>`;

/** The parts of a seal, named: rim, legend, initial cross, field, device, the wax edge. */
export function anatomy(): Diagram {
  const seal: Seal = cleanSeal({ legend: 'Sigillum Commune Civitatis Vantmorensis', rims: ['beaded', 'line'], device: 'charge', charge: 'tower', wax: 'red', seed: 77 });
  const parts = sealParts(seal, { id: 'anatomy' });
  const l = layout(seal);
  const W = 760;
  const H = 440;
  const ox = 180;
  const oy = 20;
  const at = (x: number, y: number) => [x + ox, y + oy] as const;
  const legendLine = l.legend.lines[0]!;
  const size = l.legend.size;
  // A point at an angle (degrees, 0 to the right, clockwise) and a distance from the centre.
  const polar = (deg: number, r: number) => at(CENTRE[0] + r * Math.cos((deg * Math.PI) / 180), CENTRE[1] + r * Math.sin((deg * Math.PI) / 180));
  const R = HALF.round.a;
  const edge = waxEdge('round', seal.seed);
  const edgePoint = edge.points[Math.round((150 + 90) / 3.75)]!;
  const textR = R - legendLine.inset + 0.36 * size;
  const alt = 'The parts of a seal: the wax edge where the wax spilled past the matrix, the beaded outer rim, the legend running round from the initial cross at the top, the plain inner rim, and the device, a tower, in the field.';
  const svg =
    open(W, H, alt) +
    `<defs>${parts.defs}</defs><g transform="translate(${ox} ${oy})">${parts.body}</g>` +
    label(20, 40, 'Initial cross') + leader(132, 34, ...polar(-90, textR)) +
    label(20, 170, 'Outer rim') + leader(110, 164, ...polar(196, R - OUTER_RIM)) +
    label(20, 380, 'Wax edge') + leader(105, 374, ...at(edgePoint[0], edgePoint[1])) +
    label(740, 60, 'Legend', 'end') + leader(676, 54, ...polar(-38, textR)) +
    label(740, 200, 'Device', 'end') + leader(678, 194, ...at(CENTRE[0] + 28, CENTRE[1] - 6)) +
    label(740, 300, 'Field', 'end') + leader(694, 294, ...polar(38, R - l.field - 8)) +
    label(740, 400, 'Inner rim', 'end') + leader(660, 394, ...polar(62, R - l.innerRim!)) +
    '</svg>';
  return { svg, width: W, height: H, alt };
}

/**
 * A matrix and its impression: the matrix is cut in reverse, so its legend reads backwards; the
 * impression reads the right way round.
 */
export function matrixAndImpression(): Diagram {
  const seal: Seal = cleanSeal({ legend: 'Seal of Esterholt', rims: ['line'], device: 'monogram', letters: 'E', wax: 'red', seed: 5 });
  const metal: Seal = cleanSeal({ ...seal, kind: 'stamp', ink: 'black', worn: false });
  const matrix = sealParts(metal, { id: 'matrix' });
  const impression = sealParts(seal, { id: 'impression' });
  const W = 820;
  const H = 470;
  const alt = 'Left, the matrix: a round die of metal with the legend SEAL OF ESTERHOLT and the letter E cut in mirror image. Right, its impression in red wax, where both read the right way round.';
  const disc = `<circle cx="${CENTRE[0]}" cy="${CENTRE[1]}" r="${HALF.round.a + 4}" fill="#b9b2a4" stroke="${PAPER.writing}" stroke-width="2"/>`;
  const svg =
    open(W, H, alt) +
    `<defs>${matrix.defs}${impression.defs}</defs>` +
    `<g transform="translate(400 10) scale(-1 1)">${disc}${matrix.body}</g>` +
    `<g transform="translate(410 10)">${impression.body}</g>` +
    label(200, 445, 'The matrix: cut in reverse', 'middle') +
    label(610, 445, 'The impression: reads true', 'middle') +
    '</svg>';
  return { svg, width: W, height: H, alt };
}

/** The order a name seal of four characters is read in: top to bottom, right column first. */
export function readingOrder(): Diagram {
  const seal: Seal = cleanSeal({ kind: 'name', chars: '天下太平', carve: 'relief', worn: false, seed: 1 });
  const parts = sealParts(seal, { id: 'order' });
  const W = 520;
  const H = 420;
  const side = HALF.square.a * 2;
  const left = 60 + CENTRE[0] - side / 2;
  const right = left + side;
  const top = 10 + CENTRE[1] - side / 2 + 22;
  const cell = (side - 44) / 2;
  const badge = (n: number, x: number, y: number) =>
    `<circle cx="${r2(x)}" cy="${r2(y)}" r="16" fill="${PAPER.writing}"/><text x="${r2(x)}" y="${r2(y + 6)}" text-anchor="middle" font-family="${FONT}" font-size="17" font-weight="700" fill="${PAPER.paper}">${n}</text>`;
  const alt = 'A square name seal in red paste with four characters, 天下太平, “peace under heaven”. Numbers show the reading order: 天 at top right is first, 下 below it second, then 太 at top left and 平 below it.';
  const svg =
    open(W, H, alt) +
    `<defs>${parts.defs}</defs><g transform="translate(60 10)">${parts.body}</g>` +
    badge(1, right + 28, top + cell / 2) +
    badge(2, right + 28, top + cell * 1.5) +
    badge(3, left - 28, top + cell / 2) +
    badge(4, left - 28, top + cell * 1.5) +
    '</svg>';
  return { svg, width: W, height: H, alt };
}

export const dataUrl = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
