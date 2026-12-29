import { Figure, type Point } from "./figure";

const TONES: Record<string, readonly [string, string]> = {
  r: ["R", "d"],
  b: ["B", "n"],
  f: ["f", "F"],
  h: ["H", "h"],
  p: ["w", "P"],
};

// Front of the mask.
const MASK = [
  "...rrrrrr...",
  ".rrRRrrrrrr.",
  "rRrrrrrrrrrr",
  "rkkrrrrrrkkr",
  "kwwkrrrrkwwk",
  "kwwwkrrkwwwk",
  "kwwwwkkwwwwk",
  "rkwwwkkwwwkr",
  ".rkkkrrkkkr.",
  ".rrrrrrrrrr.",
  "..rrrrrrrr..",
  "...rrrrrr...",
];

const FACE = [
  "...hhhhhh...",
  ".hhHHhhhhhh.",
  "hhhhhhhhhhhh",
  "hhhhfhhhhhhh",
  "hhffffffffhh",
  "hffffffffffh",
  "hffkffffkffh",
  ".ffkffffkff.",
  ".ffffffffff.",
  ".fffffFffff.",
  "..ffffffff..",
  "...ffffff...",
];

const LOOK_FACE = [
  "...hhhhhh...",
  ".hhHHhhhhhh.",
  "hhhhhhhhhhhh",
  "hhhhfhhhhhhh",
  "hhfkffffkfhh",
  "hffffffffffh",
  "hffffffffffh",
  ".ffffffffff.",
  ".ffffffffff.",
  ".fffffFffff.",
  "..ffffffff..",
  "...ffffff...",
];

const BACK = [
  "...rrrrrr...",
  ".rrRRrrrrrr.",
  "rrRrrrrrrrrr",
  "rrrrrrrrkkrr",
  "rrrrrrrkwwkr",
  "rrrrrrkwwwkr",
  "rrrrrrkwwwkr",
  "rrrrrrrkkwkr",
  ".rrrrrrrrrr.",
  ".rrrrrrrrrr.",
  "..rrrrrrrr..",
  "...rrrrrr...",
];

type Head = readonly string[];

function arm(g: Figure, shoulder: Point, elbow: Point, hand: Point): void {
  g.limb([shoulder, elbow], 1.6, "b");
  g.limb([elbow, hand], 1.4, "r");
  g.oval(hand[0], hand[1], 1.8, 1.8, "r");
}

function leg(g: Figure, hip: Point, knee: Point, foot: Point, toe = 1): void {
  g.limb([hip, knee], 2.3, "b");
  g.limb([knee, foot], 1.8, "r");
  g.rect(foot[0] - 2 + toe, foot[1], 5, 2, "r");
}

function torso(g: Figure, x: number, y: number, back = false): void {
  g.poly([[x - 6, y], [x + 6, y], [x + 4, y + 11], [x - 4, y + 11]], back ? "b" : "r");
  if (back) {
    g.rect(x - 6, y, 13, 2, "r");
    g.stamp(["r.r.r", ".rrr.", "rrrrr", ".rrr.", "r.r.r"], x - 2, y + 3);
  } else {
    g.poly([[x - 6, y + 3], [x - 3, y + 5], [x - 3, y + 10], [x - 4, y + 10]], "b");
    g.poly([[x + 6, y + 3], [x + 3, y + 5], [x + 3, y + 10], [x + 4, y + 10]], "b");
    g.stamp(["k.k", ".k.", "kkk", ".k.", "k.k"], x - 1, y + 2);
  }
  g.rect(x - 4, y + 10, 9, 2, "r");
  g.rect(x - 4, y + 12, 9, 2, "b");
}

function head(g: Figure, rows: Head, x: number, y: number): void {
  g.stamp(rows, x - 6, y);
}

interface SitOptions {
  head?: Head;
  kick?: boolean;
  left?: [Point, Point];
  right?: [Point, Point];
  back?: boolean;
  extra?: (g: Figure) => void;
}

