import { describe, expect, it } from "vitest";
import { sweaterById } from "../compiler/designs";
import { buildSweater } from "../compiler/engine/engine";
import { isFabric, isMakeOne } from "../pattern/Stitch";
import { placesOf } from "./places";

/** Paul Klee, whose short rows across the back of the neck increase as they go. */
const { knitting } = buildSweater(sweaterById("paul-klee")!, "l");
const { stitches, rounds, roundKinds } = knitting;
const { down, round } = placesOf(knitting);
const shortRows = rounds.map((ids) => ids.filter((id) => isFabric(stitches[id]))).filter((_, index) => (roundKinds[index] ?? "round") !== "round");
const turn = (from: number, to: number) => { const by = to - from; return by - Math.round(by); };

describe("a stitch made on a short row", () => {
  const made = shortRows.flatMap((ids) => ids.flatMap((id, k) => (isMakeOne(stitches[id]) && k > 0 && k + 1 < ids.length ? [{ id, before: ids[k - 1], after: ids[k + 1] }] : [])));

  it("is there to ask it of", () => expect(made.length).toBeGreaterThan(8));

  it("is as far down as the one it was made beside", () => {
    for (const { id, before } of made) expect(down[id]).toBeCloseTo(down[before], 5);
  });

  it("is round between the stitches either side of it, and on neither", () => {
    for (const { id, before, after } of made) {
      const across = turn(round[before], round[after]);
      expect(turn(round[before], round[id]) / across).toBeCloseTo(0.5, 1);
    }
  });
});

it("has no stitch of a short row more than a row from the one worked before it", () => {
  for (const ids of shortRows) {
    for (let k = 1; k < ids.length; k++) {
      // The join is where the count begins again: a short row runs straight across it.
      if (Math.abs(round[ids[k]] - round[ids[k - 1]]) > 0.5) continue;
      // A column near a turn has fewer rows to share the way between, so theirs are taller: six in a round, at most.
      expect(Math.abs(down[ids[k]] - down[ids[k - 1]]), `stitch ${ids[k]}`).toBeLessThan(0.2);
    }
  }
});
