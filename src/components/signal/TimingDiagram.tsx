"use client";

import { useId, useState, type ReactNode } from "react";
import { timingDiagram } from "@/content/home";
import { cn } from "@/lib/cn";
import { SENSOR_EXAMPLE_SCORE, TIMING } from "@/lib/signal/constants";
import { walkDurationMs } from "@/lib/signal/engine";
import { formatSeconds } from "@/lib/signal/format";
import { buzzerBeeps } from "./buzzerBeeps";
import { LIGHT, type LampColor } from "./Lamp";

/** Highest score that still lengthens the walk; the control offers 1 to this. */
const MAX_SCORE =
  (TIMING.walkMaxMs - TIMING.walkBaseMs) / TIMING.walkPerPointMs;
const SCORES = Array.from({ length: MAX_SCORE }, (_, i) => i + 1);

const GREEN_MS = TIMING.minVehicleGreenMs;
const WALK_START_MS = GREEN_MS + TIMING.vehicleYellowMs;
/** Fixed time axis, long enough for the longest walk, so scores compare at one scale. */
const AXIS_MS = WALK_START_MS + TIMING.walkMaxMs + TIMING.clearanceMs;
const AXIS_SECONDS = Array.from(
  { length: Math.floor(AXIS_MS / 1000) + 1 },
  (_, s) => s,
);
/** Axis labels: every 5th second always, every 2nd from 640 px, every second from 1024 px. */
const MOBILE_LABEL_EVERY = 5;

type Segment = {
  from: number;
  to: number;
  color: LampColor;
  label?: string;
  /** Hide the label on phones where the bar is too narrow to hold it. */
  labelFromSm?: boolean;
};

const pct = (ms: number) => `${(ms / AXIS_MS) * 100}%`;

function Bar({ segments }: { segments: Segment[] }) {
  return (
    <>
      {segments
        .filter((s) => s.to > s.from)
        .map((s) => (
          <span
            key={`${s.color}-${s.from}`}
            className="absolute inset-y-0 flex items-center overflow-hidden border-r border-asphalt-deep pl-1.5 text-small font-semibold whitespace-nowrap text-asphalt-deep tabular-nums sm:pl-2"
            style={{
              left: pct(s.from),
              width: pct(s.to - s.from),
              background: LIGHT[s.color],
            }}
          >
            {s.label ? (
              <span className={s.labelFromSm ? "hidden sm:inline" : undefined}>
                {s.label}
              </span>
            ) : null}
          </span>
        ))}
    </>
  );
}

