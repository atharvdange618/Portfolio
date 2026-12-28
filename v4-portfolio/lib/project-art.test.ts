import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HOME_PROJECT_SLUGS } from "./curation";
import { ART_HEIGHT, ART_WIDTH, drawProjectArt, hasProjectArt, toPaths } from "./project-art";
import { PixelCanvas } from "./skyline";

describe("project art", () => {
  it("has an illustration for every homepage project", () => {
    for (const slug of HOME_PROJECT_SLUGS) {
      const canvas = drawProjectArt(slug);
      expect(canvas, slug).not.toBeNull();
      expect(canvas?.width).toBe(ART_WIDTH);
      expect(canvas?.height).toBe(ART_HEIGHT);
    }
  });

  it("keeps the outline color that dark mode recolors", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    const outline = /project-art path\[fill="(#\w+)"\]/.exec(css)?.[1];
    const canvas = drawProjectArt("shikai");
    expect(canvas && toPaths(canvas).map((path) => path.fill)).toContain(outline);
  });

  it("returns nothing for an unknown project", () => {
    expect(hasProjectArt("nope")).toBe(false);
    expect(hasProjectArt("toString")).toBe(false);
    expect(drawProjectArt("nope")).toBeNull();
  });

  it("draws the same picture every time", () => {
    expect(drawProjectArt("michi")?.data).toEqual(drawProjectArt("michi")?.data);
  });

  it("merges neighbouring pixels of one color into a run", () => {
    const canvas = new PixelCanvas(4, 1);
    canvas.rect(1, 0, 2, 1, [255, 0, 0]);
    expect(toPaths(canvas)).toEqual([{ fill: "#ff0000", d: "M1 0h2v1h-2z" }]);
  });
});
