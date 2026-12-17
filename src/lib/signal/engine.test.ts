import { describe, expect, it } from "vitest";
import { DEMAND_POINTS, TIMING } from "./constants";
import {
  advance,
  createInitialState,
  deriveOutputs,
  registerInput,
  walkDurationMs,
  type SignalState,
} from "./engine";

const T0 = 10_000;

/** Hero setup: vehicles have already had their minimum green. */
function ready(now = T0): SignalState {
  return createInitialState(now, {
    vehiclesAlreadyGreenMs: TIMING.minVehicleGreenMs,
  });
}

describe("walkDurationMs", () => {
  it.each([
    [0, 5000],
    [1, 7000],
    [2, 9000],
    [3, 11000],
    [4, 13000],
    [5, 15000],
    [6, 15000],
    [20, 15000],
  ])("score %i gives %i ms", (score, ms) => {
    expect(walkDurationMs(score)).toBe(ms);
  });
});

describe("registerInput", () => {
  it("opens a request worth 2 points on the first button press", () => {
    const s = registerInput(ready(), "button", T0);
    expect(s.pending).toBe(true);
    expect(s.requestAt).toBe(T0);
    expect(s.demandScore).toBe(DEMAND_POINTS.buttonNewRequest);
  });

  it("adds 1 point for each extra press while a request is pending", () => {
    let s = createInitialState(T0);
    s = registerInput(s, "button", T0 + 100);
    s = registerInput(s, "button", T0 + 200);
    s = registerInput(s, "button", T0 + 300);
    expect(s.demandScore).toBe(4);
    expect(s.requestAt).toBe(T0 + 100);
    expect(s.log[0]?.event).toEqual({ type: "extraPress", score: 4 });
  });

  it.each(["gateA", "gateB"] as const)(
    "%s opens a request worth 1 point",
    (gate) => {
      const s = registerInput(ready(), gate, T0);
      expect(s.pending).toBe(true);
      expect(s.demandScore).toBe(DEMAND_POINTS.gateOpensRequest);
    },
  );

  it("ignores gate detections once a request is waiting", () => {
    let s = createInitialState(T0);
    s = registerInput(s, "button", T0 + 100);
    s = registerInput(s, "gateA", T0 + 200);
    s = registerInput(s, "gateB", T0 + 300);
    expect(s.demandScore).toBe(2);
    expect(s.log[0]?.event).toEqual({
      type: "ignoredPending",
      source: "gateB",
    });
  });

  it("ignores every input while the crossing sequence runs", () => {
    let s = registerInput(ready(), "button", T0);
    const during = T0 + TIMING.vehicleYellowMs + 1000; // in the walk phase
    for (const source of ["button", "gateA", "gateB"] as const) {
      s = registerInput(s, source, during);
      expect(s.log[0]?.event).toEqual({ type: "ignoredRunning", source });
    }
    expect(s.phase).toBe("walk");
    expect(s.demandScore).toBe(2);
    expect(s.walkMs).toBe(9000);
  });
});

describe("minimum vehicle green", () => {
  it("holds a request at boot until vehicles have had 5 s of green", () => {
    let s = createInitialState(T0);
    s = registerInput(s, "button", T0 + 1000);
    s = advance(s, T0 + TIMING.minVehicleGreenMs - 1);
    expect(s.phase).toBe("listening");
    expect(deriveOutputs(s, T0 + 4000).minGreenRemainingMs).toBe(1000);
    s = advance(s, T0 + TIMING.minVehicleGreenMs);
    expect(s.phase).toBe("yellow");
    expect(s.phaseStartedAt).toBe(T0 + TIMING.minVehicleGreenMs);
  });

  it("starts immediately when vehicles were already green long enough", () => {
    const s = advance(registerInput(ready(), "button", T0), T0);
    expect(s.phase).toBe("yellow");
    expect(s.phaseStartedAt).toBe(T0);
  });

  it("holds the next request for 5 s after a cycle ends", () => {
    let s = registerInput(ready(), "button", T0);
    const cycleEnd = T0 + TIMING.vehicleYellowMs + 9000 + TIMING.clearanceMs;
    s = advance(s, cycleEnd);
    expect(s.lastCycleEndAt).toBe(cycleEnd);
    s = registerInput(s, "gateB", cycleEnd + 1000);
    s = advance(s, cycleEnd + TIMING.minVehicleGreenMs - 1);
    expect(s.phase).toBe("listening");
    s = advance(s, cycleEnd + TIMING.minVehicleGreenMs);
    expect(s.phase).toBe("yellow");
  });
});

