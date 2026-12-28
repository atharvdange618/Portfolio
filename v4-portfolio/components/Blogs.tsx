import Link from "next/link";
import { toPostRows } from "@/lib/curation";
import type { BlogMeta } from "@/lib/types";
import { IntentLink } from "./IntentLink";
import { PostDate } from "./PostDate";

export function Blogs({ posts }: { posts: BlogMeta[] }) {
  return (
    <section id="blogs" className="home-section">
      <div>
        <h2 className="section-title">
          blogs <small>things I rebuilt to understand</small>
        </h2>
        {posts.length === 0 ? (
          <p className="text-comment text-sm">No posts yet.</p>
        ) : (
          <ul className="rows">
            {toPostRows(posts).map((row) => (
              <li key={row.post.slug} className="has-preview">
                <PostDate row={row} />
                <IntentLink href={`/blogs/${row.post.slug}`} className="row-link">
                  {row.post.title}
                </IntentLink>
                <div className="preview-card" aria-hidden="true">
                  <p className="mb-1 text-comment tabular-nums">
                    {row.post.readingTime} min read
                  </p>
                  <p className="line-clamp-6">{row.post.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link href="/blogs" className="quiet-link hit mt-6 inline-block py-2 text-[0.9rem]">
          more blogs →
        </Link>
      </div>
    </section>
  );
}
