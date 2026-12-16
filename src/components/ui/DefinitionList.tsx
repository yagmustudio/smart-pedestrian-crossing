import { cn } from "@/lib/cn";

export type DefinitionItem = { term: string; detail: string; lang?: string };

type DefinitionListProps = {
  items: DefinitionItem[];
  className?: string;
  /** "muted" terms use paint-worn on asphalt or curb-ink-soft on curb. */
  tone?: "asphalt" | "curb";
};

/** Label/value pairs as a real <dl>, never a dot-joined string. */
export function DefinitionList({
  items,
  className,
  tone = "asphalt",
}: DefinitionListProps) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[minmax(6.5rem,auto)_1fr] gap-x-6 gap-y-2",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.term} className="contents">
          <dt
            className={
              tone === "curb" ? "text-curb-ink-soft" : "text-paint-worn"
            }
          >
            {item.term}
          </dt>
          <dd lang={item.lang}>{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
