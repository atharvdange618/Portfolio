import { describe, expect, it } from "vitest";
import { placeQuip, QUIPS, quipAt, quipDuration, type QuipSpot } from "./quips";

const spots = Object.keys(QUIPS) as QuipSpot[];

describe("spidey quips", () => {
  it("gives every spot several short, distinct lines", () => {
    const all = spots.flatMap((spot) => QUIPS[spot]);
    expect(new Set(all).size).toBe(all.length);
    for (const spot of spots) {
      expect(QUIPS[spot].length).toBeGreaterThanOrEqual(3);
      for (const line of QUIPS[spot]) expect(line.length).toBeLessThanOrEqual(56);
    }
  });

  it("cycles through a spot's lines", () => {
    const lines = QUIPS.intro;
    expect(quipAt("intro", 0)).toBe(lines[0]);
    expect(quipAt("intro", lines.length)).toBe(lines[0]);
    expect(quipAt("intro", -1)).toBe(lines[lines.length - 1]);
  });

  it("holds longer lines on screen for longer, within limits", () => {
    expect(quipDuration("hi")).toBe(2400);
    expect(quipDuration("x".repeat(50))).toBeGreaterThan(quipDuration("x".repeat(30)));
    expect(quipDuration("x".repeat(500))).toBe(5000);
  });
});

describe("placeQuip", () => {
  const bubble = { width: 160, height: 40 };
  const bounds = { width: 1000, height: 160 };
  const hero = { x: 480, y: 40, width: 40, height: 60 };

  it("sits on the preferred side of the hero", () => {
    expect(placeQuip(hero, bubble, bounds)).toEqual({ left: 310, top: 40 });
    expect(placeQuip(hero, bubble, bounds, "right")).toEqual({ left: 530, top: 40 });
  });

  it("flips sides when the preferred side is off screen", () => {
    expect(placeQuip({ ...hero, x: 20 }, bubble, bounds).left).toBe(70);
  });

  it("drops below the hero and stays on screen when neither side fits", () => {
    const place = placeQuip({ x: 100, y: 20, width: 190, height: 60 }, bubble, { width: 390, height: 160 });
    expect(place.top).toBe(90);
    expect(place.left).toBeGreaterThanOrEqual(8);
    expect(place.left + bubble.width).toBeLessThanOrEqual(382);
  });

  it("keeps the bubble inside the top and bottom edges", () => {
    expect(placeQuip({ ...hero, y: -30 }, bubble, bounds).top).toBe(8);
    expect(placeQuip({ ...hero, y: 150 }, bubble, bounds).top).toBe(112);
  });
});
