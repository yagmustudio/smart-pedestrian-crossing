"use client";

import "lenis/dist/lenis.css";
import { ReactLenis, type LenisRef } from "lenis/react";
import { cancelFrame, frame, type FrameData } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Lenis smooths mouse-wheel scrolling only; touch stays native (no syncTouch).
 * It runs on Motion's frame loop so scroll and animations share one rAF.
 * Lenis already honours prefers-reduced-motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    function update(data: FrameData) {
      lenisRef.current?.lenis?.raf(data.timestamp);
    }
    // `setup` runs before Motion's own steps, so Lenis never lags a frame behind.
    frame.setup(update, true);
    return () => cancelFrame(update);
  }, []);

  return (
    <ReactLenis root options={{ autoRaf: false }} ref={lenisRef}>
      {children}
    </ReactLenis>
  );
}
