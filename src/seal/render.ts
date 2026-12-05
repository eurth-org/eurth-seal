/**
 * A seal as a picture: one SVG that carries everything it shows, so it can be shown, saved,
 * copied and turned into a PNG or WebP. Flat, as the handbook asks: a wax seal is two tones of
 * its wax (the spread wax and everything the matrix left raised, and the field it pressed
 * down), an ink stamp and a name seal one colour each. No gradients, glows or shadows.
 *
 * The legend and a monogram stay real text. Art from Wikimedia Commons is credited inside the
 * picture when `credit` is asked for (every download asks).
 */
import { CHARGE_IDS, DRAWN_IN_CODE, chargeInfo } from './catalogue';
import { artCredits } from './charges/credits';
import { describe, type DescribeContext } from './describe';
import { chargeSvg, FONT, monogramSvg, pictureSvg, starPath, xml, yurtSvgIn, type Box } from './device';
import { bubbleShapes, waxMarks } from './bubbles';
import { PENDANT_SPILL, waxEdge, WAX_SPILL } from './edge';
import { openPathData, pathData, pointAt, r2 } from './geometry';
import { baseline, CAP, fitLegend, type FittedLegend } from './legend';
import { hasWax, legendText, shapeOf, type Seal } from './model';
import { stream, between } from './rng';
import { OUTER_RIM, rimSvg } from './rims';
import { CENTRE, FRAME, HALF, innerBox, outline, type Shape } from './shapes';
import { gapShapes, wearGaps } from './wear';
import { inkOf, PAPER, PASTE, waxOf } from './wax';

/** Pictures from the nation's profile, as data: addresses (svgDataUrl from @eurth/profile). */
export interface ProfileArt {
  arms?: string;
  flag?: string;
  /** The flag's width over its height. */
  flagRatio?: number;
}

export interface RenderOptions {
  /** Makes the picture's ids its own, when several are on one page. */
  id?: string;
  art?: ProfileArt;
  nation?: string;
  /** Show it at the foot of a document. Defaults to the seal's own switch. */
  document?: boolean;
  /** Write the credit for art from Wikimedia Commons into the picture. */
  credit?: boolean;
}

export interface Rendered {
  svg: string;
  width: number;
  height: number;
  /** The words of the credit written into the picture, if any. */
  credit: string;
}

export interface Layout {
  shape: Shape;
  legend: FittedLegend;
  /** Where the inner rim runs, if there are two. */
  innerRim: number | null;
  /** Where the field starts, inside the matrix's edge. */
  field: number;
  box: Box;
}

/** Where everything goes in a seal's matrix. */
export function layout(seal: Seal): Layout {
  const shape = shapeOf(seal);
  const text = seal.kind === 'name' ? '' : legendText(seal);
  const legend = fitLegend(text, seal.mark, shape);
  const below = legend.lines.length ? legend.bottom : OUTER_RIM + 4;
  const innerRim = seal.rims[1] ? below + 6 : null;
  const field = innerRim !== null ? innerRim + 8 : below + 4;
  const inner = innerBox(shape, field);
  return { shape, legend, innerRim, field, box: { cx: CENTRE[0], cy: CENTRE[1] + inner.dy, w: inner.w, h: inner.h } };
}

/** The credit for the art a seal uses, or '' if it uses none from Commons. */
export function creditLine(seal: Seal): string {
  if (seal.kind === 'name' || seal.device !== 'charge' || DRAWN_IN_CODE.includes(seal.charge) || !CHARGE_IDS.includes(seal.charge)) return '';
  const credit = artCredits[seal.charge];
  if (!credit) return '';
  const name = chargeInfo(seal.charge)?.name ?? 'Figure';
  const changed = credit.licence === 'Public domain' ? '' : ', recoloured';
  const sa = /SA/.test(credit.licence) ? ` This picture is ${credit.licence} too.` : '';
  return `${name}: ${credit.author.replace(/\.$/, '')}, ${credit.licence}${changed}, from Wikimedia Commons.${sa}`;
}

