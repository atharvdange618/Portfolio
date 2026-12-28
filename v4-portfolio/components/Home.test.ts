import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { prerender } from "react-dom/static";
import Home from "../app/page";
import NotFound from "../app/not-found";
import BlogPage from "../app/blogs/page";
import ProjectsPage from "../app/projects/page";
import ProjectPage from "../app/projects/[slug]/page";
import PostPage from "../app/blogs/[slug]/page";
import { Blogs } from "./Blogs";
import { BlogList } from "./BlogList";
import { Projects } from "./Projects";
import { ProjectsList } from "./ProjectsList";
import { CURATED_POST_SLUGS, HOME_POST_SLUGS, HOME_PROJECT_SLUGS, LIVE_PROJECT_SLUGS, projectLinks } from "../lib/curation";
import { getAllProjects } from "../lib/mdx";

function postLinks(html: string): string[] {
  return [...html.matchAll(/href="\/blogs\/([^"]+)"/g)].map((match) => match[1]);
}

describe("homepage", () => {
  const html = renderToStaticMarkup(Home());

  it("renders every section the nav points to", () => {
    for (const id of ["intro", "experience", "live", "projects", "blogs"]) {
      expect(html).toContain(`id="${id}"`);
      expect(html).toContain(`href="#${id}"`);
    }
  });

  it("snaps each section into place and keeps the footer reachable", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(css).toMatch(/html:has\(\.home\)\s*\{[^}]*scroll-snap-type: y mandatory/);
    expect(css).toMatch(/body:has\(\.home\) > footer\s*\{[^}]*scroll-snap-align: end/);
  });

  it("sets a larger base font size for the whole site", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    expect(css).toMatch(/html\s*\{[^}]*font-size: clamp\(17px, [^;]+, 19px\)/);
  });

  it("links MentorAID Connect and says what it does", () => {
    expect(html).toMatch(
      /href="https:\/\/www\.mentoraidconnect\.com"[^>]*>MentorAID Connect<\/a>, where students book one-on-one calls with mentors or get their answer sheets checked/,
    );
  });

  it("introduces the range of work beyond auth", () => {
    const about = html.match(/<div id="about"[^>]*>(.*?)<\/div>/)?.[1] ?? "";
    expect(about).toContain("team lead");
    expect(about).toContain("play.google.com/store/apps/details?id=com.atharvdange618.Shikai");
    expect(about).toContain("usetelemetry.vercel.app");
    expect(about).toContain("npmjs.com/package/@atharvdange/toolchain");
    expect(about).toContain("github.com/atharvdange618/Mekiki");
    expect(about).not.toContain("auth protocols");
  });

  it("highlights React Native work and life outside code", () => {
    const about = html.match(/<div id="about"[^>]*>(.*?)<\/div>/)?.[1] ?? "";
    expect(about).toContain("React Native developer");
    expect(about).toContain("kaesu.atharvdange.com");
    for (const slug of postLinks(about)) expect(HOME_POST_SLUGS).toContain(slug);
    expect(postLinks(about)).toHaveLength(1);
    for (const interest of ["cinephile", "anime", "Marvel", "music", "literature"]) {
      expect(about).toContain(interest);
    }
  });

  it("closes About with the Van Gogh quote after the literature line", () => {
    const about = html.match(/<div id="about"[^>]*>(.*?)<\/div>/)?.[1] ?? "";
    const text = about.replace(/\s+/g, " ");
    expect(text).toContain("classical works and literature");
    expect(text).toContain(
      "If I am worth anything later, I am worth something now. For wheat is wheat, even if people think it is a grass in the beginning.",
    );
    expect(text).toContain("Vincent van Gogh");
    expect(text.indexOf("literature")).toBeLessThan(text.indexOf("If I am worth anything later"));
    expect(about).toMatch(/<blockquote class="about-quote">/);
  });

  it("lists the contact links in one line", () => {
    const nav = html.match(/<nav aria-label="Contact"[^>]*>(.*?)<\/nav>/)?.[1] ?? "";
    const links = [...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(links).toEqual([
      "https://x.com/atharvdangedev",
      "mailto:atharvdange618@gmail.com",
      "https://linkedin.com/in/atharvdange",
      "https://github.com/atharvdange618",
      "/Atharv-Dange.pdf",
    ]);
    expect(nav.replace(/<[^>]+>/g, "")).toBe("reach out on twitter, email or linkedin · github · resume");
  });

  it("lists each role as a collapsed row with its details", () => {
    const roles = [...html.matchAll(/<details class="role"([^>]*)>/g)];
    expect(roles).toHaveLength(2);
    for (const role of roles) expect(role[1]).not.toContain("open");
    expect(html).toContain("Mar 2024 – Mar 2026");
    expect(html).toContain("Razorpay");
  });

  it("shows the tools list without a toggle", () => {
    expect(html).toMatch(/<div id="stack"[^>]*><h3[^>]*>tools I use<\/h3><dl/);
    expect(html).toMatch(/>Mobile<\/dt><dd[^>]*>React Native · Expo/);
  });

  it("lists only the homepage posts", () => {
    const section = html.slice(html.indexOf('id="blogs"'));
    expect(postLinks(section).sort()).toEqual([...HOME_POST_SLUGS].sort());
  });

  it("links the chosen projects and the resume", () => {
    const links = [...html.matchAll(/href="\/projects\/([^"]+)"/g)].map((match) => match[1]);
    expect(links).toEqual([...LIVE_PROJECT_SLUGS, ...HOME_PROJECT_SLUGS]);
    expect(html).toContain('href="/Atharv-Dange.pdf"');
  });

  it("uses Shikai's own social preview image as its cover", () => {
    const cover = getAllProjects().find((project) => project.slug === "shikai")?.cover ?? "";
    const png = readFileSync(new URL(`../public${cover}`, import.meta.url));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1912, 962]);
  });

  it("shows every live link for the projects on the homepage and index", () => {
    const index = renderToStaticMarkup(ProjectsPage());
    const shown = new Set([...LIVE_PROJECT_SLUGS, ...HOME_PROJECT_SLUGS]);
    for (const project of getAllProjects()) {
      for (const { href } of projectLinks(project)) {
        expect(index, project.slug).toContain(`href="${href}"`);
        if (shown.has(project.slug)) expect(html, project.slug).toContain(`href="${href}"`);
      }
    }
  });
});

