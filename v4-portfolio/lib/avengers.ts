import { Figure, type Point } from "./figure";

const TONES: Record<string, readonly [string, string]> = {
  r: ["R", "d"],
  y: ["Y", "o"],
  b: ["B", "n"],
  g: ["l", "G"],
  v: ["V", "m"],
  f: ["f", "F"],
  s: ["w", "S"],
  p: ["q", "k"],
  a: ["A", "k"],
  h: ["Y", "y"],
};

function done(g: Figure): string[] {
  return g.shade(TONES).rows();
}

function ironman(pose: "dock" | "flight" | "hover"): string[] {
  const g = new Figure(26, 30);
  const x = 13;
  for (const side of [-1, 1]) {
    const knee = pose === "dock" ? x + side * 4 : x - 2 + side * 3;
    const boot = pose === "dock" ? x + side * 5 : x - 4 + side * 4;
    g.limb([[x + side * 2, 19], [knee, 24]], 2, "y");
    g.limb([[knee, 24], [boot, 28]], 1.8, "r");
  }
  g.poly([[x - 5, 10], [x + 5, 10], [x + 3, 20], [x - 3, 20]], "r");
  g.rect(x - 2, 16, 5, 2, "y");
  g.rect(x - 1, 12, 3, 3, "c");
  g.set(x, 13, "w");
  g.limb([[x - 5, 12], [x - 8, 16]], 1.5, "y");
  g.limb([[x - 8, 16], [x - 9, 19]], 1.4, "r");
  if (pose === "hover") {
    g.limb([[x + 5, 12], [x + 8, 12]], 1.5, "y");
    g.limb([[x + 8, 12], [x + 11, 12]], 1.4, "r");
  } else {
    g.limb([[x + 5, 12], [x + 8, 15]], 1.5, "y");
    g.limb([[x + 8, 15], [x + 9, 18]], 1.4, "r");
  }
  g.stamp(
    [
      "..rrrrr..",
      ".rrrrrrr.",
      "rryyyyyrr",
      "ryyyyyyyr",
      "rwwyyywwr",
      "ryyyyyyyr",
      ".rykkkyr.",
      "..ryyyr..",
      "...rrr...",
    ],
    x - 4,
    1,
  );
  return done(g);
}

function ironmanBank(): string[] {
  const g = new Figure(32, 16);
  g.limb([[19, 7], [24, 5], [29, 5]], 1.8, "r");
  g.limb([[19, 10], [24, 11], [28, 9]], 1.9, "r");
  g.limb([[19, 10], [23, 11]], 1.5, "y");
  g.poly([[10, 5], [17, 5], [22, 8], [21, 11], [15, 12], [10, 10]], "r");
  g.limb([[13, 8], [9, 11], [4, 10]], 1.4, "y");
  g.oval(4, 10, 2, 1.4, "r");
  g.set(3, 10, "c");
  g.rect(14, 7, 3, 3, "c");
  g.set(15, 8, "w");
  g.stamp([
    "..rrrr.",
    ".ryyyyr",
    "ryyyyyr",
    "rwwyyyr",
    "ryyyyrr",
    ".yddrr.",
    "..rrr..",
  ], 5, 3);
  return done(g);
}

function cap(pose: "idle" | "wind" | "throw"): string[] {
  const g = new Figure(24, 30);
  const x = 12;
  g.limb([[x - 2, 20], [x - 5, 24]], 1.9, "b");
  g.limb([[x - 5, 24], [x - 6, 28]], 1.7, "r");
  g.rect(x - 9, 28, 5, 2, "r");
  g.limb([[x + 2, 20], [x + 5, 24]], 1.9, "b");
  g.limb([[x + 5, 24], [x + 6, 28]], 1.7, "r");
  g.rect(x + 5, 28, 5, 2, "r");
  g.poly([[x - 5, 10], [x + 5, 10], [x + 4, 21], [x - 4, 21]], "b");
  g.stamp(["..w..", "wwwww", ".www.", ".w.w."], x - 2, 11);
  for (let i = -3; i <= 3; i++) g.rect(x + i, 16, 1, 4, (i + 3) % 2 ? "w" : "r");
  g.rect(x - 4, 20, 9, 1, "W");
  g.limb([[x - 5, 12], [x - 8, 15]], 1.5, "b");
  g.limb([[x - 8, 15], [x - 9, 12]], 1.4, "r");
  if (pose === "throw") {
    g.limb([[x + 5, 12], [x + 8, 11]], 1.5, "b");
    g.limb([[x + 8, 11], [x + 10, 11]], 1.4, "r");
  } else if (pose === "wind") {
    g.limb([[x + 5, 12], [x + 9, 9]], 1.5, "b");
    g.limb([[x + 9, 9], [x + 7, 7]], 1.4, "r");
  } else {
    g.limb([[x + 5, 12], [x + 7, 16]], 1.5, "b");
    g.oval(x + 7, 17, 1.5, 1.5, "r");
  }
  g.stamp(
    ["..bbbb..", ".bbwbbb.", "wbbwbbbw", "wbwwwbbw", "bbbbbbbb", "bwkbbwkb", "bffffffb", ".ffffff.", "..ffff.."],
    x - 4,
    1,
  );
  return done(g);
}

