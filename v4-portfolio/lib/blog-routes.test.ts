import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import config from "../next.config";
import aliases from "../content/blog-redirects.json";
import { getAllPosts, getPostBySlug } from "./mdx";
import { isCuratedPost } from "./curation";
import sitemap from "../app/sitemap";
import { GET as feed } from "../app/feed.xml/route";
import { GET as llms } from "../app/llms.txt/route";
import { GET as fullText } from "../app/llms-full.txt/route";

describe("blog content", () => {
  it("leaves the abandoned Reiatsu project out of every index", async () => {
    const indexes = [
      sitemap().map((entry) => entry.url).join("\n"),
      await feed().text(),
      await llms().text(),
      await fullText().text(),
    ];
    for (const index of indexes) expect(index).not.toMatch(/reiatsu/i);
  });

  it("contains no emoji in post bodies or frontmatter", () => {
    const emoji = new RegExp("\\p{RGI_Emoji}", "v");
    for (const post of getAllPosts()) {
      const source = readFileSync(`content/blog/${post.slug}.mdx`, "utf8");
      expect(emoji.test(source), post.slug).toBe(false);
    }
  });

  // The /blog/:path* redirect runs before public files are served, so a
  // /blog/ image 404s and a /blog/ link costs a redirect.
  it("links and embeds posts and assets under /blogs, not /blog or the old domain", () => {
    const stale = /\]\((?:https:\/\/www\.atharvdange\.com)?\/blog\/|blog\.atharvdangedev\.in/;
    for (const post of getAllPosts()) {
      const source = readFileSync(`content/blog/${post.slug}.mdx`, "utf8");
      expect(source.match(stale)?.[0], post.slug).toBeUndefined();
    }
  });
});

describe("blog URL migration", () => {
  it("names the section blogs across UI labels and text indexes", async () => {
    for (const file of [
      "components/HomeChrome.tsx",
      "components/Blogs.tsx",
      "components/About.tsx",
      "components/Footer.tsx",
      "app/blogs/page.tsx",
      "app/blogs/[slug]/page.tsx",
    ]) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toMatch(/\bblogs\b/i);
      expect(source, file)
        .not.toMatch(/\bblog\b/i);
    }
    expect(await llms().text()).toContain("## Blogs\n");
    expect(await fullText().text()).toContain("# Blogs\n");
  });

  it("redirects the old index and post URLs permanently", async () => {
    const redirects = await config.redirects?.();
    expect(redirects).toContainEqual({
      source: "/blog/:path*", destination: "/blogs/:path*", permanent: true,
    });
    for (const [oldSlug, slug] of Object.entries(aliases)) {
      expect(getPostBySlug(slug).content.length).toBeGreaterThan(0);
      for (const prefix of ["/blog", "/blogs"]) {
        expect(redirects).toContainEqual({
          source: `${prefix}/${oldSlug}`, destination: `/blogs/${slug}`, permanent: true,
        });
      }
      expect(getAllPosts().some((post) => post.slug === oldSlug)).toBe(false);
    }
  });

  it("publishes only curated posts through the sitemap, RSS, and text indexes", async () => {
    const urls = sitemap().map((entry) => entry.url);
    const rss = await feed().text();
    const index = await llms().text();
    const text = await fullText().text();
    for (const post of getAllPosts()) {
      const url = `https://www.atharvdange.com/blogs/${post.slug}`;
      const listed = isCuratedPost(post.slug);
      expect(urls.includes(url), post.slug).toBe(listed);
      expect(rss.includes(`<link>${url}</link>`), post.slug).toBe(listed);
      expect(index.includes(`(${url})`), post.slug).toBe(listed);
      expect(text.includes(`URL: ${url}\n`), post.slug).toBe(listed);
    }
    expect(/\.com\/blog(?:\/|<|\s)/.test([urls.join("\n"), rss, index].join("\n"))).toBe(false);
  });
});
