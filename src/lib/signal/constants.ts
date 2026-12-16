/**
 * Every timing value of the prototype, copied from the team's code-logic document.
 * This is the only file allowed to contain these numbers: copy, the signal engine,
 * diagrams and tables all import from here.
 */
export const TIMING = {
  minVehicleGreenMs: 5000,
  vehicleYellowMs: 2000,
  walkBaseMs: 5000,
  walkPerPointMs: 2000,
  walkMinMs: 5000,
  walkMaxMs: 15000,
  urgentWindowMs: 2000,
  clearanceMs: 1500,
  buttonDebounceMs: 180,
  gateBPollMs: 120,
  gateAPollMs: 150,
  detectRangeCm: 100,
  gateBHoldMs: 1500,
  statusLogMs: 1500,
  buzzer: {
    normal: { hz: 1200, periodMs: 600 },
    urgent: { hz: 1800, periodMs: 250 },
  },
} as const;

export const DEMAND_POINTS = {
  buttonNewRequest: 2,
  buttonExtraPress: 1,
  gateOpensRequest: 1, // Gate A or Gate B, only when no request is pending
} as const;

/** The worked example used across the site: one button press. */
export const EXAMPLE_SCORE = DEMAND_POINTS.buttonNewRequest;