function thor(raised: boolean): string[] {
  const g = new Figure(30, 30);
  const x = 15;
  // Cape billowing to the left.
  g.poly([[x - 5, 10], [x + 5, 10], [x + 9, 26], [x - 3, 28], [x - 11, 25], [x - 14, 18], [x - 14, 12], [x - 10, 16]], "r");
  g.limb([[x - 2, 21], [x - 4, 26]], 1.8, "a");
  g.limb([[x + 2, 21], [x + 4, 26]], 1.8, "a");
  g.rect(x - 6, 26, 4, 4, "y");
  g.rect(x + 3, 26, 4, 4, "y");
  g.poly([[x - 5, 10], [x + 5, 10], [x + 4, 22], [x - 4, 22]], "a");
  for (const [dx, dy] of [[-3, 12], [2, 12], [-3, 16], [2, 16]]) g.rect(x + dx, dy, 2, 2, "s");
  g.rect(x - 4, 20, 9, 1, "y");
  g.limb([[x - 5, 12], [x - 8, 16], [x - 7, 19]], 1.5, "f");
  if (raised) g.limb([[x + 5, 12], [x + 9, 8], [x + 10, 2]], 1.5, "f");
  else g.limb([[x + 5, 12], [x + 8, 15], [x + 10, 17]], 1.5, "f");
  g.stamp(
    [
      "w........w",
      "ww.ssss.ww",
      ".wssssssw.",
      ".ssssssss.",
      ".hffffffh.",
      ".hfkffkfh.",
      ".hffffffh.",
      "hhfFFFFfhh",
      "hh.ffff.hh",
    ],
    x - 5,
    1,
  );
  return done(g);
}

function hulk(pose: "idle" | "smash" | "slam"): string[] {
  const g = new Figure(34, pose === "slam" ? 28 : 34);
  const x = 17;
  const base = g.height;
  const hip = base - 11;
  const top = pose === "slam" ? 1 : pose === "smash" ? 5 : 1;
  g.limb([[x - 3, hip], [x - 7, base - 3]], 2.8, "g");
  g.limb([[x + 3, hip], [x + 7, base - 3]], 2.8, "g");
  g.rect(x - 11, base - 2, 6, 2, "G");
  g.rect(x + 6, base - 2, 6, 2, "G");
  g.poly([[x - 6, hip - 2], [x + 6, hip - 2], [x + 9, hip + 5], [x + 2, hip + 5], [x, hip + 2], [x - 2, hip + 5], [x - 9, hip + 5]], "v");
  g.poly([[x - 9, top + 7], [x + 9, top + 7], [x + 5, hip - 1], [x - 5, hip - 1]], "g");
  g.rect(x - 6, top + 13, 5, 1, "G");
  g.rect(x + 2, top + 13, 5, 1, "G");
  g.rect(x, top + 14, 1, Math.max(1, hip - top - 16), "G");
  const arms: Record<typeof pose, (s: number) => Point[]> = {
    idle: (s) => [[x + s * 9, top + 9], [x + s * 13, top + 15], [x + s * 13, top + 21]],
    smash: (s) => [[x + s * 8, top + 9], [x + s * 13, top + 3], [x + s * 11, 3]],
    slam: (s) => [[x + s * 9, top + 9], [x + s * 13, top + 16], [x + s * 13, base - 3]],
  };
  for (const s of [-1, 1]) {
    const pts = arms[pose](s);
    g.limb(pts, 2.8, "g");
    const [fx, fy] = pts[pts.length - 1];
    g.oval(fx, fy, 3, 3, "g");
  }
  g.stamp(
    [
      "..kkkkkkk..",
      ".kkkkkkkkk.",
      "kkgggggggkk",
      "kgkkgggkkgk",
      ".gwwgggwwg.",
      ".ggggggggg.",
      ".ggkkkkkgg.",
      "..gkwwwkg..",
      "..ggggggg..",
      "...ggggg...",
    ],
    x - 5,
    top,
  );
  return done(g);
}

