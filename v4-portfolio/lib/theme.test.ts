import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_KEY, currentTheme, resolveTheme, setTheme, themeScript } from "./theme";
import { formatPuneTime } from "./utils";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("resolveTheme", () => {
  it("prefers a stored choice", () => {
    expect(resolveTheme("dark", true)).toBe("dark");
    expect(resolveTheme("light", false)).toBe("light");
  });

  it("falls back to the system preference", () => {
    expect(resolveTheme(null, true)).toBe("light");
    expect(resolveTheme("purple", false)).toBe("dark");
  });
});

describe("theme storage", () => {
  function stubPage(stored: string | null, prefersLight: boolean) {
    const dataset: Record<string, string> = {};
    const storage = new Map<string, string>(stored ? [[THEME_KEY, stored]] : []);
    vi.stubGlobal("document", { documentElement: { dataset } });
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    vi.stubGlobal("matchMedia", () => ({ matches: prefersLight }));
    return { dataset, storage };
  }

  it("applies the same choice in the pre-paint script", () => {
    for (const [stored, light] of [["light", false], [null, true], [null, false], ["x", true]] as const) {
      const { dataset } = stubPage(stored, light);
      new Function(themeScript)();
      expect(dataset.mode).toBe(resolveTheme(stored, light));
    }
  });

  it("saves and reads the chosen theme", () => {
    const { storage } = stubPage(null, false);
    setTheme("light");
    expect(currentTheme()).toBe("light");
    expect(storage.get(THEME_KEY)).toBe("light");
  });

  it("still switches when storage is blocked", () => {
    stubPage(null, false);
    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => setTheme("light")).not.toThrow();
    expect(currentTheme()).toBe("light");
  });
});

describe("formatPuneTime", () => {
  it("shows the time in India regardless of the visitor's zone", () => {
    expect(formatPuneTime(new Date("2026-01-01T00:00:00Z"))).toBe("05:30");
    expect(formatPuneTime(new Date("2026-01-01T18:30:00Z"))).toBe("00:00");
  });
});
