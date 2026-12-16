import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Table } from "@/components/ui/Table";
import { demandScore } from "@/content/system";

const TITLE_ID = "demand-score-title";

/** Operators sit a step back from the quantities they join. */
function Op({ children }: { children: ReactNode }) {
  return <span className="mx-[0.25em] text-paint-worn">{children}</span>;
}

/** Mirrors calculatePedGreenDuration(): the formula, its inputs and its outcomes. */
export function DemandScoreSection() {
  const { formula } = demandScore;
  return (
    <Section id="demand-score" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={demandScore.heading}
        intro={<p>{demandScore.intro}</p>}
        bodyStart="right"
      />
      <Reveal>
        <Grid className="mt-14 gap-y-16 lg:mt-20 lg:gap-y-20">
          <div className="col-span-full lg:col-span-8">
            <Table
              caption={demandScore.sourcesCaption}
              columns={demandScore.sourceColumns}
              columnClassNames={[
                "w-[38%] sm:w-[34%]",
                "w-[18%] sm:w-[14%]",
                "",
              ]}
              rows={demandScore.sources.map((s) => [
                s.source,
                <span key="points" className="font-semibold">
                  {s.points}
                </span>,
                <span key="note" className="text-paint-worn">
                  {s.note}
                </span>,
              ])}
            />
          </div>

          <div className="col-span-full lg:col-span-10">
            <p className="font-display text-h2 tabular-nums">
              <var className="not-italic">{formula.lhs}</var>
              <Op>=</Op>
              <span className="whitespace-nowrap">{formula.base}</span>
              <Op>+</Op>
              <span className="whitespace-nowrap">{formula.perPoint}</span>
              <Op>×</Op>
              <var className="not-italic">{formula.variable}</var>
            </p>
            <p className="mt-4 text-body-lg text-paint-worn">{formula.limit}</p>
          </div>

          <div className="col-span-full sm:col-span-5 lg:col-span-5">
            <Table
              caption={demandScore.tableCaption}
              columns={demandScore.tableColumns}
              rows={demandScore.table.map((row) => [row.score, row.walk])}
            />
          </div>
          <div className="col-span-full flex flex-col gap-6 text-body-lg lg:col-span-6 lg:col-start-7">
            <p>{demandScore.example}</p>
            <p className="text-paint-worn">{demandScore.minGreen}</p>
          </div>
        </Grid>
      </Reveal>
    </Section>
  );
}
