export type ThemeMode = "dark" | "light";

export const THEME_KEY = "portfolio-theme";

export function resolveTheme(stored: string | null, prefersLight: boolean): ThemeMode {
  if (stored === "dark" || stored === "light") return stored;
  return prefersLight ? "light" : "dark";
}

// Runs before first paint so the page never flashes the wrong theme.
export const themeScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_KEY)});var m=s==="dark"||s==="light"?s:(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.mode=m}catch(e){}})()`;

export function currentTheme(): ThemeMode {
  return document.documentElement.dataset.mode === "light" ? "light" : "dark";
}

export function setTheme(mode: ThemeMode): void {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Storage can be blocked; the choice still applies for this visit.
  }
}

export function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}
