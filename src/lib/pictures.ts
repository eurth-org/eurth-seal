/**
 * Pictures for the written pages, made at build time with the maker's own code: a seal as an
 * image address, its description, and the link that opens it in the maker.
 */
import { describe } from '../seal/describe';
import { encodeSeal, PARAM } from '../seal/link';
import type { Seal } from '../seal/model';
import { renderSeal } from '../seal/render';

export interface SealPicture {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Opens this seal in the maker. */
  href: string;
}

export function picture(seal: Seal, options: { document?: boolean } = {}): SealPicture {
  const made = renderSeal(seal, { credit: true, document: options.document ?? seal.onDocument });
  const state = encodeSeal(seal);
  return {
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(made.svg)}`,
    alt: describe(seal),
    width: made.width,
    height: made.height,
    href: state ? `/?${PARAM}=${state}` : '/',
  };
}
