import type { ReactElement } from "react";

interface TakeawaysProps {
  items: readonly string[] | undefined;
  title?: string;
}

export function Takeaways({ items, title = "Key takeaways" }: TakeawaysProps): ReactElement | null {
  if (!items?.length) return null;
  return (
    <section aria-label={title} className="rounded-[4px] border border-border bg-surface px-4 py-4 sm:px-5">
      <h2 className="text-[0.85rem] font-medium text-comment">{title}</h2>
      <ul className="mt-2 ml-4 flex list-disc flex-col gap-1.5 text-[0.95rem] leading-relaxed text-muted marker:text-red">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
