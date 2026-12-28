import { MdxRenderer } from "@/components/mdx/MdxRenderer";
import { TableOfContents } from "@/components/mdx/TableOfContents";
import type { TocItem } from "@/lib/utils";
import markdownStyles from "@/app/markdown-styles.module.css";

interface Props {
  source: string;
  headings: TocItem[];
}

export function ArticleBody({ source, headings }: Props) {
  return (
    <div className="relative">
      {headings.length > 1 && (
        <details className="mb-8 rounded-[4px] border border-border bg-surface xl:hidden">
          <summary className="cursor-pointer px-4 py-3 text-[0.9rem] font-medium text-fg">
            On this page
          </summary>
          <nav aria-label="Jump to section" className="max-h-[60svh] overflow-y-auto px-4 pb-3">
            <ul className="flex flex-col">
              {headings.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`quiet-link block py-2 leading-snug ${
                      item.level === 3 ? "pl-4 text-[0.85rem]" : "text-[0.9rem]"
                    }`}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      )}
      <div className={markdownStyles["markdown"]}>
        <MdxRenderer source={source} />
      </div>
      {headings.length > 0 && (
        <aside className="absolute inset-y-0 left-[calc(100%+2rem)] hidden w-[min(14rem,calc((100vw-760px)/2-2rem))] xl:block">
          <TableOfContents items={headings} />
        </aside>
      )}
    </div>
  );
}
