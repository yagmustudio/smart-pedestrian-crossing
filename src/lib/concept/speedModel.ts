/**
 * Concept model from the team's Week 8 design study: walk time from measured
 * walking speed. This is NOT what the prototype runs (that is src/lib/signal/);
 * the hero uses it to show the concept, and every place that shows it says so.
 *
 * Pure: no React, no clock. Times are in seconds, distances in metres.
 */

export const CONCEPT = {
  /** The 20 cm model crossing at 1:30 scale. */
  crossingM: 6,
  safetyMarginS: 2,
  walkMinS: 7,
  walkMaxS: 20,
  /** Reference speeds at real scale (4.0, 3.0 and 2.0 cm/s on the model). */
  referenceSpeedsMps: [1.2, 0.9, 0.6],
  vehicleYellowS: 3,
  allRedS: 1,
} as const;

/** Demo choice, not a design-study value: the pace counts as measured after this much walking. */
export const MEASURE_AFTER_S = 1;

/** Walk time = crossing length ÷ walking speed + safety margin, limited to 7–20 s. */
export function conceptWalkSeconds(speedMps: number): number {
  const raw = CONCEPT.crossingM / speedMps + CONCEPT.safetyMarginS;
  return Math.min(CONCEPT.walkMaxS, Math.max(CONCEPT.walkMinS, raw));
}

/** One decimal, trailing ".0" dropped: 8.666… → "8.7", 12 → "12", 0.333… → "0.3". */
export function formatTenths(value: number): string {
  return String(Math.round(value * 10) / 10);
}

export type ConceptPhase = "yellow" | "walk" | "allRed" | "done";

export type ConceptRunState = {
  phase: ConceptPhase;
  /** Seconds since the walk started; 0 before it. */
  walkElapsedS: number;
  /** Walk length as currently known: the 7 s minimum until the pace is measured. */
  walkS: number;
  /** Whole seconds left on the LED during the walk (rounded up), else null. */
  ledSeconds: number | null;
  remainingS: number | null;
  measured: boolean;
  /** Distance walked, 0–6 m. */
  positionM: number;
  crossed: boolean;
  /** Seconds of walk left when the walker reached the far curb, once crossed. */
  spareS: number | null;
  /** True once a fixed 7 s walk would have ended. */
  fixedWalkOver: boolean;
};

/**
 * Where a demo run at `speedMps` is after `tS` seconds: yellow for vehicles,
 * then a walk that starts at the 7 s minimum and is recalculated once the pace
 * is measured, then all red, then done.
 */
export function conceptRunAt(speedMps: number, tS: number): ConceptRunState {
  const walkStartS = CONCEPT.vehicleYellowS;
  const fullWalkS = conceptWalkSeconds(speedMps);
  const crossTimeS = CONCEPT.crossingM / speedMps;
  const walkEndS = walkStartS + fullWalkS;

  const walkElapsedS = Math.max(0, Math.min(tS, walkEndS) - walkStartS);
  const measured = walkElapsedS >= MEASURE_AFTER_S;
  const walkS = measured ? fullWalkS : CONCEPT.walkMinS;
  const positionM = Math.min(CONCEPT.crossingM, speedMps * walkElapsedS);
  const crossed = walkElapsedS >= crossTimeS;

  let phase: ConceptPhase = "yellow";
  if (tS >= walkEndS + CONCEPT.allRedS) phase = "done";
  else if (tS >= walkEndS) phase = "allRed";
  else if (tS >= walkStartS) phase = "walk";

  const remainingS = phase === "walk" ? walkS - walkElapsedS : null;
  return {
    phase,
    walkElapsedS,
    walkS,
    ledSeconds: remainingS === null ? null : Math.ceil(remainingS),
    remainingS,
    measured,
    positionM,
    crossed,
    spareS: crossed ? fullWalkS - crossTimeS : null,
    fixedWalkOver: walkElapsedS >= CONCEPT.walkMinS,
  };
}

/** Length of a whole demo run in seconds. */
export function conceptRunSeconds(speedMps: number): number {
  return (
    CONCEPT.vehicleYellowS + conceptWalkSeconds(speedMps) + CONCEPT.allRedS
  );
}

/**
 * What a fixed 7 s walk would have meant at this pace: metres still to go when
 * it ended, or seconds to spare if the walker would have made it.
 */
export function fixedWalkOutcome(
  speedMps: number,
): { kind: "short"; metres: number } | { kind: "spare"; seconds: number } {
  const coveredM = speedMps * CONCEPT.walkMinS;
  if (coveredM < CONCEPT.crossingM)
    return { kind: "short", metres: CONCEPT.crossingM - coveredM };
  return {
    kind: "spare",
    seconds: CONCEPT.walkMinS - CONCEPT.crossingM / speedMps,
  };
}
