import { getAllPosts } from "@/lib/mdx";
import { pageMetadata } from "@/lib/seo";
import { CURATED_POST_SLUGS, pickBySlug } from "@/lib/curation";
import { BlogList } from "@/components/BlogList";
import { BackLink } from "@/components/BackLink";
import { DayArt } from "@/components/WebArt";

export const metadata = pageMetadata({
  title: "Blogs",
  path: "/blogs",
  description:
    "Writing on JavaScript & Web fundamentals, frameworks, tools and software engineering",
});

export default function BlogPage() {
  const posts = pickBySlug(getAllPosts(), CURATED_POST_SLUGS);

  return (
    <div className="flex flex-col gap-8">
      <BackLink href="/#blogs">home</BackLink>
      <header className="index-head">
        <div>
          <h1 className="text-[1.6rem] font-semibold leading-tight">Blogs</h1>
          <p className="mt-2 text-muted">
            What I learned rebuilding tools from scratch and digging into how
            they work.
          </p>
        </div>
        <DayArt id="sunrise" />
      </header>
      <BlogList posts={posts} />
    </div>
  );
}
