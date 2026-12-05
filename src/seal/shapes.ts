/**
 * The shapes of a matrix: round, oval, pointed oval (the vesica of bishops, abbeys and
 * ladies), shield and square. Each gives its outline at any inset from its outer edge, as an
 * Outline that starts at the top centre and turns clockwise: rims are drawn on these, and the
 * legend runs along them.
 *
 * Sizes are in the seal's own frame: 400 by 400, centre at 200, 200.
 */
import type { Outline, Point, Segment } from './geometry';

export const SHAPE_IDS = ['round', 'oval', 'vesica', 'shield', 'square'] as const;
export type Shape = (typeof SHAPE_IDS)[number];

export const SHAPES: readonly { id: Shape; name: string; note: string }[] = [
  { id: 'round', name: 'Round', note: 'The usual shape for a state, a town or a lord.' },
  { id: 'oval', name: 'Oval', note: 'Upright and smooth: later chanceries, and many offices.' },
  { id: 'vesica', name: 'Pointed oval', note: 'The vesica: churchmen, abbeys, colleges and noblewomen.' },
  { id: 'shield', name: 'Shield', note: 'The shape of the arms themselves.' },
  { id: 'square', name: 'Square', note: 'Square, as name seals and many modern stamps are.' },
];

/** The frame every seal is drawn in. */
export const FRAME = 400;
export const CENTRE: Point = [200, 200];

/** Half the width and half the height of each shape's outer edge. */
export const HALF: Readonly<Record<Shape, { a: number; b: number }>> = {
  round: { a: 130, b: 130 },
  oval: { a: 106, b: 140 },
  vesica: { a: 98, b: 148 },
  shield: { a: 120, b: 140 },
  square: { a: 124, b: 124 },
};

const at = (c: Point, x: number, y: number): Point => [c[0] + x, c[1] + y];
const TOP = -Math.PI / 2;

function ellipse(c: Point, rx: number, ry: number): Segment[] {
  return [{ k: 'A', centre: c, rx, ry, a0: TOP, a1: TOP + 2 * Math.PI }];
}

function vesica(c: Point, a: number, b: number): Segment[] {
  // Two arcs of one radius meet at the top and bottom points.
  const rho = (a * a + b * b) / (2 * a);
  const off = rho - a;
  const right: Point = at(c, -off, 0);
  const left: Point = at(c, off, 0);
  return [
    { k: 'A', centre: right, rx: rho, ry: rho, a0: Math.atan2(-b, off), a1: Math.atan2(b, off) },
    { k: 'A', centre: left, rx: rho, ry: rho, a0: Math.atan2(b, -off), a1: Math.atan2(-b, -off) + 2 * Math.PI },
  ];
}

function shield(c: Point, w: number, top: number, shoulder: number, point: number): Segment[] {
  const curve = shoulder + (point - shoulder) * 0.72;
  const p = (x: number, y: number) => at(c, x, y);
  return [
    { k: 'L', from: p(0, top), to: p(w, top) },
    { k: 'L', from: p(w, top), to: p(w, shoulder) },
    { k: 'Q', from: p(w, shoulder), c: p(w, curve), to: p(0, point) },
    { k: 'Q', from: p(0, point), c: p(-w, curve), to: p(-w, shoulder) },
    { k: 'L', from: p(-w, shoulder), to: p(-w, top) },
    { k: 'L', from: p(-w, top), to: p(0, top) },
  ];
}

function square(c: Point, s: number, rc: number): Segment[] {
  const p = (x: number, y: number) => at(c, x, y);
  const q = Math.PI / 2;
  return [
    { k: 'L', from: p(0, -s), to: p(s - rc, -s) },
    { k: 'A', centre: p(s - rc, -s + rc), rx: rc, ry: rc, a0: -q, a1: 0 },
    { k: 'L', from: p(s, -s + rc), to: p(s, s - rc) },
    { k: 'A', centre: p(s - rc, s - rc), rx: rc, ry: rc, a0: 0, a1: q },
    { k: 'L', from: p(s - rc, s), to: p(-s + rc, s) },
    { k: 'A', centre: p(-s + rc, s - rc), rx: rc, ry: rc, a0: q, a1: 2 * q },
    { k: 'L', from: p(-s, s - rc), to: p(-s, -s + rc) },
    { k: 'A', centre: p(-s + rc, -s + rc), rx: rc, ry: rc, a0: 2 * q, a1: 3 * q },
    { k: 'L', from: p(-s + rc, -s), to: p(0, -s) },
  ];
}

/**
 * The outline of a shape, `inset` units inside its outer edge, scaled by `scale` (1 is the
 * seal's own size), round `centre`. `corner` asks a square for rounder corners: at least that
 * radius (the legend's baseline, so its letters turn through the corners).
 */
export function outline(shape: Shape, inset = 0, scale = 1, centre: Point = CENTRE, corner = 0): Outline {
  const { a: A, b: B } = HALF[shape];
  const a = A * scale - inset;
  const b = B * scale - inset;
  switch (shape) {
    case 'round':
    case 'oval':
      return { segments: ellipse(centre, a, b) };
    case 'vesica':
      // The points sit further in than the sides: an inset at a sharp corner is longer.
      return { segments: vesica(centre, a, B * scale - inset * 1.7) };
    case 'shield':
      return { segments: shield(centre, a, -B * scale + inset, 0.12 * B * scale, B * scale - inset * 1.9) };
    case 'square':
      return { segments: square(centre, a, Math.min(a * 0.6, Math.max(3, 14 * scale - inset * 0.6, corner))) };
  }
}

/** The box a shape fills at a given inset: for placing the device in the middle. */
export function innerBox(shape: Shape, inset: number, scale = 1): { w: number; h: number; dy: number } {
  const { a, b } = HALF[shape];
  const w = 2 * (a * scale - inset);
  const h = 2 * (b * scale - inset);
  switch (shape) {
    case 'round':
      // The largest square inside a circle, a little generous: devices aren't square.
      return { w: w * 0.82, h: h * 0.82, dy: 0 };
    case 'oval':
      return { w: w * 0.8, h: h * 0.8, dy: 0 };
    case 'vesica':
      return { w: w * 0.72, h: h * 0.62, dy: 0 };
    case 'shield':
      return { w: w * 0.82, h: h * 0.72, dy: -h * 0.06 };
    case 'square':
      return { w: w * 0.86, h: h * 0.86, dy: 0 };
  }
}
