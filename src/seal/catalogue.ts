/**
 * The charge library: the figures a seal can carry in its middle. All but the star are
 * drawings from Wikimedia Commons (src/seal/charges/, credited in art/commons/README.md); the
 * star is a plain shape drawn in code. Small, so anything may import it.
 */

export interface ChargeInfo {
  id: string;
  /** For the picker: "Lion". */
  name: string;
  /** For a description: "a lion rampant". */
  words: string;
  /** Which group the picker shows it in. */
  group: 'royal' | 'beasts' | 'places' | 'things';
}

export const CHARGES: readonly ChargeInfo[] = [
  { id: 'crown', name: 'Crown', words: 'a crown', group: 'royal' },
  { id: 'fleur', name: 'Fleur-de-lis', words: 'a fleur-de-lis', group: 'royal' },
  { id: 'star', name: 'Star', words: 'a star of five points', group: 'royal' },
  { id: 'sun', name: 'Sun', words: 'a sun in splendour', group: 'royal' },
  { id: 'swords', name: 'Crossed swords', words: 'two swords crossed', group: 'royal' },
  { id: 'lion', name: 'Lion', words: 'a lion rampant', group: 'beasts' },
  { id: 'eagle', name: 'Eagle', words: 'an eagle displayed', group: 'beasts' },
  { id: 'stag', name: 'Stag', words: "a stag's head", group: 'beasts' },
  { id: 'horse', name: 'Horse', words: "a horse's head", group: 'beasts' },
  { id: 'wolf', name: 'Wolf', words: "a wolf's head", group: 'beasts' },
  { id: 'bear', name: 'Bear', words: "a bear's head", group: 'beasts' },
  { id: 'seal', name: 'Seal', words: 'a seal, the animal', group: 'beasts' },
  { id: 'tower', name: 'Tower', words: 'a tower', group: 'places' },
  { id: 'castle', name: 'Castle', words: 'a castle', group: 'places' },
  { id: 'ship', name: 'Ship', words: 'a ship under sail', group: 'places' },
  { id: 'anchor', name: 'Anchor', words: 'an anchor', group: 'places' },
  { id: 'trident', name: 'Trident', words: 'a trident', group: 'places' },
  { id: 'tree', name: 'Oak', words: 'an oak tree', group: 'places' },
  { id: 'wheat', name: 'Wheat', words: 'ears of wheat', group: 'places' },
  { id: 'key', name: 'Key', words: 'a key', group: 'things' },
  { id: 'scales', name: 'Scales', words: 'a pair of scales', group: 'things' },
  { id: 'book', name: 'Book', words: 'an open book', group: 'things' },
  { id: 'quill', name: 'Quill', words: 'a quill', group: 'things' },
];

export const CHARGE_IDS: readonly string[] = CHARGES.map((c) => c.id);

export const CHARGE_GROUPS = [
  { id: 'royal', name: 'Royal' },
  { id: 'beasts', name: 'Beasts' },
  { id: 'places', name: 'Land and sea' },
  { id: 'things', name: 'Offices' },
] as const;

export const chargeInfo = (id: string): ChargeInfo | undefined => CHARGES.find((c) => c.id === id);

/** Charges drawn in code rather than taken from Commons: plain shapes only. */
export const DRAWN_IN_CODE: readonly string[] = ['star'];
