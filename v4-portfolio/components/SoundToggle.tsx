"use client";

import { useSyncExternalStore } from "react";
import { currentSoundEnabled, setSoundEnabled, subscribeSound } from "@/lib/sound";

function serverSound(): boolean {
  return false;
}

const SPEAKER =
  "M8 2h1v1H8zM7 3h2v1H7zM6 4h3v1H6zM2 5h7v6H2zM6 11h3v1H6zM7 12h2v1H7zM8 13h1v1H8z";

const WAVES =
  "M12 5h1v1h-1zM13 6h1v4h-1zM12 10h1v1h-1zM14 4h1v1h-1zM15 5h1v6h-1zM14 11h1v1h-1z";

const MUTED =
  "M11 5h1v1h-1zM14 5h1v1h-1zM12 6h1v1h-1zM13 6h1v1h-1zM12 7h2v1h-2zM12 8h1v1h-1zM13 8h1v1h-1zM11 9h1v1h-1zM14 9h1v1h-1z";

export function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, currentSoundEnabled, serverSound);

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      aria-pressed={on}
      onClick={() => setSoundEnabled(!currentSoundEnabled())}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d={SPEAKER} />
        {on ? <path className="sound-waves" d={WAVES} /> : <path className="sound-off" d={MUTED} />}
      </svg>
    </button>
  );
}
