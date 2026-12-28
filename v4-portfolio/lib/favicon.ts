import { toPaths } from "./project-art";
import { HERO, PixelCanvas } from "./skyline";

/** Spidey's mask on a 16 by 16 grid, one cell per pixel at tab size. */
export const FAVICON: readonly string[] = [
  ".....kkkkkk.....",
  "...kkRRRRRRkk...",
  "..kRRRrrrrrrrk..",
  ".kRRrrrrrrrrrrk.",
  ".kRrrrrrrrrrrrk.",
  "kRkkrrrrrrrrkkrk",
  "kRkwkrrrrrrkwkrk",
  "kRkwwkrrrrkwwkrk",
  "kRkwwwkrrkwwwkrk",
  "kRkkwwwkkwwwkkrk",
  ".krrkkkrrkkkrrk.",
  ".krrrrrrrrrrrdk.",
  "..krrrrrrrrrdk..",
  "...krrrrrrrdk...",
  "....kkrrrdkk....",
  "......kkkk......",
];

export const FAVICON_SIZE = FAVICON.length;

export function faviconSvg(): string {
  const c = new PixelCanvas(FAVICON_SIZE, FAVICON_SIZE);
  c.sprite(FAVICON, 0, 0, HERO);
  const paths = toPaths(c)
    .map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FAVICON_SIZE} ${FAVICON_SIZE}" shape-rendering="crispEdges">${paths}</svg>\n`;
}
