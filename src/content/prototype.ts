/** Copy for the Prototype page (brief sections 2.3 and 4.5). */
import { formatDate, site } from "./site";

export const prototypeHeader = {
  title: "The prototype",
  lead: `Both Arduino boards sit inside a compact box, with the ultrasonic sensors and the signal LEDs mounted through its walls. The physical build was completed on ${formatDate(site.prototypeInstalled)}.`,
};

export const galleryCopy = {
  heading: "Project images",
  open: (caption: string) => `Open image: ${caption}`,
  counter: (index: number, total: number) => `${index} of ${total}`,
  previous: "Previous image",
  next: "Next image",
  close: "Close",
  empty: "Photos of the prototype will appear here.",
  devHint: (id: string) =>
    `Add a photo for "${id}" to public/images/project/ and set its src.`,
};

/** `qty: null` means the part has no fixed count (shown as a dash). */
export type HardwareRow = { part: string; qty: number | null; notes: string };

export const hardware: {
  heading: string;
  caption: string;
  columns: string[];
  qtyNone: { visible: string; label: string };
  rows: HardwareRow[];
} = {
  heading: "What's inside",
  caption: "Parts in the prototype",
  columns: ["Part", "Qty", "Notes"],
  qtyNone: { visible: "—", label: "no fixed count" },
  rows: [
    {
      part: "Arduino UNO",
      qty: 2,
      notes:
        "Arduino A is the main controller and the Gate A unit. Arduino B is the Gate B sensor unit on the far side of the crossing.",
    },
    {
      part: "HC-SR04 ultrasonic sensor",
      qty: 2,
      notes: "One per gate: Gate A and Gate B.",
    },
    {
      part: "Push button",
      qty: 1,
      notes:
        "Arduino A, D4, INPUT_PULLUP with no external resistor. Pressed reads LOW.",
    },
    { part: "Buzzer", qty: 1, notes: "Arduino A, D5. Plays tones." },
    {
      part: "LEDs",
      qty: 5,
      notes:
        "Vehicle red, yellow and green. Pedestrian red and green. Current-limiting resistors are fitted.",
    },
    {
      part: "Signal wire and ground wire",
      qty: 2,
      notes:
        "Arduino B D7 to Arduino A D8, and GND to GND. The shared ground lets both boards read HIGH (5 V) and LOW (0 V) the same way.",
    },
    {
      part: "Jumper wires",
      qty: null,
      notes:
        "Connections between the boards, sensors, LEDs, button and buzzer.",
    },
    {
      part: "Power bank",
      qty: 1,
      notes:
        "One power bank with two USB-A outputs powers both boards at 5 V, and the boards share a ground.",
    },
    {
      part: "USB cable (USB-A to USB-B)",
      qty: 2,
      notes: "One per board, from the power bank.",
    },
    {
      part: "Enclosure",
      qty: 1,
      notes:
        "A compact box holding both boards, with the sensors and LEDs mounted through its walls.",
    },
  ],
};

/** `support.label` is the exact wording before the supporting names ("with", "supported by"). */
export type BuildCredit = {
  task: string;
  lead: string[];
  support?: { label: "with" | "supported by"; names: string[] };
};

export const buildCredits: { heading: string; items: BuildCredit[] } = {
  heading: "Who built it",
  items: [
    {
      task: "Arduino code",
      lead: ["Talha Emin Koptur"],
      support: { label: "with", names: ["Efe Ahmet Akbulut"] },
    },
    {
      task: "Wiring",
      lead: ["Mehmet Emin Güler", "Abubakar Umar Muhammad", "İsmail Sekman"],
    },
    {
      task: "Parts sourcing",
      lead: ["Talha Emin Koptur"],
      support: { label: "supported by", names: ["İsmail Sekman"] },
    },
    {
      task: "Installation and final touches",
      lead: ["Talha Emin Koptur", "Efe Ahmet Akbulut"],
    },
    {
      task: "Base and mounting",
      lead: ["Hussain Habeeb Saeed Al Yaqoob"],
    },
  ],
};

export const prototypeFarCurb = {
  next: { label: "Meet the team", href: "/team" },
};
