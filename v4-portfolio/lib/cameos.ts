import { CAMEO_SPRITES } from "./avengers";
import type { PixelCanvas, Rgb, SceneId } from "./skyline";

export { CAMEO_SPRITES };

function hex(value: string): Rgb {
  const n = parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const P: Record<string, Rgb> = {
  r: hex("#c9302c"),
  d: hex("#7e1c22"),
  y: hex("#e8b23e"),
  c: hex("#9fe8ff"),
  w: hex("#f4f1ea"),
  b: hex("#2f55b0"),
  n: hex("#1d2f66"),
  g: hex("#5aa04a"),
  G: hex("#3b7034"),
  v: hex("#7a4fa8"),
  k: hex("#141318"),
  s: hex("#b8bcc6"),
  S: hex("#6f7584"),
  h: hex("#e6c36a"),
  f: hex("#e0b08a"),
  o: hex("#ff9a3c"),
  p: hex("#4b4460"),
  R: hex("#ec5a4c"),
  Y: hex("#ffe08a"),
  B: hex("#4f7ad6"),
  l: hex("#8fd06a"),
  V: hex("#a06fd0"),
  m: hex("#4e2f73"),
  F: hex("#b98462"),
  q: hex("#6e6688"),
  a: hex("#2c3040"),
  A: hex("#474e66"),
  W: hex("#8a5a3a"),
  D: hex("#cfc6b4"),
  E: hex("#9c9486"),
};

export const CAMEO_PALETTE: Readonly<Record<string, Rgb>> = P;

export interface CameoContext {
  width: number;
  cx: number;
  near: Rgb;
  light: Rgb;
}

function shield(c: PixelCanvas, x: number, y: number, spin = 0): void {
  c.disc(x, y, 7, P.k);
  c.disc(x, y, 6, P.r);
  c.disc(x, y, 4, P.w);
  c.disc(x, y, 3, P.r);
  c.disc(x, y, 2, P.b);
  c.set(x, y, P.w);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.set(x + dx, y + dy, P.w);
  const a = spin * 0.9;
  c.set(x + Math.cos(a) * 5, y + Math.sin(a) * 5, P.w);
  c.set(x - Math.cos(a) * 5, y - Math.sin(a) * 5, P.w);
}

const WOOD = hex("#8a5a3a");
const SIGN = ["..c..", ".c.c.", "ccccc", "c...c", "c...c"];

function hammer(c: PixelCanvas, x: number, y: number): void {
  c.rect(x - 2, y + 6, 4, 11, P.k);
  c.rect(x - 1, y + 6, 2, 10, WOOD);
  c.rect(x - 7, y - 1, 14, 9, P.k);
  c.rect(x - 6, y, 12, 7, P.s);
  c.rect(x - 5, y + 1, 6, 1, P.w);
  c.rect(x - 6, y + 5, 12, 2, P.S);
}

function spark(c: PixelCanvas, x: number, y: number, tick: number, color: Rgb): void {
  const dir = tick % 2 ? 1 : -1;
  c.line(x, y, x + 3 * dir, y - 3, color);
  c.line(x + 3 * dir, y - 3, x + 2 * dir, y - 6, color);
}

function ring(c: PixelCanvas, x: number, y: number, r: number, color: Rgb, gap = 0): void {
  const steps = Math.max(12, Math.round(r * 7));
  for (let i = 0; i < steps; i++) {
    if (gap && i % gap === 0) continue;
    const a = (i / steps) * Math.PI * 2;
    c.set(x + Math.cos(a) * r, y + Math.sin(a) * r, color);
  }
}

function paint(c: PixelCanvas, rows: readonly string[], x: number, y: number): void {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (!P[row[i]]) continue;
      c.set(x + i - 1, y + j, P.k);
      c.set(x + i + 1, y + j, P.k);
      c.set(x + i, y + j - 1, P.k);
      c.set(x + i, y + j + 1, P.k);
    }
  });
  c.sprite(rows, x, y, P);
}

function stand(c: PixelCanvas, rows: readonly string[], x: number, floor: number): void {
  paint(c, rows, Math.round(x - rows[0].length / 2), floor - rows.length);
}

function puff(c: PixelCanvas, x: number, y: number, r: number, light: Rgb, dark: Rgb): void {
  c.disc(x, y, r, dark);
  c.disc(x - 1, y - 1, Math.max(0, r - 1), light);
}

