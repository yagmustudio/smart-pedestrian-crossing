"use client";

// Client-only GSAP entry point. Import GSAP from here (never from "gsap" directly) so ScrollTrigger is
// registered exactly once and only the two GSAP set-pieces (six-phase sequence, gallery track) ship it.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