/** One row: label, a hatched lead-in (time before 0) and the time-scaled track. */
function Row({
  label,
  lead,
  children,
}: {
  label: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <>
      <span className="text-small text-paint-worn">{label}</span>
      <div className="mb-4 flex h-7 sm:mb-0 sm:h-9">
        <span
          className="w-4 shrink-0 sm:w-6"
          style={lead ? { background: lead } : undefined}
        />
        <div className="relative min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}

/**
 * One cycle drawn to time: vehicle, pedestrian and buzzer rows along a seconds
 * axis. The score control redraws the walk (calculatePedGreenDuration()). Static:
 * bars switch, they never animate. Signal colours are allowed here because each
 * bar encodes a signal state; the bar labels and the summary carry it in words.
 */
export function TimingDiagram() {
  const [score, setScore] = useState<number>(SENSOR_EXAMPLE_SCORE);
  const name = useId();
  const walkMs = walkDurationMs(score);
  const walkEnd = WALK_START_MS + walkMs;
  const clearEnd = walkEnd + TIMING.clearanceMs;
  const beeps = buzzerBeeps(walkMs);

  return (
    <figure className="flex flex-col gap-10">
      <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <legend className="mb-3 text-small text-paint-worn">
          {timingDiagram.scoreControlLabel}
        </legend>
        <div className="flex">
          {SCORES.map((value) => (
            <label
              key={value}
              className="relative -ml-px flex min-h-11 min-w-11 cursor-pointer items-center justify-center border border-paint/30 px-3 font-semibold tabular-nums transition-colors duration-200 first:ml-0 first:rounded-l-control last:rounded-r-control hover:bg-paint/8 has-checked:z-10 has-checked:border-paint has-checked:bg-paint/12 has-focus-visible:z-20 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paint sm:min-w-14"
            >
              <input
                type="radio"
                name={name}
                value={value}
                checked={score === value}
                onChange={() => setScore(value)}
                className="sr-only"
              />
              {value}
            </label>
          ))}
        </div>
        <p className="text-body-lg tabular-nums" aria-hidden="true">
          {timingDiagram.walkReadout(walkMs)}
        </p>
      </fieldset>

      <div role="img" aria-label={timingDiagram.summary(score, walkMs)}>
        <div className="grid grid-cols-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-center sm:gap-x-4 sm:gap-y-4 lg:grid-cols-[9rem_minmax(0,1fr)]">
          <Row
            label={timingDiagram.rows.vehicle}
            lead={`repeating-linear-gradient(135deg, ${LIGHT.walk} 0 3px, transparent 3px 7px)`}
          >
            <Bar
              segments={[
                {
                  from: 0,
                  to: GREEN_MS,
                  color: "walk",
                  label: timingDiagram.atLeast(GREEN_MS),
                },
                {
                  from: GREEN_MS,
                  to: WALK_START_MS,
                  color: "amber",
                  label: formatSeconds(TIMING.vehicleYellowMs),
                  labelFromSm: true,
                },
                {
                  from: WALK_START_MS,
                  to: clearEnd,
                  color: "stop",
                  label: formatSeconds(clearEnd - WALK_START_MS),
                },
                { from: clearEnd, to: AXIS_MS, color: "walk" },
              ]}
            />
          </Row>
          <Row label={timingDiagram.rows.pedestrian} lead={LIGHT.stop}>
            <Bar
              segments={[
                { from: 0, to: WALK_START_MS, color: "stop" },
                {
                  from: WALK_START_MS,
                  to: walkEnd,
                  color: "walk",
                  label: formatSeconds(walkMs),
                },
                {
                  from: walkEnd,
                  to: AXIS_MS,
                  color: "stop",
                },
              ]}
            />
          </Row>
          <Row label={timingDiagram.rows.buzzer}>
            <span className="absolute inset-x-0 top-1/2 h-px bg-paint/15" />
            {/* Each bar is one beep: tone on for half of every period (setBuzzerCue()). */}
            {beeps.map((beep) => (
              <span
                key={beep.startMs}
                className="absolute inset-y-1 min-w-px bg-paint"
                style={{
                  left: pct(WALK_START_MS + beep.startMs),
                  width: pct(beep.endMs - beep.startMs),
                }}
              />
            ))}
          </Row>

          <span className="hidden sm:block" />
          <div className="flex">
            <span className="w-4 shrink-0 sm:w-6" />
            <div className="relative h-8 min-w-0 flex-1 border-t border-paint/30">
              {AXIS_SECONDS.map((s) => (
                <span
                  key={s}
                  className={cn(
                    "absolute top-0 -translate-x-1/2 pt-2 text-small text-paint-worn tabular-nums",
                    s % MOBILE_LABEL_EVERY === 0
                      ? "block"
                      : s % 2 === 0
                        ? "hidden sm:block"
                        : "hidden lg:block",
                  )}
                  style={{ left: pct(s * 1000) }}
                >
                  <span className="absolute top-0 left-1/2 h-1.5 w-px bg-paint/30" />
                  {s}
                </span>
              ))}
            </div>
          </div>
          <span className="hidden sm:block" />
          <p className="mt-3 text-small text-paint-worn sm:mt-0 sm:pl-6">
            {timingDiagram.axisLabel}
          </p>
        </div>
      </div>

      <figcaption className="measure text-small text-paint-worn">
        {timingDiagram.caption(score)}
      </figcaption>
    </figure>
  );
}
