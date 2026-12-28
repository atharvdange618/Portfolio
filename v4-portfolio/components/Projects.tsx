import Image from "next/image";
import Link from "next/link";
import { HOME_PROJECT_SLUGS, splitProjects } from "@/lib/curation";
import { hasProjectArt } from "@/lib/project-art";
import type { ProjectMeta } from "@/lib/types";
import { IntentLink } from "./IntentLink";
import { LiveLinks } from "./LiveLinks";
import { ProjectArt } from "./ProjectArt";
import { SenseMarks } from "./WebArt";

interface Props {
  projects: ProjectMeta[];
}

export function ProjectGrid({ projects }: Props) {
  return (
    <ul className="project-grid">
      {projects.map((project) => (
        <li key={project.slug}>
          {hasProjectArt(project.slug) ? (
            <ProjectArt slug={project.slug} />
          ) : (
            <span className="project-thumb" aria-hidden="true">
              {project.cover ? (
                <Image src={project.cover} alt="" width={320} height={180} sizes="160px" />
              ) : (
                `npm i ${project.slug}`
              )}
            </span>
          )}
          <div>
            <IntentLink
              href={`/projects/${project.slug}`}
              className="row-link stretch block font-semibold"
            >
              {project.title}
            </IntentLink>
            <p>{project.tagline ?? project.description}</p>
            <LiveLinks project={project} compact />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Projects({ projects }: Props) {
  const { live, rest } = splitProjects(projects);
  const grid = HOME_PROJECT_SLUGS.flatMap((slug) => rest.filter((project) => project.slug === slug));

  return (
    <>
      <section id="live" className="home-section">
        <div>
          <h2 className="section-title">
            live <small className="live-label"><SenseMarks />running right now</small>
          </h2>
          {live.length === 0 ? (
            <p className="text-comment text-sm">Nothing live yet.</p>
          ) : (
            <ul className="rows">
              {live.map((project) => (
                  <li key={project.slug} className="live-row">
                    {project.cover ? (
                      <Image
                        src={project.cover}
                        alt=""
                        width={640}
                        height={360}
                        sizes="(min-width: 640px) 272px, 128px"
                        className="live-cover"
                      />
                    ) : (
                      <span className="project-thumb" aria-hidden="true" />
                    )}
                    <div>
                      <IntentLink
                        href={`/projects/${project.slug}`}
                        className="row-link stretch block text-base font-semibold sm:text-[1.1rem]"
                      >
                        {project.title}
                      </IntentLink>
                      <p className="text-[0.95rem]">
                        {project.tagline ?? project.description}
                      </p>
                      <LiveLinks project={project} />
                    </div>
                  </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="projects" className="home-section">
        <div>
          <h2 className="section-title">
            projects <small>apps, packages and tools</small>
          </h2>
          {grid.length === 0 ? (
            <p className="text-comment text-sm">No projects yet.</p>
          ) : (
            <ProjectGrid projects={grid} />
          )}
          <Link href="/projects" className="quiet-link hit mt-6 inline-block py-2 text-[0.9rem]">
            all projects →
          </Link>
        </div>
      </section>
    </>
  );
}
