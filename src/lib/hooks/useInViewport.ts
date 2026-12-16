"use client";

import { useInView } from "motion/react";
import { useSyncExternalStore, type RefObject } from "react";

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** True while the document tab is visible. */
export function usePageVisible(): boolean {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
}

/**
 * True while the element is on screen AND the tab is visible. Use it to start
 * and stop requestAnimationFrame loops and audio.
 */
export function useInViewport(ref: RefObject<Element | null>): boolean {
  const inView = useInView(ref);
  const visible = usePageVisible();
  return inView && visible;
}
