"use client";

import { m, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/cn";
import { EASE } from "./easing";

const frameVariants: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)", scale: 0.94 },
  shown: {
    clipPath: "inset(0% 0% 0% 0%)",
    scale: 1,
    transition: { duration: 1.1, ease: EASE.arrive },
  },
};

const innerVariants: Variants = {
  hidden: { scale: 1.12 },
  shown: { scale: 1, transition: { duration: 1.4, ease: EASE.arrive } },
};

type ImageRevealProps = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
};

/**
 * Image frame that wipes open from the bottom while the image settles from
 * 1.12× to 1×. With reduced motion it simply appears.
 *
 * The in-view trigger sits on an unclipped wrapper: Chrome's IntersectionObserver
 * measures the target's visible area, and a frame clipped to inset(100%) has none,
 * so it would never report itself as in view.
 */
export function ImageReveal({
  children,
  className,
  innerClassName,
}: ImageRevealProps) {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <m.div
      className={className}
      initial={reducedMotion ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
    >
      <m.div
        data-reveal=""
        className="h-full w-full overflow-hidden"
        variants={frameVariants}
      >
        <m.div
          data-reveal=""
          className={cn("h-full w-full", innerClassName)}
          variants={innerVariants}
        >
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}
