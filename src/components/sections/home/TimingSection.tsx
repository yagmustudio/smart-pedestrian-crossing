import { Reveal } from "@/components/motion/Reveal";
import { TimingDiagram } from "@/components/signal/TimingDiagram";
import { Section, SectionHeader } from "@/components/ui/Section";
import { timingDiagram } from "@/content/home";

const TITLE_ID = "timing-title";

/** The six phases again, drawn to scale along a time axis. */
export function TimingSection() {
  return (
    <Section id="timing" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={timingDiagram.heading}
        bodyStart="right"
      />
      <Reveal className="mt-16 lg:mt-24">
        <TimingDiagram />
      </Reveal>
    </Section>
  );
}
