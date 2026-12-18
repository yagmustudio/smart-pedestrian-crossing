import { phases } from "@/content/home";
import { SENSOR_EXAMPLE_SCORE } from "@/lib/signal/constants";
import { walkDurationMs } from "@/lib/signal/engine";
import { LedCountdown } from "./LedDigits";
import { SignalStateGlyph } from "./SignalHeads";

const exampleWalkSeconds = Math.ceil(
  walkDurationMs(SENSOR_EXAMPLE_SCORE) / 1000,
);

/**
 * The six phases as stacked blocks separated by rules, each with a static
 * glyph of both signal heads. Server-rendered; shown on phones, tablets, with
 * reduced motion and without JavaScript.
 */
export function PhaseStack() {
  return (
    <ol className="rule-b">
      {phases.steps.map((step, i) => (
        <li
          key={step.id}
          className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 py-8 rule-t sm:gap-x-10 sm:py-10"
        >
          <div className="flex items-start gap-1.5 pt-1">
            <SignalStateGlyph
              vehicle={step.lamps.vehicle}
              pedestrian={step.lamps.pedestrian}
            />
            {step.id === "walk" ? (
              <LedCountdown
                value={exampleWalkSeconds}
                className="[--lamp:0.875rem]"
              />
            ) : null}
          </div>
          <div className="max-w-[60ch]">
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-h3 text-paint-worn tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {step.timing ? (
                <span className="text-small text-paint-worn tabular-nums">
                  {step.timing}
                </span>
              ) : null}
            </p>
            <h3 className="mt-2 font-display text-h3">{step.title}</h3>
            <p className="mt-3 text-paint-worn">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
