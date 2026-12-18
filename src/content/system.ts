/** Copy and reference data for the System page (brief sections 2.3, 2.4 and 4.4). */
import {
  BUTTON_EXAMPLE_SCORE,
  DEMAND_POINTS,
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
  secondsValue,
} from "@/lib/signal/format";

export const systemHeader = {
  title: "How the system works",
  lead: "Two Arduino boards, two ultrasonic sensors, a push button and a buzzer. One wire carries detections from the far side of the crossing to the controller.",
};

export const architecture = {
  heading: "Two boards, one wire",
  summary:
    "Architecture diagram. Arduino B reads the Gate B ultrasonic sensor on D2 and D3 and sends detections over one signal wire, D7 to D8, with a shared ground. Arduino A reads the Gate A sensor on D2 and D3 and the push button on D4, and drives the buzzer on D5 and the five signal LEDs on D9 to D13. The pin map table below lists every connection.",
  lanes: {
    unitB: { title: "Arduino B", subtitle: "Gate B unit" },
    wire: { title: "The wire", subtitle: "Signal and ground" },
    unitA: { title: "Arduino A", subtitle: "Main controller" },
  },
  parts: {
    gateBSensor: "HC-SR04, Gate B",
    gateASensor: "HC-SR04, Gate A",
    button: "Push button",
    buzzer: "Buzzer",
    leds: "Signal LEDs",
    signalLine: "Signal",
    groundLine: "Ground",
    inputs: "Inputs",
    outputs: "Outputs",
  },
  /** Pin labels drawn in the diagram; they match the pin map below. */
  pins: {
    gateA: "D2 / D3",
    gateB: "D2 / D3",
    button: "D4",
    buzzer: "D5",
    leds: "D9–D13",
    signalOut: "D7",
    signalIn: "D8",
    ground: "GND",
    signalWire: "D7 → D8",
    groundWire: "GND ↔ GND",
  },
  notes: [
    `Arduino B checks Gate B every ${formatMs(TIMING.gateBPollMs)} and holds its line HIGH for ${formatSeconds(TIMING.gateBHoldMs)} after a detection.`,
    "Arduino A collects all demand and drives every light and the buzzer.",
    "The boards share a ground, so HIGH and LOW mean the same thing on both.",
  ],
};

const points = (n: number) => `+${n}`;

export const demandScore = {
  heading: "The demand score",
  intro:
    "Every request carries points. The more demand the controller registers before the crossing starts, the longer the walk phase.",
  sources: [
    {
      source: "Push button, new request",
      points: points(DEMAND_POINTS.buttonNewRequest),
      note: "Opens the request.",
    },
    {
      source: "Push button, extra press",
      points: points(DEMAND_POINTS.buttonExtraPress),
      note: `While a request is waiting. After reading a press the controller pauses ${formatMs(TIMING.buttonDebounceMs)}, so a button held down counts again after every pause.`,
    },
    {
      source: "Gate A or Gate B detection",
      points: points(DEMAND_POINTS.gateOpensRequest),
      note: `Someone within ${formatCm(TIMING.detectRangeCm)}. Only opens a request; ignored if one is already waiting.`,
    },
  ],
  sourcesCaption: "Demand sources and their points",
  sourceColumns: ["Source", "Points", "When"],
  formula: {
    lhs: "walk time",
    base: formatSeconds(TIMING.walkBaseMs),
    perPoint: formatSeconds(TIMING.walkPerPointMs),
    variable: "demand score",
    limit: `limited to ${formatSecondsRange(TIMING.walkMinMs, TIMING.walkMaxMs)}`,
  },
  tableCaption: "Walk time by demand score",
  tableColumns: ["Demand score", "Walk time"],
  table: [0, 1, 2, 3, 4, 5].map((score) => ({
    score: score === 5 ? "5 or more" : String(score),
    walk: formatSeconds(walkDurationMs(score)) + (score === 5 ? " (cap)" : ""),
  })),
  example: `One button press on its own gives a demand score of ${BUTTON_EXAMPLE_SCORE}, which means a ${secondsValue(walkDurationMs(BUTTON_EXAMPLE_SCORE))}\u2011second walk.`,
  minGreen: `Minimum vehicle green: a crossing starts only when a request is waiting and vehicles have had at least ${formatSecondsLong(TIMING.minVehicleGreenMs)} of green since the last cycle ended. Until then vehicles keep green, pedestrians keep red, and the controller keeps listening.`,
};

