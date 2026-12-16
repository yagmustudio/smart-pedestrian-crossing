import { Reveal } from "@/components/motion/Reveal";
import { SignalLab } from "@/components/signal/SignalLab";
import { Section, SectionHeader } from "@/components/ui/Section";
import { signalLabCopy } from "@/content/system";

const TITLE_ID = "signal-lab-title";

/** The page's one bold moment: the live controller with every input exposed. */
export function SignalLabSection() {
  return (
    <Section id="signal-lab" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={signalLabCopy.heading}
        intro={<p>{signalLabCopy.intro}</p>}
        size="statement"
        revealTitle
      />
      <Reveal className="mt-14 lg:mt-20">
        <SignalLab />
      </Reveal>
    </Section>
  );
}