function markSvg(seal: Seal, l: Layout, colour: string): string {
  const line = l.legend.lines[0];
  if (!line || seal.mark === 'none') return '';
  const size = l.legend.size;
  const top = pointAt(baseline(l.shape, line.inset, size), 0).p;
  const cx = top[0];
  const cy = top[1] - (CAP * size) / 2;
  if (seal.mark === 'star') return `<path d="${starPath(cx, cy, size * 0.4)}" fill="${colour}"/>`;
  const arm = size * 0.34;
  const bar = size * 0.12;
  return `<path d="M${r2(cx - bar)} ${r2(cy - arm)}H${r2(cx + bar)}V${r2(cy - bar)}H${r2(cx + arm)}V${r2(cy + bar)}H${r2(cx + bar)}V${r2(cy + arm)}H${r2(cx - bar)}V${r2(cy + bar)}H${r2(cx - arm)}V${r2(cy - bar)}H${r2(cx - bar)}Z" fill="${colour}"/>`;
}

function legendSvg(id: string, l: Layout, colour: string): { defs: string; body: string } {
  let defs = '';
  let body = '';
  l.legend.lines.forEach((line, i) => {
    const pid = `${id}-legend-${i}`;
    defs += `<path id="${pid}" d="${openPathData(baseline(l.shape, line.inset, l.legend.size))}"/>`;
    body += `<text font-family="${FONT}" font-weight="700" font-size="${r2(l.legend.size)}" fill="${colour}"><textPath href="#${pid}" startOffset="${r2(line.start)}" textLength="${r2(line.length)}" lengthAdjust="${l.legend.squeezed ? 'spacingAndGlyphs' : 'spacing'}">${xml(line.text)}</textPath></text>`;
  });
  return { defs, body };
}

function deviceSvg(seal: Seal, l: Layout, raised: string, pressed: string, id: string, art: ProfileArt): { defs: string; body: string } {
  switch (seal.device) {
    case 'yurt':
      return { defs: '', body: yurtSvgIn(l.box, raised) };
    case 'monogram':
      return { defs: '', body: monogramSvg(seal.letters, l.box, raised) };
    case 'charge':
      return { defs: '', body: chargeSvg(seal.charge, l.box, raised, pressed) };
    case 'arms':
      return art.arms ? pictureSvg(art.arms, 5 / 6, l.box, raised, id, false) : { defs: '', body: '' };
    case 'flag':
      return art.flag ? pictureSvg(art.flag, art.flagRatio && art.flagRatio > 0.5 && art.flagRatio < 3 ? art.flagRatio : 1.5, { ...l.box, h: l.box.h * 0.8 }, raised, id, true) : { defs: '', body: '' };
    case 'none':
      return { defs: '', body: '' };
  }
}

/** The matrix's impression: rims, legend, mark and device, in the raised colour. */
function face(seal: Seal, l: Layout, raised: string, pressed: string, id: string, art: ProfileArt): { defs: string; body: string } {
  const legend = legendSvg(id, l, raised);
  const device = deviceSvg(seal, l, raised, pressed, id, art);
  const rims = rimSvg(seal.rims[0]!, l.shape, OUTER_RIM, raised) + (l.innerRim !== null && seal.rims[1] ? rimSvg(seal.rims[1], l.shape, l.innerRim, raised) : '');
  return { defs: legend.defs + device.defs, body: rims + legend.body + markSvg(seal, l, raised) + device.body };
}

/** A name seal's characters in a square: read top to bottom, right to left. */
function nameChars(chars: string, box: { x: number; y: number; s: number }, colour: string): string {
  const list = Array.from(chars);
  if (!list.length) return '';
  const cells: { ch: string; x: number; y: number; w: number; h: number }[] = [];
  const { x, y, s } = box;
  if (list.length === 1) cells.push({ ch: list[0]!, x, y, w: s, h: s });
  else if (list.length === 2) list.forEach((ch, i) => cells.push({ ch, x, y: y + (i * s) / 2, w: s, h: s / 2 }));
  else {
    // The right column first, top to bottom; then the left one.
    const right = list.slice(0, 2);
    const left = list.slice(2);
    right.forEach((ch, i) => cells.push({ ch, x: x + s / 2, y: y + (i * s) / 2, w: s / 2, h: s / 2 }));
    left.forEach((ch, i) => cells.push({ ch, x, y: y + (i * s) / left.length, w: s / 2, h: s / left.length }));
  }
  return cells
    .map((c) => {
      const size = Math.min(c.w, c.h) * 0.9;
      const sx = (c.w * 0.9) / size;
      const sy = (c.h * 0.9) / size;
      const cx = c.x + c.w / 2;
      const cy = c.y + c.h / 2;
      return `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-weight="700" font-size="${r2(size)}" fill="${colour}" transform="translate(${r2(cx)} ${r2(cy)}) scale(${r2(sx)} ${r2(sy)})">${xml(c.ch)}</text>`;
    })
    .join('');
}

