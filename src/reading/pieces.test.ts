import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import type { SweaterStitches } from "../pattern/knitted";
import { piecesOffered, waitingFor } from "./pieces";
import { placesOf } from "./places";
import { indexRounds } from "./progress";
import { segmentsOf } from "./segments";

const down = buildSweater(testSweater, "one");
const up = bottomUp(buildSweater(testSweater, "one"));
const indexOf = (knitting: SweaterStitches) => indexRounds(knitting.rounds, knitting.roundLabels, knitting.roundPieces, testSweater.pieces);

describe("the pieces a knitter is offered", () => {
  const index = indexOf(down);
  const [, left, right] = segmentsOf(down).segments;
  const divided = left.waits.at(-1)!.through;

  it("are named for the piece each goes on with, as the panel names it", () => {
    // In the yoke, the first is the yoke; past the divide, the body it goes on into.
    expect(piecesOffered(down, placesOf(down, { progress: 30 }), index, testSweater.pieces).map((piece) => piece.name)).toEqual(["Yoke", "Left sleeve", "Right sleeve"]);
    const past = piecesOffered(down, { at: [divided, left.first + 3, right.first - 1], hand: 0 }, index, testSweater.pieces);
    expect(past.map((piece) => piece.name)).toEqual(["Body", "Left sleeve", "Right sleeve"]);
    // Each begun and not finished says its round, as the panel counts it; one not begun, none.
    const pickUp = index.roundOf.get(left.first + 4)!;
    expect(past[1].round).toEqual({ row: index.rows[pickUp - 1], of: index.pieces.find((span) => span.label === "Left sleeve")!.lastRow });
    expect(past[2].round).toBeUndefined();
    expect(past.map(({ index: at, ready }) => [at, ready])).toEqual([[0, true], [1, true], [2, true]]);
  });

  it("from the bottom up, name the grafts for the underarms they close", () => {
    const pieces = piecesOffered(up, placesOf(up, { progress: 0 }), indexOf(up), testSweater.pieces);
    expect(pieces.map((piece) => piece.name)).toEqual(["Left sleeve", "Right sleeve", "Body", "Left sleeve's underarm", "Right sleeve's underarm"]);
    // Each sleeve and the body can be begun; the grafts wait.
    expect(pieces.map((piece) => piece.ready)).toEqual([true, true, true, false, false]);
  });
});

describe("what the piece in hand waits for", () => {
  it("is nothing where it can go on", () => {
    const index = indexOf(down);
    expect(waitingFor(piecesOffered(down, placesOf(down, { progress: 30 }), index), 0, index)).toBeUndefined();
  });

  it("is a piece to finish, where the round in hand takes up its last stitches", () => {
    const index = indexOf(up);
    const [sleeve, other, body] = segmentsOf(up).segments;
    // The body knitted to the round that joins the sleeves, the first sleeve not begun.
    const joins = body.waits[0];
    const [, , , graft, otherGraft] = segmentsOf(up).segments;
    const places = { at: [Math.max(sleeve.first - 1, 0), other.first - 1, joins.at - 1, graft.first - 1, otherGraft.first - 1], hand: 2 };
    const offered = piecesOffered(up, places, index, testSweater.pieces);
    expect(offered[2].ready).toBe(false);
    const waiting = waitingFor(offered, 2, index)!;
    expect(waiting.piece.name).toBe("Left sleeve");
    expect(waiting.to).toBe("finished");
  });

  it("is a round of a piece, where the piece in hand goes on from one part way through it", () => {
    const index = indexOf(down);
    const [, left, right] = segmentsOf(down).segments;
    // The sleeve begun as far as the body's dividing round allows, the body not through it: the sleeve's next stitch needs more of it.
    const last = left.waits.at(-1)!;
    const places = { at: [last.through - 1, last.at - 1, right.first - 1], hand: 1 };
    const offered = piecesOffered(down, places, index, testSweater.pieces);
    expect(offered[1].ready).toBe(false);
    const waiting = waitingFor(offered, 1, index)!;
    expect(waiting.piece.name).toBe("Body");
    // To the end of the dividing round, which is not the body's last.
    const dividing = down.roundLabels.indexOf("Body · dividing round") + 1;
    expect(index.roundOf.get(last.through)).toBe(dividing);
    expect(waiting.to).toEqual({ row: index.rows[dividing - 1], of: index.pieces.find((span) => span.label === "Body")!.lastRow });
  });
});
