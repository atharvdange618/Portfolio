import { SHADING, SWINGING_LEG, WATCHING } from "./spidey";
import { drawHero, hex, PixelCanvas, seeded, SPRITES, type HeroBox, type Rgb } from "./skyline";
import type { ThemeMode } from "./theme";

export { SHADING, SWINGING_LEG, WATCHING };

export const DAWN_RISE_TICKS = 30;
export const DAWN_MORNING_TICKS = 40;

export const DAWN_HEIGHT = 200;
export const DAWN_MIN_WIDTH = 140;

type Point = readonly [number, number];

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

interface Palette {
  paper: Rgb;
  ink: Rgb;
  haze: Rgb;
  sun: Rgb;
  glow: Rgb;
  window: Rgb;
  web: Rgb;
}

const PALETTES: Record<ThemeMode, Palette> = {
  light: {
    paper: hex("#faf8f4"),
    ink: hex("#2b3a7a"),
    haze: hex("#f2c3a0"),
    sun: hex("#ec8a55"),
    glow: hex("#f3b48a"),
    window: hex("#fbe3a8"),
    web: hex("#f4f1ea"),
  },
  dark: {
    paper: hex("#16151a"),
    ink: hex("#7a74a8"),
    haze: hex("#9a5248"),
    sun: hex("#f2a65a"),
    glow: hex("#b5553f"),
    window: hex("#f0b45a"),
    web: hex("#d9d6cf"),
  },
};

// Spidey seen from behind, watching the sun come up.
function polygon(canvas: PixelCanvas, points: readonly Point[], color: Rgb | ((x: number, y: number) => Rgb)): void {
  const ys = points.map((p) => p[1]);
  const top = Math.max(0, Math.floor(Math.min(...ys)));
  const bottom = Math.min(canvas.height - 1, Math.ceil(Math.max(...ys)));
  for (let y = top; y <= bottom; y++) {
    const scan = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[(i + 1) % points.length];
      if ((y0 <= scan && y1 > scan) || (y1 <= scan && y0 > scan)) {
        xs.push(x0 + ((scan - y0) / (y1 - y0)) * (x1 - x0));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const from = Math.max(0, Math.round(xs[i]));
      const to = Math.min(canvas.width, Math.round(xs[i + 1]));
      for (let x = from; x < to; x++) {
        canvas.set(x, y, typeof color === "function" ? color(x, y) : color);
      }
    }
  }
}

function outline(canvas: PixelCanvas, points: readonly Point[], color: Rgb): void {
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    canvas.line(x, y, nx, ny, color);
  });
}

export interface DawnState {
  // 0 to 1 as the sun comes up.
  rise?: number;
  // Ticks since the sun finished rising.
  after?: number;
  // Ticks since the visitor clicked the hero, or -1 when idle.
  action?: number;
}

export function dawnLandmarks(width: number) {
  const narrow = width < 360;
  const tiny = width < 200;
  const towerX = Math.max(32, Math.round(width * (narrow ? 0.28 : 0.3)));
  const sunX = Math.max(towerX + 62, Math.round(width * (narrow ? 0.72 : 0.64)));
  const sunR = narrow ? 13 : 18;
  const chryslerX = Math.min(
    width - (tiny ? 22 : 28),
    Math.max(sunX + sunR + (tiny ? 12 : 16), Math.round(width * (narrow ? 0.8 : 0.74))),
  );
  const empireX = Math.min(
    width - (tiny ? 8 : 12),
    Math.max(chryslerX + (tiny ? 14 : 18), Math.round(width * (narrow ? 0.92 : 0.86))),
  );
  const wtcX = Math.max(tiny ? 8 : 12, Math.min(towerX - (tiny ? 22 : 36), Math.round(width * 0.13)));
  return { empireX, chryslerX, wtcX, horizon: 104, tiny };
}

