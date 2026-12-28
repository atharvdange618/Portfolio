import { ProjectKind } from "@/lib/types";

type Props = {
  kind: ProjectKind;
};

const kindLabels: Record<ProjectKind, string> = {
  product: "product",
  package: "npm package",
  learning: "learning",
};

export function KindBadge({ kind }: Props) {
  return (
    <span className="rounded-[3px] border border-border px-1.5 text-xs text-muted">
      {kindLabels[kind]}
    </span>
  );
}
