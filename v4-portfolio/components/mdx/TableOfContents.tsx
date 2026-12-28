"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { groupHeadings, groupOf } from "@/lib/reading";
import type { TocItem } from "@/lib/utils";

interface TableOfContentsProps {
  items: TocItem[];
  activeId: string;
  timeLeft?: string;
}

export function TableOfContents({ items, activeId, timeLeft }: TableOfContentsProps): ReactElement | null {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLAnchorElement>(
      `a[href="#${CSS.escape(activeId)}"]`,
    );
    if (!nav || !link) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    nav.scrollTo({
      top: link.offsetTop - nav.clientHeight / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [activeId]);

  if (items.length === 0) return null;

  const groups = groupHeadings(items);
  const open = groupOf(groups, activeId);

  const link = (item: TocItem, nested: boolean): ReactElement => (
    <a
      href={`#${item.id}`}
      aria-current={activeId === item.id ? "location" : undefined}
      className={`
        block leading-snug py-0.5 border-l -ml-px transition-colors duration-200
        ${nested ? "pl-6 text-xs" : "pl-3 text-[0.8rem]"}
        ${
          activeId === item.id
            ? "border-fg text-fg"
            : open?.item.id === item.id
              ? "border-transparent text-fg"
              : "border-transparent text-comment hover:text-fg"
        }
      `}
    >
      {item.text}
    </a>
  );

  return (
    <nav
      ref={navRef}
      aria-label="Table of contents"
      className="sticky top-24 max-h-[calc(100vh-14rem)] overflow-y-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
    >
      <p className="mb-3 flex justify-between gap-2 text-xs text-comment">
        <span>on this page</span>
        {timeLeft && <span className="tabular-nums">{timeLeft}</span>}
      </p>
      <ul className="flex flex-col gap-1 border-l border-border">
        {groups.map((group) => (
          <li key={group.item.id}>
            {link(group.item, false)}
            {group === open && group.children.length > 0 && (
              <ul className="mt-1 flex flex-col gap-1">
                {group.children.map((child) => (
                  <li key={child.id}>{link(child, true)}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
