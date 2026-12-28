import { SWINGING_LEG, WATCHING } from "./spidey";
import { drawHero, hex, PixelCanvas, seeded, SPRITES, threshold, type HeroBox, type Rgb } from "./skyline";
import type { ThemeMode } from "./theme";

export { SWINGING_LEG, WATCHING };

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
  // Ticks since the visitor clicked the hero, or -1 when idle.
  action?: number;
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
      if (amount > threshold(x, y)) sky.set(x, y, mix(pal.paper, pal.haze, 0.2 + amount * 0.6));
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
    for (let row = 0; row < 4; row++) {
      const inset = row * 7 + Math.floor(rand() * 6);
      for (let x = inset; x < len - inset; x++) {
        if (rand() < 0.85) sky.set(cx + x, cy + row * 2, cloud);
      }
    }
  }

  const city = new PixelCanvas(width, h);

  // Far skyline, kept low behind the sun and the tower.
  const far = hazed(dark ? 0.3 : 0.14, 0.4);
  for (let x = -4; x < width; ) {
    const w = 5 + Math.floor(rand() * 11);
    const clear = Math.abs(x - sunX) < sunR * 1.8 || Math.abs(x - towerX) < 40;
    const top = horizon - 6 - Math.floor(rand() * (clear ? 6 : 22));
    city.rect(x, top, w, horizon - top + 4, far);
    if (!clear && rand() < 0.15) city.rect(x + Math.floor(w / 2), top - 6, 1, 6, far);
    x += w;
  }

  const spireX = Math.round(width * (narrow ? 0.92 : 0.84));
  const spire = hazed(dark ? 0.2 : 0.26, 0.3);
  city.rect(spireX - 8, horizon - 30, 16, 34, spire);
  city.rect(spireX - 5, horizon - 40, 10, 10, spire);
  city.rect(spireX - 3, horizon - 46, 6, 6, spire);
  city.rect(spireX, horizon - 58, 1, 12, spire);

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
  const lane = mix(road, pal.sun, 0.6);
  for (let z = 10; z < 400; z *= 1.2) {
    const a = project(0, 0, z);
    const b = project(0, 0, z * 1.08);
    city.line(a[0], a[1], b[0], b[1], lane);
  }

  const blocks: Block[] = [];
  for (let z = 220; z > 12; ) {
    const depth = 5 + rand() * 5;
    const z0 = z - depth;
    for (const side of [-1, 1]) {
      const row: Block[] = [];
      let edge = 8;
      while (edge < 260) {
        const w = 7 + rand() * 9;
        const x0 = side === 1 ? edge : -edge - w;
        const tall = 5 + rand() * (z > 70 ? 30 : 16);
        row.push({ x0, x1: x0 + w, z0, z1: z, tall });
        edge += w + (rand() < 0.25 ? 4 : 0.4);
      }
      // Outer blocks first so the ones by the avenue overlap them.
      blocks.push(...row.reverse());
    }
    z = z0 - 2.5;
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
    const lit = mix(side, pal.sun, dark ? 0.2 : 0.14);
    polygon(
      city,
      [project(inner, b.tall, b.z0), project(inner, b.tall, b.z1), project(inner, 0, b.z1), project(inner, 0, b.z0)],
      (x, y) => ((x + y) % 4 === 0 ? lit : side),
    );
    if (b.tall < eye) polygon(city, [f0, f1, r1, r0], roof);
    polygon(city, [f0, f1, f2, f3], front);

    const fw = f1[0] - f0[0];
    const fh = f3[1] - f0[1];
    if (fw > 9) {
      const step = Math.max(3, Math.round(fw / 6));
      const size = Math.max(1, Math.floor(step / 2));
      for (let wy = Math.round(f0[1]) + step; wy < Math.min(h, f3[1] - size); wy += step + 1) {
        for (let wx = Math.round(f0[0]) + 2; wx < f1[0] - size - 1; wx += step) {
          const roll = rand();
          if (roll < 0.1) {
            city.rect(wx, wy, size, size, pal.window);
            windows.push({ x: wx, y: wy, size, off: front });
          } else if (roll < 0.6) {
            city.rect(wx, wy, size, size, side);
          }
        }
      }
      outline(city, [f0, f1, f2, f3], mix(front, edgeColor, 0.55));
      if (b.tall < eye) outline(city, [f0, f1, r1, r0], mix(roof, edgeColor, 0.45));
      city.line(f0[0], f0[1], f1[0], f1[1], mix(roof, pal.sun, 0.3));

      // Rooftop clutter.
      if (b.tall < eye && fw > 18) {
        const mx = Math.round((f0[0] + r1[0]) / 2);
        const my = Math.round((f0[1] + r1[1]) / 2);
        const s = Math.max(2, Math.round(fw / 10));
        const kind = rand();
        if (kind < 0.3) {
          city.rect(mx - s, my - s * 3, s * 2, s * 2, side);
          city.rect(mx - s + 1, my - s, 1, s, side);
          city.rect(mx + s - 2, my - s, 1, s, side);
          city.rect(mx - s / 2, my - s * 3 - 1, s, 1, side);
        } else if (kind < 0.55) {
          city.rect(mx - s, my - s, s * 2, s, side);
          city.rect(mx - s, my - s, s * 2, 1, roof);
        } else if (kind < 0.7) {
          city.rect(mx, my - s * 4, 1, s * 4, side);
        }
      }
    } else if (fh > 3 && rand() < 0.25) {
      city.set(f0[0] + fw / 2, f0[1] + 2, pal.window);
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
    (x, y) => (((y - edgeAt(x)) / 50) * 0.8 > threshold(x, y) ? nearDark : near),
  );
  const seam = mix(near, nearLight, 0.5);
  for (let i = -20; i <= 4; i++) {
    const bx = sunX + i * 50;
    for (let y = roofY; y < h; y++) {
      const x = sunX + ((bx - sunX) * (y - horizon)) / (h - horizon);
      if (y > edgeAt(x) + 6 && (y + i) % 3 !== 0) city.set(x, y, seam);
    }
  }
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
      let color = t > 0.55 + threshold(px, py) * 0.3 ? woodLight : t < 0.25 + threshold(px, py) * 0.2 ? woodDark : wood;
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
  polygon(city, cap, (x, y) => (x > towerX + 4 + threshold(x, y) * 4 ? woodLight : wood));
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

  const visible = windows.filter(({ x, y }) => {
    if (x < 0 || x >= width || y < 0 || y >= h) return false;
    const i = (y * width + x) * 4;
    return city.data[i] === pal.window[0] && city.data[i + 1] === pal.window[1] && city.data[i + 2] === pal.window[2];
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
    const action = state.action ?? -1;
    target.data.set(sky.data);

    const sunY = Math.round(horizon + sunR - rise * (sunR + 14));
    const reach = sunR * 3;
    for (let y = -reach; y <= reach; y++) {
      for (let x = -reach; x <= reach; x++) {
        const d = Math.hypot(x, y);
        if (d > sunR && d < reach && (1 - (d - sunR) / (reach - sunR)) * 0.8 > threshold(sunX + x, sunY + y)) {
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

    visible.forEach((w, i) => {
      if ((i * 13 + Math.floor(tick / 16)) % 9 === 0) target.rect(w.x, w.y, w.size, w.size, w.off);
    });

    let rows: readonly string[] = Math.floor(tick / 8) % 2 ? SWINGING_LEG : WATCHING;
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

