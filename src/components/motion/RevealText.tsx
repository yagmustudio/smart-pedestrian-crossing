"use client";

import { m, type Variants } from "motion/react";
import { EASE } from "./easing";

const WORD_STAGGER_S = 0.035;

const lineVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: WORD_STAGGER_S } },
};

const wordVariants: Variants = {
  hidden: { y: "110%" },
  shown: { y: "0%", transition: { duration: 0.9, ease: EASE.arrive } },
};

const tags = { h1: m.h1, h2: m.h2, p: m.p } as const;

type RevealTextProps = {
  text: string;
  as?: keyof typeof tags;
  className?: string;
  id?: string;
  /** Animate on mount (page H1s above the fold) instead of on scroll. */
  immediate?: boolean;
};

/**
 * Word-mask text reveal. Screen readers get the full text from `aria-label`;
 * the animated word spans are hidden from them.
 */
export function RevealText({
  text,
  as = "h2",
  className,
  id,
  immediate = false,
}: RevealTextProps) {
  const Tag = tags[as];
  const words = text.split(" ");
  const trigger = immediate
    ? { animate: "shown" }
    : { whileInView: "shown", viewport: { once: true, amount: 0.5 } };

  return (
    <Tag
      id={id}
      aria-label={text}
      className={className}
      variants={lineVariants}
      initial="hidden"
      {...trigger}
    >
      {words.map((word, i) => (
        <span key={i} aria-hidden="true">
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <m.span
              data-reveal=""
              className="inline-block"
              variants={wordVariants}
            >
              {word}
            </m.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
