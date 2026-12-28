import { drawHero, HERO, hex, PixelCanvas, seeded, SPRITES, threshold, type HeroBox, type Rgb, type SceneFrame, type SceneState } from "./skyline";
import type { ThemeMode } from "./theme";

export const LOST_HEIGHT = 120;
export const LOST_MIN_WIDTH = 180;

const PALETTES = {
  dark: { top: "#14131f", bottom: "#7a3b4a", far: "#352a40", near: "#1a1822", light: "#f0b45a", orb: "#efe6cf", page: "#16151a", web: "#d9d6cf" },
  light: { top: "#faf8f4", bottom: "#efb7a6", far: "#d4b8b8", near: "#8a7a88", light: "#fff0c8", orb: "#f0a060", page: "#faf8f4", web: "#5f5b66" },
} as const;

const DIGITS: Record<"4" | "0", readonly string[]> = {
  "4": ["....##", "...###", "..#.##", ".#..##", "######", "....##", "....##"],
  "0": [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
};

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

/** A rooftop billboard digit made of blocks. */
function digit(c: PixelCanvas, d: "4" | "0", x: number, y: number, s: number, fill: Rgb, shade: Rgb, rim: Rgb): void {
  const cells: Array<[number, number]> = [];
  DIGITS[d].forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (ch === "#") cells.push([x + i * s, y + j * s]);
    });
  });
  for (const [cx, cy] of cells) c.rect(cx - 1, cy - 1, s + 4, s + 4, rim);
  for (const [cx, cy] of cells) c.rect(cx + 2, cy + 2, s, s, shade);
  for (const [cx, cy] of cells) c.rect(cx, cy, s, s, fill);
}

export function createLost(width: number, mode: ThemeMode): SceneFrame {
  const p = PALETTES[mode];
  const top = hex(p.top);
  const bottom = hex(p.bottom);
  const far = hex(p.far);
  const near = hex(p.near);
  const light = hex(p.light);
  const orb = hex(p.orb);
  const page = hex(p.page);
  const web = hex(p.web);
  const h = LOST_HEIGHT;
  const rand = seeded(404);
  const base = new PixelCanvas(width, h);

  const bands = [0, 0.33, 0.66, 1].map((t) => mix(top, bottom, t));
  for (let y = 0; y < h; y++) {
    const t = Math.min(1, y / 80) * 3;
    const lo = Math.floor(t);
    const hi = Math.min(3, lo + 1);
    for (let x = 0; x < width; x++) base.set(x, y, t - lo > threshold(x, y) ? bands[hi] : bands[lo]);
  }
  if (mode === "dark") {
    for (let i = 0; i < width / 8; i++) base.set(Math.floor(rand() * width), Math.floor(rand() * 45), hex("#e8e3d6"));
  }
  const orbX = Math.round(width * 0.82);
  for (let y = -8; y <= 8; y++) {
    for (let x = -8; x <= 8; x++) {
      if (Math.hypot(x, y) > 8.3) continue;
      if (mode === "dark" && Math.hypot(x - 4, y + 3) <= 7) continue;
      base.set(orbX + x, 22 + y, orb);
    }
  }

  for (let x = -4; x < width; ) {
    const w = 10 + Math.floor(rand() * 18);
    const t = 40 + Math.floor(rand() * 30);
    base.rect(x, t, w, h - t, far);
    x += w;
  }
  for (let x = -4; x < width; ) {
    const w = 12 + Math.floor(rand() * 20);
    const t = 66 + Math.floor(rand() * 18);
    base.rect(x, t, w, h - t, near);
    for (let wy = t + 4; wy < h - 20; wy += 4) {
      for (let wx = x + 2; wx < x + w - 2; wx += 3) if (rand() < 0.2) base.rect(wx, wy, 2, 2, light);
    }
    x += w;
  }

  const cx = Math.floor(width / 2);
  const s = width < 260 ? 4 : 5;
  const dw = 6 * s;
  const gap = s + 2;
  const total = dw * 3 + gap * 2;
  const left = cx - Math.floor(total / 2);
  const roof = 96;
  const digitTop = roof - 7 * s - 4;
  const edge = mix(near, bottom, 0.4);

  // The rooftop the sign stands on.
  base.rect(left - 12, roof, total + 24, h - roof, near);
  base.rect(left - 14, roof, total + 28, 2, edge);
  for (let x = left - 8; x < left + total + 8; x += 6) if ((x * 7) % 3) base.rect(x, roof + 5, 2, 2, light);

  const fill = mode === "dark" ? hex("#e9dcc0") : hex("#f7f3ea");
  const shade = mode === "dark" ? hex("#8e1f24") : hex("#b23a2f");
  (["4", "0", "4"] as const).forEach((d, i) => {
    const x = left + i * (dw + gap);
    base.rect(x + s, roof - 4, 1, 4, HERO.k);
    base.rect(x + dw - s, roof - 4, 1, 4, HERO.k);
    digit(base, d, x, digitTop, s, fill, shade, HERO.k);
  });

  // Dissolve into the page.
  for (let y = h - 16; y < h; y++) {
    const t = (y - (h - 16) + 1) / 16;
    const tone = mix(near, page, Math.min(1, t * 1.2));
    for (let x = 0; x < width; x++) {
      if (t > threshold(x, y)) base.data[(y * width + x) * 4 + 3] = 0;
      else base.set(x, y, tone);
    }
  }

  const heroX = cx - 14;
  const heroY = digitTop - 24;
  const range: HeroBox = { x: heroX, y: heroY - 2, width: 28, height: 36 };

  const draw = (target: PixelCanvas, tick: number, state: SceneState = {}): HeroBox => {
    const enter = state.enter ?? 1;
    const action = state.action ?? -1;
    target.data.set(base.data);

    // A snapped web line swaying above the left 4.
    const lx = left + dw - s;
    const sway = Math.sin(tick / 10) * 2;
    for (let y = 0; y < 26; y++) target.set(lx + sway * (y / 26), y, web);
    target.set(lx + sway - 1, 26, web);
    target.set(lx + sway + 1, 27, web);

    // Bulbs chasing along the roof edge.
    for (let i = 0; i * 8 < total + 20; i++) {
      const on = (i + Math.floor(tick / 4)) % 4 === 0;
      target.set(left - 10 + i * 8, roof - 1, on ? light : edge);
    }

    let rows: readonly string[] = action >= 0 || tick % 90 > 72 ? SPRITES.shrug : SPRITES.lost;
    let y = heroY;
    if (enter < 1) {
      const fall = Math.min(1, enter / 0.8);
      y = Math.round(-34 + (heroY + 34) * fall * fall);
      if (fall < 1) rows = SPRITES.leap;
    }
    if (action >= 0 && action < 6) y -= Math.round(Math.sin((action / 6) * Math.PI) * 3);
    drawHero(target, rows, heroX, y);

    if (enter >= 1) {
      // A question mark bobbing over his head.
      const bob = Math.round(Math.sin(tick / 6));
      target.sprite([".yyy.", "y...y", "...y.", "..y..", ".....", "..y.."], heroX + 24, y - 6 + bob, { y: mode === "dark" ? HERO.y : HERO.d });
    }
    return { x: heroX, y, width: 28, height: 34 };
  };

  return { base, range, draw };
}