export const signalLabCopy = {
  heading: "Signal Lab",
  intro:
    "The Signal Lab runs the same timing rules as the prototype's firmware, in your browser.",
  controls: {
    button: "Press button",
    gateA: "Gate A detects",
    gateB: "Gate B detects",
    reset: "Reset",
  },
  runningNote:
    "The controller is running the crossing sequence. Inputs are read again when it ends.",
  readouts: {
    score: "Demand score",
    request: "Request",
    requestWaiting: "waiting",
    requestNone: "none",
    walk: "Walk time",
    green: "Vehicle green",
    greenOf: (sinceMs: string, minMs: string) => `${sinceMs} of ${minMs}`,
    phase: "Phase",
    remaining: "Remaining",
  },
  empty: "—",
  wireLabel: "D7 → D8",
  logHeading: "Event log",
  logEmpty: "No events yet. Press the button or trigger a gate.",
  timelineLabel: "Current cycle",
  /** Vehicle green lasts at least the minimum; it runs on until a request arrives. */
  timelineMinGreen: `≥ ${formatSeconds(TIMING.minVehicleGreenMs)}`,
  headLabels: { vehicles: "Vehicles", pedestrians: "Pedestrians" },
};

export type TimingRow = {
  label: string;
  value: string;
  note?: string;
  code?: string;
};

export const timingReference: {
  heading: string;
  caption: string;
  columns: string[];
  noCodeName: string;
  rows: TimingRow[];
} = {
  heading: "Timing reference",
  caption: "Every timing constant in the prototype's firmware",
  columns: ["Timing", "Value", "Name in the firmware"],
  /** Shown in the name column when the firmware writes the value directly in the code. */
  noCodeName: "fixed value in the code",
  rows: [
    {
      label: "Minimum vehicle green",
      value: formatSeconds(TIMING.minVehicleGreenMs),
      code: "MIN_CAR_GREEN_MS",
    },
    {
      label: "Vehicle yellow",
      value: formatSeconds(TIMING.vehicleYellowMs),
      code: "CAR_YELLOW_MS",
    },
    { label: "Walk time, base", value: formatSeconds(TIMING.walkBaseMs) },
    {
      label: "Walk time, per demand point",
      value: formatSeconds(TIMING.walkPerPointMs),
    },
    {
      label: "Walk time, range",
      value: formatSecondsRange(TIMING.walkMinMs, TIMING.walkMaxMs),
      code: "calculatePedGreenDuration()",
    },
    {
      label: "Urgent window at the end of walk",
      value: formatSeconds(TIMING.urgentWindowMs),
    },
    {
      label: "Clearance (all red)",
      value: formatSeconds(TIMING.clearanceMs),
      code: "CLEARANCE_MS",
    },
    {
      label: "Buzzer during walk",
      value: `${formatHz(TIMING.buzzer.normal.hz)}, ${formatMs(TIMING.buzzer.normal.onMs)} on every ${formatMs(TIMING.buzzer.normal.periodMs)}`,
    },
    {
      label: "Buzzer in the urgent window",
      value: `${formatHz(TIMING.buzzer.urgent.hz)}, ${formatMs(TIMING.buzzer.urgent.onMs)} on every ${formatMs(TIMING.buzzer.urgent.periodMs)}`,
    },
    {
      label: "Pause after reading a button press",
      value: formatMs(TIMING.buttonDebounceMs),
    },
    { label: "Gate A sensor poll", value: formatMs(TIMING.gateAPollMs) },
    { label: "Gate B sensor poll", value: formatMs(TIMING.gateBPollMs) },
    { label: "Detection range", value: formatCm(TIMING.detectRangeCm) },
    {
      label: "Gate B line hold",
      value: formatSeconds(TIMING.gateBHoldMs),
      code: "holdUntilMs",
    },
    {
      label: "Serial status log (not user-facing)",
      value: formatSeconds(TIMING.statusLogMs),
    },
  ],
};

