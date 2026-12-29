import { readFileSync } from "node:fs";
import { createElement } from "react";
import { prerender } from "react-dom/static";
import { describe, expect, it } from "vitest";
import { FLOW_QUERY } from "../lib/scene-flow";
import type { TocItem } from "../lib/utils";
import { ArticleBody } from "./ArticleBody";

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), "utf8");

async function article(headings: TocItem[]): Promise<string> {
  const { prelude } = await prerender(
    createElement(ArticleBody, { source: "Hello", headings, minutes: 10, path: "/blogs/hello" }),
  );
  return new Response(prelude).text();
}

describe("mobile layout", () => {
  it("scrolls the homepage freely on narrow and short screens", () => {
    const css = read("../app/globals.css");
    const start = css.indexOf(`@media ${FLOW_QUERY} {`);
    expect(start).toBeGreaterThan(-1);
    const flow = css.slice(start, css.indexOf("\n}", start));
    expect(flow).toMatch(/scroll-snap-type: none/);
    expect(flow).toMatch(/\.home-art\.is-inline\s*\{[^}]*position: absolute/);
    expect(flow).toContain("padding: calc(var(--inline-art-h) + 1.25rem) 0 3rem");
  });

  it("offers a reading bar with the sections on smaller screens", async () => {
    const html = await article([
      { id: "one", text: "One", level: 2 },
      { id: "two", text: "Two", level: 2 },
    ]);
    const bar = html.match(/<div data-reading-bar=""[^>]*xl:hidden[^>]*>(.*?)<\/nav>/)?.[1] ?? "";
    expect(bar).toContain("On this page");
    expect(bar).toContain("10 min left");
    expect(bar).toContain('href="#one"');
    expect(bar).toContain('href="#two"');
  });

  it("skips the collapsible table of contents for a single heading", async () => {
    expect(await article([{ id: "one", text: "One", level: 2 }])).not.toContain("Jump to section");
    expect(await article([])).not.toContain("Jump to section");
  });

  it("clips sideways overflow from full-bleed art", () => {
    const css = read("../app/globals.css");
    expect(css).toMatch(/html\s*\{[^}]*overflow-x: clip/);
  });

  it("gives section nav and footer links a 44px tap target", () => {
    const css = read("../app/globals.css");
    expect(css).toMatch(/\.section-nav a\s*\{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.section-nav a\s*\{[^}]*min-width: 44px/);
    expect(css).toMatch(/\.footer-links a\s*\{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.sound-toggle\s*\{[^}]*height: 44px/);
    expect(css).toMatch(/\.sound-toggle\s*\{[^}]*width: 44px/);
  });

  it("keeps the last homepage section link clear of the sound and theme toggles", () => {
    const css = read("../app/globals.css");
    expect(css).toMatch(/@media \(max-width: 27rem\) \{\s*\.section-nav ul\s*\{[^}]*gap:\s*0\.4rem/);
    expect(css).toMatch(/gap:\s*0\.2rem/);
    expect(css).toMatch(/body:has\(\.home\) \.chrome-toggles\s*\{[^}]*right:\s*0\.35rem/);
    expect(css).toMatch(
      /body:has\(\.home\) \.chrome-toggles\s*\{[^}]*bottom:\s*calc\(3\.5rem \+ env\(safe-area-inset-bottom\)\)/,
    );
  });

  it("keeps long links and plain code blocks inside the column", () => {
    const css = read("../app/markdown-styles.module.css");
    expect(css).toMatch(/\.markdown a,[^{]*\{[^}]*overflow-wrap: anywhere/);
    expect(css).toMatch(/\.markdown pre:not\([^{]*\{[^}]*overflow-x-auto/);
  });

  it("keeps diagrams readable and scrolls them sideways on phones", () => {
    const css = read("../app/globals.css");
    expect(css).toMatch(/\.mermaid\s*\{[^}]*overflow-x: auto/);
    expect(css).toMatch(/\.mermaid svg\s*\{[^}]*min-width: calc\(var\(--diagram-width/);
    expect(read("./mdx/MermaidInitializer.tsx")).toContain('setProperty("--diagram-width"');
  });
});
