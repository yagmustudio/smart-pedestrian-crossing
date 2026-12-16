import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { formatDate } from "@/content/site";
import { timeline } from "@/content/timeline";
import { cn } from "@/lib/cn";

const TITLE_ID = "timeline-title";

const DAY_MS = 86_400_000;
const times = timeline.milestones.map((m) => Date.parse(m.date));
const first = times[0] ?? 0;
const span = Math.max((times[times.length - 1] ?? first) - first, DAY_MS);

/**
 * Milestones on a lane line. Below 1024 px: a vertical list. From 1024 px: a
 * horizontal track where each dot sits at (date − first) / (last − first).
 *
 * Desktop labels alternate above and below the track so neighbouring dates
 * (3 and 10 November) never share a side; the last label hangs left of its dot.
 * Label width is capped at 28 % of the track so labels on the same side cannot
 * meet at any width (the closest same-side pair is 0.39 → 1.0 apart).
 */
export function TimelineSection() {
  const lastIndex = timeline.milestones.length - 1;
  return (
    <Section id="timeline" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={timeline.heading} bodyStart="right" />
      <Reveal className="mt-14 lg:mt-20">
        <ol className="lane-l lg:grid lg:grid-cols-1 lg:grid-rows-[auto_2.5rem_auto] lg:bg-none lg:before:col-start-1 lg:before:row-start-2 lg:before:h-px lg:before:self-center lg:before:lane-t lg:before:content-['']">
          {timeline.milestones.map((milestone, i) => {
            const x = ((times[i] ?? first) - first) / span;
            const above = i % 2 === 0;
            const end = i === lastIndex;
            return (
              <li
                key={milestone.date}
                style={{ "--x": x } as CSSProperties}
                className="relative pb-12 pl-8 last:pb-0 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:grid lg:grid-rows-subgrid lg:p-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-[0.4rem] left-0 size-3 -translate-x-1/2 rounded-full bg-paint lg:static lg:row-start-2 lg:ml-[calc(var(--x)*100%)] lg:self-center"
                />
                <div
                  className={cn(
                    "max-w-[52ch] lg:w-[min(18rem,28%)] lg:max-w-none lg:border-paint/30",
                    above
                      ? "lg:row-start-1 lg:self-end lg:pb-3"
                      : "lg:row-start-3 lg:self-start lg:pt-3",
                    end
                      ? "lg:mr-[calc((1_-_var(--x))*100%)] lg:justify-self-end lg:border-r lg:pr-4 lg:text-right"
                      : "lg:ml-[calc(var(--x)*100%)] lg:border-l lg:pl-4",
                  )}
                >
                  <time
                    dateTime={milestone.date}
                    className="text-small text-paint-worn tabular-nums"
                  >
                    {formatDate(milestone.date)}
                  </time>
                  <h3 className="mt-1 text-body-lg font-bold">
                    {milestone.title}
                  </h3>
                  <p className="mt-1 text-small text-paint-worn">
                    {milestone.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </Section>
  );
}
