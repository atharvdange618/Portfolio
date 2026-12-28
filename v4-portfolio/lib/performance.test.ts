import { createElement, type ReactElement } from "react";
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "../next.config";

interface FontCall {
  src: string;
  style?: string;
  preload?: boolean;
  variable?: string;
  declarations?: { prop: string; value: string }[];
}

const fonts = vi.hoisted(() => [] as FontCall[]);

vi.mock("next/font/local", () => ({
  default: (options: FontCall) => {
    fonts.push(options);
    return { variable: options.variable ?? "font" };
  },
}));

vi.mock("next/script", () => ({
  default: ({ src, strategy }: { src: string; strategy?: string }) =>
    createElement("script", { src, "data-strategy": strategy }),
}));

async function html(element: ReactElement): Promise<string> {
  const { prelude } = await prerender(element);
  return new Response(prelude).text();
}

async function layout(): Promise<string> {
  const { default: RootLayout } = await import("../app/layout");
  return html(RootLayout({ children: null }));
}

const font = (file: string): FontCall | undefined => fonts.find((call) => call.src.endsWith(file));

describe("font loading", () => {
  it("preloads only the main body font", async () => {
    await layout();
    const preloaded = fonts.filter((call) => call.preload !== false).map((call) => call.src);
    expect(preloaded).toEqual(["./fonts/Literata.woff2"]);
    expect(font("FiraCode.woff2")?.preload).toBe(false);
  });

  it("keeps italics in the same family as the body font", async () => {
    const page = await layout();
    const family = (call: FontCall | undefined): string | undefined =>
      call?.declarations?.find(({ prop }) => prop === "font-family")?.value;
    const italic = font("Literata-Italic.woff2");
    expect(italic?.style).toBe("italic");
    expect(family(italic)).toBeDefined();
    expect(family(italic)).toBe(family(font("/Literata.woff2")));
    expect(page).toContain(italic?.variable);
  });
});

describe("analytics", () => {
  it("loads telemetry after the page and drops Umami", async () => {
    const page = await layout();
    expect(page).not.toContain("umami");
    expect(page).toMatch(/usetelemetry\.hogyoku\.cloud\/analytics\.js" data-strategy="lazyOnload"/);
  });
});

describe("chrome toggles", () => {
  it("puts a muted sound button beside the theme toggle", async () => {
    const page = await layout();
    expect(page).toContain('class="chrome-toggles"');
    expect(page).toContain('aria-label="Turn sound on"');
    expect(page).toContain('class="theme-toggle"');
  });
});

describe("avatar", () => {
  it("preloads the avatar with high priority", async () => {
    const { Hero } = await import("../components/Hero");
    const page = await html(createElement(Hero));
    expect(page).toMatch(/<link rel="preload" as="image"[^>]*fetchPriority="high"/);
    expect(page).toMatch(/<img[^>]*fetchPriority="high"/);
  });
});

describe("security headers", () => {
  it("blocks framing and isolates the window on every path", async () => {
    const rules = await nextConfig.headers?.();
    const rule = rules?.find(({ source }) => source === "/:path*");
    expect(rule?.headers).toEqual(
      expect.arrayContaining([
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ]),
    );
  });
});
