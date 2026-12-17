"use client";

import { useEffect, useId, useRef, useState } from "react";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { Pictogram } from "@/components/ui/Pictogram";
import { conceptDemo, paces, type Pace } from "@/content/concept";
import { hero } from "@/content/home";
import {
  CONCEPT,
  MEASURING,
  conceptRunAt,
  conceptWalkSeconds,
  fixedWalkOutcome,
  type ConceptRunState,
} from "@/lib/concept/speedModel";
import { cn } from "@/lib/cn";
import { useInViewport } from "@/lib/hooks/useInViewport";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { TIMING } from "@/lib/signal/constants";
import { LedCountdown } from "./LedDigits";
import {
  PedestrianSignalHead,
  VehicleSignalHead,
  WetReflection,
  pedestrianLampColor,
  vehicleLampColor,
  type PedestrianLight,
  type VehicleLight,
} from "./SignalHeads";
import { SoundToggle, useBuzzer, useSoundToggle } from "./SoundToggle";

type Run = { pace: Pace; startedAt: number };

function lights(state: ConceptRunState | null): {
  vehicle: VehicleLight;
  pedestrian: PedestrianLight;
} {
  if (!state) return { vehicle: "green", pedestrian: "red" };
  if (state.phase === "yellow") return { vehicle: "yellow", pedestrian: "red" };
  if (state.phase === "walk") return { vehicle: "red", pedestrian: "green" };
  return { vehicle: "red", pedestrian: "red" };
}

/** The status sentence: it changes only when the run reaches a new step. */
function statusFor(pace: Pace, state: ConceptRunState): string {
  const { status } = conceptDemo;
  if (state.phase === "yellow") {
    if (!state.measured) return status.measuring;
    return state.walkS > CONCEPT.walkMinS
      ? status.measured(pace.speedMps, state.walkS)
      : status.measuredMinimum(pace.speedMps, state.walkS);
  }
  if (state.crossed && state.spareS !== null)
    return status.crossed(state.spareS);
  return status.walk(state.walkS);
}

/** The ghost note, once a fixed 7 s walk would have ended. Hidden when 7 s is enough. */
function ghostFor(pace: Pace, state: ConceptRunState): string | null {
  if (
    !state.fixedWalkOver ||
    conceptWalkSeconds(pace.speedMps) <= CONCEPT.walkMinS
  )
    return null;
  const outcome = fixedWalkOutcome(pace.speedMps);
  return outcome.kind === "short"
    ? conceptDemo.ghost.short(outcome.metres)
    : conceptDemo.ghost.spare(outcome.seconds);
}

/** Same buzzer as the Signal Lab: normal pattern, faster in the last 2 s of the walk. */
function buzzerFor(state: ConceptRunState | null) {
  if (state?.phase !== "walk" || state.remainingS === null)
    return { buzzer: null, buzzerOn: false };
  const urgent = state.remainingS * 1000 <= TIMING.urgentWindowMs;
  const buzzer = urgent ? TIMING.buzzer.urgent : TIMING.buzzer.normal;
  const elapsedMs = state.walkElapsedS * 1000;
  return { buzzer, buzzerOn: elapsedMs % buzzer.periodMs < buzzer.onMs };
}

/**
 * The hero demo of the team's concept: choose a walking pace, and the signal
 * gives that walker the time they need (design-study speed model, not the
 * prototype's firmware). Server-renders the idle state, complete without JS.
 */
