import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { holdRegions, knittedFromHeld, onHoldAt, pieceName } from "./holds";
import { soFarOf, upTo } from "./places";
import { segmentsOf } from "./segments";
import { testSweater, testSweaterDivided as dividedAs } from "../compiler/engine/test-sweater";
import { indexRounds } from "./progress";
import hamefarin from "../compiler/designs/hamefarin";

const built = buildSweater(testSweater, "one");
const index = indexRounds(built.rounds, built.roundLabels, built.roundPieces, testSweater.pieces);
const roundsOf = (piece: string) => {
  const span = index.pieces.find((one) => one.id === piece)!;
  return built.rounds.slice(span.first - 1, span.last);
};
const yokeLast = roundsOf("yoke").at(-1)!;
/** The body's underarm cast-ons, the right sleeve's four and then the left's. */
const underarms = roundsOf("body")[0].filter((id) => built.stitches[id].type === "castOn");
/** The step that takes a holder's stitches up, or the last of those that hold them, a step a stitch: by which they are held. */
const step = (type: string, holder: string) =>
  built.stitches.filter((stitch) => stitch.type === type && stitch.holder === holder).at(-1)!.id;

describe("stitches put on hold", () => {
  it("are recorded as runs of the round they were held from, with the edge cast on in their place and the steps that hold and take them up", () => {
    expect(built.holds).toEqual([
      {
        holder: "sleeve-right",
        stitches: yokeLast.slice(8, 16),
        parts: [{ at: step("hold", "sleeve-right"), stitches: yokeLast.slice(8, 16) }],
        edge: underarms.slice(0, 4),
        heldAt: step("hold", "sleeve-right"),
        resumedAt: step("resume", "sleeve-right"),
      },
      {
        holder: "sleeve-left",
        stitches: yokeLast.slice(32, 40),
        parts: [{ at: step("hold", "sleeve-left"), stitches: yokeLast.slice(32, 40) }],
        edge: underarms.slice(4, 8),
        heldAt: step("hold", "sleeve-left"),
        resumedAt: step("resume", "sleeve-left"),
      },
    ]);
  });

  it("are recorded so in every size of Hamefarin, a sleeve's worth each, with the underarm it picks up out of", () => {
    for (const size of hamefarin.sizes) {
      const knitting = buildSweater(hamefarin, size.id);
      expect(knitting.holds.map((held) => held.holder)).toEqual(["sleeve-right", "sleeve-left"]);
      for (const held of knitting.holds) {
        expect(knitting.stitches.filter((stitch) => stitch.type === "hold" && stitch.holder === held.holder).map((stitch) => stitch.links[0])).toEqual(held.stitches);
        expect(held.resumedAt).toBeGreaterThan(held.heldAt);
        const pickedUp = knitting.stitches.filter((stitch) => stitch.type === "pickUp" && stitch.piece === held.holder);
        expect(pickedUp.map((stitch) => stitch.from).sort()).toEqual([...held.edge!].sort());
      }
    }
  });
});

describe("a stitch put on hold", () => {
  it("is knitted into by the first stitch of its sleeve over it, which is where the knitting is taken to be while it is held", () => {
    for (const held of built.holds) {
      const first = roundsOf(held.holder)[0];
      for (const id of held.stitches) {
        const over = knittedFromHeld(built.stitches, id)!;
        expect(first).toContain(over);
        expect(built.stitches[over].links[0]).toBe(id);
      }
    }
    // And nothing is, for a stitch never held.
    expect(knittedFromHeld(built.stitches, yokeLast[0])).toBeUndefined();
  });
});

