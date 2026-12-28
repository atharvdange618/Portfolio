"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { toProjectRows } from "@/lib/curation";
import type { ProjectMeta, ProjectKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LiveLinks } from "./LiveLinks";
import { RowDate } from "./PostDate";

const filters: { label: string; value: ProjectKind | "all" }[] = [
  { label: "all", value: "all" },
  { label: "products", value: "product" },
  { label: "packages", value: "package" },
  { label: "learning", value: "learning" },
];

interface Props {
  projects: ProjectMeta[];
  // Artwork for projects without a cover image, keyed by slug.
  artwork?: Record<string, ReactNode>;
}

export function ProjectsList({ projects, artwork = {} }: Props): ReactElement {
  const [active, setActive] = useState<ProjectKind | "all">("all");

  const available = filters.filter(
    ({ value }) => value === "all" || projects.some((p) => p.kind === value),
  );
  const filtered =
    active === "all" ? projects : projects.filter((p) => p.kind === active);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-x-4 text-[0.9rem]">
        {available.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => setActive(value)}
            aria-pressed={active === value}
            className={cn(
              "hit cursor-pointer py-2 underline-offset-4 transition-colors duration-150",
              active === value ? "text-fg underline" : "text-comment hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-comment">No projects in this category.</p>
      ) : (
        <ul className="rows project-index">
          {toProjectRows(filtered).map((row) => {
            const { project } = row;
            const art = artwork[project.slug];
            return (
              <li key={project.slug} className="has-preview">
                <RowDate row={row} label={`Started ${row.fullDate}`} />
                <div className="project-index-text">
                  <Link href={`/projects/${project.slug}`} className="row-link stretch">
                    {project.title}
                  </Link>
                  <span className="project-index-tagline">
                    {project.tagline ?? project.description}
                  </span>
                  <LiveLinks project={project} />
                </div>
                <div className="preview-card project-card" aria-hidden="true">
                  {project.cover ? (
                    <Image
                      src={project.cover}
                      alt=""
                      width={640}
                      height={360}
                      sizes="272px"
                      className="project-card-cover"
                    />
                  ) : art ? (
                    <div className="project-card-cover project-card-art">{art}</div>
                  ) : null}
                  <div className="px-4 py-3">
                    <p className="font-semibold text-fg">{project.title}</p>
                    <p className="text-[0.78rem] text-comment tabular-nums">
                      {row.fullDate} · {project.kind}
                    </p>
                    <p className="mt-2 line-clamp-4 text-pretty">
                      {project.tagline ?? project.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
