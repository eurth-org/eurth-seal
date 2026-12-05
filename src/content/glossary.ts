/**
 * The glossary: every term the maker and the guide use, each with an anchor to link to, and a
 * small seal where a picture helps. The pictures are drawn by the tool's own code at build time.
 */
import { cleanSeal, type Seal } from '../seal/model';

export interface Term {
  id: string;
  term: string;
  definition: string;
  /** A language the term is in, for `lang`, if it isn't English. */
  lang?: string;
  art?: Seal;
}

const seal = (value: Partial<Seal>): Seal => cleanSeal(value);

const LIST: Term[] = [
  { id: 'applied-seal', term: 'Applied seal', definition: 'A seal pressed onto the face of the document itself, rather than hanging from it. Also called a seal en placard. In Seal, a wax seal.', art: seal({ legend: 'Applied', device: 'charge', charge: 'crown', seed: 31, onDocument: true }) },
  { id: 'baiwen', term: 'Baiwen', lang: 'zh-Latn', definition: '白文, “white characters”: a name seal whose characters are cut into the stone, so they print as bare paper inside the red. Intaglio, or yin.', art: seal({ kind: 'name', chars: '信', carve: 'intaglio', seed: 4 }) },
  { id: 'bubbles', term: 'Bubbles and wear', definition: 'Air caught in the wax as it was poured, and spots worn off the raised rims and letters over the years; in ink and paste, the gaps where it didn’t take. In Seal a slider sets how many, from none to 100 (Wear, for an ink stamp or a name seal, starts at 50), and the seed decides where: the same seed always puts them in the same places.' },
  { id: 'bulla', term: 'Bulla', definition: 'A seal of metal, lead or gold, struck right through on the cord that hangs it, rather than pressed into wax. Popes sealed in lead, which is why their letters are called bulls; Byzantine emperors in gold, for their grandest grants.' },
  { id: 'chop', term: 'Chop', definition: 'The usual English word for an East Asian seal or the mark it leaves. It came into English through the old East India trade, from the Hindi word for a stamp.' },
  { id: 'counterseal', term: 'Counterseal', definition: 'A smaller seal pressed into the back of a wax seal, to show that the person who held it agreed too, and to make the impression harder to fake.' },
  { id: 'device', term: 'Device', definition: 'What sits in the middle of a seal: a portrait, arms, a figure, a monogram. Seal offers the Eurth yurt, a monogram, a figure from its library, or the nation’s arms or flag from its profile.', art: seal({ legend: 'Device', device: 'charge', charge: 'stag', wax: 'green', seed: 12 }) },
  { id: 'double-sided-seal', term: 'Double-sided seal', definition: 'A pendant seal pressed between two matrices at once, with a picture on each face: the obverse and the reverse. The great seals of England were made so.' },
  { id: 'embosser', term: 'Embosser', definition: 'A press with two dies that raises a seal in the paper itself, with no wax or ink: a dry seal. Notaries, companies and many states still use one.' },
  { id: 'great-seal', term: 'Great seal', definition: 'A state’s chief seal, used on its most solemn acts: laws, treaties, charters, commissions. In England it was kept by the Lord Chancellor.', art: seal({ legend: 'The Great Seal of the Republic of Vantmoor', rims: ['beaded', 'line'], device: 'charge', charge: 'sun', seed: 1848 }) },
  { id: 'hanko', term: 'Hanko', lang: 'ja-Latn', definition: 'The Japanese name seal, also called inkan. A registered one, the jitsuin, signs contracts, house purchases and other binding papers.' },
  { id: 'impression', term: 'Impression', definition: 'What a matrix leaves in wax, paste or paper. Seal draws impressions: what you see is the wax, not the matrix.' },
  { id: 'initial-cross', term: 'Initial cross', definition: 'The small cross that stands at the top of a legend, before its first word, marking where to start reading. Seal offers a cross, a star, or nothing.', art: seal({ legend: 'Sigillum', mark: 'cross', device: 'none', seed: 9 }) },
  { id: 'intaglio', term: 'Intaglio', definition: 'Cut into a surface. A matrix is cut in intaglio and in mirror image, so that its impression stands out in relief and reads the right way round.' },
  { id: 'legend', term: 'Legend', definition: 'The words that run round the rim of a seal, usually naming whose seal it is. In Seal it fits itself: its size and spacing follow its length, and a long one takes a second, inner line.', art: seal({ legend: 'Sigillum Commune Civitatis Hesperwicensis et Omnium Insularum Eiusdem', device: 'charge', charge: 'castle', seed: 5 }) },
  { id: 'letters-close', term: 'Letters close', definition: 'Letters folded and sealed shut, for one reader: the seal had to be broken to read them.' },
  { id: 'letters-patent', term: 'Letters patent', definition: 'Open letters, meant to be shown to anyone, with the seal hanging at the foot: grants, appointments, titles.' },
  { id: 'matrix', term: 'Matrix', definition: 'The engraved object a seal is pressed with: a die of metal or stone, a ring, a handled stamp. Its plural is matrices.' },
  { id: 'monogram', term: 'Monogram', definition: 'One to three letters standing for a name, set together as a device: a ruler’s cipher, an office’s initials.', art: seal({ legend: 'Privy Seal of Calderwyn', mark: 'star', device: 'monogram', letters: 'CR', seed: 77 }) },
  { id: 'name-seal', term: 'Name seal', definition: 'The East Asian seal: a small square of stone, wood or horn carved with a name in seal script, printed in red paste. It is used as a signature is used in Europe.', art: seal({ kind: 'name', chars: '永安', seed: 618 }) },
  { id: 'obverse', term: 'Obverse', definition: 'The front, chief face of a seal or coin. The other is the reverse.' },
  { id: 'pendant-seal', term: 'Pendant seal', definition: 'A seal that hangs from the document on a tag of parchment, on silk cords or on a ribbon, rather than being pressed onto it.', art: seal({ kind: 'pendant', hang: 'cords', legend: 'Pendant', device: 'charge', charge: 'crown', wax: 'green', seed: 1215 }) },
  { id: 'plica', term: 'Plica', definition: 'The foot of a charter, folded up to make a double thickness of parchment for the tag or cords of a pendant seal to pass through.' },
  { id: 'pointed-oval', term: 'Pointed oval', definition: 'A seal shaped like two arcs meeting in a point at the top and the bottom: the vesica. Bishops, abbeys, colleges and noblewomen used it.', art: seal({ shape: 'vesica', legend: 'Sigillum Abbatis', device: 'charge', charge: 'key', wax: 'beeswax', seed: 1130 }) },
  { id: 'privy-seal', term: 'Privy seal', definition: 'A ruler’s personal seal, smaller than the great seal and kept closer: for letters, and to order the great seal’s use.' },
  { id: 'relief', term: 'Relief', definition: 'Standing up from a surface. A wax impression shows its legend and device in relief, because the matrix was cut in intaglio.' },
  { id: 'reverse', term: 'Reverse', definition: 'The back face of a double-sided seal, often with a second picture or a counterseal.' },
  { id: 'rim', term: 'Rim', definition: 'The border of a seal. Seal gives each one or two: a plain line, beads, a rope or a row of dots, the outer one at the edge and the inner one between the legend and the device.', art: seal({ legend: 'Rims', rims: ['rope', 'beaded'], device: 'none', wax: 'blue', seed: 3 }) },
  { id: 'rubber-stamp', term: 'Rubber stamp', definition: 'A stamp with a face of vulcanised rubber, inked on a pad: the office seal of the last century and a half. To rubber-stamp something is to approve it without looking.', art: seal({ kind: 'stamp', legend: 'Approved', device: 'monogram', letters: 'OK', ink: 'violet', seed: 8 }) },
  { id: 'seal', term: 'Seal', definition: 'A mark pressed into wax, paste or paper by an engraved matrix, to show that a document is genuine and whose it is, or to close it. Also the matrix itself.' },
  { id: 'seal-paste', term: 'Seal paste', definition: 'The red paste an East Asian seal is printed with: ground cinnabar mixed with oil and fibres of silk or moxa.' },
  { id: 'seal-script', term: 'Seal script', definition: 'An old style of Chinese writing, standardised in the third century BC, kept long after for seals: hence its name.' },
  { id: 'sealing-wax', term: 'Sealing wax', definition: 'Beeswax, at first with resin and a colour mixed in; from the sixteenth century, harder mixtures of shellac and resin. It softens in a flame and sets as it cools.', art: seal({ legend: 'Wax', device: 'none', wax: 'gold', seed: 42 }) },
  { id: 'sigillography', term: 'Sigillography', definition: 'The study of seals: who used them, how they were made, and what they tell us. Also called sphragistics.' },
  { id: 'signet', term: 'Signet', definition: 'The smallest of a ruler’s seals, often set in a ring and kept by the ruler or a secretary: for private letters and quick orders.' },
  { id: 'stamp', term: 'Ink stamp', definition: 'A seal printed in ink rather than pressed into wax. In Seal it is one colour, with as much wear as you like, placed by the seed.' },
  { id: 'tag', term: 'Tag', definition: 'A strip of parchment a pendant seal hangs from. A single tag (simple queue) is cut from the foot of the document; a double tag (double queue) passes through it.' },
  { id: 'wax-edge', term: 'Wax edge', definition: 'The uneven edge of the wax where it spilled past the matrix. In Seal it comes from the seed: Press again makes a new one, and the same seed always makes the same edge.' },
  { id: 'zhuwen', term: 'Zhuwen', lang: 'zh-Latn', definition: '朱文, “red characters”: a name seal whose characters stand up from the stone, so they print in red on the bare paper. Relief, or yang.', art: seal({ kind: 'name', chars: '和', carve: 'relief', seed: 5 }) },
];

/** Every term, in alphabetical order. */
export const TERMS: readonly Term[] = LIST.sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()));
