"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  advance,
  createInitialState,
  deriveOutputs,
  registerInput,
  type InputSource,
  type SignalState,
} from "@/lib/signal/engine";

type Options = {
  /** Start as if vehicles had already been green this long (the hero uses 5000). */
  vehiclesAlreadyGreenMs?: number;
  /** False while off-screen or the tab is hidden: the rAF loop stops. */
  active: boolean;
};

/** Needs a frame loop: a crossing, a waiting request, or the min-green bar is moving. */
function needsTicking(state: SignalState, now: number): boolean {
  return (
    state.phase !== "listening" ||
    state.pending ||
    deriveOutputs(state, now).minGreenRemainingMs > 0
  );
}

/**
 * Runs the pure signal engine on a real clock. The simulation clock starts at
 * 0 the first time the component is active, so server and client render the
 * same idle state. While inactive the loop stops; on return, advance() catches
 * up every boundary that passed.
 */
export function useSignalEngine({ vehiclesAlreadyGreenMs, active }: Options) {
  const [state, setState] = useState<SignalState>(() =>
    createInitialState(0, { vehiclesAlreadyGreenMs }),
  );
  const [now, setNow] = useState(0);
  const origin = useRef<number | null>(null);

  const clock = useCallback(() => {
    if (origin.current === null) origin.current = performance.now();
    return performance.now() - origin.current;
  }, []);

  const sync = useCallback(() => {
    const t = clock();
    setNow(t);
    setState((s) => advance(s, t));
  }, [clock]);

  const ticking = active && needsTicking(state, now);

  // Frame loop while something is moving; also catches up after a pause.
  useEffect(() => {
    if (!active) return;
    let frame = requestAnimationFrame(function loop() {
      sync();
      if (ticking) frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, ticking, sync]);

  const input = useCallback(
    (source: InputSource) => {
      const t = clock();
      setNow(t);
      // Advance in the same update so an immediate start shows without a stale frame.
      setState((s) => advance(registerInput(s, source, t), t));
    },
    [clock],
  );

  const reset = useCallback(() => {
    origin.current = performance.now();
    setNow(0);
    setState(createInitialState(0, { vehiclesAlreadyGreenMs }));
  }, [vehiclesAlreadyGreenMs]);

  return { state, now, outputs: deriveOutputs(state, now), input, reset };
}
