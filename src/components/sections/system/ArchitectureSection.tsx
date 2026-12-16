import { ArchitectureDiagram } from "@/components/diagrams/ArchitectureDiagram";
import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { architecture } from "@/content/system";

const TITLE_ID = "architecture-title";

/** Two boards, one wire: the diagram and three notes on how the units talk. */
export function ArchitectureSection() {
  return (
    <Section id="architecture" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={architecture.heading} />
      <Reveal className="mt-12 lg:mt-16">
        <ArchitectureDiagram />
        <Grid className="mt-12 lg:mt-16">
          <ul
            className={`flex flex-col gap-4 text-body-lg text-paint-worn ${SPAN.bodyLeft}`}
          >
            {architecture.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </Grid>
      </Reveal>
    </Section>
  );
}
