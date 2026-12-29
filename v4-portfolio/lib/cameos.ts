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
const TOWER_PAD = 42;
const TOWER_LEVELS = [62, 56, 50, 43, 36, 29];
const HULK_ROOF = 52;
const PANTHER_ROOF = 48;
const HULK_SHOUT = ["x.x.x.x.x...x.x.....xx.x...x..x...xx.x.x.x","x.x.x.x.x...xx.....x...xx.xx.x.x.x...x.x.x","xxx.x.x.x...x.......x..x.x.x.xxx..x..xxx.x","x.x.x.x.x...xx.......x.x...x.x.x...x.x.x..","x.x..x..xxx.x.x....xx..x...x.x.x.xx..x.x.x"];
export const BLOGS_ROAD = 64;
export const CITY_FALL_TICKS = 7;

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
  if (width < 180) return null;
  const offset = Math.min(cx - 42, Math.max(150, Math.min(Math.floor(width * 0.3), 230)));
  return { left: cx - offset, right: cx + offset };
}

export function drawCameoBase(c: PixelCanvas, id: SceneId, ctx: CameoContext): void {
  const spots = cameoSpots(ctx.width, ctx.cx);
  if (!spots) return;
  const { left, right } = spots;
  if (id === "intro") {
    c.rect(right - 15, 62, 36, 6, ctx.near);
    c.rect(right - 12, TOWER_PAD, 28, 26, P.a);
    c.rect(right + 9, 29, 10, 39, P.A);
    c.line(right + 9, 29, right + 18, 23, P.S);
    c.rect(right + 18, 22, 1, 43, P.S);
    for (const y of TOWER_LEVELS) c.rect(right + 11, y, 7, 3, P.k);
    c.rect(right - 17, TOWER_PAD, 29, 2, P.S);
    c.rect(right - 13, TOWER_PAD + 2, 24, 2, P.k);
    c.rect(right - 9, 46, 14, 14, P.k);
    c.sprite(SIGN, right - 7, 48, { c: P.S }, 2);
  } else if (id === "experience") {
    rooftop(c, left - 18, 50, 36, ctx);
    rooftop(c, right - 12, 44, 24, ctx);
  } else if (id === "live") {
    if (ctx.width >= 420) rooftop(c, right - 18, 56, 40, ctx);
  } else if (id === "projects") {
    rooftop(c, left - 38, 52, 70, ctx);
    rooftop(c, right - 32, 52, 64, ctx);
  } else {
    rooftop(c, left - 26, HULK_ROOF, 52, ctx);
    rooftop(c, right - 30, PANTHER_ROOF, 60, ctx);
  }
}

function towerBeat(distance: number, tick: number) {
  const liftOff = 22;
  const bank = 32;
  const flight = Math.max(16, Math.round(distance / 11));
  const hover = bank + flight;
  const flyBack = hover + 67;
  const descend = flyBack + flight;
  const land = descend + 10;
  const loop = land + 19;
  return { liftOff, bank, flight, hover, flyBack, descend, land, loop, cycle: tick % loop };
}

const TOWER_DIALOGUE = {
  offer: { speaker: "Iron Man", text: "Need a lift?" },
  reply: { speaker: "Spidey", text: "Nah, I’ll swing." },
} as const;

export function introDialogue(width: number, tick: number) {
  const spots = cameoSpots(width, Math.floor(width / 2));
  if (!spots) return null;
  const { cycle, hover, flyBack } = towerBeat(spots.right - spots.left, tick);
  if (cycle >= hover + 4 && cycle < hover + 33) return TOWER_DIALOGUE.offer;
  if (cycle >= hover + 35 && cycle < flyBack - 2) return TOWER_DIALOGUE.reply;
  return null;
}

