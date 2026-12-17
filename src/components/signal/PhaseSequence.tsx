"use client";

import { lazy, Suspense, type ReactNode } from "react";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

// Its own chunk: phones, tablets and reduced-motion visitors never download GSAP.
const PinnedPhases = lazy(() =>
  import("./PinnedPhases").then((module) => ({ default: module.PinnedPhases })),
);

/**
 * E. One crossing, six phases. Desktop with motion gets the pinned, scrubbed
 * stage; everywhere else the server-rendered `stacked` list stays. The stacked
 * list is also shown while the stage's code loads (useMediaQuery is false on the
 * server, so there is no hydration mismatch).
 */
export function PhaseSequence({ stacked }: { stacked: ReactNode }) {
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();
  if (!desktop || reducedMotion) return stacked;
  return (
    <Suspense fallback={stacked}>
      <PinnedPhases />
    </Suspense>
  );
}
