import { HERO, hex, PixelCanvas, seeded, threshold, type Rgb } from "./skyline";

const SITTING = [
  "....rrrrrr....",
  "...rrrrrrrr...",
  "..rkrrrrrrkr..",
  "..kwkrrrrkwk..",
  "..kwwkrrkwwk..",
  "..kwwwkkwwwk..",
  "...kkkrrkkk...",
  "....rrrrrr....",
  "...rrrrrrrr...",
  "..bbrrkkrrbb..",
  "..rr.bkkrb.rr.",
  "....rrrrrr....",
  "...bbbbbbbb...",
  "..bbb....bbb..",
  "..rr......rr..",
  ".rrr......rrr.",
];

export const DAY_WIDTH = 80;
export const DAY_HEIGHT = 60;

export type DayArtId = "sunrise" | "workshop";

const C = {
  ink: hex("#23262e"),
  night: hex("#1d2240"),
  dusk: hex("#6b4a7a"),
  rose: hex("#d8706a"),
  gold: hex("#f0a35a"),
  sun: hex("#f7d58a"),
  city: hex("#2a2d45"),
  far: hex("#4a4266"),
  window: hex("#f2c46d"),
  steel: hex("#8d93a3"),
  wood: hex("#9a6b45"),
  clothDark: hex("#3f4550"),
  ground: hex("#6d7a5a"),
};

function wash(c: PixelCanvas, bands: readonly Rgb[], seed: number): void {
  const rand = seeded(seed);
  for (let y = 0; y < DAY_HEIGHT; y++) {
    for (let x = 0; x < DAY_WIDTH; x++) {
      const d = Math.hypot((x - 40 + Math.sin(y * 0.4) * 2) / 39, (y - 27) / 27);
      if ((1 - d) * 1.8 <= threshold(x, y)) continue;
      const t = (y / 54) * bands.length + (rand() - 0.5) * 0.8;
      c.set(x, y, bands[Math.max(0, Math.min(bands.length - 1, Math.floor(t)))]);
    }
  }
}

function ground(c: PixelCanvas, seed: number): void {
  const rand = seeded(seed);
  for (let y = 51; y < DAY_HEIGHT; y++) {
    for (let x = 6; x < DAY_WIDTH - 6; x++) {
      const d = Math.abs(x - 40) / 34 + Math.abs(y - 53) / 6;
      if (1 - d > rand() * 0.9) c.set(x, y, C.ground);
    }
  }
}

function box(c: PixelCanvas, x: number, y: number, w: number, h: number, fill: Rgb): void {
  c.rect(x + 1, y, w - 2, h, C.ink);
  c.rect(x, y + 1, w, h - 2, C.ink);
  c.rect(x + 1, y + 1, w - 2, h - 2, fill);
}

function clear(c: PixelCanvas, x: number, y: number): void {
  if (x < 0 || y < 0 || x >= c.width || y >= c.height) return;
  c.data[(y * c.width + x) * 4 + 3] = 0;
}

// Draws a subject with a one-pixel gap so it stands off the wash.
function layer(c: PixelCanvas, paint: (s: PixelCanvas) => void): void {
  const s = new PixelCanvas(c.width, c.height);
  paint(s);
  const on = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < s.width && y < s.height && s.data[(y * s.width + x) * 4 + 3] > 0;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (on(x, y)) {
        const i = (y * c.width + x) * 4;
        c.data.set(s.data.subarray(i, i + 4), i);
      } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
        clear(c, x, y);
      }
    }
  }
}

function skyline(c: PixelCanvas, x0: number, x1: number, base: number, seed: number): void {
  const rand = seeded(seed);
  for (const [tone, min, max] of [[C.far, 14, 30], [C.city, 6, 18]] as const) {
    let x = x0;
    while (x < x1) {
      const w = Math.min(x1 - x, 5 + Math.floor(rand() * 7));
      const h = min + Math.floor(rand() * (max - min));
      c.rect(x, base - h, w, h, tone);
      if (tone === C.city) {
        for (let wy = base - h + 2; wy < base - 1; wy += 3) {
          for (let wx = x + 1; wx < x + w - 1; wx += 2) if (rand() < 0.3) c.set(wx, wy, C.window);
        }
      }
      x += w;
    }
  }
}

const ART: Record<DayArtId, (c: PixelCanvas) => void> = {
  // A new day over the city, watched from a rooftop.
  sunrise: (c) => {
    wash(c, [C.dusk, C.rose, C.gold, C.sun], 3);
    c.disc(54, 34, 9, C.sun);
    skyline(c, 8, 72, 53, 5);
    layer(c, (s) => {
      s.rect(14, 38, 30, 15, C.city);
      s.rect(13, 37, 32, 2, C.ink);
      for (let y = 42; y < 52; y += 4) {
        for (let x = 17; x < 42; x += 5) if ((x + y) % 3) s.rect(x, y, 2, 2, C.window);
      }
      s.sprite(SITTING, 22, 25, HERO);
    });
    c.line(56, 13, 58, 11, C.night);
    c.line(58, 11, 60, 13, C.night);
    c.line(60, 13, 62, 11, C.night);
    c.line(62, 11, 64, 13, C.night);
  },

  // A sewing machine and a half-made suit.
  workshop: (c) => {
    wash(c, [C.gold, C.rose, C.dusk], 11);
    layer(c, (s) => {
      box(s, 10, 42, 60, 5, C.wood);
      s.rect(14, 47, 3, 7, C.ink);
      s.rect(63, 47, 3, 7, C.ink);
      // Machine.
      box(s, 18, 36, 32, 6, C.clothDark);
      box(s, 40, 18, 9, 19, C.clothDark);
      box(s, 20, 16, 29, 7, C.clothDark);
      box(s, 20, 22, 6, 8, C.clothDark);
      s.rect(22, 30, 1, 6, C.steel);
      s.disc(51, 22, 4, C.ink);
      s.disc(51, 22, 3, C.steel);
      s.rect(34, 12, 4, 4, HERO.r);
      s.line(34, 13, 22, 16, HERO.r);
      // Fabric under the needle.
      s.rect(12, 34, 24, 3, HERO.r);
      s.rect(12, 37, 5, 5, HERO.r);
      for (let x = 14; x < 36; x += 4) s.set(x, 35, HERO.d);
      // Spare blue cloth and a web-shooter.
      box(s, 54, 36, 13, 6, HERO.b);
      s.rect(56, 38, 9, 1, HERO.n);
      box(s, 57, 30, 7, 5, C.steel);
      s.rect(59, 31, 3, 1, C.ink);
    });
  },

};

export const DAY_ART_IDS = Object.keys(ART) as DayArtId[];

export function drawDayArt(id: DayArtId): PixelCanvas {
  const c = new PixelCanvas(DAY_WIDTH, DAY_HEIGHT);
  ART[id](c);
  const under = new PixelCanvas(DAY_WIDTH, DAY_HEIGHT);
  ground(under, id.length * 17);
  for (let i = 0; i < c.data.length; i += 4) {
    if (c.data[i + 3] === 0 && under.data[i + 3] > 0) c.data.set(under.data.subarray(i, i + 4), i);
  }
  return c;
}
