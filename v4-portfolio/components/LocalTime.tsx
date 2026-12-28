"use client";

import { useSyncExternalStore } from "react";
import { formatPuneTime, puneTimeScript } from "@/lib/utils";

function subscribe(onChange: () => void): () => void {
  const id = setInterval(onChange, 15_000);
  return () => clearInterval(id);
}

function getSnapshot(): string {
  return formatPuneTime(new Date());
}

function getServerSnapshot(): string {
  return "";
}

export function LocalTime() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <>
      <time className="inline-block min-w-[8ch] text-comment tabular-nums" suppressHydrationWarning>
        {time ? `${time} IST` : "\u00a0"}
      </time>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: puneTimeScript }}
      />
    </>
  );
}