const wearMask = (id: string, seal: Seal, shape: Shape): { defs: string; attr: string } => {
  const gaps = wearGaps(shape, seal.seed, seal.bubbles);
  if (!gaps.length) return { defs: '', attr: '' };
  return {
    defs: `<mask id="${id}-wear" maskUnits="userSpaceOnUse" x="0" y="0" width="${FRAME}" height="${FRAME}"><rect width="${FRAME}" height="${FRAME}" fill="#fff"/><g fill="#000">${gapShapes(gaps)}</g></mask>`,
    attr: ` mask="url(#${id}-wear)"`,
  };
};

/** The seal alone, in its 400-unit frame: defs and body, for placing anywhere. */
export function sealParts(seal: Seal, options: RenderOptions = {}): { defs: string; body: string } {
  const id = options.id ?? 'seal';
  const art = options.art ?? {};
  const l = layout(seal);
  if (seal.kind === 'name') {
    const s = HALF.square.a * 2;
    const x = CENTRE[0] - s / 2;
    const y = CENTRE[1] - s / 2;
    const wear = wearMask(id, seal, 'square');
    if (seal.carve === 'relief') {
      const body = `<g class="seal-matrix"${wear.attr}><rect x="${r2(x + 6)}" y="${r2(y + 6)}" width="${r2(s - 12)}" height="${r2(s - 12)}" fill="none" stroke="${PASTE.ink}" stroke-width="12"/>${nameChars(seal.chars, { x: x + 22, y: y + 22, s: s - 44 }, PASTE.ink)}</g>`;
      return { defs: wear.defs, body };
    }
    const cut = `${id}-cut`;
    const defs = `${wear.defs}<mask id="${cut}" maskUnits="userSpaceOnUse" x="0" y="0" width="${FRAME}" height="${FRAME}"><rect width="${FRAME}" height="${FRAME}" fill="#fff"/>${nameChars(seal.chars, { x: x + 20, y: y + 20, s: s - 40 }, '#000')}</mask>`;
    return { defs, body: `<g class="seal-matrix"${wear.attr}><rect x="${r2(x)}" y="${r2(y)}" width="${r2(s)}" height="${r2(s)}" fill="${PASTE.ink}" mask="url(#${cut})"/></g>` };
  }
  if (seal.kind === 'stamp') {
    const ink = inkOf(seal.ink).ink;
    const f = face(seal, l, ink, ink, id, art);
    const wear = wearMask(id, seal, l.shape);
    return { defs: f.defs + wear.defs, body: `<g class="seal-matrix"${wear.attr}>${f.body}</g>` };
  }
  const wax = waxOf(seal.wax);
  const rule = seal.kind === 'pendant' ? PENDANT_SPILL : WAX_SPILL;
  const edge = waxEdge(l.shape, seal.seed, rule);
  const f = face(seal, l, wax.wax, wax.pressed, id, art);
  const marks = waxMarks(l.shape, seal.seed, rule, seal.bubbles);
  const worn = marks.worn.length
    ? {
        defs: `<mask id="${id}-worn" maskUnits="userSpaceOnUse" x="0" y="0" width="${FRAME}" height="${FRAME}"><rect width="${FRAME}" height="${FRAME}" fill="#fff"/><g fill="#000">${gapShapes(marks.worn)}</g></mask>`,
        attr: ` mask="url(#${id}-worn)"`,
      }
    : { defs: '', attr: '' };
  const spilled = marks.spilled.length ? `<g class="seal-bubbles">${bubbleShapes(marks.spilled, wax.pressed)}</g>` : '';
  const field = marks.field.length ? bubbleShapes(marks.field, wax.wax) : '';
  const raised = worn.attr ? `<g${worn.attr}>${f.body}</g>` : f.body;
  return {
    defs: f.defs + worn.defs,
    body: `<path class="seal-wax" d="${edge.d}" fill="${wax.wax}"${wax.edged ? ` stroke="${wax.pressed}" stroke-width="2"` : ''}/>${spilled}<g class="seal-matrix"><path d="${pathData(outline(l.shape, 0))}" fill="${wax.pressed}"/>${field}${raised}</g>`,
  };
}

