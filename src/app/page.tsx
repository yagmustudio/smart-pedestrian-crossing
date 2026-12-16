import { FarCurb } from "@/components/layout/FarCurb";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { GalleryTeaser } from "@/components/sections/home/GalleryTeaser";
import { IdeaSection } from "@/components/sections/home/IdeaSection";
import { PhasesSection } from "@/components/sections/home/PhasesSection";
import { ProblemSection } from "@/components/sections/home/ProblemSection";
import { TeamTeaser } from "@/components/sections/home/TeamTeaser";
import { TimingSection } from "@/components/sections/home/TimingSection";
import { VmsSign } from "@/components/ui/VmsSign";
import { homeFarCurb } from "@/content/home";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProblemSection />
      <IdeaSection />
      <VmsSign />
      <PhasesSection />
      <TimingSection />
      <GalleryTeaser bodyStart="left" />
      <TeamTeaser />
      <FarCurb next={homeFarCurb.primary} secondary={homeFarCurb.secondary} />
    </>
  );
}
