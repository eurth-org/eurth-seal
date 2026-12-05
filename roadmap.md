# Roadmap

Seal (seal.eurth.org) makes wax seals and official stamps for fictional states, houses and offices. One of Eurth's free worldbuilding tools. The brief is in [CLAUDE.md](CLAUDE.md), the plan in [docs/plan.md](docs/plan.md), points from reviews in the [feedback log](docs/feedback-log.md).

Three parts: what comes next, what each stage added (newest first), and what's not planned.

## Next

**Pick up here:** Seal is live at seal.eurth.org since 5 December 2026. What is left:

- **Link Arms from the Device card once it opens (10 December 2026):** the note under Arms names the tool that makes them only once `launchedTools()` says it has launched, at build time. The nightly build deploys only when a package changed, so the first push or package update after 10 December brings the link; check it then.
- **Watch and hear the seal pop up, with sound on** (SEAL-08): checked frame by frame with its animations paused, and the bark checked by script on the built site (it plays to the end with sound on, not at all with sound off), not yet by eye and ear, nor in Safari.
- **Check the pressing by eye** in a visible browser window, with sound on: it was checked by script in a hidden pane (the die comes down, the wax spreads, the die lifts and is removed), where frames run slowly.
- **Safari and Firefox, by hand:** checked in Chrome only. Look at the legend on its `textPath` (Safari's `textLength` handling) and at arms pressed in through the SVG filter.

## 5 December 2026: Stijn's second look

- **Wear for the name seal and the ink stamp:** the slider is in all four kinds now: Bubbles and wear for wax, Wear for ink and paste, where it replaces the Worn tick box. A stamp or name seal starts at 50, the usual wear, drawn exactly as before (`WORN`, `wearGaps()` in `src/seal/wear.ts`, checked against a frozen copy of the old code in `tests/fixtures/`); less keeps fewer of the same gaps, more adds blotches and nicks from streams of their own, so turning it up never moves a gap. Links are version 2: `b` is one amount for every kind, and `o` (worn) is gone. Version 1 links read as they did: a stamp or name seal is worn (50) unless `o` was 0, whatever its `b`. Switching between wax and ink or paste moves an untouched amount to the new kind's start.
- **The box spins as you type:** a number past the top is kept, said and spun at once, without waiting for Enter or leaving the box (it only acted on `change` before, so typing 250 and looking did nothing). The same in Flagwright's slider boxes.
- **The seal that pops up, drawn from the front:** Stijn asked for a seal facing you, eyes squinting, like his picture, in place of the heraldic one in profile; drawn in plain shapes in `SealPeek.svelte` (an exception to "don't draw figures in code", at his request), a harbour seal with mottling and ear holes. The water is now an oval that opens small and stretches wide; the seal rises, looks one way and the other with a squeeze of the eyes, and dips under; the oval closes and fades in three ripples. 3.6 seconds, ripples included; for reduced motion the seal shows still above the water.

- **The seal barks in Stijn's own voice:** recorded for Seal and kept as it was in `art/sounds/` (with how the short file is made); `src/assets/seal-bark.mp3` is the two barks, levelled, 18 KB, behind a second of quiet so the bark lands as the seal is up while still starting on the click that chose it (Safari plays sound only then). Only with sound on. It replaces the synthesised bark. Not the Seabert cartoon's sound, which is copyrighted, found or recorded off a screen.

## 5 December 2026: Nosrama's test

Tickets SEAL-01 to SEAL-10 from Nosrama's test in a Discord DM the day Seal launched (feedback log, 8 onwards).

- **Legends turn corners (SEAL-01):** on a square, a shield and a pointed oval the legend's baseline is rounded off at every corner, starting 1.5 ems before it (`ROUNDING`, `baseline()` in `src/seal/legend.ts`, `roundCorners()` in `geometry.ts`), so the letters lean into the corner one by one. "I MAD | E THIS" now reads "I MADE THIS". The rims keep their own corners; the legend stays real text. Tested: nowhere does the baseline turn more than 15° in a fifth of an em, on any shape, on one line or two. The vesica's worked example in the guide shrinks a little (16.03 to 15.85), as its baseline is shorter without the points.
- **The seal stays in view on a phone (SEAL-02):** below 800px wide the seal sits at the top of the screen, under the suite's pinned header, beside its buttons, while the settings scroll by (`position: sticky` on a flex column, as a grid item would only stick within its row). It folds away to a bar (Hide / Show the seal, `aria-expanded`). On a screen under 560px high (a phone on its side, or the page zoomed to 400%) it scrolls with the page instead, so it never covers the settings (WCAG 1.4.10), and the page's scroll padding takes its height in, so a control reached with Tab never hides under it (2.4.12). Checked at 390 by 844: the seal is on screen at every one of 148 control steps across the four kinds; axe in both themes with the seal folded, each kind, and Flag without a profile: no findings.
- **The seal stays in view on a wide screen too:** from 801px wide the seal sits sticky beside the settings, and the downloads, Save & share and Export follow the settings in the left column; on a screen under 560px high it scrolls with the page.
- **Press again by the seal (SEAL-05):** the button moved from the Wax card to beside the seal, with what it does in a few words ("A new edge for the wax", or new wear for ink and paste). The Wax card keeps the seed and points to it.
- **Arms and Flag say what to do next (SEAL-04):** they are no longer switched off without a profile. Picking one shows a note right there: where arms and flags come from (the profile file), Load profile, Try Calderwyn (the sample nation from `@eurth/profile`, fetched only when asked for, keeping the choice of arms or flag), the tool that makes that part once it has launched (Flagwright for flags; decided at build time with `launchedTools()`), and the list of Eurth tools. The sample is Seal's own copy, written at build time (`src/pages/sample/calderwyn.eurth.json.ts`): Calderwyn's names, flag and arms, with links kept only to tools that have launched.
- **Bubbles and wear (SEAL-06, SEAL-07):** a slider in the Wax card, from 0 (clean, as every seal was before, so old links look the same) to 100. The seed places air bubbles in the spilled wax (dots and small rings in the pressed tone), pits in the pressed field (specks in the wax tone) and worn spots on the raised rims, letters and device (cut out with a mask): only the wax's two tones, and never a change to the edge. In the link as `b`; the profile keeps it through the section's `link`, so no ninth `seal` field was needed. Random gives some to two seals in five. The description says it, the guide shows it at 0, 40 and 100, and the glossary has the term. `src/seal/bubbles.ts`, tested in `tests/bubbles.test.ts`. Pressing hides the bubbles in the spilled wax until it has spread.
- **The number box keeps to the slider (SEAL-03, SEAL-09, SEAL-10):** Seal had no number boxes before; the one beside Bubbles and wear keeps a typed number within 0 to 100, says so ("Bubbles and wear: 100 at most, so it's 100 now."), and does one full spin, not for reduced motion. "Nice." at 69 comes from the suite's `niceWatcher`. The sun's 48 rays and the stripe width under 0.5 that Nosrama found were in Flagwright: fixed there the same day.
- **The seal, the animal (SEAL-08):** a new figure among the beasts, a true seal (no ear flaps, unlike a sea lion) from the arms of Kuivaniemi, Finland (Tomia after Kaj Kajander, public domain). `tools/fetch-art.py` can now fetch one id (`seal`); `tools/charges.py` takes only the seal from the arms (`SKIP`: the field and the wavy edge), reads polygons, and crops to the figure (`CROP`). Credited in the footer, in the art table and inside every picture. The easter egg: choosing it brings a little water up at the foot of the screen, the seal's head pops up out of it, squinting, looks about and goes back down (`src/ui/SealPeek.svelte`, 2.4 seconds, no flashing, hidden from screen readers), with a short bark if sound is on. For reduced motion the seal shows still above the water for a moment. Not for a seal that arrives in a link. SEAL OF APPROVAL still gets its toast.

## 5 December 2026: launched

- **Live at seal.eurth.org,** on Stijn's "Push to live", three weeks before the Boxing Day date set on 2 December (feedback log, 7). `LAUNCH_AT` and `tools.json` in `@eurth/style` 1.15.3 both say 5 December 2026, 00:00 Brussels time; the launch workflow is gone, since CI now deploys every passing push to `main`. The hub lists it the same day: its `seal` section, its mark and its first release (eurth-tools).

## 2 December 2026: in the suite's packages

- **`@eurth/style` 1.14.0** lists Seal in `tools.json` (id `seal`, seal.eurth.org, "Signed, sealed, delivered", no door, launch the same placeholder as `LAUNCH_AT`), so the suite's launch check now compares the two. **`@eurth/profile` 1.1.0** has the `seal` section with all eight agreed fields; Seal's section is typed from it. Both released 2 December 2026, merged on Stijn's word; then **1.1.1**, which exports the `Seal` type by name, and Seal imports it from there.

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
