import type { Metadata } from "next";
import {
  PedestrianSignalHead,
  WetReflection,
} from "@/components/signal/SignalHeads";
import { TextLink } from "@/components/ui/Button";
import { Container, Grid } from "@/components/ui/Container";
import { notFoundCopy } from "@/content/site";

export const metadata: Metadata = { title: notFoundCopy.title };

/** Unknown route: the pedestrian signal shows the red standing figure. The footer is the far curb. */
export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="flex min-h-[85svh] items-center pt-[calc(var(--header-h)+clamp(48px,8vw,128px))] pb-[clamp(72px,12vw,200px)]"
    >
      <Container>
        <Grid className="items-center gap-y-12">
          <div className="col-span-full sm:col-span-3 lg:col-span-3">
            <div className="inline-flex flex-col items-center [--lamp:5rem] lg:[--lamp:7rem]">
              <PedestrianSignalHead state="red" />
              <WetReflection
                colors={["stop"]}
                className="mt-2 w-[calc(var(--lamp)*2)]"
              />
            </div>
          </div>
          <div className="col-span-full sm:col-span-5 lg:col-span-8 lg:col-start-5">
            <h1 id="not-found-title" className="font-display text-display-2">
              {notFoundCopy.title}
            </h1>
            <p className="mt-10">
              <TextLink href={notFoundCopy.back.href} className="text-body-lg">
                {notFoundCopy.back.label}
              </TextLink>
            </p>
          </div>
        </Grid>
      </Container>
    </section>
  );
}
