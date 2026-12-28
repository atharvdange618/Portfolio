import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CURATED_POST_SLUGS, pickBySlug } from "../lib/curation";
import { getAllPosts, getAllProjects, getPostBySlug, getProjectBySlug } from "../lib/mdx";
import { LONG_CODE_LINES } from "../lib/reading";
import { extractHeadings, type TocItem } from "../lib/utils";
import { InlineMarkdown, MdxRenderer } from "./mdx/MdxRenderer";
import { TableOfContents } from "./mdx/TableOfContents";
import { Takeaways } from "./Takeaways";

const render = async (source: string): Promise<string> => renderToStaticMarkup(await MdxRenderer({ source }));
const code = (lines: number, lang = "ts"): string =>
  `\`\`\`${lang}\n${Array.from({ length: lines }, (_, i) => `const a${i} = ${i};`).join("\n")}\n\`\`\``;

describe("takeaways", () => {
  it("gives every listed post and project a few short points", () => {
    for (const entry of [...pickBySlug(getAllPosts(), CURATED_POST_SLUGS), ...getAllProjects()]) {
      const items = entry.takeaways ?? [];
      expect(items.length, entry.slug).toBeGreaterThanOrEqual(3);
      expect(items.length, entry.slug).toBeLessThanOrEqual(4);
      for (const item of items) expect(item, entry.slug).not.toMatch(/[`*]|\]\(/);
    }
  });

  it("renders the points under a heading", () => {
    const html = renderToStaticMarkup(createElement(Takeaways, { items: ["One", "Two"], title: "Highlights" }));
    expect(html).toContain("Highlights");
    expect(html.match(/<li>/g)).toHaveLength(2);
  });

  it("renders nothing without points", () => {
    expect(renderToStaticMarkup(createElement(Takeaways, { items: [] }))).toBe("");
    expect(renderToStaticMarkup(createElement(Takeaways, { items: undefined }))).toBe("");
  });

  it("leaves the Git post off the list", () => {
    expect(CURATED_POST_SLUGS).not.toContain("inside-git-how-it-works-and-the-role-of-the-git-folder");
  });
});

describe("summaries", () => {
  it("renders Markdown in a summary", async () => {
    const html = renderToStaticMarkup(await InlineMarkdown({ source: "Use `as const` and [this](/blogs/x) with {braces} <T>" }));
    expect(html).toContain("<code>as const</code>");
    expect(html).toContain('href="/blogs/x"');
  });

  it("renders every post summary", async () => {
    for (const post of getAllPosts()) {
      if (!post.summary) continue;
      const html = renderToStaticMarkup(await InlineMarkdown({ source: post.summary }));
      expect(html, post.slug).not.toContain("built-from-scratch.vercel.app");
    }
  });
});

describe("table of contents", () => {
  const items: TocItem[] = [
    { id: "a", text: "A", level: 2 },
    { id: "a1", text: "A1", level: 3 },
    { id: "b", text: "B", level: 2 },
    { id: "b1", text: "B1", level: 3 },
  ];

  it("shows only the subsections of the current section", () => {
    const html = renderToStaticMarkup(createElement(TableOfContents, { items, activeId: "a1", timeLeft: "5 min left" }));
    expect(html).toContain('href="#a1"');
    expect(html).toContain('href="#b"');
    expect(html).not.toContain('href="#b1"');
    expect(html).toContain("5 min left");
  });

  it("renders nothing without headings", () => {
    expect(renderToStaticMarkup(createElement(TableOfContents, { items: [], activeId: "" }))).toBe("");
  });

  it("links to headings that exist on every listed page", async () => {
    const pages = [
      ...CURATED_POST_SLUGS.map((slug) => getPostBySlug(slug).content),
      ...getAllProjects().map(({ slug }) => getProjectBySlug(slug).content),
    ];
    for (const source of pages) {
      const html = await render(source);
      const ids = [...html.matchAll(/<h[23] id="([^"]+)"/g)].map((match) => match[1]);
      expect(extractHeadings(source).map((item) => item.id)).toEqual(ids);
    }
  }, 60_000);

  it("skips headings inside code blocks", () => {
    expect(extractHeadings("```md\n## not a heading\n```\n\n## Real").map((i) => i.id)).toEqual(["real"]);
  });
});

describe("article body", () => {
  it("adds a copy link to each heading", async () => {
    const html = await render("## Using `map`\n\n### Next");
    expect(html).toContain('aria-label="Copy link to Using map"');
    expect(html).toContain('href="#next"');
  });

  it("folds long code blocks", async () => {
    const html = await render(code(LONG_CODE_LINES + 1));
    expect(html).toContain('class="code-fold"');
    expect(html).toContain(`Show all ${LONG_CODE_LINES + 1} lines`);
    expect(await render(code(LONG_CODE_LINES + 5, ""))).toContain('class="code-fold"');
  });

  it("leaves short code and diagrams alone", async () => {
    expect(await render(code(LONG_CODE_LINES))).not.toContain("code-fold");
    expect(await render(code(LONG_CODE_LINES + 5, "ascii"))).not.toContain("code-fold");
  });
});
