"use client";

import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa6";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 56rem)");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // Narrow screens have no side margin, so only offer it on the way up.
      setVisible(y > 500 && (!narrow.matches || y < last));
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`
        fixed bottom-3 right-3 z-40 min-[56.01rem]:bottom-16
        w-11 h-11 flex items-center justify-center
        bg-bg border border-border rounded-[4px]
        text-comment hover:text-fg active:scale-[0.97] cursor-pointer
        transition-all duration-200 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}
      `}
    >
      <FaArrowUp className="w-4 h-4" />
    </button>
  );
}
