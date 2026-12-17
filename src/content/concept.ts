/**
 * Copy for the hero's concept demo (design-study speed model). Presented as the
 * concept, never as something the prototype does.
 */
import { CONCEPT, formatTenths } from "@/lib/concept/speedModel";
import { NBSP } from "@/lib/signal/format";

const seconds = (s: number) =>
  `${formatTenths(s)}${NBSP}${formatTenths(s) === "1" ? "second" : "seconds"}`;
const mps = (speed: number) => `${formatTenths(speed)}${NBSP}m/s`;

export type Pace = { speedMps: number; pace: string };

/** Pace, never people: the system measures speed, not who you are. */
export const paces: Pace[] = [
  { speedMps: CONCEPT.referenceSpeedsMps[0], pace: "typical pace" },
  { speedMps: CONCEPT.referenceSpeedsMps[1], pace: "slower pace" },
  { speedMps: CONCEPT.referenceSpeedsMps[2], pace: "very slow pace" },
];

export const conceptDemo = {
  heading: "How much time would you get?",
  context:
    "Many people walk slower than a signal expects: older adults, someone with a walking aid, a parent pushing a stroller. The system doesn't need to know who you are; it only measures your pace.",
  paceSpeed: (p: Pace) => mps(p.speedMps),
  paceAccessibleName: (p: Pace) =>
    `Cross at ${formatTenths(p.speedMps)} metres per second, ${p.pace}`,
  runningNote: "A crossing is running. Choose another pace when it ends.",
  status: {
    idle: "Choose a walking pace to see how the signal responds.",
    measuring: "Pedestrian detected. Measuring walking speed…",
    measured: (speed: number, walkS: number) =>
      `Measured ${mps(speed)}. Walk time set to ${seconds(walkS)}.`,
    measuredMinimum: (speed: number, walkS: number) =>
      `Measured ${mps(speed)}. Walk time set to ${seconds(walkS)}, the minimum.`,
    walk: (walkS: number) => `Walk. ${seconds(walkS)}.`,
    crossed: (spareS: number) => `Crossed with ${seconds(spareS)} to spare.`,
  },
  ghost: {
    short: (metres: number) =>
      `With a fixed ${formatTenths(CONCEPT.walkMinS)}-second walk, they'd still be ${formatTenths(metres)}${NBSP}m from the curb.`,
    spare: (spareS: number) =>
      `With a fixed ${formatTenths(CONCEPT.walkMinS)}-second walk, they'd have only ${formatTenths(spareS)}${NBSP}s to spare.`,
  },
  honest: {
    lead: "Concept model from our design study.",
    linked:
      "Our prototype runs a simplified version that adapts the walk time to demand from its sensors and push button.",
    href: "/system#design-evolution",
  },
};
