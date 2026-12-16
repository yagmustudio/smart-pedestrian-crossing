"use client";

import { MEDIA, useMediaQuery } from "./useMediaQuery";

/** True when the visitor asked for reduced motion. False on the server. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(MEDIA.reducedMotion);
}