function rooftop(c: PixelCanvas, x: number, top: number, w: number, ctx: CameoContext): void {
  c.rect(x, top, w, 68 - top, ctx.near);
  for (let wy = top + 4; wy < 66; wy += 5) {
    for (let wx = x + 3; wx < x + w - 3; wx += 5) {
      if ((wx * 3 + wy) % 4 === 0) c.rect(wx, wy, 2, 2, ctx.light);
    }
  }
}

// Where a cameo stands on each side of the hero, or null when there is no room.
export function cameoSpots(width: number, cx: number): { left: number; right: number } | null {
  if (width < 420) return null;
  const offset = Math.max(150, Math.min(Math.floor(width * 0.3), 230));
  return { left: cx - offset, right: cx + offset };
}

export function drawCameoBase(c: PixelCanvas, id: SceneId, ctx: CameoContext): void {
  const spots = cameoSpots(ctx.width, ctx.cx);
  if (!spots) return;
  const { left, right } = spots;
  if (id === "intro") {
    // Avengers tower.
    c.rect(right - 10, 10, 20, 58, ctx.near);
    c.rect(right - 14, 16, 28, 3, ctx.near);
    c.rect(right - 1, 2, 2, 8, ctx.near);
    c.sprite(SIGN, right - 5, 22, P, 2);
  } else if (id === "experience") {
    rooftop(c, left - 18, 50, 36, ctx);
    rooftop(c, right - 12, 44, 24, ctx);
  } else if (id === "live") {
    rooftop(c, right - 18, 56, 40, ctx);
  } else if (id === "projects") {
    rooftop(c, left - 38, 52, 70, ctx);
  } else {
    rooftop(c, left - 26, 52, 52, ctx);
    rooftop(c, right - 30, 48, 60, ctx);
  }
}

function ironMan(c: PixelCanvas, x: number, y: number, tick: number, reach: number): void {
  const cycle = tick % 90;
  const firing = cycle >= 50 && cycle < 66;
  const px = Math.round(x + Math.sin(tick / 22) * reach);
  const py = Math.round(y + Math.sin(tick / 9) * 3);
  const rows = firing ? CAMEO_SPRITES.ironmanFire : CAMEO_SPRITES.ironman;
  const flame = 3 + (tick % 3) * 2;
  for (const [fx, fy] of [[px - 8, py + 29], [px - 1, py + 30]]) {
    c.rect(fx - 1, fy, 3, flame, P.y);
    c.rect(fx, fy, 1, flame - 1, P.Y);
    c.set(fx - 1, fy + flame, P.o);
  }
  paint(c, rows, px - 13, py);
  if (firing) {
    const len = Math.min(reach + 18, (cycle - 50) * 6);
    const hx = px + 12;
    const hy = py + 12;
    c.rect(hx, hy - 1, len, 3, P.y);
    c.rect(hx, hy, len, 1, P.w);
    c.disc(hx, hy, 2, P.Y);
    c.disc(hx + len, hy, 3 + (tick % 2), P.y);
    c.disc(hx + len, hy, 1, P.w);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + tick * 0.4;
      c.set(hx + len + Math.cos(a) * 6, hy + Math.sin(a) * 6, P.Y);
    }
  }
}

function captain(c: PixelCanvas, x: number, floor: number, tick: number, reach: number): void {
  const cycle = tick % 80;
  const throwing = cycle >= 30 && cycle < 64;
  stand(c, throwing ? CAMEO_SPRITES.capThrow : CAMEO_SPRITES.cap, x, floor + (cycle < 30 && cycle % 20 > 10 ? 1 : 0));
  if (!throwing) {
    shield(c, x + 9, floor - 13);
    return;
  }
  const t = (cycle - 30) / 34;
  const out = Math.sin(t * Math.PI);
  const sx = Math.round(x + 12 + out * reach);
  const sy = Math.round(floor - 18 - Math.sin(t * Math.PI * 2) * 6 - out * 4);
  for (let i = 1; i <= 3; i++) {
    const back = t < 0.5 ? -1 : 1;
    c.set(sx + back * (6 + i * 3), sy + (i % 2 ? -2 : 2), P.w);
  }
  shield(c, sx, sy, tick);
}

