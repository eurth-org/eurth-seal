import { readFileSync } from 'node:fs';
import { createProfile, parseProfile, serialiseProfile, type EurthProfile } from '@eurth/profile';
import { describe, expect, it } from 'vitest';
import { sealLink } from '../src/seal/link';
import { cleanSeal, defaults } from '../src/seal/model';
import { legendName, nationOf, profileArt, sealFromProfile, sealSection, withSeal } from '../src/seal/profile';
import { describe as describeSeal } from '../src/seal/describe';
import { renderSeal } from '../src/seal/render';
import { markdown, wikiFileName, wikitext, wikiText } from '../src/seal/exports';
import { sample } from '../src/pages/sample/calderwyn.eurth.json';
import { unlaunchedTools } from '@eurth/style/build';

const example = (name: string): EurthProfile => {
  const result = parseProfile(readFileSync(`node_modules/@eurth/profile/examples/${name}.eurth.json`, 'utf8'));
  if (!result.ok) throw new Error(name);
  return result.profile;
};

const BASE = 'https://seal.eurth.org/';
const NOW = new Date('2026-11-29T12:00:00Z');

describe('reading a profile', () => {
  it('finds the nation’s name, as a legend would say it', () => {
    const vantmoor = example('vantmoor');
    expect(nationOf(vantmoor)).toBe('Vantmoor');
    expect(legendName(vantmoor)).toBe('the Republic of Vantmoor');
    expect(legendName(createProfile('Hesperwick'))).toBe('Hesperwick');
  });

  it('starts the legend as SEAL OF and the nation’s name, and uses its arms if it has any', () => {
    const calderwyn = example('calderwyn');
    const { seal, fromSection } = sealFromProfile(calderwyn, defaults);
    expect(fromSection).toBe(false);
    expect(seal.legend.toUpperCase()).toMatch(/^SEAL OF /);
    expect(seal.device).toBe(profileArt(calderwyn).arms ? 'arms' : defaults.device);
  });

  it('keeps the device when the profile has no arms', () => {
    const { seal } = sealFromProfile(example('vantmoor'), { ...defaults, device: 'charge', charge: 'ship' });
    expect(seal.device).toBe('charge');
    expect(seal.legend).toBe('Seal of the Republic of Vantmoor');
  });

  it('gives the arms and flag as image addresses, never as markup', () => {
    const art = profileArt(example('vantmoor'));
    expect(art.flag).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(art.flagRatio).toBeCloseTo(1.5, 5);
    expect(art.arms).toBeUndefined();
  });
});

