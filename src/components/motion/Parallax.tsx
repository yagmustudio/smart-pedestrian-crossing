"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/cn";

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  range?: number;
};

/**
 * Moves its content from -range% to +range% while the frame crosses the
 * viewport. Desktop (≥ 1024 px) only, off with reduced motion. The content is
 * oversized so the movement never shows an empty edge.
 */
export function Parallax({ children, className, range = 6 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`]);
  const enabled = desktop && !reducedMotion;

  return (
    <div
      ref={ref}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      <m.div
        className="absolute inset-x-0"
        style={{
          top: `-${range}%`,
          bottom: `-${range}%`,
          y: enabled ? y : 0,
        }}
      >
        {children}
      </m.div>
    </div>
  );
}