function ironManAndTower(c: PixelCanvas, left: number, right: number, tick: number): void {
  const { liftOff, bank, flight, hover, flyBack, descend, land, loop, cycle } = towerBeat(right - left, tick);
  const charge = Math.max(0, Math.min(1, (cycle - 6) / 13, (loop - cycle) / 8));

  TOWER_LEVELS.forEach((y, index) => {
    if (charge * TOWER_LEVELS.length >= index + 1) c.rect(right + 12, y + 1, 5, 1, P.c);
  });
  const padPulse = (cycle >= liftOff && cycle < liftOff + 4) || (cycle >= land && cycle < land + 4);
  if (charge >= 0.8) c.sprite(SIGN, right - 7, 48, { c: padPulse ? P.w : P.c }, 2);
  if (charge > 0.45) {
    const padLight = padPulse ? P.Y : P.c;
    c.rect(right - 15, TOWER_PAD, 5, 1, padLight);
    c.rect(right + 8, TOWER_PAD, 4, 1, padLight);
    c.set(right + 18, 22, padLight);
  }

  const outbound = cycle >= bank && cycle < hover;
  if (outbound || (cycle >= flyBack && cycle < descend)) {
    const progress = (cycle - (outbound ? bank : flyBack)) / flight;
    const ease = progress ** 2 * (3 - 2 * progress);
    const direction = outbound ? -1 : 1;
    const x = Math.round((outbound ? right : left) + direction * (right - left) * ease);
    const y = 3 + Math.round(3 * (outbound ? progress : 1 - progress) ** 3);
    const tail = x - direction * 13;
    const end = tail - direction * (7 + (tick % 3) * 2);
    c.line(tail, y + 7, end, y + 8, P.o);
    c.line(tail, y + 6, end + direction * 3, y + 7, P.Y);
    c.set(end - direction * 3, y + 8, P.y);
    paint(c, outbound ? CAMEO_SPRITES.ironmanBankLeft : CAMEO_SPRITES.ironmanBankRight, x - 16, y);
    return;
  }

  const atLeft = cycle >= hover && cycle < flyBack;
  const docked = cycle < liftOff || cycle >= land;
  const landing = cycle >= descend && cycle < land;
  const x = atLeft ? left : right;
  const dockTop = TOWER_PAD - 30;
  let y = dockTop;
  if (atLeft) y = 10 + Math.round(Math.sin(((cycle - hover) / (flyBack - hover)) * Math.PI) * 10);
  else if (!docked) {
    const progress = landing ? (land - cycle) / (land - descend) : (cycle - liftOff) / (bank - liftOff);
    y = Math.round(dockTop - 11 * progress);
  }
  if (!docked) {
    const flame = (landing ? 2 : atLeft ? 4 : 7) + (tick % 3);
    for (const foot of [x - 8, x]) {
      c.rect(foot - 1, y + 29, 3, flame, P.o);
      c.rect(foot, y + 29, 1, flame - 1, P.Y);
      c.set(foot, y + 29 + flame, P.y);
    }
  }
  const pose = docked ? CAMEO_SPRITES.ironmanDock : atLeft ? CAMEO_SPRITES.ironmanHover : CAMEO_SPRITES.ironman;
  paint(c, pose, x - 13, y);
}

