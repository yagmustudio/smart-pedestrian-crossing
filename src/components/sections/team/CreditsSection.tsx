import { Container, Grid } from "@/components/ui/Container";
import { SPAN } from "@/components/ui/Section";
import { creditsCopy, memberByName } from "@/content/team";

const TITLE_ID = "credits-title";

/**
 * Website credit. A quiet coda to the section above, so it keeps only the
 * bottom half of the standard section padding.
 */
export function CreditsSection({ bodyStart }: { bodyStart: "left" | "right" }) {
  return (
    <section
      id="credits"
      aria-labelledby={TITLE_ID}
      className="pb-[clamp(72px,12vw,200px)]"
    >
      <Container>
        <Grid className="gap-y-4">
          <h2 id={TITLE_ID} className={`font-display text-h3 ${SPAN.headline}`}>
            {creditsCopy.heading}
          </h2>
          <p
            className={`text-body-lg ${bodyStart === "left" ? SPAN.bodyLeft : SPAN.bodyRight}`}
          >
            <span className="text-paint-worn">{creditsCopy.label}</span>{" "}
            <span
              lang={memberByName(creditsCopy.name)?.lang}
              className="font-semibold"
            >
              {creditsCopy.name}
            </span>
          </p>
        </Grid>
      </Container>
    </section>
  );
}
