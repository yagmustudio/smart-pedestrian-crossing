import { HeroSignal } from "@/components/signal/HeroSignal";
import { TextLink } from "@/components/ui/Button";
import { DefinitionList } from "@/components/ui/DefinitionList";
import { hero } from "@/content/home";
import { HeroStage } from "./HeroStage";

const TITLE_ID = "hero-title";
const LINE_DELAY_MS = 50;

/** The curb at night: title, lead, course block and the live signal. */
export function HeroSection() {
  return (
    <HeroStage
      labelledBy={TITLE_ID}
      title={
        <>
          {/* CSS-only line reveal: runs before hydration and never delays LCP. */}
          <h1 id={TITLE_ID} className="font-display text-display-1">
            {hero.title.map((line, i) => (
              <span
                key={line}
                className="-mb-[0.1em] block overflow-hidden pb-[0.1em]"
              >
                <span
                  className="block motion-safe:animate-hero-line"
                  style={{ animationDelay: `${i * LINE_DELAY_MS}ms` }}
                >
                  {/* Trailing space keeps the accessible name "Smart Pedestrian Crossing". */}
                  {i < hero.title.length - 1 ? `${line} ` : line}
                </span>
              </span>
            ))}
          </h1>
          <p className="mt-8 max-w-[52ch] text-body-lg text-paint-worn lg:mt-10">
            {hero.lead}
          </p>
        </>
      }
      signal={<HeroSignal />}
      details={
        <div className="flex flex-col gap-8">
          <DefinitionList items={hero.facts} className="text-small" />
          <p>
            <TextLink href={hero.cta.href} className="text-body-lg">
              {hero.cta.label}
            </TextLink>
          </p>
        </div>
      }
    />
  );
}