export const timingRuns = {
  heading: "How the timing runs",
  paragraphs: [
    `While it listens, Arduino A's loop() reads the button and the Gate B line on every pass and checks the Gate A sensor whenever ${formatMs(TIMING.gateAPollMs)} have passed, comparing millis() timestamps instead of waiting. The only pause is a short one after a button press is read, so all three inputs stay live while vehicles have green.`,
    "Once a crossing starts, runCrossingSequence() runs yellow, walk and clearance in order. loop() does not run during that time, so new inputs are read again only when the sequence ends and vehicles have green.",
  ],
  /** Firmware identifiers in the paragraphs, set in `<code>`. */
  code: ["runCrossingSequence()", "millis()", "loop()"],
};

export type PinRow = {
  board: "A" | "B";
  pin: string;
  part: string;
  note: string;
};

export const pinMap: {
  heading: string;
  caption: string;
  columns: string[];
  rows: PinRow[];
} = {
  heading: "Pin map",
  caption: "Every connection on both boards, from the firmware",
  columns: ["Board", "Pin", "Connected to", "Note"],
  rows: [
    {
      board: "A",
      pin: "D2 / D3",
      part: "HC-SR04, Gate A",
      note: "Trig / Echo",
    },
    {
      board: "A",
      pin: "D4",
      part: "Push button",
      note: "INPUT_PULLUP, active LOW",
    },
    { board: "A", pin: "D5", part: "Buzzer", note: "Tones" },
    {
      board: "A",
      pin: "D8",
      part: "Signal line from Arduino B",
      note: "Input",
    },
    { board: "A", pin: "D9", part: "Pedestrian green LED", note: "" },
    { board: "A", pin: "D10", part: "Pedestrian red LED", note: "" },
    { board: "A", pin: "D11", part: "Vehicle green LED", note: "" },
    { board: "A", pin: "D12", part: "Vehicle yellow LED", note: "" },
    { board: "A", pin: "D13", part: "Vehicle red LED", note: "" },
    { board: "A", pin: "GND", part: "Arduino B GND", note: "Common ground" },
    {
      board: "B",
      pin: "D2 / D3",
      part: "HC-SR04, Gate B",
      note: "Trig / Echo",
    },
    {
      board: "B",
      pin: "D7",
      part: "Signal line to Arduino A",
      note: "HIGH while a detection hold is active",
    },
    { board: "B", pin: "GND", part: "Arduino A GND", note: "Common ground" },
  ],
};

export const safety = {
  heading: "Safety and accessibility decisions",
  items: [
    `The ${formatSeconds(TIMING.minVehicleGreenMs)} minimum vehicle green keeps the lights from flipping too often.`,
    `There is ${formatSeconds(TIMING.clearanceMs)} of all-red clearance.`,
    `An audible cue speeds up in the final ${formatSecondsLong(TIMING.urgentWindowMs)}, which helps visually impaired pedestrians.`,
    "The push button is a backup for people sensors may miss: people who stand still, people who need more time and people carrying items. It also keeps the crossing usable if the sensors fail.",
    `The ${formatSeconds(TIMING.gateBHoldMs)} hold on the Gate B line smooths over missed echoes.`,
    "There is no camera and no identification. The system only knows that someone is waiting.",
  ],
};

/**
 * Week 8 design study (brief section 2.4). Superseded: shown only inside the
 * labelled comparison block. These values are not prototype constants.
 */
