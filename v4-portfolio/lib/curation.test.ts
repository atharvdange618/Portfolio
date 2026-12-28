import { describe, expect, it } from "vitest";
import {
  CURATED_POST_SLUGS,
  HOME_POST_SLUGS,
  LIVE_PROJECT_SLUGS,
  hostOf,
  pickBySlug,
  projectLinks,
  HOME_PROJECT_SLUGS,
  splitProjects,
  toPostRows,
  toProjectRows,
} from "./curation";
import { getAllPosts, getAllProjects } from "./mdx";
import type { BlogMeta, ProjectMeta } from "./types";

function post(slug: string, publishedAt: string, updatedAt?: string): BlogMeta {
  return { slug, title: slug, publishedAt, updatedAt, featured: false, description: "", readingTime: 1 };
}

function project(slug: string, live = `https://${slug}.example.com`): ProjectMeta {
  return {
    slug,
    title: slug,
    status: "active",
    kind: "product",
    featured: true,
    stack: [],
    startedAt: "2026-01-01",
    updatedAt: "2026-01-01",
    github: "",
    live,
    description: "",
    readingTime: 1,
  };
}

describe("curated content", () => {
  it("only names posts and projects that exist", () => {
    const posts = new Set(getAllPosts().map((p) => p.slug));
    const projects = new Set(getAllProjects().map((p) => p.slug));
    for (const slug of CURATED_POST_SLUGS) expect(posts.has(slug), slug).toBe(true);
    for (const slug of [...LIVE_PROJECT_SLUGS, ...HOME_PROJECT_SLUGS]) expect(projects.has(slug), slug).toBe(true);
  });

  it("features Shikai in the live section and Kleis in the grid", () => {
    const { live } = splitProjects(getAllProjects());
    expect(live.map((p) => p.slug)).toEqual(["kaesu", "shikai", "tabi"]);
    expect(HOME_PROJECT_SLUGS).toContain("kleis-oidc");
    expect(HOME_PROJECT_SLUGS).not.toContain("shikai");
  });

  it("has no duplicates and keeps the homepage list short", () => {
    expect(new Set(CURATED_POST_SLUGS).size).toBe(CURATED_POST_SLUGS.length);
    expect(HOME_POST_SLUGS.length).toBeLessThanOrEqual(10);
  });

  it("gives every project a one-line tagline", () => {
    for (const p of getAllProjects()) {
      expect(p.tagline, p.slug).toBeTruthy();
      expect(p.tagline?.length, p.slug).toBeLessThanOrEqual(50);
    }
  });
});

describe("pickBySlug", () => {
  it("keeps the source order and ignores unknown slugs", () => {
    const items = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];
    expect(pickBySlug(items, ["c", "a", "zzz"])).toEqual([{ slug: "a" }, { slug: "c" }]);
  });

  it("returns nothing for an empty list", () => {
    expect(pickBySlug([], HOME_POST_SLUGS)).toEqual([]);
  });
});

describe("splitProjects", () => {
  it("puts live projects in the chosen order and the rest after", () => {
    const { live, rest } = splitProjects([project("tabi"), project("other"), project("kaesu")]);
    expect(live.map((p) => p.slug)).toEqual(["kaesu", "tabi"]);
    expect(rest.map((p) => p.slug)).toEqual(["other"]);
  });

  it("moves a live pick without a URL into the rest", () => {
    const { live, rest } = splitProjects([project("kaesu", "")]);
    expect(live).toEqual([]);
    expect(rest.map((p) => p.slug)).toEqual(["kaesu"]);
  });
});

describe("toPostRows", () => {
  it("shows the year once per run of posts", () => {
    const rows = toPostRows([
      post("a", "2026-05-01"),
      post("b", "2026-02-01"),
      post("c", "2025-12-30"),
    ]);
    expect(rows.map((r) => [r.year, r.month, r.showYear])).toEqual([
      ["2026", "may", true],
      ["2026", "feb", false],
      ["2025", "dec", true],
    ]);
  });

  it("dates a row by its update when there is one", () => {
    const [row] = toPostRows([post("a", "2025-12-30", "2026-02-21T23:07:49.701Z")]);
    expect(row.year).toBe("2026");
    expect(row.month).toBe("feb");
  });

  it("returns no rows for no posts", () => {
    expect(toPostRows([])).toEqual([]);
  });
});

describe("toProjectRows", () => {
  it("lists the newest start date first and shows each year once", () => {
    const rows = toProjectRows([
      { ...project("old"), startedAt: "2025-03-01" },
      { ...project("new"), startedAt: "2026-06-09" },
      { ...project("mid"), startedAt: "2026-04-06" },
    ]);
    expect(rows.map((r) => [r.project.slug, r.year, r.month, r.showYear])).toEqual([
      ["new", "2026", "jun", true],
      ["mid", "2026", "apr", false],
      ["old", "2025", "mar", true],
    ]);
    expect(rows[0].fullDate).toBe("jun 9, 2026");
  });

  it("returns no rows for no projects", () => {
    expect(toProjectRows([])).toEqual([]);
  });
});

describe("projectLinks", () => {
  it("lists the main site first, then the extra links", () => {
    const docs = { label: "docs", href: "https://docs.example.com" };
    expect(projectLinks({ live: "https://www.example.com", links: [docs] })).toEqual([
      { label: "example.com", href: "https://www.example.com" },
      docs,
    ]);
  });

  it("names npm and Play Store links", () => {
    expect(projectLinks({ live: "https://www.npmjs.com/package/example" })[0].label).toBe("npm");
    expect(projectLinks({ live: "https://play.google.com/store/apps/details?id=x" })[0].label).toBe("play store");
  });

  it("handles a project without a live site", () => {
    expect(projectLinks({ live: "" })).toEqual([]);
  });

  it("gives Shikai its website and its Play Store listing", () => {
    const shikai = getAllProjects().find((p) => p.slug === "shikai");
    expect(shikai && projectLinks(shikai).map((link) => link.label)).toEqual([
      "shikaihq.atharvdange.com",
      "play store",
    ]);
  });
});

describe("hostOf", () => {
  it("drops www and the path", () => {
    expect(hostOf("https://www.npmjs.com/package/example")).toBe("npmjs.com");
  });
});
