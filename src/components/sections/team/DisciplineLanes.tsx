import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { disciplines, lanesCopy, membersOf, type Member } from "@/content/team";

const TITLE_ID = "lanes-title";

type Lane = {
  key: string;
  name: string;
  responsibility: string;
  members: Member[];
};

/** Seven discipline lanes in poster order, then the lane everyone shared. */
const lanes: Lane[] = [
  ...disciplines.map((d) => ({
    key: d.id,
    name: d.name,
    responsibility: d.responsibility,
    members: membersOf(d.id),
  })),
  { key: "shared", ...lanesCopy.shared, members: [] },
];

/**
 * The team as a road: each discipline is a lane, separated by dashed lane
 * markings. The markings stay put; only the lane contents arrive.
 */
export function DisciplineLanes() {
  return (
    <Section id="disciplines" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={lanesCopy.heading} />
      {/* "some": on small phones the whole block is taller than four screens. */}
      <RevealGroup amount="some" className="mt-14 lg:mt-20">
        <ul className="lane-b">
          {lanes.map((lane, i) => (
            <li key={lane.key} className="lane-t">
              <RevealItem index={i} className="grid-page gap-y-6 py-8 lg:py-12">
                <div className="col-span-full sm:col-span-3 lg:col-span-4">
                  <h3 className="font-display text-h3">{lane.name}</h3>
                  <p className="mt-2 text-paint-worn">{lane.responsibility}</p>
                </div>
                {lane.members.length > 0 ? (
                  <ul className="col-span-full grid gap-x-6 gap-y-6 sm:col-span-5 sm:col-start-4 lg:col-span-7 lg:col-start-6 lg:grid-cols-2">
                    {lane.members.map((member) => (
                      <li key={member.name}>
                        <p
                          lang={member.lang}
                          className="text-body-lg font-semibold"
                        >
                          {member.name}
                        </p>
                        {member.leader ? (
                          <p className="text-small font-semibold">
                            {lanesCopy.leaderLabel}
                          </p>
                        ) : null}
                        <p className="mt-1 text-paint-worn">
                          {member.contribution}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </RevealItem>
            </li>
          ))}
        </ul>
      </RevealGroup>
    </Section>
  );
}