export function HeroSignal() {
  const ref = useRef<HTMLDivElement>(null);
  const statusId = useId();
  const noteId = useId();
  const active = useInViewport(ref);
  const reducedMotion = usePrefersReducedMotion();
  const sound = useSoundToggle();
  const [run, setRun] = useState<Run | null>(null);
  const [now, setNow] = useState(0);

  const state = run
    ? conceptRunAt(run.pace.speedMps, Math.max(0, (now - run.startedAt) / 1000))
    : null;
  const running = state !== null && state.phase !== "done";
  const current = running ? state : null;

  // Frame loop only while a run is going and the hero is on screen; it catches up on return.
  useEffect(() => {
    if (!running || !active) return;
    let frame = requestAnimationFrame(function loop(t) {
      setNow(t);
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, active]);

  useBuzzer(buzzerFor(current), sound.enabled, active);

  function start(pace: Pace) {
    if (running) return;
    const t = performance.now();
    setNow(t);
    setRun({ pace, startedAt: t });
  }

  const { vehicle, pedestrian } = lights(current);
  const status =
    current && run ? statusFor(run.pace, current) : conceptDemo.status.idle;
  const ghost = current && run ? ghostFor(run.pace, current) : null;

  // Where the walker is, in metres from the curb. Reduced motion: whole-second steps.
  const elapsedS = run ? Math.max(0, (now - run.startedAt) / 1000) : 0;
  const shown =
    current && run
      ? reducedMotion
        ? conceptRunAt(run.pace.speedMps, Math.floor(elapsedS))
        : current
      : null;
  const walkerM = shown ? shown.positionM : -MEASURING.approachM;
  const ghostM =
    ghost && run
      ? Math.min(CONCEPT.crossingM, run.pace.speedMps * CONCEPT.walkMinS)
      : null;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={hero.liveSignalLabel}
      className="flex flex-col gap-6 [--lamp:2.5rem] sm:[--lamp:3rem] lg:[--lamp:3.25rem] xl:[--lamp:3.5rem]"
    >
      <div className="flex items-end justify-center gap-[calc(var(--lamp)*0.6)] lg:justify-start">
        <div className="flex flex-col items-center gap-3">
          <span className="text-small text-paint-worn">
            {hero.headLabels.vehicles}
          </span>
          <VehicleSignalHead state={vehicle} />
          <WetReflection
            colors={[vehicleLampColor[vehicle]]}
            className="-mt-2 h-12 w-[calc(var(--lamp)*2.2)] lg:h-16"
          />
        </div>
        <div className="flex flex-col items-center gap-3">
          <span className="text-small text-paint-worn">
            {hero.headLabels.pedestrians}
          </span>
          <div className="flex items-start gap-[calc(var(--lamp)*0.25)]">
            <PedestrianSignalHead state={pedestrian} />
            <LedCountdown value={current?.ledSeconds ?? null} />
          </div>
          <WetReflection
            colors={[pedestrianLampColor[pedestrian]]}
            className="-mt-2 h-12 w-[calc(var(--lamp)*3.6)] lg:h-16"
          />
        </div>
      </div>

      <CrossingStrip walkerM={walkerM} ghostM={ghostM} />

      <div className="flex flex-col gap-4">
        <h2 className="font-display text-h3">{conceptDemo.heading}</h2>
        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-3">
          {paces.map((pace) => {
            const isCurrent = running && run?.pace === pace;
            return (
              <button
                key={pace.speedMps}
                type="button"
                onClick={() => start(pace)}
                aria-label={conceptDemo.paceAccessibleName(pace)}
                aria-disabled={running || undefined}
                aria-describedby={running ? noteId : statusId}
                className={cn(
                  "flex min-h-16 flex-col items-start justify-center gap-0.5 rounded-control border px-3 py-2 text-left transition-[background-color,border-color,opacity] duration-200",
                  isCurrent ? "border-paint bg-paint/8" : "border-paint/35",
                  running
                    ? "cursor-not-allowed"
                    : "hover:border-paint hover:bg-paint/8",
                  running && !isCurrent && "opacity-45",
                )}
              >
                <span
                  className="font-display text-h3 leading-none tabular-nums"
                  aria-hidden="true"
                >
                  {conceptDemo.paceSpeed(pace)}
                </span>
                <span className="text-small text-paint-worn" aria-hidden="true">
                  {pace.pace}
                </span>
              </button>
            );
          })}
        </div>
        <p
          className={cn("text-small text-paint-worn", !running && "invisible")}
          id={noteId}
        >
          {conceptDemo.runningNote}
        </p>
        <p className="text-small text-paint-worn">{conceptDemo.context}</p>
      </div>

      <div className="flex items-start justify-between gap-4">
        <p
          id={statusId}
          role="status"
          aria-live="polite"
          className="min-h-[3em] max-w-[44ch] text-small text-paint"
        >
          <span>{status}</span>
          {ghost ? (
            <span className="block pt-1 text-paint-worn">{ghost}</span>
          ) : null}
        </p>
        <SoundToggle enabled={sound.enabled} onToggle={sound.toggle} />
      </div>

      <p className="max-w-[52ch] text-body text-paint-worn">
        {conceptDemo.honest.lead}{" "}
        <TransitionLink
          href={conceptDemo.honest.href}
          className="link-underline"
        >
          {conceptDemo.honest.linked}
        </TransitionLink>
      </p>
    </div>
  );
}

/** Strip layout in % of its width: the sidewalk, where the walker starts, the zebra, the far curb. */
const STRIP = { sidewalk: 24, start: 5, farCurb: 10 } as const;
const ZEBRA_PCT = 100 - STRIP.sidewalk - STRIP.farCurb;

/** Metres from the curb → % of the strip. The sidewalk and the zebra use their own scales. */
function stripPct(m: number): number {
  if (m <= 0) {
    return (
      STRIP.start +
      (STRIP.sidewalk - STRIP.start) * (1 + m / MEASURING.approachM)
    );
  }
  return STRIP.sidewalk + ZEBRA_PCT * (m / CONCEPT.crossingM);
}

/**
 * Decorative crossing, not to scale: the sidewalk with the two sensor markers just
 * before the curb, the zebra, the far curb, the walker and (once a fixed 7 s walk would
 * have ended) a faint ghost where the walker would have been. Moves by transform only.
 */
function CrossingStrip({
  walkerM,
  ghostM,
}: {
  walkerM: number;
  ghostM: number | null;
}) {
  return (
    <div aria-hidden="true" className="relative h-14 w-full overflow-hidden">
      {/* Sidewalks: lighter asphalt with a solid curb edge where they meet the zebra. */}
      <div
        className="absolute inset-y-0 left-0 border-r-[3px] border-curb bg-paint/10"
        style={{ width: `${STRIP.sidewalk}%` }}
      />
      <div
        className="absolute inset-y-0 bg-[repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-paint)_22%,transparent)_0_10px,transparent_10px_20px)]"
        style={{ left: `${STRIP.sidewalk}%`, width: `${ZEBRA_PCT}%` }}
      />
      <div
        className="absolute inset-y-0 right-0 border-l-[3px] border-curb bg-paint/10"
        style={{ width: `${STRIP.farCurb}%` }}
      />
      {MEASURING.markersBeforeCurbM.map((m) => (
        <span
          key={m}
          className="absolute inset-y-0 w-px bg-paint/70"
          style={{ left: `${stripPct(-m)}%` }}
        >
          <span className="absolute top-0 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-paint" />
        </span>
      ))}
      {ghostM !== null ? (
        <Walker pct={stripPct(ghostM)} className="opacity-30" />
      ) : null}
      <Walker pct={stripPct(walkerM)} />
    </div>
  );
}

/** The mover is as wide as the strip, so translating it by `pct` % carries the figure along. */
function Walker({ pct, className }: { pct: number; className?: string }) {
  return (
    <div
      className="absolute inset-0"
      style={{ transform: `translateX(${pct}%)` }}
    >
      <Pictogram
        figure="walking"
        className={cn(
          "absolute bottom-1 left-0 h-9 -translate-x-1/2 text-paint",
          className,
        )}
      />
    </div>
  );
}
