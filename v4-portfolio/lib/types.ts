export type ProjectStatus = "active" | "completed" | "archived";

export type ProjectKind = "product" | "package" | "learning";

export interface ProjectLink {
  label: string;
  href: string;
}

export type ProjectFrontmatter = {
  title: string;
  status: ProjectStatus;
  kind: ProjectKind;
  featured: boolean;
  stack: string[];
  startedAt: string;
  updatedAt: string;
  github: string;
  live: string;
  // Other places the project is live, such as a store listing or docs.
  links?: ProjectLink[];
  description: string;
  // One short line for the homepage and project index
  tagline?: string;
  // Path under /public, 16:9 screenshot of the running product
  cover?: string;
  // Short points shown above the write-up.
  takeaways?: string[];
};

export type BlogFrontmatter = {
  title: string;
  publishedAt: string;
  updatedAt?: string;
  featured: boolean;
  description: string;
  summary?: string;
  // Short points shown above the post in place of the summary.
  takeaways?: string[];
  cover?: string;
  seoTitle?: string;
  seoKeywords?: string[];
  category?: string;
  tags?: string[];
};

export type ProjectMeta = ProjectFrontmatter & {
  slug: string;
  readingTime: number;
};

export type BlogMeta = BlogFrontmatter & {
  slug: string;
  readingTime: number;
};