function empireState(c: PixelCanvas, x: number, horizon: number, color: Rgb, tiny: boolean): void {
  const s = tiny ? 0.7 : 1;
  c.rect(x - Math.round(9 * s), horizon - Math.round(24 * s), Math.round(18 * s), Math.round(28 * s), color);
  c.rect(x - Math.round(6 * s), horizon - Math.round(34 * s), Math.round(12 * s), Math.round(10 * s), color);
  c.rect(x - Math.round(4 * s), horizon - Math.round(41 * s), Math.round(8 * s), Math.round(7 * s), color);
  c.rect(x - Math.round(2 * s), horizon - Math.round(46 * s), Math.max(3, Math.round(5 * s)), Math.round(5 * s), color);
  c.rect(x, horizon - Math.round(58 * s), 1, Math.round(13 * s), color);
}

function chrysler(c: PixelCanvas, x: number, horizon: number, color: Rgb, tiny: boolean): void {
  const s = tiny ? 0.7 : 1;
  c.rect(x - Math.round(7 * s), horizon - Math.round(22 * s), Math.round(14 * s), Math.round(26 * s), color);
  const crown = [
    [13, 24],
    [11, 27],
    [9, 30],
    [7, 33],
    [5, 36],
    [3, 39],
    [1, 42],
  ] as const;
  for (const [w, up] of crown) {
    const widthPx = Math.max(1, Math.round(w * s));
    c.rect(x - Math.floor(widthPx / 2), horizon - Math.round(up * s), widthPx, Math.max(2, Math.round(3 * s)), color);
  }
  c.rect(x, horizon - Math.round(54 * s), 1, Math.round(12 * s), color);
}

function oneWorldTrade(c: PixelCanvas, x: number, horizon: number, color: Rgb, tiny: boolean): void {
  const shaft = tiny ? 30 : 44;
  for (let y = 0; y < shaft; y++) {
    const half = Math.round((tiny ? 2 : 3) + (y / shaft) * (tiny ? 3 : 4));
    c.rect(x - half, horizon - shaft + y, half * 2, 1, color);
  }
  c.rect(x, horizon - shaft - (tiny ? 8 : 12), 1, tiny ? 8 : 12, color);
}

function facadeWindows(
  canvas: PixelCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  pane: Rgb,
  lit: Rgb,
  rand: () => number,
  size: number,
  step: number,
  litChance: number,
): void {
  if (w < size + 4 || h < size + 5) return;
  for (let wy = y + 3; wy < y + h - size - 1; wy += step) {
    for (let wx = x + 2; wx < x + w - size - 1; wx += step) {
      canvas.rect(wx, wy, size, size, rand() < litChance ? lit : pane);
    }
  }
}

function drawFarBuilding(
  canvas: PixelCanvas,
  x: number,
  w: number,
  top: number,
  horizon: number,
  body: Rgb,
  pane: Rgb,
  lit: Rgb,
  rand: () => number,
): void {
  const kind = rand();
  const base = horizon + 4;
  if (kind < 0.28 && w >= 12) {
    canvas.rect(x, top + 5, w, base - top - 5, body);
    canvas.rect(x + 2, top, w - 4, 6, body);
    canvas.rect(x + 2, top, w - 4, 1, mix(body, lit, 0.18));
    facadeWindows(canvas, x + 2, top, w - 4, base - top, pane, lit, rand, 1, 3, 0.16);
    return;
  }
  canvas.rect(x, top, w, base - top, body);
  canvas.rect(x, top, w, 1, mix(body, lit, 0.14));
  facadeWindows(canvas, x, top, w, base - top, pane, lit, rand, 1, 3, 0.14);
  if (kind < 0.5 && w >= 10) {
    const tx = x + Math.floor(w / 2) - 2;
    canvas.rect(tx, top - 5, 4, 4, body);
    canvas.rect(tx + 1, top - 1, 2, 2, body);
    canvas.rect(tx, top - 5, 4, 1, mix(body, lit, 0.2));
  } else if (kind < 0.72) {
    canvas.rect(x + Math.floor(w / 2), top - 6, 1, 6, body);
  } else if (kind < 0.86 && w >= 9) {
    canvas.rect(x + 2, top - 3, 2, 3, body);
    canvas.rect(x + w - 4, top - 4, 2, 4, body);
  }
}

