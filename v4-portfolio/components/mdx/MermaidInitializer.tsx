"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { currentTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";

const palettes: Record<ThemeMode, Record<string, string>> = {
  dark: {
    background: "#16151a",
    primaryColor: "#1f1e24",
    lineColor: "#948f8c",
    textColor: "#ebe7e1",
    nodeBorder: "#5d5a63",
    mainBkg: "#1f1e24",
  },
  light: {
    background: "#faf8f4",
    primaryColor: "#f1eee8",
    lineColor: "#6f6b67",
    textColor: "#1d1c1f",
    nodeBorder: "#b5afa7",
    mainBkg: "#f1eee8",
  },
};

function serverTheme(): ThemeMode {
  return "dark";
}

export function MermaidInitializer() {
  const pathname = usePathname();
  const mode = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);

  useEffect(() => {
    const mermaidElements = document.querySelectorAll<HTMLElement>(".mermaid");
    if (mermaidElements.length === 0) return;
    let cancelled = false;

    import("mermaid").then((mermaidModule) => {
      if (cancelled) return;
      const mermaid = mermaidModule.default;

      mermaid.initialize({
        startOnLoad: false,
        theme: mode === "dark" ? "dark" : "neutral",
        securityLevel: "loose",
        themeVariables: palettes[mode],
      });

      const nodesToRender = Array.from(mermaidElements).filter((el) => {
        el.dataset.source ??= el.textContent ?? "";
        if (el.dataset.mode === mode) return false;
        el.removeAttribute("data-processed");
        el.textContent = el.dataset.source;
        el.dataset.mode = mode;
        return true;
      });

      if (nodesToRender.length > 0) {
        mermaid
          .run({
            nodes: nodesToRender,
          })
          .then(() => {
            if (cancelled) return;
            for (const node of nodesToRender) {
              const svg = node.querySelector("svg");
              if (!svg) continue;
              node.style.setProperty("--diagram-width", `${svg.viewBox.baseVal.width}px`);
              // Keep the first node in view while staying as close to the left edge as possible.
              const first = svg.querySelector(".node");
              if (!first) continue;
              const right = first.getBoundingClientRect().right - node.getBoundingClientRect().left;
              node.scrollLeft = Math.max(0, right - node.clientWidth + 8);
            }
          })
          .catch((err) => {
            console.error("Mermaid client-side rendering error:", err);
          });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pathname, mode]);

  return null;
}
