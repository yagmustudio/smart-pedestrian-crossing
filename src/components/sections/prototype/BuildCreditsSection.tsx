import { Fragment } from "react";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { buildCredits } from "@/content/prototype";
import { memberByName } from "@/content/team";

const TITLE_ID = "build-credits-title";

const listFormat = new Intl.ListFormat("en-GB", {
  style: "long",
  type: "conjunction",
});

/** "A, B and C" with every name in its own span, so Turkish names carry lang="tr". */
function Names({ names }: { names: string[] }) {
  return listFormat.formatToParts(names).map((part, i) =>
    part.type === "element" ? (
      <span key={i} lang={memberByName(part.value)?.lang}>
        {part.value}
      </span>
    ) : (
      <Fragment key={i}>{part.value}</Fragment>
    ),
  );
}

/** Who built it: each task, the people who led it, and who helped. */
export function BuildCreditsSection() {
  return (
    <Section id="build-credits" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={buildCredits.heading} />
      <Grid className="mt-10 lg:mt-14">
        <RevealGroup className={SPAN.bodyLeft}>
          <dl>
            {buildCredits.items.map((credit, i) => (
              <RevealItem
                key={credit.task}
                index={i}
                className="grid gap-1 py-5 rule-t last:rule-b sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6"
              >
                <dt className="text-paint-worn">{credit.task}</dt>
                <dd>
                  <Names names={credit.lead} />
                  {credit.support ? (
                    <span className="text-paint-worn">
                      {`, ${credit.support.label} `}
                      <Names names={credit.support.names} />
                    </span>
                  ) : null}
                </dd>
              </RevealItem>
            ))}
          </dl>
        </RevealGroup>
      </Grid>
    </Section>
  );
}
