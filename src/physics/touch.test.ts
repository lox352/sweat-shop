import { describe, expect, it } from "vitest";
import { testBody } from "./test-body";
import { distanceAt, touchOf } from "./touch";

/** How wide the field's cells are, in centimetres. */
const cell = 0.6;

describe("how far a point is from somebody's skin", () => {
  const { whole, trunk, arms } = touchOf(testBody());

  it("is more than nothing outside, less inside, and about right between", () => {
    // To within one of its cells. The trunk is round, 11.5cm from its middle, and there are no arms in front of it.
    for (const out of [-2, -1, 0, 1, 2]) {
      expect(Math.abs(distanceAt(trunk, 0, -30, 11.5 + out) - out), `${out}cm out`).toBeLessThan(cell);
      expect(Math.abs(distanceAt(whole, 0, -30, 11.5 + out) - out), `${out}cm out`).toBeLessThan(cell);
    }
  });

  it("points straight out", () => {
    const out = new Float64Array(3);
    distanceAt(trunk, 0, -30, 12, out);
    expect(out[2]).toBeGreaterThan(0.99);
  });

  it("feels an arm in the arms' field and not in the trunk's", () => {
    const { elbow } = testBody().arms.left;
    expect(distanceAt(arms, ...elbow)).toBeLessThan(-1);
    expect(distanceAt(trunk, ...elbow)).toBeGreaterThan(0);
  });
});
