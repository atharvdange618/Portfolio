import { getAllPosts, getAllProjects } from "@/lib/mdx";
import { CURATED_POST_SLUGS, pickBySlug } from "@/lib/curation";

export const dynamic = "force-static";

const baseUrl = "https://www.atharvdange.com";

export function GET() {
  const projects = getAllProjects()
    .map((p) => `- [${p.title}](${baseUrl}/projects/${p.slug}): ${p.description}`)
    .join("\n");

  const posts = pickBySlug(getAllPosts(), CURATED_POST_SLUGS)
    .map((p) => `- [${p.title}](${baseUrl}/blogs/${p.slug}): ${p.description}`)
    .join("\n");

  const body = `# Atharv Dange

> Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.

The full text of every project and post is at ${baseUrl}/llms-full.txt

## Projects

${projects}

## Blogs

${posts}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
