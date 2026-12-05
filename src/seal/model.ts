/**
 * A seal: everything that makes one, as plain data. It travels in a link and in the profile
 * file, so `clean()` turns anything at all into a safe seal: every value is checked and
 * clamped, unknown keys are dropped, and missing ones take their defaults.
 */
import { MAX_BUBBLES } from './bubbles';
import { CHARGE_IDS } from './catalogue';
import { MAX_SEED } from './rng';
import { SHAPE_IDS, type Shape } from './shapes';
import { INK_IDS, WAX_IDS, type InkId, type WaxId } from './wax';

export const KIND_IDS = ['wax', 'pendant', 'stamp', 'name'] as const;
export type Kind = (typeof KIND_IDS)[number];

export const HANG_IDS = ['ribbon', 'cords', 'tag'] as const;
export type Hang = (typeof HANG_IDS)[number];

export const RIM_IDS = ['line', 'beaded', 'rope', 'dotted'] as const;
export type RimStyle = (typeof RIM_IDS)[number];

export const MARK_IDS = ['cross', 'star', 'none'] as const;
export type Mark = (typeof MARK_IDS)[number];

export const DEVICE_IDS = ['yurt', 'monogram', 'charge', 'arms', 'flag', 'none'] as const;
export type DeviceType = (typeof DEVICE_IDS)[number];

/** Name seals: red characters on the clear ground (relief), or clear characters in red (intaglio). */
export const CARVE_IDS = ['relief', 'intaglio'] as const;
export type Carve = (typeof CARVE_IDS)[number];

export type { Shape, WaxId, InkId };

export interface Seal {
  kind: Kind;
  /** What a pendant seal hangs from. */
  hang: Hang;
  shape: Shape;
  /** One or two rims: the outer one first, then the one between the legend and the device. */
  rims: RimStyle[];
  legend: string;
  /** What stands at the top, before the legend's first word. */
  mark: Mark;
  /** Capitals, as legends nearly always are. */
  caps: boolean;
  device: DeviceType;
  /** A monogram: one to three letters. */
  letters: string;
  /** A charge from the library, by id. */
  charge: string;
  wax: WaxId;
  /** An ink stamp's colour. */
  ink: InkId;
  /** An ink stamp or name seal with the gaps of a worn pad. */
  worn: boolean;
  /** A name seal's characters: one to four. */
  chars: string;
  carve: Carve;
  /** Where the wax edge and the wear come from. The same seed always makes the same seal. */
  seed: number;
  /** How many bubbles and worn spots the wax has, from 0 (clean) to 100. */
  bubbles: number;
  /** Shown at the foot of a document, with ruled lines and a signature line. */
  onDocument: boolean;
}

export const LIMITS = { legend: 120, letters: 3, chars: 4 } as const;

/** The starting picture: red wax with an uneven edge, a darker disc, the Eurth yurt in it. */
export const defaults: Seal = {
  kind: 'wax',
  hang: 'ribbon',
  shape: 'round',
  rims: ['line'],
  legend: '',
  mark: 'cross',
  caps: true,
  device: 'yurt',
  letters: '',
  charge: 'crown',
  wax: 'red',
  ink: 'red',
  worn: true,
  chars: '',
  carve: 'relief',
  seed: 2004,
  bubbles: 0,
  onDocument: false,
};

const oneOf = <T extends string>(list: readonly T[], value: unknown, fallback: T): T =>
  typeof value === 'string' && (list as readonly string[]).includes(value) ? (value as T) : fallback;

/** Plain text: no markup characters, no control characters, one space at a time, cut to length. */
export function plainText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  const flat = value
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[<>\p{Cc}\p{Cf}\u2028\u2029]/gu, '')
    .trimStart();
  return Array.from(flat).slice(0, max).join('');
}

/** A monogram's letters: letters and digits only, at most three. */
export const cleanLetters = (value: unknown): string => Array.from(plainText(value, 20).replace(/[^\p{L}\p{N}]/gu, '')).slice(0, LIMITS.letters).join('');

/** A name seal's characters: anything but spaces and punctuation, at most four. */
export const cleanChars = (value: unknown): string => Array.from(plainText(value, 20).replace(/[\s\p{P}\p{S}]/gu, '')).slice(0, LIMITS.chars).join('');

function cleanRims(value: unknown): RimStyle[] {
  if (!Array.isArray(value)) return [...defaults.rims];
  const rims = value.slice(0, 2).map((r) => oneOf(RIM_IDS, r, 'line'));
  return rims.length ? rims : [...defaults.rims];
}

/** A whole number from 0 to 100; anything else is clean wax. */
export function cleanBubbles(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return defaults.bubbles;
  return Math.max(0, Math.min(MAX_BUBBLES, Math.round(value)));
}

function cleanSeed(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return defaults.seed;
  const n = Math.floor(Math.abs(value));
  return n >= 1 && n <= MAX_SEED ? n : defaults.seed;
}

/** A seal from anything, in its long form: every value checked, clamped or replaced. */
export function cleanSeal(value: unknown): Seal {
  const v = (typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
  return {
    kind: oneOf(KIND_IDS, v.kind, defaults.kind),
    hang: oneOf(HANG_IDS, v.hang, defaults.hang),
    shape: oneOf(SHAPE_IDS, v.shape, defaults.shape),
    rims: cleanRims(v.rims),
    legend: plainText(v.legend, LIMITS.legend).trimEnd(),
    mark: oneOf(MARK_IDS, v.mark, defaults.mark),
    caps: typeof v.caps === 'boolean' ? v.caps : defaults.caps,
    device: oneOf(DEVICE_IDS, v.device, defaults.device),
    letters: cleanLetters(v.letters),
    charge: oneOf(CHARGE_IDS, v.charge, defaults.charge),
    wax: oneOf(WAX_IDS, v.wax, defaults.wax),
    ink: oneOf(INK_IDS, v.ink, defaults.ink),
    worn: typeof v.worn === 'boolean' ? v.worn : defaults.worn,
    chars: cleanChars(v.chars),
    carve: oneOf(CARVE_IDS, v.carve, defaults.carve),
    seed: cleanSeed(v.seed),
    bubbles: cleanBubbles(v.bubbles),
    onDocument: typeof v.onDocument === 'boolean' ? v.onDocument : defaults.onDocument,
  };
}

/** The shape a seal is actually drawn in: a name seal is always square. */
export const shapeOf = (seal: Seal): Shape => (seal.kind === 'name' ? 'square' : seal.shape);

/** The legend as it is pressed: in capitals unless asked otherwise. */
export const legendText = (seal: Seal): string => {
  const text = seal.legend.trim();
  return seal.caps ? text.toLocaleUpperCase('en') : text;
};

/** Whether a seal has wax: wax and pendant seals do; stamps and name seals are ink and paste. */
export const hasWax = (seal: Seal): boolean => seal.kind === 'wax' || seal.kind === 'pendant';

/** The easter egg: a legend that reads "SEAL OF APPROVAL". */
export const isSealOfApproval = (seal: Seal): boolean =>
  seal.kind !== 'name' && seal.legend.toLocaleUpperCase('en').replace(/[^A-Z]+/g, ' ').trim() === 'SEAL OF APPROVAL';
