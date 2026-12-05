// SEAL-03 and SEAL-09: a slider's number box keeps a typed number within the slider's limits.
import { describe, expect, it } from 'vitest';
import { keepInRange, keptNote } from '../src/ui/range';

describe('the number box beside the bubbles slider', () => {
  it('keeps a number past the limit at the limit, and says which limit', () => {
    expect(keepInRange(250, 0, 100)).toEqual({ value: 100, past: 'over' });
    expect(keepInRange(-4, 0, 100)).toEqual({ value: 0, past: 'under' });
  });

  it('rounds a number within the limits to the slider’s steps, without a note', () => {
    expect(keepInRange(42.6, 0, 100)).toEqual({ value: 43, past: null });
    expect(keepInRange(69, 0, 100)).toEqual({ value: 69, past: null });
  });

  it('says what happened in plain words', () => {
    expect(keptNote('Bubbles and wear', keepInRange(250, 0, 100), 0, 100)).toBe('Bubbles and wear: 100 at most, so it’s 100 now.');
  });
});
