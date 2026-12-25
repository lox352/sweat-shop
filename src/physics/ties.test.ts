import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { cmPerUnit } from "../constants";
import { columnsOf } from "./columns";
import { pose } from "./pose";
import { spring } from "./ties";
import { defaultTuning } from "./tuning";

const { knitting } = buildSweater(testSweater, "one");
const cm = cmPerUnit({ stitchesPer10cm: 5 });
const posed = pose(knitting, { armAngle: 12 }).positions;

describe("the spring of the fabric", () => {
  it("lets a column lie flat, whatever bend it was posed with", () => {
    const x = Float64Array.from(posed, (value) => value * cm);
    const above = columnsOf(knitting.stitches);
    /** How far the stitches lie from half way between the one above and the one below. */
    const bent = () => {
      const lines = knitting.stitches.flatMap(({ id }) => (above[id] >= 0 && above[above[id]] >= 0 ? [[id, above[id], above[above[id]]]] : []));
      return lines.reduce((sum, [p, m, q]) => sum + Math.hypot(...[0, 1, 2].map((axis) => (x[p * 3 + axis] + x[q * 3 + axis]) / 2 - x[m * 3 + axis])), 0) / lines.length;
    };
    const before = bent();
    const tie = spring(knitting, posed, cm, defaultTuning, { fold: 0.3, square: 0 });
    for (let step = 0; step < 200; step++) tie.apply(x);
    expect(bent()).toBeLessThan(before / 2);
  });
});
