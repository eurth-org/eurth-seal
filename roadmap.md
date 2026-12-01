# Roadmap

Seal (seal.eurth.org) makes wax seals and official stamps for fictional states, houses and offices. One of Eurth's free worldbuilding tools. The brief is in [CLAUDE.md](CLAUDE.md), the plan in [docs/plan.md](docs/plan.md), points from reviews in the [feedback log](docs/feedback-log.md).

Three parts: what comes next, what each stage added (newest first), and what's not planned.

## Next

**Pick up here:** every step of the brief is built, and `npm run check`, `build`, `test` (196 tests), `axe` and `smoke` pass. What is left is Stijn's to decide, then the launch:

- **Waiting on Stijn: the launch date.** He decides once he has seen Seal (29 November 2026). Then put it in `LAUNCH_AT` (now a placeholder, `2027-12-31T00:00:00+01:00`, so nothing deploys) and give `.github/workflows/launch.yml` its schedule: 22:30 UTC on the evening before.
- **Waiting on Stijn: merge and tag `@eurth/style` 1.14.0**, with Seal's entry in `tools.json`: [eurth-org/eurth-style#5](https://github.com/eurth-org/eurth-style/pull/5) has id `seal`, address https://seal.eurth.org, pitch "Signed, sealed, delivered", no door, and the same placeholder launch as `LAUNCH_AT`, so no site shows Seal. Its last commit is the release (version, roadmap); every check of the release steps passes (1 December 2026). Merge it, then push the tag `v1.14.0` on `main`; the release workflow does the rest. Once released, Seal's own test compares the two dates; change both together when the date is set.
- **Waiting on Stijn: merge and tag `@eurth/profile` 1.1.0**, with the `seal` section: [eurth-org/eurth-profile#6](https://github.com/eurth-org/eurth-profile/pull/6). Its last commit is the release (version, lockfile, roadmap; the rank fields go out with it); 300 tests pass. It keeps all eight agreed fields, with a test exception to the repository's rule of six (1 December 2026). Merge it, push the tag `v1.1.0` on `main` and publish the release. Then update `@eurth/profile` here and type the section from its types instead of `SealSection`. At launch, the hub's own `src/data/sections.json` in eurth-tools needs a `seal` line too. Fields agreed: `link`, `summary`, `updated`, `svg`, `kind`, `shape`, `rims`, `legend`, `device` (`type`, and `letters` or `charge`), `wax` (a wax, an ink, or `paste`) and `seed`. Until then Seal writes `seal` as an unknown section, which the library keeps.
- **Check the pressing by eye** in a visible browser window, with sound on: it was checked by script in a hidden pane (the die comes down, the wax spreads, the die lifts and is removed), where frames run slowly.
- **Safari and Firefox, by hand:** checked in Chrome only. Safari refuses a local http address (HTTPS only), so it couldn't be driven from here. Look at the legend on its `textPath` (Safari's `textLength` handling) and at arms pressed in through the SVG filter.

## 29 November 2026: built (0.1.0, not launched)

- **The model** (`src/seal/`): five matrix shapes; one or two rims (plain line, beaded, rope, dotted); a legend that fits itself, in one line or two, starting at the top after a cross or a star, as real text; a wax edge from a seed, and Press again for a new one; the worn look of a stamp; wax in seven colours, five inks and red paste, each wax as two tones; the device (the yurt, a monogram, a figure, the nation's arms or flag); the seal alone or on a document; the description in words; the link (`?s=1.…`); the profile's `seal` section; Markdown; wikitext for IIWiki as a file link with a caption (IIWiki has no seal field in its infobox).
- **Kinds:** wax seals, pendant seals on a ribbon, cords or a parchment tag, ink stamps, and square name seals in red paste, carved in relief or intaglio, read top to bottom and right to left.
- **The figures:** twenty-one from Wikimedia Commons (game-icons silhouettes by Lorc and Delapouite, CC BY 3.0; Arms' lion by Sodacan, CC BY-SA 3.0, and eagle by Madboy74, public domain), kept unchanged in `art/commons/` with their table, turned into modules by `tools/charges.py`, and credited in the footer and inside every picture; and a star drawn in code.
- **The site:** the maker in five cards, the seal with its downloads (SVG, PNG and WebP, alone and on its document), Save & share with the profile file, and Export. The guide (eleven sections, diagrams and pictures drawn by the tool, worked examples, sources), the glossary (38 terms) and 18 examples.
- **The mark:** Lorc's wax seal in red with the Eurth yurt in a darker disc where the icon has its crown (`tools/mark.py`); the favicon, icons and sharing image from it.
- **Delight:** Press again brings the die down, spreads the wax to its new edge with a soft thud, and lifts the die; nothing moves for reduced motion. A legend that reads SEAL OF APPROVAL gets "Approved. Somewhere, a seal claps."
- **Checked after the build (1 December 2026):** Lighthouse's first run on `main` passed every assertion (accessibility, best practices and SEO 100, performance at least 95, Core Web Vitals good). The figure picker, the pendant, the name seal and the stamp, run through axe in both themes at 1280 and 375px: no findings beyond the brand pair, no target under 44px, no sideways scroll.
- **Tests:** 196, with the guide's worked examples for the legend's fitting and the wax edge, real version 1 links that must keep opening, and the licences of the art.

## Not planned

- **Deploying before launch:** until its launch date, Seal's site doesn't exist anywhere (handbook, Launch).
- **Figures drawn in code:** crowns, beasts and ships come from Wikimedia Commons under a free licence; only plain shapes are drawn in code.
- **Art under a non-commercial or no-derivatives licence:** `tools/fetch-art.py` refuses it.
- **Gradients, glows or shadows for the pressed look:** the suite is flat; the impression comes from two tones of the wax.
- **Seal script for name seals:** characters show in the device's own fonts; no font is downloaded.
- **Browser storage or accounts:** nothing is stored; a seal lives in its link and in the profile file.
