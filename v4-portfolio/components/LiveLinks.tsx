import type { ReactElement } from "react";
import { projectLinks } from "@/lib/curation";
import type { ProjectMeta } from "@/lib/types";

interface LiveLinksProps {
  project: ProjectMeta;
  // Show "website" in place of the full domain.
  compact?: boolean;
}

export function LiveLinks({ project, compact = false }: LiveLinksProps): ReactElement | null {
  const links = projectLinks(project);
  if (links.length === 0) return null;
  return (
    <span className="live-links">
      {links.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="quiet-link hit">
          {compact && label.includes(".") ? "website" : label}
          <span aria-hidden="true"> ↗</span>
          <span className="sr-only"> for {project.title} (opens in new tab)</span>
        </a>
      ))}
    </span>
  );
}
