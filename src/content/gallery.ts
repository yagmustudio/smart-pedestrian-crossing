/**
 * Project images. To add a photo:
 *   1. put the file in public/images/project/ (e.g. 01-front-view.jpg), or run `npm run images`
 *   2. set `src` on its entry below (or add a new entry)
 * No UI code needs to change. Entries with `src: null` render a designed placeholder frame.
 */

export type GalleryItem = {
  id: string; // stable kebab-case id
  src: string | null; // "/images/project/01-front-view.jpg", or null → placeholder frame
  alt: string; // required: describe what is visible
  caption: string; // short, visible
  description?: string; // longer text, shown in the lightbox
  aspect?: "portrait" | "landscape" | "square"; // default "portrait" (4:5)
  focal?: string; // CSS object-position, e.g. "50% 35%"
  featured?: boolean; // appears in the home teaser
};

export const gallery = [
  {
    id: "front-view",
    src: null,
    alt: "The prototype box seen from the front, with the signal LEDs and sensors mounted through its walls.",
    caption: "Prototype, front view",
    featured: true,
  },
  {
    id: "vehicle-leds",
    src: null,
    alt: "The vehicle signal LEDs lit on the prototype.",
    caption: "Vehicle signal LEDs lit",
    featured: true,
  },
  {
    id: "gate-a",
    src: null,
    alt: "The Gate A ultrasonic sensor next to the pedestrian figure.",
    caption: "Gate A sensor with the pedestrian figure",
    featured: true,
  },
  {
    id: "gate-b",
    src: null,
    alt: "The Gate B side of the prototype, showing its ultrasonic sensor and the pedestrian LEDs.",
    caption: "Gate B side: sensor and pedestrian LEDs",
    featured: true,
  },
  {
    id: "inside-box",
    src: null,
    alt: "Inside the box: the two Arduino UNO boards and their wiring.",
    caption: "Inside the box: both Arduino UNO boards",
    featured: true,
  },
  {
    id: "signal-wire",
    src: null,
    alt: "The signal wire and the shared ground wire running between the two boards.",
    caption: "The signal wire and shared ground",
  },
  {
    id: "button-buzzer",
    src: null,
    alt: "The push button and the buzzer on the prototype.",
    caption: "Push button and buzzer",
    featured: true,
  },
  {
    id: "team-testing",
    src: null,
    alt: "Team members testing the prototype.",
    caption: "The team testing the prototype",
  },
] satisfies GalleryItem[];
