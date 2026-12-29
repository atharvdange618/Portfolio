import { describe, expect, it } from "vitest";
import { CAMEO_PALETTE, CAMEO_SPRITES, cameoSpots, drawCameo, introDialogue, strangeBeat, thorStormBeat } from "./cameos";
import { createScene, PixelCanvas, SCENE_HEIGHT, type SceneId } from "./skyline";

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
    for (const id of ["blogs", "experience", "projects"] as const) {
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

  it("powers the tower from the ground up and launches Iron Man on a round trip", () => {
    const width = 200;
    for (const mode of ["light", "dark"] as const) {
      const scene = createScene("intro", width, mode);
      const canvas = new PixelCanvas(width, SCENE_HEIGHT);
      const pixel = (x: number, y: number): number[] => {
        const start = (y * width + x) * 4;
        return Array.from(canvas.data.subarray(start, start + 3));
      };

      scene.draw(canvas, 10);
      expect(pixel(170, 63)).toEqual(CAMEO_PALETTE.c);
      expect(pixel(170, 30)).toEqual(CAMEO_PALETTE.k);
      expect(pixel(158, 25)).toEqual(CAMEO_PALETTE.w);

      scene.draw(canvas, 20);
      expect(pixel(170, 30)).toEqual(CAMEO_PALETTE.c);
      expect(pixel(155, 48)).toEqual(CAMEO_PALETTE.c);
      scene.draw(canvas, 27);
      expect(pixel(150, 40)).toEqual(CAMEO_PALETTE.Y);
      for (const [tick, x, y] of [[40, 99, 11], [75, 42, 33], [123, 100, 11], [141, 158, 25]]) {
        scene.draw(canvas, tick);
        expect(pixel(x, y), `reactor at tick ${tick}`).toEqual(CAMEO_PALETTE.w);
      }
      expect(pixel(155, 48)).toEqual(CAMEO_PALETTE.w);
    }
  });

  it("gives both speakers a beat while Iron Man hovers, then clears the caption for landing", () => {
    expect(introDialogue(200, 51)).toBeNull();
    expect(introDialogue(200, 52)).toMatchObject({ speaker: "Iron Man" });
    expect(introDialogue(200, 80)).toMatchObject({ speaker: "Iron Man" });
    expect(introDialogue(200, 81)).toBeNull();
    expect(introDialogue(200, 83)).toMatchObject({ speaker: "Spidey" });
    expect(introDialogue(200, 112)).toMatchObject({ speaker: "Spidey" });
    expect(introDialogue(200, 115)).toBeNull();
    expect(introDialogue(200, 141)).toBeNull();
  });

  it("throws the shield past Spidey, lifts Mjolnir at the turn, and catches the shield on the left", () => {
    const width = 200;
    const ctx = { width, cx: 100, near: [0, 0, 0], light: [255, 255, 0] } as const;
    const frame = (tick: number): PixelCanvas => {
      const canvas = new PixelCanvas(width, SCENE_HEIGHT);
      drawCameo(canvas, "experience", ctx, tick);
      return canvas;
    };
    const pixel = (canvas: PixelCanvas, x: number, y: number): number[] => {
      const start = (y * width + x) * 4;
      return Array.from(canvas.data.subarray(start, start + 3));
    };
    for (const [tick, x, y] of [[0, 51, 37], [29, 117, 8], [38, 147, 24], [54, 53, 31]]) {
      const canvas = frame(tick);
      expect(pixel(canvas, x, y), `shield center at tick ${tick}`).toEqual(CAMEO_PALETTE.w);
      expect(pixel(canvas, x - 6, y), `shield rim at tick ${tick}`).toEqual(CAMEO_PALETTE.r);
    }
    expect(pixel(frame(37), 158, 40)).toEqual(CAMEO_PALETTE.W);
    const strike = frame(38);
    expect([157, 158, 159].map((x) => pixel(strike, x, 23))).toContainEqual(CAMEO_PALETTE.c);
    expect(pixel(frame(51), 158, 30)).toEqual(CAMEO_PALETTE.W);
    expect(pixel(frame(51), 158, 40)).not.toEqual(CAMEO_PALETTE.W);
    expect(pixel(frame(64), 158, 40)).toEqual(CAMEO_PALETTE.W);
  });

  it("sends Hulk's landing shockwave under Panther during his vault", () => {
    const width = 200;
    const ctx = { width, cx: 100, near: [0, 0, 0], light: [255, 255, 0] } as const;
    const frame = (tick: number): PixelCanvas => {
      const canvas = new PixelCanvas(width, SCENE_HEIGHT);
      drawCameo(canvas, "blogs", ctx, tick);
      return canvas;
    };
    const pixel = (canvas: PixelCanvas, x: number, y: number): number[] => {
      const start = (y * width + x) * 4;
      return Array.from(canvas.data.subarray(start, start + 3));
    };
    expect(pixel(frame(33), 67, 53)).not.toEqual(CAMEO_PALETTE.Y);
    expect(pixel(frame(36), 67, 53)).toEqual(CAMEO_PALETTE.Y);
    expect(pixel(frame(41), 101, 54)).toEqual(CAMEO_PALETTE.Y);

    const passing = frame(49);
    expect(pixel(passing, 156, 42)).toEqual(CAMEO_PALETTE.Y);
    expect(pixel(passing, 155, 13)).toEqual(CAMEO_PALETTE.w);
    expect(pixel(frame(34), 19, 6)).toEqual(CAMEO_PALETTE.Y);
    expect(pixel(frame(46), 19, 6)).not.toEqual(CAMEO_PALETTE.Y);

    const onRoad = frame(66);
    expect(pixel(onRoad, 34, 63)).toEqual(CAMEO_PALETTE.G);
    expect(pixel(onRoad, 166, 38)).toEqual(CAMEO_PALETTE.w);
    expect(pixel(frame(86), 166, 22)).toEqual(CAMEO_PALETTE.w);
  });

  it("sends Strange through a portal to the far roof and back", () => {
    expect(strangeBeat(0)).toMatchObject({ look: false, away: false });
    expect(strangeBeat(50)).toMatchObject({ look: true, away: false });
    expect(strangeBeat(66)).toMatchObject({ look: false });
    expect(strangeBeat(36)).toMatchObject({ away: true, look: false });
    expect(strangeBeat(118)).toEqual(strangeBeat(0));

    const suit = [CAMEO_PALETTE.b, CAMEO_PALETTE.B, CAMEO_PALETTE.n];
    const countSuit = (canvas: PixelCanvas, start: number, end: number): number => {
      let count = 0;
      for (let y = 0; y < 52; y++) {
        for (let x = start; x < end; x++) {
          const i = (y * canvas.width + x) * 4;
          if (suit.some(([r, g, b]) => canvas.data[i] === r && canvas.data[i + 1] === g && canvas.data[i + 2] === b)) {
            count++;
          }
        }
      }
      return count;
    };
    const countPortal = (canvas: PixelCanvas, start: number, end: number): number => {
      let count = 0;
      const [r, g, b] = CAMEO_PALETTE.o;
      for (let y = 0; y < 52; y++) {
        for (let x = start; x < end; x++) {
          const i = (y * canvas.width + x) * 4;
          if (canvas.data[i] === r && canvas.data[i + 1] === g && canvas.data[i + 2] === b) count++;
        }
      }
      return count;
    };

    for (const width of [200, 700]) {
      const ctx = { width, cx: Math.floor(width / 2), near: [0, 0, 0], light: [255, 255, 0] } as const;
      const frame = (tick: number): PixelCanvas => {
        const canvas = new PixelCanvas(width, SCENE_HEIGHT);
        drawCameo(canvas, "projects", ctx, tick);
        return canvas;
      };
      const mid = Math.floor(width / 2);
      expect(countSuit(frame(0), 0, mid), `idle left at ${width}`).toBeGreaterThan(12);
      expect(countSuit(frame(0), mid, width), `idle right at ${width}`).toBe(0);
      expect(countPortal(frame(18), 0, mid), `open left portal at ${width}`).toBeGreaterThan(8);
      expect(countSuit(frame(36), 0, width), `inside the portal at ${width}`).toBe(0);
      expect(countSuit(frame(56), mid, width), `landed right at ${width}`).toBeGreaterThan(12);
      expect(countSuit(frame(56), 0, mid), `cleared left at ${width}`).toBe(0);
      expect(countPortal(frame(56), mid, width), `open right portal at ${width}`).toBeGreaterThan(8);
      expect(countSuit(frame(90), 0, width), `returning at ${width}`).toBe(0);
      expect(countSuit(frame(110), 0, mid), `home left at ${width}`).toBeGreaterThan(12);
    }
  });

  it("skips canvases too narrow for a cameo", () => {
    expect(cameoSpots(120, 60)).toBeNull();
    expect(painted("intro", 120)).toBe(0);
  });

  it("brings rain in before Thor catches the bolt and clears it before Spidey sips", () => {
    expect(thorStormBeat(0)).toMatchObject({ rain: 0, sip: false });
    expect(thorStormBeat(30).rain).toBeGreaterThan(0);
    expect(thorStormBeat(45)).toMatchObject({ strike: 0, rain: 1, sip: false });
    expect(thorStormBeat(80)).toMatchObject({ sip: false });
    expect(thorStormBeat(86)).toMatchObject({ rain: 0, sip: true });
    expect(thorStormBeat(114)).toEqual(thorStormBeat(0));

    for (const width of [200, 700]) {
      const cx = Math.floor(width / 2);
      const ctx = { width, cx, near: [0, 0, 0], light: [255, 255, 0] } as const;
      const canvas = new PixelCanvas(width, SCENE_HEIGHT);
      const hammerX = (width < 420 ? width - 34 : cameoSpots(width, cx)!.right) + 10;
      const atCloud = (4 * width + hammerX - 38) * 4;
      const boltColor = () => Array.from(canvas.data.subarray(atCloud, atCloud + 3));
      drawCameo(canvas, "live", ctx, 17);
      expect(canvas.data[(4 * width + 12) * 4 + 3]).toBe(0);
      canvas.data.fill(0);
      drawCameo(canvas, "live", ctx, 34);
      for (const x of [12, cx, width - 12]) {
        expect(canvas.data[(4 * width + x) * 4 + 3]).toBe(255);
      }
      canvas.data.fill(0);
      drawCameo(canvas, "live", ctx, 23);
      const descending = canvas.data.slice(0, 10 * width * 4);
      canvas.data.fill(0);
      drawCameo(canvas, "live", ctx, 71);
      expect(canvas.data.slice(0, 10 * width * 4)).toEqual(descending);
      canvas.data.fill(0);
      drawCameo(canvas, "live", ctx, 45);
      expect(boltColor()).toEqual(CAMEO_PALETTE.w);
      canvas.data.fill(0);
      drawCameo(canvas, "live", ctx, 49);
      expect(boltColor()).not.toEqual(CAMEO_PALETTE.w);
    }
  });

  it("keeps the missing mobile artwork in the finished scene", () => {
    const width = 200;
    const cases = [
      ["intro", "c", "right", 20], // Tower sign
      ["experience", "B", "left", 0], // Captain America's suit
      ["experience", "W", "right", 55], // Mjolnir's handle
      ["blogs", "w", "right", 0], // Black Panther's lenses and necklace
      ["projects", "b", "left", 0], // Doctor Strange's suit
      ["projects", "b", "right", 56], // Doctor Strange after the portal hop
    ] as const;
    for (const mode of ["light", "dark"] as const) {
      for (const [scene, color, side, tick] of cases) {
        const canvas = new PixelCanvas(width, SCENE_HEIGHT);
        createScene(scene, width, mode).draw(canvas, tick);
        const [r, g, b] = CAMEO_PALETTE[color];
        const start = side === "left" ? 0 : width - 65;
        let count = 0;
        for (let y = 0; y < 51; y++) {
          for (let x = start; x < start + 65; x++) {
            const i = (y * width + x) * 4;
            if (canvas.data[i] === r && canvas.data[i + 1] === g && canvas.data[i + 2] === b) count++;
          }
        }
        expect(count, `${scene} ${color} in ${mode}`).toBeGreaterThan(5);
      }
    }
  });

  it("keeps every sprite rectangular", () => {
    for (const [name, rows] of Object.entries(CAMEO_SPRITES)) {
      expect(new Set(rows.map((row) => row.length)).size, name).toBe(1);
    }
  });
});