function captainAndMjolnir(c: PixelCanvas, left: number, right: number, tick: number): void {
  const capFloor = 50;
  const hammerFloor = 44;
  const release = 22;
  const flight = Math.max(16, Math.round((right - left) / 12));
  const turn = release + flight;
  const catchAt = turn + flight;
  const cycle = tick % (catchAt + 30);
  const wind = cycle >= 12 && cycle < release;
  const airborne = cycle >= release && cycle < catchAt;
  const catching = cycle >= catchAt && cycle < catchAt + 6;
  const pose = wind ? CAMEO_SPRITES.capWind : airborne || catching ? CAMEO_SPRITES.capThrow : CAMEO_SPRITES.cap;
  stand(c, pose, left - (catching ? 1 : 0), capFloor + (wind || catching ? 1 : 0));

  const charge = cycle - turn;
  const charged = charge >= 0 && charge < 26;
  const lift = charged ? Math.round(Math.sin((charge / 26) * Math.PI) * 10) : 0;
  const head = hammerFloor - 16 - lift;
  const shake = charged && charge < 4 ? (tick % 2 ? 1 : -1) : 0;
  hammer(c, right + shake, head);
  if (charged) {
    spark(c, right - 8, head + 3, tick, P.c);
    spark(c, right + 8, head + 5, tick + 1, P.c);
    if (charge < 10) ring(c, right, head + 3, 8 + charge, P.c, 3);
    if (tick % 3 === 0) c.rect(right - 5, head + 1, 10, 1, P.c);
  }

  if (!airborne) {
    const raise = wind ? Math.min(9, (cycle - 12) * 2) : catching ? 6 - (cycle - catchAt) : 0;
    const handX = left + (catching ? 11 : 9);
    const handY = capFloor - 13 - raise;
    shield(c, handX, handY);
    if (catching && cycle - catchAt < 4) {
      c.line(handX + 7, handY - 5, handX + 10, handY - 7, P.Y);
      c.line(handX + 8, handY + 4, handX + 11, handY + 5, P.Y);
    }
    return;
  }

  // The return arc sits a few pixels lower so the change of direction reads clearly.
  const path = (frame: number): readonly [number, number] => {
    const travel = 1 - ((Math.max(frame, release) - turn) / flight) ** 2;
    const arc = frame <= turn ? 22 : 18;
    return [
      Math.round(left + 11 + (right - left - 22) * travel),
      Math.max(8, Math.round(capFloor - 19 - 7 * travel - Math.sin(Math.PI * travel) * arc)),
    ];
  };
  for (const delay of [3, 2, 1]) {
    const [x, y] = path(cycle - delay);
    c.rect(x, y, delay === 1 ? 3 : 2, 1, delay === 1 ? P.w : P.s);
  }
  const [x, y] = path(cycle);
  shield(c, x, y, tick);
}

export function thorStormBeat(tick: number) {
  const cycle = tick % 114;
  const strike = cycle - 45;
  const rain = Math.max(0, Math.min(1, (cycle - 23) / 10, (81 - cycle) / 12));
  return { cycle, strike, rain, sip: cycle >= 86 && cycle < 103 };
}

function thor(c: PixelCanvas, x: number, floor: number, tick: number): void {
  const { cycle, strike, rain } = thorStormBeat(tick);
  const raised = cycle >= 34 && cycle < 65;
  const lightning = strike >= 0 && strike < 4;
  const hx = x + 10;
  const hy = floor - 39;
  if (cycle >= 9 && cycle < 82) {
    const coverage = Math.max(0, Math.min(1, (cycle - 9) / 21, (82 - cycle) / 17));
    const top = Math.round((coverage - 1) * 24);
    for (let i = 0, cx = c.width + 8; cx >= -12; i++, cx -= 15) {
      puff(c, cx, top + (i * 7) % 5, 10 + (i * 5) % 6, lightning ? P.S : P.A, P.a);
      puff(c, cx - 6, top + 7 + (i * 3) % 4, 6 + (i % 3), P.a, P.k);
    }
  }
  if (rain > 0) {
    const drops = Math.floor(Math.min(80, c.width / 4) * rain);
    for (let i = 0; i < drops; i++) {
      const x = ((i * 47 + tick * 2) % (c.width + 12)) - 6;
      const y = 10 + (i * 17 + tick * 5) % 49;
      const length = i % 3 === 0 ? 5 : 3;
      c.line(x, y, x - 2, y + length, i % 3 === 0 ? P.s : P.S);
    }
    const roof = Math.floor(c.width / 2);
    for (const edge of [roof - 32, roof + 30, x + 15]) {
      const drip = (tick * 3 + edge) % 11;
      c.line(edge, 52 + drip, edge - 1, 55 + drip, P.s);
    }
  }
  if (lightning) {
    const bolt = [[hx - 38, 4], [hx - 25, 7], [hx - 29, 12], [hx - 13, hy - 5], [hx - 16, hy + 1], [hx, hy + 3]];
    for (let i = 1; i < bolt.length; i++) {
      const [ax, ay] = bolt[i - 1];
      const [bx, by] = bolt[i];
      c.line(ax, ay + 1, bx, by + 1, P.c);
      c.line(ax, ay, bx, by, P.w);
    }
    c.line(hx - 29, 12, hx - 43, 18, P.c);
    c.line(hx - 43, 18, hx - 51, 17, P.c);
    ring(c, hx, hy + 3, 8 + strike * 2, P.c, 4);
  }
  if (rain > 0) {
    const flap = 5 + (tick % 4);
    c.line(x - 11, floor - 21, x - 14 - flap, floor - 24, P.d);
    c.line(x - 12, floor - 19, x - 17 - flap, floor - 20 + (tick % 3), P.r);
  }
  stand(c, raised ? CAMEO_SPRITES.thorRaise : CAMEO_SPRITES.thor, x, floor);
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
  if (strike >= 4 && strike < 14) {
    spark(c, hx - 8, hy + 4, tick, P.c);
    spark(c, hx + 8, hy + 4, tick + 1, P.c);
  }
}

