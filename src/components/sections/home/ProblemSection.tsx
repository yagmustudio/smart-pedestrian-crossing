import { RevealText } from "@/components/motion/RevealText";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section } from "@/components/ui/Section";
import { problem } from "@/content/home";
import { cn } from "@/lib/cn";

const TITLE_ID = "problem-title";

/** B. The problem: one statement, three plain consequences, the SDG note. */
export function ProblemSection() {
  return (
    <Section id="problem" labelledBy={TITLE_ID}>
      <Grid className="gap-y-16 lg:gap-y-24">
        <RevealText
          as="h2"
          id={TITLE_ID}
          text={problem.statement}
          className={cn("font-display text-display-2", SPAN.headline)}
        />
        <RevealGroup className="col-span-full">
          <ul className="grid gap-y-8 lg:grid-cols-3 lg:gap-x-6">
            {problem.consequences.map((line, i) => (
              <li key={line}>
                <RevealItem index={i} className="pt-6 text-body-lg rule-t">
                  {line}
                </RevealItem>
              </li>
            ))}
          </ul>
        </RevealGroup>
        <p className={cn("text-small text-paint-worn", SPAN.bodyLeft)}>
          {problem.sdgNote}
        </p>
      </Grid>
    </Section>
  );
}
