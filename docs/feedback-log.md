# Feedback log

Every numbered point from the reviews, and the release that did it. The releases themselves are in [roadmap.md](../roadmap.md).

| # | Asked for | Done |
| --- | --- | --- |
| 1 | The starting picture, from the mock-up board ("Signed and sealed"): red wax with an uneven edge, a darker disc, the yurt in it (Stijn, 29 November 2026). | 0.1.0: the starting seal and the mark. The mock-up is kept in `docs/mockup-signed-and-sealed.png`. |
| 2 | Build now, keep Seal out of the announcement, launch date later (Stijn, 29 November 2026). | 0.1.0: placeholder `LAUNCH_AT`, no launch schedule, not in `tools.json`. |
| 3 | Pitch "Signed, sealed, delivered" (Stijn, 29 November 2026). | 0.1.0: the tagline; the pitch for `tools.json` when Seal is added. |
| 4 | The `seal` profile section with `svg` (Stijn, 29 November 2026). | 0.1.0: written by Seal; the schema change to `@eurth/profile` waits for Stijn. |
| 5 | IIWiki has no seal field: a plain file link with a caption (Stijn, 29 November 2026). | 0.1.0: the wikitext export. |
| 6 | "Launch perhaps on boxing day, as a late follow-up present to the advent calendar." (Stijn, 2 December 2026) | `LAUNCH_AT` 2026-12-26T00:00:00+01:00 and the launch schedule; the same time in `tools.json` in `@eurth/style` 1.15.1. |
| 7 | "Push to live": launch now rather than on Boxing Day (Stijn, 5 December 2026). | Launched 5 December 2026: `LAUNCH_AT` and `tools.json` in `@eurth/style` 1.15.3; the launch workflow removed. |
| 8 | SEAL-01: on a square seal the legend broke at each corner ("I MAD \| E THIS SEAL USIN \| G"); the letters should turn through the corners, "angling as it goes" (Nosrama, 5 December 2026). | The legend's baseline rounds every corner of a square, a shield and a pointed oval. |
| 9 | SEAL-02: on a phone the seal scrolls away while you change settings (Stijn and Nosrama, 5 December 2026). | The seal stays at the top of a phone's screen, folds away, and steps aside on short screens. |
| 10 | SEAL-04: Arms and Flag with "Load a profile to press in your nation's arms or flag" read as "coming soon" (Nosrama, 5 December 2026). | Picking them shows what to do next: Load profile, Try Calderwyn, and where to make one. |
| 11 | SEAL-05: on a phone "Press again" was hard to find (Stijn and Nosrama, 5 December 2026). | Press again sits beside the seal, saying what it does. |
| 12 | SEAL-06 and SEAL-07: bubbles, pits and wear in the wax from the seed, with one slider from 0 (Nosrama, 5 December 2026). | Bubbles and wear, 0 to 100, in the link; no new profile field. |
| 13 | SEAL-03, SEAL-09 and SEAL-10: number boxes past the slider's limit, a "full tilt spin" when that happens, and a call-out at 69 (Nosrama and Stijn, 5 December 2026). | Seal's one number box keeps to 0 to 100, says so and spins; "Nice." at 69. The boxes Nosrama found were Flagwright's, fixed there. |
| 14 | SEAL-08: the seal, the animal, as a figure, and when it is chosen a seal pops up out of the water at the foot of the page, squinting; a true seal, not a sea lion (Stijn and Nosrama, 5 December 2026). | The seal from the arms of Kuivaniemi, and its head popping out of the water, with a bark if sound is on. |
| 15 | "I think this was supposed to go on the name seal kind": the Bubbles and wear slider (Stijn, 5 December 2026). | A Wear slider for the name seal and the ink stamp too, in place of the Worn tick box; links version 2. |
| 16 | "I'm not seeing anything spin though" (Stijn, 5 December 2026). | The box only acted on leaving it or Enter; now a number past the top is kept and spun as you type, in Seal and Flagwright. |
| 17 | The seal that pops up is sideways: draw one from the front, with squinting eyes; the water should be an oval that opens small, stretches, and closes in ripples (Stijn, 5 December 2026, with a picture). | A front-facing seal drawn in plain shapes, and the new water. |
| 18 | Use the Seabert sound, found or recorded off the screen (Stijn, 5 December 2026). | Not used: it is the cartoon's copyrighted sound. A recording of Stijn's own voice would be fine; the synthesised bark stays until then. |
| 19 | A recording of the bark, sent as a voice memo (Stijn, 5 December 2026). | Taken as Stijn's own voice: trimmed to the two barks and played when the seal is up, with sound on. |
| 20 | On a phone, the tooltip is cut off: the Beeswax pill's (Stijn, 5 December 2026, with a screenshot). | Each tooltip takes the side with more room and keeps within the screen; checked at 461 and 375px wide, all 19 tooltips. |
