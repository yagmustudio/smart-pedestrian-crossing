"use client";

import { m } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { EASE } from "@/components/motion/easing";
import { Button } from "@/components/ui/Button";
import { describeEvent, phaseLabel } from "@/content/signal";
import { signalLabCopy } from "@/content/system";
import { cn } from "@/lib/cn";
import { useInViewport } from "@/lib/hooks/useInViewport";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { TIMING } from "@/lib/signal/constants";
import {
  phaseDurationMs,
  walkDurationMs,
  type InputSource,
  type Phase,
  type SignalLogEntry,
  type SignalState,
} from "@/lib/signal/engine";
import { formatSeconds } from "@/lib/signal/format";
import { LIGHT, type LampColor } from "./Lamp";
import { LedCountdown } from "./LedDigits";
import {
  PedestrianSignalHead,
  VehicleSignalHead,
  WetReflection,
  pedestrianLampColor,
  vehicleLampColor,
} from "./SignalHeads";
import { SoundToggle, useBuzzer, useSoundToggle } from "./SoundToggle";
import { statusMessage } from "./status";
import { useSignalEngine } from "./useSignalEngine";

const LOG_SIZE = 8;
const WIRE_PULSE_S = 0.6;

const { controls, readouts } = signalLabCopy;

/** Visual disabled state for inputs that stay focusable (aria-disabled, not disabled). */
const INPUT_DISABLED =
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:hover:border-current/45 aria-disabled:hover:bg-transparent";

const SUBHEADING = "text-small font-semibold text-paint-worn";

/**
 * The Signal Lab: the real engine with every input exposed, readouts, the
 * current cycle and an event log. The simulation clock starts at 0 when the
 * Lab first comes on screen, and firmware boot counts as the end of a cycle,
 * so vehicles get the minimum green first, exactly as on the prototype.
 */
