import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Footer } from "./Footer";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));

function renderAt(path: string): string {
  route.path = path;
  return renderToStaticMarkup(createElement(Footer));
}

describe("footer", () => {
  it("fills the screen on the homepage and links back to the intro", () => {
    const html = renderAt("/");
    expect(html).toContain('class="site-footer is-home"');
    expect(html).toContain('href="#intro"');
  });

  it("links home from other pages", () => {
    const html = renderAt("/blogs");
    expect(html).toContain('class="site-footer"');
    expect(html).toContain("back home");
    expect(html).not.toContain('href="#intro"');
  });

  it("keeps every contact and page link", () => {
    const html = renderAt("/");
    for (const href of [
      "https://x.com/atharvdangedev",
      "https://github.com/atharvdange618",
      "https://linkedin.com/in/atharvdange",
      "mailto:atharvdange618@gmail.com",
      "/projects",
      "/blogs",
      "/Atharv-Dange.pdf",
      "/feed.xml",
    ]) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  it("draws the dawn scene with a clickable Spidey", () => {
    const html = renderAt("/");
    expect(html).toContain('class="dawn-art"');
    expect(html).toContain('aria-label="Wave goodbye to Spidey"');
  });
});