/** Seated on a ledge. The hips rest on row 24. */
function seated({ head: h = MASK, kick = false, left, right, back = false, extra }: SitOptions = {}): string[] {
  const g = new Figure(28, 34);
  const x = 14;
  leg(g, [x - 3, 23], [x - 7, 25], [x - 7, 31], -1);
  leg(g, [x + 3, 23], [x + 7, 25], kick ? [x + 10, 29] : [x + 7, 31], 1);
  torso(g, x, 11, back);
  const [le, lh] = left ?? [[x - 9, 17], [x - 8, 22]];
  const [re, rh] = right ?? [[x + 9, 17], [x + 8, 22]];
  arm(g, [x - 6, 13], le, lh);
  head(g, h, x, 0);
  arm(g, [x + 6, 13], re, rh);
  extra?.(g);
  return g.shade(TONES).rows();
}

function phones(g: Figure): void {
  g.limb([[8, 5], [9, 1], [14, 0], [19, 1], [20, 5]], 0.6, "k");
  g.rect(6, 4, 3, 5, "s");
  g.rect(20, 4, 3, 5, "s");
}

function cup(g: Figure, x: number, y: number): void {
  g.rect(x, y, 4, 5, "w");
  g.rect(x, y, 4, 1, "h");
  g.rect(x, y + 2, 4, 1, "p");
}

function pad(g: Figure, x: number, y: number, w: number, h: number): void {
  g.rect(x, y, w, h, "p");
  for (let j = 2; j < h - 1; j += 2) g.rect(x + 2, y + j, w - 4 - (j % 3), 1, "s");
}

function crouch(): string[] {
  const g = new Figure(32, 28);
  const x = 16;
  leg(g, [x - 3, 19], [x - 10, 17], [x - 10, 26], -1);
  leg(g, [x + 3, 19], [x + 10, 17], [x + 10, 26], 1);
  torso(g, x, 9);
  arm(g, [x - 6, 11], [x - 12, 16], [x - 13, 24]);
  arm(g, [x + 6, 11], [x + 12, 16], [x + 13, 24]);
  head(g, MASK, x, 0);
  return g.shade(TONES).rows();
}

function leap(): string[] {
  const g = new Figure(28, 32);
  const x = 14;
  leg(g, [x - 3, 22], [x - 9, 24], [x - 7, 30], -1);
  leg(g, [x + 3, 22], [x + 8, 26], [x + 11, 29], 1);
  torso(g, x, 11);
  arm(g, [x - 6, 13], [x - 11, 9], [x - 11, 3]);
  arm(g, [x + 6, 13], [x + 11, 10], [x + 12, 5]);
  head(g, MASK, x, 0);
  return g.shade(TONES).rows();
}

/** Where the web meets the upside-down sprite. */
export const WEB_X = 16;

/** Hanging by one foot, typing with both hands on the keyboard below. */
function upsideDown(tap: number): string[] {
  const g = new Figure(32, 44);
  const x = WEB_X;
  // One leg runs straight up to the web.
  g.limb([[x + 2, 15], [x + 1, 8]], 2.2, "b");
  g.limb([[x + 1, 8], [x, 2]], 1.7, "r");
  g.rect(x - 2, 0, 4, 3, "r");
  // The free leg bends, its boot resting against the other knee.
  g.limb([[x - 3, 15], [x - 10, 12]], 2.2, "b");
  g.limb([[x - 10, 12], [x - 2, 8]], 1.6, "r");
  g.rect(x - 3, 6, 3, 4, "r");

  const body = new Figure(16, 14);
  torso(body, 8, 0);
  g.stamp(body.rows().reverse(), x - 8, 14);

  arm(g, [x - 6, 26], [x - 11, 33], [x - 9, 41 - tap]);
  arm(g, [x + 6, 26], [x + 11, 33], [x + 9, 39 + tap]);
  head(g, [...MASK].reverse(), x, 27);
  return g.shade(TONES).rows();
}

