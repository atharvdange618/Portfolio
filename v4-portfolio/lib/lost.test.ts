import { describe, expect, it } from "vitest";
import { createLost, LOST_HEIGHT, LOST_MIN_WIDTH } from "./lost";
import { HERO, PixelCanvas } from "./skyline";

function render(width: number, mode: "dark" | "light", tick = 0, state = {}): PixelCanvas {
  const c = new PixelCanvas(width, LOST_HEIGHT);
  createLost(width, mode).draw(c, tick, state);
  return c;
}

function count(c: PixelCanvas, rgb: readonly number[]): number {
  let n = 0;
  for (let i = 0; i < c.data.length; i += 4) {
    if (c.data[i] === rgb[0] && c.data[i + 1] === rgb[1] && c.data[i + 2] === rgb[2] && c.data[i + 3]) n++;
  }
  return n;
}

describe("404 scene", () => {
  it("draws Spidey on the sign in both themes and on narrow screens", () => {
    for (const mode of ["dark", "light"] as const) {
      for (const width of [LOST_MIN_WIDTH, 480]) {
        expect(count(render(width, mode), HERO.r)).toBeGreaterThan(40);
      }
    }
  });

  it("keeps the whole sign on the narrowest canvas", () => {
    const c = render(LOST_MIN_WIDTH, "dark");
    const sign = (x: number): boolean => {
      for (let y = 0; y < LOST_HEIGHT; y++) {
        const i = (y * c.width + x) * 4;
        if (c.data[i] === 0xe9 && c.data[i + 1] === 0xdc && c.data[i + 2] === 0xc0) return true;
      }
      return false;
    };
    expect(sign(0)).toBe(false);
    expect(sign(c.width - 1)).toBe(false);
    expect(count(c, [0xe9, 0xdc, 0xc0])).toBeGreaterThan(500);
  });

  it("drops Spidey in from above and lands him inside his range", () => {
    const scene = createLost(400, "dark");
    const c = new PixelCanvas(400, LOST_HEIGHT);
    expect(scene.draw(c, 0, { enter: 0 }).y).toBeLessThan(0);
    const landed = scene.draw(c, 0, { enter: 1 });
    expect(landed.y).toBeGreaterThanOrEqual(scene.range.y);
    expect(landed.y + landed.height).toBeLessThanOrEqual(scene.range.y + scene.range.height);
  });

  it("reacts to a click and fades into the page at the bottom", () => {
    expect(render(400, "dark", 0, { action: 10 }).data).not.toEqual(render(400, "dark", 0).data);
    const c = render(400, "light");
    let clear = 0;
    for (let x = 0; x < c.width; x++) if (c.data[((LOST_HEIGHT - 1) * c.width + x) * 4 + 3] === 0) clear++;
    expect(clear).toBe(c.width);
  });
});
