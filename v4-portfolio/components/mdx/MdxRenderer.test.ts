import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MdxRenderer } from "./MdxRenderer";
import { getAllPosts, getPostBySlug } from "../../lib/mdx";

describe("ASCII diagram rendering", () => {
  it("keeps diagram whitespace and attaches the diagram language for styling", async () => {
    const source = "```ascii\n┌──────────┐\n│  Server  │\n└──────────┘\n```";
    const html = renderToStaticMarkup(await MdxRenderer({ source }));
    expect(html).toContain('data-language="ascii"');
    expect(html).toContain("│  Server  │");
    expect(html).toContain("data-rehype-pretty-code-figure");
  });

  it("styles each diagram in an imported post", async () => {
    const source = getPostBySlug("array-flatten-in-javascript").content;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));
    const diagrams = [...source.matchAll(/^```ascii\r?$/gm)].length;
    expect([...html.matchAll(/<pre[^>]*data-language="ascii"/g)]).toHaveLength(diagrams);
  });
});

describe("mdxcn graphs", () => {
  it("starts a new flow row at each line or paragraph break", async () => {
    const source = `<GraphFlow title="FLOW">

first → **second**
third → *fourth*

fifth -> sixth

</GraphFlow>`;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));

    expect(html.match(/sm:flex-nowrap/g)).toHaveLength(3);
    expect(html.match(/>▶<\/span>/g)).toHaveLength(3);
  });

  it("keeps short words whole in a flow row", async () => {
    const source = `<GraphFlow title="FLOW">

one vector → **× N layers** → window.history.pushState

</GraphFlow>`;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));
    expect(html).toMatch(/min-width:6ch[^>]*>× N layers/);
    expect(html).toMatch(/min-width:0ch[^>]*>window\.history\.pushState/);
  });

  it("keeps text and inline code together until the next flow arrow", async () => {
    const source = `<GraphFlow title="FLOW">

\`main.tsx\` imports \`routeTree\` → **call \`register()\`** → \`a => b\`

</GraphFlow>`;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));

    expect(html).toContain(">main.tsx imports routeTree</span>");
    expect(html).toMatch(/text-graph-accent"[^>]*>call register\(\)<\/span>/);
    expect(html).toContain(">a =&gt; b</span>");
    expect(html.match(/>▶<\/span>/g)).toHaveLength(2);
  });

  it("renders a timeline from markdown children", async () => {
    const source = `<GraphTimeline title="SHIPPED">

- **Mar 12: CLI copies the files**
- Mar 18: Docs, live previews

</GraphTimeline>`;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));
    expect(html).toContain("graph-frame");
    expect(html).toContain("SHIPPED");
    expect(html).toContain("CLI copies the files");
  });

  it("renders a table from gfm pipes", async () => {
    const source = `<GraphTable title="COST">

| Agent | Tokens |
| --- | ---: |
| Inks | 115,207 |

</GraphTable>`;
    const html = renderToStaticMarkup(await MdxRenderer({ source }));
    expect(html).toContain("COST");
    expect(html).toContain("Inks");
    expect(html).toContain("115,207");
  });

  it("renders every post that uses a graph figure", async () => {
    const posts = getAllPosts().map(({ slug }) => getPostBySlug(slug)).filter(
      ({ content }) => /^<Graph\w+\b/m.test(content),
    );
    expect(posts).not.toHaveLength(0);
    for (const post of posts) {
      const html = renderToStaticMarkup(await MdxRenderer({ source: post.content }));
      const figures = [...post.content.matchAll(/^<Graph\w+\b/gm)].length;
      expect(html.match(/<figure\b[^>]*\bdata-frame=/g), post.slug).toHaveLength(figures);
    }
  });

  const migratedPosts = getAllPosts().filter(({ publishedAt, slug }) => {
    const date = publishedAt.slice(0, 10);
    return slug === "rendering-strategies" || (date > "2026-06-10" && date <= "2026-12-02");
  });

  it.each(migratedPosts)("uses mdxcn for figures in $slug", ({ slug }) => {
    const { content } = getPostBySlug(slug);
    const outsideFigures = content.replace(/^<Graph\w+\b[\s\S]*?^<\/Graph\w+>/gm, "");

    expect(content).toMatch(/^<Graph\w+\b/m);
    expect(outsideFigures).not.toMatch(/^```ascii\b/m);
    expect(outsideFigures).not.toMatch(/^\|(?:[ \t]*:?-+:?[ \t]*\|)+[ \t]*\r?$/m);
  });
});
