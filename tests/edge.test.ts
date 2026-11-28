// The wax edge, against the worked examples in the guide (src/content/worked.ts), and the
// promises the guide makes about it: the same seed always gives the same edge, the edge never
// cuts into the matrix, and it never leaves the frame.
import { describe, expect, it } from 'vitest';
import { angleOf, edgePoints, matrixReach, PENDANT_SPILL, POINTS, REACH, sampleSmooth, spillFor, WAX_SPILL, waxEdge } from '../src/seal/edge';
import { CENTRE, SHAPE_IDS } from '../src/seal/shapes';
import { WORKED_EDGES } from '../src/content/worked';

const SEEDS = [1, 2, 3, 7, 42, 2004, 65535, 123456789, 0xffffffff];

describe('the worked examples', () => {
  for (const example of WORKED_EDGES) {
    it(`seed ${example.seed}`, () => {
      const spill = spillFor(example.seed, WAX_SPILL);
      expect(Math.min(...spill)).toBeCloseTo(example.least, 2);
      expect(Math.max(...spill)).toBeCloseTo(example.most, 2);
      spill.slice(0, 4).forEach((s, i) => expect(s).toBeCloseTo(example.first[i]!, 2));
      expect(spill.indexOf(Math.max(...spill))).toBe(example.widest);
    });
  }
});

describe('the wax edge', () => {
  it('is the same for the same seed, every time', () => {
    for (const seed of SEEDS) expect(waxEdge('round', seed).d).toBe(waxEdge('round', seed).d);
  });

  it('is different for a different seed', () => {
    const paths = new Set(SEEDS.map((seed) => waxEdge('round', seed).d));
    expect(paths.size).toBe(SEEDS.length);
  });

  it('has one point per direction, starting straight up', () => {
    const edge = waxEdge('round', 2004);
    expect(edge.points).toHaveLength(POINTS);
    expect(angleOf(0)).toBeCloseTo(-Math.PI / 2, 10);
    expect(edge.points[0]![0]).toBeCloseTo(CENTRE[0], 6);
    expect(edge.points[0]![1]).toBeLessThan(CENTRE[1]);
  });

  it('spills between the least and the most, plus its runs', () => {
    for (const seed of SEEDS) {
      for (const rule of [WAX_SPILL, PENDANT_SPILL]) {
        for (const s of spillFor(seed, rule)) {
          expect(s).toBeGreaterThanOrEqual(rule.min - 1e-9);
          expect(s).toBeLessThanOrEqual(rule.max + rule.runs[1] * rule.run + 1e-9);
        }
      }
    }
  });

  it('gives a pendant seal no runs', () => {
    for (const seed of SEEDS) expect(Math.max(...spillFor(seed, PENDANT_SPILL))).toBeLessThanOrEqual(PENDANT_SPILL.max + 1e-9);
  });

  it('never cuts into the matrix, between its points too', () => {
    for (const shape of SHAPE_IDS) {
      const reach = matrixReach(shape);
      for (const seed of SEEDS) {
        for (const p of sampleSmooth(waxEdge(shape, seed).points)) {
          const a = Math.atan2(p[1] - CENTRE[1], p[0] - CENTRE[0]);
          const r = Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1]);
          expect(r - reach(a)).toBeGreaterThan(WAX_SPILL.min * 0.5);
        }
      }
    }
  });

  it('never leaves the frame', () => {
    for (const shape of SHAPE_IDS) {
      for (const seed of SEEDS) {
        for (const p of sampleSmooth(waxEdge(shape, seed).points)) {
          expect(p[0]).toBeGreaterThan(0);
          expect(p[0]).toBeLessThan(400);
          expect(p[1]).toBeGreaterThan(0);
          expect(p[1]).toBeLessThan(400);
        }
        for (const p of waxEdge(shape, seed).points) expect(Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1])).toBeLessThanOrEqual(REACH + 1e-9);
      }
    }
  });

  it('spreads from the matrix outwards as it is pressed', () => {
    const spill = spillFor(2004, WAX_SPILL);
    const reach = matrixReach('round');
    const start = edgePoints('round', spill, 0);
    start.forEach((p, i) => expect(Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1])).toBeCloseTo(reach(angleOf(i)), 3));
    const half = edgePoints('round', spill, 0.5);
    const full = edgePoints('round', spill, 1);
    half.forEach((p, i) => {
      const r = Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1]);
      expect(r).toBeGreaterThan(Math.hypot(start[i]![0] - CENTRE[0], start[i]![1] - CENTRE[1]));
      expect(r).toBeLessThan(Math.hypot(full[i]![0] - CENTRE[0], full[i]![1] - CENTRE[1]));
    });
  });

  it('is a closed path of curves', () => {
    const d = waxEdge('shield', 9).d;
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect((d.match(/C/g) ?? []).length).toBe(POINTS);
  });
});
