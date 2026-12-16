import type { Metadata } from "next";
import { FarCurb } from "@/components/layout/FarCurb";
import { CourseSection } from "@/components/sections/team/CourseSection";
import { CreditsSection } from "@/components/sections/team/CreditsSection";
import { DisciplineLanes } from "@/components/sections/team/DisciplineLanes";
import {
  availableDocuments,
  DocumentsSection,
} from "@/components/sections/team/DocumentsSection";
import { TimelineSection } from "@/components/sections/team/TimelineSection";
import { PageHeader } from "@/components/ui/PageHeader";
import { teamFarCurb, teamHeader } from "@/content/team";

export const metadata: Metadata = {
  title: "Team 7",
  description: teamHeader.lead,
};

export default function TeamPage() {
  // Body columns alternate: course left, documents right, credits on the other side.
  const hasDocuments = availableDocuments().length > 0;
  return (
    <>
      <PageHeader title={teamHeader.title} lead={teamHeader.lead} />
      <DisciplineLanes />
      <TimelineSection />
      <CourseSection />
      <DocumentsSection bodyStart="right" />
      <CreditsSection bodyStart={hasDocuments ? "left" : "right"} />
      <FarCurb next={teamFarCurb.next} />
    </>
  );
}
