import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const PUNE_LOCALE = "en-GB";
const PUNE_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Kolkata",
};
const puneTime = new Intl.DateTimeFormat(PUNE_LOCALE, PUNE_OPTIONS);

export function formatPuneTime(date: Date): string {
  return puneTime.format(date);
}

/** Fills the element just before this script with the Pune time, ahead of hydration. */
export const puneTimeScript = `(function(){try{var e=document.currentScript.previousElementSibling;e.textContent=new Intl.DateTimeFormat(${JSON.stringify(PUNE_LOCALE)},${JSON.stringify(PUNE_OPTIONS)}).format(new Date())+" IST"}catch(x){}})()`;

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

// Follows github-slugger, which rehype-slug uses for the rendered heading IDs.
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");
}

export function extractHeadings(markdown: string): TocItem[] {
  const headings: TocItem[] = [];
  const usedIds = new Set<string>();
  const lines = markdown.split("\n");

  let fence: string | null = null;

  for (const line of lines) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    if (fence) continue;
    const match = line.match(/^(#{2,3})\s+(.+)/);
    if (match) {
      const level = match[1].length as 2 | 3;
      const text = match[2]
        .split(/(`[^`]+`)/)
        .map((part, i) =>
          i % 2
            ? part.slice(1, -1)
            : part
                .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                .replace(/<[^>]+>/g, "")
                .replace(/\*\*([^*]+)\*\*/g, "$1")
                .replace(/\*([^*]+)\*/g, "$1")
                .replace(/(^|\W)_([^_]+)_(?=\W|$)/g, "$1$2"),
        )
        .join("")
        .trim();
      const baseId = slugify(text);
      let id = baseId;
      let suffix = 0;
      while (usedIds.has(id)) {
        id = `${baseId}-${++suffix}`;
      }
      usedIds.add(id);
      headings.push({ id, text, level });
    }
  }

  return headings;
}
