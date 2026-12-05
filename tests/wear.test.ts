import { describe, expect, it } from 'vitest';
import { SHAPE_IDS } from '../src/seal/shapes';
import { WORN, wearGaps } from '../src/seal/wear';
import { wearGaps as before } from './fixtures/wear-before-slider';

describe('wear in ink and paste', () => {
  it('at the usual amount is exactly the worn look from before the slider', () => {
    for (const shape of SHAPE_IDS) for (const seed of [1, 6, 12, 2004, 987654]) expect(wearGaps(shape, seed, WORN)).toEqual(before(shape, seed));
  });

  it('is clean at 0', () => {
    expect(wearGaps('round', 2004, 0)).toEqual([]);
  });

  it('only adds gaps as the amount goes up, and never moves one', () => {
    let last = wearGaps('square', 77, 1);
    for (const amount of [10, 30, WORN, 70, 100]) {
      const now = wearGaps('square', 77, amount);
      expect(now.length).toBeGreaterThan(last.length);
      for (const gap of last) expect(now).toContainEqual(gap);
      last = now;
    }
  });

  it('is the same for the same seed and amount', () => {
    expect(wearGaps('oval', 5, 83)).toEqual(wearGaps('oval', 5, 83));
    expect(wearGaps('oval', 6, 83)).not.toEqual(wearGaps('oval', 5, 83));
  });
});
