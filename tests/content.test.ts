import { describe, expect, it } from 'vitest';
import { CHARGES } from '../src/seal/catalogue';
import { cleanSeal, KIND_IDS } from '../src/seal/model';
import { decodeSeal, encodeSeal } from '../src/seal/link';
import { renderSeal } from '../src/seal/render';
import { SHAPE_IDS } from '../src/seal/shapes';
import { WAX_IDS } from '../src/seal/wax';
import { EXAMPLES } from '../src/content/examples';
import { TERMS } from '../src/content/glossary';
import { anatomy, matrixAndImpression, readingOrder } from '../src/content/diagrams';

describe('the examples', () => {
  it('are good seals, each with its own id', () => {
    expect(new Set(EXAMPLES.map((e) => e.id)).size).toBe(EXAMPLES.length);
    for (const e of EXAMPLES) {
      expect(cleanSeal(e.seal)).toEqual(e.seal);
      expect(e.note.length).toBeGreaterThan(20);
    }
  });

  it('open in the maker exactly as shown', () => {
    for (const e of EXAMPLES) expect(decodeSeal(encodeSeal(e.seal))).toEqual(e.seal);
  });

  it('show every kind, every shape, every wax and every rim between them', () => {
    expect(new Set(EXAMPLES.map((e) => e.seal.kind))).toEqual(new Set(KIND_IDS));
    expect(new Set(EXAMPLES.filter((e) => e.seal.kind !== 'name').map((e) => e.seal.shape))).toEqual(new Set(SHAPE_IDS));
    expect(new Set(EXAMPLES.filter((e) => e.seal.kind === 'wax' || e.seal.kind === 'pendant').map((e) => e.seal.wax))).toEqual(new Set(WAX_IDS));
    expect(new Set(EXAMPLES.flatMap((e) => e.seal.rims))).toEqual(new Set(['line', 'beaded', 'rope', 'dotted']));
    expect(new Set(EXAMPLES.map((e) => e.seal.hang).filter((_, i) => EXAMPLES[i]!.seal.kind === 'pendant'))).toEqual(new Set(['ribbon', 'cords', 'tag']));
  });

  it('use more than half of the charge library', () => {
    const used = new Set(EXAMPLES.filter((e) => e.seal.device === 'charge').map((e) => e.seal.charge));
    expect(used.size).toBeGreaterThan(CHARGES.length / 2);
  });

  it('include the seal of approval', () => {
    expect(EXAMPLES.some((e) => e.seal.legend.toUpperCase() === 'SEAL OF APPROVAL')).toBe(true);
  });

  it('render without a squeezed legend', () => {
    for (const e of EXAMPLES) expect(renderSeal(e.seal).svg).not.toContain('spacingAndGlyphs');
  });
});

describe('the glossary', () => {
  it('has each term once, in alphabetical order, with an anchor fit for a link', () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length);
    const names = TERMS.map((t) => t.term.toLowerCase());
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    for (const t of TERMS) expect(t.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it('defines every term in a sentence or two', () => {
    for (const t of TERMS) {
      expect(t.definition.length, t.id).toBeGreaterThan(40);
      expect(t.definition.length, t.id).toBeLessThan(400);
      expect(t.definition.endsWith('.'), t.id).toBe(true);
    }
  });

  it('has pictures that are good seals', () => {
    for (const t of TERMS) if (t.art) expect(cleanSeal(t.art)).toEqual(t.art);
  });
});

describe('the diagrams', () => {
  it('describe themselves', () => {
    for (const d of [anatomy(), matrixAndImpression(), readingOrder()]) {
      expect(d.alt.length).toBeGreaterThan(60);
      expect(d.svg).toContain(`aria-label="${d.alt.replace(/"/g, '&quot;')}"`);
    }
  });
});
