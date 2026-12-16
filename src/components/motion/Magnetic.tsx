"use client";

import { animate, m, useMotionValue } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/cn";
import { EASE } from "./easing";

const MAX_PULL_PX = 6;

/**
 * Pulls its child up to 6 px toward the pointer and eases back on leave.
 * Only for fine pointers with hover, and never with reduced motion.
 */
export function Magnetic({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const reducedMotion = usePrefersReducedMotion();
  const enabled = finePointer && !reducedMotion;

  function handleMove(event: PointerEvent<HTMLSpanElement>) {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx =
      (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy =
      (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(Math.max(-1, Math.min(1, dx)) * MAX_PULL_PX);
    y.set(Math.max(-1, Math.min(1, dy)) * MAX_PULL_PX);
  }

  function handleLeave() {
    const back = { duration: 0.5, ease: EASE.arrive };
    animate(x, 0, back);
    animate(y, 0, back);
  }

  return (
    <m.span
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </m.span>
  );
}
