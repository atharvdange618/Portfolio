"use client";

import { useRef, useState, type ReactElement, type ReactNode } from "react";

interface CodeBlockProps {
  lines: number;
  children: ReactNode;
}

export function CodeBlock({ lines, children }: CodeBlockProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const toggle = (): void => {
    setOpen((value) => !value);
    const block = ref.current;
    if (open && block && block.getBoundingClientRect().top < 0) {
      requestAnimationFrame(() => block.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  };

  return (
    <div ref={ref} className="code-fold" data-open={open ? "" : undefined}>
      {children}
      <button type="button" className="code-fold-toggle" aria-expanded={open} onClick={toggle}>
        {open ? "Show less" : `Show all ${lines} lines`}
      </button>
    </div>
  );
}
