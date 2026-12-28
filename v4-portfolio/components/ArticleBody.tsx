import type { ReactElement } from "react";
import { MdxRenderer } from "@/components/mdx/MdxRenderer";
import { ReadingGuide } from "@/components/ReadingGuide";
import type { TocItem } from "@/lib/utils";
import markdownStyles from "@/app/markdown-styles.module.css";

interface Props {
  source: string;
  headings: TocItem[];
  minutes: number;
  path: string;
}

export function ArticleBody({ source, headings, minutes, path }: Props): ReactElement {
  return (
    <div className="relative">
      <div data-article-body="" className={markdownStyles["markdown"]}>
        <MdxRenderer source={source} />
      </div>
      <ReadingGuide key={path} headings={headings} minutes={minutes} path={path} />
    </div>
  );
}
