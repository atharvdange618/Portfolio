import { BLOGS_ROAD, blogsBeat, cameoSpots, CITY_FALL_TICKS, drawCameo, drawCameoBase, introDialogue, strangeBeat, thorStormBeat } from "./cameos";
import { LOOSE_MASK, SPRITES, WEB_X } from "./spidey";
import type { ThemeMode } from "./theme";

export { SPRITES };

export type SceneId = "intro" | "experience" | "live" | "projects" | "blogs";

export const SCENE_HEIGHT = 84;

export type Rgb = readonly [number, number, number];

export function hex(value: string): Rgb {
  const n = parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function threshold(x: number, y: number): number {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class PixelCanvas {
  readonly data: Uint8ClampedArray<ArrayBuffer>;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  set(x: number, y: number, [r, g, b]: Rgb): void {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= this.width || py >= this.height) return;
    const i = (py * this.width + px) * 4;
    this.data[i] = r;
    this.data[i + 1] = g;
    this.data[i + 2] = b;
    this.data[i + 3] = 255;
  }

  rect(x: number, y: number, w: number, h: number, color: Rgb): void {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) this.set(x + i, y + j, color);
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: Rgb): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      this.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, color);
    }
  }

  disc(cx: number, cy: number, radius: number, color: Rgb): void {
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (x * x + y * y <= radius * radius + radius * 0.5) {
          this.set(cx + x, cy + y, color);
        }
      }
    }
  }

  sprite(rows: readonly string[], x: number, y: number, palette: Record<string, Rgb>, scale = 1): void {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]];
        if (color) this.rect(x + i * scale, y + j * scale, scale, scale, color);
      }
    });
  }
}

export const HERO: Record<string, Rgb> = {
  r: hex("#d8342c"),
  d: hex("#7a1a22"),
  b: hex("#3a6fd0"),
  n: hex("#23448f"),
  s: hex("#b8bcc6"),
  w: hex("#f4f1ea"),
  k: hex("#141318"),
  p: hex("#e9dcc0"),
  y: hex("#f2c46d"),
  f: hex("#e8b48c"),
  h: hex("#5a3524"),
  g: hex("#7ee0a8"),
  R: hex("#f0604e"),
  B: hex("#5b8ee6"),
  F: hex("#c48a68"),
  H: hex("#7a4a32"),
  P: hex("#c4b596"),
};

/** Draws Spidey with a dark rim so he stands out from the city. */
export function drawHero(canvas: PixelCanvas, rows: readonly string[], x: number, y: number, scale = 1): void {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (!HERO[row[i]]) continue;
      const px = x + i * scale;
      const py = y + j * scale;
      canvas.rect(px - 1, py, scale + 2, scale, HERO.k);
      canvas.rect(px, py - 1, scale, scale + 2, HERO.k);
    }
  });
  canvas.sprite(rows, x, y, HERO, scale);
}

export type Pose = keyof typeof SPRITES;

const PIZZA = [
  "..yyyy..",
  ".yrryyy.",
  "pppppppp",
  "dddddddd",
];

const PIGEON = [
  "..w.",
  ".www",
  "wwww",
  ".k.k",
];

const NEIGHBOR = [
  "...hh...",
  "..hhhh..",
  "..ffff..",
  "..ffff..",
  ".gggggg.",
  ".gggggg.",
];

const NEIGHBOR_WAVE = [
  "...hh..f",
  "..hhhh.g",
  "..ffff.g",
  "..ffffgg",
  ".gggggg.",
  ".gggggg.",
];

const NOTE = [
  "..w",
  "..w",
  "www",
  "ww.",
];

interface Scene {
  seed: number;
  dark: { sky: [string, string]; far: string; near: string; light: string; orb: string };
  light: { sky: [string, string]; far: string; near: string; light: string; orb: string };
  pose: Pose;
  stars: number;
  lit: number;
}