/** What a pendant seal hangs from, from (x, top) down into the seal at (x, bottom). */
function hanging(seal: Seal, x: number, top: number, bottom: number): string {
  const len = bottom - top;
  if (seal.hang === 'ribbon') {
    return `<path d="M${r2(x - 30)} ${r2(top)}L${r2(x - 6)} ${r2(top)}L${r2(x - 2)} ${r2(bottom)}L${r2(x - 26)} ${r2(bottom)}Z" fill="${PAPER.ribbon}"/><path d="M${r2(x + 6)} ${r2(top)}L${r2(x + 30)} ${r2(top)}L${r2(x + 26)} ${r2(bottom)}L${r2(x + 2)} ${r2(bottom)}Z" fill="${PAPER.ribbon}"/>`;
  }
  if (seal.hang === 'tag') {
    return `<path d="M${r2(x - 20)} ${r2(top)}L${r2(x + 20)} ${r2(top)}L${r2(x + 18)} ${r2(bottom)}L${r2(x - 18)} ${r2(bottom)}Z" fill="${PAPER.tag}" stroke="${PAPER.edge}" stroke-width="2"/>`;
  }
  // Two silk cords, twisted: a row of short strokes across each.
  const cord = (cx: number, lean: number) => {
    const d = `M${r2(cx)} ${r2(top)}L${r2(cx + lean)} ${r2(bottom)}`;
    return `<path d="${d}" stroke="${PAPER.cord}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${PAPER.ribbon}" stroke-width="7" stroke-dasharray="3 5" fill="none"/>`;
  };
  return len > 0 ? cord(x - 14, 8) + cord(x + 14, -8) : '';
}

const svgOpen = (w: number, h: number, label: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}" width="${r2(w)}" height="${r2(h)}" role="img" aria-label="${xml(label)}"><title>${xml(label)}</title>`;

/** The credit, as one or two lines of small text, the second under the first. */
export function creditLines(text: string): string[] {
  if (!text) return [];
  if (text.length <= 64) return [text];
  const at = text.indexOf(' This picture');
  if (at > 0) return [text.slice(0, at), text.slice(at + 1)];
  const cut = text.lastIndexOf(', ', 64);
  return cut > 0 ? [text.slice(0, cut + 1), text.slice(cut + 2)] : [text];
}

/** How tall the strip under a picture must be for its credit. */
const stripFor = (credit: string, size: number): number => (credit ? creditLines(credit).length * (size + 4) + 12 : 0);

const creditSvg = (text: string, w: number, bottom: number, size = 11): string => {
  const lines = creditLines(text);
  return lines
    .map((line, i) => `<text x="${r2(w / 2)}" y="${r2(bottom - (lines.length - 1 - i) * (size + 4))}" text-anchor="middle" font-family="${FONT}" font-size="${size}" fill="#6b6b6b">${xml(line)}</text>`)
    .join('');
};

/** The seal on a clear ground. */
function alone(seal: Seal, options: RenderOptions, label: string, credit: string): Rendered {
  const parts = sealParts(seal, options);
  const pendant = seal.kind === 'pendant';
  const drop = pendant ? 150 : 0;
  const strip = stripFor(credit, 11);
  const w = FRAME;
  const h = FRAME + drop + strip;
  const hang = pendant ? hanging(seal, CENTRE[0], 0, drop + CENTRE[1] - HALF[shapeOf(seal)].b + 30) : '';
  const svg = `${svgOpen(w, h, label)}<defs>${parts.defs}</defs>${hang}<g transform="translate(0 ${drop})">${parts.body}</g>${creditSvg(credit, w, h - 8)}</svg>`;
  return { svg, width: w, height: h, credit };
}

