import { describe, expect, it } from 'vitest';
import { CHARGE_IDS } from '../src/seal/catalogue';
import { cleanSeal, defaults, KIND_IDS, type Seal } from '../src/seal/model';
import { creditLine, creditLines, layout, renderSeal } from '../src/seal/render';
import { SHAPE_IDS } from '../src/seal/shapes';
import { waxOf, WAXES } from '../src/seal/wax';

const seal = (value: Partial<Seal>): Seal => cleanSeal({ ...defaults, ...value });

/** Tags open and close in order: enough to know the SVG is well formed. */
function wellFormed(svg: string): boolean {
  const stack: string[] = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, name, , selfClosing] = m;
    if (selfClosing) continue;
    if (closing) {
      if (stack.pop() !== name) return false;
    } else stack.push(name!);
  }
  return stack.length === 0;
}

const FLAT = /gradient|feGaussianBlur|feDropShadow|box-shadow|text-shadow|opacity=|fill-opacity|stroke-opacity/i;

describe('every seal', () => {
  const variety: Seal[] = [];
  for (const kind of KIND_IDS) for (const shape of SHAPE_IDS) for (const onDocument of [false, true]) variety.push(seal({ kind, shape, onDocument, legend: 'Seal of the Republic of Vantmoor', chars: '永安', device: 'charge', charge: 'lion', rims: ['beaded', 'rope'] }));

  it('is a well-formed SVG with its description as its label', () => {
    for (const s of variety) {
      const { svg } = renderSeal(s, { id: 't' });
      expect(wellFormed(svg)).toBe(true);
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 [\d.]+ [\d.]+" width="[\d.]+" height="[\d.]+" role="img" aria-label="[^"]+"><title>/);
    }
  });

  it('is flat: no gradients, glows, shadows or see-through colour', () => {
    for (const s of variety) expect(renderSeal(s, { credit: true }).svg).not.toMatch(FLAT);
  });

  it('carries no script, no links out and no styles', () => {
    for (const s of variety) expect(renderSeal(s).svg).not.toMatch(/<script|<style|javascript:|<a |on[a-z]+=|href="http/i);
  });

  it('is the same for the same seal, and changes with the seed', () => {
    const s = seal({ legend: 'Seal of Vantmoor' });
    expect(renderSeal(s).svg).toBe(renderSeal(s).svg);
    expect(renderSeal({ ...s, seed: 5 }).svg).not.toBe(renderSeal(s).svg);
  });
});

describe('a wax seal', () => {
  it('is two tones of its wax and nothing else', () => {
    for (const wax of WAXES) {
      const { svg } = renderSeal(seal({ wax: wax.id, legend: 'Seal of Vantmoor', device: 'charge', charge: 'lion', rims: ['beaded', 'line'] }));
      const colours = new Set([...svg.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)].map((m) => m[1]!.toLowerCase()));
      expect([...colours].sort()).toEqual([wax.wax, wax.pressed].sort());
    }
  });

  it('keeps its legend as real text, on a path round the rim', () => {
    const { svg } = renderSeal(seal({ legend: 'Seal of Vantmoor & Co' }), { id: 'x' });
    expect(svg).toContain('<textPath href="#x-legend-0"');
    expect(svg).toContain('>SEAL OF VANTMOOR &amp; CO</textPath>');
    expect(svg).toContain('<path id="x-legend-0" d="M');
  });

  it('runs a long legend in two lines', () => {
    const { svg } = renderSeal(seal({ legend: 'Sigillum commune civitatis Hesperwicensis et omnium insularum eiusdem' }), { id: 'x' });
    expect(svg).toContain('x-legend-1');
    expect(svg).toContain('>ET OMNIUM INSULARUM EIUSDEM</textPath>');
  });

  it('puts a cross or a star at the top, or nothing', () => {
    const cross = renderSeal(seal({ legend: 'Seal', mark: 'cross' })).svg;
    const none = renderSeal(seal({ legend: 'Seal', mark: 'none' })).svg;
    expect(cross.length).toBeGreaterThan(none.length);
  });

  it('gives each picture its own ids', () => {
    const a = renderSeal(seal({ legend: 'Seal' }), { id: 'a' }).svg;
    expect(a).toContain('id="a-legend-0"');
    expect(a).not.toContain('id="seal-legend-0"');
  });

  it('draws the yurt as it is in the starting seal', () => {
    expect(renderSeal(defaults).svg).toContain('M68.9,319L46,384.1L111,384.1');
  });

  it('gives white wax an edge so it shows on paper', () => {
    expect(renderSeal(seal({ wax: 'white' })).svg).toContain(`stroke="${waxOf('white').pressed}" stroke-width="2"`);
  });
});