export const designEvolution = {
  heading: "From design study to prototype",
  intro:
    "Before building, the team wrote a fuller specification. The prototype implements a simpler set of rules; the problems below explain why. The table after them compares the two; it describes the study, not features of the prototype.",
  caption: "Week 8 design study compared with the built prototype",
  columns: ["Aspect", "Design study (Week 8)", "Built prototype"],
  rows: [
    {
      aspect: "Detection",
      study:
        "Walking speed measured between Gate A and Gate B on a 1:30 scale model (20 cm standing for a 6 m crossing). People counted in and out (entry +1, exit −1), direction set by the first gate, and a 5 s false-alarm timeout.",
      prototype: `Presence within ${formatCm(TIMING.detectRangeCm)} at either gate, plus the push button, adds to a demand score.`,
    },
    {
      aspect: "Walk time",
      study:
        "20 ÷ speed + 2 s, within 7–20 s. Each button press adds 5 s up to the maximum. Speed thresholds 4.0, 3.0 and 2.0 cm/s (1.2, 0.9 and 0.6 m/s at real scale).",
      prototype: `${formatSeconds(TIMING.walkBaseMs)} + ${formatSeconds(TIMING.walkPerPointMs)} × demand score, within ${formatSecondsRange(TIMING.walkMinMs, TIMING.walkMaxMs)}.`,
    },
    {
      aspect: "Vehicle change interval",
      study:
        "Yellow 3 s and all-red 1 s, from the ITE formulas Y = t + v/(2a) and R = (W + L)/v (about 3.3 s and 1.1 s at 50 km/h).",
      prototype: `Yellow ${formatSeconds(TIMING.vehicleYellowMs)}, all-red clearance ${formatSeconds(TIMING.clearanceMs)}.`,
    },
    {
      aspect: "End of walk",
      study: "Blinking green for 5 s.",
      prototype: `Steady green; the buzzer switches to a faster pulse in the last ${formatSeconds(TIMING.urgentWindowMs)}.`,
    },
    {
      aspect: "Link between units",
      study: "Bluetooth.",
      prototype: "One signal wire (D7 → D8) and a common ground.",
    },
    {
      aspect: "Fault handling",
      study:
        "A sensor fault over 60 s, contradictory sensors or a battery under 11 V switch to fixed-timer mode (walk 10 s, 60 s cycle). An Arduino reset defaults to vehicles green.",
      prototype: `The push button stays as a backup if the sensors miss someone or fail. The Gate B line holds for ${formatSeconds(TIMING.gateBHoldMs)} to ride over missed echoes.`,
    },
    {
      aspect: "Button handling",
      study: "50 ms debounce and a 300 ms lockout.",
      prototype: `A ${formatMs(TIMING.buttonDebounceMs)} pause after each press is read.`,
    },
    {
      aspect: "Power",
      study: "12 V battery with a voltage divider on A0.",
      prototype: "One 5 V power bank with two USB-A outputs.",
    },
  ],
  /** Problems the team solved during the build, each linkable by its id. */
  challengesHeading: "What the build had to solve",
  challengeLabels: { problem: "Problem", solution: "Solution" },
  challenges: [
    {
      id: "challenge-board-link",
      title: "Link between the boards",
      problem:
        "Our Bluetooth modules were HC-06s, which only work as slaves, so two of them cannot pair with each other. Bluetooth also brought interference, dropped pairings and baud-rate mismatches.",
      solution:
        "A direct signal wire from Arduino B D7 to Arduino A D8, with a shared ground. Nothing has to pair, and the signal is stable and arrives almost instantly.",
    },
    {
      id: "challenge-demand-scoring",
      title: "Demand scoring instead of speed measurement",
      problem:
        "The HC-SR04 sensors time sound echoes. In the team's assessment, reflections and fluctuating echo times in a small model make speed readings unreliable, so even with a code change the results would not be realistic or repeatable.",
      solution: `Like detector-based (actuated) signals, the controller scores demand from the push button, the Gate A sensor and the Gate B line. It sets the walk phase between ${secondsValue(TIMING.walkMinMs)} and ${formatSecondsLong(TIMING.walkMaxMs)}, speeds up the buzzer in the final ${formatSecondsLong(TIMING.urgentWindowMs)}, and ends with an all-red safety buffer. Speed-based timing remains the concept for a full-scale version with suitable sensors.`,
    },
    {
      id: "challenge-power",
      title: "Power",
      problem:
        "The design study assumed a 12 V battery with a voltage divider on A0. The prototype needed a portable, safe supply that could run both boards independently.",
      solution:
        "One power bank with two USB-A outputs powers both Arduino boards at 5 V, with their grounds tied together. No wall socket is needed.",
    },
  ],
  fullScaleHeading: "Specified for a full-scale version",
  fullScale: [
    "Walk time from measured walking speed",
    "Blinking green at the end of the walk phase",
    "Counting people on the crossing",
    "Vehicle yellow and all-red times from the ITE formulas",
    "Fixed-timer fallback when sensors or power fail",
    "A wireless link between the two units, using modules that can pair with each other",
    "A check of vehicle timings against the Turkish standard, listed as an open item",
  ],
};

export const systemFarCurb = {
  next: { label: "See the prototype", href: "/prototype" },
};
