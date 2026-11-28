// The colours and the art: every wax reads as an impression, every ink on paper, and every
// drawing from Wikimedia Commons is under a licence Seal may use, kept as downloaded, and
// credited in art/commons/README.md.
import { readFileSync, readdirSync } from 'node:fs';
import { contrast } from '@eurth/style';
import { describe, expect, it } from 'vitest';
import { CHARGES, CHARGE_IDS, DRAWN_IN_CODE } from '../src/seal/catalogue';
import { artCredits } from '../src/seal/charges/credits';
import { chargeArt } from '../src/seal/charges/index';
import { INKS, PAPER, PASTE, WAXES } from '../src/seal/wax';

describe('colours', () => {
  it('give every wax two tones at least 3:1 apart', () => {
    for (const wax of WAXES) expect(contrast(wax.wax, wax.pressed), wax.id).toBeGreaterThanOrEqual(3);
  });
  it('make every ink, and the paste, readable on the document', () => {
    for (const ink of [...INKS.map((i) => i.ink), PASTE.ink]) expect(contrast(ink, PAPER.paper), ink).toBeGreaterThanOrEqual(4.5);
  });
});

const sources = JSON.parse(readFileSync('art/commons/sources.json', 'utf8')) as Record<string, { file: string; title: string; author: string; licence: string; page: string }>;
const readme = readFileSync('art/commons/README.md', 'utf8');

describe('art from Wikimedia Commons', () => {
  it('has a drawing and a credit for every charge not drawn in code', () => {
    for (const id of CHARGE_IDS) {
      if (DRAWN_IN_CODE.includes(id)) continue;
      expect(chargeArt[id], id).toBeDefined();
      expect(artCredits[id], id).toBeDefined();
    }
  });

  it('uses only public-domain, CC0, CC BY and CC BY-SA work, never NC or ND', () => {
    for (const [id, credit] of Object.entries(artCredits)) {
      expect(credit.licence, id).toMatch(/^(Public domain|CC0( 1\.0)?|CC BY(-SA)? [\d.]+)$/);
      expect(credit.licence, id).not.toMatch(/\b(NC|ND)\b/);
      if (credit.licence !== 'Public domain') expect(credit.licenceUrl, id).toMatch(/^https:\/\/creativecommons\.org\//);
    }
  });

  it('keeps every original in the repository and lists it in the README', () => {
    const files = readdirSync('art/commons').filter((f) => f.endsWith('.svg'));
    for (const { file, title, author, licence } of Object.values(sources)) {
      expect(files, file).toContain(file);
      expect(readme, title).toContain(title);
      expect(readme, author).toContain(author);
      expect(readme, licence).toContain(licence);
    }
    expect(files.length).toBe(Object.keys(sources).length);
  });

  it('uses the same lion and eagle files as Arms, with the same credit', () => {
    expect(artCredits.lion).toMatchObject({ title: 'Lion Rampant.svg', author: 'Sodacan', licence: 'CC BY-SA 3.0' });
    expect(artCredits.eagle).toMatchObject({ title: 'Coa Illustration Elements Animal Eagle v2.svg', author: 'Madboy74', licence: 'Public domain' });
  });

  it('keeps nothing of a drawing but paths, groups and their transforms', () => {
    for (const [id, art] of Object.entries(chargeArt)) {
      const tags = new Set([...art.body.matchAll(/<\/?([a-zA-Z]+)/g)].map((m) => m[1]));
      for (const tag of tags) expect(['path', 'g'], `${id}: ${tag}`).toContain(tag);
      expect(art.body, id).not.toMatch(/script|style|href|url\(|on[a-z]+=/i);
      expect(art.box[2]).toBeGreaterThan(art.box[0]);
      expect(art.box[3]).toBeGreaterThan(art.box[1]);
    }
  });

  it('names every charge for the picker and for a description', () => {
    for (const c of CHARGES) {
      expect(c.name.length).toBeGreaterThan(1);
      expect(c.words).toMatch(/^(a|an|two|ears|the) /);
    }
  });
});