describe('the device', () => {
  it('draws every charge in the library', () => {
    for (const charge of CHARGE_IDS) expect(layout(seal({ device: 'charge', charge })).box.w).toBeGreaterThan(50);
    for (const charge of CHARGE_IDS) expect(renderSeal(seal({ device: 'charge', charge })).svg.length).toBeGreaterThan(renderSeal(seal({ device: 'none' })).svg.length);
  });

  it('writes a monogram as text', () => {
    expect(renderSeal(seal({ device: 'monogram', letters: 'VM' })).svg).toMatch(/<text[^>]*>VM<\/text>/);
  });

  it('presses the nation’s arms in through an image and a flat filter, never as markup', () => {
    const arms = 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E';
    const { svg } = renderSeal(seal({ device: 'arms' }), { id: 'p', art: { arms } });
    expect(svg).toContain(`<image href="${arms}"`);
    expect(svg).toContain('filter="url(#p-press)"');
    expect(svg).toContain('<feFuncA type="discrete" tableValues="0 1"/>');
  });

  it('leaves the field plain when there are no arms to draw', () => {
    expect(renderSeal(seal({ device: 'arms' })).svg).not.toContain('<image');
  });

  it('turns away anything but an SVG data address for the arms', () => {
    expect(renderSeal(seal({ device: 'arms' }), { art: { arms: 'https://example.com/a.svg' } }).svg).not.toContain('<image');
  });
});

describe('ink stamps and name seals', () => {
  it('are one colour', () => {
    const stamp = renderSeal(seal({ kind: 'stamp', ink: 'violet', legend: 'Approved', device: 'charge', charge: 'lion' })).svg;
    const fills = new Set([...stamp.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)].map((m) => m[1]));
    expect([...fills]).toEqual(['#5a2d86']);
  });

  it('wear from the seed, and only when worn', () => {
    const worn = renderSeal(seal({ kind: 'stamp', bubbles: 50, legend: 'Approved' })).svg;
    expect(worn).toContain('mask="url(#seal-wear)"');
    expect(renderSeal(seal({ kind: 'stamp', bubbles: 0, legend: 'Approved' })).svg).not.toContain('seal-wear');
    expect(renderSeal(seal({ kind: 'name', chars: '永安', bubbles: 0 })).svg).not.toContain('seal-wear');
    expect(renderSeal(seal({ kind: 'name', chars: '永安', bubbles: 90 })).svg).toContain('seal-wear');
    expect(renderSeal(seal({ kind: 'stamp', bubbles: 50, legend: 'Approved', seed: 3 })).svg).not.toBe(worn);
  });

  it('set a name seal’s characters as text, right column first', () => {
    const { svg } = renderSeal(seal({ kind: 'name', chars: '天下太平' }));
    const order = [...svg.matchAll(/translate\(([\d.]+) ([\d.]+)\)[^>]*>(.)<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), ch: m[3] }));
    expect(order.map((o) => o.ch)).toEqual(['天', '下', '太', '平']);
    expect(order[0]!.x).toBeGreaterThan(order[2]!.x);
    expect(order[0]!.y).toBeLessThan(order[1]!.y);
  });

  it('cut a name seal’s characters out of the red in intaglio', () => {
    expect(renderSeal(seal({ kind: 'name', chars: '永', carve: 'intaglio' })).svg).toContain('mask="url(#seal-cut)"');
  });
});

describe('pendant seals and documents', () => {
  it('hang a pendant seal from its ribbon, cords or tag', () => {
    const tall = renderSeal(seal({ kind: 'pendant' }));
    expect(tall.height).toBeGreaterThan(tall.width);
    for (const hang of ['ribbon', 'cords', 'tag'] as const) expect(renderSeal(seal({ kind: 'pendant', hang })).svg).not.toBe(renderSeal(seal({ kind: 'pendant', hang: hang === 'tag' ? 'ribbon' : 'tag' })).svg);
  });

  it('show the seal on a document, with a signature line', () => {
    const doc = renderSeal(seal({ onDocument: true }));
    expect(doc.width).toBe(600);
    expect(doc.svg).toContain('>Signature</text>');
    expect(renderSeal(seal({ onDocument: true }), { document: false }).width).toBe(400);
  });
});

describe('credits inside pictures', () => {
  it('names the artist, the licence and the change', () => {
    expect(creditLine(seal({ device: 'charge', charge: 'crown' }))).toBe('Crown: Lorc, CC BY 3.0, recoloured, from Wikimedia Commons.');
    expect(creditLine(seal({ device: 'charge', charge: 'lion' }))).toBe('Lion: Sodacan, CC BY-SA 3.0, recoloured, from Wikimedia Commons. This picture is CC BY-SA 3.0 too.');
    expect(creditLine(seal({ device: 'charge', charge: 'eagle' }))).toBe('Eagle: Madboy74, Public domain, from Wikimedia Commons.');
  });

  it('asks for none for the yurt, a monogram or a star', () => {
    for (const s of [defaults, seal({ device: 'monogram', letters: 'A' }), seal({ device: 'charge', charge: 'star' })]) expect(creditLine(s)).toBe('');
  });

  it('is written into the picture when asked for, in at most two lines', () => {
    const lion = seal({ device: 'charge', charge: 'lion' });
    expect(renderSeal(lion, { credit: true }).svg).toContain('>Lion: Sodacan, CC BY-SA 3.0, recoloured, from Wikimedia Commons.</text>');
    expect(renderSeal(lion, { credit: true }).svg).toContain('>This picture is CC BY-SA 3.0 too.</text>');
    expect(renderSeal(lion).svg).not.toContain('Sodacan');
    expect(renderSeal(lion, { credit: true }).height).toBeGreaterThan(renderSeal(lion).height);
    for (const charge of CHARGE_IDS) expect(creditLines(creditLine(seal({ device: 'charge', charge }))).length).toBeLessThanOrEqual(2);
  });
});
