import type { ReactElement } from "react";
import type { DatedRow, PostRow } from "@/lib/curation";
import { formatDate } from "@/lib/utils";

export function RowDate({ row, label }: { row: DatedRow; label: string }): ReactElement {
  const { date, year, month, showYear } = row;

  return (
    <time dateTime={date} className="when flex gap-2">
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="w-9 text-fg max-sm:hidden">
        {showYear ? year : ""}
      </span>
      <span aria-hidden="true">
        {month}
        <span className="sm:hidden"> ’{year.slice(2)}</span>
      </span>
    </time>
  );
}

export function PostDate({ row }: { row: PostRow }): ReactElement {
  const { post } = row;

  return (
    <RowDate
      row={row}
      label={
        post.updatedAt
          ? `Updated ${formatDate(post.updatedAt)}`
          : `Published ${formatDate(post.publishedAt)}`
      }
    />
  );
}
