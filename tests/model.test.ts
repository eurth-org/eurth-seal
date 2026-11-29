import { describe, expect, it } from 'vitest';
import { cleanChars, cleanLetters, cleanSeal, defaults, hasWax, isSealOfApproval, legendText, plainText, shapeOf } from '../src/seal/model';
import { randomSeal } from '../src/seal/random';
import { rng } from '../src/seal/rng';

describe('cleaning a seal', () => {
  it('gives the starting seal for nothing at all', () => {
    for (const value of [undefined, null, 3, 'seal', [], {}]) expect(cleanSeal(value)).toEqual(defaults);
  });

  it('is the starting picture: red wax, a round disc, the yurt', () => {
    expect(defaults).toMatchObject({ kind: 'wax', shape: 'round', wax: 'red', device: 'yurt', rims: ['line'], legend: '' });
  });

  it('keeps a good seal as it is', () => {
    const seal = { ...defaults, kind: 'stamp' as const, shape: 'oval' as const, rims: ['rope' as const, 'dotted' as const], legend: 'Customs', device: 'charge' as const, charge: 'anchor', ink: 'violet' as const, seed: 99 };
    expect(cleanSeal(seal)).toEqual(seal);
  });

  it('replaces values it doesn’t know', () => {
    const seal = cleanSeal({ kind: 'wafer', shape: 'hexagon', wax: 'pink', ink: 'gold', charge: 'dragon', device: 'emoji', mark: 'heart', carve: 'deep', hang: 'chain' });
    expect(seal).toEqual(defaults);
  });

  it('takes one or two rims, never more', () => {
    expect(cleanSeal({ rims: ['beaded', 'rope', 'dotted'] }).rims).toEqual(['beaded', 'rope']);
    expect(cleanSeal({ rims: [] }).rims).toEqual(['line']);
    expect(cleanSeal({ rims: ['sparkly'] }).rims).toEqual(['line']);
    expect(cleanSeal({ rims: 'beaded' }).rims).toEqual(['line']);
  });

  it('keeps seeds whole and in range', () => {
    expect(cleanSeal({ seed: 12.7 }).seed).toBe(12);
    expect(cleanSeal({ seed: -5 }).seed).toBe(5);
    expect(cleanSeal({ seed: 0 }).seed).toBe(defaults.seed);
    expect(cleanSeal({ seed: 2 ** 40 }).seed).toBe(defaults.seed);
    expect(cleanSeal({ seed: Number.NaN }).seed).toBe(defaults.seed);
    expect(cleanSeal({ seed: '7' }).seed).toBe(defaults.seed);
  });

  it('keeps only true and false for switches', () => {
    expect(cleanSeal({ caps: 'yes', worn: 1, onDocument: 'true' })).toMatchObject({ caps: true, worn: true, onDocument: false });
    expect(cleanSeal({ caps: false, worn: false, onDocument: true })).toMatchObject({ caps: false, worn: false, onDocument: true });
  });
});

describe('text from a link or a file', () => {
  it('loses markup and control characters', () => {
    expect(plainText('<script>alert(1)</script>Seal', 120)).toBe('scriptalert(1)/scriptSeal');
    expect(plainText('Seal\u0000of\u200bVant\u2028moor', 120)).toBe('SealofVant moor');
  });
  it('makes runs of spaces single and is cut to length', () => {
    expect(plainText('  Seal   of\n\tVantmoor', 120)).toBe('Seal of Vantmoor');
    expect(cleanSeal({ legend: 'A'.repeat(500) }).legend).toHaveLength(120);
  });
  it('counts characters, not code units', () => {
    expect(plainText('𠀀'.repeat(10), 4)).toBe('𠀀'.repeat(4));
  });
  it('keeps a monogram to three letters or digits', () => {
    expect(cleanLetters('a.b c-d')).toBe('abc');
    expect(cleanLetters('Ünë')).toBe('Ünë');
    expect(cleanLetters('<>!')).toBe('');
  });
  it('keeps a name seal to four characters, without spaces or signs', () => {
    expect(cleanChars('天 下, 太平！安')).toBe('天下太平');
    expect(cleanChars('永')).toBe('永');
  });
});

describe('what a seal is', () => {
  it('puts a legend in capitals unless asked not to', () => {
    expect(legendText({ ...defaults, legend: 'Seal of Vantmoor' })).toBe('SEAL OF VANTMOOR');
    expect(legendText({ ...defaults, legend: 'Seal of Vantmoor', caps: false })).toBe('Seal of Vantmoor');
  });
  it('draws a name seal square, whatever shape was chosen before', () => {
    expect(shapeOf({ ...defaults, kind: 'name', shape: 'vesica' })).toBe('square');
    expect(shapeOf({ ...defaults, shape: 'vesica' })).toBe('vesica');
  });
  it('has wax only as a wax or pendant seal', () => {
    expect(['wax', 'pendant', 'stamp', 'name'].map((kind) => hasWax({ ...defaults, kind: kind as 'wax' }))).toEqual([true, true, false, false]);
  });
});

describe('the easter egg', () => {
  it('knows a seal of approval when it sees one', () => {
    for (const legend of ['SEAL OF APPROVAL', 'Seal of approval', '  seal   of approval. ', 'Seal · of · Approval']) expect(isSealOfApproval({ ...defaults, legend })).toBe(true);
  });
  it('isn’t fooled by near misses', () => {
    for (const legend of ['SEAL OF APPROVALS', 'GREAT SEAL OF APPROVAL', 'SEAL OF DISAPPROVAL', '']) expect(isSealOfApproval({ ...defaults, legend })).toBe(false);
  });
});

describe('random seals', () => {
  it('are always good seals', () => {
    const r = rng(5);
    for (let i = 0; i < 200; i++) {
      const seal = randomSeal(r, i + 1);
      expect(cleanSeal(seal)).toEqual(seal);
      expect(seal.legend.length).toBeGreaterThan(0);
    }
  });
  it('come out the same for the same generator', () => {
    expect(randomSeal(rng(9), 3)).toEqual(randomSeal(rng(9), 3));
  });
  it('make every kind', () => {
    const r = rng(11);
    const kinds = new Set(Array.from({ length: 200 }, (_, i) => randomSeal(r, i + 1).kind));
    expect([...kinds].sort()).toEqual(['name', 'pendant', 'stamp', 'wax']);
  });
});
