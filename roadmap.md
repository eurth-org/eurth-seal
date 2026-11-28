# Roadmap

Seal (seal.eurth.org) makes wax seals and official stamps for fictional states, houses and offices. One of Eurth's free worldbuilding tools. The brief is in [CLAUDE.md](CLAUDE.md), the plan in [docs/plan.md](docs/plan.md).

Three parts: what comes next, what each release added (newest first), and what's not planned.

## Next

**Pick up here:** the model is done and tested (`src/seal/`, `tests/`: 108 tests). Next is step 3 of the [plan](docs/plan.md): the content (examples, glossary, guide text around the worked examples in `src/content/worked.ts`), then step 4, the site from the starter (`src/tool/` and the starter's pages are still the starter's and go then).

- The examples, the glossary and the guide (step 3).
- The site: config, the mark, the four pages, the maker, the exports and the pressing (step 4).
- All checks passing; README and feedback log (step 5).
- **Waiting on Stijn:** the launch date (`LAUNCH_AT` holds a placeholder), Seal's entry in `tools.json` (pitch "Signed, sealed, delivered"), and the `seal` section in `@eurth/profile`.

## Not planned

- **Deploying before launch:** until its launch date, Seal's site doesn't exist anywhere (handbook, Launch).
- **Figures drawn in code:** crowns, beasts and ships come from Wikimedia Commons under a free licence; only plain shapes are drawn in code.
- **Gradients, glows or shadows for the pressed look:** the suite is flat; the impression comes from two tones of the wax.
