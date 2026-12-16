/**
 * Words used by the live signal components (hero and Signal Lab): status lines,
 * text equivalents for the signal heads and event-log lines.
 */
import { TIMING } from "@/lib/signal/constants";
import type { InputSource, Phase, SignalEvent } from "@/lib/signal/engine";
import { formatSeconds, formatSecondsLong } from "@/lib/signal/format";

export const sourceLabel: Record<InputSource, string> = {
  button: "Button",
  gateA: "Gate A",
  gateB: "Gate B",
};

export const phaseLabel: Record<Phase, string> = {
  listening: "Vehicle green",
  yellow: "Vehicle yellow",
  walk: "Walk",
  clearance: "Clearance",
};

export const headText = {
  vehicle: {
    green: "Vehicles: green.",
    yellow: "Vehicles: yellow.",
    red: "Vehicles: red.",
  },
  pedestrian: {
    red: "Pedestrians: don't walk.",
    green: "Pedestrians: walk.",
  },
} as const;

export const status = {
  idle: "Vehicles have green. Press the button to request a crossing.",
  waitingMinGreen: `Request received. Vehicles keep green for at least ${formatSecondsLong(TIMING.minVehicleGreenMs)}.`,
  extraPress: (score: number) => `Extra press counted. Demand score ${score}.`,
  gateRequest: (source: InputSource, score: number) =>
    `${sourceLabel[source]} detected someone. Request opened, demand score ${score}.`,
  gateIgnored: (source: InputSource) =>
    `${sourceLabel[source]} detected someone. A request is already waiting.`,
  yellow: (walkMs: number) =>
    `Walk time set to ${formatSecondsLong(walkMs)}. Vehicles: yellow.`,
  walk: (walkMs: number) => `Walk. ${formatSecondsLong(walkMs)}.`,
  clearance: "Clearing the crossing.",
  reset: "Vehicles have green again.",
  running: "The crossing is already running.",
};

export const pushButtonCopy = {
  label: "Press to cross",
  waitLamp: "Wait",
};

export const soundCopy = {
  name: "Sound",
  on: "Sound on",
  off: "Sound off",
};

/** One line of the Signal Lab event log. */
export function describeEvent(event: SignalEvent): string {
  switch (event.type) {
    case "request":
      return `${sourceLabel[event.source]}: new request, demand score ${event.score}`;
    case "extraPress":
      return `Button: extra press, demand score ${event.score}`;
    case "ignoredPending":
      return `${sourceLabel[event.source]}: ignored, request already waiting`;
    case "ignoredRunning":
      return `${sourceLabel[event.source]}: ignored, crossing sequence running`;
    case "crossingStarted":
      return `Controller: walk time set to ${formatSeconds(event.walkMs)}, vehicles yellow`;
    case "walk":
      return `Controller: walk for ${formatSeconds(event.walkMs)}`;
    case "clearance":
      return "Controller: clearance, all red";
    case "reset":
      return "Controller: reset, vehicles green";
  }
}
