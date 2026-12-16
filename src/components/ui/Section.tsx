import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { RevealText } from "@/components/motion/RevealText";
import { Container, Grid } from "./Container";

/** Column spans for the asymmetric editorial rhythm (brief 3.4). */
export const SPAN = {
  headline: "col-span-full lg:col-span-9",
  bodyLeft: "col-span-full sm:col-span-6 lg:col-span-6 lg:col-start-1",
  bodyRight:
    "col-span-full sm:col-span-6 sm:col-start-3 lg:col-span-6 lg:col-start-7",
} as const;

type SectionProps = {
  id?: string;
  labelledBy: string;
  children: ReactNode;
  className?: string;
};

/** A road-surface section with the standard vertical rhythm. */
export function Section({ id, labelledBy, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("section-pad", className)}
    >
      <Container>{children}</Container>
    </section>
  );
}

type SectionHeaderProps = {
  id: string;
  title: string;
  intro?: ReactNode;
  /** Body column side; alternate it from section to section. */
  bodyStart?: "left" | "right";
  /** Use the word-mask reveal (at most one statement per section). */
  revealTitle?: boolean;
  size?: "h2" | "statement";
};

/** Section H2 spanning 9 columns plus an optional intro in the alternating body column. */
export function SectionHeader({
  id,
  title,
  intro,
  bodyStart = "left",
  revealTitle = false,
  size = "h2",
}: SectionHeaderProps) {
  const titleClass = cn(
    "font-display",
    size === "statement" ? "text-display-2" : "text-h2",
    SPAN.headline,
  );
  return (
    <Grid className="gap-y-8 lg:gap-y-10">
      {revealTitle ? (
        <RevealText as="h2" id={id} text={title} className={titleClass} />
      ) : (
        <h2 id={id} className={titleClass}>
          {title}
        </h2>
      )}
      {intro ? (
        <div
          className={cn(
            "text-body-lg text-paint-worn",
            bodyStart === "left" ? SPAN.bodyLeft : SPAN.bodyRight,
          )}
        >
          {intro}
        </div>
      ) : null}
    </Grid>
  );
}
