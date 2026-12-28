"use client";

import { useEffect, useState, type MouseEvent, type ReactElement } from "react";
import { sectionUrl } from "@/lib/reading";
import { playSound } from "@/lib/sound";

interface HeadingLinkProps {
  id: string;
  label: string;
}

type CopyState = "idle" | "copied" | "failed";

export function HeadingLink({ id, label }: HeadingLinkProps): ReactElement {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async (event: MouseEvent<HTMLAnchorElement>): Promise<void> => {
    event.preventDefault();
    const url = sectionUrl(window.location.href, id);
    window.history.replaceState(window.history.state, "", `#${id}`);
    try {
      await navigator.clipboard.writeText(url);
      playSound("copy");
      setState("copied");
    } catch (err) {
      console.error("Failed to copy section link: ", err);
      setState("failed");
    }
  };

  return (
    <span className="heading-anchor" data-active={state === "idle" ? undefined : ""}>
      <a href={`#${id}`} className="heading-link" aria-label={`Copy link to ${label}`} onClick={copy}>
        <span aria-hidden="true">#</span>
      </a>
      <span role="status" className="heading-link-status">
        {state === "copied" ? "link copied" : state === "failed" ? "copy it from the address bar" : ""}
      </span>
    </span>
  );
}
