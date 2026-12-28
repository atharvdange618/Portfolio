import { describe, expect, it } from "vitest";
import { CAMEO_SPRITES, cameoSpots, drawCameo } from "./cameos";
import { PixelCanvas, SCENE_HEIGHT, type SceneId } from "./skyline";

const scenes: SceneId[] = ["intro", "experience", "live", "projects", "blogs"];

function painted(id: SceneId, width: number): number {
  const c = new PixelCanvas(width, SCENE_HEIGHT);
  drawCameo(c, id, { width, cx: Math.floor(width / 2), near: [0, 0, 0], light: [255, 255, 0] }, 0);
  let count = 0;
  for (let i = 3; i < c.data.length; i += 4) if (c.data[i]) count++;
  return count;
}

describe("cameos", () => {
  it("draws a cameo in every scene on wide and phone-sized canvases", () => {
    for (const id of scenes) {
      expect(painted(id, 700), id).toBeGreaterThan(50);
      expect(painted(id, 200), id).toBeGreaterThan(50);
    }
  });

  it("keeps every cameo moving on wide and phone-sized canvases", () => {
    for (const width of [700, 200]) {
      for (const id of scenes) {
        const ctx = { width, cx: Math.floor(width / 2), near: [0, 0, 0], light: [255, 255, 0] } as const;
        const frames = new Set<string>();
        for (let tick = 0; tick < 100; tick += 7) {
          const c = new PixelCanvas(width, SCENE_HEIGHT);
          drawCameo(c, id, ctx, tick);
          frames.add(Buffer.from(c.data).toString("base64"));
        }
        expect(frames.size, `${id} at ${width}`).toBeGreaterThan(3);
      }
    }
  });

  it("animates the cameos on both sides of the blogs and work scenes", () => {
    const width = 700;
    const ctx = { width, cx: 350, near: [0, 0, 0], light: [255, 255, 0] } as const;
    for (const id of ["blogs", "experience"] as const) {
      for (const side of [0, 1]) {
        const frames = new Set<string>();
        for (let tick = 0; tick < 100; tick += 5) {
          const c = new PixelCanvas(width, SCENE_HEIGHT);
          drawCameo(c, id, ctx, tick);
          const half = new Uint8Array(350 * SCENE_HEIGHT);
          for (let y = 0; y < SCENE_HEIGHT; y++) {
            for (let x = 0; x < 350; x++) half[y * 350 + x] = c.data[(y * width + side * 350 + x) * 4 + 3];
          }
          frames.add(Buffer.from(half).toString("base64"));
        }
        expect(frames.size, `${id} side ${side}`).toBeGreaterThan(2);
      }
    }
  });

  it("skips canvases too narrow for a cameo", () => {
    expect(cameoSpots(120, 60)).toBeNull();
    expect(painted("intro", 120)).toBe(0);
  });

  it("keeps every sprite rectangular", () => {
    for (const [name, rows] of Object.entries(CAMEO_SPRITES)) {
      expect(new Set(rows.map((row) => row.length)).size, name).toBe(1);
    }
  });
});
