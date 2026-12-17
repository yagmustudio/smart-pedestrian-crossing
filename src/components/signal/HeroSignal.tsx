"use client";

import { useId, useRef } from "react";
import { hero } from "@/content/home";
import { formatSeconds } from "@/lib/signal/format";
import { TIMING } from "@/lib/signal/constants";
import { useInViewport } from "@/lib/hooks/useInViewport";
import { LedCountdown } from "./LedDigits";
import { PushButtonBox } from "./PushButtonBox";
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

/**
 * The live signal in the hero: real engine, real lamps, the push button and
 * a polite status line. Server-renders the idle state (vehicles green,
 * pedestrians red, LED dark), which is complete without JavaScript.
 */
export function HeroSignal() {
  const ref = useRef<HTMLDivElement>(null);
  const statusId = useId();
  const active = useInViewport(ref);
  // Deliberate UX choice, not firmware behaviour: the board boots with
  // lastCycleEndMs = 0 (arduino_A.txt:26), so its first crossing waits for the
  // 5 s minimum green. The hero starts as if the signal had already been running,
  // so a visitor's first press reacts at once. The Signal Lab keeps the boot rule.
  const { state, outputs, input } = useSignalEngine({
    vehiclesAlreadyGreenMs: TIMING.minVehicleGreenMs,
    active,
  });
  const sound = useSoundToggle();
  useBuzzer(outputs, sound.enabled, active);

  const countdown =
    outputs.remainingMs === null ? null : Math.ceil(outputs.remainingMs / 1000);
  const waitingMs =
    state.pending && state.phase === "listening"
      ? outputs.minGreenRemainingMs
      : 0;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={hero.liveSignalLabel}
      className="flex flex-col gap-6 [--lamp:2.5rem] sm:[--lamp:3rem] lg:[--lamp:3.5rem] xl:[--lamp:4rem]"
    >
      <div className="flex items-end justify-center gap-[calc(var(--lamp)*0.6)] lg:justify-start">
        <div className="flex flex-col items-center gap-3">
          <span className="text-small text-paint-worn">
            {hero.headLabels.vehicles}
          </span>
          <VehicleSignalHead state={outputs.vehicle} />
          <WetReflection
            colors={[vehicleLampColor[outputs.vehicle]]}
            className="-mt-2 h-16 w-[calc(var(--lamp)*2.2)] lg:h-24"
          />
        </div>
        <div className="flex flex-col items-center gap-3">
          <span className="text-small text-paint-worn">
            {hero.headLabels.pedestrians}
          </span>
          <div className="flex items-start gap-[calc(var(--lamp)*0.25)]">
            <PedestrianSignalHead state={outputs.pedestrian} />
            <LedCountdown value={countdown} />
          </div>
          <WetReflection
            colors={[pedestrianLampColor[outputs.pedestrian]]}
            className="-mt-2 h-16 w-[calc(var(--lamp)*3.6)] lg:h-24"
          />
        </div>
      </div>

      <PushButtonBox
        pending={state.pending}
        onPress={() => input("button")}
        describedBy={statusId}
        className="w-full sm:w-auto sm:self-center lg:self-start"
      />

      <div className="flex items-start justify-between gap-4">
        <p className="min-h-[3em] max-w-[44ch] text-small text-paint-worn">
          <span id={statusId} role="status" aria-live="polite">
            {statusMessage(state)}
          </span>
          {waitingMs > 0 ? (
            <span aria-hidden="true" className="ml-2 text-paint tabular-nums">
              {formatSeconds(waitingMs, 1)}
            </span>
          ) : null}
        </p>
        <SoundToggle enabled={sound.enabled} onToggle={sound.toggle} />
      </div>
    </div>
  );
}
