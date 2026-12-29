import { describe, expect, it } from "vitest";
import { sweaterById } from "../designs";
import { bottomUp } from "./bottom-up";
import { buildSweater } from "./engine";
import { floatCatches } from "../../pattern/floats";
import { longestFloat } from "./rules";
import { type Stitch, isFabric } from "../../pattern/Stitch";
import type { SweaterStitches } from "../../pattern/knitted";

const round = (slots: string) =>
  [...slots].map((slot, k) => ({ id: k + 1, type: "k1", slot, piece: "yoke", links: [] }) as unknown as Stitch);

describe("catching the floats", () => {
  const caught = (slots: string, index = 0, every = false, kind = "round") => {
    const stitches = [{ id: 0, type: "castOn", slot: "A", piece: "yoke", links: [] } as unknown as Stitch, ...round(slots)];
    const rounds: number[][] = [];
    rounds[index] = stitches.slice(1).map((stitch) => stitch.id);
    return floatCatches(stitches, rounds, Array(index + 1).fill(kind), { every }).map((id) => slots[id - 1] + id);
  };

  it("catches a float longer than seven, inside it and never at either end, and leaves seven alone", () => {
    expect(caught("ABBBBBBBA")).toEqual([]);
    expect(caught("ABBBBBBBBA")).toEqual(["B5"]);
    // Sixteen: twice, as evenly as it divides.
    expect(caught("A" + "B".repeat(16) + "A")).toEqual(["B6", "B12"]);
  });

  it("a stitch along in every other round, so catches one above another do not line up", () => {
    expect(caught("ABBBBBBBBA", 1)).toEqual(["B6"]);
  });

  it("counts a float round the end of the round, and catches nothing in a round of one yarn", () => {
    expect(caught("BBBBBAAAB").length).toBe(0);
    expect(caught("BBBBBBBAAAB")).toHaveLength(1);
    expect(caught("AAAAAAAAAAAA")).toEqual([]);
  });

  it("follows every yarn round, where it is asked to: one carried behind short runs of two others is caught along the way", () => {
    // C, then A and B in threes for thirty stitches: no run is long, but C is behind all of them.
    const slots = "CC" + "AAABBB".repeat(5);
    expect(caught(slots)).toEqual([]);
    const found = caught(slots, 0, true);
    expect(found.length).toBeGreaterThanOrEqual(4);
    const at = [1, 2, ...found.map((one) => Number(one.slice(1)))].sort((a, b) => a - b);
    for (let k = 1; k < at.length; k++) expect(at[k] - at[k - 1] - 1).toBeLessThanOrEqual(7);
    // And in a round of two yarns it comes to the same as not asking.
    expect(caught("A" + "B".repeat(16) + "A", 0, true)).toEqual(["B6", "B12"]);
  });

  it("follows them along a short row, where it is asked to, and not from its end to its beginning", () => {
    const long = "B".repeat(16);
    expect(caught(`A${long}A`, 0, false, "wrong")).toEqual([]);
    expect(caught(`A${long}A`, 0, true, "wrong")).toEqual(["B6", "B12"]);
    // Nothing the other side of a run at either end for a float to hang from.
    expect(caught(`${long}A`, 0, true, "wrong")).toEqual([]);
    expect(caught(`A${long}`, 0, true, "wrong")).toEqual([]);
    // Nor behind a run in the middle, where no yarn is wanted both sides of it.
    expect(caught(`A${long}C`, 0, true, "wrong")).toEqual([]);
    expect(caught(`${"AAABBB".repeat(5)}CC`, 0, true, "wrong")).toEqual([]);
    expect(caught(`C${"AAABBB".repeat(5)}C`, 0, true, "wrong").length).toBeGreaterThanOrEqual(3);
    // Nor is the yarn in hand behind itself, though it is knitted both sides of the run.
    expect(caught("BAB" + "B".repeat(15) + "CB", 0, true, "wrong")).toEqual([]);
  });

  /** The longest any yarn goes without being knitted or caught, between two stitches of it in a round, or a row. */
  const uncaught = (built: SweaterStitches) => {
    const longest = { round: 0, row: 0 };
    built.rounds.forEach((ids, index) => {
      const fabric = ids.map((id) => built.stitches[id]).filter(isFabric);
      const closed = built.roundKinds[index] === "round";
      for (const yarn of new Set(fabric.map((stitch) => stitch.slot))) {
        const from = fabric.findIndex((stitch) => stitch.slot === yarn);
        let gap = 0;
        for (let k = 1; k <= (closed ? fabric.length : fabric.length - 1 - from); k++) {
          const stitch = fabric[(from + k) % fabric.length];
          // As far as the next stitch of it, or the next catch on the way to one: every stretch but the one after a row's last.
          const more = closed || fabric.slice(from + k).some((each) => each.slot === yarn);
          if (more && (stitch.slot === yarn || stitch.catch) && new Set(fabric.map((each) => each.slot)).size > 1) longest[closed ? "round" : "row"] = Math.max(longest[closed ? "round" : "row"], gap);
          gap = stitch.slot === yarn || stitch.catch ? 0 : gap + 1;
        }
      }
    });
    return longest;
  };

  it("leaves none in the Whole Earth longer than eight, in its rounds or its short rows, whichever way up", () => {
    for (const neck of ["", "-plain"]) {
      const down = buildSweater(sweaterById(`earth-raglan${neck}`)!, "m");
      const up = bottomUp(down);
      for (const built of [down, up]) {
        const { round, row } = uncaught(built);
        expect(round).toBeLessThanOrEqual(8);
        expect(row).toBeLessThanOrEqual(8);
      }
    }
  }, 120000);

  it("leaves no float in a sampler longer than seven between catches", () => {
    const built = buildSweater(sweaterById("wool-week-strips-once-oldest")!, "l");
    built.rounds.forEach((ids, index) => {
      if (built.roundKinds[index] !== "round") return;
      // A caught stitch breaks its float in two: a different yarn, as far as the float is concerned.
      const pieces = built.stitches.map((stitch) => (stitch.catch ? { ...stitch, slot: `${stitch.slot}*${stitch.id}` } : stitch));
      expect(longestFloat(pieces, ids), built.roundLabels[index]).toBeLessThanOrEqual(8);
    });
    expect(built.stitches.some((stitch) => stitch.catch)).toBe(true);
  }, 120000);
});
