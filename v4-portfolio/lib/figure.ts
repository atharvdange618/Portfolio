export type Point = readonly [number, number];

/** A grid of palette letters used to paint character sprites. */
export class Figure {
  private readonly cells: string[][];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.cells = Array.from({ length: height }, () => Array<string>(width).fill("."));
  }

  set(x: number, y: number, c: string): this {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px >= 0 && py >= 0 && px < this.width && py < this.height) this.cells[py][px] = c;
    return this;
  }

  get(x: number, y: number): string {
    return this.cells[y]?.[x] ?? ".";
  }

  rect(x: number, y: number, w: number, h: number, c: string): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }

  oval(cx: number, cy: number, rx: number, ry: number, c: string): this {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.35);
        const dy = (y - cy) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
    }
    return this;
  }

  /** A thick stroke through the given points. */
  limb(points: readonly Point[], r: number, c: string): this {
    for (let i = 0; i + 1 < points.length; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        this.oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c);
      }
    }
    return this;
  }

  poly(points: readonly Point[], c: string): this {
    const ys = points.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x0, y0] = points[i];
        const [x1, y1] = points[(i + 1) % points.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, c);
      }
    }
    return this;
  }

  /** Stamps rows of letters, skipping dots. */
  stamp(rows: readonly string[], x: number, y: number): this {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c !== ".") this.set(x + i, y + j, c);
      }
    });
    return this;
  }

  /** Darkens the lower right edge of each region and lights its upper left. */
  shade(tones: Record<string, readonly [light: string, dark: string]>): this {
    const src = this.cells.map((row) => [...row]);
    const at = (x: number, y: number): string => src[y]?.[x] ?? ".";
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const c = src[y][x];
        const tone = tones[c];
        if (!tone) continue;
        if (at(x + 1, y + 1) !== c || at(x + 2, y + 1) !== c) this.cells[y][x] = tone[1];
        else if (at(x - 1, y - 1) !== c && at(x + 2, y + 2) === c) this.cells[y][x] = tone[0];
      }
    }
    return this;
  }

  rows(): string[] {
    return this.cells.map((row) => row.join(""));
  }
}
