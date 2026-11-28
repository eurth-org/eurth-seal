/**
 * A seal as text, for taking away: Markdown for the forum and most wikis, and wikitext for
 * IIWiki. IIWiki's infobox has no field for a seal (Stijn, 29 November 2026), so the wikitext is
 * a plain file link with a caption, ready to paste once the picture is uploaded.
 */
import { markdownTable, markdownText } from '@eurth/style';
import { chargeInfo } from './catalogue';
import { describe, deviceWords, sealName, type DescribeContext } from './describe';
import { legendText, type Seal } from './model';
import { creditLine } from './render';
import { RIMS } from './rims';
import { SHAPES } from './shapes';
import { inkOf, PASTE, waxOf } from './wax';

const KIND_NAMES = { wax: 'Wax seal', pendant: 'Pendant seal', stamp: 'Ink stamp', name: 'Name seal' } as const;

export const colourName = (seal: Seal): string => (seal.kind === 'stamp' ? inkOf(seal.ink).words : seal.kind === 'name' ? PASTE.words : waxOf(seal.wax).words);

/** A file name a wiki would take: "Vantmoor seal.svg". */
export function wikiFileName(seal: Seal, nation?: string): string {
  const base = (nation ? `${nation} seal` : sealName(seal))
    .replace(/[#<>[\]|{}/:\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return `${base || 'Seal'}.svg`;
}

/** Text that can't turn into wiki markup: brackets, pipes and braces become entities. */
export const wikiText = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\[/g, '&#91;').replace(/\]/g, '&#93;').replace(/\|/g, '&#124;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;').replace(/'/g, '&#39;').replace(/~/g, '&#126;');

/** Wikitext for IIWiki: a comment on what to do, and the file link with its caption. */
export function wikitext(seal: Seal, context: DescribeContext = {}): string {
  const file = wikiFileName(seal, context.nation);
  const caption = `${sealName(seal, context.nation)}. ${describe(seal, context)}`;
  const credit = creditLine(seal);
  return [
    `<!-- Upload the SVG from Seal as File:${wikiText(file)}, then paste this where the seal should appear. -->`,
    ...(credit ? [`<!-- Credit on the file's page: ${wikiText(credit)} -->`] : []),
    `[[File:${wikiText(file)}|thumb|upright|${wikiText(caption)}]]`,
    '',
  ].join('\n');
}

/** The seal as Markdown: a heading, the description, a table, the credit and the link back. */
export function markdown(seal: Seal, link: string, context: DescribeContext = {}): string {
  const shape = seal.kind === 'name' ? 'Square' : (SHAPES.find((s) => s.id === seal.shape)?.name ?? '');
  const rims = seal.kind === 'name' ? 'Border' : seal.rims.map((r) => RIMS.find((x) => x.id === r)?.name ?? r).join(', ');
  const legend = seal.kind === 'name' ? seal.chars : legendText(seal);
  const device = seal.kind === 'name' ? '' : deviceWords(seal, context);
  const credit = creditLine(seal);
  return [
    `## ${markdownText(sealName(seal, context.nation))}`,
    '',
    markdownText(describe(seal, context)),
    '',
    markdownTable(
      ['Kind', 'Shape', 'Colour', 'Rims', seal.kind === 'name' ? 'Characters' : 'Legend', 'Device'],
      [[KIND_NAMES[seal.kind], shape, colourName(seal), rims, markdownText(legend || '—'), markdownText(device || '—')]],
    ),
    '',
    ...(credit ? [`*${markdownText(credit)}*`, ''] : []),
    `[Open this seal in Seal](${link})`,
    '',
  ].join('\n');
}

/** The name of the charge, if the seal has one: for file names. */
export const chargeName = (seal: Seal): string => (seal.device === 'charge' ? (chargeInfo(seal.charge)?.name ?? '') : '');
