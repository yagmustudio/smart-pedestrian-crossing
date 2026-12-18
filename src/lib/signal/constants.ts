/**
 * Every timing value of the prototype, taken from the final firmware in
 * docs/source/firmware/ (A = arduino_A.txt, B = arduino_B.txt, with line numbers).
 * docs/FIRMWARE-NOTES.md lists each one. This is the only file allowed to contain
 * these numbers: copy, the signal engine, diagrams and tables all import from here.
 */
export const TIMING = {
  minVehicleGreenMs: 5000, // A:17 MIN_CAR_GREEN_MS
  vehicleYellowMs: 2000, // A:20 CAR_YELLOW_MS
  walkBaseMs: 5000, // A:18 MIN_PED_GREEN_MS, the base in calculatePedGreenDuration()
  walkPerPointMs: 2000, // A:65 demandScore * 2000
  walkMinMs: 5000, // A:18 MIN_PED_GREEN_MS
  walkMaxMs: 15000, // A:19 MAX_PED_GREEN_MS
  urgentWindowMs: 2000, // A:85 remaining <= 2000
  clearanceMs: 1500, // A:21 CLEARANCE_MS
  /** A:131 delay(180) after a press is read; a held button is read again after it. */
  buttonDebounceMs: 180,
  gateBPollMs: 120, // B:36 now - lastScanMs >= 120
  gateAPollMs: 150, // A:141 now - lastSensorCheckMs >= 150
  detectRangeCm: 100, // A:15 and B:5 DETECT_DISTANCE_CM
  gateBHoldMs: 1500, // B:6 HOLD_SIGNAL_MS
  statusLogMs: 1500, // A:150 now - lastLogMs >= 1500
  /**
   * setBuzzerCue(), A:50–62: the tone sounds for the first half of every period
   * (t % period < period / 2), so `onMs` is half of `periodMs`.
   */
  buzzer: {
    normal: { hz: 1200, periodMs: 600, onMs: 300 }, // A:56, A:58
    urgent: { hz: 1800, periodMs: 250, onMs: 125 }, // A:56, A:58
  },
} as const;

/** loop(), A:126–148. */
export const DEMAND_POINTS = {
  buttonNewRequest: 2, // A:128
  buttonExtraPress: 1, // A:129
  gateOpensRequest: 1, // A:136 (Gate B line) and A:145 (Gate A), only when no request is pending
} as const;

/** System page worked example: one button press on its own (demand score 2, 9 s walk). */
export const BUTTON_EXAMPLE_SCORE = DEMAND_POINTS.buttonNewRequest;

/** Overview six-phase example: one sensor detection at the curb (demand score 1, 7 s walk). */
export const SENSOR_EXAMPLE_SCORE = DEMAND_POINTS.gateOpensRequest;
