import { Pictogram } from "@/components/ui/Pictogram";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/** Walking figure in a small lit lens, plus the project name. Links home. */
export function Wordmark({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <TransitionLink
      href="/"
      onClick={onNavigate}
      className={cn(
        "group inline-flex min-h-11 min-w-0 items-center gap-2.5",
        className,
      )}
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-box bg-asphalt-deep ring-1 ring-paint/15">
        <Pictogram figure="walking" className="h-[18px] text-light-walk" />
      </span>
      <span className="lg:text-base truncate font-display text-[0.875rem] leading-none font-extrabold tracking-[-0.01em] min-[360px]:text-[0.9375rem]">
        {site.name}
      </span>
    </TransitionLink>
  );
}
