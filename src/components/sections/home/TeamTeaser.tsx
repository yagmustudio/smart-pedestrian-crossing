import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { teamTeaser } from "@/content/home";
import { disciplines, membersOf } from "@/content/team";
import { cn } from "@/lib/cn";

const TITLE_ID = "team-teaser-title";

/** G. Team teaser: one lane per discipline in poster order, names in each lane. */
export function TeamTeaser() {
  return (
    <Section id="team-teaser" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={teamTeaser.heading}
        bodyStart="right"
      />
      <Grid className="mt-16 lg:mt-24">
        <RevealGroup className={cn(SPAN.headline)}>
          <ul className="lane-t">
            {disciplines.map((discipline, i) => (
              <li key={discipline.id} className="lane-b">
                <RevealItem
                  index={i}
                  className="grid gap-y-1 py-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-x-6"
                >
                  <span className="text-small text-paint-worn">
                    {discipline.name}
                  </span>
                  <span>
                    {membersOf(discipline.id).map((member, j, list) => (
                      <span key={member.name}>
                        <span lang={member.lang}>{member.name}</span>
                        {j < list.length - 1 ? ", " : null}
                      </span>
                    ))}
                  </span>
                </RevealItem>
              </li>
            ))}
          </ul>
        </RevealGroup>
        <p className={cn("mt-10 text-body-lg", SPAN.bodyLeft)}>
          <TextLink href={teamTeaser.link.href}>
            {teamTeaser.link.label}
          </TextLink>
        </p>
      </Grid>
    </Section>
  );
}
