/**
 * The seal in words: its kind, shape, wax or ink, rims, legend and device, in the order the
 * guide's "How to describe a seal in words" sets out. For screen readers (the picture's alt),
 * for Copy description, for Markdown and for the profile's summary.
 */
import { chargeInfo } from './catalogue';
import { fitLegend } from './legend';
import { legendText, shapeOf, type Seal } from './model';
import { RIMS } from './rims';
import { SHAPES } from './shapes';
import { inkOf, PASTE, waxOf } from './wax';

export interface DescribeContext {
  /** The nation's name, if a profile is loaded. */
  nation?: string;
  /** Whether the arms or flag the device asks for were there to draw. */
  hasArms?: boolean;
  hasFlag?: boolean;
}

const HANG_WORDS = { ribbon: 'a silk ribbon', cords: 'silk cords', tag: 'a tag of parchment' } as const;

const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

function shapeWords(seal: Seal): string {
  const shape = shapeOf(seal);
  return shape === 'vesica' ? 'pointed oval' : (SHAPES.find((s) => s.id === shape)?.name ?? 'round').toLowerCase();
}

function rimWords(seal: Seal): string {
  const words = seal.rims.map((r) => RIMS.find((x) => x.id === r)?.words ?? 'a plain line');
  if (words.length === 1) return `${words[0]} round its edge`;
  return `${words[0]} round its edge and ${words[1]} inside the legend`;
}

export function deviceWords(seal: Seal, context: DescribeContext = {}): string {
  const whose = context.nation ? ` of ${context.nation}` : '';
  switch (seal.device) {
    case 'yurt':
      return 'the Eurth yurt';
    case 'monogram':
      return seal.letters ? `the monogram ${seal.letters}` : 'a field kept for a monogram';
    case 'charge':
      return chargeInfo(seal.charge)?.words ?? 'a charge';
    case 'arms':
      return context.hasArms ? `the arms${whose}` : 'a field kept for the arms (load a profile with arms to show them)';
    case 'flag':
      return context.hasFlag ? `the flag${whose}` : 'a field kept for the flag (load a profile with a flag to show it)';
    case 'none':
      return 'a plain field';
  }
}

function legendWords(seal: Seal): string {
  const text = legendText(seal);
  if (!text) return 'It has no legend.';
  const lines = fitLegend(text, seal.mark, shapeOf(seal)).lines.length;
  const start = seal.mark === 'cross' ? ', starting at the top after a small cross' : seal.mark === 'star' ? ', starting at the top after a small star' : ', starting at the top';
  return `Its legend reads “${text}”${lines === 2 ? ' in two lines' : ''}${start}.`;
}

/** The seal in words. */
export function describe(seal: Seal, context: DescribeContext = {}): string {
  const shape = shapeWords(seal);
  if (seal.kind === 'name') {
    const chars = seal.chars ? `the characters ${seal.chars}` : 'no characters yet';
    const carve = seal.carve === 'relief' ? 'in red within a red border, on the bare paper' : 'cut out of a square of red, so they show as the paper';
    return `A square name seal in ${PASTE.words}, as used in East Asia, with ${chars} ${carve}${wearWords(seal.bubbles, 'where the paste did not take')}.`;
  }
  const middle = `In the middle: ${deviceWords(seal, context)}.`;
  if (seal.kind === 'stamp') {
    const ink = inkOf(seal.ink);
    return `${article(shape)[0]!.toUpperCase()}${article(shape).slice(1)} ${shape} ink stamp in ${ink.words}${wearWords(seal.bubbles)}, with ${rimWords(seal)}. ${legendWords(seal)} ${middle}`;
  }
  const wax = waxOf(seal.wax);
  const how = seal.kind === 'pendant' ? `hanging from ${HANG_WORDS[seal.hang]}` : 'pressed onto the page';
  const kind = seal.kind === 'pendant' ? 'pendant seal' : 'seal';
  return `${article(shape)[0]!.toUpperCase()}${article(shape).slice(1)} ${shape} ${kind} in ${wax.words}, ${how}, with ${rimWords(seal)}. ${legendWords(seal)} ${middle}${bubbleWords(seal.bubbles)}`;
}

/** Wear in ink or paste, in words: nothing for a clean impression. */
export function wearWords(amount: number, where = ''): string {
  if (amount <= 0) return '';
  const how = amount <= 75 ? 'worn in places' : 'much worn';
  return `, ${how}${where ? ` ${where}` : ''}`;
}

/** Bubbles and wear in the wax, in words: nothing for clean wax. */
export function bubbleWords(amount: number): string {
  if (amount <= 0) return '';
  const how = amount <= 33 ? 'a few air bubbles' : amount <= 66 ? 'air bubbles' : 'many air bubbles';
  return ` The wax has ${how}, and its raised parts are worn in places.`;
}

/** A short name for the seal, for file names and captions: "Seal of Vantmoor". */
export function sealName(seal: Seal, nation?: string): string {
  if (nation) return `Seal of ${nation}`;
  const text = seal.legend.trim();
  if (text) return text.length > 60 ? `${text.slice(0, 57)}…` : text;
  return seal.kind === 'stamp' ? 'Official stamp' : seal.kind === 'name' ? 'Name seal' : 'Seal';
}
