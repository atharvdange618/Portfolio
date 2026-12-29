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

  it("makes Spidey look up while Strange stands on the far roof", () => {
    const sketching = render("projects", "dark", 320, 0);
    const looking = render("projects", "dark", 320, 56);
    expect(looking.data).not.toEqual(sketching.data);
    const frame = createScene("projects", 320, "dark");
    const idle = new PixelCanvas(320, SCENE_HEIGHT);
    const look = new PixelCanvas(320, SCENE_HEIGHT);
    const idleHero = frame.draw(idle, 0);
    const lookHero = frame.draw(look, 56);
    expect(lookHero).toEqual(idleHero);
    const crop = (canvas: PixelCanvas, box: typeof idleHero): string => {
      const bytes: number[] = [];
      for (let y = box.y; y < box.y + box.height; y++) {
        for (let x = box.x; x < box.x + box.width; x++) {
          const i = (y * canvas.width + x) * 4;
          bytes.push(canvas.data[i], canvas.data[i + 1], canvas.data[i + 2]);
        }
      }
      return bytes.join(",");
    };
    expect(crop(look, lookHero)).not.toBe(crop(idle, idleHero));
  });

  it("collapses the Blogs skyline outwards from Hulk and restores it for the next loop", () => {
    const width = 200;
    for (const [mode, far, near] of [
      ["light", [214, 194, 200], [138, 122, 136]],
      ["dark", [46, 39, 56], [23, 21, 31]],
    ] as const) {
      const frame = createScene("blogs", width, mode);
      const canvas = new PixelCanvas(width, SCENE_HEIGHT);
      const rooftopPixels = (): number[][] => [[22, 53], [182, 49]].map(([x, y]) => {
        const i = (y * width + x) * 4;
        return Array.from(canvas.data.subarray(i, i + 3));
      });
      const buildings = (tick: number, start: number, end: number): number => {
        frame.draw(canvas, tick);
        let count = 0;
        for (let y = 34; y < 52; y++) {
          for (let x = start; x < end; x++) {
            const i = (y * width + x) * 4;
            if (far.every((channel, index) => canvas.data[i + index] === channel)) count++;
          }
        }
        return count;
      };
      const left = buildings(0, 0, 65);
      const right = buildings(0, 145, width);
      expect(left).toBeGreaterThan(25);
      expect(right).toBeGreaterThan(25);
      expect(rooftopPixels()).toEqual([near, near]);
      expect(buildings(45, 0, 65)).toBeLessThan(left / 2);
      expect(buildings(45, 145, width)).toBeGreaterThan(right / 2);
      expect(buildings(65, 0, width)).toBe(0);
      for (const pixel of rooftopPixels()) expect(pixel).not.toEqual(near);
      expect(buildings(86, 0, 65)).toBe(left);
      expect(buildings(86, 145, width)).toBeGreaterThan(right / 2);
      expect(rooftopPixels()).toEqual([near, near]);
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
