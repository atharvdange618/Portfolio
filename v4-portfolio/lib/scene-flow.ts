import { useSyncExternalStore } from "react";

// Matches the free-scrolling scene layout in globals.css.
export const FLOW_QUERY = "(max-width: 48rem), (max-height: 40rem)";

function subscribeFlow(onChange: () => void): () => void {
  const query = window.matchMedia(FLOW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isFlow(): boolean {
  return window.matchMedia(FLOW_QUERY).matches;
}

function serverFlow(): boolean {
  return false;
}

export function useSceneFlow(): boolean {
  return useSyncExternalStore(subscribeFlow, isFlow, serverFlow);
}
