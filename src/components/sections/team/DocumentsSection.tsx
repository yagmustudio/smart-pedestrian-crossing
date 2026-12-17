import { existsSync } from "node:fs";
import { join } from "node:path";
import { Download } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Grid } from "@/components/ui/Container";
import { SPAN, Section, SectionHeader } from "@/components/ui/Section";
import { site } from "@/content/site";
import { documentsCopy } from "@/content/team";

const TITLE_ID = "documents-title";

/**
 * Documents listed in `site.documents` that are actually present in /public,
 * checked at build time so a missing file never becomes a broken link. With
 * none, the section does not render at all.
 */
export function availableDocuments() {
  return site.documents.filter((doc) =>
    existsSync(join(process.cwd(), "public", doc.href.replace(/^\//, ""))),
  );
}

export function DocumentsSection({
  bodyStart,
}: {
  bodyStart: "left" | "right";
}) {
  const documents = availableDocuments();
  if (documents.length === 0) return null;

  return (
    <Section id="documents" labelledBy={TITLE_ID}>
      <SectionHeader
        id={TITLE_ID}
        title={documentsCopy.heading}
        bodyStart={bodyStart}
      />
      <Grid className="mt-10 lg:mt-14">
        <Reveal
          className={bodyStart === "left" ? SPAN.bodyLeft : SPAN.bodyRight}
        >
          <ul className="rule-b">
            {documents.map((doc) => (
              <li key={doc.href} className="rule-t">
                <a
                  href={doc.href}
                  download
                  className="inline-flex min-h-11 items-center gap-2 py-3 font-semibold link-underline"
                >
                  <Download aria-hidden="true" className="size-4 shrink-0" />
                  {documentsCopy.download(doc.label)}
                </a>
                {doc.sizeLabel ? (
                  <span className="ml-3 text-small text-paint-worn">
                    {doc.sizeLabel}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Reveal>
      </Grid>
    </Section>
  );
}