function mjolnir(c: PixelCanvas, x: number, floor: number, tick: number): void {
  const cycle = tick % 70;
  const charged = cycle >= 40;
  const lift = charged ? Math.round(Math.sin(((cycle - 40) / 30) * Math.PI) * 6) : 0;
  const shake = charged && cycle < 48 ? (tick % 2 ? 1 : -1) : 0;
  hammer(c, x + shake, floor - 16 - lift);
  if (charged) {
    spark(c, x - 8, floor - 12 - lift, tick, P.c);
    spark(c, x + 8, floor - 10 - lift, tick + 1, P.c);
    if (tick % 3 === 0) c.rect(x - 5, floor - 15 - lift, 10, 1, P.c);
  }
}

function thor(c: PixelCanvas, x: number, floor: number, tick: number): void {
  const cycle = tick % 90;
  const raised = cycle >= 40 && cycle < 72;
  const flutter = tick % 8 < 4 ? 0 : 1;
  const hx = x + 10;
  const hy = floor - 39;
  if (raised) {
    // A storm cloud gathers over the hammer.
    const grow = Math.min(1, (cycle - 40) / 8);
    for (let i = -2; i <= 2; i++) {
      const r = Math.max(1, Math.round((5 - Math.abs(i)) * grow));
      puff(c, hx + i * 6, Math.max(4, hy - 14) + (i % 2), r, P.S, P.a);
    }
  }
  stand(c, raised ? CAMEO_SPRITES.thorRaise : CAMEO_SPRITES.thor, x, floor);
  c.rect(x - 15 - flutter, floor - 18, 2, 3, P.r);
  if (!raised) {
    // Twirling the hammer at his side.
    const a = tick * 0.7;
    const sx = x + 10;
    const sy = floor - 13;
    const ex = sx + Math.cos(a) * 7;
    const ey = sy + Math.sin(a) * 7;
    c.line(sx, sy, ex, ey, WOOD);
    c.rect(ex - 4, ey - 3, 8, 6, P.k);
    c.rect(ex - 3, ey - 2, 6, 4, P.s);
    return;
  }
  hammer(c, hx, hy);
  if (cycle >= 48 && cycle < 64) {
    let bx = hx;
    for (let y = Math.max(4, hy - 14) + 3; y < hy; y += 3) {
      const nx = hx + (((y + tick) * 7) % 7) - 3;
      c.line(bx, y, nx, Math.min(hy, y + 3), P.w);
      c.line(bx + 1, y, nx + 1, Math.min(hy, y + 3), P.c);
      bx = nx;
    }
    ring(c, hx, hy + 3, 8 + (cycle % 3), P.c, 3);
  } else {
    spark(c, hx - 8, hy + 4, tick, P.c);
    spark(c, hx + 8, hy + 4, tick + 1, P.c);
  }
}

function strange(c: PixelCanvas, x: number, floor: number, tick: number, portal: boolean): void {
  if (portal) {
    const px = x - 36;
    const py = floor - 18;
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const wobble = 13 + ((Math.floor(a * 10) + tick) % 3 === 0 ? 1 : 0);
      c.set(px + Math.cos(a) * wobble, py + Math.sin(a) * wobble, P.o);
      if ((Math.floor(a * 20) + tick) % 2 === 0) c.set(px + Math.cos(a) * 11, py + Math.sin(a) * 11, P.y);
    }
    for (let i = 0; i < 4; i++) {
      const a = tick * 0.25 + i * 1.6;
      c.set(px + Math.cos(a) * 16, py + Math.sin(a) * 16, P.o);
    }
  }
  const hover = 3 + Math.round(Math.sin(tick / 8) * 2);
  const casting = tick % 60 >= 20;
  const feet = floor - hover;
  for (let i = -2; i <= 2; i++) {
    const lift = (tick + i * 3) % 4 < 2 ? 1 : 0;
    puff(c, x + i * 3, feet - 1 - lift + Math.abs(i), 2, P.V, P.v);
  }
  stand(c, casting ? CAMEO_SPRITES.strangeCast : CAMEO_SPRITES.strange, x, feet);
  if (casting) {
    for (const s of [-1, 1]) {
      const rx = x + s * 12;
      const ry = feet - 19;
      ring(c, rx, ry, 6, P.o);
      ring(c, rx, ry, 4, P.y, 2);
      ring(c, rx, ry, 2, P.Y);
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.3 * s + i * 1.57;
        c.set(rx + Math.cos(a) * 8, ry + Math.sin(a) * 8, P.o);
      }
    }
  }
}

