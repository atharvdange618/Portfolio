"use client";

import { useSyncExternalStore } from "react";
import { playSound } from "@/lib/sound";
import { currentTheme, setTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";

function serverTheme(): ThemeMode {
  return "dark";
}

export function ThemeToggle() {
  const mode = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  const next: ThemeMode = mode === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${next} theme`}
      onClick={() => {
        const nextMode: ThemeMode = currentTheme() === "dark" ? "light" : "dark";
        setTheme(nextMode);
        playSound(nextMode === "light" ? "theme-light" : "theme-dark");
      }}
    >
      <svg className="moon" width="16" height="16" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M3 0h2v1H3zM2 1h2v1H2zM1 2h2v3H1zM2 5h2v1H2zM3 6h3v1H3zM6 5h1v1H6zM4 5h2v1H4zM2 2h1v3H2z" />
      </svg>
      <svg className="sun" width="16" height="16" viewBox="0 0 9 9" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M4 0h1v2H4zM4 7h1v2H4zM0 4h2v1H0zM7 4h2v1H7zM3 3h3v3H3zM1 1h1v1H1zM7 1h1v1H7zM1 7h1v1H1zM7 7h1v1H7z" />
      </svg>
    </button>
  );
}
