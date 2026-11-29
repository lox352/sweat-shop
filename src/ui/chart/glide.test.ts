import { describe, expect, it } from "vitest";
import { glideTime, hermite, least } from "./glide";

describe("gliding the chart's box", () => {
  it("eases from where it is, as fast as it is going, to rest at its goal", () => {
    expect(hermite(10, 0, 110, 200, 0)).toEqual([10, 0]);
    const [end, speed] = hermite(10, 0.5, 110, 200, 200);
    expect(end).toBe(110);
    expect(speed).toBe(0);
    // Going at the speed it set off at.
    expect(hermite(10, 0.5, 110, 200, 0.001)[1]).toBeCloseTo(0.5, 2);
  });

  it("goes the whole way in one movement, each moment further, never past its goal", () => {
    let last = 0;
    for (let t = 0; t <= 300; t += 10) {
      const [at] = hermite(0, 0, 500, 300, t);
      expect(at).toBeGreaterThanOrEqual(last);
      expect(at).toBeLessThanOrEqual(500);
      last = at;
    }
    expect(last).toBe(500);
  });

  it("takes longer the further it goes, within bounds", () => {
    expect(glideTime(0)).toBe(250);
    expect(glideTime(16)).toBe(250);
    expect(glideTime(400)).toBeGreaterThan(glideTime(100));
    expect(glideTime(1e6)).toBe(550);
    expect(least).toBeLessThan(glideTime(0));
  });
});
