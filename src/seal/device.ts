/**
 * The device: what sits in the middle of the matrix. The Eurth yurt (the starting picture),
 * a monogram of one to three letters, a charge from the library, the nation's arms or flag from
 * its profile, or nothing. Each is drawn into a box in one colour, the raised tone of the wax
 * or the ink, with inner lines of drawings from Commons in the pressed tone.
 */
import yurtSvg from '@eurth/style/assets/eurth-yurt.svg?raw';
import { chargeArt } from './charges/index';
import { r2, type Point } from './geometry';
import { width } from './legend';

export interface Box {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export { xml };

export const FONT = 'system-ui, Arial, sans-serif';

/** The yurt's own drawing, as it is: its viewBox and its paths, never redrawn. */
const YURT = (() => {
  const box = /viewBox="([^"]+)"/.exec(yurtSvg)?.[1]?.split(/[\s,]+/).map(Number) ?? [0, 0, 257.2, 257.2];
  const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(yurtSvg)?.[1] ?? '';
  return { w: box[2] ?? 257.2, h: box[3] ?? 257.2, body: inner.replace(/fill="currentColor"/g, '') };
})();

/** How much of the yurt's square its drawing fills: it sits low in the square. */
const YURT_INK = { x0: 46.6, x1: 211.4, y0: 67, y1: 190.1 };

function fit(w: number, h: number, box: Box, share = 1): { scale: number; x: number; y: number } {
  const scale = Math.min((box.w * share) / w, (box.h * share) / h);
  return { scale, x: box.cx - (w * scale) / 2, y: box.cy - (h * scale) / 2 };
}

/** The Eurth yurt, filling the box. */
export function yurtSvgIn(box: Box, colour: string): string {
  const w = YURT_INK.x1 - YURT_INK.x0;
  const h = YURT_INK.y1 - YURT_INK.y0;
  const f = fit(w, h, box, 0.82);
  return `<g fill="${colour}" transform="translate(${r2(f.x - YURT_INK.x0 * f.scale)} ${r2(f.y - YURT_INK.y0 * f.scale)}) scale(${Math.round(f.scale * 1000) / 1000})">${YURT.body}</g>`;
}

/** A monogram: the letters side by side, as large as the box allows. */
export function monogramSvg(letters: string, box: Box, colour: string): string {
  if (!letters) return '';
  const w = width(letters) + 0.06 * (Array.from(letters).length - 1);
  const size = Math.min(box.h * 0.78, (box.w * 0.92) / w);
  const baseline = box.cy + (0.72 * size) / 2;
  return `<text x="${r2(box.cx)}" y="${r2(baseline)}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${r2(size)}" letter-spacing="${r2(size * 0.06)}" fill="${colour}">${xml(letters)}</text>`;
}

/** A star of five points: a plain shape. */
export function starPath(cx: number, cy: number, outer: number, inner = outer * 0.4, points = 5): string {
  const pts: Point[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (Math.PI * i) / points;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return `M${pts.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L')}Z`;
}

/** A charge from the library, filling the box. */
export function chargeSvg(id: string, box: Box, raised: string, pressed: string): string {
  if (id === 'star') return `<path d="${starPath(box.cx, box.cy + box.h * 0.04, Math.min(box.w, box.h) * 0.46)}" fill="${raised}"/>`;
  const art = chargeArt[id];
  if (!art) return '';
  // Fitted by where the drawing's ink is, not by the square it was drawn in.
  const [x0, y0, x1, y1] = art.box;
  const f = fit(x1 - x0, y1 - y0, box, id === 'lion' || id === 'eagle' ? 0.98 : 0.92);
  const body = art.body.replace(/%B|%W|%T/g, raised).replace(/%K/g, pressed);
  const scale = Math.round(f.scale * 10000) / 10000;
  return `<g transform="translate(${r2(f.x - x0 * scale)} ${r2(f.y - y0 * scale)}) scale(${scale})" stroke="${pressed}" stroke-width="2.5" stroke-linejoin="round">${body}</g>`;
}

/**
 * Arms or a flag from a profile, pressed into the field: an <image> (which runs no script),
 * clipped to the field and turned into the raised tone by a flat filter. Light parts of the
 * picture stand up from the wax and dark parts are pressed down; nothing in between, so the
 * impression stays flat.
 */
export function pictureSvg(dataUrl: string, ratio: number, box: Box, raised: string, id: string, framed: boolean): { defs: string; body: string } {
  if (!dataUrl.startsWith('data:image/svg+xml')) return { defs: '', body: '' };
  const w = Math.min(box.w, box.h * ratio);
  const h = w / ratio;
  const filter = `${id}-press`;
  // Light parts of the picture stand up; so does a thin edge round its own outline, so a
  // shield on a dark field still shows its shape. Flat: every pixel is either raised or not.
  const defs =
    `<filter id="${filter}" x="-0.05" y="-0.05" width="1.1" height="1.1" color-interpolation-filters="sRGB">` +
    `<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2126 0.7152 0.0722 0 0" result="light"/>` +
    `<feComposite in="light" in2="SourceAlpha" operator="in" result="lit"/>` +
    `<feComponentTransfer in="lit" result="cut"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>` +
    `<feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="grown"/>` +
    `<feComposite in="grown" in2="SourceAlpha" operator="out" result="edge"/>` +
    `<feMerge result="raised"><feMergeNode in="edge"/><feMergeNode in="cut"/></feMerge>` +
    `<feComponentTransfer in="raised" result="flat"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>` +
    `<feFlood flood-color="${raised}"/><feComposite in2="flat" operator="in"/></filter>`;
  const body = `<image href="${xml(dataUrl)}" x="${r2(box.cx - w / 2)}" y="${r2(box.cy - h / 2)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet" filter="url(#${filter})"/>${framed ? `<rect x="${r2(box.cx - w / 2)}" y="${r2(box.cy - h / 2)}" width="${r2(w)}" height="${r2(h)}" fill="none" stroke="${raised}" stroke-width="2.5"/>` : ''}`;
  return { defs, body };
}
