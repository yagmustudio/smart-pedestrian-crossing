import { describe, expect, it } from "vitest";
import {
  CONCEPT,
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
  it("starts the walk at 7 s and extends it once the pace is measured", () => {
    const yellowEnd = CONCEPT.vehicleYellowS;
    expect(conceptRunAt(0.6, 0).phase).toBe("yellow");
    expect(conceptRunAt(0.6, yellowEnd)).toMatchObject({
      phase: "walk",
      walkS: 7,
      ledSeconds: 7,
    });
    expect(conceptRunAt(0.6, yellowEnd + 0.99).walkS).toBe(7);
    expect(conceptRunAt(0.6, yellowEnd + 1)).toMatchObject({
      measured: true,
      walkS: 12,
      ledSeconds: 11,
    });
  });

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
