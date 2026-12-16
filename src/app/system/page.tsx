import type { Metadata } from "next";
import { FarCurb } from "@/components/layout/FarCurb";
import { ArchitectureSection } from "@/components/sections/system/ArchitectureSection";
import { DemandScoreSection } from "@/components/sections/system/DemandScoreSection";
import { DesignEvolutionSection } from "@/components/sections/system/DesignEvolutionSection";
import {
  PinMapSection,
  SafetySection,
  TimingReferenceSection,
  TimingRunsSection,
} from "@/components/sections/system/ReferenceSections";
import { SignalLabSection } from "@/components/sections/system/SignalLabSection";
import { PageHeader } from "@/components/ui/PageHeader";
import { site } from "@/content/site";
import { systemFarCurb, systemHeader } from "@/content/system";

export const metadata: Metadata = {
  title: "How the system works",
  description: systemHeader.lead,
};

export default function SystemPage() {
  return (
    <>
      <PageHeader title={systemHeader.title} lead={systemHeader.lead} />
      <ArchitectureSection />
      <DemandScoreSection />
      <SignalLabSection />
      <TimingReferenceSection />
      <TimingRunsSection />
      <PinMapSection />
      <SafetySection />
      {site.features.showDesignEvolution ? <DesignEvolutionSection /> : null}
      <FarCurb next={systemFarCurb.next} />
    </>
  );
}
