/**
 * The colours of wax, ink and paste. Colour is the subject here, so these are data, as the
 * handbook allows a tool whose subject is colour.
 *
 * Wax has two tones and no more: `wax` for the spread wax and everything the matrix leaves
 * raised (rims, legend, device), and `pressed` for the field the matrix pressed down. The pair
 * differs enough in lightness (3:1 or more) for the impression to read, also for a reader who
 * can't tell red from green. Ink and paste are one colour each.
 */

export const WAX_IDS = ['red', 'green', 'black', 'blue', 'beeswax', 'gold', 'white'] as const;
export type WaxId = (typeof WAX_IDS)[number];

export interface Wax {
  id: WaxId;
  name: string;
  /** For a description: "red wax". */
  words: string;
  wax: string;
  pressed: string;
  /** Wax too pale to see on paper or a white page gets an edge line in its pressed tone. */
  edged?: boolean;
  /** What it meant, for the guide and the tooltip. */
  note: string;
}

export const WAXES: readonly Wax[] = [
  { id: 'red', name: 'Red', words: 'red wax', wax: '#cc463f', pressed: '#4a0c10', note: 'Coloured with vermilion and once costly: in the Holy Roman Empire, sealing in red was a privilege the emperor granted.' },
  { id: 'green', name: 'Green', words: 'green wax', wax: '#3f9152', pressed: '#0f2d16', note: 'In France, for grants made forever; in England, for the Exchequer.' },
  { id: 'black', name: 'Black', words: 'black wax', wax: '#6a6a6a', pressed: '#111111', note: 'For letters of mourning, from the eighteenth century on.' },
  { id: 'blue', name: 'Blue', words: 'blue wax', wax: '#4f82c9', pressed: '#13284a', note: 'Rare before modern times; later a favourite of private letters.' },
  { id: 'beeswax', name: 'Beeswax', words: 'natural beeswax', wax: '#d3a55a', pressed: '#5b3c12', note: 'Plain, unpainted wax: the cheapest, and the commonest of all.' },
  { id: 'gold', name: 'Gold', words: 'gold-coloured wax', wax: '#e2b443', pressed: '#6a4c0c', note: 'A modern taste: for diplomas, invitations and ceremony.' },
  { id: 'white', name: 'White', words: 'white wax', wax: '#f3efe4', pressed: '#837a68', edged: true, note: 'Natural wax bleached in the sun; common in the Low Countries and the German lands.' },
];

export const INK_IDS = ['red', 'blue', 'violet', 'black', 'green'] as const;
export type InkId = (typeof INK_IDS)[number];

export interface Ink {
  id: InkId;
  name: string;
  words: string;
  ink: string;
}

/** Stamp-pad inks. Each reads at 4.5:1 or more on the document's paper. */
export const INKS: readonly Ink[] = [
  { id: 'red', name: 'Red', words: 'red ink', ink: '#b3192b' },
  { id: 'blue', name: 'Blue', words: 'blue ink', ink: '#1e4d99' },
  { id: 'violet', name: 'Violet', words: 'violet ink', ink: '#5a2d86' },
  { id: 'black', name: 'Black', words: 'black ink', ink: '#222222' },
  { id: 'green', name: 'Green', words: 'green ink', ink: '#1d6537' },
];

/** The red paste of an East Asian name seal: cinnabar ground in oil. */
export const PASTE = { name: 'Red paste', words: 'red seal paste', ink: '#c0302a' } as const;

/** The document a seal is shown on: paper, its ruled lines, and the writing. */
export const PAPER = { paper: '#f7f1e1', edge: '#d9ccab', rule: '#cdbf9c', writing: '#3a3226', ribbon: '#a8322c', cord: '#b8892e', tag: '#ede3c7' } as const;

export const waxOf = (id: WaxId): Wax => WAXES.find((w) => w.id === id) ?? WAXES[0]!;
export const inkOf = (id: InkId): Ink => INKS.find((i) => i.id === id) ?? INKS[0]!;
