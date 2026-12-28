import { MetadataRoute } from "next";
import { getAllPosts, getAllProjects } from "@/lib/mdx";
import { CURATED_POST_SLUGS, pickBySlug } from "@/lib/curation";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.atharvdange.com";

  const staticRoutes = ["", "/blogs", "/projects"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const posts = pickBySlug(getAllPosts(), CURATED_POST_SLUGS);
  const blogRoutes = posts.map((post) => ({
    url: `${baseUrl}/blogs/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt || new Date()),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const projects = getAllProjects();
  const projectRoutes = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: new Date(
      project.updatedAt || project.startedAt || new Date(),
    ),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...blogRoutes, ...projectRoutes];
}
