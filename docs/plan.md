# Seal: the plan

Written 29 November 2026, after reading the handbook of `@eurth/style` 1.12.1 and its roadmap, the profile schema of `@eurth/profile`, Flagwright (the reference build) and Arms (how Commons art is chosen, kept and credited). Where this plan and the handbook disagree, the handbook wins.

## What is settled by the brief and the handbook

- Astro (static), Svelte 5, TypeScript, Vitest, started from `eurth-style/starter/`. A Cloudflare Worker serving static assets only, `workers_dev: false`, `preview_urls: false`, and **no deploy of any kind before launch**.
- The suite's shell, untouched: header, footer, Deluminator, share window, `RandomButton`, toasts, offline note. Seal is a new tool, so it follows the suite's look in full (tokens, `eu-` classes, AAA contrast, 44px targets); no exemption.
- Nothing stored. A seal lives in its link (`?s=1.…`, versioned, every value clamped) and in the profile file.
- Pages: **Seal** (the maker, `/`), **Guide**, **Glossary**, **Examples**.

## The model (plain TypeScript, `src/seal/`, no page code)

| Module | What it does |
| --- | --- |
| `model.ts` | The `Seal` type, defaults, `clean()` (anything to a safe seal) and `compact()` (only what differs from the defaults). |
| `rng.ts` | A small seeded generator (mulberry32). The same seed always gives the same numbers, on every device. |
| `kinds.ts` | Wax seal, pendant seal (ribbon, cords or parchment tag), ink stamp, square name seal in red paste. What each allows (a name seal is always square; a stamp has no wax). |
| `shapes.ts` | The matrix outlines (round, oval, pointed oval, shield, square), each with its rim paths and the path the legend runs on, starting at the top. |
| `rims.ts` | Plain line, beaded, rope, dotted: plain shapes along a path, one rim or two. |
| `legend.ts` | **Fitting.** From the legend's text and the length of its path: capitals by default, a cross or star before the first word at the top, a font size and letter spacing that follow the length, and a second, inner line when one line would fall below the smallest readable size. Widths come from a table of average advances for `system-ui` capitals, so fitting is the same in a test as in the page. The result is real `<text>` on a `<textPath>`. |
| `edge.ts` | **The wax edge.** From the seed: an uneven closed outline that spills past the matrix by between a least and a most margin, built from a few low-frequency waves plus small drips, smoothed into curves. Never cuts into the matrix, always closes, the same for the same seed. |
| `wear.ts` | The worn look of an ink stamp: small gaps from the seed, as a mask of plain dots and nicks. |
| `wax.ts` | Wax colours (red, green, black, blue, natural beeswax, gold, white) and ink colours, each as two tones (the spread wax and the pressed field), carried as data: colour is the subject here, as the handbook allows. Pairs checked for a 3:1 contrast between tones so the impression reads. |
| `device.ts` | What sits in the middle: a monogram (one to three letters, real text), the nation's arms or flag from the profile, a charge from the library, or nothing. |
| `charges/` | Generated from `art/commons/` by `tools/charges.py`, as Arms does with its beasts: paths only, one fill role, nothing else survives. |
| `render.ts` | The SVG: on a clear ground, or at the foot of a document (a few ruled lines and a signature line). Flat: the pressed look is two tones of the wax, never gradients, glows or shadows. The credit line goes inside every picture that uses Commons art. |
| `describe.ts` | The seal in words, for `alt`, Copy description and Markdown: kind, shape, wax, rims, legend and device. |
| `link.ts` | `?s=1.…` read and written, with a test of real links so version 1 links open forever. |
| `profile.ts` | Reads `identity` and `arms`/`flag` (to start the legend as "SEAL OF" and the nation's name, and the device as its arms if it has any); writes the `seal` section and nothing else. |
| `wikitext.ts` | For IIWiki: built once Stijn says which infobox fields exist (see questions). |
| `random.ts` | A good-looking random seal for Random. |
| `easter.ts` | "SEAL OF APPROVAL" gets the toast "Approved. Somewhere, a seal claps." |

Tests (Vitest) for every module. The legend's fitting and the wax edge are tested against the worked examples printed in the guide, so the guide and the code can't drift apart.

### Arms and flags from a profile

A profile's SVG only ever goes in an `<img>` in the page (`svgDataUrl()`). In the seal's SVG it goes in an `<image>` (which runs no script either), clipped to the field and turned into the wax's raised tone with a flat colour filter (luminance to alpha, then one flat fill), so full-colour arms read as pressed into wax. No gradient, glow or shadow is involved.

### The East Asian name seal

Square, red paste, one to four characters set in a grid read top to bottom, right to left; either red characters on a clear ground (zhuwen) or clear characters on red (baiwen). Real text in the device's own fonts, so Chinese, Japanese and Korean characters show where the device has them, and the guide says so.

## The art

- **The tool's mark:** Lorc's "Wax-seal - Lorc - game-icons.svg" (CC BY 3.0, on Commons) in red, with the Eurth yurt as it is (`@eurth/style/assets/eurth-yurt.svg`, never redrawn) in a darker disc where the icon has its crown. Lorc credited in the footer.
- **Charges, from Wikimedia Commons only, public domain, CC0, CC BY or CC BY-SA, never NC or ND:**
  - lion and eagle: the same files and credits as Arms (Sodacan, CC BY-SA 3.0; Madboy74, public domain). A seal with a lion is shared alike, and the maker says so beside the downloads, as Arms does.
  - crown, tower, castle, key, tree, anchor, fleur-de-lys, ship and a few more: game-icons.net silhouettes on Commons (Lorc and Delapouite, CC BY 3.0). They are one-tone silhouettes, which is what a matrix cuts.
  - Plain shapes (star, rings, beads, the cross before the legend) are drawn in code.
- Originals kept unchanged in `art/commons/`, with `art/commons/README.md` holding the table of file, author, licence and source, and a `NOTICE` file, as in Arms. Credited in the footer ("With thanks") and inside exported pictures.

## The maker page

Cards with headings and icons, as the handbook asks: 1 Kind, 2 Matrix (shape and rims), 3 Legend, 4 Device, 5 Wax (colour, Press again). The result side: the seal (with the switch "On a document"), its downloads ("Download as": SVG, PNG, WebP, for the seal alone and on its document), then **Save & share** (Copy link, Share, Copy picture, Copy description, Copy Markdown, Load profile, Save profile) and **Export** (Markdown, wikitext for IIWiki).

**Signature touch:** on Press again the matrix comes down, the wax spreads to its new edge and the matrix lifts, with a soft thud if sound is on (`playTones`, `site.sound`). With reduced motion (`calm()`), nothing moves: the new seal simply appears.

## The written pages

- **Guide**, one page with a contents list, each section with pictures the tool draws itself and sources: what a seal is for (proof and closure); great seals, privy seals and signets; matrix and impression; applied and pendant seals; what wax colours meant in different chanceries; how legends are worded; lead and gold bullae; name seals in East Asia; modern state seals, rubber stamps and embossers; how to describe a seal in words; and the worked examples of fitting and edges.
- **Glossary**: every term the maker and the guide use, each a card with an anchor and a small picture where one helps.
- **Examples**: about 18 seals for fictional states, houses and offices, each opening in the maker.

## Order of work (one commit and push per finished step)

1. Plan and roadmap (this).
2. Model modules and tests: rng, model, link, shapes, rims, legend fitting, edge, wear, wax, render, describe, profile, random, easter.
3. Content and data: charges from Commons with their credit table, examples, glossary, guide text with the worked examples.
4. The site from the starter: config, mark, pages, the maker, exports, the pressing.
5. `npm run check`, `build`, `test`, `axe`, `smoke` all passing; README, roadmap and feedback log up to date.

## Not for me to decide (asked, and answered on 29 November 2026)

- **The launch date:** not decided. Stijn: build it now, keep it out of the announcement, and he decides once he sees how it turns out. So `LAUNCH_AT` holds a placeholder far in the future (`2027-12-31T00:00:00+01:00`), the launch workflow has no schedule (by hand only), and nothing deploys.
- **Seal's entry in `tools.json`:** not added yet (it would announce the tool). When it is: id `seal`, name "Seal", address https://seal.eurth.org, pitch **"Signed, sealed, delivered"**, and the launch date above. The suite's Launch check compares `LAUNCH_AT` with that entry, so it can't pass until then.
- **The `seal` section in `@eurth/profile`:** fields agreed: `link`, `summary`, `updated`, `svg`, `kind`, `shape`, `rims`, `legend`, `device`, `wax`, `seed`. Adding it to that repository is Stijn's to approve; until it is there, Seal writes `seal` as an unknown section, which the library keeps untouched.
- **IIWiki:** no infobox field for a seal, so the wikitext export is a plain file link with a caption: `[[File:<Nation> seal.svg|thumb|<description>]]`.
