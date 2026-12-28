import Link from "next/link";
import { toPostRows } from "@/lib/curation";
import type { BlogMeta } from "@/lib/types";
import { PostDate } from "./PostDate";

export function BlogList({ posts }: { posts: BlogMeta[] }) {
  if (posts.length === 0) {
    return <p className="text-comment text-sm">No posts yet.</p>;
  }

  return (
    <ul className="rows">
      {toPostRows(posts).map((row) => (
        <li key={row.post.slug} className="py-3!">
          <PostDate row={row} />
          <div>
            <Link href={`/blogs/${row.post.slug}`} className="row-link font-medium">
              {row.post.title}
            </Link>
            <p className="mt-1 line-clamp-2 text-[0.92rem]">{row.post.description}</p>
            <p className="mt-1 text-[0.8rem] text-comment tabular-nums">
              {row.post.readingTime} min read
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
