/**
 * Copy for the Overview page (brief section 4.3). Prototype timings come from TIMING;
 * the hero and "The idea" describe the design-study concept and use CONCEPT.
 */
import { CONCEPT, formatTenths } from "@/lib/concept/speedModel";
import {
  DEMAND_POINTS,
  SENSOR_EXAMPLE_SCORE,
  TIMING,
} from "@/lib/signal/constants";
import { walkDurationMs } from "@/lib/signal/engine";
import {
  formatCm,
  formatHz,
  formatMs,
  formatSeconds,
  formatSecondsLong,
  formatSecondsRange,
} from "@/lib/signal/format";
import { courseFacts, site } from "./site";

const points = (n: number) => `${n}\u00a0${n === 1 ? "point" : "points"}`;
const exampleWalkMs = walkDurationMs(SENSOR_EXAMPLE_SCORE);

export type LampState = {
  vehicle: "green" | "yellow" | "red";
  pedestrian: "red" | "green";
};

export const hero = {
  title: ["Smart", "Pedestrian", "Crossing"],
  lead: "A pedestrian signal designed to give each person the time they need. Our concept measures how fast someone walks and extends the walk phase to match. Our prototype adapts the walk phase to demand from two sensors and a push button.",
  facts: courseFacts,
  cta: { label: "See how it works", href: "/system" },
  headLabels: { vehicles: "Vehicles", pedestrians: "Pedestrians" },
  liveSignalLabel: "Concept demo: walk time from walking speed",
};

export const problem = {
  statement:
    "A fixed-time signal gives the same crossing time whether nobody is waiting or a crowd is.",
  consequences: [
    "Pedestrians wait unnecessarily.",
    "Some cross against the light.",
    "People who need more time face more risk.",
  ],
  sdgNote: `Our project supports UN SDG target ${site.sdg.target}: ${site.sdg.targetText}.`,
};

export const idea = {
  heading: "Detect, decide, adjust, inform.",
  conceptNote:
    "This is the concept from our design study. Further down, you'll see how our prototype runs a crossing.",
  steps: [
    {
      title: "Detect",
      body: "Ultrasonic sensors notice a person at the curb and time how fast they walk. A push button stays as a backup.",
    },
    {
      title: "Decide",
      body: `The controller works out how long that person needs: the crossing length divided by their walking speed, plus a ${formatTenths(CONCEPT.safetyMarginS)}\u2011second safety margin.`,
    },
    {
      title: "Adjust",
      body: `The walk phase is extended to that time, from ${formatTenths(CONCEPT.walkMinS)} up to ${formatTenths(CONCEPT.walkMaxS)}\u00a0seconds, so slower walkers can finish crossing.`,
    },
    {
      title: "Inform",
      body: `The lights change in a fixed, safe order. A buzzer sounds during the walk phase and speeds up in the final ${formatSecondsLong(TIMING.urgentWindowMs)}.`,
    },
  ],
  privacy:
    "No cameras. The system never identifies anyone; it only knows that someone is waiting.",
};

export const vms = {
  label: "Road sign messages",
  messages: [
    { text: "GIVE WAY TO PEDESTRIANS" },
    { text: "MORE TIME FOR SLOWER WALKERS" },
    { text: "NO CAMERAS. NO PERSONAL DATA." },
    { text: "YAYALARA YOL VERİN", lang: "tr" },
  ],
  pause: "Pause sign",
  play: "Play sign",
};

export type PhaseStep = {
  id: string;
  title: string;
  timing: string | null;
  body: string;
  lamps: LampState;
};

