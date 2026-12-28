import type { ReactElement } from "react";
import { ART_HEIGHT, ART_WIDTH, drawProjectArt, toPaths } from "@/lib/project-art";

export function ProjectArt({ slug }: { slug: string }): ReactElement | null {
  const canvas = drawProjectArt(slug);
  if (!canvas) return null;
  return (
    <svg
      className="project-art"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      width={ART_WIDTH * 2}
      height={ART_HEIGHT * 2}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {toPaths(canvas).map(({ fill, d }) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  );
}
