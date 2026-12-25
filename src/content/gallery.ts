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
  // from yeni/2.jpeg
  {
    id: "crossing-model-from-above",
    src: "/images/project/01-crossing-model-from-above.jpg",
    alt: "The model crossing seen from above: a black road with white centre-line dashes and a six-stripe zebra crossing on a cardboard base. A cardboard wall above the road holds an ultrasonic sensor, a standing panel with another ultrasonic sensor sits at the right edge of the road, and two Arduino UNO boards with jumper wires and a USB cable sit beside the road. An open cardboard box below the road has a red LED on its top edge.",
    caption: "The model crossing from above",
    aspect: "portrait",
    focal: "50% 45%",
    featured: true,
  },
  // from yeni/4.jpeg
  {
    id: "signal-lights-and-buzzer",
    src: "/images/project/02-signal-lights-and-buzzer.jpg",
    alt: "A cardboard panel standing at the edge of the road holds an ultrasonic sensor, a red, a yellow and a green LED, and a round buzzer, with wires and a USB cable behind it. Across the zebra crossing, a cardboard box wall holds a red and a green LED. Another ultrasonic sensor is mounted in a box wall in the foreground.",
    caption:
      "Vehicle lights and buzzer on the roadside panel, pedestrian lights on the box",
    aspect: "portrait",
    focal: "40% 40%",
    featured: true,
  },
  // from yeni/3.jpeg
  {
    id: "sensor-facing-crossing",
    src: "/images/project/03-sensor-facing-crossing.jpg",
    alt: "An ultrasonic sensor mounted through a cardboard wall faces the zebra crossing on the black road, with an Arduino UNO board wired beside the wall.",
    caption: "An ultrasonic sensor facing the crossing",
    aspect: "portrait",
    focal: "50% 40%",
    featured: true,
  },
  // from yeni/6.jpeg
  {
    id: "wiring-behind-signal-panel",
    src: "/images/project/04-wiring-behind-signal-panel.jpg",
    alt: "The back of the standing signal panel: an ultrasonic sensor module with its four-wire lead, LED leads in yellow sleeves, and jumper wires running to an Arduino UNO board in the foreground. Another ultrasonic sensor looks out from a box wall across the road.",
    caption: "Wiring behind the signal panel",
    aspect: "portrait",
    focal: "50% 55%",
    featured: true,
  },
  // from yeni/5.jpeg
  {
    id: "controller-beside-crossing",
    src: "/images/project/05-controller-beside-crossing.jpg",
    alt: "A side view across the zebra crossing: the standing panel with its sensor and LED leads on the left, a cardboard box wall with a red and a green LED behind it, and an Arduino UNO board with wiring and a USB cable in the foreground.",
    caption: "An Arduino UNO board beside the crossing",
    aspect: "portrait",
    focal: "45% 50%",
    featured: true,
  },
  // from yeni/1.jpeg
  {
    id: "model-during-assembly",
    src: "/images/project/06-model-during-assembly.jpg",
    alt: "The model during assembly, seen from above at an angle: the black road with its zebra crossing on cardboard, two open cardboard boxes, and both Arduino UNO boards with sensors and LEDs still loose on their wires. A hand reaches in at the top left, and the word Istanbul is written across the bottom of the photo.",
    caption: "The model during assembly",
    aspect: "portrait",
    focal: "50% 45%",
  },
] satisfies GalleryItem[];
