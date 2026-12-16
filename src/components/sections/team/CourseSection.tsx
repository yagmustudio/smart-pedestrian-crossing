import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { DefinitionList } from "@/components/ui/DefinitionList";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { courseBlock } from "@/content/team";

const TITLE_ID = "course-title";

/** Course facts as a definition list in the left body column. */
export function CourseSection() {
  return (
    <Section id="course" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={courseBlock.heading} />
      <Grid className="mt-10 lg:mt-14">
        <Reveal className={SPAN.bodyLeft}>
          <DefinitionList items={courseBlock.items} className="text-body-lg" />
        </Reveal>
      </Grid>
    </Section>
  );
}