function hulk(c: PixelCanvas, x: number, floor: number, tick: number): void {
  const cycle = tick % 80;
  if (cycle < 40) {
    stand(c, CAMEO_SPRITES.hulk, x, floor + (cycle % 16 < 8 ? 0 : 1));
  } else if (cycle < 54) {
    const hop = Math.round(Math.sin(((cycle - 40) / 14) * Math.PI) * 10);
    stand(c, CAMEO_SPRITES.hulkSmash, x, floor - hop);
  } else if (cycle < 68) {
    const t = cycle - 54;
    const rise = Math.sin((t / 14) * Math.PI);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const r = Math.max(1, Math.round((4 - i * 0.7) * rise));
        puff(c, x + side * (17 + i * 2 + t * 0.4), floor - 3 - i * 5 * rise, r, P.D, P.E);
      }
      for (let i = 0; i < 3; i++) {
        const dx = side * (18 + t * (1 + i * 0.5));
        const dy = -rise * (10 + i * 4);
        c.rect(x + dx, floor - 2 + dy, 2, 2, P.S);
      }
    }
    stand(c, CAMEO_SPRITES.hulkSlam, x + (cycle < 58 ? (tick % 2 ? 1 : -1) : 0), floor);
  } else {
    stand(c, CAMEO_SPRITES.hulk, x, floor);
  }
}

function panther(c: PixelCanvas, x: number, floor: number, tick: number, reach: number): void {
  const cycle = tick % 100;
  const side = Math.floor(tick / 100) % 2 ? 1 : -1;
  const from = x + side * reach;
  const to = x - side * reach;
  if (cycle < 30) {
    stand(c, CAMEO_SPRITES.panther, from, floor);
    if (cycle % 20 < 4) c.rect(from - 2, floor - 10, 4, 1, P.v);
  } else if (cycle < 42) {
    stand(c, CAMEO_SPRITES.pantherCrouch, from, floor);
  } else if (cycle < 58) {
    const t = (cycle - 42) / 16;
    const px = from + (to - from) * t;
    const lift = Math.round(Math.sin(t * Math.PI) * 14);
    stand(c, CAMEO_SPRITES.pantherLeap, px, floor - lift);
    c.set(px + side * 14, floor - lift - 10, P.v);
    c.set(px + side * 17, floor - lift - 6, P.v);
  } else if (cycle < 72) {
    stand(c, CAMEO_SPRITES.pantherCrouch, to, floor);
    const r = 6 + (cycle - 58);
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.15) c.set(to + Math.cos(a) * r, floor + Math.sin(a) * r * 0.6, P.v);
  } else {
    stand(c, CAMEO_SPRITES.panther, to, floor);
  }
}

export function drawCameo(c: PixelCanvas, id: SceneId, ctx: CameoContext, tick: number): void {
  const spots = cameoSpots(ctx.width, ctx.cx);
  if (!spots) {
    // Narrow screens get one small cameo in the corner.
    if (ctx.width < 180) return;
    const x = 30;
    if (id === "intro") ironMan(c, x, 28, tick, 4);
    else if (id === "experience") {
      const t = (tick % 60) / 60;
      shield(c, Math.round(x + Math.sin(t * Math.PI * 2) * 10), 56 - Math.round(Math.abs(Math.sin(t * Math.PI * 2)) * 8), tick);
    } else if (id === "live") thor(c, ctx.width - 34, 66, tick);
    else if (id === "projects") strange(c, x, 66, tick, false);
    else hulk(c, x, 66, tick);
    return;
  }
  const { left, right } = spots;

  if (id === "intro") {
    ironMan(c, left, 12, tick, 12);
    // The tower's beacon and sign pulse.
    if (tick % 20 < 10) c.rect(right - 1, 0, 2, 2, P.r);
    const glow = Math.floor(tick / 3) % 12;
    if (glow < SIGN.length) c.sprite([SIGN[glow]], right - 5, 22 + glow * 2, { c: P.w }, 2);
  } else if (id === "experience") {
    captain(c, left, 50, tick, 40);
    mjolnir(c, right, 44, tick);
  } else if (id === "live") {
    thor(c, right, 56, tick);
  } else if (id === "projects") {
    strange(c, left + 14, 52, tick, true);
  } else {
    hulk(c, left, 52, tick);
    panther(c, right, 48, tick, 14);
  }
}

