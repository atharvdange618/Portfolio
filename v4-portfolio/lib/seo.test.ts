import { existsSync, readFileSync } from "node:fs";
import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { metadata as blogs } from "../app/blogs/page";
import { generateMetadata as postMetadata } from "../app/blogs/[slug]/page";
import { metadata as projects } from "../app/projects/page";
import { generateMetadata as projectMetadata } from "../app/projects/[slug]/page";
import { CURATED_POST_SLUGS, isCuratedPost } from "./curation";
import { getAllPosts, getAllProjects } from "./mdx";
import { DEFAULT_SHARE_IMAGE, SITE_URL, pageMetadata, shareImage } from "./seo";

const params = (slug: string): { params: Promise<{ slug: string }> } => ({ params: Promise.resolve({ slug }) });

describe("index page metadata", () => {
  it.each([
    ["/blogs", "Blogs", blogs],
    ["/projects", "Projects", projects],
  ])("gives %s its own canonical URL and share card", (path, title, metadata) => {
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({ url: `${SITE_URL}${path}`, title: `${title} | Atharv Dange` });
    expect(metadata.twitter).toMatchObject({ title: `${title} | Atharv Dange`, images: [DEFAULT_SHARE_IMAGE] });
  });

  it("uses the same description everywhere", () => {
    const metadata = pageMetadata({ title: "T", description: "D", path: "/t" });
    expect(metadata.description).toBe("D");
    expect(metadata.openGraph?.description).toBe("D");
    expect(metadata.twitter?.description).toBe("D");
  });
});

describe("share images", () => {
  it("matches the declared size of the site image", () => {
    const png = readFileSync(`public${DEFAULT_SHARE_IMAGE.url}`);
    expect(png.readUInt32BE(16)).toBe(DEFAULT_SHARE_IMAGE.width);
    expect(png.readUInt32BE(20)).toBe(DEFAULT_SHARE_IMAGE.height);
  });

  it("falls back to the site image without a cover", () => {
    expect(shareImage(undefined, "x")).toBe(DEFAULT_SHARE_IMAGE);
    expect(shareImage("", "x")).toBe(DEFAULT_SHARE_IMAGE);
    expect(shareImage("/a.png", "x")).toEqual({ url: "/a.png", alt: "x" });
  });

  it("shares each project with its own cover", async () => {
    for (const project of getAllProjects()) {
      const metadata: Metadata = await projectMetadata(params(project.slug));
      const image = shareImage(project.cover, project.title);
      expect(metadata.openGraph?.images).toEqual([image]);
      expect(metadata.twitter?.images).toEqual([image]);
      expect(existsSync(`public${image.url}`), image.url).toBe(true);
    }
  });

  it("shares each post with its cover or the site image", async () => {
    for (const post of getAllPosts()) {
      const metadata: Metadata = await postMetadata(params(post.slug));
      expect(metadata.openGraph?.images).toEqual([shareImage(post.cover, post.title)]);
    }
  });
});

describe("post indexing", () => {
  it("keeps curated posts indexable", async () => {
    const metadata: Metadata = await postMetadata(params(CURATED_POST_SLUGS[0]));
    expect(metadata.robots).toBeUndefined();
  });

  it("asks search engines to skip unlisted posts", async () => {
    const unlisted = getAllPosts().find((post) => !isCuratedPost(post.slug));
    if (!unlisted) throw new Error("no unlisted post");
    const metadata: Metadata = await postMetadata(params(unlisted.slug));
    expect(metadata.robots).toMatchObject({ index: false, follow: true, googleBot: { index: false } });
  });

  it("returns nothing for a missing post", async () => {
    expect(await postMetadata(params("missing"))).toEqual({});
  });
});

describe("fonts", () => {
  it("bundles every font so the build needs no network", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).not.toContain("next/font/google");
    const files = [...layout.matchAll(/"\.\/(fonts\/[^"]+)"/g)].map((match) => match[1]);
    expect(files).toEqual(expect.arrayContaining(["fonts/Literata.woff2", "fonts/Literata-Italic.woff2"]));
    for (const file of files) expect(existsSync(`app/${file}`), file).toBe(true);
  });
});