export function SignalLab() {
  const ref = useRef<HTMLDivElement>(null);
  const statusId = useId();
  const noteId = useId();
  const active = useInViewport(ref);
  const { state, now, outputs, input, reset } = useSignalEngine({ active });
  const sound = useSoundToggle();
  useBuzzer(outputs.buzzer, sound.enabled, active);
  const reduced = usePrefersReducedMotion();
  const [wirePulses, setWirePulses] = useState(0);

  // Mirrors runCrossingSequence(): loop() does not read inputs until it returns.
  const running = state.phase !== "listening";

  const press = (source: InputSource) => {
    if (running) return;
    input(source);
    if (source === "gateB") setWirePulses((n) => n + 1);
  };

  const inputProps = {
    "aria-disabled": running || undefined,
    "aria-describedby": running ? noteId : undefined,
    className: INPUT_DISABLED,
  };

  const countdown =
    outputs.remainingMs === null ? null : Math.ceil(outputs.remainingMs / 1000);
  const walkMs =
    state.walkMs ?? (state.pending ? walkDurationMs(state.demandScore) : null);
  const phaseMs = phaseDurationMs(state);
  const remainingMs =
    phaseMs === null ? null : Math.max(0, state.phaseStartedAt + phaseMs - now);
  const greenMs = running
    ? null
    : TIMING.minVehicleGreenMs - outputs.minGreenRemainingMs;
  const log = state.log.slice(0, LOG_SIZE);

  return (
    <div ref={ref} className="flex flex-col gap-12 lg:gap-16">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-6">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <div className="flex items-end justify-center gap-[calc(var(--lamp)*0.6)] [--lamp:2.75rem] sm:[--lamp:3.25rem] lg:justify-start xl:[--lamp:4rem]">
            <div className="flex flex-col items-center gap-3">
              <span className="text-small text-paint-worn">
                {signalLabCopy.headLabels.vehicles}
              </span>
              <VehicleSignalHead state={outputs.vehicle} />
              <WetReflection
                colors={[vehicleLampColor[outputs.vehicle]]}
                className="-mt-2 h-14 w-[calc(var(--lamp)*2.2)] lg:h-20"
              />
            </div>
            <div className="flex flex-col items-center gap-3">
              <span className="text-small text-paint-worn">
                {signalLabCopy.headLabels.pedestrians}
              </span>
              <div className="flex items-start gap-[calc(var(--lamp)*0.25)]">
                <PedestrianSignalHead state={outputs.pedestrian} />
                <LedCountdown value={countdown} />
              </div>
              <WetReflection
                colors={[pedestrianLampColor[outputs.pedestrian]]}
                className="-mt-2 h-14 w-[calc(var(--lamp)*3.6)] lg:h-20"
              />
            </div>
          </div>
          <p
            id={statusId}
            role="status"
            aria-live="polite"
            className="min-h-[3em] max-w-[44ch] text-body-lg"
          >
            {statusMessage(state)}
          </p>
        </div>

        <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-8 lg:col-span-6 lg:col-start-7 lg:grid-cols-3">
          <Readout label={readouts.score}>{state.demandScore}</Readout>
          <Readout label={readouts.request}>
            {state.pending ? readouts.requestWaiting : readouts.requestNone}
          </Readout>
          <Readout label={readouts.walk}>
            {walkMs === null ? signalLabCopy.empty : formatSeconds(walkMs, 1)}
          </Readout>
          <Readout label={readouts.phase}>{phaseLabel[state.phase]}</Readout>
          <Readout label={readouts.remaining}>
            {remainingMs === null
              ? signalLabCopy.empty
              : formatSeconds(remainingMs, 1)}
          </Readout>
          <GreenReadout greenMs={greenMs} />
        </dl>
      </div>

      <CycleTimeline
        state={state}
        now={now}
        minGreenRemainingMs={outputs.minGreenRemainingMs}
      />

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-stretch">
          <Button {...inputProps} onClick={() => press("button")}>
            {controls.button}
          </Button>
          <Button {...inputProps} onClick={() => press("gateA")}>
            {controls.gateA}
          </Button>
          <Button
            {...inputProps}
            onClick={() => press("gateB")}
            className={cn(INPUT_DISABLED, "flex-col gap-1")}
          >
            <span>{controls.gateB}</span>
            <WireLine pulse={reduced ? 0 : wirePulses} />
          </Button>
          <Button onClick={reset}>{controls.reset}</Button>
          <SoundToggle
            enabled={sound.enabled}
            onToggle={sound.toggle}
            showLabel
            className="col-span-2 justify-self-start sm:col-span-1 sm:ml-auto"
          />
        </div>
        <p
          id={noteId}
          className={cn(
            "min-h-[3em] max-w-[60ch] text-small text-paint-worn",
            !running && "invisible",
          )}
        >
          {signalLabCopy.runningNote}
        </p>
      </div>

      <details className="rule-t lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center py-3 font-semibold">
          {signalLabCopy.logHeading}
        </summary>
        <EventLog entries={log} />
      </details>
      <div className="hidden pt-6 rule-t lg:block">
        <h3 className={SUBHEADING}>{signalLabCopy.logHeading}</h3>
        <EventLog entries={log} className="mt-4" />
      </div>
    </div>
  );
}

function Readout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pt-3 rule-t">
      <dt className="text-small text-paint-worn">{label}</dt>
      <dd className="mt-1 font-display text-h3 tabular-nums">{children}</dd>
    </div>
  );
}

/** Vehicle green so far against the minimum, as text and a progress bar. */
function GreenReadout({ greenMs }: { greenMs: number | null }) {
  const minMs = TIMING.minVehicleGreenMs;
  const text =
    greenMs === null
      ? signalLabCopy.empty
      : readouts.greenOf(formatSeconds(greenMs, 1), formatSeconds(minMs));
  const ratio = greenMs === null ? 0 : greenMs / minMs;
  return (
    <div className="col-span-2 pt-3 rule-t lg:col-span-1">
      <dt className="text-small text-paint-worn">{readouts.green}</dt>
      <dd className="mt-1">
        <span className="font-display text-h3 tabular-nums">{text}</span>
        <div
          role="progressbar"
          aria-label={readouts.green}
          aria-valuemin={0}
          aria-valuemax={minMs / 1000}
          aria-valuenow={greenMs === null ? 0 : Math.round(greenMs / 100) / 10}
          aria-valuetext={text}
          className="mt-3 h-1 overflow-hidden bg-paint/15"
        >
          <div
            className="h-full origin-left bg-paint"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
      </dd>
    </div>
  );
}