function strange(cast: boolean): string[] {
  const g = new Figure(32, 28);
  const x = 16;
  const spread = cast ? 14 : 9;
  g.poly([[x - 5, 9], [x + 5, 9], [x + spread, 18], [x + spread - 3, 25], [x - spread + 3, 25], [x - spread, 18]], "d");
  g.poly([[x - 5, 10], [x - 8, 4], [x - 3, 8]], "r");
  g.poly([[x + 5, 10], [x + 8, 4], [x + 3, 8]], "r");
  g.limb([[x - 2, 20], [x - 4, 26]], 1.6, "a");
  g.limb([[x + 2, 20], [x + 4, 26]], 1.6, "a");
  g.poly([[x - 5, 10], [x + 5, 10], [x + 4, 21], [x - 4, 21]], "b");
  g.rect(x - 4, 18, 9, 2, "y");
  g.rect(x - 1, 12, 3, 2, "g");
  g.set(x, 12, "y");
  for (const s of [-1, 1]) {
    if (cast) {
      g.limb([[x + s * 5, 12], [x + s * 9, 14], [x + s * 11, 10]], 1.4, "b");
      g.oval(x + s * 11, 9, 1.4, 1.4, "f");
    } else {
      g.limb([[x + s * 5, 12], [x + s * 7, 18]], 1.4, "b");
      g.oval(x + s * 7, 19, 1.3, 1.3, "f");
    }
  }
  g.stamp(
    ["..kkkk..", ".kkkkkk.", "kkkkkkkk", "sffffffs", "sfkffkfs", ".ffffff.", ".ffkkff.", "..ffff.."],
    x - 4,
    1,
  );
  return done(g);
}

const PANTHER_HEAD = [
  "A........A",
  "aA......Aa",
  "aaAAAAAAaa",
  "aaAaaaaAaa",
  "aswaaaawsa",
  "kaAakkaAak",
  ".AkkaakkA.",
  "..AaaaaA..",
  "...kkkk...",
];

function panther(pose: "stand" | "crouch" | "leap"): string[] {
  const h = pose === "stand" ? 31 : 25;
  const g = new Figure(30, h);
  const x = 15;
  const hip = h - 10;
  const stride = pose === "stand" ? 6 : 10;
  for (const s of [-1, 1]) {
    const knee: Point = [x + s * (stride - 1), hip + 4];
    const foot: Point = [x + s * stride, h - 2 - (pose === "leap" && s === -1 ? 4 : 0)];
    g.limb([[x + s * 3, hip], knee, foot], 2.2, "a");
    g.rect(foot[0] - 2, foot[1], 5, 2, "a");
    const elbow: Point = [x + s * 8, pose === "leap" ? 9 : 14];
    const hand: Point =
      pose === "stand" ? [x + s * 9, 20] : pose === "crouch" ? [x + s * 11, h - 5] : [x + s * 11, 5];
    g.limb([[x + s * 5, 10], elbow, hand], 2, "a");
    g.set(hand[0] + s, hand[1] + 1, "w");
    g.set(hand[0], hand[1] + 2, "s");
  }
  g.poly([[x - 6, 9], [x + 6, 9], [x + 4, hip], [x, hip + 3], [x - 4, hip]], "a");
  g.stamp(PANTHER_HEAD, x - 5, 1);
  g.stamp(["s.........s", ".s.......s.", "..ss...ss..", "...wsssw...", ".....w....."], x - 5, 9);
  return done(g);
}

const bankLeft = ironmanBank();

export const CAMEO_SPRITES = {
  ironman: ironman("flight"),
  ironmanDock: ironman("dock"),
  ironmanHover: ironman("hover"),
  ironmanBankLeft: bankLeft,
  ironmanBankRight: bankLeft.map((row) => [...row].reverse().join("")),
  cap: cap("idle"),
  capWind: cap("wind"),
  capThrow: cap("throw"),
  thor: thor(false),
  thorRaise: thor(true),
  hulk: hulk("idle"),
  hulkSmash: hulk("smash"),
  hulkSlam: hulk("slam"),
  strange: strange(false),
  strangeCast: strange(true),
  panther: panther("stand"),
  pantherCrouch: panther("crouch"),
  pantherLeap: panther("leap"),
} satisfies Record<string, readonly string[]>;
