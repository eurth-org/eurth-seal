// A seal lives in its link, and links are forever: the links below were made by version 1 and
// must keep opening the same seal. Never change them; add new ones beside them.
import { describe, expect, it } from 'vitest';
import { compact, decodeSeal, encodeSeal, expand, sealFromLink, sealLink } from '../src/seal/link';
import { cleanSeal, defaults } from '../src/seal/model';
import { randomSeal } from '../src/seal/random';
import { WORN } from '../src/seal/wear';
import { rng } from '../src/seal/rng';

const REAL = [
  {
    link: '1.eyJyIjoiYmwiLCJsIjoiU2VhbCBvZiB0aGUgUmVwdWJsaWMgb2YgVmFudG1vb3IiLCJkIjoiY2hhcmdlIiwiZyI6Imxpb24iLCJzIjo3fQ',
    seal: { legend: 'Seal of the Republic of Vantmoor', rims: ['beaded', 'line'], device: 'charge', charge: 'lion', seed: 7 },
  },
  {
    link: '1.eyJrIjoicGVuZGFudCIsImgiOiJjb3JkcyIsInAiOiJ2ZXNpY2EiLCJsIjoiU2lnaWxsdW0gYWJiYXRpcyBzYW5jdGkgTW9yd2VubmkiLCJtIjoic3RhciIsImQiOiJjaGFyZ2UiLCJnIjoia2V5IiwidyI6ImJlZXN3YXgiLCJzIjoxMX0',
    seal: { kind: 'pendant', hang: 'cords', shape: 'vesica', legend: 'Sigillum abbatis sancti Morwenni', mark: 'star', device: 'charge', charge: 'key', wax: 'beeswax', seed: 11 },
  },
  {
    link: '1.eyJrIjoic3RhbXAiLCJyIjoibGQiLCJsIjoiTWluaXN0cnkgb2YgUGFwZXJ3b3JrIMK3IEFwcHJvdmVkIiwiZCI6Im1vbm9ncmFtIiwidCI6Ik1QIiwiaSI6InZpb2xldCIsIm8iOjAsInMiOjEyLCJ1IjoxfQ',
    seal: { kind: 'stamp', legend: 'Ministry of Paperwork · Approved', rims: ['line', 'dotted'], device: 'monogram', letters: 'MP', ink: 'violet', bubbles: 0, seed: 12, onDocument: true },
  },
  {
    link: '1.eyJrIjoibmFtZSIsIm4iOiLlpKnkuIvlpKrlubMiLCJ2IjoiaW50YWdsaW8iLCJzIjo2fQ',
    seal: { kind: 'name', chars: '天下太平', carve: 'intaglio', seed: 6, bubbles: 50 },
  },
];

describe('links made by version 1', () => {
  for (const { link, seal } of REAL) {
    it(`opens ${seal.legend ?? seal.chars}`, () => {
      expect(decodeSeal(link)).toEqual(cleanSeal(seal));
    });
  }
});

describe('bubbles and wear in version 1 and 2 links', () => {
  const v1 = (short: Record<string, unknown>): string => `1.${btoa(JSON.stringify(short)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}`;

  it('reads a version 1 stamp or name seal as worn or not, whatever its b says', () => {
    expect(decodeSeal(v1({ k: 'stamp' }))!.bubbles).toBe(WORN);
    expect(decodeSeal(v1({ k: 'stamp', o: 0 }))!.bubbles).toBe(0);
    expect(decodeSeal(v1({ k: 'name', b: 40 }))!.bubbles).toBe(WORN);
    expect(decodeSeal(v1({ k: 'stamp', o: 0, b: 40 }))!.bubbles).toBe(0);
  });

  it('reads a version 1 wax seal’s bubbles as they were', () => {
    expect(decodeSeal(v1({ b: 40 }))!.bubbles).toBe(40);
    expect(decodeSeal(v1({ k: 'pendant', o: 0, b: 12 }))!.bubbles).toBe(12);
  });

  it('starts a stamp or name seal at the usual wear, and says so only when it differs', () => {
    expect(compact({ ...defaults, kind: 'stamp', bubbles: WORN })).toEqual({ k: 'stamp' });
    expect(compact({ ...defaults, kind: 'name', bubbles: 0 })).toEqual({ k: 'name', b: 0 });
    expect(compact({ ...defaults, kind: 'stamp', bubbles: 85 })).toEqual({ k: 'stamp', b: 85 });
    for (const bubbles of [0, 1, WORN, 85, 100]) {
      const seal = { ...defaults, kind: 'stamp' as const, bubbles };
      expect(decodeSeal(encodeSeal(seal))).toEqual(seal);
    }
  });
});

describe('a seal in its link', () => {
  it('is the plain address for the starting seal', () => {
    expect(encodeSeal(defaults)).toBe('');
    expect(sealLink(defaults, 'https://seal.eurth.org/?s=old#top')).toBe('https://seal.eurth.org/');
  });

  it('keeps only what differs from the starting seal, with short keys', () => {
    expect(compact({ ...defaults, legend: 'X', seed: 9, caps: false })).toEqual({ l: 'X', c: 0, s: 9 });
    expect(compact({ ...defaults, rims: ['beaded', 'line'] })).toEqual({ r: 'bl' });
  });

  it('comes back exactly as it went in', () => {
    const r = rng(3);
    for (let i = 0; i < 300; i++) {
      const seal = randomSeal(r, 1 + Math.floor(r() * 0xfffffffe));
      seal.onDocument = r() < 0.5;
      seal.caps = r() < 0.8;
      expect(decodeSeal(encodeSeal(seal))).toEqual(seal);
      expect(sealFromLink(sealLink(seal, 'https://seal.eurth.org/'))).toEqual(seal);
    }
  });

  it('keeps the address in the query string, not after #', () => {
    const link = sealLink({ ...defaults, legend: 'Seal' }, 'https://seal.eurth.org/');
    expect(link).toMatch(/^https:\/\/seal\.eurth\.org\/\?s=2\.[A-Za-z0-9_-]+$/);
  });

  it('is someone else’s input: anything odd is cleaned or turned away', () => {
    expect(decodeSeal(null)).toBeNull();
    expect(decodeSeal('')).toBeNull();
    expect(decodeSeal('nonsense')).toBeNull();
    expect(decodeSeal('1.!!!')).toBeNull();
    expect(decodeSeal(`1.${'A'.repeat(5000)}`)).toBeNull();
    expect(sealFromLink('not a link')).toBeNull();
    expect(expand({ k: 'bomb', l: '<b>Seal</b>', s: -1, r: 'xyz', c: 'no', __proto__: { polluted: true } })).toEqual({ ...defaults, legend: 'bSeal/b', seed: 1, rims: ['line', 'line'] });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('reads a link from a newer Seal as well as it can', () => {
    const newer = `3.${btoa(JSON.stringify({ l: 'Seal of Vantmoor', zz: 'something new' })).replace(/=+$/, '')}`;
    expect(decodeSeal(newer)).toEqual({ ...defaults, legend: 'Seal of Vantmoor' });
  });
});