describe("spidey theme", () => {
  it("makes the skyline hero clickable", () => {
    expect(renderToStaticMarkup(Home())).toContain('aria-label="Say hi to Spidey"');
  });

  it("shows the profile picture beside the name", () => {
    const head = renderToStaticMarkup(Home()).match(/<header class="intro-head">(.*?)<\/header>/)?.[1] ?? "";
    expect(head).toMatch(/<img[^>]*class="intro-avatar"[^>]*avatar\.jpg/);
    expect(head).toContain("Atharv Dange");
    expect(readFileSync(new URL("../public/avatar.jpg", import.meta.url)).byteLength).toBeGreaterThan(0);
  });

  it("shows an illustration on both index pages", () => {
    for (const page of [BlogPage(), ProjectsPage()]) {
      expect(renderToStaticMarkup(page)).toContain("day-art");
    }
  });

  it("shows a rooftop scene and ways back on the 404 page", () => {
    const html = renderToStaticMarkup(NotFound());
    expect(html).toContain('class="lost-scene"');
    expect(html).toContain('aria-label="Ask Spidey for directions"');
    expect(html).toContain("Wrong rooftop");
    for (const href of ["/", "/projects", "/blogs"]) expect(html).toContain(`href="${href}"`);
  });
});

describe("blogs index", () => {
  it("lists only the curated posts", () => {
    expect(postLinks(renderToStaticMarkup(BlogPage())).sort()).toEqual([...CURATED_POST_SLUGS].sort());
  });
});

describe("empty states", () => {
  it("says when there are no posts", () => {
    expect(renderToStaticMarkup(Blogs({ posts: [] }))).toContain("No posts yet.");
    expect(renderToStaticMarkup(BlogList({ posts: [] }))).toContain("No posts yet.");
  });

  it("says when there are no projects", () => {
    const html = renderToStaticMarkup(Projects({ projects: [] }));
    expect(html).toContain("Nothing live yet.");
    expect(html).toContain("No projects yet.");
    expect(renderToStaticMarkup(createElement(ProjectsList, { projects: [] }))).toContain("No projects in this category.");
  });
});

describe("project index", () => {
  it("hides filters that match no project", () => {
    const projects = getAllProjects().filter((project) => project.kind !== "learning");
    const html = renderToStaticMarkup(createElement(ProjectsList, { projects }));
    expect(html).toContain(">products<");
    expect(html).not.toContain(">learning<");
  });

  it("gives every project a dated row and a preview card", () => {
    const html = renderToStaticMarkup(ProjectsPage());
    const projects = getAllProjects();
    const links = [...html.matchAll(/href="\/projects\/([^"]+)"/g)].map((match) => match[1]);
    expect(links).toEqual(projects.map((project) => project.slug));
    expect(html.match(/class="preview-card project-card"/g)).toHaveLength(projects.length);
    expect(html).toContain("Started dec 14, 2026");
    expect(html).toContain("project-card-cover");
  });

  it("falls back to artwork when a project has no cover image", () => {
    const project = getAllProjects().find((p) => p.slug === "shikai");
    if (!project) throw new Error("shikai is missing");
    const html = renderToStaticMarkup(
      createElement(ProjectsList, {
        projects: [{ ...project, cover: undefined }],
        artwork: { shikai: createElement("svg", { className: "project-art" }) },
      }),
    );
    expect(html).toContain('project-card-art"><svg class="project-art"');
  });

  it("shows the 404 page for a removed project or post", async () => {
    const params = Promise.resolve({ slug: "reiatsu" });
    await expect(ProjectPage({ params })).rejects.toThrow(/404/);
    await expect(PostPage({ params })).rejects.toThrow(/404/);
  });

  it("lists every live link on a project's own page", async () => {
    const { prelude } = await prerender(await ProjectPage({ params: Promise.resolve({ slug: "shikai" }) }));
    const html = await new Response(prelude).text();
    expect(html).toContain('href="https://shikaihq.atharvdange.com"');
    expect(html).toContain('href="https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai"');
  });

  it("links Kaesu to its closed test on the Play Store", async () => {
    const { prelude } = await prerender(await ProjectPage({ params: Promise.resolve({ slug: "kaesu" }) }));
    const html = await new Response(prelude).text();
    expect(html).toContain('href="https://play.google.com/store/apps/details?id=com.atharvdange618.kaesu"');
    expect(html).toContain("play store (closed testing)");
    expect(html).not.toContain("release is planned");
  });

  it("leaves out the cover when a project has no image or artwork", () => {
    const [first] = getAllProjects();
    const project = { ...first, cover: undefined, tagline: undefined, description: "Plain words" };
    const html = renderToStaticMarkup(createElement(ProjectsList, { projects: [project] }));
    expect(html).not.toContain("project-card-cover");
    expect(html).toContain("Plain words");
  });
});
