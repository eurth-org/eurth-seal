/**
 * A seal in its link: `?s=1.<compact JSON, base64url>`. Short keys, and only what differs from
 * the defaults, so the starting seal is the plain address. Links are forever: when the shape
 * of the state changes, raise the version and keep reading the old ones. tests/link.test.ts
 * holds real version 1 links that must keep opening the same seal.
 */
import { decodeState, encodeState } from '@eurth/style';
import { cleanSeal, defaults, isWaxy, RIM_IDS, texture, type RimStyle, type Seal } from './model';
import { WORN } from './wear';

export const PARAM = 's';
/**
 * Version 2 (5 December 2026): bubbles and wear (`b`) is one amount for every kind, and a stamp
 * or name seal starts at the usual wear. In version 1 a stamp or name seal was worn or not
 * (`o`, worn unless 0) and `b` was for wax alone; those links are read as they were.
 */
export const VERSION = 2;

const RIM_CODES: Record<RimStyle, string> = { line: 'l', beaded: 'b', rope: 'r', dotted: 'd' };
const RIM_FROM: Record<string, RimStyle> = Object.fromEntries(RIM_IDS.map((r) => [RIM_CODES[r], r]));

/** Long key to short key. Never reuse a short key for something else (`o` was version 1's worn). */
const KEYS = {
  kind: 'k',
  hang: 'h',
  shape: 'p',
  rims: 'r',
  legend: 'l',
  mark: 'm',
  caps: 'c',
  device: 'd',
  letters: 't',
  charge: 'g',
  wax: 'w',
  ink: 'i',
  chars: 'n',
  carve: 'v',
  seed: 's',
  bubbles: 'b',
  onDocument: 'u',
} as const satisfies Record<keyof Seal, string>;

/** The seal as it goes into the link: short keys, only what differs from the defaults. */
export function compact(seal: Seal): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(KEYS) as (keyof Seal)[]) {
    const value = seal[key];
    const fallback = defaults[key];
    if (key === 'rims') {
      const code = (value as RimStyle[]).map((r) => RIM_CODES[r]).join('');
      if (code !== defaults.rims.map((r) => RIM_CODES[r]).join('')) out[KEYS.rims] = code;
      continue;
    }
    if (key === 'bubbles') {
      if (value !== texture(seal.kind)) out[KEYS.bubbles] = value;
      continue;
    }
    if (value !== fallback) out[KEYS[key]] = typeof value === 'boolean' ? (value ? 1 : 0) : value;
  }
  return out;
}

/** A seal from its short form, as the link's version wrote it. Anything odd is cleaned away. */
export function expand(value: unknown, version = VERSION): Seal {
  const v = (typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
  const long: Record<string, unknown> = {};
  for (const [key, short] of Object.entries(KEYS)) {
    if (!(short in v)) continue;
    const raw = v[short];
    if (key === 'rims') long.rims = typeof raw === 'string' ? Array.from(raw.slice(0, 2)).map((c) => RIM_FROM[c] ?? 'line') : undefined;
    else if (key === 'caps' || key === 'onDocument') long[key] = raw === 1 || raw === true ? true : raw === 0 || raw === false ? false : undefined;
    else long[key] = raw;
  }
  if (version < 2) {
    const seal = cleanSeal(long);
    if (!isWaxy(seal.kind)) long.bubbles = v.o === 0 || v.o === false ? 0 : WORN;
  }
  return cleanSeal(long);
}

/** The value of the `s` parameter for a seal, or '' for the starting seal. */
export function encodeSeal(seal: Seal): string {
  const short = compact(seal);
  return Object.keys(short).length ? encodeState(short, VERSION) : '';
}

/** A seal from the value of the `s` parameter. Null if there is none or it can't be read. */
export function decodeSeal(text: string | null | undefined): Seal | null {
  const state = decodeState(text, { maxLength: 2000 });
  if (!state) return null;
  // A link from a newer Seal is read as well as this one can.
  return expand(state.value, state.version);
}

/** The full link for a seal, on a given address: `https://seal.eurth.org/?s=1.…`. */
export function sealLink(seal: Seal, base: string): string {
  const url = new URL(base);
  url.search = '';
  url.hash = '';
  const value = encodeSeal(seal);
  if (value) url.searchParams.set(PARAM, value);
  return url.toString();
}

/** A seal from a full link, if it is one. */
export function sealFromLink(link: string): Seal | null {
  try {
    return decodeSeal(new URL(link).searchParams.get(PARAM));
  } catch {
    return null;
  }
}