describe('saving and loading a seal', () => {
  const seal = cleanSeal({ kind: 'pendant', hang: 'tag', legend: 'Seal of Vantmoor', device: 'charge', charge: 'tower', wax: 'green', seed: 77 });
  const link = sealLink(seal, BASE);
  const summary = describeSeal(seal);
  const svg = renderSeal(seal, { credit: true }).svg;

  it('writes the seal section with the fields agreed', () => {
    const section = sealSection(seal, link, svg, summary);
    expect(Object.keys(section).sort()).toEqual(['device', 'kind', 'legend', 'link', 'rims', 'seed', 'shape', 'summary', 'svg', 'wax']);
    expect(section).toMatchObject({ kind: 'pendant', shape: 'round', rims: ['line'], legend: 'Seal of Vantmoor', device: { type: 'charge', charge: 'tower' }, wax: 'green', seed: 77 });
  });

  it('leaves every other section exactly as it was', () => {
    const before = example('calderwyn');
    const after = withSeal(before, 'Calderwyn', sealSection(seal, link, svg, summary), NOW);
    for (const key of Object.keys(before)) if (key !== 'meta') expect(after[key as keyof EurthProfile]).toEqual(before[key as keyof EurthProfile]);
    expect(Object.keys(after).slice(0, -1)).toEqual(Object.keys(before));
    expect(after.meta.updated).toBe(NOW.toISOString());
  });

  it('starts a new profile with only the nation’s name when there is none', () => {
    const profile = withSeal(null, 'Esterholt', sealSection(seal, link, svg, summary), NOW);
    expect(Object.keys(profile)).toEqual(['meta', 'seal']);
    expect(profile.meta.nation).toBe('Esterholt');
  });

  it('saves a file that loads again and brings the same seal back', () => {
    const profile = withSeal(example('vantmoor'), 'Vantmoor', sealSection(seal, link, svg, summary), NOW);
    const again = parseProfile(serialiseProfile(profile));
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(sealFromProfile(again.profile, defaults)).toEqual({ seal, fromSection: true });
  });

  it('brings a seal back from its fields if its link is missing', () => {
    const profile = withSeal(null, 'Esterholt', { ...sealSection(seal, link, svg, summary), link: undefined }, NOW);
    const { seal: back } = sealFromProfile(profile, defaults);
    expect(back).toMatchObject({ kind: 'pendant', legend: 'Seal of Vantmoor', device: 'charge', charge: 'tower', wax: 'green', seed: 77 });
  });

  it('keeps fields a newer Seal may have added to its section', () => {
    const newer = withSeal(null, 'Esterholt', { ...sealSection(seal, link, svg, summary), ...({ motto: 'kept' } as object) }, NOW);
    const again = withSeal(newer, 'Esterholt', sealSection(seal, link, svg, summary), NOW);
    expect((again as unknown as { seal: { motto: string } }).seal.motto).toBe('kept');
  });

  it('keeps the summary within the profile’s limit', () => {
    expect(sealSection(seal, link, svg, 'x'.repeat(900)).summary!.length).toBeLessThanOrEqual(600);
  });
});

describe('text to take away', () => {
  const seal = cleanSeal({ legend: 'Seal of the Republic | of [Vantmoor]', device: 'charge', charge: 'lion', seed: 3 });

  it('gives IIWiki a plain file link with a caption, since it has no seal field', () => {
    const text = wikitext(seal, { nation: 'Vantmoor' });
    expect(text).toContain('[[File:Vantmoor seal.svg|thumb|upright|Seal of Vantmoor. A round seal in red wax');
    expect(text).toContain('<!-- Credit on the file');
    expect(text.match(/\[\[/g)).toHaveLength(1);
    expect(text.match(/\|/g)).toHaveLength(3);
  });

  it('keeps typed text from becoming wiki markup', () => {
    expect(wikiText('a|b [[c]] {{d}} \'\'e\'\' ~~~~')).not.toMatch(/[|[\]{}'~]/);
    expect(wikiFileName(seal)).toBe('SEAL OF THE REPUBLIC OF VANTMOOR.svg'.replace('SEAL OF THE REPUBLIC OF VANTMOOR', 'Seal of the Republic of Vantmoor'));
  });

  it('gives Markdown with a table, the credit and the link back', () => {
    const md = markdown(seal, 'https://seal.eurth.org/?s=1.x');
    expect(md).toMatch(/^## /);
    expect(md).toContain('| Kind | Shape | Colour | Rims | Legend | Device |');
    expect(md).toContain('Sodacan');
    expect(md.trim().endsWith('[Open this seal in Seal](https://seal.eurth.org/?s=1.x)')).toBe(true);
    expect(md).not.toContain('[Vantmoor]');
  });
});

describe('the sample nation behind “Try Calderwyn” (SEAL-04)', () => {
  it('is a valid profile with arms and a flag to press in, and a name for the legend', () => {
    const result = parseProfile(JSON.stringify(sample()));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const art = profileArt(result.profile);
    expect(art.arms).toMatch(/^data:image\/svg\+xml/);
    expect(art.flag).toMatch(/^data:image\/svg\+xml/);
    expect(nationOf(result.profile)).toBe('Calderwyn');
    const { seal } = sealFromProfile(result.profile, { ...defaults, device: 'flag' });
    expect(seal.legend).toBe('Seal of the Kingdom of Calderwyn');
  });

  it('links no tool that hasn’t launched', () => {
    const text = JSON.stringify(sample());
    for (const tool of unlaunchedTools()) expect(text).not.toContain(new URL(tool.url).host);
  });
});
