# Seal

> A friendly note: Seal comes after Eurth's advent calendar, and its launch date isn't set yet. The code is public, the site isn't. Please don't spoil the surprise before it opens.

Seal makes wax seals and official stamps for fictional states, houses and offices: a seal pressed in wax onto the page, a pendant seal hanging from a ribbon, cords or a parchment tag, an ink stamp, or a square East Asian name seal in red paste. It is one of the free worldbuilding tools by [Eurth](https://eurth.org), a worldbuilding and roleplay community since 2004, and will live at seal.eurth.org.

Status: built and passing every check of the handbook of `@eurth/style` 1.12. Waiting on three things that are Stijn's to decide (the launch date, Seal's entry in `tools.json`, and the `seal` section in `@eurth/profile`): see the [roadmap](roadmap.md), which also lists what's next, what each stage added and what's not planned.

## Use

Choose a kind, give the matrix a shape and its rims, write the legend and choose a device: the Eurth yurt, a monogram, a figure from the library, or your nation's arms or flag from its profile file. Choose the wax and press again until the edge is right; switch on "On a document" to see the seal at the foot of a page. Then copy the link (it holds the whole seal, edge and all), download the picture (SVG, PNG or WebP, alone or on its document), copy its description or Markdown, take wikitext for IIWiki, or save your nation's profile file. Nothing is stored in the browser.

## How it works

- A seal is data: kind, shape, rims, legend, device, wax and a seed (`src/seal/model.ts`). Everything else is a function of that data.
- The engine in `src/seal/` is plain TypeScript with no browser or framework in it. One function draws a seal as SVG text; one describes it in words. The site uses the same functions for the maker, the downloads, the example, glossary and guide pages, and the tests.
- **The legend fits itself** (`src/seal/legend.ts`): measured in ems from a table of bold capitals, its size and spacing follow its length, and a long legend takes a second, inner line. It stays real text on a `<textPath>`, with `textLength` set so the fit holds in any font.
- **The wax edge comes from the seed** (`src/seal/edge.ts`): slow waves and a few runs of wax round the matrix, joined by a smooth curve. The same seed always makes the same edge; it never cuts into the matrix or leaves the frame.
- **Flat**: a wax seal is two tones of its wax, never a gradient; an ink stamp is one colour, worn with small gaps from the seed (`src/seal/wear.ts`).
- The guide's worked examples (`src/content/worked.ts`) are what `tests/legend.test.ts` and `tests/edge.test.ts` check the code against.

## Where things live

| What | Where |
| --- | --- |
| The seal, its defaults, and cleaning whatever arrives | `src/seal/model.ts` |
| Matrix shapes, and outlines at any inset | `src/seal/shapes.ts`, `src/seal/geometry.ts` |
| Rims: plain line, beaded, rope, dotted | `src/seal/rims.ts` |
| The legend's fitting | `src/seal/legend.ts` |
| The wax edge and an ink stamp's wear | `src/seal/edge.ts`, `src/seal/wear.ts`, `src/seal/rng.ts` |
| Wax, ink and paste colours | `src/seal/wax.ts` |
| The device: yurt, monogram, figure, arms or flag | `src/seal/device.ts` |
| The figures (generated; see Credits) and their names | `src/seal/charges/`, `src/seal/catalogue.ts` |
| Drawing a seal, alone or on its document | `src/seal/render.ts` |
| A seal in words | `src/seal/describe.ts` |
| The link's compact form (`?s=1.…`) | `src/seal/link.ts` |
| The profile's `seal` section | `src/seal/profile.ts` |
| Markdown and wikitext | `src/seal/exports.ts` |
| Random | `src/seal/random.ts` |
| Examples, glossary, worked examples, diagrams | `src/content/` |
| The maker, and the pressing | `src/ui/Maker.svelte`, `src/ui/press.ts` |
| Every page's frame: the mark and the credits | `src/components/SealPage.astro` |

## Development

Node 22.23 or later (CI runs on Node 26).

```sh
npm install          # then commit package-lock.json
npm run dev          # the site while you work
npm run check        # types
npm run build        # the static site, into dist/
npm test             # the tool's own tests and the suite's checks (they read dist/)
npm run axe          # accessibility: every page, both themes
npm run smoke        # the built site in real Chrome: theme, nothing stored, the pinned name line, offline
npm run preview      # the built site with its real headers (wrangler dev)
npm run images       # icons and the sharing image, after changing the mark
```

The art has scripts of its own (Python 3, no packages):

```sh
python3 -I tools/fetch-art.py   # download the figures from Wikimedia Commons, with their licences
python3 -I tools/charges.py     # turn them into src/seal/charges/
python3 -I tools/mark.py        # write src/assets/mark.svg
```

## Deployment

The site runs as a Cloudflare Worker serving static assets on its custom domain (`wrangler.jsonc`). Until it launches it isn't deployed anywhere: `LAUNCH_AT` holds a placeholder, and CI and the nightly run deploy nothing before that time. To launch: set the date in `LAUNCH_AT` and in `tools.json` in `@eurth/style`, give `.github/workflows/launch.yml` its schedule, and it opens the door at that time; after that, GitHub Actions deploys every push to `main` that passes. Deploying uses the organisation secret `CLOUDFLARE_API_TOKEN`.

## Credits

Seal's mark is Lorc's wax seal from game-icons.net, with the Eurth yurt in its disc. The figures are from Wikimedia Commons: silhouettes by Lorc and Delapouite (CC BY 3.0), the lion by Sodacan (CC BY-SA 3.0) and the eagle by Madboy74 (public domain), all recoloured. They are kept unchanged in `art/commons/`, listed with their authors and licences in [art/commons/README.md](art/commons/README.md), credited in the footer of every page and inside every picture that uses one. A seal with the lion is under CC BY-SA 3.0.

## Licence

The code is Apache 2.0, see [LICENSE](LICENSE). The art is not; see [NOTICE](NOTICE).
