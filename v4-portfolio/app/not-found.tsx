import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";
import { LostPath, LostScene } from "@/components/LostScene";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound(): ReactElement {
  return (
    <div className="lost">
      <LostScene />
      <div className="lost-body">
        <p className="text-comment text-sm tabular-nums">404 · page not found</p>
        <h1 className="mt-2 text-[1.8rem] font-semibold leading-tight text-fg">
          Wrong rooftop
        </h1>
        <p className="mt-3 text-muted">
          Nothing lives at <LostPath />. Spidey checked every rooftop and only
          found a broken link.
        </p>
        <nav aria-label="Find your way back" className="lost-links">
          <Link href="/" className="lost-home">
            back home
          </Link>
          <Link href="/projects" className="quiet-link hit">
            projects
          </Link>
          <Link href="/blogs" className="quiet-link hit">
            blogs
          </Link>
        </nav>
      </div>
    </div>
  );
}
