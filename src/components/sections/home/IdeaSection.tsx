import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { idea } from "@/content/home";
import { cn } from "@/lib/cn";

const TITLE_ID = "idea-title";

/**
 * C. Detect, decide, adjust, inform: four stops along one road line.
 * Desktop runs the line horizontally; phones run it down the left edge.
 */
export function IdeaSection() {
  return (
    <Section id="idea" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={idea.heading} bodyStart="right" />
      <p className="mt-6 max-w-[52ch] text-body text-paint-worn">
        {idea.conceptNote}
      </p>
      <RevealGroup className="relative mt-16 lg:mt-24">
        {/* The road line the stops sit on. */}
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[7px] w-px bg-paint/25 lg:inset-x-0 lg:top-[7px] lg:bottom-auto lg:h-px lg:w-auto"
        />
        <ol className="relative grid gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {idea.steps.map((step, i) => (
            <li key={step.title}>
              <RevealItem
                index={i}
                className="relative pl-12 lg:pt-14 lg:pr-4 lg:pl-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 size-[15px] rounded-full border-2 border-paint bg-asphalt"
                />
                <span className="block font-display text-h3 text-paint-worn tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-h3">{step.title}</h3>
                <p className="mt-3 max-w-[40ch] text-paint-worn">{step.body}</p>
              </RevealItem>
            </li>
          ))}
        </ol>
      </RevealGroup>
      <Grid className="mt-16 lg:mt-24">
        <p className={cn("text-body-lg", SPAN.bodyRight)}>{idea.privacy}</p>
      </Grid>
    </Section>
  );
}
