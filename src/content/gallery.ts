/**
 * Project images. To add a photo:
 *   1. put the file in public/images/project/ (e.g. 07-push-button.jpg), or run `npm run images`
 *   2. add an entry below with its `src`, alt text and caption
 * No UI code needs to change. An entry with `src: null` renders a designed placeholder frame.
 *
 * Order tells the build's story: the whole prototype, the signal lights, the sensors,
 * then the inside of the box.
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
  // from images/4.jpeg
  {
    id: "prototype-front",
    src: "/images/project/01-prototype-front.jpg",
    alt: "The prototype box with its lid open, seen from the front. A red, a yellow and a green LED sit one above the other on the left of the front wall, an ultrasonic sensor is mounted through the middle of the wall, and coloured jumper wires fill the box behind it.",
    caption: "The prototype, front view",
    description:
      "Both Arduino boards sit inside the box. The vehicle lights and one ultrasonic sensor are mounted through the front wall.",
    aspect: "portrait",
    focal: "45% 72%",
    featured: true,
  },
  // from images/9.jpeg
  {
    id: "prototype-corner",
    src: "/images/project/02-prototype-corner.jpg",
    alt: "The prototype box seen from a front corner. The front wall holds a red, a yellow and a green LED and an ultrasonic sensor; the side wall holds a red and a green LED. Wiring and a blue USB cable run inside the open box.",
    caption: "Vehicle lights on the front, pedestrian lights on the side",
    aspect: "portrait",
    focal: "35% 72%",
    featured: true,
  },
  // from images/11.jpeg
  {
    id: "signal-leds",
    src: "/images/project/03-signal-leds.jpg",
    alt: "Five LEDs on a dark work mat before mounting, each soldered to a jumper lead with a resistor: a red and green pair on the left, and a red, yellow and green set on the right.",
    caption: "Signal LEDs wired before mounting",
    description:
      "The pair becomes the pedestrian signal and the set of three the vehicle signal. Each LED has a current-limiting resistor.",
    aspect: "portrait",
    focal: "55% 22%",
    featured: true,
  },
  // from images/7.jpeg
  {
    id: "sensors-and-buzzer",
    src: "/images/project/04-sensors-and-buzzer.jpg",
    alt: "Two ultrasonic sensor modules on a dark work mat. One is seen from the back with a four-wire ribbon lead on its Gnd, Echo, Trig and Vcc pins; the other lies face up next to a soldering iron. A small round buzzer sits beside the ribbon lead.",
    caption: "Ultrasonic sensors and the buzzer before mounting",
    aspect: "portrait",
    focal: "45% 40%",
  },
  // from images/5.jpeg
  {
    id: "inside-from-above",
    src: "/images/project/05-inside-from-above.jpg",
    alt: "Looking down into the open box: two Arduino UNO boards, one above the other, each with a blue USB cable, connected by jumper wires to an ultrasonic sensor module on the side wall and to parts on the walls.",
    caption: "Inside the box: both Arduino UNO boards",
    aspect: "portrait",
    focal: "50% 55%",
    featured: true,
  },
  // from images/8.jpeg
  {
    id: "inside-sensors-on-walls",
    src: "/images/project/06-inside-sensors-on-walls.jpg",
    alt: "Inside the box at an angle: two ultrasonic sensor modules fixed to two walls from the inside, two LED leads pushed through the side wall, and both Arduino UNO boards with their USB cables on the floor of the box.",
    caption: "Sensors fixed to the walls from inside",
    aspect: "portrait",
    focal: "50% 40%",
    featured: true,
  },
] satisfies GalleryItem[];
