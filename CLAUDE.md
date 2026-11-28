You're building Seal (seal.eurth.org), wax seals and official stamps for fictional states, houses and offices, one of Eurth's free worldbuilding tools. Eurth (eurth.org) is a worldbuilding and roleplay community since 2004. The attached repo is eurth-org/eurth-seal.

Working order:
1. Save this brief as CLAUDE.md.
2. If the repo named above doesn't exist on GitHub yet, create it as a public, empty repo in eurth-org with the gh CLI and connect this folder; if you can't, ask me.
3. Read HANDBOOK.md in github.com/eurth-org/eurth-style and its roadmap, and the profile schema in github.com/eurth-org/eurth-profile. Look at github.com/eurth-org/eurth-flag, the reference build, and at github.com/eurth-org/eurth-arms for how free art from Wikimedia Commons is chosen, kept and credited. Write the plan and show it to me before you build.
4. Build the tool's core logic as plain TypeScript modules with thorough tests, and its content and data (guide text, presets, examples, the charge library with its credits).
5. Start the site from the @eurth/style starter template and carry on to the end of this brief.
6. Commit and push after every finished step, and keep roadmap.md up to date with exactly where to pick up, so a new session can continue if this one stops.

The handbook wins over this brief on everything shared.

Seal is not behind a door of the 2026 advent calendar; it comes after it. Three things are not yours to decide or change, so ask me: its launch date; its entry in `tools.json` in @eurth/style (name, address, pitch, launch); and its "seal" section in @eurth/profile. Until it has launched, deploy it nowhere.

Starting picture: a blob of red wax with an uneven edge, a darker round disc pressed into it, and the Eurth yurt in the disc. That is also the tool's own mark: Lorc's wax seal from game-icons.net (CC BY 3.0; on Wikimedia Commons as "Wax-seal - Lorc - game-icons.svg") in red, with the yurt as it is in a darker disc where the icon has its crown. Credit Lorc in the footer.

Pages: Seal, Guide, Glossary, Examples.

The seal, v1
- Kinds: a wax seal pressed onto the page; a pendant seal hanging from a ribbon, cords or a parchment tag; an ink stamp; and a square name seal in red paste, as used in East Asia.
- The matrix (what is pressed in): its shape (round, oval, pointed oval, shield, square), one or two rims (plain line, beaded, rope, dotted), a legend, and a device in the middle.
- The legend: text that runs round the rim, starting at the top after a small cross or star. It fits itself: size and spacing follow the length, and a long legend takes a second, inner line. Capitals by default. It stays real text in the SVG.
- The device: a monogram of one to three letters; the nation's arms or flag, read from its profile file; or a charge from a small library (crown, lion, eagle, ship, tower, key, tree, star and the like).
- The wax: its colour (red, green, black, blue, natural beeswax, gold, white; a tool whose subject is colour may carry those as data) and an uneven edge that spills past the matrix, made from a seed. "Press again" makes a new edge; the same seed always makes the same seal.
- Flat, as the handbook asks: the pressed look comes from two tones of the wax colour, never from gradients, glows or shadows. An ink stamp is one colour, with an optional worn look made of small gaps, also from the seed.
- On the page: a switch shows the seal at the foot of a document, with a few ruled lines and a signature line, so the user sees it in use.
- With a profile loaded, the legend starts as "SEAL OF" and the nation's name, and the device as its arms if it has any.

Figurative art (crowns, beasts, ships) comes from Wikimedia Commons under a free licence: public domain, CC0, CC BY or CC BY-SA, never NC or ND. Keep the originals and a table of file, author and licence in the repo; credit them in the footer and inside exported pictures. Don't draw figures in code; plain shapes (rings, beads, stars) are fine. If Arms already has a charge you need, use the same file and credit.

Saving and re-import: a seal fits in the link; any seal saves and loads as the profile file, and that file is how a seal comes back for editing.

Wiki export: wikitext for IIWiki. Before building it, ask me which infobox fields IIWiki has for a seal (Wikipedia's Infobox country has image_coat, symbol_type and other_symbol) and build for those; if none exist, export a plain file link with a caption.

Guide: what a seal is for (to prove a document is real, and to close it); great seals, privy seals and signets; matrix and impression; applied and pendant seals; what the colour of the wax meant in different chanceries; how legends are worded; lead and gold bullae; name seals in East Asia; modern state seals, rubber stamps and embossers; how to describe a seal in words. With diagrams and sources.

Profile section "seal": kind, shape, rims, legend, device, wax colour and the seed.

Exports: SVG, PNG and WebP of the seal on a clear ground, and of the seal on its document; wikitext; Copy description (the seal in words: its shape, wax, legend and device).

Signature touch: pressing. On "Press again" the matrix comes down, the wax spreads to its new edge and the matrix lifts, with a soft thud if sound is on. Nothing moves for reduced motion. Easter egg: a legend that reads "SEAL OF APPROVAL" gets the toast "Approved. Somewhere, a seal claps."

Done when the handbook's checklist passes, and the legend's fitting and the wax edge are unit-tested against the guide's worked examples.