const SCENES: Record<SceneId, Scene> = {
  intro: {
    seed: 11,
    pose: "sit",
    stars: 0.3,
    lit: 0.25,
    dark: { sky: ["#1b1a2e", "#b5553f"], far: "#3a2c45", near: "#1d1b28", light: "#f0b45a", orb: "#f2a65a" },
    light: { sky: ["#faf8f4", "#f0b48a"], far: "#d7b8b0", near: "#8d7f8c", light: "#fbe3a8", orb: "#e8875a" },
  },
  experience: {
    seed: 23,
    pose: "code",
    stars: 0.6,
    lit: 0.35,
    dark: { sky: ["#151a33", "#5b4a7a"], far: "#2c2d4c", near: "#191a2a", light: "#f2c46d", orb: "#e9d9b0" },
    light: { sky: ["#faf8f4", "#c9c3e0"], far: "#c3bfd6", near: "#7d7b98", light: "#fff0c2", orb: "#f0c27a" },
  },
  live: {
    seed: 37,
    pose: "chill",
    stars: 1,
    lit: 0.45,
    dark: { sky: ["#10131f", "#2d3f66"], far: "#222b45", near: "#141726", light: "#ffd27a", orb: "#f1ead2" },
    light: { sky: ["#faf8f4", "#b9cde3"], far: "#b4c2d4", near: "#6f7f99", light: "#fff4d0", orb: "#f2c46d" },
  },
  projects: {
    seed: 41,
    pose: "sketch",
    stars: 0.4,
    lit: 0.3,
    dark: { sky: ["#13202a", "#3f7a86"], far: "#243a46", near: "#152028", light: "#e8b860", orb: "#d6e6e8" },
    light: { sky: ["#faf8f4", "#a9d0d6"], far: "#a8c2c6", near: "#6c868c", light: "#fbeec8", orb: "#f2c46d" },
  },
  blogs: {
    seed: 59,
    pose: "lounge",
    stars: 0.8,
    lit: 0.15,
    dark: { sky: ["#12121c", "#6b4a5c"], far: "#2e2738", near: "#17151f", light: "#f4c27a", orb: "#efe6cf" },
    light: { sky: ["#faf8f4", "#e6c2c4"], far: "#d6c2c8", near: "#8a7a88", light: "#fff0d0", orb: "#f0b27a" },
  },
};

