"use client";

import { m, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { EASE, STAGGER_MAX_ITEMS, STAGGER_S } from "./easing";

const VIEWPORT = { once: true, amount: 0.25 } as const;

const HIDDEN = { opacity: 0, y: 32, scale: 0.96 };

const blockVariants: Variants = {
  hidden: HIDDEN,
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: EASE.arrive },
  },
};

/** Item `index` waits index × 60 ms; items past the sixth arrive with the sixth. */
const itemVariants: Variants = {
  hidden: HIDDEN,
  shown: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: EASE.arrive,
      delay: Math.min(index, STAGGER_MAX_ITEMS - 1) * STAGGER_S,
    },
  }),
};

type RevealProps = { children: ReactNode; className?: string };

/**
 * The one reveal per section block: fades and rises once when a quarter of it
 * is on screen. `data-reveal` lets the <noscript> override show it without JS.
 */
export function Reveal({ children, className }: RevealProps) {
  return (
    <m.div
      data-reveal=""
      className={className}
      variants={blockVariants}
      initial="hidden"
      whileInView="shown"
      viewport={VIEWPORT}
    >
      {children}
    </m.div>
  );
}

/**
 * A section block whose RevealItem children stagger in together. Pass
 * `amount="some"` for blocks that can be more than four screens tall on
 * phones, where a quarter of the block can never be in view at once.
 */
export function RevealGroup({
  children,
  className,
  amount = VIEWPORT.amount,
}: RevealProps & { amount?: number | "some" }) {
  return (
    <m.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: VIEWPORT.once, amount }}
    >
      {children}
    </m.div>
  );
}

/** Child of RevealGroup; `index` sets its place in the stagger. */
export function RevealItem({
  children,
  className,
  index,
}: RevealProps & { index: number }) {
  return (
    <m.div
      data-reveal=""
      className={className}
      variants={itemVariants}
      custom={index}
    >
      {children}
    </m.div>
  );
}
