import { PhaseSequence } from "@/components/signal/PhaseSequence";
import { PhaseStack } from "@/components/signal/PhaseStack";
import { Section, SectionHeader } from "@/components/ui/Section";
import { phases } from "@/content/home";

const TITLE_ID = "phases-title";

/**
 * E. One crossing, six phases: the page's set-piece (pinned on desktop with motion).
 * The subtitle marks it as the prototype's behaviour, after the hero's concept demo.
 */
export function PhasesSection() {
  return (
    <Section id="phases" labelledBy={TITLE_ID}>
      <p className="mb-6 text-body-lg text-paint-worn">{phases.subtitle}</p>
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
