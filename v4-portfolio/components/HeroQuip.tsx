"use client";

import { useLayoutEffect, useRef, type ReactElement } from "react";
import { placeQuip } from "@/lib/quips";
import { useSceneFlow } from "@/lib/scene-flow";
import type { HeroBox } from "@/lib/skyline";

interface HeroQuipProps {
  text: string | null;
  anchor: HeroBox | null;
  prefer?: "left" | "right";
}

export function HeroQuip({ text, anchor, prefer = "left" }: HeroQuipProps): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const flow = useSceneFlow();
  const shown = !flow && anchor ? text : null;

  useLayoutEffect(() => {
    const bubble = ref.current;
    const parent = bubble?.offsetParent;
    if (!bubble || !parent || !shown || !anchor) return;
    const place = (): void => {
      const { left, top } = placeQuip(
        anchor,
        { width: bubble.offsetWidth, height: bubble.offsetHeight },
        { width: parent.clientWidth, height: parent.clientHeight },
        prefer,
      );
      bubble.style.left = `${left}px`;
      bubble.style.top = `${top}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [shown, anchor, prefer]);

  return (
    <span role="status">
      {shown && (
        <span ref={ref} key={shown} className="hero-quip">
          {shown}
        </span>
      )}
    </span>
  );
}
