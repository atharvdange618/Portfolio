import { getAllPosts, getPostBySlug, hasPost } from "@/lib/mdx";
import { BlogFrontmatter } from "@/lib/types";
import { formatDate, extractHeadings } from "@/lib/utils";
import { CURATED_POST_SLUGS, isCuratedPost, pickBySlug } from "@/lib/curation";
import { SITE_NAME, shareImage } from "@/lib/seo";
import { ArticleBody } from "@/components/ArticleBody";
import { Takeaways } from "@/components/Takeaways";
import { InlineMarkdown } from "@/components/mdx/MdxRenderer";
import { BackLink } from "@/components/BackLink";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/ShareButtons";
import { ScrollToTop } from "@/components/ScrollToTop";
import { safeJsonLd } from "@/lib/json-ld";
import Link from "next/link";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = hasPost(slug) ? getPostBySlug(slug) : null;
  if (!post) return {};
  const fm = post.data as BlogFrontmatter;
  const image = shareImage(fm.cover, fm.title);
  return {
    title: fm.seoTitle ?? fm.title,
    description: fm.description,
    keywords: fm.seoKeywords ?? fm.tags,
    alternates: {
      canonical: `/blogs/${slug}`,
    },
    ...(!isCuratedPost(slug) && {
      robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
    }),
    openGraph: {
      type: "article",
      locale: "en_US",
      siteName: SITE_NAME,
      url: `https://www.atharvdange.com/blogs/${slug}`,
      title: fm.seoTitle ?? fm.title,
      description: fm.description,
      publishedTime: fm.publishedAt,
      modifiedTime: fm.updatedAt,
      authors: ["Atharv Dange"],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fm.seoTitle ?? fm.title,
      description: fm.description,
      images: [image],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = hasPost(slug) ? getPostBySlug(slug) : null;
  if (!post) notFound();

  const fm = post.data as BlogFrontmatter;
  const wordCount = post.content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 250);
  const headings = extractHeadings(post.content || "");

  // getAllPosts is sorted newest first
  const allPosts = pickBySlug(getAllPosts(), CURATED_POST_SLUGS);
  const index = allPosts.findIndex((p) => p.slug === slug);
  const newer = index > 0 ? allPosts[index - 1] : undefined;
  const older = index >= 0 ? allPosts[index + 1] : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: fm.title,
    description: fm.description,
    datePublished: fm.publishedAt,
    dateModified: fm.updatedAt ?? fm.publishedAt,
    wordCount,
    timeRequired: `PT${readingTime}M`,
    url: `https://www.atharvdange.com/blogs/${slug}`,
    author: {
      "@type": "Person",
      name: "Atharv Dange",
      url: "https://www.atharvdange.com",
    },
    publisher: {
      "@type": "Person",
      name: "Atharv Dange",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.atharvdange.com/blogs/${slug}`,
    },
  };

  return (
    <article className="flex flex-col gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <BackLink href="/blogs">blogs</BackLink>

      <header className="flex flex-col gap-3">
        <p className="flex flex-wrap gap-x-2 text-[0.85rem] text-comment tabular-nums">
          <span>{formatDate(fm.publishedAt)}</span>
          {fm.updatedAt && (
            <>
              <span aria-hidden="true">·</span>
              <span>Updated {formatDate(fm.updatedAt)}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{readingTime} min read</span>
        </p>

        <h1 className="text-[1.75rem] font-semibold leading-tight text-fg sm:text-[2rem]">
          {fm.title}
        </h1>

        <p className="text-muted leading-relaxed">{fm.description}</p>

        <div className="mt-1">
          <ShareButtons
            title={fm.title}
            description={fm.description}
            slug={slug}
          />
        </div>
      </header>

      {fm.takeaways?.length ? (
        <Takeaways items={fm.takeaways} />
      ) : (
        fm.summary && (
          <details className="rounded-[4px] border border-border bg-surface px-4 py-3">
            <summary className="cursor-pointer text-[0.9rem] font-medium text-fg">
              Summary
            </summary>
            <div className="post-summary mt-2 flex flex-col gap-2 text-[0.95rem] leading-relaxed text-muted">
              <InlineMarkdown source={fm.summary} />
            </div>
          </details>
        )
      )}

      <ArticleBody
        source={post.content || ""}
        headings={headings}
        minutes={readingTime}
        path={`/blogs/${slug}`}
      />

      <footer className="flex flex-col gap-6 pt-8 border-t border-border">
        <div className="flex items-center justify-between gap-4">
          <span className="text-comment text-sm">Share this post</span>
          <ShareButtons
            title={fm.title}
            description={fm.description}
            slug={slug}
          />
        </div>

        {(newer || older) && (
          <nav
            aria-label="More posts"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {older && (
              <Link
                href={`/blogs/${older.slug}`}
                className="flex flex-col gap-1 rounded-[4px] border border-border p-4 hover:bg-surface transition-colors duration-150"
              >
                <span className="text-comment text-sm">Previous post</span>
                <span className="text-fg">{older.title}</span>
              </Link>
            )}
            {newer && (
              <Link
                href={`/blogs/${newer.slug}`}
                className="flex flex-col gap-1 rounded-[4px] border border-border p-4 hover:bg-surface transition-colors duration-150 sm:col-start-2 sm:text-right"
              >
                <span className="text-comment text-sm">Next post</span>
                <span className="text-fg">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}

        <BackLink href="/blogs">all blogs</BackLink>
      </footer>

      <ScrollToTop />
    </article>
  );
}
