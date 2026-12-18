import { Fragment, type ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { Section, SectionHeader } from "@/components/ui/Section";
import { Table } from "@/components/ui/Table";
import { hardware } from "@/content/prototype";

const TITLE_ID = "hardware-title";

/** Firmware identifiers that appear in the notes; they are set in <code>. */
const IDENTIFIER = /\b(INPUT_PULLUP|D4|D5|D7|D8)\b/;

/** Splits a note on the identifiers so they render as code; the wording stays as written. */
function withCode(text: string): ReactNode {
  return text.split(IDENTIFIER).map((part, i) =>
    // split() with a capture group puts the matches at odd indexes.
    i % 2 === 1 ? (
      <code key={i}>{part}</code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** What's inside: the parts list as a reference table. */
export function HardwareSection() {
  return (
    <Section id="hardware" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={hardware.heading} />
      <Grid className="mt-10 lg:mt-14">
        <Reveal className="col-span-full lg:col-span-9 lg:col-start-4">
          <Table
            caption={hardware.caption}
            hideCaption
            columns={hardware.columns}
            columnClassNames={["w-[34%] sm:w-[30%]", "w-12 sm:w-16"]}
            rows={hardware.rows.map((row) => [
              row.part,
              row.qty ?? (
                <>
                  <span aria-hidden="true">{hardware.qtyNone.visible}</span>
                  <span className="sr-only">{hardware.qtyNone.label}</span>
                </>
              ),
              withCode(row.notes),
            ])}
          />
        </Reveal>
      </Grid>
    </Section>
  );
}
