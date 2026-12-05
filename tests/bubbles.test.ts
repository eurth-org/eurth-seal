// SEAL-06 and SEAL-07: bubbles and wear in the wax, from the seed, as much as the slider says.
import { describe, expect, it } from 'vitest';
import { counts, MAX_BUBBLES, waxMarks } from '../src/seal/bubbles';
import { describe as describeSeal } from '../src/seal/describe';
import { matrixReach, PENDANT_SPILL, sampleSmooth, waxEdge, WAX_SPILL } from '../src/seal/edge';
import { decodeSeal, encodeSeal } from '../src/seal/link';
import { cleanSeal, defaults } from '../src/seal/model';
import { renderSeal } from '../src/seal/render';
import { CENTRE, SHAPE_IDS } from '../src/seal/shapes';

const SEEDS = [1, 77, 2004, 31337, 4294967295];

describe('bubbles and wear', () => {
  it('leaves clean wax clean: at 0 nothing is drawn, so every seal made before looks the same', () => {
    expect(waxMarks('round', 2004, WAX_SPILL, 0)).toEqual({ spilled: [], field: [], worn: [] });
    const svg = renderSeal(defaults).svg;
    expect(svg).not.toContain('seal-bubbles');
    expect(svg).not.toContain('-worn');
  });

  it('makes the same bubbles from the same seed, and other bubbles from another', () => {
    expect(waxMarks('shield', 77, WAX_SPILL, 60)).toEqual(waxMarks('shield', 77, WAX_SPILL, 60));
    expect(waxMarks('shield', 77, WAX_SPILL, 60)).not.toEqual(waxMarks('shield', 78, WAX_SPILL, 60));
    expect(renderSeal({ ...defaults, bubbles: 60, seed: 77 }).svg).toBe(renderSeal({ ...defaults, bubbles: 60, seed: 77 }).svg);
  });

  it('never moves the wax edge', () => {
    const plain = renderSeal({ ...defaults, seed: 77 }).svg.match(/class="seal-wax" d="([^"]+)"/)?.[1];
    const bubbly = renderSeal({ ...defaults, seed: 77, bubbles: 100 }).svg.match(/class="seal-wax" d="([^"]+)"/)?.[1];
    expect(bubbly).toBe(plain);
  });

  it('gives more the higher the slider goes', () => {
    let last = -1;
    for (let amount = 0; amount <= MAX_BUBBLES; amount += 10) {
      const total = Object.values(counts(amount)).reduce((a, b) => a + b, 0);
      expect(total).toBeGreaterThanOrEqual(last);
      last = total;
    }
    expect(counts(MAX_BUBBLES).spilled).toBeGreaterThan(counts(30).spilled);
  });

  it('keeps bubbles in the spilled wax inside its edge and off the matrix, and pits inside the matrix', () => {
    for (const shape of SHAPE_IDS) {
      for (const rule of [WAX_SPILL, PENDANT_SPILL]) {
        for (const seed of SEEDS) {
          const reach = matrixReach(shape);
          const edge = sampleSmooth(waxEdge(shape, seed, rule).points);
          const marks = waxMarks(shape, seed, rule, MAX_BUBBLES);
          for (const b of marks.spilled) {
            const a = Math.atan2(b.y - CENTRE[1], b.x - CENTRE[0]);
            const d = Math.hypot(b.x - CENTRE[0], b.y - CENTRE[1]);
            expect(d - b.r).toBeGreaterThan(reach(a));
            // The nearest point of the edge in that direction is further out than the bubble.
            const out = edge.reduce((best, p) => {
              const pa = Math.atan2(p[1] - CENTRE[1], p[0] - CENTRE[0]);
              const diff = Math.abs(Math.atan2(Math.sin(pa - a), Math.cos(pa - a)));
              return diff < best.diff ? { diff, r: Math.hypot(p[0] - CENTRE[0], p[1] - CENTRE[1]) } : best;
            }, { diff: Infinity, r: 0 });
            expect(d + b.r).toBeLessThan(out.r + 1);
          }
          for (const b of marks.field) {
            const a = Math.atan2(b.y - CENTRE[1], b.x - CENTRE[0]);
            expect(Math.hypot(b.x - CENTRE[0], b.y - CENTRE[1]) + b.r).toBeLessThan(reach(a));
          }
        }
      }
    }
  });

  it('uses only the wax’s two tones: no gradients, glows or shadows', () => {
    const svg = renderSeal({ ...defaults, bubbles: 100 }).svg;
    expect(svg).not.toMatch(/Gradient|filter|opacity/);
    // Every colour is red wax's own two tones, or the black and white of the wear's mask.
    const colours = new Set((svg.match(/#[0-9a-f]{3,6}\b/gi) ?? []).map((c) => c.toLowerCase()));
    for (const c of colours) expect(['#cc463f', '#4a0c10', '#fff', '#000']).toContain(c);
    expect(colours.has('#4a0c10') && colours.has('#cc463f')).toBe(true);
  });

  it('travels in the link, and keeps old links opening clean', () => {
    const seal = { ...defaults, bubbles: 69 };
    expect(decodeSeal(encodeSeal(seal))).toEqual(seal);
    expect(encodeSeal(defaults)).toBe('');
    expect(cleanSeal({ bubbles: 250 }).bubbles).toBe(100);
    expect(cleanSeal({ bubbles: -3 }).bubbles).toBe(0);
    expect(cleanSeal({ bubbles: 'lots' }).bubbles).toBe(0);
    expect(cleanSeal({ bubbles: 41.6 }).bubbles).toBe(42);
  });

  it('is said in words', () => {
    expect(describeSeal(defaults)).not.toContain('bubbles');
    expect(describeSeal({ ...defaults, bubbles: 20 })).toContain('The wax has a few air bubbles, and its raised parts are worn in places.');
    expect(describeSeal({ ...defaults, bubbles: 90 })).toContain('many air bubbles');
    expect(describeSeal({ ...defaults, kind: 'stamp', bubbles: 90 })).not.toContain('bubbles');
  });
});
