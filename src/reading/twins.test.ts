import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { isFabric } from "../pattern/Stitch";
import { twinWorked } from "./twins";
import { upTo } from "./places";

describe("a sweater knitted from the bottom up, drawn as its twin from the top down", () => {
  const td = buildSweater(testSweater, "one");
  const bu = bottomUp(td);
  const drawn = td.stitches.filter(isFabric);
  const ours = bu.stitches.filter(isFabric);
  const worked = (progress: number) => [...twinWorked(bu, td, upTo(progress))];
  const piecesWorked = (progress: number) => [...new Set(drawn.filter((_, at) => worked(progress)[at] === 1).map((stitch) => stitch.piece))].sort();

  it("has a place for each of the twin's stitches, none worked before the cast-on and all of them once it is done", () => {
    expect(worked(0)).toHaveLength(drawn.length);
    expect(worked(0).every((one) => one === 0)).toBe(true);
    expect(worked(bu.stitches.length).every((one) => one === 1)).toBe(true);
  });

  it("works the sleeves first, from the cuffs, then the body, and the yoke last", () => {
    const lastOf = (piece: string) => ours.filter((stitch) => stitch.piece === piece).at(-1)!.id;
    expect(piecesWorked(lastOf("sleeve-left"))).toEqual(["sleeve-left"]);
    expect(piecesWorked(lastOf("sleeve-right"))).toEqual(["sleeve-left", "sleeve-right"]);
    // The body knitted, and its underarms - the top down casts them on - with it.
    expect(piecesWorked(lastOf("body"))).toEqual(["body", "sleeve-left", "sleeve-right"]);
    // The first of the sleeve's stitches is the top down's last of it: the cuff.
    const first = ours.find((stitch) => stitch.piece === "sleeve-left")!;
    const twin = drawn[bu.twins!.fabric[ours.indexOf(first)]];
    const theirs = drawn.filter((stitch) => stitch.piece === "sleeve-left");
    expect(theirs.indexOf(twin)).toBeGreaterThan(theirs.length - 20);
  });

  it("works each stitch the top down has and the bottom up never makes with the one standing half way over it", () => {
    for (const [place, at] of bu.twins!.over) {
      expect(worked(ours[place].id - 1)[at]).toBe(0);
      expect(worked(ours[place].id)[at]).toBe(1);
    }
  });

  it("is worked as far as progress, for a sweater from the top down that names no twins", () => {
    expect([...twinWorked(td, td, upTo(100))].every((one) => one === 0)).toBe(true);
  });
});
