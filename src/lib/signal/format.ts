/** Non-breaking space between a number and its unit, as the copy style requires. */
export const NBSP = "\u00a0";

/** Trims trailing zeros: 5000 → "5", 1500 → "1.5". */
export function secondsValue(ms: number): string {
  return String(Math.round(ms / 100) / 10);
}

/** 1500 → "1.5 s". Pass `decimals` for fixed precision readouts: 9000 → "9.0 s". */
export function formatSeconds(ms: number, decimals?: number): string {
  const value =
    decimals === undefined ? secondsValue(ms) : (ms / 1000).toFixed(decimals);
  return `${value}${NBSP}s`;
}

/** 9000 → "9 seconds", 1000 → "1 second". For running prose and announcements. */
export function formatSecondsLong(ms: number): string {
  const value = secondsValue(ms);
  return `${value}${NBSP}${value === "1" ? "second" : "seconds"}`;
}

/** 5000, 15000 → "5–15 s". */
export function formatSecondsRange(fromMs: number, toMs: number): string {
  return `${secondsValue(fromMs)}–${secondsValue(toMs)}${NBSP}s`;
}

export function formatMs(ms: number): string {
  return `${ms}${NBSP}ms`;
}

export function formatHz(hz: number): string {
  return `${hz}${NBSP}Hz`;
}

export function formatCm(cm: number): string {
  return `${cm}${NBSP}cm`;
}
