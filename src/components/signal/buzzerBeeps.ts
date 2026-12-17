import { TIMING } from "@/lib/signal/constants";

export type Beep = { startMs: number; endMs: number };

/**
 * Every buzzer beep in a walk of `walkMs`, in ms from the start of the walk.
 * Mirrors setBuzzerCue() (arduino_A.txt:50–62): the tone is on for the first
 * half of each period, 600 ms periods until the last 2 s, then 250 ms periods.
 *
 * Drawn from the start of the walk for clarity. On the board the periods run on
 * millis() since boot, so the first beep of a walk can be cut short.
 */
export function buzzerBeeps(walkMs: number): Beep[] {
  const urgentFrom = Math.max(0, walkMs - TIMING.urgentWindowMs);
  const beeps: Beep[] = [];
  const { normal, urgent } = TIMING.buzzer;
  for (let t = 0; t < urgentFrom; t += normal.periodMs) {
    beeps.push({ startMs: t, endMs: Math.min(t + normal.onMs, urgentFrom) });
  }
  for (let t = urgentFrom; t < walkMs; t += urgent.periodMs) {
    beeps.push({ startMs: t, endMs: Math.min(t + urgent.onMs, walkMs) });
  }
  return beeps;
}