const STRANGE_FLOOR = 52;
const STRANGE_LOOP = 118;

function openAmount(cycle: number, start: number, full: number, close: number, gone: number): number {
  if (cycle < start || cycle >= gone) return 0;
  if (cycle < full) return (cycle - start) / (full - start);
  if (cycle < close) return 1;
  return (gone - cycle) / (gone - close);
}

function slingPortal(
  c: PixelCanvas,
  px: number,
  py: number,
  tick: number,
  open: number,
  layer: "back" | "front",
): void {
  if (open <= 0) return;
  const radius = Math.max(2, Math.round((c.width < 420 ? 10 : 13) * open));
  if (layer === "back") {
    c.disc(px, py, Math.max(1, radius - 2), P.k);
    c.disc(px, py, Math.max(1, radius - 4), P.m);
    return;
  }
  for (let a = 0; a < Math.PI * 2; a += 0.08) {
    const wobble = radius + ((Math.floor(a * 10) + tick) % 3 === 0 ? 1 : 0);
    c.set(px + Math.cos(a) * wobble, py + Math.sin(a) * wobble, P.o);
    if ((Math.floor(a * 18) + tick) % 2 === 0) {
      c.set(px + Math.cos(a) * Math.max(1, radius - 2), py + Math.sin(a) * Math.max(1, radius - 2), P.y);
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = tick * 0.25 + i * 1.6;
    c.set(px + Math.cos(a) * (radius + 3), py + Math.sin(a) * (radius + 3), P.Y);
  }
}

export function strangeBeat(tick: number) {
  const cycle = tick % STRANGE_LOOP;
  return {
    cycle,
    loop: STRANGE_LOOP,
    look: cycle >= 50 && cycle < 66,
    away: cycle >= 30 && cycle < 42,
  };
}

function strange(c: PixelCanvas, left: number, right: number, tick: number): void {
  const { cycle } = strangeBeat(tick);
  const gap = c.width < 420 ? 20 : 34;
  const leftStand = left + 14;
  const rightStand = Math.min(right - 6, c.width - gap - 16);
  const leftPortal = leftStand - gap;
  const rightPortal = rightStand + gap;
  const portalY = STRANGE_FLOOR - 18;
  const leftOpen = Math.max(
    openAmount(cycle, 12, 20, 38, 46),
    openAmount(cycle, 90, 96, 108, 116),
  );
  const rightOpen = openAmount(cycle, 34, 42, 86, 96);

  slingPortal(c, leftPortal, portalY, tick, leftOpen, "back");
  slingPortal(c, rightPortal, portalY, tick, rightOpen, "back");

  let x = leftStand;
  let visible = true;
  let casting = cycle >= 12 && cycle < 22;
  let walking = false;
  if (cycle >= 22 && cycle < 30) {
    const t = (cycle - 22) / 8;
    x = Math.round(leftStand + (leftPortal - leftStand) * t);
    walking = true;
    casting = false;
  } else if (cycle >= 30 && cycle < 42) {
    visible = false;
  } else if (cycle >= 42 && cycle < 50) {
    const t = (cycle - 42) / 8;
    x = Math.round(rightPortal + (rightStand - rightPortal) * t);
    walking = true;
  } else if (cycle >= 50 && cycle < 76) {
    x = rightStand;
    casting = cycle >= 66;
  } else if (cycle >= 76 && cycle < 84) {
    const t = (cycle - 76) / 8;
    x = Math.round(rightStand + (rightPortal - rightStand) * t);
    walking = true;
    casting = false;
  } else if (cycle >= 84 && cycle < 96) {
    visible = false;
  } else if (cycle >= 96 && cycle < 104) {
    const t = (cycle - 96) / 8;
    x = Math.round(leftPortal + (leftStand - leftPortal) * t);
    walking = true;
  }

  if (visible) {
    const hover = walking ? 1 : 3 + Math.round(Math.sin(tick / 8) * 2);
    const feet = STRANGE_FLOOR - hover;
    for (let i = -2; i <= 2; i++) {
      const lift = (tick + i * 3) % 4 < 2 ? 1 : 0;
      puff(c, x + i * 3, feet - 1 - lift + Math.abs(i), 2, P.V, P.v);
    }
    if (walking) {
      const trail = cycle >= 42 && cycle < 50 ? 1 : cycle >= 76 && cycle < 84 ? -1 : cycle >= 96 ? -1 : 1;
      c.line(x - trail * 10, feet - 16, x - trail * 16, feet - 12, P.d);
      c.line(x - trail * 11, feet - 14, x - trail * 18, feet - 9, P.r);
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

  slingPortal(c, leftPortal, portalY, tick, leftOpen, "front");
  slingPortal(c, rightPortal, portalY, tick, rightOpen, "front");
}

export function blogsBeat(width: number, left: number, right: number, tick: number) {
  const impact = 34;
  const waveStart = left + 13;
  const travel = Math.max(15, Math.round((right - waveStart) / 11));
  const pass = impact + travel;
  const speed = (right - waveStart) / travel;
  const edge = Math.max(waveStart, width - 1 - waveStart);
  const rebuild = impact + Math.ceil(edge / speed) + CITY_FALL_TICKS + 12;
  const loop = rebuild + 12;
  const cycle = tick % loop;
  return { cycle, impact, waveStart, speed, pass, rebuild, loop };
}

function hulkAndPanther(c: PixelCanvas, left: number, right: number, tick: number, reach: number): void {
  const takeoff = 18;
  const { cycle, impact, waveStart, speed, pass, rebuild, loop } = blogsBeat(c.width, left, right, tick);
  const vaultStart = pass - 8;
  const vaultEnd = pass + 8;
  const age = cycle - impact;
  const direction = Math.floor(tick / loop) % 2 === 0 ? 1 : -1;
  const roofDrop = cycle >= rebuild ? Math.round(((loop - cycle) / (loop - rebuild)) ** 2 * 56) : 56;

  if (age >= 0 && cycle < pass + 5) {
    const x = Math.min(right + 19, Math.round(waveStart + age * speed));
    // The wave drops to the hammock roof, then climbs onto Panther's ledge.
    const ledge = Math.min(
      60,
      HULK_ROOF + (x - waveStart) * 0.5,
      PANTHER_ROOF + Math.max(0, right - 30 - x) * 0.5,
    );
    const y = Math.round(Math.min(BLOGS_ROAD, ledge + Math.max(0, cycle - pass) * 3));
    c.line(x - 16, y + 2, x + 2, y + 2, P.G);
    c.line(x - 12, y, x + 4, y, P.l);
    c.line(x - 7, y - 2, x - 2, y - 6, P.Y);
    c.line(x - 2, y - 6, x + 3, y - 2, P.Y);
    c.set(x - 15, y - 3, P.Y);
    c.set(x + 7, y - 3 - (age % 3), P.D);
  }

  if (age >= 0 && age < 10) {
    const rise = Math.sin((age / 10) * Math.PI);
    for (const side of [-1, 1]) {
      puff(c, left + side * (16 + age), HULK_ROOF - 2 - rise * 4, Math.max(1, Math.round(4 * rise)), P.D, P.E);
      c.set(left + side * (15 + age * 2), HULK_ROOF - 3 - rise * 10, P.Y);
    }
  }
  const jumping = cycle >= takeoff && cycle < impact;
  const braced = (cycle >= 12 && cycle < takeoff) || (age >= 0 && age < 8);
  const hop = jumping ? Math.round(Math.sin(((cycle - takeoff) / (impact - takeoff)) * Math.PI) * 14) : 0;
  const hulkDrop = Math.max(0, Math.min(1, age / 7));
  const hulkGround = Math.min(BLOGS_ROAD, HULK_ROOF + roofDrop, HULK_ROOF + hulkDrop ** 2 * (BLOGS_ROAD - HULK_ROOF));
  const hulkPose = jumping ? CAMEO_SPRITES.hulkSmash : braced ? CAMEO_SPRITES.hulkSlam : CAMEO_SPRITES.hulk;
  stand(c, hulkPose, left, Math.round(hulkGround) - hop);

  const vault = Math.max(0, Math.min(1, (cycle - vaultStart) / (vaultEnd - vaultStart)));
  const x = right + direction * reach * (2 * vault - 1);
  const pantherGround = Math.min(BLOGS_ROAD, PANTHER_ROOF + roofDrop, PANTHER_ROOF + vault * (BLOGS_ROAD - PANTHER_ROOF));
  const y = Math.round(pantherGround - Math.sin(Math.PI * vault) * 23);
  const airborne = cycle >= vaultStart && cycle < vaultEnd;
  const crouching = (cycle >= vaultStart - 5 && cycle < vaultStart) || (cycle >= vaultEnd && cycle < vaultEnd + 5);
  if (airborne) {
    c.line(x - direction * 13, y - 10, x - direction * 19, y - 6, P.V);
    c.set(x - direction * 22, y - 5, P.v);
  }
  stand(c, airborne ? CAMEO_SPRITES.pantherLeap : crouching ? CAMEO_SPRITES.pantherCrouch : CAMEO_SPRITES.panther, x, y);

  if (age >= 0 && age < 12) {
    const x = Math.max(6, left - 23);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      c.sprite(HULK_SHOUT, x + dx, 6 + dy, { x: P.k }, 2);
    }
    c.sprite(HULK_SHOUT, x, 6, { x: P.Y }, 2);
  }
}

export function drawCameo(c: PixelCanvas, id: SceneId, ctx: CameoContext, tick: number): void {
  const spots = cameoSpots(ctx.width, ctx.cx);
  if (!spots) return;
  const { left, right } = spots;
  const compact = ctx.width < 420;

  if (id === "intro") {
    ironManAndTower(c, left, right, tick);
  } else if (id === "experience") {
    captainAndMjolnir(c, left, right, tick);
  } else if (id === "live") {
    thor(c, compact ? ctx.width - 34 : right, compact ? 66 : 56, tick);
  } else if (id === "projects") {
    strange(c, left, right, tick);
  } else {
    hulkAndPanther(c, left, right, tick, compact ? 11 : 16);
  }
}

