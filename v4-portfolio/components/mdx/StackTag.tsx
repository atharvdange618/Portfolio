import { cn } from "@/lib/utils";

type Props = {
  tag: string;
  className?: string;
};

export function StackTag({ tag, className }: Props) {
  return (
    <span
      className={cn(
        "text-xs text-muted bg-surface border border-border px-2 py-0.5 rounded-[3px]",
        className,
      )}
    >
      {tag}
    </span>
  );
}