/** The seal at the foot of a document: ruled lines for the writing, and a signature line. */
function onDocument(seal: Seal, options: RenderOptions, label: string, credit: string): Rendered {
  const parts = sealParts(seal, options);
  const r = stream(seal.seed, 3);
  const W = 600;
  const paperH = 760;
  const pendant = seal.kind === 'pendant';
  const below = pendant ? 290 : 0;
  const strip = stripFor(credit, 13);
  const H = 20 + paperH + below + strip + 10;
  let out = `<rect x="30" y="20" width="540" height="${paperH}" fill="${PAPER.paper}" stroke="${PAPER.edge}" stroke-width="2"/>`;
  // A heading, then lines of writing of uneven length.
  out += `<path d="M200 88H400" stroke="${PAPER.writing}" stroke-width="7" stroke-linecap="round"/><path d="M240 112H360" stroke="${PAPER.rule}" stroke-width="4" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) {
    const y = 160 + i * 32;
    const last = i === 11 || i === 5;
    const end = last ? between(r, 220, 400) : between(r, 470, 525);
    const start = i === 0 || i === 6 ? 110 : 75;
    out += `<path d="M${start} ${y}H${r2(end)}" stroke="${PAPER.rule}" stroke-width="4" stroke-linecap="round"/>`;
  }
  const sigY = 650;
  const sigX0 = seal.kind === 'stamp' || seal.kind === 'name' ? 90 : 320;
  out += `<path d="M${sigX0} ${sigY}H${sigX0 + 190}" stroke="${PAPER.writing}" stroke-width="2"/><text x="${sigX0 + 95}" y="${sigY + 22}" text-anchor="middle" font-family="${FONT}" font-size="14" fill="${PAPER.writing}">Signature</text>`;
  let seal$ = '';
  if (pendant) {
    // The foot of the document is folded up (the plica) and the seal hangs below it.
    out += `<path d="M30 ${20 + paperH - 46}H570" stroke="${PAPER.edge}" stroke-width="2"/>`;
    const scale = 0.62;
    const top = 20 + paperH - 24;
    const sealTop = 20 + paperH + 70;
    seal$ = hanging(seal, 300, top, sealTop + (CENTRE[1] - HALF[shapeOf(seal)].b + 30) * scale) + `<g transform="translate(${r2(300 - CENTRE[0] * scale)} ${r2(sealTop)}) scale(${scale})">${parts.body}</g>`;
  } else if (seal.kind === 'wax') {
    seal$ = `<g transform="translate(48 ${sigY - 196}) scale(0.62)">${parts.body}</g>`;
  } else if (seal.kind === 'stamp') {
    seal$ = `<g transform="translate(200 ${sigY - 150}) rotate(-8 120 120) scale(0.6)">${parts.body}</g>`;
  } else {
    seal$ = `<g transform="translate(290 ${sigY - 74}) scale(0.32)">${parts.body}</g>`;
  }
  const svg = `${svgOpen(W, H, label)}<defs>${parts.defs}</defs>${out}${seal$}${creditSvg(credit, W, H - 12, 13)}</svg>`;
  return { svg, width: W, height: H, credit };
}

/** The context describe() needs, from the render options. */
export const contextOf = (options: RenderOptions): DescribeContext => ({ nation: options.nation, hasArms: Boolean(options.art?.arms), hasFlag: Boolean(options.art?.flag) });

/** The seal as an SVG picture, alone or on its document. */
export function renderSeal(seal: Seal, options: RenderOptions = {}): Rendered {
  const label = describe(seal, contextOf(options));
  const credit = options.credit ? creditLine(seal) : '';
  return (options.document ?? seal.onDocument) ? onDocument(seal, options, label, credit) : alone(seal, options, label, credit);
}

export { hasWax };
