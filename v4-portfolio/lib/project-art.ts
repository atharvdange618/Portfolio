import { hex, PixelCanvas, seeded, threshold, type Rgb } from "./skyline";

export const ART_WIDTH = 64;
export const ART_HEIGHT = 48;

const C = {
  // globals.css lightens this outline color in dark mode.
  ink: hex("#23262e"),
  body: hex("#2a2d36"),
  paper: hex("#f7f3ea"),
  shade: hex("#d9d3c7"),
  slate: hex("#4a5160"),
  red: hex("#d8342c"),
  darkRed: hex("#8e1f24"),
  blue: hex("#2c4fa3"),
  sky: hex("#7fa7d9"),
  green: hex("#5f9a4e"),
  lime: hex("#a8cf7a"),
  amber: hex("#e8a33d"),
  yellow: hex("#f2d06b"),
  violet: hex("#8a6bb8"),
  teal: hex("#3f9a98"),
  ground: hex("#6d7a5a"),
};

interface Illustration {
  glow: Rgb;
  haze: Rgb;
  draw: (c: PixelCanvas) => void;
}

function box(c: PixelCanvas, x: number, y: number, w: number, h: number, fill: Rgb): void {
  c.rect(x, y, w, h, C.ink);
  c.rect(x + 1, y + 1, w - 1, h - 1, fill);
}

function windowFrame(c: PixelCanvas, x: number, y: number, w: number, h: number, fill: Rgb = C.paper): void {
  box(c, x, y, w, h, fill);
  c.rect(x + 1, y + 1, w - 2, 4, C.body);
  c.set(x + 3, y + 3, C.red);
  c.set(x + 5, y + 3, C.amber);
  c.set(x + 7, y + 3, C.lime);
}

function spider(c: PixelCanvas, x: number, y: number): void {
  c.line(x + 2, 0, x + 2, y, C.slate);
  c.sprite(["k.k.k", ".rrr.", "krrrk", ".rbr.", "k...k"], x, y, { k: C.ink, r: C.red, b: C.blue });
}

