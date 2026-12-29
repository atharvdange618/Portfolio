import { describe, expect, it } from "vitest";
import { CAMEO_PALETTE, CAMEO_SPRITES } from "./cameos";
import { Figure } from "./figure";
import { drawHero, HERO, PixelCanvas } from "./skyline";
import { LOOSE_MASK, SPRITES, SWINGING_LEG, WATCHING, WEB_X } from "./spidey";

const spidey = { ...SPRITES, LOOSE_MASK, WATCHING, SWINGING_LEG };

function letters(rows: readonly string[]): Set<string> {
  return new Set([...rows.join("")].filter((c) => c !== "."));
}

describe("Figure", () => {
  it("starts empty and ignores cells outside the grid", () => {
    const g = new Figure(3, 2).set(-1, 0, "r").set(3, 0, "r").set(0, 2, "r");
    expect(g.rows()).toEqual(["...", "..."]);
    expect(g.get(9, 9)).toBe(".");
  });

  it("stamps rows without overwriting under dots", () => {
    const g = new Figure(3, 1).rect(0, 0, 3, 1, "b").stamp(["r.r"], 0, 0);
    expect(g.rows()).toEqual(["rbr"]);
  });

  it("draws limbs, ovals and polygons", () => {
    expect(new Figure(7, 3).limb([[0, 1], [6, 1]], 0.4, "r").rows()[1]).toBe("rrrrrrr");
    expect(new Figure(5, 5).oval(2, 2, 1, 1, "r").get(2, 2)).toBe("r");
    const g = new Figure(6, 6).poly([[1, 1], [4, 1], [4, 5], [1, 5]], "b");
    expect(g.get(2, 3)).toBe("b");
    expect(g.get(0, 0)).toBe(".");
  });

  it("lights the upper left and darkens the lower right", () => {
    const g = new Figure(8, 8).rect(0, 0, 8, 8, "r").shade({ r: ["R", "d"] });
    expect(g.get(0, 0)).toBe("R");
    expect(g.get(3, 3)).toBe("r");
    expect(g.get(7, 7)).toBe("d");
  });
});

describe("character sprites", () => {
  it("only uses colors the palettes know", () => {
    for (const [name, rows] of Object.entries(spidey)) {
      for (const c of letters(rows)) expect(HERO[c], `${name} ${c}`).toBeDefined();
    }
    for (const [name, rows] of Object.entries(CAMEO_SPRITES)) {
      for (const c of letters(rows)) expect(CAMEO_PALETTE[c], `${name} ${c}`).toBeDefined();
    }
  });

  it("gives every animation frame a visible change", () => {
    const pairs = [
      [SPRITES.sit, SPRITES.kick],
      [SPRITES.sit, SPRITES.wave],
      [SPRITES.code, SPRITES.type],
      [SPRITES.chill, SPRITES.sip],
      [SPRITES.sketch, SPRITES.sketching],
      [SPRITES.sketch, SPRITES.plan],
      [SPRITES.sketch, SPRITES.sketchLook],
      [SPRITES.lounge, SPRITES.loungeTurn],
      [WATCHING, SWINGING_LEG],
      [CAMEO_SPRITES.ironmanDock, CAMEO_SPRITES.ironman],
      [CAMEO_SPRITES.ironman, CAMEO_SPRITES.ironmanHover],
      [CAMEO_SPRITES.ironmanBankLeft, CAMEO_SPRITES.ironmanBankRight],
      [CAMEO_SPRITES.cap, CAMEO_SPRITES.capThrow],
      [CAMEO_SPRITES.thor, CAMEO_SPRITES.thorRaise],
      [CAMEO_SPRITES.hulk, CAMEO_SPRITES.hulkSmash],
      [CAMEO_SPRITES.hulk, CAMEO_SPRITES.hulkSlam],
      [CAMEO_SPRITES.strange, CAMEO_SPRITES.strangeCast],
      [CAMEO_SPRITES.pantherCrouch, CAMEO_SPRITES.pantherLeap],
    ];
    for (const [a, b] of pairs) expect(a.join("")).not.toBe(b.join(""));
  });

  it("hangs the coding Spidey from the web with a hand on the keyboard", () => {
    for (const rows of [SPRITES.code, SPRITES.type]) {
      expect(rows[0][WEB_X]).not.toBe(".");
      const bottom = rows[rows.length - 1];
      const left = bottom.slice(0, WEB_X).replaceAll(".", "");
      const right = bottom.slice(WEB_X).replaceAll(".", "");
      expect(left.length > 0 || right.length > 0).toBe(true);
      expect(bottom[WEB_X]).toBe(".");
    }
    const last = SPRITES.code.length - 1;
    expect(SPRITES.code[last].slice(0, WEB_X)).not.toBe(SPRITES.type[last].slice(0, WEB_X));
  });

  it("rests the seated poses on row 24", () => {
    for (const rows of [SPRITES.sit, SPRITES.chill, SPRITES.sketch, WATCHING]) {
      expect(rows).toHaveLength(34);
      expect(rows[24][14]).not.toBe(".");
    }
  });

  it("outlines Spidey with a dark rim", () => {
    const c = new PixelCanvas(5, 5);
    drawHero(c, ["r"], 2, 2);
    const at = (x: number, y: number) => Array.from(c.data.slice((y * 5 + x) * 4, (y * 5 + x) * 4 + 3));
    expect(at(2, 2)).toEqual([...HERO.r]);
    expect(at(1, 2)).toEqual([...HERO.k]);
    expect(c.data[3]).toBe(0);
  });
});
