import { getAllPosts } from "@/lib/mdx";
import { CURATED_POST_SLUGS, pickBySlug } from "@/lib/curation";

export const dynamic = "force-static";

const baseUrl = "https://www.atharvdange.com";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET() {
  const items = pickBySlug(getAllPosts(), CURATED_POST_SLUGS)
    .map((p) => {
      const url = `${baseUrl}/blogs/${p.slug}`;
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(p.description)}</description>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Atharv Dange</title>
    <link>${baseUrl}/blogs</link>
    <description>Deep dives on auth, frameworks, and backend systems, built from scratch.</description>
    <language>en</language>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
