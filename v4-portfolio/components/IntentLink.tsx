"use client";

import Link from "next/link";
import { useState, type ReactElement, type ReactNode } from "react";

interface IntentLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/** Prefetches only once the visitor hovers, touches or focuses the link. */
export function IntentLink({ href, className, children }: IntentLinkProps): ReactElement {
  const [active, setActive] = useState(false);
  const intend = (): void => setActive(true);

  return (
    <Link
      href={href}
      className={className}
      prefetch={active ? null : false}
      onMouseEnter={intend}
      onTouchStart={intend}
      onFocus={intend}
    >
      {children}
    </Link>
  );
}
