import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getAllPosts, getAllProjects } from "../lib/mdx";
import { puneTimeScript } from "../lib/utils";
import { About } from "./About";
import { Blogs } from "./Blogs";
import { LocalTime } from "./LocalTime";
import { Projects } from "./Projects";

interface LinkProps {
  href: string;
  prefetch?: boolean | null;
  onMouseEnter?: () => void;
  onTouchStart?: () => void;
  onFocus?: () => void;
}

const links = vi.hoisted(() => [] as LinkProps[]);

vi.mock("next/link", () => ({
  default: (props: LinkProps) => {
    links.push(props);
    return createElement("a", { href: props.href });
  },
}));

afterEach(() => {
  links.length = 0;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function rendered(element: ReactElement): LinkProps[] {
  links.length = 0;
  renderToStaticMarkup(element);
  return [...links];
}

describe("homepage links", () => {
  it("waits for intent before prefetching articles", () => {
    const all = [
      ...rendered(createElement(About)),
      ...rendered(createElement(Projects, { projects: getAllProjects() })),
      ...rendered(createElement(Blogs, { posts: getAllPosts().slice(0, 3) })),
    ];
    const articles = all.filter(({ href }) => /^\/(blogs|projects)\/./.test(href));
    expect(articles.length).toBeGreaterThan(3);
    for (const link of articles) {
      expect(link.prefetch, link.href).toBe(false);
      expect(link.onMouseEnter).toBeTypeOf("function");
      expect(link.onTouchStart).toBeTypeOf("function");
      expect(link.onFocus).toBeTypeOf("function");
    }
  });

  it("keeps default prefetching for the index pages", () => {
    const all = [
      ...rendered(createElement(About)),
      ...rendered(createElement(Blogs, { posts: [] })),
    ];
    const indexes = all.filter(({ href }) => href === "/blogs");
    expect(indexes).toHaveLength(2);
    for (const link of indexes) expect(link.prefetch).toBeUndefined();
  });
});

describe("clock", () => {
  it("fills in the Pune time before hydration", () => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00Z") });
    const clock = { textContent: "" };
    vi.stubGlobal("document", { currentScript: { previousElementSibling: clock } });
    new Function(puneTimeScript)();
    expect(clock.textContent).toBe("05:30 IST");
  });

  it("stays quiet when there is no clock to fill", () => {
    vi.stubGlobal("document", { currentScript: null });
    expect(() => new Function(puneTimeScript)()).not.toThrow();
  });

  it("renders the script right after the clock", () => {
    const html = renderToStaticMarkup(createElement(LocalTime));
    expect(html).toMatch(/<\/time><script type="text\/javascript">/);
  });
});
