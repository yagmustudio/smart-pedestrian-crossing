import { status } from "@/content/signal";
import type { SignalState } from "@/lib/signal/engine";

/**
 * The sentence for the polite live region. It depends only on the latest
 * engine event, so it changes when something happens, never every second.
 */
export function statusMessage(state: SignalState): string {
  const last = state.log[0]?.event;
  if (!last) return status.idle;

  switch (last.type) {
    case "request":
      return last.source === "button"
        ? status.waitingMinGreen
        : status.gateRequest(last.source, last.score);
    case "extraPress":
      return status.extraPress(last.score);
    case "ignoredPending":
      return status.gateIgnored(last.source);
    case "ignoredRunning":
      return status.running;
    case "crossingStarted":
      return status.yellow(last.walkMs);
    case "walk":
      return status.walk(last.walkMs);
    case "clearance":
      return status.clearance;
    case "reset":
      return status.reset;
  }
}
