export const STRAND_WIDTH = 24;
export const STRAND_HEIGHT = 8;

// A twisted cord: one straight thread with a second winding around it.
const CORD = "M0 4H24";
const TWIST = "M0 4C4 0.5 8 0.5 12 4S20 7.5 24 4";

/** A CSS mask that repeats the strand across the viewport. */
export function strandMask(): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STRAND_WIDTH} ${STRAND_HEIGHT}" fill="none" stroke="black">` +
    `<path d="${CORD}" stroke-width="1.6"/><path d="${TWIST}" stroke-width="1" stroke-opacity="0.7"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A small web where the strand lands, drawn in a 20 by 20 box. */
export function splatPath(): string {
  const spokes = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  const at = (angle: number, r: number): string =>
    `${(10 + Math.cos(angle) * r).toFixed(2)} ${(10 + Math.sin(angle) * r).toFixed(2)}`;
  const lines = spokes.map((angle) => `M10 10L${at(angle, 9.5)}`);
  for (const r of [3.5, 7]) {
    spokes.forEach((angle, i) => {
      const next = spokes[(i + 1) % spokes.length];
      lines.push(`M${at(angle, r)}Q${at(angle + Math.PI / 8, r * 0.75)} ${at(next, r)}`);
    });
  }
  return lines.join("");
}

/** Offsets that slide the strand in without stretching its pattern. */
export function webShotOffsets(progress: number): { track: string; strand: string } {
  const hidden = (1 - Math.min(1, Math.max(0, progress))) * 100;
  return { track: `translateX(${-hidden}%)`, strand: `translateX(${hidden}%)` };
}
