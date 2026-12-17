import { describe, expect, it } from "vitest";
import {
  CONCEPT,
  MEASURING,
  conceptRunAt,
  conceptWalkSeconds,
  fixedWalkOutcome,
  formatTenths,
} from "./speedModel";

describe("conceptWalkSeconds", () => {
  it.each([
    [1.2, "7"],
    [0.9, "8.7"],
    [0.6, "12"],
  ])("gives the design-study time at %f m/s", (speed, expected) => {
    expect(formatTenths(conceptWalkSeconds(speed))).toBe(expected);
  });

  it("never goes below the 7 s floor", () => {
    expect(conceptWalkSeconds(1.5)).toBe(CONCEPT.walkMinS);
    expect(conceptWalkSeconds(3)).toBe(CONCEPT.walkMinS);
  });

  it("caps at 20 s for speeds at or below 0.33 m/s", () => {
    expect(conceptWalkSeconds(6 / 18)).toBe(CONCEPT.walkMaxS);
    expect(conceptWalkSeconds(0.33)).toBe(CONCEPT.walkMaxS);
    expect(conceptWalkSeconds(0.1)).toBe(CONCEPT.walkMaxS);
    expect(conceptWalkSeconds(0.34)).toBeLessThan(CONCEPT.walkMaxS);
  });
});

describe("formatTenths", () => {
  it.each([
    [8.666, "8.7"],
    [12, "12"],
    [7.04, "7"],
    [1 / 3, "0.3"],
    [1.8, "1.8"],
  ])("formats %f as %s", (value, text) => {
    expect(formatTenths(value)).toBe(text);
  });
});

describe("conceptRunAt", () => {
  it.each(CONCEPT.referenceSpeedsMps)(
    "measures %f m/s during the yellow and starts the walk with its final time",
    (speed) => {
      const yellowEnd = CONCEPT.vehicleYellowS;
      expect(conceptRunAt(speed, 0)).toMatchObject({
        phase: "yellow",
        measured: false,
        ledSeconds: null,
        positionM: -MEASURING.approachM,
      });
      // Through both markers to the curb well within the 3 s yellow, then standing still.
      const atCurbS = MEASURING.approachM / speed;
      expect(atCurbS).toBeLessThan(yellowEnd - 1);
      expect(conceptRunAt(speed, atCurbS)).toMatchObject({
        phase: "yellow",
        measured: true,
        positionM: 0,
      });
      expect(conceptRunAt(speed, yellowEnd - 0.01)).toMatchObject({
        positionM: 0,
        ledSeconds: null,
      });
      expect(conceptRunAt(speed, yellowEnd)).toMatchObject({
        phase: "walk",
        walkS: conceptWalkSeconds(speed),
        ledSeconds: Math.ceil(conceptWalkSeconds(speed)),
      });
    },
  );

  it.each([
    [1.2, [7, 6, 5, 4, 3, 2, 1]],
    [0.9, [9, 8, 7, 6, 5, 4, 3, 2, 1]],
    [0.6, [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]],
  ])(
    "counts the LED down from the rounded-up walk time at %f m/s, each value once",
    (speed, expected) => {
      const runEndS =
        CONCEPT.vehicleYellowS + conceptWalkSeconds(speed) + CONCEPT.allRedS;
      const shown: number[] = [];
      let previous: number | null = null;
      for (let ms = 0; ms <= runEndS * 1000; ms += 1) {
        const { ledSeconds, phase } = conceptRunAt(speed, ms / 1000);
        if (phase !== "walk") expect(ledSeconds).toBeNull();
        if (ledSeconds !== null && ledSeconds !== previous)
          shown.push(ledSeconds);
        previous = ledSeconds;
      }
      expect(shown).toEqual(expected);
      expect(shown[0]).toBe(Math.ceil(conceptWalkSeconds(speed)));
    },
  );

  it("reaches the far curb 2 s before the walk ends, then shows all red", () => {
    const crossAt = CONCEPT.vehicleYellowS + 6 / 0.9;
    expect(conceptRunAt(0.9, crossAt - 0.01).crossed).toBe(false);
    const crossed = conceptRunAt(0.9, crossAt);
    expect(crossed).toMatchObject({ crossed: true, positionM: 6 });
    expect(crossed.spareS).toBeCloseTo(2);
    const walkEnd = CONCEPT.vehicleYellowS + conceptWalkSeconds(0.9);
    expect(conceptRunAt(0.9, walkEnd).phase).toBe("allRed");
    expect(conceptRunAt(0.9, walkEnd + CONCEPT.allRedS).phase).toBe("done");
  });
});

describe("fixedWalkOutcome", () => {
  it("measures how a fixed 7 s walk would have gone", () => {
    const slow = fixedWalkOutcome(0.6);
    expect(slow.kind === "short" && formatTenths(slow.metres)).toBe("1.8");
    const slower = fixedWalkOutcome(0.9);
    expect(slower.kind === "spare" && formatTenths(slower.seconds)).toBe("0.3");
  });
});
