import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { Table } from "@/components/ui/Table";
import { designEvolution } from "@/content/system";

const TITLE_ID = "design-evolution-title";
const [, studyLabel, prototypeLabel] = designEvolution.columns;

/**
 * The build story first: the three problems the team solved, side by side from
 * 1024 px like the Overview's problem section (each has an id other pages link to).
 * Then the Week 8 design study next to the built prototype, a neutral comparison
 * that labels the study as such: three columns from 640 px, stacked below that.
 */
export function DesignEvolutionSection() {
  return (
    <Section id="design-evolution" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={designEvolution.heading}
        intro={<p>{designEvolution.intro}</p>}
        bodyStart="right"
      />

      <div className="mt-12 lg:mt-16">
        <h3 className="font-display text-h3">
          {designEvolution.challengesHeading}
        </h3>
        <RevealGroup className="mt-8">
          <ol className="grid gap-y-8 lg:grid-cols-3 lg:gap-x-6">
            {designEvolution.challenges.map((challenge, i) => (
              <li key={challenge.id} id={challenge.id}>
                <RevealItem index={i} className="pt-6 rule-t">
                  <h4 className="text-body-lg font-semibold">
                    {challenge.title}
                  </h4>
                  <dl className="mt-3 flex flex-col gap-3">
                    <div>
                      <dt className="text-small text-paint-worn">
                        {designEvolution.challengeLabels.problem}
                      </dt>
                      <dd>{challenge.problem}</dd>
                    </div>
                    <div>
                      <dt className="text-small text-paint-worn">
                        {designEvolution.challengeLabels.solution}
                      </dt>
                      <dd>{challenge.solution}</dd>
                    </div>
                  </dl>
                </RevealItem>
              </li>
            ))}
          </ol>
        </RevealGroup>
      </div>

      <Reveal className="mt-16 lg:mt-24">
        <Table
          caption={designEvolution.caption}
          columns={designEvolution.columns}
          columnClassNames={["w-[22%] lg:w-[18%]", "", ""]}
          className="hidden sm:table"
          rows={designEvolution.rows.map((row) => [
            row.aspect,
            row.study,
            row.prototype,
          ])}
        />
        <div className="sm:hidden">
          <p className="pb-4 text-small text-paint-worn">
            {designEvolution.caption}
          </p>
          {designEvolution.rows.map((row) => (
            <div key={row.aspect} className="py-5 rule-t">
              <h3 className="font-semibold">{row.aspect}</h3>
              <dl className="mt-3 flex flex-col gap-3">
                <div>
                  <dt className="text-small text-paint-worn">{studyLabel}</dt>
                  <dd className="tabular-nums">{row.study}</dd>
                </div>
                <div>
                  <dt className="text-small text-paint-worn">
                    {prototypeLabel}
                  </dt>
                  <dd className="tabular-nums">{row.prototype}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        <Grid className="mt-16 lg:mt-20">
          <div className={SPAN.bodyRight}>
            <h3 className="font-display text-h3">
              {designEvolution.fullScaleHeading}
            </h3>
            <ul className="mt-6 text-body-lg">
              {designEvolution.fullScale.map((item) => (
                <li key={item} className="py-3 rule-t last:rule-b">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Grid>
      </Reveal>
    </Section>
  );
}
