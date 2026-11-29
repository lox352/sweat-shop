import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { isFabric, worksInto } from "../pattern/Stitch";
import { belowOf, neighboursOf, touching } from "./neighbours";

const { stitches } = buildSweater(testSweater, "one");
const near = neighboursOf(stitches);
const fabric = stitches.filter(isFabric);

describe("what a stitch touches in the knitting", () => {
  it("is the stitch worked before it and the one worked after, each the other's, past any steps", () => {
    for (const stitch of fabric) {
      const after = near.after[stitch.id];
      if (after >= 0) {
        expect(near.before[after]).toBe(stitch.id);
        // Nothing but steps between the two.
        for (let id = stitch.id + 1; id < after; id++) expect(isFabric(stitches[id]), `between ${stitch.id} and ${after}`).toBe(false);
      }
    }
    // Every stitch has one before it but where the yarn is joined in: each sleeve's first, picked up.
    const first = fabric.filter((stitch) => near.before[stitch.id] < 0);
    expect(first.map((stitch) => stitch.type)).toEqual(["pickUp", "pickUp"]);
    // And one after it but the last of each piece.
    expect(fabric.filter((stitch) => near.after[stitch.id] < 0).length).toBeLessThanOrEqual(3);
  });

  it("is the last stitch cast on, for the first: the round is joined, and the yarn's own way on from the last is into the next round", () => {
    const cast = fabric.filter((stitch) => stitch.type === "castOn" && stitch.piece === "yoke").map((stitch) => stitch.id);
    const [first, last] = [cast[0], cast[cast.length - 1]];
    expect(near.before[first]).toBe(last);
    expect(near.joined.get(last)).toBe(first);
    expect(near.after[last]).toBeGreaterThan(last);
    expect(touching(stitches, last)).toContain(first);
  });

  it("is what it is knitted into, and what is knitted into it", () => {
    for (const stitch of fabric) {
      for (const below of worksInto(stitch)) {
        expect(near.worked[below]).toBe(stitch.id);
        expect(belowOf(stitches, stitch.id)).toContain(below);
      }
    }
    // A decrease stands on two, a make-one on none.
    const decrease = fabric.find((stitch) => stitch.type === "k2tog")!;
    expect(belowOf(stitches, decrease.id)).toHaveLength(2);
    const made = fabric.find((stitch) => stitch.type === "m1")!;
    expect(belowOf(stitches, made.id)).toEqual([]);
    // What is bound off has nothing knitted into it.
    for (const stitch of fabric.filter((one) => one.type === "bindOff")) expect(near.worked[stitch.id]).toBe(-1);
  });

  it("is, for an underarm's cast-on, the body's stitch knitted into it and the sleeve's picked up out of it", () => {
    expect(near.picked.size).toBeGreaterThan(0);
    for (const [edge, picked] of near.picked) {
      expect(stitches[edge].type).toBe("castOn");
      expect(stitches[near.worked[edge]].piece).toBe("body");
      for (const id of picked) {
        expect(stitches[id].piece).toMatch(/^sleeve/);
        expect(belowOf(stitches, id)).toEqual([edge]);
      }
    }
  });

  it("goes both ways: whatever a stitch touches touches it", () => {
    for (const stitch of fabric) {
      for (const other of touching(stitches, stitch.id)) expect(touching(stitches, other), `${stitch.id} and ${other}`).toContain(stitch.id);
    }
  });
});
