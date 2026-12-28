import {
  getAllPosts,
  getAllProjects,
  getPostBySlug,
  getProjectBySlug,
} from "@/lib/mdx";
import { CURATED_POST_SLUGS, pickBySlug } from "@/lib/curation";

export const dynamic = "force-static";

const baseUrl = "https://www.atharvdange.com";

export function GET() {
  const projects = getAllProjects().map(
    (p) =>
      `## ${p.title}\n\nURL: ${baseUrl}/projects/${p.slug}\nStack: ${p.stack.join(", ")}\n\n${getProjectBySlug(p.slug).content.trim()}`,
  );

  const posts = pickBySlug(getAllPosts(), CURATED_POST_SLUGS).map(
    (p) =>
      `## ${p.title}\n\nURL: ${baseUrl}/blogs/${p.slug}\nPublished: ${p.publishedAt}\n\n${getPostBySlug(p.slug).content.trim()}`,
  );

  const body = `# Atharv Dange

> Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.

# Projects

${projects.join("\n\n---\n\n")}

# Blogs

${posts.join("\n\n---\n\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
