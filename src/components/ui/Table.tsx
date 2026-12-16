import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type TableProps = {
  caption: string;
  columns: string[];
  rows: ReactNode[][];
  /** Visually hide the caption when a heading already names the table. */
  hideCaption?: boolean;
  /** Per-column classes, e.g. to right-align or narrow a column. */
  columnClassNames?: string[];
  className?: string;
};

/** Reference table: solid 1 px rules at 12 % paint, tabular figures, wraps instead of scrolling. */
export function Table({
  caption,
  columns,
  rows,
  hideCaption = false,
  columnClassNames = [],
  className,
}: TableProps) {
  return (
    <table
      className={cn(
        "w-full table-fixed border-collapse text-left tabular-nums",
        className,
      )}
    >
      <caption
        className={cn(
          "pb-4 text-left text-small text-paint-worn",
          hideCaption && "sr-only",
        )}
      >
        {caption}
      </caption>
      <thead>
        <tr className="rule-b">
          {columns.map((column, i) => (
            <th
              key={column}
              scope="col"
              className={cn(
                "py-3 pr-4 align-bottom text-small font-semibold text-paint-worn last:pr-0",
                columnClassNames[i],
              )}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="rule-b">
            {row.map((cell, c) =>
              c === 0 ? (
                <th
                  key={c}
                  scope="row"
                  className={cn(
                    "py-3 pr-4 align-top font-semibold",
                    columnClassNames[c],
                  )}
                >
                  {cell}
                </th>
              ) : (
                <td
                  key={c}
                  className={cn(
                    "py-3 pr-4 align-top [overflow-wrap:anywhere] last:pr-0",
                    columnClassNames[c],
                  )}
                >
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
