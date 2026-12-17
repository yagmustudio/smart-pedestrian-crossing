/** Copy for the Overview page (brief section 4.3). Every timing comes from TIMING. */
import { DEMAND_POINTS, EXAMPLE_SCORE, TIMING } from "@/lib/signal/constants";
import { walkDurationMs } from "@/lib/signal/engine";
import {
  formatCm,
  formatHz,
  formatMs,
  formatSeconds,
  formatSecondsLong,
  formatSecondsRange,
  secondsValue,
} from "@/lib/signal/format";
import { courseFacts, site } from "./site";

const points = (n: number) => `${n}\u00a0${n === 1 ? "point" : "points"}`;
const exampleWalkMs = walkDurationMs(EXAMPLE_SCORE);

export type LampState = {
  vehicle: "green" | "yellow" | "red";
  pedestrian: "red" | "green";
};

export const hero = {
  title: ["Smart", "Pedestrian", "Crossing"],
  lead: `A pedestrian signal that adapts to the people waiting at it. Two ultrasonic sensors and a push button register demand, and the walk phase stretches from ${secondsValue(TIMING.walkMinMs)} up to ${formatSecondsLong(TIMING.walkMaxMs)} to match.`,
  facts: courseFacts,
  cta: { label: "See how it works", href: "/system" },
  headLabels: { vehicles: "Vehicles", pedestrians: "Pedestrians" },
  liveSignalLabel: "Live pedestrian signal",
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
  steps: [
    {
      title: "Detect",
      body: "An ultrasonic sensor at each end of the crossing, plus a push button, registers people waiting.",
    },
    {
      title: "Decide",
      body: `An Arduino turns those signals into a demand score and waits until vehicles have had at least ${formatSecondsLong(TIMING.minVehicleGreenMs)} of green.`,
    },
    {
      title: "Adjust",
      body: `The walk phase lasts ${formatSecondsLong(TIMING.walkBaseMs)} plus ${formatSecondsLong(TIMING.walkPerPointMs)} per demand point, up to ${formatSecondsLong(TIMING.walkMaxMs)}.`,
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
    {
      text: `WALK TIME ADAPTS TO DEMAND: ${secondsValue(TIMING.walkMinMs)}–${secondsValue(TIMING.walkMaxMs)} S`,
    },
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
  intro: `One example runs through every step: a single button press, a demand score of ${EXAMPLE_SCORE} and a ${secondsValue(exampleWalkMs)}-second walk.`,
  demandLabel: "Demand score",
  steps: [
    {
      id: "collect",
      title: "Collect demand",
      timing: null,
      body: `A button press opens a request worth ${points(DEMAND_POINTS.buttonNewRequest)}, and each extra press adds ${DEMAND_POINTS.buttonExtraPress}. A sensor detection within ${formatCm(TIMING.detectRangeCm)} opens a request worth ${points(DEMAND_POINTS.gateOpensRequest)}.`,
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
