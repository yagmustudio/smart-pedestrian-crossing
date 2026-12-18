import { TransitionLink } from "@/components/navigation/TransitionLink";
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
      <p className="text-body-lg text-paint-worn">{phases.subtitle}</p>
      <p className="mt-2 mb-6 max-w-[60ch] text-body text-paint-worn">
        <TransitionLink href={phases.bridgeHref} className="link-underline">
          {phases.bridge}
        </TransitionLink>
      </p>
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
