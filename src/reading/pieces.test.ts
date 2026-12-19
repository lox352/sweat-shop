import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import type { SweaterStitches } from "../pattern/knitted";
import { momentOf, pieceOfView, piecesOffered, waitingFor } from "./pieces";
import { type Places, movedTo, placesOf } from "./places";
import { indexRounds } from "./progress";
import { segmentsOf } from "./segments";
import { chartViews } from "./views";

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

describe("the moments to say the pieces can be knitted in any order", () => {
  const names = (pieces: readonly { name: string }[]) => pieces.map((piece) => piece.name);

  it("from the top down, say so through the round after the divide, in the pattern's order", () => {
    const index = indexOf(down);
    const [body, left, right] = segmentsOf(down).segments;
    const moment = (places: Places) => momentOf(down, places, piecesOffered(down, places, index, testSweater.pieces), index);
    // The dividing round puts the sleeves on hold; the next is the first all after it.
    const dividing = index.roundOf.get(left.waits[1].through)!;
    const [roundEnd, nextEnd] = [index.rounds[dividing - 1].at(-1)!, index.rounds[dividing].at(-1)!];
    expect(index.roundOf.get(right.waits[1].through)).toBe(dividing);
    expect(moment(placesOf(down, { progress: 0 }))).toBeUndefined();
    expect(moment(placesOf(down, { progress: left.waits[0].through + 1 }))).toBeUndefined();
    for (const progress of [roundEnd, roundEnd + 1, nextEnd - 1]) {
      const at = moment(placesOf(down, { progress }));
      expect(at?.kind, `at ${progress}`).toBe("opened");
      expect(names([at!.hand]), `at ${progress}`).toEqual(["Body"]);
      expect(names(at!.others), `at ${progress}`).toEqual(["Left sleeve", "Right sleeve"]);
    }
    expect(moment(placesOf(down, { progress: nextEnd }))).toBeUndefined();
    // Once a sleeve is begun, nothing more to say.
    expect(moment({ at: [roundEnd + 1, left.first + 3, right.first - 1], hand: 0 })).toBeUndefined();
    expect(body.last).toBeGreaterThan(nextEnd);
  });

  it("say a piece finished, and what is next as the pattern goes, until anything else moves", () => {
    const index = indexOf(down);
    const [body, left, right] = segmentsOf(down).segments;
    const offered = (places: Places) => piecesOffered(down, places, index, testSweater.pieces);
    // In the pattern's order, the body finished: on to the left sleeve, the right still to choose instead.
    const before = placesOf(down, { progress: body.last - 5 });
    const after = movedTo(down, before, body.last);
    expect(after.hand).toBe(1);
    const finished = momentOf(down, after, offered(after), index, { before, after });
    expect(finished?.kind).toBe("finished");
    expect(finished?.kind === "finished" && names([finished.finished, finished.hand, ...finished.others])).toEqual(["Body", "Left sleeve", "Right sleeve"]);
    // A stitch on, or another piece taken in hand, and it is said.
    const on = movedTo(down, after, after.at[1] + 1);
    expect(momentOf(down, on, offered(on), index, { before, after })).toBeUndefined();
    const other = { at: after.at, hand: 2 };
    expect(momentOf(down, other, offered(other), index, { before, after })).toBeUndefined();
    // Out of order, the left sleeve finished with the body in hand to go back to.
    const sleeving = { at: [body.last - 5, left.last - 2, right.first - 1], hand: 1 };
    const back = movedTo(down, sleeving, left.last);
    expect(back.hand).toBe(0);
    const backTo = momentOf(down, back, offered(back), index, { before: sleeving, after: back });
    expect(backTo?.kind === "finished" && [names([backTo.finished, backTo.hand, ...backTo.others]), backTo.hand.begun]).toEqual([["Left sleeve", "Body", "Right sleeve"], true]);
  });

  it("from the bottom up, say any piece can be begun with, and the grafts once the joining round is knitted", () => {
    const index = indexOf(up);
    const [leftSleeve, rightSleeve, body] = segmentsOf(up).segments;
    const moment = (places: Places) => momentOf(up, places, piecesOffered(up, places, index, testSweater.pieces), index);
    const start = moment(placesOf(up, { progress: 0 }));
    expect(start?.kind).toBe("start");
    expect([names([start!.hand]), names(start!.others)]).toEqual([["Left sleeve"], ["Right sleeve", "Body"]]);
    expect(moment(placesOf(up, { progress: 1 }))).toBeUndefined();
    // Another piece taken in hand first: not the pattern's beginning, and the knitter knows.
    expect(moment({ at: placesOf(up, { progress: 0 }).at, hand: 2 })).toBeUndefined();
    // The sleeves knitted, the body ready all along: nothing to say as it goes on to the joining round.
    expect(moment(placesOf(up, { progress: leftSleeve.last + 3 }))).toBeUndefined();
    expect(moment(placesOf(up, { progress: body.first + 20 }))).toBeUndefined();
    // The joining round knitted, which holds the underarms: the grafts can be. Taking up a sleeve is a step; its stitches are of the round.
    let joinedAt = body.waits[1].at;
    while (!index.roundOf.has(joinedAt)) joinedAt++;
    const joining = index.roundOf.get(joinedAt)!;
    expect(index.rounds[joining - 1][0]).toBeLessThan(body.waits[1].at);
    const [roundEnd, nextEnd] = [index.rounds[joining - 1].at(-1)!, index.rounds[joining].at(-1)!];
    expect(moment(placesOf(up, { progress: roundEnd - 1 }))).toBeUndefined();
    const opened = moment(placesOf(up, { progress: roundEnd }));
    expect(opened?.kind).toBe("opened");
    expect([names([opened!.hand]), names(opened!.others)]).toEqual([["Yoke"], ["Left sleeve's underarm", "Right sleeve's underarm"]]);
    expect(moment(placesOf(up, { progress: nextEnd }))).toBeUndefined();
    expect(rightSleeve.last).toBeLessThan(body.first);
  });

  it("say nothing once every piece is finished", () => {
    const index = indexOf(down);
    const last = down.stitches.length - 1;
    const done = placesOf(down, { progress: last });
    const before = placesOf(down, { progress: last - 3 });
    expect(momentOf(down, done, piecesOffered(down, done, index, testSweater.pieces), index, { before, after: done })).toBeUndefined();
  });
});

describe("the piece a view of the chart is of", () => {
  it("is the one the knitting is in as it comes to the view, either way up", () => {
    const of = (knitting: SweaterStitches) => chartViews(knitting, testSweater.pieces).filter((view) => !view.stageOf).map((view) => [view.label, pieceOfView(knitting, view)]);
    // From the top down, the yoke's view and the body's are the first piece's; each sleeve's, its own.
    expect(of(down)).toEqual([["From the neck", 0], ["Body", 0], ["Right sleeve", 2], ["Left sleeve", 1]]);
    // From the bottom up, each sleeve's and the body's its own, the yoke's the body's it goes on from, and each graft's its own.
    const upward = of(up);
    expect(upward.slice(0, 3)).toEqual([["Left sleeve", 0], ["Right sleeve", 1], ["Body", 2]]);
    expect(upward.slice(3).map(([, piece]) => piece)).toEqual([2, 3, 4]);
  });
});
