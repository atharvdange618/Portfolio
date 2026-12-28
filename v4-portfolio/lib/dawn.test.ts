import { describe, expect, it } from "vitest";
import { createDawn, DAWN_HEIGHT, DAWN_MIN_WIDTH, SWINGING_LEG, WATCHING, type DawnState } from "./dawn";
import { PixelCanvas } from "./skyline";
import type { ThemeMode } from "./theme";

const modes: ThemeMode[] = ["dark", "light"];

function render(mode: ThemeMode, width = 480, tick = 0, state: DawnState = {}): PixelCanvas {
  const target = new PixelCanvas(width, DAWN_HEIGHT);
  createDawn(width, mode).draw(target, tick, state);
  return target;
}

function count(canvas: PixelCanvas, [r, g, b]: readonly [number, number, number]): number {
  let total = 0;
  for (let i = 0; i < canvas.data.length; i += 4) {
    if (canvas.data[i] === r && canvas.data[i + 1] === g && canvas.data[i + 2] === b) total++;
  }
  return total;
}

function opaqueRow(canvas: PixelCanvas, y: number): number {
  let total = 0;
  for (let x = 0; x < canvas.width; x++) if (canvas.data[(y * canvas.width + x) * 4 + 3]) total++;
  return total;
}

describe("dawn footer scene", () => {
  for (const mode of modes) {
    it(`draws Spidey over a solid city in ${mode} mode`, () => {
      const canvas = render(mode);
      expect(count(canvas, [0xd8, 0x34, 0x2c])).toBeGreaterThan(100);
      expect(opaqueRow(canvas, DAWN_HEIGHT - 1)).toBe(canvas.width);
    });

    it(`leaves the top of the sky open to the page in ${mode} mode`, () => {
      expect(opaqueRow(render(mode), 0)).toBe(0);
    });
  }

  it("raises the sun as the rise goes on", () => {
    const sun = [0xec, 0x8a, 0x55] as const;
    expect(count(render("light", 480, 0, { rise: 0 }), sun)).toBe(0);
    expect(count(render("light", 480, 0, { rise: 1 }), sun)).toBeGreaterThan(200);
  });

  it("keeps Spidey inside narrow and wide canvases", () => {
    for (const width of [DAWN_MIN_WIDTH, 240, 480, 1000]) {
      const hero = createDawn(width, "dark").draw(new PixelCanvas(width, DAWN_HEIGHT), 0, { action: 3 });
      expect(hero.x).toBeGreaterThanOrEqual(0);
      expect(hero.y).toBeGreaterThanOrEqual(0);
      expect(hero.x + hero.width).toBeLessThanOrEqual(width);
    }
  });

  it("turns Spidey around when clicked", () => {
    const idle = render("dark");
    const waved = render("dark", 480, 0, { action: 10 });
    const eyes = count(idle, [0xf4, 0xf1, 0xea]);
    expect(eyes).toBeGreaterThan(0);
    expect(count(waved, [0xf4, 0xf1, 0xea])).toBeGreaterThan(eyes);
  });

  it("animates between ticks and repeats for the same inputs", () => {
    expect(render("light", 300, 0).data).toEqual(render("light", 300, 0).data);
    expect(render("light", 300, 0).data).not.toEqual(render("light", 300, 9).data);
  });

  it("keeps both sprites rectangular", () => {
    for (const rows of [WATCHING, SWINGING_LEG]) {
      expect(new Set(rows.map((row) => row.length)).size).toBe(1);
    }
  });
});
