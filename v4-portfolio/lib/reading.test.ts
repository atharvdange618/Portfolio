import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  activeHeading,
  clearPosition,
  countLines,
  groupHeadings,
  groupOf,
  loadPosition,
  minutesLeft,
  parsePosition,
  positionKey,
  readingProgress,
  savePosition,
  sectionUrl,
  timeLeftLabel,
} from "./reading";

describe("reading progress", () => {
  it("runs from the article top to its end", () => {
    expect(readingProgress(200, 3000, 1000)).toBe(0);
    expect(readingProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(readingProgress(-2500, 3000, 1000)).toBe(1);
  });

  it("handles articles shorter than the screen", () => {
    expect(readingProgress(100, 400, 1000)).toBe(1);
    expect(readingProgress(800, 400, 1000)).toBe(0);
  });

  it("counts down the minutes left", () => {
    expect(minutesLeft(20, 0)).toBe(20);
    expect(minutesLeft(20, 0.5)).toBe(10);
    expect(minutesLeft(20, 0.98)).toBe(1);
    expect(timeLeftLabel(20, 0.5)).toBe("10 min left");
    expect(timeLeftLabel(20, 1)).toBe("done");
  });
});

describe("sections", () => {
  const groups = groupHeadings([
    { id: "a", text: "A", level: 2 },
    { id: "a1", text: "A1", level: 3 },
    { id: "b", text: "B", level: 2 },
  ]);

  it("nests subsections under their section", () => {
    expect(groups.map((g) => [g.item.id, g.children.map((c) => c.id)])).toEqual([["a", ["a1"]], ["b", []]]);
    expect(groupOf(groups, "a1")?.item.id).toBe("a");
    expect(groupOf(groups, "missing")).toBeUndefined();
  });

  it("keeps a leading subsection as its own entry", () => {
    expect(groupHeadings([{ id: "x", text: "X", level: 3 }])).toHaveLength(1);
  });

  it("picks the last heading above the reading line", () => {
    const tops = [{ id: "a", top: -100 }, { id: "b", top: 100 }, { id: "c", top: 400 }];
    expect(activeHeading(tops, 140)).toBe("b");
    expect(activeHeading([{ id: "a", top: 300 }], 140)).toBe("");
  });

  it("builds a link to one section", () => {
    expect(sectionUrl("https://x.dev/blogs/p?q=1#old", "new")).toBe("https://x.dev/blogs/p?q=1#new");
  });
});

describe("saved position", () => {
  const store = new Map<string, string>();
  const now = 1_000_000_000_000;

  beforeEach(() => {
    store.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("remembers a spot in the middle of a post", () => {
    savePosition("/p", 0.4, now);
    expect(loadPosition("/p", now)).toEqual({ progress: 0.4, savedAt: now });
  });

  it("keeps the spot when the reader is back at the top and forgets it at the end", () => {
    savePosition("/p", 0.4, now);
    savePosition("/p", 0.01, now);
    expect(loadPosition("/p", now)?.progress).toBe(0.4);
    savePosition("/p", 1, now);
    expect(store.has(positionKey("/p"))).toBe(false);
  });

  it("clears a dismissed spot", () => {
    savePosition("/p", 0.4, now);
    clearPosition("/p");
    expect(loadPosition("/p", now)).toBeNull();
  });

  it("ignores broken, odd or stale values", () => {
    for (const raw of [null, "", "{", "null", "3", '{"progress":"0.5","savedAt":1}', '{"progress":0.5}']) {
      expect(parsePosition(raw, now)).toBeNull();
    }
    expect(parsePosition(JSON.stringify({ progress: 0.5, savedAt: now - 31 * 86_400_000 }), now)).toBeNull();
    expect(parsePosition(JSON.stringify({ progress: 4, savedAt: now }), now)).toBeNull();
  });

  it("survives blocked storage", () => {
    const blocked = (): never => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(loadPosition("/p", now)).toBeNull();
    expect(() => savePosition("/p", 0.5, now)).not.toThrow();
    expect(() => clearPosition("/p")).not.toThrow();
  });
});

describe("code length", () => {
  it("ignores trailing newlines", () => {
    expect(countLines("a\nb\n\n")).toBe(2);
  });
});
