import { describe, expect, it } from "vitest";
import { createScene, PixelCanvas, SCENE_HEIGHT, SPRITES, type SceneId } from "./skyline";
import type { ThemeMode } from "./theme";

const scenes: SceneId[] = ["intro", "experience", "live", "projects", "blogs"];
const modes: ThemeMode[] = ["dark", "light"];

function render(scene: SceneId, mode: ThemeMode, width = 320, tick = 0): PixelCanvas {
  const target = new PixelCanvas(width, SCENE_HEIGHT);
  createScene(scene, width, mode).draw(target, tick);
  return target;
}

function alphaAt(canvas: PixelCanvas, x: number, y: number): number {
  return canvas.data[(y * canvas.width + x) * 4 + 3];
}

function countRed(canvas: PixelCanvas): number {
  let count = 0;
  for (let i = 0; i < canvas.data.length; i += 4) {
    if (canvas.data[i] === 0xd8 && canvas.data[i + 1] === 0x34 && canvas.data[i + 2] === 0x2c) count++;
  }
  return count;
}

describe("skyline scenes", () => {
  it("keeps the idle hero inside their range", () => {
    for (const scene of ["intro", "experience", "live", "projects"] as const) {
      const frame = createScene(scene, 700, "dark");
      const target = new PixelCanvas(700, SCENE_HEIGHT);
      const { range } = frame;
      for (let tick = 0; tick < 120; tick++) {
        const hero = frame.draw(target, tick);
        expect(hero.x).toBeGreaterThanOrEqual(range.x);
        expect(hero.x + hero.width).toBeLessThanOrEqual(range.x + range.width);
        expect(hero.y).toBeGreaterThanOrEqual(range.y);
        expect(hero.y + hero.height).toBeLessThanOrEqual(range.y + range.height);
      }
    }
  });

  for (const scene of scenes) {
    for (const mode of modes) {
      it(`draws ${scene} in ${mode} mode with the hero visible`, () => {
        const canvas = render(scene, mode);
        expect(alphaAt(canvas, 10, 0)).toBe(255);
        expect(countRed(canvas)).toBeGreaterThan(10);
      });
    }
  }

  it("fades out toward the bottom edge", () => {
    const canvas = render("intro", "dark");
    let opaque = 0;
    for (let x = 0; x < canvas.width; x++) opaque += alphaAt(canvas, x, SCENE_HEIGHT - 1) ? 1 : 0;
    expect(opaque).toBeLessThan(canvas.width / 4);
  });

  it("is deterministic for the same inputs", () => {
    expect(render("live", "dark").data).toEqual(render("live", "dark").data);
  });

  it("animates every scene between ticks", () => {
    for (const scene of scenes) {
      expect(render(scene, "dark", 320, 0).data, scene).not.toEqual(render(scene, "dark", 320, 21).data);
    }
  });

  it("handles a narrow canvas", () => {
    expect(countRed(render("experience", "light", 120))).toBeGreaterThan(10);
  });

  it("brings the hero down into every scene", () => {
    for (const scene of scenes) {
      const frame = createScene(scene, 600, "dark");
      const target = new PixelCanvas(600, SCENE_HEIGHT);
      const start = frame.draw(target, 0, { enter: 0 });
      const end = frame.draw(target, 0, { enter: 1 });
      expect(start.y, scene).toBeLessThan(end.y);
    }
  });

  it("has a neighbor in the window who waves back", () => {
    const frame = createScene("intro", 600, "dark");
    const shirt = (action: number): number => {
      const canvas = new PixelCanvas(600, SCENE_HEIGHT);
      frame.draw(canvas, 0, { action });
      let total = 0;
      for (let i = 0; i < canvas.data.length; i += 4) {
        if (canvas.data[i] === 0x4f && canvas.data[i + 1] === 0x8a && canvas.data[i + 2] === 0x6b) total++;
      }
      return total;
    };
    expect(shirt(-1)).toBeGreaterThan(0);
    expect(shirt(6)).toBeGreaterThan(shirt(-1));
  });

  it("reacts to a click in every scene", () => {
    for (const scene of scenes) {
      const frame = createScene(scene, 600, "dark");
      const idle = new PixelCanvas(600, SCENE_HEIGHT);
      const clicked = new PixelCanvas(600, SCENE_HEIGHT);
      frame.draw(idle, 0);
      frame.draw(clicked, 0, { action: 8 });
      expect(clicked.data, scene).not.toEqual(idle.data);
    }
  });

  it("keeps the hero on a narrow canvas through every scene", () => {
    for (const scene of scenes) {
      const frame = createScene(scene, 120, "light");
      const target = new PixelCanvas(120, SCENE_HEIGHT);
      for (const tick of [0, 20, 45, 70]) {
        const hero = frame.draw(target, tick);
        expect(hero.x, scene).toBeGreaterThanOrEqual(0);
        expect(hero.x + hero.width, scene).toBeLessThanOrEqual(120);
      }
    }
  });

  it("keeps every sprite rectangular", () => {
    for (const [name, rows] of Object.entries(SPRITES)) {
      expect(new Set(rows.map((row) => row.length)).size, name).toBe(1);
    }
  });
});
