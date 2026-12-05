/**
 * A seal out of the hat, for Random: a kind, a shape and a wax that go together, a legend in
 * one of the ways real legends are worded, and a device. The seed is always fresh, so even the
 * same choices get a new edge.
 */
import { CHARGES } from './catalogue';
import { cleanSeal, isWaxy, type Seal } from './model';
import { freshSeed } from './rng';
import { WORN } from './wear';

const pick = <T,>(list: readonly T[], r: () => number): T => list[Math.floor(r() * list.length)]!;

const PLACES = ['Vantmoor', 'Hesperwick', 'Calderwyn', 'Port Verity', 'Hohenfels', 'Saint Morrow', 'Upper Brack', 'Vellamere', 'the Loose Isles', 'Marrowgate', 'Esterholt', 'Brennagh'];
const STATES = ['Republic', 'Kingdom', 'Grand Duchy', 'Commonwealth', 'Free City', 'Principality', 'United Provinces'];
const OFFICES = ['Ministry of Foreign Affairs', 'Chancery', 'Harbour Board', 'High Court', 'Treasury', 'Office of the Registrar', 'University', 'Customs House', 'Post Office', 'Council of State'];

const LEGENDS: ((r: () => number) => string)[] = [
  (r) => `Seal of the ${pick(STATES, r)} of ${pick(PLACES, r)}`,
  (r) => `The Great Seal of the ${pick(STATES, r)} of ${pick(PLACES, r)}`,
  (r) => `Privy Seal of ${pick(PLACES, r)}`,
  (r) => `${pick(OFFICES, r)} · ${pick(PLACES, r)}`,
  (r) => `Sigillum Commune Civitatis ${pick(['Vantmorensis', 'Hesperwicensis', 'Calderwynensis', 'Veritatis'], r)}`,
  (r) => `${pick(PLACES, r)} · ${pick(OFFICES, r)} · Approved`,
];

/** A random seal. Pass a generator to make it repeatable (tests do). */
export function randomSeal(r: () => number = Math.random, seed: number = freshSeed()): Seal {
  const roll = r();
  const kind = roll < 0.55 ? 'wax' : roll < 0.75 ? 'pendant' : roll < 0.93 ? 'stamp' : 'name';
  const shape = kind === 'stamp' ? pick(['round', 'round', 'oval', 'square'], r) : pick(['round', 'round', 'round', 'oval', 'vesica', 'shield'], r);
  const two = r() < 0.6;
  const rims = two ? [pick(['beaded', 'rope', 'line'], r), pick(['line', 'dotted', 'beaded'], r)] : [pick(['line', 'beaded', 'rope'], r)];
  const device = pick(['charge', 'charge', 'charge', 'monogram', 'yurt'], r);
  const letters = pick(['R', 'VM', 'HK', 'CS', 'ER', 'GR', 'PV', 'ABC'], r);
  // In the order they were always drawn, so the same numbers keep making the same picks.
  const hang = pick(['ribbon', 'cords', 'tag'], r);
  const legend = pick(LEGENDS, r)(r);
  const mark = pick(['cross', 'cross', 'star', 'none'], r);
  const charge = pick(CHARGES, r).id;
  const wax = pick(['red', 'red', 'red', 'green', 'black', 'blue', 'beeswax', 'gold', 'white'], r);
  const ink = pick(['red', 'blue', 'violet', 'black', 'green'], r);
  const worn = r() < 0.7;
  const chars = pick(['永安', '天下太平', '国印', '和', '長樂', '信', '萬年'], r);
  const carve = pick(['relief', 'intaglio'], r);
  const bubbles = r() < 0.4 ? Math.round(10 + r() * 50) : 0;
  return cleanSeal({
    kind,
    hang,
    shape,
    rims,
    legend,
    mark,
    caps: true,
    device,
    letters,
    charge,
    wax,
    ink,
    chars,
    carve,
    seed,
    onDocument: false,
    // A stamp or name seal is worn or not, as before; wax gets its bubbles.
    bubbles: isWaxy(kind) ? bubbles : worn ? WORN : 0,
  });
}