const ART: Record<string, Illustration> = {
  // A phone showing a contribution graph.
  shikai: {
    glow: C.green,
    haze: C.lime,
    draw: (c) => {
      box(c, 20, 5, 22, 38, C.body);
      c.rect(22, 9, 18, 29, C.paper);
      c.rect(28, 7, 6, 1, C.slate);
      c.rect(24, 11, 10, 2, C.slate);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          const tone = [C.shade, C.lime, C.green, C.lime][(row * 3 + col * 5) % 4];
          c.rect(24 + col * 3, 16 + row * 3, 2, 2, tone);
        }
      }
      c.rect(24, 30, 14, 1, C.shade);
      c.rect(24, 33, 9, 1, C.shade);
      c.rect(29, 40, 4, 1, C.slate);
      // An eye: read-only.
      c.disc(46, 30, 6, C.ink);
      c.disc(46, 30, 5, C.paper);
      c.disc(46, 30, 2, C.blue);
      c.set(46, 30, C.body);
      spider(c, 9, 12);
    },
  },
  // A padlock with a key.
  "kleis-oidc": {
    glow: C.amber,
    haze: C.yellow,
    draw: (c) => {
      c.disc(26, 16, 10, C.ink);
      c.disc(26, 16, 9, C.shade);
      c.disc(26, 16, 6, C.ink);
      for (let y = 10; y < 22; y++) {
        for (let x = 20; x < 33; x++) {
          if (Math.hypot(x - 26, y - 16) <= 5 || (y > 16 && Math.abs(x - 26) <= 5)) {
            c.data[(y * ART_WIDTH + x) * 4 + 3] = 0;
          }
        }
      }
      c.rect(16, 16, 5, 6, C.ink);
      c.rect(32, 16, 5, 6, C.ink);
      c.rect(17, 16, 3, 6, C.shade);
      c.rect(33, 16, 3, 6, C.shade);
      box(c, 12, 21, 29, 20, C.amber);
      c.rect(14, 23, 25, 2, C.yellow);
      c.disc(26, 29, 3, C.ink);
      c.rect(25, 30, 3, 6, C.ink);
      // Key.
      c.disc(49, 24, 5, C.ink);
      c.disc(49, 24, 4, C.yellow);
      c.disc(49, 24, 1, C.ink);
      c.rect(47, 29, 5, 12, C.ink);
      c.rect(48, 29, 3, 11, C.yellow);
      c.rect(51, 34, 4, 3, C.ink);
      c.rect(51, 35, 3, 1, C.yellow);
      spider(c, 55, 6);
    },
  },
  // A terminal with a wrench.
  toolchain: {
    glow: C.violet,
    haze: C.sky,
    draw: (c) => {
      windowFrame(c, 8, 9, 40, 28, hex("#2b2a3d"));
      c.line(12, 18, 15, 21, C.lime);
      c.line(15, 21, 12, 24, C.lime);
      c.rect(18, 24, 6, 1, C.paper);
      for (const [i, w] of [20, 14, 17].entries()) {
        c.set(12, 28 + i * 3, C.lime);
        c.rect(15, 28 + i * 3, w, 1, C.shade);
      }
      // Wrench.
      for (let i = 0; i < 13; i++) c.rect(38 + i, 39 - i, 5, 5, C.ink);
      for (let i = 0; i < 13; i++) c.rect(39 + i, 40 - i, 3, 3, C.amber);
      c.disc(53, 25, 7, C.ink);
      c.disc(53, 25, 6, C.amber);
      for (let y = 17; y <= 33; y++) {
        for (let x = 45; x <= 61; x++) {
          const along = x - y - 28;
          const across = Math.abs(x + y - 78);
          if (along < -2 || Math.hypot(x - 53, y - 25) > 7.5) continue;
          if (along >= 0 && across <= 2) c.data[(y * ART_WIDTH + x) * 4 + 3] = 0;
          else if (across <= 4) c.set(x, y, C.ink);
        }
      }
      spider(c, 53, 5);
    },
  },
  // A monitor with a rising chart.
  telemetry: {
    glow: C.teal,
    haze: C.sky,
    draw: (c) => {
      box(c, 9, 7, 44, 28, C.paper);
      c.rect(11, 9, 40, 24, hex("#1f2a33"));
      const bars = [6, 10, 8, 14, 12, 18];
      bars.forEach((h, i) => c.rect(14 + i * 6, 31 - h, 4, h, i === 5 ? C.amber : C.teal));
      c.rect(28, 35, 6, 4, C.ink);
      c.rect(22, 39, 18, 2, C.ink);
      // A pulse line.
      c.line(14, 20, 22, 16, C.paper);
      c.line(22, 16, 30, 19, C.paper);
      c.line(30, 19, 38, 13, C.paper);
      c.line(38, 13, 47, 11, C.paper);
      spider(c, 55, 14);
    },
  },
  // A browser page filling in section by section, with a clock.
  "rendering-strategies": {
    glow: C.red,
    haze: C.amber,
    draw: (c) => {
      windowFrame(c, 7, 8, 40, 32);
      c.rect(10, 16, 34, 6, C.red);
      c.rect(12, 18, 14, 2, C.paper);
      c.rect(10, 25, 16, 11, C.sky);
      // The last section is still loading.
      for (let x = 29; x < 44; x += 2) {
        c.set(x, 25, C.slate);
        c.set(x, 35, C.slate);
      }
      for (let y = 27; y < 35; y += 2) {
        c.set(29, y, C.slate);
        c.set(43, y, C.slate);
      }
      c.disc(49, 33, 9, C.ink);
      c.disc(49, 33, 8, C.paper);
      for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) c.set(49 + dx, 33 + dy, C.slate);
      c.rect(49, 28, 1, 6, C.ink);
      c.rect(49, 33, 4, 1, C.ink);
      c.set(49, 33, C.red);
      spider(c, 54, 7);
    },
  },
  // A signpost with branching paths.
  michi: {
    glow: C.amber,
    haze: C.yellow,
    draw: (c) => {
      c.rect(30, 8, 4, 34, C.ink);
      c.rect(31, 9, 2, 32, hex("#9a6b45"));
      const sign = (x: number, y: number, w: number, fill: Rgb, right: boolean): void => {
        box(c, x, y, w, 8, fill);
        const tip = right ? x + w : x - 1;
        const dir = right ? 1 : -1;
        for (let i = 0; i < 4; i++) c.rect(tip + dir * i, y + i, 1, 8 - i * 2, C.ink);
        for (let i = 0; i < 3; i++) c.rect(tip + dir * i - dir, y + 1 + i, 1, 6 - i * 2, fill);
        c.rect(x + 3, y + 3, w - 8, 2, C.paper);
      };
      sign(30, 10, 18, C.red, true);
      sign(16, 21, 18, C.blue, false);
      sign(30, 31, 14, C.green, true);
      spider(c, 8, 6);
    },
  },
  // A tree of pages with a magnifier.
  "xml-sitemap-generator": {
    glow: C.sky,
    haze: C.yellow,
    draw: (c) => {
      const node = (x: number, y: number, fill: Rgb): void => {
        box(c, x, y, 12, 9, fill);
        c.rect(x + 2, y + 3, 8, 1, C.slate);
        c.rect(x + 2, y + 5, 5, 1, C.slate);
      };
      c.line(30, 15, 30, 20, C.ink);
      c.line(14, 20, 46, 20, C.ink);
      c.line(14, 20, 14, 24, C.ink);
      c.line(30, 20, 30, 24, C.ink);
      c.line(46, 20, 46, 24, C.ink);
      node(24, 6, C.yellow);
      node(8, 24, C.paper);
      node(24, 24, C.paper);
      node(40, 24, C.paper);
      c.disc(48, 35, 6, C.ink);
      c.disc(48, 35, 4, C.sky);
      c.rect(46, 33, 2, 2, C.paper);
      for (let i = 0; i < 6; i++) c.rect(52 + i, 39 + i, 2, 2, C.ink);
      spider(c, 8, 4);
    },
  },
};

