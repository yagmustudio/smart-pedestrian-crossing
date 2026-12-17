/**
 * Signal engine: a pure model of the Arduino A controller.
 *
 * No React, no clock, no randomness. Every function takes the current time
 * (milliseconds on a simulation clock) and returns a new state, so the same
 * inputs always give the same lights. The hero signal, the Signal Lab and the
 * tests all run this file.
 */
import { DEMAND_POINTS, TIMING } from "./constants";

export type Phase = "listening" | "yellow" | "walk" | "clearance";
export type InputSource = "button" | "gateA" | "gateB";

export type SignalEvent =
  | { type: "request"; source: InputSource; score: number }
  | { type: "extraPress"; score: number }
  | { type: "ignoredPending"; source: InputSource }
  | { type: "ignoredRunning"; source: InputSource }
  | { type: "crossingStarted"; walkMs: number }
  | { type: "walk"; walkMs: number }
  | { type: "clearance" }
  | { type: "reset" };

export interface SignalLogEntry {
  at: number;
  event: SignalEvent;
}

export interface SignalState {
  phase: Phase;
  phaseStartedAt: number; // ms on the simulation clock
  pending: boolean;
  requestAt: number | null;
  demandScore: number;
  walkMs: number | null; // fixed when the crossing starts
  lastCycleEndAt: number;
  log: SignalLogEntry[]; // newest first, keep the last 20
}

export interface SignalOutputs {
  vehicle: "green" | "yellow" | "red";
  pedestrian: "red" | "green";
  remainingMs: number | null; // walk phase only
  urgent: boolean; // remainingMs <= urgentWindowMs
  buzzer: { hz: number; periodMs: number; onMs: number } | null; // walk phase only
  /** The tone is sounding right now (first half of each period). */
  buzzerOn: boolean;
  minGreenRemainingMs: number; // listening phase only
}

const LOG_LIMIT = 20;

function withLog(
  state: SignalState,
  at: number,
  event: SignalEvent,
): SignalState {
  return { ...state, log: [{ at, event }, ...state.log].slice(0, LOG_LIMIT) };
}

/**
 * Firmware boot counts as the end of a cycle (`lastCycleEndMs` starts at boot),
 * so vehicles get the minimum green first. Pass `vehiclesAlreadyGreenMs` to
 * start as if the signal had already been running for that long.
 */
export function createInitialState(
  now: number,
  opts?: { vehiclesAlreadyGreenMs?: number },
): SignalState {
  const greenSince = now - (opts?.vehiclesAlreadyGreenMs ?? 0);
  return {
    phase: "listening",
    phaseStartedAt: greenSince,
    pending: false,
    requestAt: null,
    demandScore: 0,
    walkMs: null,
    lastCycleEndAt: greenSince,
    log: [],
  };
}

/** Mirrors calculatePedGreenDuration(): base + score × per point, clamped to the range. */
export function walkDurationMs(score: number): number {
  const raw = TIMING.walkBaseMs + score * TIMING.walkPerPointMs;
  return Math.min(TIMING.walkMaxMs, Math.max(TIMING.walkMinMs, raw));
}

/** When the pending request may start a crossing: mirrors the start condition in loop(). */
function crossingStartAt(state: SignalState): number | null {
  if (!state.pending || state.requestAt === null) return null;
  return Math.max(
    state.requestAt,
    state.lastCycleEndAt + TIMING.minVehicleGreenMs,
  );
}

/**
 * Moves the state forward to `now`, crossing every phase boundary that has
 * passed, so a long gap (a background tab) still plays out the whole cycle.
 * Boundaries are taken at their exact time, never at `now`.
 */
export function advance(state: SignalState, now: number): SignalState {
  let s = state;
  for (;;) {
    if (s.phase === "listening") {
      // Mirrors loop(): start only when a request is pending AND
      // now - lastCycleEndMs >= MIN_CAR_GREEN_MS.
      const startAt = crossingStartAt(s);
      if (startAt === null || now < startAt) return s;
      const walkMs = walkDurationMs(s.demandScore);
      // Mirrors runCrossingSequence() step 1: vehicle yellow, pedestrians red.
      s = withLog(
        { ...s, phase: "yellow", phaseStartedAt: startAt, walkMs },
        startAt,
        {
          type: "crossingStarted",
          walkMs,
        },
      );
      continue;
    }

    if (s.phase === "yellow") {
      const endAt = s.phaseStartedAt + TIMING.vehicleYellowMs;
      if (now < endAt) return s;
      // Mirrors runCrossingSequence() step 2: vehicle red, pedestrian green.
      const walkMs = s.walkMs ?? walkDurationMs(s.demandScore);
      s = withLog({ ...s, phase: "walk", phaseStartedAt: endAt }, endAt, {
        type: "walk",
        walkMs,
      });
      continue;
    }

    if (s.phase === "walk") {
      const endAt =
        s.phaseStartedAt + (s.walkMs ?? walkDurationMs(s.demandScore));
      if (now < endAt) return s;
      // Mirrors runCrossingSequence() step 3: all red clearance, buzzer off.
      s = withLog({ ...s, phase: "clearance", phaseStartedAt: endAt }, endAt, {
        type: "clearance",
      });
      continue;
    }

    const endAt = s.phaseStartedAt + TIMING.clearanceMs;
    if (now < endAt) return s;
    // Mirrors runCrossingSequence() step 4: vehicles green, pedRequestPending = false,
    // demandScore = 0, lastCycleEndMs = the moment the sequence ended.
    s = withLog(
      {
        ...s,
        phase: "listening",
        phaseStartedAt: endAt,
        pending: false,
        requestAt: null,
        demandScore: 0,
        walkMs: null,
        lastCycleEndAt: endAt,
      },
      endAt,
      { type: "reset" },
    );
  }
}

