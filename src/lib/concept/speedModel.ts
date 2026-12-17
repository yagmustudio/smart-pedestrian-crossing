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

/**
 * Demo choices, not design-study values. The walker starts on the sidewalk this far
 * before the curb and passes two sensor markers on the way; the pace is known at the
 * second marker. The slowest reference pace reaches the curb in 1.5 s, well within the
 * 3 s vehicle yellow, so the walk always starts with its final time already set.
 */
export const MEASURING = {
  approachM: 0.9,
  /** Sensor markers, in metres before the curb, in the order the walker passes them. */
  markersBeforeCurbM: [0.65, 0.25],
} as const;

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
  /** The walk time, set from the measured pace before the walk starts. */
  walkS: number;
  /** Whole seconds left on the LED during the walk (rounded up), else null (dark). */
  ledSeconds: number | null;
  remainingS: number | null;
  /** True once the walker has passed the second sensor marker. */
  measured: boolean;
  /** Metres from the curb: negative on the sidewalk while measuring, 0–6 m on the crossing. */
  positionM: number;
  crossed: boolean;
  /** Seconds of walk left when the walker reached the far curb, once crossed. */
  spareS: number | null;
  /** True once a fixed 7 s walk would have ended. */
  fixedWalkOver: boolean;
};

/**
 * Where a demo run at `speedMps` is after `tS` seconds. During the 3 s vehicle
 * yellow the walker approaches the curb through both sensor markers, so the pace
 * is measured before the walk. The walk then starts with its final time, the
 * walker crosses at the same pace, and all red follows before the run is done.
 */
export function conceptRunAt(speedMps: number, tS: number): ConceptRunState {
  const walkStartS = CONCEPT.vehicleYellowS;
  const walkS = conceptWalkSeconds(speedMps);
  const crossTimeS = CONCEPT.crossingM / speedMps;
  const walkEndS = walkStartS + walkS;
  const secondMarkerM =
    MEASURING.markersBeforeCurbM[MEASURING.markersBeforeCurbM.length - 1] ?? 0;
  const measuredAtS = (MEASURING.approachM - secondMarkerM) / speedMps;

  const walkElapsedS = Math.max(0, Math.min(tS, walkEndS) - walkStartS);
  const atCurbS = MEASURING.approachM / speedMps;
  const approachM = tS >= atCurbS ? 0 : speedMps * tS - MEASURING.approachM;
  const positionM =
    tS < walkStartS
      ? approachM
      : Math.min(CONCEPT.crossingM, speedMps * walkElapsedS);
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
    measured: tS >= measuredAtS,
    positionM,
    crossed,
    spareS: crossed ? walkS - crossTimeS : null,
    fixedWalkOver: walkElapsedS >= CONCEPT.walkMinS,
  };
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
