import type { BlogMeta, ProjectFrontmatter, ProjectLink, ProjectMeta } from "./types";

// Posts that show up on the homepage. The rest of the curated set lives on /blogs.
export const HOME_POST_SLUGS: readonly string[] = [
  "my-first-ai-agent-was-wrong-for-every-reason-except-the-model",
  "how-llms-actually-work",
  "rendering-strategies",
  "what-happens-when-you-click-a-link-in-react",
  "buggy-auth-system",
  "building-chaiwind",
  "designing-an-idempotent-api-system-the-complete-guide",
  "building-a-custom-e-book-reader-in-react-native-when-libraries-fail-build-your-own",
];

// Every post listed on /blogs and in the sitemap, feed and llms files.
// Unlisted posts keep their URLs but ask search engines not to index them.
export const CURATED_POST_SLUGS: readonly string[] = [
  ...HOME_POST_SLUGS,
  "layout-that-persists-and-data-that-arrives-before-you-do",
  "per-route-error-boundaries-and-prefetch-on-hover",
  "the-url-remembers-and-the-filesystem-already-knows",
  "the-types-know-your-routes-and-the-matcher-knows-which-wins",
  "xml-sitemap-generator",
  "understanding-nodejs-architecture",
  "how-javascript-engines-actually-work-a-deep-dive-under-the-hood",
  "inside-git-how-it-works-and-the-role-of-the-git-folder",
];

export function isCuratedPost(slug: string): boolean {
  return CURATED_POST_SLUGS.includes(slug);
}

// Featured in the live section. The grid below shows live links too.
export const LIVE_PROJECT_SLUGS: readonly string[] = ["kaesu", "shikai", "tabi"];

// Projects in the homepage grid. Every project is listed on /projects.
export const HOME_PROJECT_SLUGS: readonly string[] = [
  "kleis-oidc",
  "toolchain",
  "telemetry",
  "rendering-strategies",
  "michi",
  "xml-sitemap-generator",
];

export function pickBySlug<T extends { slug: string }>(
  items: readonly T[],
  slugs: readonly string[],
): T[] {
  const wanted = new Set(slugs);
  return items.filter((item) => wanted.has(item.slug));
}

export function splitProjects(projects: readonly ProjectMeta[]): {
  live: ProjectMeta[];
  rest: ProjectMeta[];
} {
  const live = LIVE_PROJECT_SLUGS.flatMap((slug) =>
    projects.filter((project) => project.slug === slug && project.live),
  );
  const shown = new Set(live.map((project) => project.slug));
  return { live, rest: projects.filter((project) => !shown.has(project.slug)) };
}

export interface DatedRow {
  date: string;
  year: string;
  month: string;
  showYear: boolean;
}

export interface PostRow extends DatedRow {
  post: BlogMeta;
}

export interface ProjectRow extends DatedRow {
  project: ProjectMeta;
  fullDate: string;
}

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function toDatedRows(dates: readonly string[]): DatedRow[] {
  let previousYear = "";
  return dates.map((date) => {
    const parsed = new Date(date);
    const year = String(parsed.getUTCFullYear());
    const showYear = year !== previousYear;
    previousYear = year;
    return { date, year, month: monthFormat.format(parsed).toLowerCase(), showYear };
  });
}

export function toPostRows(posts: readonly BlogMeta[]): PostRow[] {
  return toDatedRows(posts.map((post) => post.updatedAt ?? post.publishedAt)).map(
    (row, i) => ({ ...row, post: posts[i] }),
  );
}

// Newest start date first.
export function toProjectRows(projects: readonly ProjectMeta[]): ProjectRow[] {
  const sorted = [...projects].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );
  return toDatedRows(sorted.map((project) => project.startedAt)).map((row, i) => ({
    ...row,
    project: sorted[i],
    fullDate: dayFormat.format(new Date(row.date)).toLowerCase(),
  }));
}

export function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

const HOST_LABELS: Record<string, string> = {
  "npmjs.com": "npm",
  "play.google.com": "play store",
};

/** Every place a project is live, starting with its main site. */
export function projectLinks({ live, links = [] }: Pick<ProjectFrontmatter, "live" | "links">): ProjectLink[] {
  if (!live) return [...links];
  const host = hostOf(live);
  return [{ label: HOST_LABELS[host] ?? host, href: live }, ...links];
}
