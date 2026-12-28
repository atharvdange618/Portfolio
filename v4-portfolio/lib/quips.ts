import type { HeroBox, SceneId } from "./skyline";

export type QuipSpot = SceneId | "footer" | "lost";

export const QUIPS: Record<QuipSpot, readonly string[]> = {
  intro: [
    "hey, neighbor. welcome to my side of the web",
    "with great power comes a great many npm packages",
    "want a slice? i share pizza, not my .env",
    "your friendly neighborhood full stack engineer",
  ],
  experience: [
    "my spidey sense tingles when someone pushes to main",
    "i code upside down. the bugs fall right off",
    "i've been doing web work since before it was cool",
    "thwip! that's my whole deploy pipeline",
  ],
  live: [
    "coffee in hand. production is behaving for once",
    "still up? me too. i'm on call",
    "99.9% uptime. the rest is my coffee break",
    "these are live. please be nice to the servers",
  ],
  projects: [
    "sketching the architecture before i ignore it",
    "mask off. time to think about the stack",
    "i catch bugs for a living. mostly in code review",
    "every side project starts with one tiny commit",
  ],
  blogs: [
    "one more page, then i'll fix that bug",
    "reading the docs so you don't have to",
    "good readme. would star again",
    "the bugle still hasn't fixed its rss feed",
  ],
  footer: [
    "morning! the build finally passed",
    "shift's over. go touch grass, or close a tab",
    "see you around the web",
    "logging off. the city can run on autopilot",
  ],
  lost: [
    "this route isn't in my router. i checked twice",
    "404: page not found. my web snapped on the way",
    "even my spidey sense can't find this one",
    "works on my machine. just not at this url",
  ],
};

export function quipAt(spot: QuipSpot, index: number): string {
  const list = QUIPS[spot];
  return list[((index % list.length) + list.length) % list.length];
}

/** Long enough to read the whole line. */
export function quipDuration(text: string): number {
  return Math.min(5000, Math.max(2400, 1200 + text.length * 60));
}

export interface QuipPlace {
  left: number;
  top: number;
}

const GAP = 10;
const EDGE = 8;

/** Puts the bubble beside the hero, or under them when neither side has room. */
export function placeQuip(
  hero: HeroBox,
  bubble: { width: number; height: number },
  bounds: { width: number; height: number },
  prefer: "left" | "right" = "left",
): QuipPlace {
  const clampX = (x: number): number => Math.max(EDGE, Math.min(x, bounds.width - bubble.width - EDGE));
  const clampY = (y: number): number => Math.max(EDGE, Math.min(y, bounds.height - bubble.height - EDGE));
  const sides = {
    left: hero.x - GAP - bubble.width,
    right: hero.x + hero.width + GAP,
  };
  const order = prefer === "left" ? (["left", "right"] as const) : (["right", "left"] as const);
  for (const side of order) {
    const left = sides[side];
    if (left >= EDGE && left + bubble.width <= bounds.width - EDGE) {
      return { left, top: clampY(hero.y) };
    }
  }
  return {
    left: clampX(hero.x + hero.width / 2 - bubble.width / 2),
    top: clampY(hero.y + hero.height + GAP),
  };
}
