import type { TocItem } from "./utils";

export const LONG_CODE_LINES = 30;
// Shorter pages are quick enough to reread, so they don't offer to resume.
export const RESUME_MIN_MINUTES = 5;
const RESUME_FROM = 0.08;
const FINISHED_AT = 0.95;
const RESUME_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

export interface TocGroup {
  item: TocItem;
  children: TocItem[];
}

export interface SavedPosition {
  progress: number;
  savedAt: number;
}

/** Share of the article read so far, from 0 when its top reaches the viewport top to 1 when its end does. */
export function readingProgress(top: number, height: number, viewport: number): number {
  const span = height - viewport;
  if (span <= 0) return top + height <= viewport ? 1 : 0;
  return Math.min(1, Math.max(0, -top / span));
}

export function minutesLeft(total: number, progress: number): number {
  if (progress >= 0.99) return 0;
  return Math.max(1, Math.ceil(total * (1 - progress)));
}

export function timeLeftLabel(total: number, progress: number): string {
  const left = minutesLeft(total, progress);
  return left === 0 ? "done" : `${left} min left`;
}

/** The last heading whose top has passed the reading line. */
export function activeHeading(tops: readonly { id: string; top: number }[], line: number): string {
  let active = "";
  for (const { id, top } of tops) {
    if (top > line) break;
    active = id;
  }
  return active;
}

export function groupHeadings(items: readonly TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (item.level === 3 && last) last.children.push(item);
    else groups.push({ item, children: [] });
  }
  return groups;
}

export function groupOf(groups: readonly TocGroup[], id: string): TocGroup | undefined {
  return groups.find((group) => group.item.id === id || group.children.some((child) => child.id === id));
}

export function positionKey(path: string): string {
  return `reading:${path}`;
}

export function worthResuming(progress: number): boolean {
  return progress >= RESUME_FROM && progress < FINISHED_AT;
}

export function parsePosition(raw: string | null, now: number): SavedPosition | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const { progress, savedAt } = value as Record<string, unknown>;
  if (typeof progress !== "number" || typeof savedAt !== "number") return null;
  if (!Number.isFinite(progress) || !Number.isFinite(savedAt)) return null;
  if (now - savedAt > RESUME_MAX_AGE || !worthResuming(progress)) return null;
  return { progress, savedAt };
}

export function loadPosition(path: string, now: number = Date.now()): SavedPosition | null {
  try {
    return parsePosition(localStorage.getItem(positionKey(path)), now);
  } catch {
    // Storage can be blocked; the page simply starts at the top.
    return null;
  }
}

export function savePosition(path: string, progress: number, now: number = Date.now()): void {
  try {
    if (worthResuming(progress)) {
      localStorage.setItem(positionKey(path), JSON.stringify({ progress, savedAt: now }));
    } else if (progress >= FINISHED_AT) {
      localStorage.removeItem(positionKey(path));
    }
  } catch {
    // Storage can be blocked or full; reading still works without it.
  }
}

export function clearPosition(path: string): void {
  try {
    localStorage.removeItem(positionKey(path));
  } catch {
    // Nothing was stored if storage is blocked.
  }
}

export function countLines(text: string): number {
  return text.replace(/\n+$/, "").split("\n").length;
}

export function sectionUrl(href: string, id: string): string {
  const url = new URL(href);
  url.hash = id;
  return url.toString();
}
