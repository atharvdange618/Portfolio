import { projectLinks as liveLinksOf } from "@/lib/curation";
import { getAllProjects, getProjectBySlug, hasProject } from "@/lib/mdx";
import { ProjectFrontmatter } from "@/lib/types";
import { StatusBadge } from "@/components/mdx/StatusBadge";
import { KindBadge } from "@/components/mdx/KindBadge";
import { StackTag } from "@/components/mdx/StackTag";
import { formatDate, extractHeadings } from "@/lib/utils";
import { ArticleBody } from "@/components/ArticleBody";
import { Takeaways } from "@/components/Takeaways";
import { BackLink } from "@/components/BackLink";
import { notFound } from "next/navigation";
import Image from "next/image";
import { FaGithub } from "react-icons/fa6";
import { ScrollToTop } from "@/components/ScrollToTop";
import { safeJsonLd } from "@/lib/json-ld";
import { SITE_NAME, shareImage } from "@/lib/seo";
import { RiExternalLinkFill } from "react-icons/ri";

const linkClass =
  "flex min-h-11 max-w-full items-center gap-2 text-sm text-fg wrap-anywhere border border-border rounded-[4px] px-3 py-2 hover:bg-hover active:scale-[0.97] transition-[background-color,transform] duration-150";

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = getAllProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = hasProject(slug) ? getProjectBySlug(slug) : null;
  if (!project) return {};
  const fm = project.data as ProjectFrontmatter;
  const image = shareImage(fm.cover, fm.title);
  return {
    title: fm.title,
    description: fm.description,
    alternates: {
      canonical: `/projects/${slug}`,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: `https://www.atharvdange.com/projects/${slug}`,
      title: fm.title,
      description: fm.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fm.title,
      description: fm.description,
      images: [image],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = hasProject(slug) ? getProjectBySlug(slug) : null;
  if (!project) notFound();

  const fm = project.data as ProjectFrontmatter;
  const wordCount = project.content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 250);
  const headings = extractHeadings(project.content || "");

  const projectLinks = (
    <>
      {fm.github && (
        <a
          href={fm.github}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          <FaGithub className="w-3 h-3" />
          View on GitHub
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      )}
      {liveLinksOf(fm).map(({ label, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          <RiExternalLinkFill className="w-3 h-3" />
          {label}
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      ))}
    </>
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: fm.title,
    description: fm.description,
    programmingLanguage: "TypeScript",
    codeRepository: fm.github || "",
    runtimePlatform: fm.stack.join(", "),
    url: `https://www.atharvdange.com/projects/${slug}`,
    author: {
      "@type": "Person",
      name: "Atharv Dange",
      url: "https://www.atharvdange.com",
    },
  };

  return (
    <article className="flex flex-col gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <BackLink href="/projects">projects</BackLink>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={fm.status} />
          <KindBadge kind={fm.kind} />
          {readingTime > 0 && (
            <span className="text-comment text-[0.85rem] tabular-nums">
              {readingTime} min read
            </span>
          )}
        </div>

        <h1 className="text-[1.75rem] font-semibold leading-tight text-fg sm:text-[2rem]">
          {fm.title}
        </h1>

        <p className="text-muted leading-relaxed">{fm.description}</p>

        <div className="flex flex-wrap items-center gap-3">{projectLinks}</div>

        <Takeaways items={fm.takeaways} title="Highlights" />

        {fm.cover && (
          <Image
            src={fm.cover}
            alt={`${fm.title} screenshot`}
            width={1600}
            height={900}
            priority
            sizes="(min-width: 768px) 720px, 100vw"
            className="mt-2 w-full aspect-video object-cover object-top rounded-[4px] border border-border"
          />
        )}

        <p className="flex flex-wrap gap-x-2 text-[0.85rem] text-comment tabular-nums">
          <span>Started {formatDate(fm.startedAt)}</span>
          {fm.updatedAt && (
            <>
              <span aria-hidden="true">·</span>
              <span>Updated {formatDate(fm.updatedAt)}</span>
            </>
          )}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {fm.stack.map((s) => (
            <StackTag key={s} tag={s} />
          ))}
        </div>
      </header>

      <ArticleBody
        source={project.content || ""}
        headings={headings}
        minutes={readingTime}
        path={`/projects/${slug}`}
      />

      <footer className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-border">
        <BackLink href="/projects">all projects</BackLink>
        <div className="flex flex-wrap items-center gap-3">{projectLinks}</div>
      </footer>

      <ScrollToTop />
    </article>
  );
}