describe("a region on hold", () => {
  const [right, left] = holdRegions(built.stitches, built.holds);
  const sleeve = roundsOf("sleeve-left");

  it("is the held stitches, those picked up out of the underarm to go round with them, and every stitch knitted from them: the whole sleeve", () => {
    const expected = [...yokeLast.slice(32, 40), ...sleeve.flat()];
    expect([...left.region].sort((a, b) => a - b)).toEqual(expected.sort((a, b) => a - b));
    expect([...right.region].sort((a, b) => a - b)).toEqual(
      [...yokeLast.slice(8, 16), ...roundsOf("sleeve-right").flat()].sort((a, b) => a - b),
    );
  });

  it("leaves out the underarm cast-on it picks up out of, which the body knits on from", () => {
    expect(left.edge).toHaveLength(4);
    left.edge!.forEach((id) => expect(left.region.has(id)).toBe(false));
    roundsOf("body").flat().forEach((id) => expect(left.region.has(id)).toBe(false));
    expect([...right.region].some((id) => left.region.has(id))).toBe(false);
  });

  it("is on hold from the step that holds it until the step that takes it up again", () => {
    const holding = (progress: number) => onHoldAt([right, left], upTo(progress)).map((region) => region.holder);
    expect(holding(right.heldAt - 1)).toEqual([]);
    expect(holding(right.heldAt)).toEqual(["sleeve-right"]);
    expect(holding(left.heldAt)).toEqual(["sleeve-right", "sleeve-left"]);
    expect(holding(left.resumedAt! - 1)).toEqual(["sleeve-right", "sleeve-left"]);
    expect(holding(left.resumedAt!)).toEqual(["sleeve-right"]);
    expect(holding(right.resumedAt!)).toEqual([]);
    expect(holding(built.stitches.length)).toEqual([]);
  });

  it("is on hold where its own piece has got to, the pieces knitted in any order", () => {
    const [, leftSleeve, rightSleeve] = segmentsOf(built).segments;
    expect([built.stitches[leftSleeve.first].holder, built.stitches[rightSleeve.first].holder]).toEqual(["sleeve-left", "sleeve-right"]);
    const body = leftSleeve.waits.at(-1)!.through + 20;
    const holding = (at: number[], hand: number) => onHoldAt([right, left], soFarOf(built, { at, hand })).map((region) => region.holder);
    // The right sleeve begun before the left: the left's stitches still on hold, wherever the body is.
    expect(holding([body, leftSleeve.first - 1, rightSleeve.first + 5], 2)).toEqual(["sleeve-left"]);
    expect(holding([body, leftSleeve.first - 1, rightSleeve.first + 5], 0)).toEqual(["sleeve-left"]);
    expect(holding([body, leftSleeve.first + 5, rightSleeve.first - 1], 1)).toEqual(["sleeve-right"]);
    expect(holding([body, leftSleeve.first + 5, rightSleeve.first + 5], 0)).toEqual([]);
  });

  it("stays on hold, with nothing to take it up yet", () => {
    const waiting = { ...left, resumedAt: undefined };
    expect(onHoldAt([waiting], upTo(built.stitches.length)).map((region) => region.holder)).toEqual(["sleeve-left"]);
  });
});

describe("a block of stitches held a part at a time", () => {
  it("is one block, with the stitches cast on between its parts as its edge, and is taken up whole", () => {
    // The right sleeve's eight held four and four, half its underarm cast on after each.
    const one = buildSweater(
      dividedAs([
        { work: 8 },
        { hold: "sleeve-right", count: 4, castOn: 2 },
        { hold: "sleeve-right", count: 4, castOn: 2 },
        { work: 16 },
        { hold: "sleeve-left", count: 8, castOn: 4 },
        { work: 8 },
      ]),
      "one",
    );
    const right = one.holds.find((held) => held.holder === "sleeve-right")!;
    expect(right.stitches).toEqual(yokeLast.slice(8, 16));
    expect(right.parts.map((part) => part.stitches)).toEqual([yokeLast.slice(8, 12), yokeLast.slice(12, 16)]);
    expect(right.heldAt).toBe(right.parts[0].at);
    expect(right.edge).toHaveLength(4);
    // Taken up whole: the sleeve's first round knits all eight.
    const resume = one.stitches[right.resumedAt!];
    expect(resume.count).toBe(8);
    const knitted = one.stitches.filter((stitch) => stitch.piece === "sleeve-right" && stitch.type === "k1" && right.stitches.includes(stitch.links[0]));
    expect(knitted).toHaveLength(8);
  });

  it("straddling the beginning of the round, held as it begins and as it ends, is in its order round the needle", () => {
    const one = buildSweater(
      dividedAs([
        { hold: "sleeve-right", count: 4, castOn: 0 },
        { work: 12 },
        { hold: "sleeve-left", count: 8, castOn: 4 },
        { work: 20 },
        { hold: "sleeve-right", count: 4, castOn: 4 },
      ]),
      "one",
    );
    const right = one.holds.find((held) => held.holder === "sleeve-right")!;
    expect(right.stitches).toEqual([...yokeLast.slice(44, 48), ...yokeLast.slice(0, 4)]);
  });

  it("must be one block: stitches worked between two parts make them two", () => {
    expect(() =>
      buildSweater(
        dividedAs([
          { work: 8 },
          { hold: "sleeve-right", count: 4, castOn: 2 },
          { work: 2 },
          { hold: "sleeve-right", count: 4, castOn: 2 },
          { work: 14 },
          { hold: "sleeve-left", count: 8, castOn: 4 },
          { work: 8 },
        ]),
        "one",
      ),
    ).toThrow(/not one block/);
  });
});

describe("what a piece or a holder is called", () => {
  const pieces = [
    { id: "yoke", label: "Yoke" },
    { id: "body", label: "Body" },
    { id: "sleeve-left", label: "Left sleeve" },
    { id: "sleeve-right", label: "Right sleeve" },
  ];

  it("is what the design calls it", () => {
    expect(pieceName("sleeve-left", pieces)).toBe("Left sleeve");
    expect(pieceName("sleeve-left", [{ id: "sleeve-left", label: "Left arm" }])).toBe("Left arm");
  });

  it("from the bottom up, is each underarm on hold, and its graft, by the pieces it is of", () => {
    expect(pieceName("sleeve-left-underarm", pieces)).toBe("Left sleeve's underarm");
    expect(pieceName("body-right-underarm", pieces)).toBe("Body's right underarm");
    expect(pieceName("graft-sleeve-right-underarm", pieces)).toBe("Right underarm");
  });

  it("is its id, where it is none of these", () => {
    expect(pieceName("collar", pieces)).toBe("collar");
  });
});
