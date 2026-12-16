import { PhaseSequence } from "@/components/signal/PhaseSequence";
import { PhaseStack } from "@/components/signal/PhaseStack";
import { Section, SectionHeader } from "@/components/ui/Section";
import { phases } from "@/content/home";

const TITLE_ID = "phases-title";

/** E. One crossing, six phases: the page's set-piece (pinned on desktop with motion). */
export function PhasesSection() {
  return (
    <Section id="phases" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={phases.heading}
        intro={phases.intro}
        bodyStart="left"
      />
      <div className="mt-16 lg:mt-24">
        <PhaseSequence stacked={<PhaseStack />} />
      </div>
    </Section>
  );
}