/** The mini D7 → D8 line on the Gate B control: one pulse per press. */
function WireLine({ pulse }: { pulse: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex items-center gap-2 font-normal text-paint-worn"
    >
      <span className="relative h-1.5 w-10 overflow-hidden">
        <span className="absolute inset-x-0 top-1/2 h-px bg-current opacity-60" />
        {pulse > 0 ? (
          <m.span
            key={pulse}
            className="absolute inset-0"
            initial={{ x: "0%", opacity: 0 }}
            animate={{ x: "85%", opacity: [0, 1, 1, 0] }}
            transition={{ duration: WIRE_PULSE_S, ease: EASE.switch }}
          >
            <span className="absolute top-0 left-0 size-1.5 rounded-full bg-paint" />
          </m.span>
        ) : null}
      </span>
      <code>{signalLabCopy.wireLabel}</code>
    </span>
  );
}

type Segment = { phase: Phase; ms: number; light: LampColor; duration: string };

/**
 * The current cycle as one strip: minimum green, yellow, walk, clearance.
 * Segment colours encode the signal state; the legend carries the same in text.
 * The playhead moves by transform only.
 */
function CycleTimeline({
  state,
  now,
  minGreenRemainingMs,
}: {
  state: SignalState;
  now: number;
  minGreenRemainingMs: number;
}) {
  const walkMs = state.walkMs ?? walkDurationMs(state.demandScore);
  const segments: Segment[] = [
    {
      phase: "listening",
      ms: TIMING.minVehicleGreenMs,
      light: "walk",
      duration: signalLabCopy.timelineMinGreen,
    },
    {
      phase: "yellow",
      ms: TIMING.vehicleYellowMs,
      light: "amber",
      duration: formatSeconds(TIMING.vehicleYellowMs),
    },
    {
      phase: "walk",
      ms: walkMs,
      light: "walk",
      duration: formatSeconds(walkMs),
    },
    {
      phase: "clearance",
      ms: TIMING.clearanceMs,
      light: "stop",
      duration: formatSeconds(TIMING.clearanceMs),
    },
  ];

  const totalMs = segments.reduce((sum, s) => sum + s.ms, 0);
  const index = segments.findIndex((s) => s.phase === state.phase);
  const current = segments[index];
  const beforeMs = segments.slice(0, index).reduce((sum, s) => sum + s.ms, 0);
  const elapsedMs =
    state.phase === "listening"
      ? TIMING.minVehicleGreenMs - minGreenRemainingMs
      : now - state.phaseStartedAt;
  const position =
    (beforeMs + Math.min(Math.max(0, elapsedMs), current?.ms ?? 0)) / totalMs;

  return (
    <div className="flex flex-col gap-4">
      <h3 className={SUBHEADING}>{signalLabCopy.timelineLabel}</h3>
      <div aria-hidden="true" className="relative overflow-hidden py-2">
        <div className="flex gap-0.5">
          {segments.map((s) => (
            <span
              key={s.phase}
              className={cn(
                "block h-2 basis-0 transition-opacity duration-[80ms]",
                s.phase === state.phase ? "opacity-100" : "opacity-30",
              )}
              style={{ flexGrow: s.ms, background: LIGHT[s.light] }}
            />
          ))}
        </div>
        <div
          className="absolute inset-0"
          style={{ transform: `translateX(${position * 100}%)` }}
        >
          <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-paint" />
        </div>
      </div>
      <ol className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {segments.map((s) => {
          const isCurrent = s.phase === state.phase;
          return (
            <li
              key={s.phase}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "flex items-baseline gap-2 text-small tabular-nums",
                isCurrent ? "font-semibold text-paint" : "text-paint-worn",
              )}
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-4 shrink-0 self-center"
                style={{ background: LIGHT[s.light] }}
              />
              <span>
                {phaseLabel[s.phase]} {s.duration}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Last events, newest first, timed from when the Lab started. */
function EventLog({
  entries,
  className,
}: {
  entries: SignalLogEntry[];
  className?: string;
}) {
  if (entries.length === 0) {
    return (
      <p className={cn("pb-4 text-small text-paint-worn", className)}>
        {signalLabCopy.logEmpty}
      </p>
    );
  }
  return (
    <ol className={cn("flex flex-col pb-4", className)}>
      {entries.map((entry) => (
        <li
          key={`${entry.at}-${entry.event.type}`}
          className="flex gap-4 py-2 text-small rule-b"
        >
          <span className="w-16 shrink-0 text-paint-worn tabular-nums">
            {formatSeconds(entry.at, 1)}
          </span>
          <span>{describeEvent(entry.event)}</span>
        </li>
      ))}
    </ol>
  );
}