describe("crossing sequence", () => {
  it("runs yellow 2 s, walk for the computed time, clearance 1.5 s", () => {
    let s = registerInput(ready(), "button", T0);
    s = advance(s, T0);
    expect([s.phase, deriveOutputs(s, T0).vehicle]).toEqual([
      "yellow",
      "yellow",
    ]);

    const walkStart = T0 + TIMING.vehicleYellowMs;
    s = advance(s, walkStart - 1);
    expect(s.phase).toBe("yellow");
    s = advance(s, walkStart);
    expect(s.phase).toBe("walk");
    expect(deriveOutputs(s, walkStart)).toMatchObject({
      vehicle: "red",
      pedestrian: "green",
      remainingMs: 9000,
    });

    const clearStart = walkStart + 9000;
    s = advance(s, clearStart);
    expect(s.phase).toBe("clearance");
    expect(deriveOutputs(s, clearStart)).toMatchObject({
      vehicle: "red",
      pedestrian: "red",
    });

    s = advance(s, clearStart + TIMING.clearanceMs - 1);
    expect(s.phase).toBe("clearance");
    s = advance(s, clearStart + TIMING.clearanceMs);
    expect(s.phase).toBe("listening");
  });

  it("switches to the urgent buzzer pattern in the last 2 s of walk", () => {
    let s = registerInput(ready(), "button", T0);
    const walkStart = T0 + TIMING.vehicleYellowMs;
    s = advance(s, walkStart);

    const early = deriveOutputs(
      s,
      walkStart + 9000 - TIMING.urgentWindowMs - 1,
    );
    expect(early.urgent).toBe(false);
    expect(early.buzzer).toEqual(TIMING.buzzer.normal);

    const late = deriveOutputs(s, walkStart + 9000 - TIMING.urgentWindowMs);
    expect(late.urgent).toBe(true);
    expect(late.buzzer).toEqual(TIMING.buzzer.urgent);
  });

  it("sounds the tone for the first half of each period, like setBuzzerCue()", () => {
    let s = registerInput(ready(), "button", T0);
    const walkStart = T0 + TIMING.vehicleYellowMs; // 12 000, a multiple of 600 and 250
    s = advance(s, walkStart);
    const on = (t: number) => deriveOutputs(s, t).buzzerOn;

    // Normal pattern: 1200 Hz, on while t % 600 < 300.
    expect([
      on(walkStart),
      on(walkStart + 299),
      on(walkStart + 300),
      on(walkStart + 599),
    ]).toEqual([true, true, false, false]);
    // Urgent pattern from 2 s before the end: 1800 Hz, on while t % 250 < 125.
    const urgentFrom = walkStart + 9000 - TIMING.urgentWindowMs;
    expect([
      on(urgentFrom),
      on(urgentFrom + 124),
      on(urgentFrom + 125),
      on(urgentFrom + 249),
    ]).toEqual([true, true, false, false]);
  });

  it("keeps the buzzer silent outside the walk phase", () => {
    let s = registerInput(ready(), "button", T0);
    s = advance(s, T0);
    expect(deriveOutputs(s, T0)).toMatchObject({
      buzzer: null,
      buzzerOn: false,
    });
    const clear = T0 + TIMING.vehicleYellowMs + 9000;
    s = advance(s, clear);
    expect(deriveOutputs(s, clear)).toMatchObject({
      buzzer: null,
      buzzerOn: false,
    });
  });

  it("caps the walk at 15 s however many presses arrive", () => {
    let s = createInitialState(T0);
    for (let i = 0; i < 10; i += 1)
      s = registerInput(s, "button", T0 + i * 200);
    s = advance(s, T0 + TIMING.minVehicleGreenMs);
    expect(s.walkMs).toBe(TIMING.walkMaxMs);
  });

  it("clears the request and score on reset", () => {
    let s = createInitialState(T0);
    s = registerInput(s, "button", T0 + 100);
    s = registerInput(s, "button", T0 + 200);
    const start = T0 + TIMING.minVehicleGreenMs;
    const end = start + TIMING.vehicleYellowMs + 11000 + TIMING.clearanceMs;
    s = advance(s, end);
    expect(s).toMatchObject({
      phase: "listening",
      pending: false,
      requestAt: null,
      demandScore: 0,
      walkMs: null,
      lastCycleEndAt: end,
    });
    expect(deriveOutputs(s, end)).toMatchObject({
      vehicle: "green",
      pedestrian: "red",
    });
  });

  it("processes a whole cycle in one large time jump", () => {
    let s = createInitialState(T0);
    s = registerInput(s, "button", T0 + 500);
    s = advance(s, T0 + 60_000);
    const start = T0 + TIMING.minVehicleGreenMs;
    const end = start + TIMING.vehicleYellowMs + 9000 + TIMING.clearanceMs;
    expect(s.phase).toBe("listening");
    expect(s.lastCycleEndAt).toBe(end);
    expect(s.log.map((e) => [e.event.type, e.at])).toEqual([
      ["reset", end],
      ["clearance", end - TIMING.clearanceMs],
      ["walk", start + TIMING.vehicleYellowMs],
      ["crossingStarted", start],
      ["request", T0 + 500],
    ]);
  });

  it("keeps only the last 20 log entries", () => {
    let s = createInitialState(T0);
    for (let i = 0; i < 30; i += 1) s = registerInput(s, "button", T0 + i);
    expect(s.log).toHaveLength(20);
    expect(s.log[0]?.at).toBe(T0 + 29);
  });
});
