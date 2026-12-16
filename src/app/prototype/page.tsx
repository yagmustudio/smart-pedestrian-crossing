import type { Metadata } from "next";
import { FarCurb } from "@/components/layout/FarCurb";
import { BuildCreditsSection } from "@/components/sections/prototype/BuildCreditsSection";
import { HardwareSection } from "@/components/sections/prototype/HardwareSection";
import { ProjectImagesSection } from "@/components/sections/prototype/ProjectImagesSection";
import { PageHeader } from "@/components/ui/PageHeader";
import { prototypeFarCurb, prototypeHeader } from "@/content/prototype";

export const metadata: Metadata = {
  title: "The prototype",
  description: prototypeHeader.lead,
};

export default function PrototypePage() {
  return (
    <>
      <PageHeader title={prototypeHeader.title} lead={prototypeHeader.lead} />
      <ProjectImagesSection />
      <HardwareSection />
      <BuildCreditsSection />
      <FarCurb next={prototypeFarCurb.next} />
    </>
  );
}
