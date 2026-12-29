import { describe, expect, it } from "vitest";
import { createDawn, DAWN_HEIGHT, DAWN_MIN_WIDTH, SHADING, SWINGING_LEG, WATCHING, dawnBeat, dawnLandmarks, type DawnState } from "./dawn";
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
    expect(count(render("light", 480, 0, { rise: 0, after: 0 }), sun)).toBe(0);
    expect(count(render("light", 480, 0, { rise: 1, after: 0 }), sun)).toBeGreaterThan(200);
  });

  it("runs gold down the avenue, lights the near windows, and lets Spidey shade his eyes", () => {
    expect(dawnBeat(0)).toMatchObject({ gold: 0, windows: 0, shade: false, settled: false });
    expect(dawnBeat(18)).toMatchObject({ gold: 1, shade: true });
    expect(dawnBeat(28).windows).toBe(1);
    expect(dawnBeat(40)).toMatchObject({ shade: false, settled: true });

    const sun = [0xec, 0x8a, 0x55] as const;
    const window = [0xfb, 0xe3, 0xa8] as const;
    const before = render("light", 480, 0, { rise: 1, after: 0 });
    const gold = render("light", 480, 0, { rise: 1, after: 18 });
    const lit = render("light", 480, 0, { rise: 1, after: 28 });
    expect(count(gold, sun)).toBeGreaterThan(count(before, sun));
    expect(count(lit, window)).toBeGreaterThan(count(before, window));
    expect(count(lit, window)).toBeLessThan(900);

    const idle = render("dark", 480, 0, { rise: 1, after: 0 });
    const shaded = render("dark", 480, 0, { rise: 1, after: 24 });
    expect(shaded.data).not.toEqual(idle.data);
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

  it("puts One WTC, Chrysler, and the Empire State on the far skyline", () => {
    for (const width of [240, 480, 1000]) {
      const marks = dawnLandmarks(width);
      const canvas = render("light", width, 0, { rise: 1, after: 0 });
      const tip = (x: number, y: number): number => canvas.data[(y * width + x) * 4 + 3];
      expect(tip(marks.wtcX, marks.horizon - (marks.tiny ? 37 : 55)), `WTC at ${width}`).toBe(255);
      expect(tip(marks.chryslerX, marks.horizon - (marks.tiny ? 37 : 53)), `Chrysler at ${width}`).toBe(255);
      expect(tip(marks.empireX, marks.horizon - (marks.tiny ? 40 : 57)), `Empire at ${width}`).toBe(255);
      expect(marks.wtcX).toBeLessThan(marks.chryslerX);
      expect(marks.chryslerX).toBeLessThan(marks.empireX);
    }
  });

  it("keeps both sprites rectangular", () => {
    for (const rows of [WATCHING, SWINGING_LEG, SHADING]) {
      expect(new Set(rows.map((row) => row.length)).size).toBe(1);
    }
  });

  it("draws a far skyline with building faces instead of blank blocks", () => {
    for (const mode of modes) {
      const canvas = render(mode, 480, 0, { rise: 1, after: 0 });
      const colors = new Set<string>();
      let opaque = 0;
      for (let y = 78; y < 104; y++) {
        for (let x = 20; x < 200; x++) {
          const i = (y * canvas.width + x) * 4;
          if (canvas.data[i + 3] === 0) continue;
          opaque++;
          colors.add(`${canvas.data[i]},${canvas.data[i + 1]},${canvas.data[i + 2]}`);
        }
      }
      expect(opaque).toBeGreaterThan(800);
      expect(colors.size).toBeGreaterThan(6);
    }
  });

  it("keeps the city faces calm instead of hatch and window static", () => {
    for (const mode of modes) {
      const canvas = render(mode, 480, 0, { rise: 1, after: 0 });
      const window = mode === "dark" ? ([0xf0, 0xb4, 0x5a] as const) : ([0xfb, 0xe3, 0xa8] as const);
      const lit = count(canvas, window);
      expect(lit).toBeGreaterThan(12);
      expect(lit).toBeLessThan(700);

      let flips = 0;
      let samples = 0;
      for (let y = 110; y < 170; y++) {
        for (let x = 80; x < 400; x++) {
          const i = (y * canvas.width + x) * 4;
          const j = (y * canvas.width + x + 1) * 4;
          if (canvas.data[i + 3] === 0) continue;
          samples++;
          if (canvas.data[i] !== canvas.data[j] || canvas.data[i + 1] !== canvas.data[j + 1] || canvas.data[i + 2] !== canvas.data[j + 2]) {
            flips++;
          }
        }
      }
      expect(samples).toBeGreaterThan(1000);
      expect(flips / samples).toBeLessThan(0.28);
    }
  });
});
