import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { Table } from "@/components/ui/Table";
import {
  architecture,
  pinMap,
  safety,
  timingReference,
  timingRuns,
} from "@/content/system";

const TABLE_RIGHT = "col-span-full lg:col-span-8 lg:col-start-5";

/** Splits prose so every listed firmware identifier is set in `<code>`. */
function withCode(text: string, identifiers: readonly string[]): ReactNode[] {
  const escaped = identifiers.map((id) =>
    id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const parts = text.split(new RegExp(`(${escaped.join("|")})`));
  // split() with one capture group puts the matches at the odd indices.
  return parts.map((part, i) =>
    i % 2 === 1 ? <code key={i}>{part}</code> : part,
  );
}

/** Every timing constant, with its firmware name where it has one. */
export function TimingReferenceSection() {
  const titleId = "timing-reference-title";
  return (
    <Section id="timing-reference" labelledBy={titleId}>
      <SectionHeader id={titleId} title={timingReference.heading} />
      <Reveal>
        <Grid className="mt-12 lg:mt-16">
          <div className={TABLE_RIGHT}>
            <Table
              caption={timingReference.caption}
              columns={timingReference.columns}
              columnClassNames={["w-[40%]", "w-[26%]", ""]}
              rows={timingReference.rows.map((row) => [
                <>
                  {row.label}
                  {row.note ? (
                    <span className="block font-normal text-paint-worn">
                      {row.note}
                    </span>
                  ) : null}
                </>,
                row.value,
                row.code ? (
                  <code>{row.code}</code>
                ) : (
                  <span className="text-paint-worn">
                    {timingReference.noCodeName}
                  </span>
                ),
              ])}
            />
          </div>
        </Grid>
      </Reveal>
    </Section>
  );
}

/** Why inputs are live while listening and ignored during the crossing sequence. */
export function TimingRunsSection() {
  const titleId = "timing-runs-title";
  return (
    <Section id="timing-runs" labelledBy={titleId}>
      <SectionHeader
        id={titleId}
        title={timingRuns.heading}
        intro={
          <div className="flex flex-col gap-6">
            {timingRuns.paragraphs.map((paragraph) => (
              <p key={paragraph}>{withCode(paragraph, timingRuns.code)}</p>
            ))}
          </div>
        }
        bodyStart="left"
      />
    </Section>
  );
}

const boardName = {
  A: architecture.lanes.unitA.title,
  B: architecture.lanes.unitB.title,
};

/** Every connection on both boards; unconfirmed pins are not guessed. */
export function PinMapSection() {
  const titleId = "pin-map-title";
  return (
    <Section id="pin-map" labelledBy={titleId}>
      <SectionHeader id={titleId} title={pinMap.heading} />
      <Reveal>
        <Grid className="mt-12 lg:mt-16">
          <div className={TABLE_RIGHT}>
            <Table
              caption={pinMap.caption}
              columns={pinMap.columns}
              columnClassNames={[
                "w-[22%] sm:w-[18%]",
                "w-[22%] sm:w-[16%]",
                "",
                "",
              ]}
              rows={pinMap.rows.map((row) => [
                boardName[row.board],
                <code key="pin">{row.pin}</code>,
                row.part,
                <span key="note" className="text-paint-worn">
                  {row.note}
                </span>,
              ])}
            />
          </div>
        </Grid>
      </Reveal>
    </Section>
  );
}

/** The decisions behind the timings, as plain ruled lines. */
export function SafetySection() {
  const titleId = "safety-title";
  return (
    <Section id="safety" labelledBy={titleId}>
      <SectionHeader id={titleId} title={safety.heading} />
      <Reveal>
        <Grid className="mt-12 lg:mt-16">
          <ul className={`text-body-lg ${SPAN.bodyLeft}`}>
            {safety.items.map((item) => (
              <li key={item} className="py-5 rule-t last:rule-b">
                {item}
              </li>
            ))}
          </ul>
        </Grid>
      </Reveal>
    </Section>
  );
}
