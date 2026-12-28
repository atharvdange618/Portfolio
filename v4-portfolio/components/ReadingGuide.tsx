"use client";

import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { FaChevronDown, FaXmark } from "react-icons/fa6";
import { TableOfContents } from "@/components/mdx/TableOfContents";
import { WebShot } from "@/components/WebShot";
import { webShotOffsets } from "@/lib/web-shot";
import {
  RESUME_MIN_MINUTES,
  activeHeading,
  clearPosition,
  groupHeadings,
  groupOf,
  loadPosition,
  readingProgress,
  savePosition,
  timeLeftLabel,
  worthResuming,
} from "@/lib/reading";
import type { TocItem } from "@/lib/utils";

interface ReadingGuideProps {
  headings: TocItem[];
  minutes: number;
  path: string;
}

export function ReadingGuide({ headings, minutes, path }: ReadingGuideProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const pendingRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [inBody, setInBody] = useState(false);
  const [open, setOpen] = useState(false);
  const [resume, setResume] = useState<number | null>(null);
  const groups = useMemo(() => groupHeadings(headings), [headings]);
  const canResume = minutes >= RESUME_MIN_MINUTES;

  const body = (): HTMLElement | null =>
    rootRef.current?.parentElement?.querySelector<HTMLElement>("[data-article-body]") ?? null;

  useEffect(() => {
    const article = body();
    if (!article) return;
    const targets = headings.flatMap(({ id }) => {
      const el = document.getElementById(id);
      return el ? [{ id, el }] : [];
    });
    const saved = canResume && !window.location.hash ? loadPosition(path) : null;
    pendingRef.current = saved?.progress ?? null;
    let frame = 0;
    let lastSaved = 0;

    const measure = (): void => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      // Next.js hides the old page during navigation, which would read as finished.
      if (rect.height === 0) return;
      const next = readingProgress(rect.top, rect.height, window.innerHeight);
      const shot = lineRef.current;
      if (shot) {
        const offsets = webShotOffsets(next);
        shot.toggleAttribute("data-shown", next > 0);
        shot.querySelector<HTMLElement>(".web-shot-track")!.style.transform = offsets.track;
        shot.querySelector<HTMLElement>(".web-shot-strand")!.style.transform = offsets.strand;
      }
      // Round so React only re-renders when the visible state changes.
      setProgress(Math.round(next * 100) / 100);
      setInBody(rect.top < 0 && rect.bottom > 120);
      setActiveId(
        activeHeading(
          targets.map(({ id, el }) => ({ id, top: el.getBoundingClientRect().top })),
          140,
        ),
      );
      // Once the reader starts scrolling on their own, the old spot is dropped.
      if (pendingRef.current !== null && worthResuming(next)) pendingRef.current = null;
      setResume(pendingRef.current);
      if (canResume && pendingRef.current === null && Date.now() - lastSaved > 1000) {
        lastSaved = Date.now();
        savePosition(path, next);
      }
    };
    const schedule = (): void => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const flush = (): void => {
      if (!canResume || pendingRef.current !== null) return;
      const rect = article.getBoundingClientRect();
      if (rect.height === 0) return;
      savePosition(path, readingProgress(rect.top, rect.height, window.innerHeight));
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pagehide", flush);
      // Client navigation unmounts this while the article is still laid out.
      if (article.isConnected) flush();
    };
  }, [headings, path, canResume]);

  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && current) list.scrollTop = current.offsetTop - list.clientHeight / 2;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    const onDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && !barRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const timeLeft = minutes > 0 ? timeLeftLabel(minutes, progress) : undefined;
  const group = groupOf(groups, activeId);
  const showBar = headings.length > 1 && (inBody || open);

  const jumpBack = (): void => {
    const article = body();
    if (!article || resume === null) return;
    const rect = article.getBoundingClientRect();
    const top = window.scrollY + rect.top + resume * (rect.height - window.innerHeight);
    pendingRef.current = null;
    setResume(null);
    window.scrollTo({ top, behavior: "instant" });
  };

  const dismiss = (): void => {
    pendingRef.current = null;
    clearPosition(path);
    setResume(null);
  };

  const barLink = (item: TocItem, nested: boolean): ReactElement => (
    <a
      href={`#${item.id}`}
      aria-current={activeId === item.id ? "location" : undefined}
      onClick={() => setOpen(false)}
      className={`block py-2.5 leading-snug ${nested ? "pl-4 text-[0.85rem]" : "text-[0.9rem]"} ${
        activeId === item.id ? "text-fg font-medium" : "text-muted hover:text-fg"
      }`}
    >
      {item.text}
    </a>
  );

  return (
    <div ref={rootRef} className="contents">
      <WebShot ref={lineRef} underBar={headings.length > 1} />

      {headings.length > 1 && (
        <div
          ref={barRef}
          data-reading-bar=""
          inert={!showBar}
          className={`fixed inset-x-0 top-0 z-40 border-b border-border bg-bg transition-[opacity,transform] duration-200 ease-out xl:hidden ${
            showBar ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
          }`}
        >
          <div className="mx-auto max-w-[760px] px-5">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="reading-sections"
              onClick={() => setOpen((value) => !value)}
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 text-left text-[0.85rem]"
            >
              <span className="min-w-0 flex-1 truncate text-fg">{group?.item.text ?? "On this page"}</span>
              {timeLeft && <span className="shrink-0 text-comment tabular-nums">{timeLeft}</span>}
              <FaChevronDown
                aria-hidden="true"
                className={`size-3 shrink-0 text-comment transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`}
              />
            </button>
            <nav
              ref={listRef}
              id="reading-sections"
              aria-label="Jump to section"
              hidden={!open}
              className="relative max-h-[60svh] overflow-y-auto overscroll-contain border-t border-border py-2"
            >
              <ul className="flex flex-col">
                {groups.map((entry) => (
                  <li key={entry.item.id}>
                    {barLink(entry.item, false)}
                    {entry === group && entry.children.length > 0 && (
                      <ul>
                        {entry.children.map((child) => (
                          <li key={child.id}>{barLink(child, true)}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}

      {resume !== null && (
        <div
          data-resume=""
          className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center gap-1 rounded-[4px] border border-border bg-surface p-1 text-[0.85rem]"
        >
          <button
            type="button"
            onClick={jumpBack}
            className="min-h-11 flex-1 cursor-pointer rounded-[3px] px-3 text-left text-fg hover:bg-hover active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            Continue where you left off{" "}
            <span className="text-comment tabular-nums">({Math.round(resume * 100)}%)</span>
          </button>
          <button
            type="button"
            aria-label="Start from the top"
            onClick={dismiss}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[3px] text-comment hover:bg-hover hover:text-fg active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <FaXmark aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      )}

      {headings.length > 0 && (
        <aside className="absolute inset-y-0 left-[calc(100%+2rem)] hidden w-[min(14rem,calc((100vw-760px)/2-2rem))] xl:block">
          <TableOfContents items={headings} activeId={activeId} timeLeft={timeLeft} />
        </aside>
      )}
    </div>
  );
}
