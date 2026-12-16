import { RevealText } from "@/components/motion/RevealText";
import { Container, Grid } from "./Container";
import { SPAN } from "./Section";

/** Page H1 with the word-mask reveal and a lead paragraph. */
export function PageHeader({ title, lead }: { title: string; lead: string }) {
  return (
    <header className="pt-[calc(var(--header-h)+clamp(64px,10vw,160px))] pb-[clamp(48px,6vw,96px)]">
      <Container>
        <Grid className="gap-y-8 lg:gap-y-12">
          <RevealText
            as="h1"
            immediate
            text={title}
            className={`font-display text-display-2 ${SPAN.headline}`}
          />
          <p className={`text-body-lg text-paint-worn ${SPAN.bodyRight}`}>
            {lead}
          </p>
        </Grid>
      </Container>
    </header>
  );
}
