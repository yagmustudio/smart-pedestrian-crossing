"use client";

import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { phases, timingDiagram } from "@/content/home";
import { cn } from "@/lib/cn";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { EXAMPLE_SCORE, TIMING } from "@/lib/signal/constants";
import { walkDurationMs } from "@/lib/signal/engine";
import { buzzerTickOffsets } from "./buzzerTicks";
import { LedCountdown } from "./LedDigits";
import { PedestrianSignalHead, VehicleSignalHead } from "./SignalHeads";

const PIN_QUERY =
  "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const STEPS = phases.steps;
const WALK_INDEX = STEPS.findIndex((step) => step.id === "walk");
const RESET_INDEX = STEPS.findIndex((step) => step.id === "reset");
const WALK_MS = walkDurationMs(EXAMPLE_SCORE);
const TICKS = buzzerTickOffsets(WALK_MS);
/** Score at which the walk reaches its maximum; the meter has one segment per point. */
const METER_POINTS =
  (TIMING.walkMaxMs - TIMING.walkBaseMs) / TIMING.walkPerPointMs;
/** Scroll distance per phase, as a share of the viewport height. */
const SCROLL_PER_PHASE = 0.8;
/** Point inside the Collect phase where the example button press lands. */
const PRESS_AT = 0.4;

type View = {
  index: number;
  score: number;
  led: number | null;
  ticksPassed: number;
};

/** What the stage shows at timeline time `time` (one time unit per phase label). */
function viewAt(time: number): View {
  const index = Math.min(STEPS.length - 1, Math.max(0, Math.floor(time)));
  const local = time - index;
  const walking = index === WALK_INDEX;
  const elapsedMs = walking ? local * WALK_MS : 0;
  let score: number = EXAMPLE_SCORE;
  if (index === 0 && local < PRESS_AT) score = 0;
  if (index >= RESET_INDEX) score = 0;
  return {
    index,
    score,
    led: walking ? Math.ceil((WALK_MS - elapsedMs) / 1000) : null,
    ticksPassed: walking ? TICKS.filter((t) => t <= elapsedMs).length : 0,
  };
}

/**
 * E. One crossing, six phases. Desktop with motion: a pinned stage whose
 * signal heads follow ONE scrubbed GSAP timeline with a label per phase; lamps
 * switch instantly at the label boundaries. Everywhere else the server-rendered
 * `stacked` list stays (useMediaQuery is false on the server, so no mismatch).
 */
export function PhaseSequence({ stacked }: { stacked: ReactNode }) {
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();
  return desktop && !reducedMotion ? <PinnedPhases /> : stacked;
}

function PinnedPhases() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [view, setView] = useState<View>(() => viewAt(0));
  const lenis = useLenis();

  // Lenis moves the page itself, so ScrollTrigger has to hear about every scroll.
  useEffect(() => {
    if (!lenis) return;
    lenis.on("scroll", ScrollTrigger.update);
    return () => lenis.off("scroll", ScrollTrigger.update);
  }, [lenis]);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const track = trackRef.current;
      if (!stage || !track) return;
      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        const panelHeight = () =>
          track.firstElementChild?.getBoundingClientRect().height ?? 0;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            pin: stage,
            start: "top top",
            end: () =>
              `+=${window.innerHeight * SCROLL_PER_PHASE * STEPS.length}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const next = viewAt(tl.time());
            // Only re-render when something visible changed (lamps, score, LED, ticks).
            setView((cur) =>
              cur.index === next.index &&
              cur.score === next.score &&
              cur.led === next.led &&
              cur.ticksPassed === next.ticksPassed
                ? cur
                : next,
            );
          },
        });
        STEPS.forEach((step, i) => tl.addLabel(step.id, i));
        // Keeps the timeline exactly one unit per phase long.
        tl.to({}, { duration: STEPS.length }, 0);
        // The active panel sits in the middle of the stage for its whole label.
        tl.fromTo(
          track,
          { y: 0 },
          {
            y: () => -(STEPS.length - 1) * panelHeight(),
            duration: STEPS.length - 1,
          },
          0.5,
        );
      });
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: scopeRef },
  );

  // viewAt() clamps the index to the steps, so this lookup always finds one.
  const step = STEPS[view.index];
  if (!step) return null;

  return (
    <div ref={scopeRef}>
      <div
        ref={stageRef}
        className="grid h-svh grid-cols-12 gap-6 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="col-span-5 flex flex-col justify-center gap-10 pt-(--header-h) [--lamp:3.5rem] xl:[--lamp:4rem]"
        >
          <div className="flex items-start gap-[calc(var(--lamp)*0.6)]">
            <VehicleSignalHead state={step.lamps.vehicle} />
            <div className="flex items-start gap-[calc(var(--lamp)*0.25)]">
              <PedestrianSignalHead state={step.lamps.pedestrian} />
              <LedCountdown value={view.led} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-small text-paint-worn">
              {timingDiagram.rows.buzzer}
            </span>
            <div className="relative h-4 w-full max-w-[22rem]">
              {TICKS.map((t, i) => (
                <span
                  key={t}
                  className={cn(
                    "absolute top-0 h-full w-px",
                    i < view.ticksPassed ? "bg-paint" : "bg-paint/20",
                  )}
                  style={{ left: `${(t / WALK_MS) * 100}%` }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-small text-paint-worn">
              {phases.demandLabel}{" "}
              <span className="text-paint tabular-nums">{view.score}</span>
            </span>
            <div className="flex w-full max-w-[22rem] gap-1">
              {Array.from({ length: METER_POINTS }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2 flex-1",
                    i < view.score ? "bg-paint" : "bg-paint/15",
                  )}
                />
              ))}
            </div>
          </div>

          <p className="flex items-baseline gap-4">
            <span className="font-display text-h3 text-paint-worn tabular-nums">
              {String(view.index + 1).padStart(2, "0")}
            </span>
            <span className="font-display text-h2">{step.title}</span>
          </p>
        </div>

        <div className="relative col-span-6 col-start-7">
          <ol ref={trackRef} className="absolute inset-x-0 top-[25svh]">
            {STEPS.map((panel, i) => (
              <li
                key={panel.id}
                className={cn(
                  "flex h-[50svh] flex-col justify-center transition-opacity duration-300 ease-arrive",
                  i === view.index ? "opacity-100" : "opacity-35",
                )}
              >
                <p className="flex items-baseline gap-4">
                  <span className="font-display text-h3 text-paint-worn tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {panel.timing ? (
                    <span className="text-small text-paint-worn tabular-nums">
                      {panel.timing}
                    </span>
                  ) : null}
                </p>
                <h3 className="mt-2 font-display text-h3">{panel.title}</h3>
                <p className="mt-3 max-w-[52ch] text-body-lg text-paint-worn">
                  {panel.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
