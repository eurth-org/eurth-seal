// The legend's fitting, against the worked examples in the guide (src/content/guide.ts,
// "How the legend fits itself"). If a number here changes, the guide changes with it.
import { describe, expect, it } from 'vitest';
import { advance, baseline, FLOOR, fitLegend, MAX_SIZE, MAX_TRACKING, MAX_TWO_LINES, MIN_ONE_LINE, split, width } from '../src/seal/legend';
import { pathLength, pointAt } from '../src/seal/geometry';
import { defaults } from '../src/seal/model';
import { renderSeal } from '../src/seal/render';
import { outline, SHAPE_IDS, type Shape } from '../src/seal/shapes';
import { WORKED_LEGENDS } from '../src/content/worked';

describe('measuring', () => {
  it('knows the bold capitals', () => {
    expect(advance('W')).toBe(0.944);
    expect(advance('I')).toBe(0.278);
    expect(advance(' ')).toBe(0.278);
  });
  it('measures accented letters as their base letter', () => {
    expect(advance('É')).toBe(advance('E'));
    expect(advance('Ø')).toBe(0.65);
  });
  it('gives Chinese, Japanese and Korean characters a full em', () => {
    expect(advance('永')).toBe(1);
    expect(advance('한')).toBe(1);
  });
  it('adds up a legend', () => {
    expect(width('SEAL OF VANTMOOR')).toBeCloseTo(10.445, 3);
  });
});

describe('the worked examples', () => {
  for (const example of WORKED_LEGENDS) {
    it(`${example.text} on a ${example.shape} seal`, () => {
      const fit = fitLegend(example.text, 'cross', example.shape);
      expect(fit.size).toBeCloseTo(example.size, 1);
      expect(fit.lines.map((l) => l.text)).toEqual(example.lines);
      expect(fit.lines[0]!.spacing).toBeCloseTo(example.spacing, 1);
      expect(fit.squeezed).toBe(false);
    });
  }
});

describe('fitting', () => {
  it('draws no legend for an empty one', () => {
    expect(fitLegend('   ', 'cross', 'round')).toEqual({ lines: [], size: 0, bottom: 0, squeezed: false });
  });

  it('never goes over the largest size, and spreads a short legend no wider than half an em', () => {
    const fit = fitLegend('VANTMOOR', 'cross', 'round');
    expect(fit.size).toBe(MAX_SIZE);
    expect(fit.lines[0]!.spacing).toBeCloseTo(MAX_TRACKING * MAX_SIZE, 5);
    expect(fit.lines[0]!.length).toBeLessThan(fit.lines[0]!.pathLength);
  });

  it('starts after the mark and stops short of it', () => {
    for (const shape of SHAPE_IDS) {
      const fit = fitLegend('THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR', 'cross', shape);
      const line = fit.lines[0]!;
      expect(line.start).toBeGreaterThan(0.6 * fit.size);
      expect(line.start + line.length).toBeLessThanOrEqual(line.pathLength - 0.6 * fit.size + 0.01);
    }
  });

  it('runs each line along a baseline as long as the shape says', () => {
    const fit = fitLegend('SIGILLUM COMMUNE CIVITATIS HESPERWICENSIS ET OMNIUM INSULARUM EIUSDEM', 'cross', 'round');
    for (const line of fit.lines) expect(line.pathLength).toBeCloseTo(pathLength(outline('round', line.inset)), 5);
    expect(fit.lines[1]!.inset).toBeGreaterThan(fit.lines[0]!.inset);
  });

  it('gets no larger as the legend gets longer', () => {
    let last = Infinity;
    let text = 'SEAL';
    for (let i = 0; i < 25; i++) {
      const fit = fitLegend(text, 'star', 'round');
      if (fit.lines.length === 1) {
        expect(fit.size).toBeLessThanOrEqual(last + 1e-9);
        last = fit.size;
      }
      text += ' OF ESTERHOLT'.slice(0, 1 + (i % 12));
    }
  });

  it('takes a second line only below the smallest one-line size', () => {
    for (const shape of SHAPE_IDS) {
      let text = 'SEAL OF';
      for (let i = 0; i < 30; i++) {
        text += ` WORD${i}`;
        const fit = fitLegend(text, 'cross', shape);
        if (fit.lines.length === 1) expect(fit.size).toBeGreaterThanOrEqual(MIN_ONE_LINE);
        else expect(fit.size).toBeLessThanOrEqual(MAX_TWO_LINES);
      }
    }
  });

  it('fits the longest legend the model allows on every shape, without pressing letters together', () => {
    const widest = 'W'.repeat(120);
    const words = 'THE GREAT AND PRIVY SEAL OF HIS MOST SERENE MAJESTY THE KING OF THE UNITED PROVINCES OF HESPERWICK AND THE OUTER ISLES';
    for (const shape of SHAPE_IDS) {
      for (const text of [widest, words]) {
        const fit = fitLegend(text, 'cross', shape);
        expect(fit.lines).toHaveLength(2);
        expect(fit.size).toBeGreaterThanOrEqual(FLOOR);
        expect(fit.squeezed).toBe(false);
        expect(fit.lines.map((l) => l.text).join(' ').replace(/ /g, '')).toBe(text.replace(/ /g, ''));
      }
    }
  });

  it('gives a legend without a mark a little more room', () => {
    const text = 'THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR';
    expect(fitLegend(text, 'none', 'round').size).toBeGreaterThan(fitLegend(text, 'cross', 'round').size);
  });

  it('makes runs of spaces single', () => {
    expect(fitLegend('  SEAL   OF  VANTMOOR ', 'cross', 'round').lines[0]!.text).toBe('SEAL OF VANTMOOR');
  });
});