export function dawnBeat(after: number) {
  const gold = Math.max(0, Math.min(1, after / 18));
  const windows = Math.max(0, Math.min(1, (after - 8) / 20));
  return {
    gold,
    windows,
    shade: after >= 18 && after < 36,
    settled: after >= DAWN_MORNING_TICKS,
  };
}

export interface DawnFrame {
  draw: (target: PixelCanvas, tick: number, state?: DawnState) => HeroBox;
}

interface Block {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  tall: number;
}

interface LitWindow {
  x: number;
  y: number;
  size: number;
  off: Rgb;
  lit: boolean;
}

export function createDawn(width: number, mode: ThemeMode): DawnFrame {
  const pal = PALETTES[mode];
  const dark = mode === "dark";
  const rand = seeded(71);
  const h = DAWN_HEIGHT;
  const narrow = width < 360;

  // 0 is the lightest tone and 1 the darkest in both themes.
  const tone = (t: number): Rgb => (dark ? mix(pal.ink, pal.paper, t) : mix(pal.paper, pal.ink, t));
  const hazed = (t: number, amount: number): Rgb => mix(tone(t), pal.haze, amount);

  const horizon = 104;
  const towerX = Math.max(32, Math.round(width * (narrow ? 0.28 : 0.3)));
  const sunX = Math.max(towerX + 62, Math.round(width * (narrow ? 0.72 : 0.64)));
  const sunR = narrow ? 13 : 18;

  // Sky: the page itself, warming toward the horizon.
  const sky = new PixelCanvas(width, h);
  for (let y = 24; y < horizon + 4; y++) {
    const t = Math.min(1, (y - 24) / (horizon - 24));
    for (let x = 0; x < width; x++) {
      const near = Math.max(0, 1 - Math.abs(x - sunX) / (width * 0.6));
      const amount = t * t * (0.3 + near * 0.7);
      if (amount < 0.22) continue;
      if (amount < 0.48 && ((x + y) & 1) === 1) continue;
      sky.set(x, y, mix(pal.paper, pal.haze, 0.22 + Math.min(1, amount) * 0.5));
    }
  }

  if (dark) {
    for (let i = 0; i < width / 10; i++) {
      const y = 8 + Math.floor(rand() * 50);
      sky.set(Math.floor(rand() * width), y, mix(pal.web, pal.paper, 0.35 + y / 100));
    }
  }

  const cloud = dark ? mix(pal.paper, pal.haze, 0.75) : mix(pal.paper, pal.ink, 0.2);
  for (let i = 0; i < Math.max(3, Math.floor(width / 120)); i++) {
    const cx = Math.floor(rand() * width);
    const cy = 40 + Math.floor(rand() * 36);
    const len = 30 + Math.floor(rand() * 60);
    sky.rect(cx, cy, len, 2, cloud);
    sky.rect(cx + 8, cy - 2, Math.max(8, len - 18), 2, cloud);
    sky.rect(cx + 5, cy + 2, Math.max(8, len - 12), 2, cloud);
  }

  const city = new PixelCanvas(width, h);

  // Far skyline, kept low behind the sun and the tower.
  const far = hazed(dark ? 0.3 : 0.14, 0.4);
  const farPane = mix(far, dark ? pal.paper : pal.ink, dark ? 0.42 : 0.28);
  const farLit = mix(pal.window, far, 0.12);
  const landmarks = dawnLandmarks(width);
  for (let x = -4; x < width; ) {
    const w = 8 + Math.floor(rand() * 14);
    const clear =
      Math.abs(x - sunX) < sunR * 1.8 ||
      Math.abs(x - towerX) < 40 ||
      Math.abs(x - landmarks.empireX) < 16 ||
      Math.abs(x - landmarks.chryslerX) < 14 ||
      Math.abs(x - landmarks.wtcX) < 12;
    const top = horizon - 8 - Math.floor(rand() * (clear ? 5 : 24));
    const body = mix(far, rand() < 0.5 ? pal.paper : pal.ink, 0.1 + rand() * 0.12);
    drawFarBuilding(city, x, w, top, horizon, body, farPane, farLit, rand);
    x += w + (rand() < 0.4 ? 2 : 0);
  }

  const spire = hazed(dark ? 0.2 : 0.26, 0.3);
  const spirePane = mix(spire, dark ? pal.paper : pal.ink, dark ? 0.45 : 0.3);
  const spireLit = mix(pal.window, spire, 0.08);
  oneWorldTrade(city, landmarks.wtcX, horizon, spire, landmarks.tiny);
  chrysler(city, landmarks.chryslerX, horizon, spire, landmarks.tiny);
  empireState(city, landmarks.empireX, horizon, spire, landmarks.tiny);
  const markW = landmarks.tiny ? 6 : 10;
  facadeWindows(city, landmarks.wtcX - markW / 2, horizon - (landmarks.tiny ? 28 : 40), markW, landmarks.tiny ? 26 : 38, spirePane, spireLit, rand, 1, 3, 0.2);
  facadeWindows(city, landmarks.chryslerX - markW / 2, horizon - (landmarks.tiny ? 18 : 22), markW, landmarks.tiny ? 16 : 20, spirePane, spireLit, rand, 1, 3, 0.18);
  facadeWindows(city, landmarks.empireX - markW / 2, horizon - (landmarks.tiny ? 20 : 24), markW, landmarks.tiny ? 18 : 22, spirePane, spireLit, rand, 1, 3, 0.18);

  city.rect(0, horizon, width, h - horizon, hazed(dark ? 0.5 : 0.1, 0.3));

  // A city in perspective, with an avenue running toward the sun.
  const focal = 130;
  const eye = 30;
  const project = (X: number, Y: number, Z: number): Point => [
    sunX + (X * focal) / Z,
    horizon + ((eye - Y) * focal) / Z,
  ];

  const road = dark ? mix(tone(0.6), pal.haze, 0.45) : mix(pal.paper, pal.haze, 0.5);
  polygon(city, [project(-6, 0, 600), project(6, 0, 600), project(6, 0, 6), project(-6, 0, 6)], road);
  const lane = mix(road, pal.sun, 0.35);
  const laneFar = project(0, 0, 420);
  const laneNear = project(0, 0, 14);
  city.line(laneFar[0], laneFar[1], laneNear[0], laneNear[1], lane);

  const blocks: Block[] = [];
  for (let z = 200; z > 16; ) {
    const depth = 12 + rand() * 6;
    const z0 = z - depth;
    for (const side of [-1, 1]) {
      const row: Block[] = [];
      let edge = 10;
      while (edge < 220) {
        const w = 12 + rand() * 10;
        const x0 = side === 1 ? edge : -edge - w;
        const tall = 8 + rand() * (z > 80 ? 20 : 12);
        row.push({ x0, x1: x0 + w, z0, z1: z, tall });
        edge += w + (rand() < 0.4 ? 5 : 1.5);
      }
      // Outer blocks first so the ones by the avenue overlap them.
      blocks.push(...row.reverse());
    }
    z = z0 - 4;
  }

  const windows: LitWindow[] = [];

  for (const b of blocks) {
    const f0 = project(b.x0, b.tall, b.z0);
    const f1 = project(b.x1, b.tall, b.z0);
    if (f1[0] < -300 || f0[0] > width + 300) continue;
    const f2 = project(b.x1, 0, b.z0);
    const f3 = project(b.x0, 0, b.z0);
    const r0 = project(b.x0, b.tall, b.z1);
    const r1 = project(b.x1, b.tall, b.z1);

    const d = Math.min(1, Math.max(0, 1 - (b.z0 - 12) / 200));
    const mist = (1 - d) * 0.45;
    const front = hazed(dark ? 0.4 + d * 0.4 : 0.22 + d * 0.45, mist);
    const side = hazed(dark ? 0.55 + d * 0.38 : 0.4 + d * 0.45, mist);
    const roof = hazed(dark ? 0.25 + d * 0.4 : 0.08 + d * 0.25, 0.25 + mist * 0.5);
    const edgeColor = tone(0.95);

    const inner = b.x0 > 0 ? b.x0 : b.x1;
    polygon(
      city,
      [project(inner, b.tall, b.z0), project(inner, b.tall, b.z1), project(inner, 0, b.z1), project(inner, 0, b.z0)],
      side,
    );
    if (b.tall < eye) polygon(city, [f0, f1, r1, r0], roof);
    polygon(city, [f0, f1, f2, f3], front);

    const fw = f1[0] - f0[0];
    const fh = f3[1] - f0[1];
    const pane = mix(front, dark ? pal.paper : pal.ink, dark ? 0.38 : 0.24);
    if (fw > 8 && fh > 6 && b.z0 < 170) {
      const size = fw > 22 ? 2 : 1;
      const colStep = size + 3;
      const rowStep = size + 3;
      const left = Math.round(f0[0]) + 2;
      const right = Math.round(f1[0]) - size - 1;
      const top = Math.round(f0[1]) + 3;
      const bottom = Math.min(h - 1, Math.round(f3[1]) - size - 1);
      for (let wy = top; wy < bottom; wy += rowStep) {
        for (let wx = left; wx < right; wx += colStep) {
          const already = rand() < (dark ? 0.18 : 0.12);
          const later = rand() < 0.35;
          city.rect(wx, wy, size, size, already ? pal.window : pane);
          if (already || later) windows.push({ x: wx, y: wy, size, off: pane, lit: already });
        }
      }
      outline(city, [f0, f1, f2, f3], mix(front, edgeColor, 0.45));
      if (b.tall < eye) outline(city, [f0, f1, r1, r0], mix(roof, edgeColor, 0.35));
      city.line(f0[0], f0[1], f1[0], f1[1], mix(roof, pal.sun, 0.25));
      city.line(f0[0], f0[1] + 1, f1[0], f1[1] + 1, mix(front, pal.paper, dark ? 0.08 : 0.18));

      if (b.tall < eye && fw > 18) {
        const mx = Math.round((f0[0] + r1[0]) / 2);
        const my = Math.round((f0[1] + r1[1]) / 2);
        const kind = rand();
        if (kind < 0.32) {
          city.rect(mx - 2, my - 5, 5, 4, side);
          city.rect(mx - 1, my - 1, 3, 2, side);
          city.rect(mx - 2, my - 5, 5, 1, roof);
        } else if (kind < 0.55) {
          city.rect(mx - 3, my - 3, 6, 3, side);
          city.rect(mx - 3, my - 3, 6, 1, roof);
        } else if (kind < 0.7) {
          city.rect(mx, my - 6, 1, 6, side);
        }
      }
    }
  }

  // Foreground rooftop on the left, falling away toward the avenue.
  const roofY = 146;
  const cornerX = towerX + 52;
  const near = tone(dark ? 0.78 : 0.7);
  const nearDark = tone(dark ? 0.93 : 0.92);
  const nearLight = mix(tone(dark ? 0.45 : 0.4), pal.sun, 0.22);
  const rim = mix(tone(dark ? 0.2 : 0.22), pal.sun, 0.4);
  const edgeAt = (x: number): number =>
    x <= cornerX ? roofY + 6 - ((x + 10) / (cornerX + 10)) * 8 : roofY - 2 + (x - cornerX) * 0.55;
  const dropX = cornerX + (h + 4 - (roofY - 2)) / 0.55;

  polygon(
    city,
    [
      [-10, roofY + 6],
      [cornerX, roofY - 2],
      [dropX, h + 4],
      [-10, h + 4],
    ],
    (x, y) => (y - edgeAt(x) > 34 ? nearDark : near),
  );
  for (let i = 0; i < 4; i++) {
    const color = i === 0 ? rim : i === 3 ? nearDark : nearLight;
    city.line(-10, roofY + 6 + i, cornerX, roofY - 2 + i, color);
    city.line(cornerX, roofY - 2 + i, dropX, h + 4 + i, color);
  }

  const chimneyX = towerX - 78;
  if (chimneyX > -10) {
    const base = Math.round(edgeAt(chimneyX)) + 12;
    city.rect(chimneyX, base - 26, 12, 26, nearDark);
    city.rect(chimneyX + 8, base - 26, 4, 26, near);
    city.rect(chimneyX - 2, base - 28, 16, 3, rim);
    for (let y = base - 22; y < base; y += 4) city.rect(chimneyX + 1, y, 6, 1, near);
  }
  const ventX = towerX - 46;
  const ventBase = Math.round(edgeAt(ventX)) + 22;
  city.rect(ventX, ventBase - 10, 16, 10, nearDark);
  city.rect(ventX - 1, ventBase - 11, 18, 2, rim);
  for (let y = ventBase - 7; y < ventBase - 1; y += 3) city.rect(ventX + 2, y, 12, 1, near);

  // Water tower.
  const tankW = 46;
  const tankTop = 92;
  const tankH = 30;
  const deck = tankTop + tankH;
  const feet = roofY + 14;
  const left = towerX - tankW / 2;
  const wood = tone(0.55);
  const woodDark = tone(0.88);
  const woodLight = mix(tone(dark ? 0.2 : 0.22), pal.sun, 0.3);

  const legs = [left + 3, left + 15, left + tankW - 17, left + tankW - 5];
  for (const lx of legs) city.rect(lx, deck, 2, feet - deck, woodDark);
  for (let i = 0; i < legs.length - 1; i++) {
    city.line(legs[i], deck + 3, legs[i + 1] + 1, feet - 1, woodDark);
    city.line(legs[i + 1] + 1, deck + 3, legs[i], feet - 1, woodDark);
  }
  city.rect(left + 2, Math.round((deck + feet) / 2), tankW - 4, 1, woodDark);

  for (let x = 0; x < tankW; x++) {
    const t = x / (tankW - 1);
    for (let y = 0; y < tankH; y++) {
      const px = left + x;
      const py = tankTop + y;
      let color = t > 0.72 ? woodLight : t < 0.28 ? woodDark : wood;
      if (x % 5 === 0) color = woodDark;
      city.set(px, py, color);
    }
  }
  for (const hoop of [4, 12, 20, 27]) city.rect(left, tankTop + hoop, tankW, 1, nearDark);

  city.rect(left - 4, deck, tankW + 8, 3, nearDark);
  city.rect(left - 4, deck, tankW + 8, 1, rim);

  const ladderX = left + tankW + 1;
  city.rect(ladderX, tankTop + 2, 1, feet - tankTop - 2, woodDark);
  city.rect(ladderX + 4, tankTop + 2, 1, feet - tankTop - 2, woodDark);
  for (let y = tankTop + 4; y < feet; y += 4) city.rect(ladderX, y, 5, 1, woodDark);

  // Roof with a flat cap where Spidey sits.
  const capY = tankTop - 14;
  const cap: Point[] = [
    [left - 3, tankTop + 1],
    [towerX - 9, capY],
    [towerX + 9, capY],
    [left + tankW + 3, tankTop + 1],
  ];
  polygon(city, cap, (x) => (x > towerX + 4 ? woodLight : wood));
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    city.line(towerX - 9 + t * 18, capY, left - 3 + t * (tankW + 6), tankTop, woodDark);
  }
  outline(city, cap, nearDark);
  city.rect(left - 3, tankTop, tankW + 6, 2, nearDark);
  city.rect(towerX - 10, capY - 1, 20, 2, rim);

  // A web in the corner between the tank and its legs.
  const webColor = dark ? mix(pal.web, pal.paper, 0.5) : mix(pal.web, pal.ink, 0.25);
  const wx = left + 5;
  const wy = deck + 3;
  const spoke = (i: number, r: number): Point => {
    const a = (i / 3) * (Math.PI / 2);
    return [wx + Math.cos(a) * r, wy + Math.sin(a) * r];
  };
  for (let i = 1; i < 3; i++) city.line(wx, wy, ...spoke(i, 12), webColor);
  for (const r of [5, 10]) {
    for (let i = 0; i < 3; i++) city.line(...spoke(i, r), ...spoke(i + 1, r), webColor);
  }

  const visible = windows.filter(({ x, y, lit, off }) => {
    if (x < 0 || x >= width || y < 0 || y >= h) return false;
    const i = (y * width + x) * 4;
    const [r, g, b] = lit ? pal.window : off;
    return city.data[i] === r && city.data[i + 1] === g && city.data[i + 2] === b;
  });

  const scale = 1;
  const heroW = WATCHING[0].length * scale;
  const heroH = WATCHING.length * scale;
  const heroX = towerX - Math.floor(heroW / 2);
  const heroY = capY - 1 - 24;
  const bird = dark ? mix(pal.web, pal.paper, 0.4) : mix(pal.ink, pal.paper, 0.2);
  const glow = mix(pal.glow, pal.paper, 0.3);

  const draw = (target: PixelCanvas, tick: number, state: DawnState = {}): HeroBox => {
    const rise = state.rise ?? 1;
    const after = state.after ?? DAWN_MORNING_TICKS;
    const action = state.action ?? -1;
    const morning = dawnBeat(rise >= 1 ? after : 0);
    target.data.set(sky.data);

    const sunY = Math.round(horizon + sunR - rise * (sunR + 14));
    const reach = sunR * 3;
    for (let y = -reach; y <= reach; y++) {
      for (let x = -reach; x <= reach; x++) {
        const d = Math.hypot(x, y);
        if (d > sunR && d <= sunR + 5) target.set(sunX + x, sunY + y, glow);
        else if (d > sunR + 5 && d < sunR + 12 && ((sunX + x + sunY + y) & 1) === 0) {
          target.set(sunX + x, sunY + y, glow);
        }
      }
    }
    target.disc(sunX, sunY, sunR, pal.sun);
    for (const dy of [5, 9, 13]) {
      if (dy >= sunR) continue;
      const half = Math.floor(Math.sqrt(sunR * sunR - dy * dy));
      target.rect(sunX - half, sunY + dy, half * 2 + 1, 1, glow);
    }

    for (let i = 0; i < 4; i++) {
      const bx = Math.round(((tick * 0.5 + i * 23 + width * 0.45) % (width + 60)) - 30);
      const by = 36 + (i % 2) * 7 + i * 2;
      const up = Math.floor(tick / 4 + i) % 2 === 0;
      target.set(bx, by, bird);
      target.set(bx - 1, by - (up ? 1 : 0), bird);
      target.set(bx + 1, by - (up ? 1 : 0), bird);
      target.set(bx - 2, by - (up ? 2 : -1), bird);
      target.set(bx + 2, by - (up ? 2 : -1), bird);
    }

    const src = city.data;
    const dst = target.data;
    for (let i = 0; i < src.length; i += 4) {
      if (src[i + 3] === 0) continue;
      dst[i] = src[i];
      dst[i + 1] = src[i + 1];
      dst[i + 2] = src[i + 2];
      dst[i + 3] = 255;
    }

    if (morning.gold > 0) {
      const far = project(0, 0, 400);
      const near = project(0, 0, 400 - morning.gold * 386);
      target.line(far[0], far[1], near[0], near[1], pal.sun);
      if (morning.gold > 0.7) target.line(near[0] + 1, near[1] - 8, near[0] + 1, near[1], pal.glow);
    }

    const front = horizon + morning.windows * (h - horizon);
    visible.forEach((w, i) => {
      if (morning.windows > 0 && w.y <= front) {
        target.rect(w.x, w.y, w.size, w.size, pal.window);
        return;
      }
      if ((i * 13 + Math.floor(tick / 16)) % 9 === 0) target.rect(w.x, w.y, w.size, w.size, w.off);
    });

    let rows: readonly string[] = morning.shade
      ? SHADING
      : Math.floor(tick / 8) % 2
        ? SWINGING_LEG
        : WATCHING;
    let y = heroY;
    if (action >= 0) {
      rows = SPRITES.wave;
      y -= action < 6 ? Math.round(Math.sin((action / 6) * Math.PI) * 4) : 0;
    }
    drawHero(target, rows, heroX, y, scale);
    return { x: heroX, y, width: heroW, height: heroH };
  };

  return { draw };
}

