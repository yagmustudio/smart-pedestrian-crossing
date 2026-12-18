import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { Table } from "@/components/ui/Table";
import { designEvolution } from "@/content/system";

const TITLE_ID = "design-evolution-title";
const [, studyLabel, prototypeLabel] = designEvolution.columns;

/**
 * The Week 8 design study next to the built prototype. A neutral comparison:
 * the study is labelled as such and never presented as a prototype feature.
 * Three columns from 640 px; below that each aspect stacks its two answers.
 * Then the problems the build had to solve, each with an id other pages link to.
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
      <Reveal className="mt-12 lg:mt-16">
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
          <div className={SPAN.bodyLeft}>
            <h3 className="font-display text-h3">
              {designEvolution.challengesHeading}
            </h3>
            <ol className="mt-6">
              {designEvolution.challenges.map((challenge) => (
                <li
                  key={challenge.id}
                  id={challenge.id}
                  className="py-5 rule-t last:rule-b"
                >
                  <h4 className="font-semibold">{challenge.title}</h4>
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
                </li>
              ))}
            </ol>
          </div>
        </Grid>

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