describe('splitting into two lines', () => {
  it('splits between words', () => {
    const [a, b] = split('ONE TWO THREE FOUR', 600, 500, 1.7);
    expect(`${a} ${b}`).toBe('ONE TWO THREE FOUR');
    expect(a.endsWith(' ')).toBe(false);
  });
  it('splits a single long word between letters', () => {
    const [a, b] = split('W'.repeat(60), 600, 500, 1.7);
    expect(a.length + b.length).toBe(60);
    expect(a.length).toBeGreaterThan(b.length);
  });
});

describe('corners (SEAL-01, Nosrama’s test of 5 December 2026)', () => {
  const NOSRAMA = 'I MADE THIS SEAL USING THE SEAL TOOL MAKER';
  const LONGER = `${NOSRAMA} AND THEN I MADE ANOTHER ONE BECAUSE IT WAS FUN`;

  /** The sharpest turn between two points a letter's width apart (a fifth of an em) along a baseline. */
  function sharpestTurn(shape: Shape, inset: number, size: number): number {
    const line = baseline(shape, inset, size);
    const total = pathLength(line);
    const step = size * 0.2;
    let worst = 0;
    for (let d = 0; d < total; d += step) {
      const a = pointAt(line, d).angle;
      const b = pointAt(line, d + step).angle;
      worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))));
    }
    return worst;
  }

  it('turns the baseline through every corner a little at a time, never a quarter turn at once', () => {
    for (const shape of SHAPE_IDS) {
      for (const legend of [NOSRAMA, LONGER]) {
        const fit = fitLegend(legend, 'cross', shape);
        for (const line of fit.lines) {
          // Within a fifth of an em the baseline turns by less than 15°: a letter leans only a
          // little more than the one before it. A sharp corner turned 90° in one step. (The
          // sharpest left is a shield's own curve below its shoulder, on the inner line.)
          expect(sharpestTurn(shape, line.inset, fit.size), `${shape}, ${legend.length} letters`).toBeLessThan((15 * Math.PI) / 180);
        }
      }
    }
  });

  it('sets Nosrama’s legend on one line on a square and a shield, and a longer one on two', () => {
    for (const shape of ['square', 'shield'] as const) {
      const one = fitLegend(NOSRAMA, 'cross', shape);
      expect(one.lines.map((l) => l.text)).toEqual([NOSRAMA]);
      expect(one.squeezed).toBe(false);
      const two = fitLegend(LONGER, 'cross', shape);
      expect(two.lines).toHaveLength(2);
      expect(two.lines.map((l) => l.text).join(' ')).toBe(LONGER);
      expect(two.squeezed).toBe(false);
    }
  });

  it('keeps the legend real text, on a baseline with its corners rounded', () => {
    const svg = renderSeal({ ...defaults, shape: 'square', legend: NOSRAMA }).svg;
    expect(svg).toContain(`>${NOSRAMA}</textPath>`);
    const d = /<path id="[^"]*-legend-0" d="([^"]+)"/.exec(svg)?.[1] ?? '';
    expect(d).toMatch(/A(\d+(\.\d+)?) /);
    // The square's legend turns its corners on arcs of a radius in step with its letters.
    expect(Number(/A(\d+(?:\.\d+)?) /.exec(d)?.[1])).toBeGreaterThan(20);
  });

  it('starts a pointed oval’s legend at its top point, rounded off', () => {
    const fit = fitLegend(NOSRAMA, 'cross', 'vesica');
    const line = baseline('vesica', fit.lines[0]!.inset, fit.size);
    const start = pointAt(line, 0);
    expect(start.p[0]).toBeCloseTo(200, 5);
    expect(Math.abs(start.angle)).toBeLessThan(0.05);
  });
});