export function hasProjectArt(slug: string): boolean {
  return Object.hasOwn(ART, slug);
}

export function drawProjectArt(slug: string): PixelCanvas | null {
  if (!hasProjectArt(slug)) return null;
  const art = ART[slug];
  const c = new PixelCanvas(ART_WIDTH, ART_HEIGHT);
  let seed = 7;
  for (const ch of slug) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = seeded(seed);

  // Dithered glow behind the subject.
  for (let y = 0; y < ART_HEIGHT; y++) {
    for (let x = 0; x < ART_WIDTH; x++) {
      const d = Math.hypot((x - 32) / 30, (y - 22) / 21);
      const density = (1 - d) * 0.6 + (rand() - 0.5) * 0.3;
      if (density > threshold(x, y)) c.set(x, y, density > 0.3 ? art.glow : art.haze);
    }
  }
  // Ground.
  for (let y = 40; y < ART_HEIGHT; y++) {
    for (let x = 4; x < ART_WIDTH - 4; x++) {
      const d = Math.abs(x - 32) / 28 + Math.abs(y - 42) / 5;
      if (1 - d > rand() * 0.9) c.set(x, y, C.ground);
    }
  }
  art.draw(c);
  return c;
}

export interface ArtPath {
  fill: string;
  d: string;
}

// One SVG path per color, built from horizontal runs.
export function toPaths(c: PixelCanvas): ArtPath[] {
  const runs = new Map<string, string[]>();
  const colorAt = (x: number, y: number): string | null => {
    const i = (y * c.width + x) * 4;
    if (c.data[i + 3] === 0) return null;
    return `#${[0, 1, 2].map((k) => c.data[i + k].toString(16).padStart(2, "0")).join("")}`;
  };
  for (let y = 0; y < c.height; y++) {
    let x = 0;
    while (x < c.width) {
      const fill = colorAt(x, y);
      let end = x + 1;
      while (end < c.width && colorAt(end, y) === fill) end++;
      if (fill) {
        const list = runs.get(fill) ?? [];
        list.push(`M${x} ${y}h${end - x}v1h${x - end}z`);
        runs.set(fill, list);
      }
      x = end;
    }
  }
  return [...runs].map(([fill, list]) => ({ fill, d: list.join("") }));
}
