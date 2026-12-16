"use client";

import { m, useScroll, useTransform } from "motion/react";
import { Pictogram } from "@/components/ui/Pictogram";

const WALKER_W = 9;
const WALKER_H = 12;

/**
 * Scroll progress drawn as a zebra-dash track along the header's bottom edge,
 * with a tiny pedestrian walking from Gate A (left) to Gate B (right).
 * Decorative only.
 */
export function ScrollWalker() {
  const { scrollYProgress } = useScroll();
  // The mover is as wide as the track, so translating it 0–100 % of its own
  // width carries the walker exactly from the left end to the right end.
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0"
    >
      <div className="relative container-page">
        <div className="relative h-0.5 bg-[repeating-linear-gradient(to_right,color-mix(in_srgb,var(--color-paint)_22%,transparent)_0_10px,transparent_10px_18px)]">
          <div
            className="absolute inset-y-0 left-0"
            style={{ right: WALKER_W }}
          >
            <m.div className="absolute inset-0" style={{ x }}>
              <Pictogram
                figure="walking"
                className="absolute bottom-0.5 left-0 text-paint"
                style={{ width: WALKER_W, height: WALKER_H }}
              />
            </m.div>
          </div>
        </div>
      </div>
    </div>
  );
}
