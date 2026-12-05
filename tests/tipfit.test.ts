import { describe, expect, it } from "vitest";
import { fitTip, TIP_MARGIN, widestTip } from "../src/ui/tipfit";

// Stijn's phone (5 December 2026): a screen 461px wide, and the wax colour pills in rows.
const PHONE = 461;

describe("a tooltip that stays on the screen", () => {
  it("keeps the suite’s side, under the right edge, where the widest tooltip fits", () => {
    expect(fitTip(380, 440, 1280, widestTip(1280))).toEqual({
      align: "end",
      room: 440 - TIP_MARGIN,
    });
  });

  it("narrows a tooltip to the room it has, never past the left of the screen (Beeswax)", () => {
    const fit = fitTip(167, 311, PHONE, widestTip(PHONE));
    expect(fit).toEqual({ align: "end", room: 295 });
    expect(311 - fit.room).toBeGreaterThanOrEqual(TIP_MARGIN);
  });

  it("turns to the left edge for a pill at the start of its row (Red, Blue)", () => {
    const fit = fitTip(47, 148, PHONE, widestTip(PHONE));
    expect(fit.align).toBe("start");
    expect(47 + fit.room).toBeLessThanOrEqual(PHONE - TIP_MARGIN);
  });

  it("fits between the edges wherever the button sits within the page’s gutter", () => {
    for (let left = TIP_MARGIN; left <= PHONE - TIP_MARGIN - 40; left += 7) {
      const right = left + 40;
      const fit = fitTip(left, right, PHONE, widestTip(PHONE));
      const [from, to] =
        fit.align === "end"
          ? [right - fit.room, right]
          : [left, left + fit.room];
      expect(from).toBeGreaterThanOrEqual(TIP_MARGIN);
      expect(to).toBeLessThanOrEqual(PHONE - TIP_MARGIN);
      expect(fit.room).toBeGreaterThanOrEqual(PHONE / 2 - TIP_MARGIN - 40);
    }
  });
});
