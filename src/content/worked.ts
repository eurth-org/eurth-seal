/**
 * The guide's worked examples: what the legend's fitting and the wax edge give for a few
 * real cases. The guide prints these, and tests/legend.test.ts and tests/edge.test.ts check that
 * the code still gives them, so the two can't drift apart.
 */
import type { Shape } from '../seal/shapes';

export interface WorkedLegend {
  text: string;
  shape: Shape;
  /** Width in ems, unspaced. */
  width: number;
  size: number;
  /** Space between letters on the first line, in units. */
  spacing: number;
  lines: string[];
  note: string;
}

export const WORKED_LEGENDS: readonly WorkedLegend[] = [
  {
    text: 'SEAL OF VANTMOOR',
    shape: 'round',
    width: 10.445,
    size: 30,
    spacing: 14.83,
    lines: ['SEAL OF VANTMOOR'],
    note: 'Short: it would fill the ring at a size above the largest, so it is set at 30 and its letters are spread to fill the ring, just under half an em apart.',
  },
  {
    text: 'THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR',
    shape: 'round',
    width: 25.835,
    size: 19.11,
    spacing: 2.68,
    lines: ['THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR'],
    note: 'One line at 19.1, letters a seventh of an em apart: the ring it runs on is 636 units round.',
  },
  {
    text: 'THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR',
    shape: 'vesica',
    width: 25.835,
    size: 15.85,
    spacing: 2.22,
    lines: ['THE GREAT SEAL OF THE REPUBLIC OF VANTMOOR'],
    note: 'The same words on a pointed oval: its baseline is shorter (527 units, its two points rounded off so the letters can turn), so the letters are smaller, but still one line.',
  },
  {
    text: 'SIGILLUM COMMUNE CIVITATIS HESPERWICENSIS ET OMNIUM INSULARUM EIUSDEM',
    shape: 'round',
    width: 41.891,
    size: 19.74,
    spacing: 2.76,
    lines: ['SIGILLUM COMMUNE CIVITATIS HESPERWICENSIS', 'ET OMNIUM INSULARUM EIUSDEM'],
    note: 'On one line it would be smaller than 15, so it takes a second, inner line. It is split after HESPERWICENSIS, where both lines are most evenly filled, and both are set at 19.7.',
  },
];

export interface WorkedEdge {
  seed: number;
  /** The least and the most the wax spills past the matrix, in units. */
  least: number;
  most: number;
  /** The first four spills, from the top, clockwise. */
  first: [number, number, number, number];
  /** Which of the 96 directions (0 straight up, then clockwise) reaches furthest. */
  widest: number;
  note: string;
}

export const WORKED_EDGES: readonly WorkedEdge[] = [
  { seed: 2004, least: 15.37, most: 51.03, first: [20.93, 21.47, 21.93, 22.2], widest: 66, note: 'The starting seal. A run of wax reaches 51 units past the matrix at about eight o’clock; at its narrowest the wax spills 15 units.' },
  { seed: 1, least: 15.85, most: 32.96, first: [31.11, 31.88, 32.04, 31.65], widest: 81, note: 'Its runs are small: the edge is broadest at the top and at about ten o’clock, and never reaches more than 33 units out.' },
  { seed: 42, least: 16.17, most: 38.09, first: [19.34, 19.73, 20.49, 21.5], widest: 36, note: 'A run reaches 38 units out at about half past four.' },
];
