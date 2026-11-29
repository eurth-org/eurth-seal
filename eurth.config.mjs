// What this tool is called and where it lives. Read at build time only: astro.config.mjs, the
// frontmatter of .astro pages, tests and tools/. Never import this from a Svelte component or a
// <script>: it pulls in the list of every Eurth tool, and browser code must not carry that
// (HANDBOOK.md, Launch). Hand the component what it needs as props instead.
import { defineSite } from '@eurth/style/build';
import { faStamp } from '@fortawesome/free-solid-svg-icons';

export const site = defineSite({
  // The subdomain, and the tool's id in @eurth/style's tools.json (not there yet: Stijn decides
  // when Seal is announced and launched).
  id: 'seal',
  name: 'Seal',
  url: 'https://seal.eurth.org',
  // "<Name>: free online <thing> maker for worldbuilders"
  title: 'Seal: free online wax seal maker for worldbuilders',
  description:
    'A free online wax seal and official stamp maker for worldbuilders: press a seal for your nation, house or office, with a legend, arms and wax of your choosing. No account needed.',
  tagline: 'Signed, sealed, delivered',
  pages: [
    { href: '/', label: 'Seal', icon: faStamp },
    { href: '/guide/', label: 'Guide' },
    { href: '/glossary/', label: 'Glossary' },
    { href: '/examples/', label: 'Examples' },
  ],
  repo: 'https://github.com/eurth-org/eurth-seal',
  ogAlt: 'Seal, by Eurth: a seal of red wax with an uneven edge, a darker disc pressed into it, and the Eurth yurt in the disc.',
  sound: true,
  llms: [
    '## What Seal makes',
    '',
    '- Wax seals pressed onto the page, pendant seals on a ribbon, cords or a parchment tag, ink stamps, and square East Asian name seals in red paste.',
    '- A matrix of five shapes (round, oval, pointed oval, shield, square), one or two rims, a legend that fits itself round the rim, and a device: a monogram, a figure, or the nation’s arms or flag from its profile file.',
    '- Every seal lives in its link and in the nation profile file; nothing is stored.',
  ].join('\n'),
});
