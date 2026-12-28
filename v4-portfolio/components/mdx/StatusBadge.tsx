import { ProjectStatus } from "@/lib/types";

type Props = {
  status: ProjectStatus;
};

export function StatusBadge({ status }: Props) {
  return (
    <span className="rounded-[3px] border border-border px-1.5 text-xs text-muted">
      {status}
    </span>
  );
}
