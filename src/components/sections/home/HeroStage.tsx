"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

type HeroStageProps = {
  labelledBy: string;
  title: ReactNode;
  signal: ReactNode;
  details: ReactNode;
};

/**
 * Hero layout plus the "toward the viewer" scroll effect (≥ 768 px, motion
 * allowed): as the hero leaves, the zebra plane grows and drops, the title
 * rises and fades, and the signal cluster scales up slightly.
 * Content arrives as server-rendered slots.
 */
export function HeroStage({
  labelledBy,
  title,
  signal,
  details,
}: HeroStageProps) {
  const ref = useRef<HTMLElement>(null);
  const tablet = useMediaQuery(MEDIA.tablet);
  const reducedMotion = usePrefersReducedMotion();
  const enabled = tablet && !reducedMotion;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const zebraScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const zebraY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const signalScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  return (
    <section
      ref={ref}
      aria-labelledby={labelledBy}
      className="relative isolate flex min-h-svh flex-col"
    >
      {/* Perspective zebra plane (sm and up); flat static stripes on phones. */}
      <div
        aria-hidden="true"
        data-overflow-ok=""
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[34svh] overflow-hidden [perspective:520px] sm:block"
      >
        <m.div
          className="absolute inset-0 origin-bottom"
          style={enabled ? { scale: zebraScale, y: zebraY } : undefined}
        >
          <div className="absolute -inset-x-1/2 bottom-[-30%] h-[180%] origin-bottom [transform:rotateX(66deg)] bg-[repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-paint)_22%,transparent)_0_88px,transparent_88px_168px)] [mask-image:linear-gradient(to_top,#000_30%,transparent_90%)]" />
        </m.div>
      </div>

      <div className="container-page flex flex-1 flex-col pt-[calc(var(--header-h)+clamp(40px,8vw,120px))] pb-[clamp(40px,12svh,160px)]">
        {/* Rows: title, details, then a flexible filler. The demo spans all three, so when it is
            taller than the left column its extra height goes to the filler, not between lead
            and details. */}
        <div className="grid-page flex-1 gap-y-10 lg:grid-rows-[auto_auto_1fr] lg:gap-y-12">
          <m.div
            className="col-span-full lg:col-span-7 lg:row-start-1"
            style={enabled ? { y: titleY, opacity: titleOpacity } : undefined}
          >
            {title}
          </m.div>
          <m.div
            className="col-span-full origin-top sm:col-span-6 sm:col-start-2 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:self-center"
            style={enabled ? { scale: signalScale } : undefined}
          >
            {signal}
          </m.div>
          <div className="col-span-full lg:col-span-6 lg:row-start-2 lg:self-start">
            {details}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-12 bg-[repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-paint)_16%,transparent)_0_40px,transparent_40px_72px)] sm:hidden"
      />
    </section>
  );
}