/**
 * Mirrors the demand collection in loop(). While the crossing sequence runs,
 * the firmware does not return to loop(), so inputs in any other phase are ignored.
 */
export function registerInput(
  state: SignalState,
  source: InputSource,
  now: number,
): SignalState {
  const s = advance(state, now);

  if (s.phase !== "listening") {
    return withLog(s, now, { type: "ignoredRunning", source });
  }

  if (source === "button") {
    // Button on D4: a new request is worth 2 points, each extra press 1.
    if (!s.pending) {
      const score = s.demandScore + DEMAND_POINTS.buttonNewRequest;
      return withLog(
        { ...s, pending: true, requestAt: now, demandScore: score },
        now,
        {
          type: "request",
          source,
          score,
        },
      );
    }
    const score = s.demandScore + DEMAND_POINTS.buttonExtraPress;
    return withLog({ ...s, demandScore: score }, now, {
      type: "extraPress",
      score,
    });
  }

  // Gate A (HC-SR04 on D2/D3) or Gate B (line on D8): only opens a request.
  if (s.pending) {
    return withLog(s, now, { type: "ignoredPending", source });
  }
  const score = s.demandScore + DEMAND_POINTS.gateOpensRequest;
  return withLog(
    { ...s, pending: true, requestAt: now, demandScore: score },
    now,
    {
      type: "request",
      source,
      score,
    },
  );
}

/** What the LEDs and the buzzer show. Expects a state already advanced to `now`. */
export function deriveOutputs(state: SignalState, now: number): SignalOutputs {
  switch (state.phase) {
    case "listening":
      return {
        vehicle: "green",
        pedestrian: "red",
        remainingMs: null,
        urgent: false,
        buzzer: null,
        buzzerOn: false,
        minGreenRemainingMs: Math.max(
          0,
          state.lastCycleEndAt + TIMING.minVehicleGreenMs - now,
        ),
      };
    case "yellow":
      return {
        vehicle: "yellow",
        pedestrian: "red",
        remainingMs: null,
        urgent: false,
        buzzer: null,
        buzzerOn: false,
        minGreenRemainingMs: 0,
      };
    case "walk": {
      const walkMs = state.walkMs ?? walkDurationMs(state.demandScore);
      const remainingMs = Math.max(0, state.phaseStartedAt + walkMs - now);
      // Mirrors the walk loop in runCrossingSequence() (A:83–88): urgent when
      // remaining <= 2000, then setBuzzerCue() (A:50–62) sounds the tone while
      // t % period < period / 2, with t on the controller clock.
      const urgent = remainingMs <= TIMING.urgentWindowMs;
      const buzzer = urgent ? TIMING.buzzer.urgent : TIMING.buzzer.normal;
      const phaseInPeriod =
        ((now % buzzer.periodMs) + buzzer.periodMs) % buzzer.periodMs;
      return {
        vehicle: "red",
        pedestrian: "green",
        remainingMs,
        urgent,
        buzzer,
        buzzerOn: phaseInPeriod < buzzer.onMs,
        minGreenRemainingMs: 0,
      };
    }
    case "clearance":
      return {
        vehicle: "red",
        pedestrian: "red",
        remainingMs: null,
        urgent: false,
        buzzer: null,
        buzzerOn: false,
        minGreenRemainingMs: 0,
      };
  }
}

/** Duration of the phase the state is in, or null while listening (open-ended). */
export function phaseDurationMs(state: SignalState): number | null {
  switch (state.phase) {
    case "listening":
      return null;
    case "yellow":
      return TIMING.vehicleYellowMs;
    case "walk":
      return state.walkMs ?? walkDurationMs(state.demandScore);
    case "clearance":
      return TIMING.clearanceMs;
  }
}
