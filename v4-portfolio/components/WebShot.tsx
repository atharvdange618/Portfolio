import type { ReactElement, Ref } from "react";
import { splatPath, strandMask, webShotOffsets } from "@/lib/web-shot";

const mask = strandMask();
const splat = splatPath();
const start = webShotOffsets(0);

interface WebShotProps {
  ref: Ref<HTMLDivElement>;
  underBar: boolean;
}

/** Reading progress drawn as a web strand shot across the top of the screen. */
export function WebShot({ ref, underBar }: WebShotProps): ReactElement {
  return (
    <div ref={ref} aria-hidden="true" className="web-shot" data-under-bar={underBar ? "" : undefined}>
      <div className="web-shot-track" style={{ transform: start.track }}>
        <div className="web-shot-clip">
          <div className="web-shot-strand" style={{ transform: start.strand, maskImage: mask, WebkitMaskImage: mask }} />
        </div>
        <svg className="web-shot-tip" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.1">
          <path d={splat} />
          <circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" />
        </svg>
      </div>
    </div>
  );
}
