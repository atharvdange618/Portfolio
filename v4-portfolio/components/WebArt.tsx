import type { ReactElement } from "react";
import { DAY_HEIGHT, DAY_WIDTH, drawDayArt, type DayArtId } from "@/lib/day-art";
import { toPaths } from "@/lib/project-art";

export function DayArt({ id }: { id: DayArtId }): ReactElement {
  return (
    <svg
      className="project-art day-art"
      viewBox={`0 0 ${DAY_WIDTH} ${DAY_HEIGHT}`}
      width={DAY_WIDTH * 2}
      height={DAY_HEIGHT * 2}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {toPaths(drawDayArt(id)).map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  );
}

export function CornerWeb(): ReactElement {
  const spokes = [0, 1, 2, 3, 4, 5].map((i) => (i / 5) * (Math.PI / 2));
  const at = (a: number, r: number): [number, number] => [
    Math.round((100 - Math.cos(a) * r) * 10) / 10,
    Math.round(Math.sin(a) * r * 10) / 10,
  ];
  const lines = spokes.map((a) => `M100 0L${at(a, 100).join(" ")}`);
  for (const r of [22, 42, 62, 82]) {
    for (let i = 0; i < spokes.length - 1; i++) {
      const [x0, y0] = at(spokes[i], r);
      const [x1, y1] = at(spokes[i + 1], r);
      const [mx, my] = at((spokes[i] + spokes[i + 1]) / 2, r * 0.86);
      lines.push(`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`);
    }
  }
  return (
    <svg className="corner-web" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
      <path d={lines.join("")} strokeWidth="0.6" />
    </svg>
  );
}

export function SenseMarks(): ReactElement {
  return (
    <svg className="sense-marks" viewBox="0 0 12 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M5 0h2v4H5zM0 2h2v2H0zM2 4h2v2H2zM10 2h2v2h-2zM8 4h2v2H8z" />
    </svg>
  );
}