function lounge(turn: boolean): string[] {
  const g = new Figure(46, 28);
  // Legs stretched out to the right.
  g.limb([[20, 21], [30, 17], [38, 22]], 2.2, "b");
  g.limb([[34, 19], [40, 23]], 1.8, "r");
  g.rect(39, 21, 3, 4, "r");
  g.limb([[20, 23], [30, 23], [38, 25]], 2.2, "b");
  g.limb([[34, 24], [41, 26]], 1.8, "r");
  g.rect(40, 24, 3, 4, "r");
  g.limb([[10, 15], [19, 21]], 4, "r");
  g.limb([[10, 19], [17, 24]], 1.6, "b");
  g.stamp(["k.k", ".k.", "kkk", ".k."], 14, 16);
  g.limb([[18, 24], [22, 19]], 1, "r");
  head(g, MASK, 8, 4);
  // The Daily Bugle.
  g.rect(26, 3, 14, 13, "w");
  g.rect(28, 5, 10, 2, "k");
  for (let j = 9; j < 15; j += 2) {
    g.rect(28, j, 4, 1, "s");
    g.rect(34, j, 4, 1, "s");
  }
  if (turn) g.poly([[33, 3], [40, 0], [40, 8]], "p");
  arm(g, [14, 16], [20, 19], [26, 14]);
  return g.shade(TONES).rows();
}

export const SPRITES = {
  sit: seated(),
  kick: seated({ kick: true }),
  wave: seated({ right: [[25, 11], [25, 3]] }),
  crouch: crouch(),
  leap: leap(),
  code: upsideDown(0),
  type: upsideDown(2),
  chill: seated({
    right: [[24, 19], [23, 16]],
    extra: (g) => {
      phones(g);
      cup(g, 22, 12);
    },
  }),
  sip: seated({
    right: [[25, 16], [21, 11]],
    extra: (g) => {
      phones(g);
      cup(g, 18, 8);
    },
  }),
  sketch: seated({
    head: FACE,
    left: [[5, 19], [9, 21]],
    right: [[23, 19], [19, 20]],
    extra: (g) => {
      pad(g, 8, 18, 12, 7);
      g.limb([[18, 20], [20, 16]], 0.4, "y");
    },
  }),
  sketching: seated({
    head: FACE,
    left: [[5, 19], [9, 21]],
    right: [[23, 19], [17, 21]],
    extra: (g) => {
      pad(g, 8, 18, 12, 7);
      g.limb([[16, 21], [18, 17]], 0.4, "y");
    },
  }),
  plan: seated({
    head: FACE,
    left: [[5, 17], [7, 16]],
    right: [[23, 17], [21, 16]],
    extra: (g) => {
      pad(g, 7, 12, 14, 11);
      g.oval(7, 16, 1.6, 1.6, "r");
      g.oval(21, 16, 1.6, 1.6, "r");
    },
  }),
  sketchLook: seated({
    head: LOOK_FACE,
    left: [[5, 18], [8, 17]],
    right: [[23, 18], [20, 17]],
    extra: (g) => {
      pad(g, 8, 18, 12, 7);
    },
  }),
  lost: seated({
    left: [[5, 18], [8, 17]],
    right: [[23, 18], [20, 17]],
    extra: (g) => {
      // A folded map with a red X.
      g.rect(7, 13, 15, 10, "p");
      g.rect(12, 13, 1, 10, "P");
      g.rect(17, 13, 1, 10, "P");
      g.limb([[9, 21], [11, 17], [15, 19], [18, 16]], 0.3, "b");
      g.stamp(["r.r", ".r.", "r.r"], 18, 14);
      g.oval(7, 18, 1.5, 1.5, "r");
      g.oval(21, 18, 1.5, 1.5, "r");
    },
  }),
  shrug: seated({
    left: [[3, 15], [2, 10]],
    right: [[25, 15], [26, 10]],
  }),
  lounge: lounge(false),
  loungeTurn: lounge(true),
} satisfies Record<string, readonly string[]>;

export const LOOSE_MASK: readonly string[] = new Figure(12, 8).stamp(MASK.slice(2, 10), 0, 0).shade(TONES).rows();

export const WATCHING: readonly string[] = seated({ head: BACK, back: true });
export const SWINGING_LEG: readonly string[] = seated({ head: BACK, back: true, kick: true });
export const SHADING: readonly string[] = seated({
  head: BACK,
  back: true,
  left: [[5, 10], [8, 2]],
  right: [[23, 10], [20, 2]],
});
