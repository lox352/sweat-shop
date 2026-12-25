import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bodyParts, readBody } from "../../body/body";
import { buildSweater } from "../../compiler/engine/engine";
import { testSweater } from "../../compiler/engine/test-sweater";
import { pose } from "../../physics/pose";
import { coveredBy } from "./covered";

const body = readBody(Uint8Array.from(readFileSync("public/bodies/96.bin")).buffer);
const { knitting } = buildSweater(testSweater, "one");
const { vertices, parts, arms } = body;

/** The test sweater's stitches, with its four edges put round this body: the neck and the hem level, the cuffs square to the arms. */
const worn = (neck: number, hem: number, cuff: number) => {
  const positions = pose(knitting).positions.slice();
  const ring = (piece: string, last: boolean, middle: number[], way: number[]) => {
    const whole = knitting.rounds.filter((_, index) => knitting.roundPieces[index] === piece && knitting.roundKinds[index] === "round");
    const round = whole[last ? whole.length - 1 : 0];
    // Two ways across the way out, square to each other.
    const aside = [way[1], -way[0], 0];
    const size = Math.hypot(...aside);
    const one = aside.map((value) => value / size);
    const other = [way[1] * one[2] - way[2] * one[1], way[2] * one[0] - way[0] * one[2], way[0] * one[1] - way[1] * one[0]];
    round.forEach((id, k) => {
      const turn = (2 * Math.PI * k) / round.length;
      for (let axis = 0; axis < 3; axis++) positions[id * 3 + axis] = middle[axis] + 8 * (Math.cos(turn) * one[axis] + Math.sin(turn) * other[axis]);
    });
  };
  ring("yoke", false, [0, neck, 0], [0, 1, 0]);
  ring("body", true, [0, hem, 0], [0, -1, 0]);
  for (const side of ["left", "right"] as const) {
    const { elbow, wrist } = arms[side];
    const along = wrist.map((value, axis) => value - elbow[axis]);
    const length = Math.hypot(...along);
    const way = along.map((value) => value / length);
    ring(`sleeve-${side}`, true, wrist.map((value, axis) => value + cuff * way[axis]), way);
  }
  return coveredBy(body, knitting, positions);
};
const all = (covered: Uint8Array, which: (v: number) => boolean) => [...covered].filter((_, v) => which(v));
const height = (v: number) => vertices[v * 3 + 1];
const past = (v: number, side: "left" | "right") => {
  const { elbow, wrist } = arms[side];
  const length = Math.hypot(...wrist.map((value, axis) => value - elbow[axis]));
  return wrist.reduce((sum, value, axis) => sum + ((vertices[v * 3 + axis] - value) * (value - elbow[axis])) / length, 0);
};

describe("what of somebody is inside their sweater", () => {
  it("is the trunk from the neck to the hem, and not the head", () => {
    const covered = worn(4, -50, 0);
    const trunk = (v: number) => parts[v] === bodyParts.trunk;
    expect(new Set(all(covered, (v) => trunk(v) && height(v) < 3.9 && height(v) > -49.9))).toEqual(new Set([1]));
    expect(new Set(all(covered, (v) => trunk(v) && height(v) < -50.1))).toEqual(new Set([0]));
    expect(new Set(all(covered, (v) => parts[v] === bodyParts.head && height(v) > 4.1))).toEqual(new Set([0]));
  });

  it("is each arm to its cuff, wherever on the arm that is, and a hand beside the hem is not", () => {
    for (const cuff of [-3, 0, 6]) {
      const covered = worn(4, -90, cuff);
      for (const side of ["left", "right"] as const) {
        const arm = (v: number) => parts[v] === bodyParts[side];
        expect(new Set(all(covered, (v) => arm(v) && past(v, side) < cuff - 0.1))).toEqual(new Set([1]));
        expect(new Set(all(covered, (v) => arm(v) && past(v, side) > cuff + 0.1))).toEqual(new Set([0]));
      }
    }
  });
});
