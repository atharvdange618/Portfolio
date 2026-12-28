import { describe, expect, it } from "vitest";
import { DAY_ART_IDS, DAY_HEIGHT, DAY_WIDTH, drawDayArt } from "./day-art";
import { toPaths } from "./project-art";

describe("day art", () => {
  for (const id of DAY_ART_IDS) {
    it(`draws ${id} with the suit's red`, () => {
      const canvas = drawDayArt(id);
      expect(canvas.width).toBe(DAY_WIDTH);
      expect(canvas.height).toBe(DAY_HEIGHT);
      expect(toPaths(canvas).map((path) => path.fill)).toContain("#d8342c");
    });
  }

  it("draws the same picture every time", () => {
    expect(drawDayArt("sunrise").data).toEqual(drawDayArt("sunrise").data);
  });
});