export const phases = {
  heading: "One crossing, six phases",
  /** Shown above the heading: this section is the prototype, not the concept. */
  subtitle: "How our prototype runs a crossing.",
  /** Directly under the subtitle: how the prototype differs from the concept, linked to the reason. */
  bridge:
    "Unlike the concept above, our prototype doesn't measure walking speed: it gives a longer walk when its sensors and push button register more demand.",
  bridgeHref: "/system#challenge-demand-scoring",
  intro: `One example runs through every step: a sensor detects someone at the curb, the demand score is ${SENSOR_EXAMPLE_SCORE} and the walk lasts ${formatSecondsLong(exampleWalkMs)}.`,
  demandLabel: "Demand score",
  steps: [
    {
      id: "collect",
      title: "Collect demand",
      timing: null,
      body: `A sensor detection within ${formatCm(TIMING.detectRangeCm)} opens a request worth ${points(DEMAND_POINTS.gateOpensRequest)}. The push button stays as a backup: a press opens a request worth ${points(DEMAND_POINTS.buttonNewRequest)}, and each extra press adds ${DEMAND_POINTS.buttonExtraPress}.`,
      lamps: { vehicle: "green", pedestrian: "red" },
    },
    {
      id: "calculate",
      title: "Calculate walk time",
      timing: null,
      body: `Once vehicles have had at least ${formatSecondsLong(TIMING.minVehicleGreenMs)} of green, the controller sets the walk time: ${formatSeconds(TIMING.walkBaseMs)} plus ${formatSeconds(TIMING.walkPerPointMs)} per point, up to ${formatSeconds(TIMING.walkMaxMs)}.`,
      lamps: { vehicle: "green", pedestrian: "red" },
    },
    {
      id: "yellow",
      title: "Yellow for vehicles",
      timing: formatSeconds(TIMING.vehicleYellowMs),
      body: "Vehicles get yellow. Pedestrians stay at red.",
      lamps: { vehicle: "yellow", pedestrian: "red" },
    },
    {
      id: "walk",
      title: "Walk",
      timing: formatSecondsRange(TIMING.walkMinMs, TIMING.walkMaxMs),
      body: `Vehicles stop and pedestrians get green. The buzzer pulses at ${formatHz(TIMING.buzzer.normal.hz)} every ${formatMs(TIMING.buzzer.normal.periodMs)}, then switches to a faster ${formatHz(TIMING.buzzer.urgent.hz)} pulse every ${formatMs(TIMING.buzzer.urgent.periodMs)} in the last ${formatSecondsLong(TIMING.urgentWindowMs)}.`,
      lamps: { vehicle: "red", pedestrian: "green" },
    },
    {
      id: "clearance",
      title: "Clearance",
      timing: formatSeconds(TIMING.clearanceMs),
      body: "Both signals show red so the crossing can empty.",
      lamps: { vehicle: "red", pedestrian: "red" },
    },
    {
      id: "reset",
      title: "Reset",
      timing: null,
      body: "Vehicles get green again, the demand score returns to zero, and the controller records when the cycle ended.",
      lamps: { vehicle: "green", pedestrian: "red" },
    },
  ] satisfies PhaseStep[],
};

export const timingDiagram = {
  heading: "The same crossing, drawn to time",
  caption: (score: number) =>
    `One cycle at demand score ${score}. Vehicle green lasts at least ${formatSeconds(TIMING.minVehicleGreenMs)}; the hatched end means it can last longer when nobody is waiting.`,
  walkReadout: (walkMs: number) => `Walk ${formatSeconds(walkMs)}`,
  atLeast: (ms: number) => `≥\u00a0${formatSeconds(ms)}`,
  rows: { vehicle: "Vehicles", pedestrian: "Pedestrians", buzzer: "Buzzer" },
  axisLabel: "Time in seconds",
  scoreControlLabel: "Demand score",
  summary: (score: number, walkMs: number) =>
    `Timing diagram for demand score ${score}: vehicle green for at least ${formatSecondsLong(TIMING.minVehicleGreenMs)}, yellow for ${formatSecondsLong(TIMING.vehicleYellowMs)}, then red while pedestrians walk for ${formatSecondsLong(walkMs)} and during ${formatSecondsLong(TIMING.clearanceMs)} of clearance. The buzzer sounds for ${formatMs(TIMING.buzzer.normal.onMs)} every ${formatMs(TIMING.buzzer.normal.periodMs)}, then for ${formatMs(TIMING.buzzer.urgent.onMs)} every ${formatMs(TIMING.buzzer.urgent.periodMs)} in the last ${formatSecondsLong(TIMING.urgentWindowMs)}.`,
};

export const galleryTeaser = {
  heading: "Project images",
  link: { label: "See all project images", href: "/prototype" },
};

export const teamTeaser = {
  heading: "Ten students, seven disciplines",
  link: { label: "Meet the team", href: "/team" },
};

export const homeFarCurb = {
  primary: { label: "How the system works", href: "/system" },
  secondary: { label: "Try the Signal Lab", href: "/system#signal-lab" },
};
