import { getAllProjects } from "@/lib/mdx";
import { pageMetadata } from "@/lib/seo";
import { hasProjectArt } from "@/lib/project-art";
import { ProjectArt } from "@/components/ProjectArt";
import { ProjectsList } from "@/components/ProjectsList";
import { BackLink } from "@/components/BackLink";
import { DayArt } from "@/components/WebArt";

export const metadata = pageMetadata({
  title: "Projects",
  path: "/projects",
  description: "Things I've built, shipped, and written about.",
});

export default function ProjectsPage() {
  const projects = getAllProjects();
  const artwork = Object.fromEntries(
    projects
      .filter((project) => !project.cover && hasProjectArt(project.slug))
      .map((project) => [project.slug, <ProjectArt key={project.slug} slug={project.slug} />]),
  );

  return (
    <div className="flex flex-col gap-8">
      <BackLink href="/#projects">home</BackLink>
      <header className="index-head">
        <div>
          <h1 className="text-[1.6rem] font-semibold leading-tight">Projects</h1>
          <p className="mt-2 text-muted">
            Things I’ve built, with the decisions, trade-offs, and lessons along the
            way.
          </p>
        </div>
        <DayArt id="workshop" />
      </header>
      <ProjectsList projects={projects} artwork={artwork} />
    </div>
  );
}
