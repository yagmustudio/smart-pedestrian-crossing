import { TIMING } from "@/lib/signal/constants";

/**
 * Start times (ms from the start of the walk) of every buzzer pulse in a walk
 * of `walkMs`. Mirrors the buzzer branch of `runCrossingSequence()`: the normal
 * pulse period until the final urgent window, then the faster urgent period.
 */
export function buzzerTickOffsets(walkMs: number): number[] {
  const urgentFrom = Math.max(0, walkMs - TIMING.urgentWindowMs);
  const ticks: number[] = [];
  for (let t = 0; t < urgentFrom; t += TIMING.buzzer.normal.periodMs)
    ticks.push(t);
  for (let t = urgentFrom; t < walkMs; t += TIMING.buzzer.urgent.periodMs)
    ticks.push(t);
  return ticks;
}