interface Palette {
  top: Rgb;
  bottom: Rgb;
  far: Rgb;
  near: Rgb;
  light: Rgb;
  orb: Rgb;
  web: Rgb;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function paletteFor(scene: Scene, mode: ThemeMode): Palette {
  const p = scene[mode];
  return {
    top: hex(p.sky[0]),
    bottom: hex(p.sky[1]),
    far: hex(p.far),
    near: hex(p.near),
    light: hex(p.light),
    orb: hex(p.orb),
    web: mode === "dark" ? hex("#d9d6cf") : hex("#5f5b66"),
  };
}

interface Building {
  x: number;
  w: number;
  top: number;
}

function skyline(width: number, rand: () => number, min: number, max: number): Building[] {
  const out: Building[] = [];
  let x = -4;
  while (x < width) {
    const w = 10 + Math.floor(rand() * 18);
    out.push({ x, w, top: min + Math.floor(rand() * (max - min)) });
    x += w + (rand() < 0.3 ? 2 : 0);
  }
  return out;
}

export interface SceneState {
  // 0 to 1 while the hero arrives in a new scene.
  enter?: number;
  // Ticks since the visitor clicked the hero, or -1 when idle.
  action?: number;
}

export interface HeroBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SceneFrame {
  base: PixelCanvas;
  /** The area Spidey moves around in, so a speech bubble can stay put beside it. */
  range: HeroBox;
  draw: (target: PixelCanvas, tick: number, state?: SceneState) => HeroBox;
}

export function createScene(id: SceneId, width: number, mode: ThemeMode): SceneFrame {
  const scene = SCENES[id];
  const pal = paletteFor(scene, mode);
  const rand = seeded(scene.seed);
  const h = SCENE_HEIGHT;
  const base = new PixelCanvas(width, h);

  // Sky in four dithered bands.
  const bands = [0, 0.33, 0.66, 1].map((t) => mix(pal.top, pal.bottom, t));
  for (let y = 0; y < h; y++) {
    const t = Math.min(1, y / (h * 0.75)) * (bands.length - 1);
    const lo = Math.floor(t);
    const hi = Math.min(bands.length - 1, lo + 1);
    for (let x = 0; x < width; x++) {
      base.set(x, y, t - lo > threshold(x, y) ? bands[hi] : bands[lo]);
    }
  }

  const starColor = mode === "dark" ? hex("#e8e3d6") : pal.far;
  const starCount = Math.floor((width / 6) * scene.stars);
  for (let i = 0; i < starCount; i++) {
    base.set(Math.floor(rand() * width), Math.floor(rand() * 34), starColor);
  }

  const orbX = Math.floor(width * (0.2 + rand() * 0.6));
  const orbY = id === "intro" ? 34 : 16;
  const orbR = id === "intro" ? 11 : 7;
  const glow = mix(pal.orb, pal.bottom, 0.6);
  for (let y = -orbR * 2; y <= orbR * 2; y++) {
    for (let x = -orbR * 2; x <= orbR * 2; x++) {
      const d = Math.hypot(x, y);
      if (d > orbR && d < orbR * 2 && (1 - (d - orbR) / orbR) * 0.7 > threshold(orbX + x, orbY + y)) {
        base.set(orbX + x, orbY + y, glow);
      }
    }
  }
  base.disc(orbX, orbY, orbR, pal.orb);

  const ruins = id === "blogs" ? new PixelCanvas(width, h) : null;
  ruins?.data.set(base.data);
  const city = ruins ? new PixelCanvas(width, h) : base;
  const stage = ruins ? new PixelCanvas(width, h) : base;
  const far = skyline(width, rand, 22, 48);
  for (const b of far) {
    city.rect(b.x, b.top, b.w, h - b.top, pal.far);
    if (rand() < 0.25) city.rect(b.x + Math.floor(b.w / 2), b.top - 6, 1, 6, pal.far);
  }

  const near = skyline(width, rand, 40, 58);
  city.rect(0, 58, width, h - 58, pal.near);
  const windows: Array<[number, number]> = [];
  for (const b of near) {
    city.rect(b.x, b.top, b.w, h - b.top, pal.near);
    city.rect(b.x, b.top, b.w, 1, mix(pal.near, pal.bottom, 0.35));
    for (let wy = b.top + 4; wy < h - 18; wy += 4) {
      for (let wx = b.x + 2; wx < b.x + b.w - 2; wx += 3) {
        if (rand() < scene.lit) {
          city.rect(wx, wy, 2, 2, pal.light);
          windows.push([wx, wy]);
        }
      }
    }
  }
  if (ruins) {
    for (let x = 0; x < width; x += 5) {
      const top = 54 + ((x * 7 + scene.seed) % 10);
      ruins.rect(x, top, 4, 68 - top, pal.far);
      ruins.rect(x + 1, top + 2, 4, 68 - top, pal.near);
    }
    const road = mix(pal.near, pal.bottom, 0.28);
    const stripe = mix(pal.near, pal.light, 0.47);
    ruins.rect(0, BLOGS_ROAD, width, h - BLOGS_ROAD, road);
    ruins.rect(0, BLOGS_ROAD, width, 1, pal.near);
    for (let x = 5; x < width; x += 17) ruins.rect(x, BLOGS_ROAD + 2, 8, 1, stripe);
  }

  const cx = Math.floor(width / 2);
  const scale = 1;
  const sprite = SPRITES[scene.pose];
  const sw = sprite[0].length * scale;
  const sh = sprite.length * scale;
  const edge = mix(pal.near, pal.bottom, 0.4);
  let heroX = cx - Math.floor(sw / 2);
  let heroY = 0;

  const tower = (x: number, top: number, w: number, target = base): void => {
    target.rect(x, top, w, h - top, pal.near);
    target.rect(x, top, w, 1, edge);
    for (let wy = top + 5; wy < h - 18; wy += 5) {
      for (let wx = x + 3; wx < x + w - 3; wx += 4) {
        if (rand() < 0.4) target.rect(wx, wy, 2, 2, pal.light);
      }
    }
  };

  const hammock = Math.min(40, cx - 10);
  const roof = scene.pose === "sit" ? 44 : 52;
  const desk = 58;
  const glowOf = (gx: number, gy: number, r: number, color: Rgb, target = base): void => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = Math.hypot(x, y);
        if (d < r && (1 - d / r) * 0.8 > threshold(gx + x, gy + y)) target.set(gx + x, gy + y, color);
      }
    }
  };
  const ledge = (left: number, top: number, w: number): void => {
    tower(left, top, w);
    base.rect(left - 2, top, w + 4, 2, edge);
  };

  // The old computer sits to Spidey's right.
  const deskX = cx + Math.max(0, Math.min(12, cx - 60));
  const crtX = deskX + 2;
  const crtY = desk - 20;
  const windowX = cx + 20;
  const windowY = roof + 5;
  const escapeX = cx - 26;
  const escapeY = 50;
  const iron = mix(pal.near, pal.web, mode === "dark" ? 0.35 : 0.7);

  if (scene.pose === "sit") {
    ledge(cx - 48, roof, 96);
    heroY = roof - 24;
    base.sprite(PIZZA, cx + 22, roof - 8, HERO, 2);
    base.rect(windowX - 2, windowY - 2, 24, 18, edge);
    base.rect(windowX, windowY, 20, 14, pal.light);
    base.rect(windowX - 3, windowY + 14, 26, 2, edge);
  } else if (scene.pose === "lounge") {
    // Two rooftop chimneys hold a web hammock.
    const roof = 60;
    tower(cx - hammock - 8, roof, hammock * 2 + 16, city);
    city.rect(cx - hammock - 10, roof, hammock * 2 + 20, 2, edge);
    const brick = mix(pal.near, pal.bottom, 0.3);
    for (const side of [-1, 1]) {
      const px = cx + side * hammock;
      stage.rect(px - 4, 22, 8, roof - 22, brick);
      stage.rect(px - 5, 20, 10, 3, edge);
      for (let by = 27; by < roof; by += 5) stage.rect(px - 4, by, 8, 1, pal.near);
    }
    const lamp = mix(pal.light, pal.bottom, 0.65);
    const lx = cx + hammock;
    glowOf(lx, 14, 10, lamp, stage);
    stage.rect(lx - 1, 16, 2, 4, brick);
    stage.disc(lx, 14, 3, pal.light);
    city.rect(cx - 6, roof - 2, 12, 2, HERO.b);
    city.rect(cx - 5, roof - 4, 10, 2, HERO.r);
    heroY = 22;
  } else if (scene.pose === "code") {
    // A rooftop desk with an old glowing computer.
    const floor = 66;
    base.rect(cx - 50, floor, 100, h - floor, pal.near);
    base.rect(cx - 52, floor, 104, 2, edge);
    glowOf(crtX + 12, crtY + 8, 24, mix(HERO.g, pal.bottom, 0.7));
    const wood = mix(HERO.h, pal.near, 0.3);
    const keys = deskX - 14;
    base.rect(keys - 16, desk, crtX + 28 - (keys - 16), 3, wood);
    base.rect(keys - 14, desk + 3, 3, floor - desk - 3, wood);
    base.rect(crtX + 23, desk + 3, 3, floor - desk - 3, wood);
    base.rect(crtX + 6, desk + 3, 17, 4, mix(wood, pal.near, 0.4));
    const shell = mix(HERO.p, pal.near, 0.25);
    base.rect(crtX, crtY, 24, 17, shell);
    base.rect(crtX + 8, crtY + 17, 8, 3, shell);
    base.rect(crtX + 2, crtY + 2, 20, 12, HERO.k);
    // Keyboard under Spidey's hands, cabled to the computer.
    base.rect(keys - 13, desk - 3, 27, 3, shell);
    for (let k = keys - 12; k < keys + 13; k += 2) base.set(k, desk - 2, mix(shell, pal.near, 0.5));
    base.rect(keys - 13, desk - 1, 27, 1, mix(shell, pal.near, 0.35));
    base.rect(keys + 14, desk - 1, crtX + 8 - (keys + 14), 1, HERO.k);
    heroX = keys - WEB_X;
    heroY = desk - 3 - sh;
  } else if (scene.pose === "chill") {
    // A brick building with a fire escape.
    const wall = mix(pal.near, HERO.d, 0.18);
    const mortar = mix(wall, pal.bottom, 0.15);
    const left = cx - 40;
    base.rect(left, 6, 80, h - 6, wall);
    base.rect(left - 3, 4, 86, 3, edge);
    for (let by = 10; by < h - 16; by += 4) {
      for (let bx = left + ((by / 4) % 2 ? 0 : 4); bx < left + 80; bx += 8) base.rect(bx, by, 4, 1, mortar);
    }
    for (const wx of [left + 8, left + 58]) {
      base.rect(wx - 1, 13, 16, 20, edge);
      base.rect(wx, 14, 14, 18, wx === left + 8 ? pal.light : mix(pal.near, pal.bottom, 0.2));
      base.rect(wx + 7, 14, 1, 18, edge);
      base.rect(wx, 22, 14, 1, edge);
    }
    base.rect(escapeX - 6, escapeY, 64, 2, iron);
    for (let bx = escapeX - 6; bx <= escapeX + 57; bx += 4) base.rect(bx, escapeY - 10, 1, 10, iron);
    base.rect(escapeX - 6, escapeY - 10, 64, 1, iron);
    // Stairs down to the next landing.
    base.line(escapeX + 52, escapeY + 2, escapeX + 34, escapeY + 14, iron);
    base.line(escapeX + 56, escapeY + 2, escapeX + 38, escapeY + 14, iron);
    for (let s = 1; s < 6; s++) base.rect(escapeX + 52 - s * 3, escapeY + 2 + s * 2, 5, 1, iron);
    base.rect(escapeX - 6, escapeY + 14, 64, 2, iron);
    // A spare coffee on the railing.
    base.rect(escapeX - 2, escapeY - 15, 5, 5, HERO.w);
    base.rect(escapeX - 2, escapeY - 16, 5, 1, HERO.h);
    base.rect(escapeX + 3, escapeY - 14, 1, 3, HERO.w);
    heroY = escapeY - 10 - 24;
  } else {
    // A ledge to sketch plans on, with the mask set down beside him.
    ledge(cx - 44, roof, 88);
    heroY = roof - 24;
    drawHero(base, LOOSE_MASK, cx + 20, roof - LOOSE_MASK.length);
    for (let i = 0; i < 3; i++) base.rect(cx - 38 + i, roof - 2 - i * 2, 14 - i * 2, 2, i % 2 ? HERO.p : HERO.w);
  }

  const cameo = { width, cx, near: pal.near, light: pal.light };
  drawCameoBase(city, id, cameo);
  const spots = cameoSpots(width, cx);

  // Corner webs on both edges.
  const webColor = mix(pal.web, pal.top, 0.45);
  for (const side of [1, -1]) {
    const ox = side === 1 ? 0 : width - 1;
    const at = (i: number, r: number): [number, number] => {
      const a = (i / 4) * (Math.PI / 2);
      return [ox + side * Math.cos(a) * r, Math.sin(a) * r];
    };
    for (let i = 0; i <= 4; i++) stage.line(ox, 0, ...at(i, 26), webColor);
    for (const r of [9, 16, 23]) {
      for (let i = 0; i < 4; i++) stage.line(...at(i, r), ...at(i + 1, r), webColor);
    }
  }

  const collapse = ruins && spots ? {
    ruins: new Uint32Array(ruins.data.buffer),
    city: new Uint32Array(city.data.buffer),
    stage: new Uint32Array(stage.data.buffer),
    spots,
  } : null;
  if (ruins) {
    const pixels = new Uint32Array(base.data.buffer);
    const buildings = new Uint32Array(city.data.buffer);
    const foreground = new Uint32Array(stage.data.buffer);
    for (let i = 0; i < pixels.length; i++) pixels[i] = foreground[i] || buildings[i] || pixels[i];
  }

  // Dissolve the bottom edge into the page.
  const page = hex(mode === "dark" ? "#16151a" : "#faf8f4");
  const fadeStart = h - 16;
  for (let y = fadeStart; y < h; y++) {
    const t = (y - fadeStart + 1) / 16;
    const tone = mix(pal.near, page, Math.min(1, t * 1.2));
    for (let x = 0; x < width; x++) {
      if (t > threshold(x, y)) base.data[(y * width + x) * 4 + 3] = 0;
      else base.set(x, y, tone);
    }
  }

  const bird = { w: mix(pal.web, pal.near, 0.35), k: pal.near };
  const neighbor = { h: HERO.h, f: HERO.f, g: hex("#4f8a6b") };
  const noteColor = mode === "dark" ? HERO.y : HERO.n;
  const stormLight = mix(pal.light, hex("#9fe8ff"), 0.65);
  const plane = mix(pal.web, pal.top, 0.2);
  const dust = mix(pal.far, pal.web, 0.33);
  const debris = mix(pal.near, pal.light, 0.28);

  const draw = (target: PixelCanvas, tick: number, state: SceneState = {}): HeroBox => {
    const enter = state.enter ?? 1;
    const action = state.action ?? -1;
    target.data.set(base.data);
    const beat = collapse && blogsBeat(width, collapse.spots.left, collapse.spots.right, tick);
    if (collapse && beat && beat.cycle >= beat.impact) {
      const output = new Uint32Array(target.data.buffer);
      const age = beat.cycle - beat.impact;
      const resetting = beat.cycle >= beat.rebuild;
      for (let x = 0; x < width; x++) {
        const chunk = x - (x % 5) + 2;
        const arrival = Math.abs(chunk - beat.waveStart) / beat.speed;
        const fall = resetting
          ? (beat.loop - beat.cycle) / (beat.loop - beat.rebuild)
          : (age - arrival) / CITY_FALL_TICKS;
        if (fall <= 0) continue;
        const drop = Math.round(Math.min(1, fall) ** 2 * 56);
        for (let y = 16; y < fadeStart; y++) {
          const i = y * width + x;
          const falling = y - drop >= 16 ? collapse.city[(y - drop) * width + x] : 0;
          output[i] = collapse.stage[i] || falling || collapse.ruins[i];
        }
      }
      if (!resetting) {
        for (const b of far) {
          const x = b.x + b.w / 2;
          const t = age - Math.floor(Math.abs(x - beat.waveStart) / beat.speed);
          if (t < 0 || t >= 11) continue;
          const side = x < beat.waveStart ? -1 : 1;
          const fall = t * t * 0.34;
          target.rect(x + side * t, b.top - 6 - t + fall, 3, 2, debris);
          target.rect(x - side * (t + 4), b.top - t * 2 + fall, 2, 2, dust);
          target.disc(x, 59 - t * 0.6, Math.max(2, 6 - Math.floor(t / 2)), dust);
          target.disc(x + side * (4 + t), 63 - t * 0.7, 3, debris);
        }
      }
    } else {
      windows.forEach(([wx, wy], i) => {
        if (Math.abs(wx - cx) < 120) return;
        if (spots && (Math.abs(wx - spots.left) < 40 || Math.abs(wx - spots.right) < 40)) return;
        if ((i * 7 + Math.floor(tick / 12)) % 23 === 0) target.rect(wx, wy, 2, 2, pal.near);
      });
    }

    // A plane crossing the sky.
    if (id !== "live" && id !== "experience") {
      const px = ((tick * 0.6 + scene.seed * 13) % (width + 80)) - 40;
      target.rect(px, 9, 5, 1, plane);
      target.set(px + 2, 8, plane);
      if (tick % 8 < 4) target.set(px, 9, HERO.r);
    }

    const storm = scene.pose === "chill" ? thorStormBeat(tick) : null;
    if (storm && storm.strike >= 0 && storm.strike < 4) {
      target.rect(cx - 39, 6, 78, 1, stormLight);
      target.rect(cx + 38, 7, 2, 31, stormLight);
      for (const [wx, wy] of windows) {
        if (wx > cx + 42) target.rect(wx, wy, 2, 2, stormLight);
      }
    }
    drawCameo(target, id, cameo, tick);

    let pose: Pose = scene.pose;
    let x = heroX;
    let y = heroY;
    const cycle = tick % 80;
    const clicked = action >= 0;

    if (scene.pose === "sit") {
      const replying = introDialogue(width, tick)?.speaker === "Spidey";
      pose = clicked || replying || cycle > 64 ? "wave" : Math.floor(tick / 6) % 2 ? "kick" : "sit";
      const hop = tick % 40 < 3 ? 2 : 0;
      const flight = clicked ? Math.sin((action / 18) * Math.PI) : 0;
      target.sprite(PIGEON, cx - 40 - Math.round(flight * 10), roof - 8 - hop - Math.round(flight * 16), bird, 2);
      const waving = clicked && Math.floor(action / 3) % 2 === 0;
      target.sprite(waving ? NEIGHBOR_WAVE : NEIGHBOR, windowX + 2, windowY + 2, neighbor, 2);
    } else if (scene.pose === "lounge") {
      pose = cycle > 70 && cycle < 74 ? "loungeTurn" : "lounge";
      const sway = clicked ? Math.sin(action / 1.5) * 3 : Math.sin(tick / 12) * 1.5;
      y = heroY + Math.round(sway);
      x = heroX + Math.round(sway / 2);
    } else if (scene.pose === "code") {
      const speed = clicked ? 1 : 3;
      pose = Math.floor(tick / speed) % 2 ? "type" : "code";
      y = heroY - (Math.floor(tick / 16) % 2);
      const scroll = Math.floor(tick / (clicked ? 1 : 4));
      for (let row = 0; row < 5; row++) {
        const n = (row + scroll) * 7;
        const indent = (n % 3) * 2;
        const len = 4 + ((n * 5) % 11);
        target.rect(crtX + 3 + indent, crtY + 3 + row * 2, Math.min(len, 18 - indent), 1, HERO.g);
      }
      if (clicked) target.rect(crtX + 2, crtY + 2, 20, 1, HERO.w);
    } else if (storm) {
      pose = clicked || storm.sip ? "sip" : "chill";
      y = heroY - (Math.floor(tick / 4) % 2);
      if (storm.cycle >= 24 && storm.cycle < 35) {
        const shake = storm.cycle % 2 ? 1 : -1;
        target.set(escapeX - 1 + shake, escapeY - 18, HERO.h);
        target.set(escapeX + 1 + shake, escapeY - 19, HERO.h);
      }
      if (storm.sip || clicked) {
        for (let i = 0; i < (clicked ? 5 : 3); i++) {
          const t = (tick + i * 13) % 40;
          const nx = cx + 16 + Math.round(Math.sin(t / 5 + i) * 4) + i * 3;
          const ny = 30 - Math.round(t * 0.7);
          target.sprite(NOTE, nx, ny, { w: noteColor }, 1);
        }
      }
    } else {
      pose = clicked ? "plan" : strangeBeat(tick).look ? "sketchLook" : Math.floor(tick / 3) % 2 ? "sketching" : "sketch";
    }

    const ease = 1 - (1 - enter) ** 3;
    if (enter < 1) {
      if (scene.pose === "code") {
        y = Math.round(-sh + (y + sh) * ease);
      } else if (scene.pose === "lounge") {
        const fall = Math.min(1, enter / 0.8);
        y = Math.round(-sh + (heroY + sh) * fall * fall);
        if (fall < 1) {
          pose = "leap";
          x = cx - Math.floor(SPRITES.leap[0].length / 2);
        }
      } else if (scene.pose === "chill") {
        // Swing down onto the fire escape from the left.
        x = Math.round(heroX - (1 - ease) * 60);
        y = Math.round(heroY - Math.sin((1 - ease) * Math.PI * 0.5) * 30);
        if (enter < 0.8) pose = "leap";
      } else {
        // Drop in from above and land in a crouch.
        const fall = Math.min(1, enter / 0.7);
        y = Math.round(-sh + (heroY + sh) * fall * fall);
        if (fall < 1) pose = "leap";
        else if (scene.pose === "sit") {
          pose = "crouch";
          x = cx - Math.floor(SPRITES.crouch[0].length / 2);
          y = roof - SPRITES.crouch.length * scale;
        }
      }
    }

    const rows = SPRITES[pose];
    const w = rows[0].length * scale;
    const height = rows.length * scale;

    if (scene.pose === "lounge") {
      const sag = pose === "leap" ? heroY : y;
      const at = (t: number, extra: number): [number, number] => [
        cx - hammock + 4 + (hammock * 2 - 8) * t,
        26 + Math.sin(t * Math.PI) * (sag + extra),
      ];
      for (const extra of [0, 4]) {
        let prev = at(0, extra);
        for (let i = 1; i <= 24; i++) {
          const next = at(i / 24, extra);
          target.line(prev[0], prev[1], next[0], next[1], pal.web);
          prev = next;
        }
      }
      for (let i = 1; i < 12; i++) target.line(...at(i / 12, 0), ...at(i / 12, 4), pal.web);
    }
    if (scene.pose === "code" && y > 0) target.line(x + WEB_X, 0, x + WEB_X, y, pal.web);

    if (clicked) {
      // Spider-sense.
      const upside = scene.pose === "code";
      if (upside) {
        for (const dy of [-6, 0, 6]) target.line(x + 2, y + 30 + dy, x - 3, y + 30 + dy * 1.4, HERO.y);
      } else {
        for (const dx of [-8, 0, 8]) {
          target.line(x + w / 2 + dx, y - 2, x + w / 2 + dx * 1.4, y - 6, HERO.y);
        }
      }
      if (!upside) y -= action < 6 ? Math.round(Math.sin((action / 6) * Math.PI) * 4) : 0;
    }

    drawHero(target, rows, x, y, scale);
    return { x, y, width: w, height };
  };

  const range: HeroBox = { x: heroX, y: heroY - 2, width: sw, height: sh + 2 };

  return { base, range, draw };
}
