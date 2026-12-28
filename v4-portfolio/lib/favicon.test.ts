import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { FAVICON, FAVICON_SIZE, faviconSvg } from "./favicon";
import { HERO } from "./skyline";

const asset = (name: string): Buffer => readFileSync(new URL(`../app/${name}`, import.meta.url));

function decode(png: Buffer): { size: number; at: (x: number, y: number) => number[] } {
  const size = png.readUInt32BE(16);
  const raw = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)));
  return {
    size,
    at: (x, y) => {
      const i = y * (size * 4 + 1) + 1 + x * 4;
      return [...raw.subarray(i, i + 4)];
    },
  };
}

function expectMask(img: ReturnType<typeof decode>, scale: number, off: number, empty: number[]): void {
  FAVICON.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const color = HERO[cell];
      expect(img.at(off + x * scale, off + y * scale)).toEqual(color ? [...color, 255] : empty);
    });
  });
}

describe("favicon", () => {
  it("is a square pixel grid in the suit's colors", () => {
    expect(FAVICON_SIZE).toBe(16);
    for (const row of FAVICON) {
      expect(row).toHaveLength(FAVICON_SIZE);
      for (const cell of row) if (cell !== ".") expect(HERO[cell]).toBeDefined();
    }
    expect(FAVICON.join("")).toContain("r");
    expect(FAVICON.join("")).toContain("w");
  });

  it("ships the mask as an SVG icon", () => {
    expect(asset("icon.svg").toString("utf8").replace(/\r\n/g, "\n")).toBe(faviconSvg());
  });

  it("ships the mask as an ICO at each tab size", () => {
    const ico = asset("favicon.ico");
    const count = ico.readUInt16LE(4);
    const sizes: number[] = [];
    for (let k = 0; k < count; k++) {
      const entry = 6 + 16 * k;
      const start = ico.readUInt32LE(entry + 12);
      const img = decode(ico.subarray(start, start + ico.readUInt32LE(entry + 8)));
      expect(ico[entry]).toBe(img.size);
      expectMask(img, img.size / FAVICON_SIZE, 0, [0, 0, 0, 0]);
      sizes.push(img.size);
    }
    expect(sizes).toEqual([16, 32, 48]);
  });

  it("puts the mask on the site background for Apple devices", () => {
    const img = decode(asset("apple-icon.png"));
    expect(img.size).toBe(180);
    expectMask(img, 9, 18, [0x16, 0x15, 0x1a, 255]);
  });
});
