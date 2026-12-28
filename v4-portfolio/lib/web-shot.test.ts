import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { splatPath, strandMask, webShotOffsets } from "./web-shot";

describe("web shot progress", () => {
  it("starts hidden and ends across the full width", () => {
    expect(webShotOffsets(0)).toEqual({ track: "translateX(-100%)", strand: "translateX(100%)" });
    expect(webShotOffsets(0.25)).toEqual({ track: "translateX(-75%)", strand: "translateX(75%)" });
    expect(webShotOffsets(1)).toEqual({ track: "translateX(0%)", strand: "translateX(0%)" });
  });

  it("clamps progress outside the range", () => {
    expect(webShotOffsets(-1)).toEqual(webShotOffsets(0));
    expect(webShotOffsets(2)).toEqual(webShotOffsets(1));
  });

  it("draws a repeating strand and a web at its tip", () => {
    expect(decodeURIComponent(strandMask())).toContain("<svg");
    expect(splatPath().match(/M10 10L/g)).toHaveLength(8);
  });
});

describe("graph frames", () => {
  it("uses a stronger line than the page borders", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toMatch(/--graph-frame: color-mix\(in srgb, var\(--faint\)/);
  });
});
