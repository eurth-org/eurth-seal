/**
 * Examples: seals for fictional states, houses and offices, each opening in the maker. Between
 * them they use every kind, shape, wax, ink and rim, and most of the charges, so the Examples
 * page doubles as a tour of what Seal can do. tests/content.test.ts checks every one.
 */
import { cleanSeal, type Seal } from '../seal/model';

export interface Example {
  id: string;
  name: string;
  /** Who uses it, and what for: one or two sentences. */
  note: string;
  seal: Seal;
}

const seal = (value: Partial<Seal>): Seal => cleanSeal(value);

export const EXAMPLES: readonly Example[] = [
  {
    id: 'great-seal-vantmoor',
    name: 'The Great Seal of Vantmoor',
    note: 'The republic’s great seal, pressed in red at the foot of laws and treaties. The sun is the fens at harvest.',
    seal: seal({ legend: 'The Great Seal of the Republic of Vantmoor', rims: ['beaded', 'line'], device: 'charge', charge: 'sun', wax: 'red', seed: 1848 }),
  },
  {
    id: 'hesperwick-charter',
    name: 'A charter of Hesperwick',
    note: 'Granted forever, so it hangs in green wax on silk cords, as a French king’s perpetual grant would.',
    seal: seal({ kind: 'pendant', hang: 'cords', legend: 'Sigillum Regis Hesperwici et Insularum', rims: ['rope', 'line'], device: 'charge', charge: 'crown', wax: 'green', seed: 1215 }),
  },
  {
    id: 'calderwyn-privy',
    name: 'Privy seal of Calderwyn',
    note: 'The queen’s own, smaller seal: it moves the great seal into action, and closes her letters.',
    seal: seal({ legend: 'Privy Seal of Calderwyn', mark: 'star', rims: ['line'], device: 'monogram', letters: 'CR', wax: 'red', seed: 77 }),
  },
  {
    id: 'abbey-st-morwenn',
    name: 'Abbey of Saint Morwenn',
    note: 'A pointed oval, as churchmen’s seals were, in plain beeswax on a parchment tag.',
    seal: seal({ kind: 'pendant', hang: 'tag', shape: 'vesica', legend: 'Sigillum Abbatis Sancti Morwenni', rims: ['line', 'dotted'], device: 'charge', charge: 'key', wax: 'beeswax', seed: 1130 }),
  },
  {
    id: 'port-verity-harbour',
    name: 'Port Verity Harbour Board',
    note: 'Every bill of lading leaves the quay under this square blue seal.',
    seal: seal({ shape: 'square', legend: 'Port Verity Harbour Board', rims: ['rope'], device: 'charge', charge: 'ship', wax: 'blue', seed: 1702 }),
  },
  {
    id: 'house-brennagh',
    name: 'House of Brennagh',
    note: 'An old border family seals its letters with its own arms: a shield-shaped matrix and a wolf.',
    seal: seal({ shape: 'shield', legend: 'Brennagh', mark: 'cross', rims: ['beaded'], device: 'charge', charge: 'wolf', wax: 'black', seed: 1066 }),
  },
  {
    id: 'hohenfels-chancery',
    name: 'Chancery of Hohenfels',
    note: 'An imperial grant lets the mountain duchy seal in red; it does so at every chance.',
    seal: seal({ legend: 'Sigillum Ducis Hohenfelsensis', rims: ['beaded', 'beaded'], device: 'charge', charge: 'eagle', wax: 'red', seed: 1356 }),
  },
  {
    id: 'saint-morrow-mourning',
    name: 'Saint Morrow, in mourning',
    note: 'For a year after the old prince died, the court sealed its letters in black wax.',
    seal: seal({ shape: 'oval', legend: 'Principality of Saint Morrow', mark: 'star', rims: ['line'], device: 'charge', charge: 'fleur', wax: 'black', seed: 1801 }),
  },
  {
    id: 'vellamere-university',
    name: 'University of Vellamere',
    note: 'A pointed oval for a learned house: an open book, and a motto too long for one line.',
    seal: seal({ shape: 'vesica', legend: 'Sigillum Universitatis Magistrorum et Scholarium Vellamerensium', rims: ['line'], device: 'charge', charge: 'book', wax: 'white', seed: 1409 }),
  },
  {
    id: 'upper-brack-grain',
    name: 'Grain Board of Upper Brack',
    note: 'Sacks from the farmers’ co-operative are tied off with this gold seal.',
    seal: seal({ kind: 'pendant', hang: 'ribbon', legend: 'Upper Brack Grain Board', rims: ['dotted', 'line'], device: 'charge', charge: 'wheat', wax: 'gold', seed: 1924 }),
  },
  {
    id: 'esterholt-court',
    name: 'High Court of Esterholt',
    note: 'Writs and judgments carry the scales, in the court’s plain red.',
    seal: seal({ legend: 'High Court of Justice of Esterholt', mark: 'none', rims: ['rope', 'line'], device: 'charge', charge: 'scales', wax: 'red', seed: 1689 }),
  },
  {
    id: 'loose-isles-approved',
    name: 'The Loose Isles: approved',
    note: 'The islands’ planning office has one stamp, and uses it on everything.',
    seal: seal({ kind: 'stamp', legend: 'Loose Isles Planning Office · Approved', rims: ['line', 'dotted'], device: 'monogram', letters: 'LI', ink: 'violet', seed: 404 }),
  },
  {
    id: 'calderwyn-customs',
    name: 'Calderwyn Customs',
    note: 'Pressed on every passport at the river crossing, a little crooked, never twice the same.',
    seal: seal({ kind: 'stamp', shape: 'oval', legend: 'Customs · Calderwyn · Entry', rims: ['line', 'line'], device: 'charge', charge: 'anchor', ink: 'blue', seed: 2026, onDocument: true }),
  },
  {
    id: 'vantmoor-post',
    name: 'Vantmoor Post',
    note: 'A square office stamp in red: the date goes in by hand.',
    seal: seal({ kind: 'stamp', shape: 'square', legend: 'Vantmoor Post · Marrowgate', rims: ['line'], device: 'charge', charge: 'quill', ink: 'red', seed: 1840 }),
  },
  {
    id: 'eternal-peace',
    name: 'Eternal peace',
    note: 'A name seal of the Jade Court: 永安, “eternal peace”, in red characters on the paper.',
    seal: seal({ kind: 'name', chars: '永安', carve: 'relief', seed: 618 }),
  },
  {
    id: 'peace-under-heaven',
    name: 'Peace under heaven',
    note: 'Four characters, 天下太平, cut out of the red: read top to bottom, right column first.',
    seal: seal({ kind: 'name', chars: '天下太平', carve: 'intaglio', seed: 960 }),
  },
  {
    id: 'marrowgate-guild',
    name: 'Guild of Masons, Marrowgate',
    note: 'The common seal of a city guild: their tower, and their trade in the legend.',
    seal: seal({ legend: 'Sigillum Commune Latomorum de Marrowgate', rims: ['dotted', 'beaded'], device: 'charge', charge: 'tower', wax: 'green', seed: 1381, onDocument: true }),
  },
  {
    id: 'seal-of-approval',
    name: 'Seal of approval',
    note: 'Every office needs one. Type it into the legend yourself and see what happens.',
    seal: seal({ legend: 'Seal of Approval', rims: ['beaded'], device: 'yurt', wax: 'red', seed: 2004 }),
  },
];
