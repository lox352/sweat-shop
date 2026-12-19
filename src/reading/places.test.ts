import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import {
  type Move,
  type Places,
  carriedTo,
  changedBetween,
  changesBetween,
  inOrder,
  isWorked,
  knittableTo,
  lastWorked,
  movedTo,
  piecesAt,
  placesOf,
  sameSaved,
  savedOf,
  soFarOf,
  switchedTo,
  undoableTo,
  undone,
  unworkedRuns,
  upTo,
  workedBy,
  workedRuns,
} from "./places";
import { segmentsOf } from "./segments";

const down = buildSweater(testSweater, "one");
const up = bottomUp(buildSweater(testSweater, "one"));

describe("knitting in the pattern's order", () => {
  for (const [way, knitting] of [["from the top down", down], ["from the bottom up", up]] as const) {
    const last = knitting.stitches.length - 1;
    const { segmentOf } = segmentsOf(knitting);

    it(`${way}, is read as every stitch up to progress worked, and kept as progress alone`, () => {
      for (let progress = 0; progress <= last; progress++) {
        const places = placesOf(knitting, { progress });
        expect(inOrder(knitting, places)).toBe(true);
        expect(places.at[places.hand]).toBe(progress);
        expect(places.hand).toBe(progress < last ? segmentOf[progress + 1] : segmentOf[last]);
        expect(savedOf(knitting, places)).toEqual({ progress });
        const worked = workedBy(knitting, places);
        for (let id = 0; id <= last; id++) if (worked(id) !== id <= progress) throw new Error(`stitch ${id} at progress ${progress}`);
      }
    });

    it(`${way}, shows every stitch up to progress worked, and the piece in hand the next stitch's`, () => {
      const { segments } = segmentsOf(knitting);
      for (let progress = 0; progress <= last; progress++) {
        const soFar = soFarOf(knitting, placesOf(knitting, { progress }));
        const hand = segments[progress < last ? segmentOf[progress + 1] : segmentOf[last]];
        expect(soFar).toEqual({ progress, from: hand.first, to: hand.last, key: soFar.key });
        expect(workedRuns(soFar)).toEqual([[0, progress]]);
        expect(unworkedRuns(soFar, last)).toEqual(progress < last ? [[progress + 1, last]] : []);
        expect(changedBetween(soFar, upTo(progress))).toEqual([]);
        if (progress > 0) expect(changedBetween(upTo(progress - 1), soFar)).toEqual([[progress, progress]]);
      }
      expect(isWorked(upTo(5), 0)).toBe(true);
      expect(isWorked(upTo(5), 5)).toBe(true);
      expect(isWorked(upTo(5), 6)).toBe(false);
      expect(isWorked(upTo(0), -1)).toBe(false);
      // A move is one change of progress, from piece to piece as the pattern goes: knitted, and timed.
      const [first, second] = segments;
      const at = (progress: number) => placesOf(knitting, { progress });
      expect(changesBetween(knitting, at(first.last - 3), at(second.first + 4))).toEqual([{ from: first.last - 3, to: second.first + 4 }]);
      expect(changesBetween(knitting, at(second.first + 4), at(10))).toEqual([{ from: second.first + 4, to: 10 }]);
      expect(changesBetween(knitting, at(10), at(10))).toEqual([]);
    });

    it(`${way}, moves as it always has: anywhere, from piece to piece and back`, () => {
      const stops = [0, 1, ...segmentsOf(knitting).segments.flatMap((segment) => [segment.first - 1, segment.first, segment.last - 1, segment.last]), last];
      for (const from of stops) {
        for (const to of [...stops, -5, last + 5]) {
          const moved = movedTo(knitting, placesOf(knitting, { progress: from }), to);
          expect(moved).toEqual(placesOf(knitting, { progress: Math.min(Math.max(to, 0), last) }));
        }
      }
    });
  }
});

describe("a sweater knitted from the top down, in any order", () => {
  const [, left, right] = segmentsOf(down).segments;
  const [takingUp, pickingUp] = left.waits;
  const lastPickUp = left.waits.at(-1)!;
  const at = (progress: number) => placesOf(down, { progress });

  it("begins a sleeve once the dividing round holds its stitches, and picks up its underarm once that round has cast it on", () => {
    // Before its stitches are held: the sleeve can't be begun.
    const before = switchedTo(down, at(takingUp.through - 1), 1);
    expect(before.hand).toBe(1);
    expect(knittableTo(down, before, 1)).toEqual({ to: left.first - 1, waiting: takingUp });
    expect(movedTo(down, before, left.first + 5)).toBe(before);
    // Held: they can be taken up, but nothing picked up out of an underarm not yet cast on.
    const held = switchedTo(down, at(takingUp.through), 1);
    expect(knittableTo(down, held, 1)).toEqual({ to: pickingUp.at - 1, waiting: pickingUp });
    expect(movedTo(down, held, left.last).at).toEqual([takingUp.through, pickingUp.at - 1, right.first - 1]);
    // Once the dividing round is done, all of it.
    expect(knittableTo(down, switchedTo(down, at(lastPickUp.through), 1), 1)).toEqual({ to: left.last });
  });

  it("keeps each piece's place, and the one in hand's as progress, until they are back in the pattern's order", () => {
    const body = lastPickUp.through + 20;
    const sleeve = movedTo(down, switchedTo(down, at(body), 1), left.first + 15);
    expect(sleeve).toEqual({ at: [body, left.first + 15, right.first - 1], hand: 1 });
    expect(inOrder(down, sleeve)).toBe(false);
    const saved = savedOf(down, sleeve);
    expect(saved).toEqual({ progress: left.first + 15, pieces: [body, left.first + 15, right.first - 1] });
    expect(placesOf(down, saved)).toEqual(sleeve);
    const worked = workedBy(down, sleeve);
    expect([body, body + 1, left.first + 15, left.first + 16, right.first].map(worked)).toEqual([true, false, true, false, false]);
    // The sleeve put down, its stitches unpicked: back in the pattern's order, as progress alone.
    const unpicked = movedTo(down, sleeve, 0);
    expect(unpicked.at[1]).toBe(left.first - 1);
    expect(savedOf(down, switchedTo(down, unpicked, 0))).toEqual({ progress: body });
  });

  it("shows each piece worked as far as it has got, and the sleeve in hand", () => {
    const body = lastPickUp.through + 20;
    const sleeve = movedTo(down, switchedTo(down, at(body), 1), left.first + 15);
    const soFar = soFarOf(down, sleeve);
    expect(soFar).toMatchObject({ progress: left.first + 15, from: left.first, to: left.last, runs: [[0, body], [left.first, left.first + 15]] });
    expect([body, body + 1, left.first - 1, left.first, left.first + 15, left.first + 16, right.first].map((id) => isWorked(soFar, id))).toEqual([true, false, false, true, true, false, false]);
    expect(unworkedRuns(soFar, down.stitches.length - 1)).toEqual([[body + 1, left.first - 1], [left.first + 16, down.stitches.length - 1]]);
    // A stitch of the sleeve worked changes the sleeve's alone; changing pieces changes no stitch, only the piece in hand.
    expect(changedBetween(soFar, soFarOf(down, movedTo(down, sleeve, left.first + 18)))).toEqual([[left.first + 16, left.first + 18]]);
    const put = switchedTo(down, sleeve, 0);
    expect(changedBetween(soFar, soFarOf(down, put))).toEqual([]);
    expect(soFarOf(down, put)).toMatchObject({ progress: body, from: 0, to: left.first - 1 });
    expect(soFarOf(down, put).key).not.toBe(soFar.key);
    // The body finished: one run from the cast-on to as far as the left sleeve has got, and the right sleeve's of its own.
    expect(soFarOf(down, { at: [left.first - 1, left.first + 15, right.first + 3], hand: 1 }).runs).toEqual([[0, left.first + 15], [right.first, right.first + 3]]);
  });

  it("times knitting in a piece, and not going from one piece to another", () => {
    const body = lastPickUp.through + 20;
    const sleeve = movedTo(down, switchedTo(down, at(body), 1), left.first + 15);
    expect(changesBetween(down, sleeve, movedTo(down, sleeve, left.first + 20))).toEqual([{ from: left.first + 15, to: left.first + 20 }]);
    expect(changesBetween(down, at(body), switchedTo(down, at(body), 1))).toEqual([{ from: body, to: left.first - 1, between: true }]);
    // Finishing the sleeve knits its last stitches, and goes back to the body where it was put down; undone, back the same way.
    const finished = movedTo(down, sleeve, left.last);
    expect(changesBetween(down, sleeve, finished)).toEqual([{ from: left.first + 15, to: left.last }, { from: left.last, to: body, between: true }]);
    expect(changesBetween(down, finished, sleeve)).toEqual([{ from: body, to: left.last, between: true }, { from: left.last, to: left.first + 15 }]);
  });

  it("undoes the body no further back than the dividing round, once a sleeve has taken up its stitches and picked up its underarm", () => {
    const sleeve = movedTo(down, switchedTo(down, at(lastPickUp.through + 20), 1), lastPickUp.at + 3);
    const body = switchedTo(down, sleeve, 0);
    expect(undoableTo(down, body, 0)).toEqual({ to: lastPickUp.through, holding: 1 });
    expect(movedTo(down, body, 10).at).toEqual([lastPickUp.through, lastPickUp.at + 3, right.first - 1]);
    // And the sleeve, to its beginning: nothing waits for it.
    expect(undoableTo(down, sleeve, 1)).toEqual({ to: left.first - 1 });
  });

  it("goes on from a finished piece to the first the pattern has that is not", () => {
    const body = lastPickUp.through + 20;
    const sleeveDone = movedTo(down, switchedTo(down, at(body), 1), left.last);
    // The body, which the pattern has first, where it was put down.
    expect(sleeveDone).toEqual({ at: [body, left.last, right.first - 1], hand: 0 });
    expect(savedOf(down, sleeveDone)).toEqual({ progress: body, pieces: [body, left.last, right.first - 1] });
    // A finished piece can't be taken up again.
    expect(switchedTo(down, sleeveDone, 1)).toBe(sleeveDone);
    // The body finished too: the right sleeve, and the pattern's order again.
    const bodyDone = movedTo(down, sleeveDone, left.first - 1);
    expect(bodyDone).toEqual({ at: [left.first - 1, left.last, right.first - 1], hand: 2 });
    expect(savedOf(down, bodyDone)).toEqual({ progress: left.last });
  });
});

describe("a sweater knitted from the bottom up, in any order", () => {
  const [leftSleeve, rightSleeve, body, leftGraft, rightGraft] = segmentsOf(up).segments;
  const [joiningLeft, joiningRight] = body.waits;
  const begun = placesOf(up, { progress: 0 });

  it("can begin with the body, and knit it as far as the round that joins the sleeves", () => {
    const first = switchedTo(up, begun, 2);
    expect(savedOf(up, first)).toEqual({ progress: body.first - 1, pieces: [0, leftSleeve.last, body.first - 1, leftGraft.first - 1, rightGraft.first - 1] });
    expect(knittableTo(up, first, 2)).toEqual({ to: joiningLeft.at - 1, waiting: joiningLeft });
    const waiting = movedTo(up, first, body.last);
    expect(waiting).toEqual({ at: [0, leftSleeve.last, joiningLeft.at - 1, leftGraft.first - 1, rightGraft.first - 1], hand: 2 });
    expect(placesOf(up, savedOf(up, waiting))).toEqual(waiting);
  });

  it("goes on from each sleeve to the next piece not finished, and across the joining round once both are knitted", () => {
    const waiting = movedTo(up, switchedTo(up, begun, 2), body.last);
    const leftDone = movedTo(up, switchedTo(up, waiting, 0), leftSleeve.last);
    // The right sleeve, the first piece not finished.
    expect(leftDone.hand).toBe(1);
    expect(knittableTo(up, leftDone, 2)).toEqual({ to: joiningRight.at - 1, waiting: joiningRight });
    const bothDone = movedTo(up, leftDone, rightSleeve.last);
    // The body, where it was put down, and nothing to wait for.
    expect(bothDone).toEqual({ at: [leftSleeve.last, rightSleeve.last, joiningLeft.at - 1, leftGraft.first - 1, rightGraft.first - 1], hand: 2 });
    expect(knittableTo(up, bothDone, 2)).toEqual({ to: body.last });
  });

  it("grafts an underarm whenever both its pieces have put their stitches on hold: as a piece of its own", () => {
    const sleeves = placesOf(up, { progress: rightSleeve.last });
    // The body short of holding its underarm: no graft yet.
    const short = movedTo(up, sleeves, leftGraft.waits[0].through - 1);
    expect(knittableTo(up, short, 3)).toEqual({ to: leftGraft.first - 1, waiting: leftGraft.waits[0] });
    const held = movedTo(up, sleeves, rightGraft.waits[0].through);
    expect(knittableTo(up, held, 3)).toEqual({ to: leftGraft.last });
    const grafted = movedTo(up, switchedTo(up, held, 3), leftGraft.last);
    // Back to the yoke, the first piece not finished, with the left underarm grafted.
    expect(grafted).toEqual({ at: [leftSleeve.last, rightSleeve.last, rightGraft.waits[0].through, leftGraft.last, rightGraft.first - 1], hand: 2 });
    // And the body can't be undone past holding the left underarm's stitches now: they are grafted. The sleeves wait for nothing of it.
    expect(undoableTo(up, grafted, 2)).toEqual({ to: leftGraft.waits[0].through, holding: 3 });
  });
});

describe("what a project keeps, read back", () => {
  const [, left, right] = segmentsOf(down).segments;
  const lastPickUp = left.waits.at(-1)!;
  const body = lastPickUp.through + 20;
  const pieces = [body, left.first + 15, right.first - 1];

  it("is each piece's place, where they fit the knitting", () => {
    expect(placesOf(down, { progress: left.first + 15, pieces })).toEqual({ at: pieces, hand: 1 });
  });

  it("has the piece in hand where progress says, though its place kept says otherwise", () => {
    expect(placesOf(down, { progress: left.first + 25, pieces })).toEqual({ at: [body, left.first + 25, right.first - 1], hand: 1 });
  });

  it("is read in the pattern's order where the pieces don't fit the knitting", () => {
    const inOrder = placesOf(down, { progress: left.first + 15 });
    for (const wrong of [
      [body, left.first + 15],
      [body, left.first + 15, right.first - 1, 0],
      [body, left.first + 15, right.last + 1],
      [body, left.first + 15, right.first - 2],
      [body, left.first + 15, 1.5],
      // The sleeve's stitches taken up, before the body held them.
      [lastPickUp.through - 30, left.first + 15, right.first - 1],
    ]) {
      expect(placesOf(down, { progress: left.first + 15, pieces: wrong })).toEqual(inOrder);
    }
  });

  it("never has a finished piece in hand, but where every one is", () => {
    const last = down.stitches.length - 1;
    expect(placesOf(down, { progress: last, pieces: [body, left.last, last] })).toEqual({ at: [body, left.last, last], hand: 0 });
    expect(placesOf(down, { progress: last, pieces: [left.first - 1, left.last, last] })).toEqual({ at: [left.first - 1, left.last, last], hand: 2 });
  });
});

describe("undoing, a piece at a time", () => {
  const [body, left, right] = segmentsOf(down).segments;
  const divided = left.waits.at(-1)!.through;
  /** The knitting moved to `to`, and the move kept to undo. */
  const moving = ({ places, moves }: { places: Places; moves: Move[] }, to: number) => {
    const after = movedTo(down, places, to);
    return { places: after, moves: [...moves, { before: places, after }] };
  };
  const switching = ({ places, moves }: { places: Places; moves: Move[] }, index: number) => ({ places: switchedTo(down, places, index), moves });
  const undoing = ({ places, moves }: { places: Places; moves: Move[] }) => {
    const back = undone(down, places, moves);
    return back && { places: back.places, moves: moves.filter((move) => move !== back.move) };
  };
  const start = { places: placesOf(down, { progress: divided + 4 }), moves: [] as Move[] };

  it("undoes the moves of the piece in hand, and never another's", () => {
    // The body knitted on, then the left sleeve begun, then the body back in hand.
    const knitted = switching(moving(switching(moving(start, divided + 8), 1), left.first + 3), 0);
    const back = undoing(knitted)!;
    expect(back.places).toEqual({ at: [divided + 4, left.first + 3, right.first - 1], hand: 0 });
    // Nothing more of the body's to undo; the sleeve's own, from the sleeve, exactly.
    expect(undoing(back)).toBeUndefined();
    expect(undoing(switching(back, 1))!.places).toEqual({ at: [divided + 4, left.first - 1, right.first - 1], hand: 1 });
    // Taking another piece in hand is no move: from the right sleeve, nothing to undo.
    expect(undoing(switching(knitted, 2))).toBeUndefined();
  });

  it("undoes a move that finished a piece from the piece it went on to, back to the one it finished", () => {
    // The left sleeve begun, and the body finished: on to the first piece not finished, the sleeve.
    const finished = moving(switching(moving(switching(start, 1), left.first + 3), 0), body.last);
    expect(finished.places.hand).toBe(1);
    expect(undoing(finished)!.places).toEqual({ at: [divided + 4, left.first + 3, right.first - 1], hand: 0 });
  });

  it("in the pattern's order, undoes a move from piece to piece exactly", () => {
    const jumped = moving(start, left.first + 3);
    expect(inOrder(down, jumped.places)).toBe(true);
    expect(undoing(jumped)!.places).toEqual(start.places);
  });

  it("undoes the body no further back than a sleeve begun has gone on from", () => {
    const sleeveAt = left.first + 3;
    // The last of the body's stitches the sleeve has gone on from, so far.
    const held = left.waits.filter((wait) => wait.at <= sleeveAt).at(-1)!.through;
    const begun = switching(moving(switching(moving({ places: placesOf(down, { progress: held - 6 }), moves: [] }, divided), 1), sleeveAt), 0);
    const back = undoing(begun)!;
    expect(back.places.at).toEqual([held, sleeveAt, right.first - 1]);
    // That move undone as far as it can be, nothing more of the body's to undo.
    expect(undoing(back)).toBeUndefined();
  });

  it("never puts back a move undone since", () => {
    // Body, sleeve, body; the body's two undone, the second of them with the sleeve moved since.
    const knitted = switching(moving(switching(moving(switching(moving(start, divided + 8), 1), left.first + 3), 0), divided + 12), 0);
    const once = undoing(undoing(knitted)!)!;
    expect(once.places.at).toEqual([divided + 4, left.first + 3, right.first - 1]);
    // The sleeve's move, undone from the sleeve: the body stays undone.
    expect(undoing(switching(once, 1))!.places.at).toEqual([divided + 4, left.first - 1, right.first - 1]);
  });
});

describe("how each piece stands", () => {
  it("says which can be knitted now, and what the others wait for", () => {
    const [, left, right] = segmentsOf(down).segments;
    // Before the divide, the sleeves wait for it.
    const before = piecesAt(down, placesOf(down, { progress: 30 }));
    expect(before.map(({ begun, finished, ready }) => [begun, finished, ready])).toEqual([[true, false, true], [false, false, false], [false, false, false]]);
    expect(before[1].waiting).toEqual(left.waits[0]);
    // Past it, each can be; the left sleeve finished can't.
    const divided = left.waits.at(-1)!.through;
    const past = piecesAt(down, { at: [divided, left.last, right.first - 1], hand: 0 });
    expect(past.map(({ begun, finished, ready }) => [begun, finished, ready])).toEqual([[true, false, true], [true, true, false], [false, false, true]]);
    expect(past.some((piece) => piece.waiting)).toBe(false);
  });

  it("names every piece its next stitch waits for, where it can't go on", () => {
    const [leftSleeve, rightSleeve, body, leftGraft, rightGraft] = segmentsOf(up).segments;
    const joiningLeft = body.waits[0];
    // The left sleeve short of what the body joins, the right not begun, and the body at the joining round: the
    // body waits for the left sleeve; its graft, with the body's stitches for it held, for the left sleeve too;
    // and the right sleeve's graft for both the right sleeve and the body.
    const short = piecesAt(up, { at: [joiningLeft.through - 1, rightSleeve.first - 1, joiningLeft.at - 1, leftGraft.first - 1, rightGraft.first - 1], hand: 2 });
    expect(short.map((piece) => piece.waitingOn)).toEqual([undefined, undefined, [0], [0], [1, 2]]);
    expect(short[4].waiting).toEqual(rightGraft.waits[0]);
    expect(rightGraft.waits.map((wait) => wait.on)).toEqual([2, 1]);
    expect(short.map((piece) => piece.ready)).toEqual([true, true, false, false, false]);
    expect(leftSleeve.last).toBeGreaterThan(joiningLeft.through);
  });
});

describe("the last instruction worked", () => {
  it("is progress in the pattern's order, and in any other the furthest of any piece", () => {
    const [, left, right] = segmentsOf(down).segments;
    const divided = left.waits.at(-1)!.through;
    expect(lastWorked(upTo(40))).toBe(40);
    expect(lastWorked(soFarOf(down, placesOf(down, { progress: divided })))).toBe(divided);
    // The body in hand, behind the left sleeve begun.
    expect(lastWorked(soFarOf(down, { at: [divided, left.first + 3, right.first - 1], hand: 0 }))).toBe(left.first + 3);
    // A sleeve in hand and not begun: none of it worked.
    expect(lastWorked(soFarOf(down, { at: [divided, left.first - 1, right.first - 1], hand: 2 }))).toBe(divided);
  });
});

describe("each piece's place, carried to other knitting", () => {
  it("can't be carried to knitting in other pieces", () => {
    const [, left, right] = segmentsOf(down).segments;
    const places = { at: [left.waits.at(-1)!.through, left.first + 3, right.first - 1], hand: 1 };
    expect(carriedTo(down, down, places)).toEqual(places);
    // Knitted the other way up, the pieces are others, in another order.
    expect(carriedTo(down, up, places)).toBeUndefined();
  });
});

describe("knitting in any order, however it goes", () => {
  // A knitter tapping, finishing runs, unpicking, undoing and changing pieces at random: the same every run.
  const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (const [way, knitting] of [["from the top down", down], ["from the bottom up", up]] as const) {
    it(`${way}, keeps every piece within itself, waiting for what it needs, and reads back as it was`, () => {
      const { segments, segmentOf } = segmentsOf(knitting);
      const next = random(way.length);
      let places: Places = placesOf(knitting, { progress: 0 });
      let moves: Move[] = [];
      let [outOfOrder, undos, ofTheirOwn] = [0, 0, 0];
      for (let turn = 0; turn < 3000; turn++) {
        const was = places;
        const roll = next();
        // The piece that may move: the one in hand, or the one the move undone worked - unless it is undone exactly.
        let mover: number | undefined = was.hand;
        if (roll < 0.15) places = switchedTo(knitting, places, Math.floor(next() * segments.length));
        else if (roll < 0.25) {
          const back = undone(knitting, places, moves);
          if (back) {
            const exact = back.places === back.move.before;
            mover = exact ? undefined : back.move.before.hand;
            // Only the piece in hand's moves, or the one that went on to it from a piece it finished.
            expect([back.move.before.hand, back.move.after.hand]).toContain(was.hand);
            if (!exact) {
              ofTheirOwn++;
              // Back toward where it was, no further.
              const piece = back.move.before.hand;
              const [from, to, then] = [was.at[piece], back.places.at[piece], back.move.before.at[piece]];
              expect(Math.abs(then - to)).toBeLessThan(Math.abs(then - from));
            }
            places = back.places;
            moves = moves.filter((move) => move !== back.move);
            undos++;
          }
        } else {
          const progress = places.at[places.hand];
          const by = roll < 0.6 ? 1 + Math.floor(next() * 12) : roll < 0.95 ? -1 - Math.floor(next() * 12) : Math.floor((next() - 0.5) * 200);
          places = movedTo(knitting, places, progress + by);
          if (places !== was) moves = [...moves, { before: was, after: places }];
        }
        if (!inOrder(knitting, places)) outOfOrder++;
        const { at, hand } = places;
        // Each piece within itself, every wait met, and only the piece in hand moved, or put down - or the one undone.
        segments.forEach((segment, i) => {
          expect(at[i]).toBeGreaterThanOrEqual(Math.max(segment.first - 1, 0));
          expect(at[i]).toBeLessThanOrEqual(segment.last);
          for (const wait of segment.waits) if (wait.at <= at[i]) expect(at[wait.on]).toBeGreaterThanOrEqual(wait.through);
          if (mover !== undefined && i !== mover && !inOrder(knitting, was)) expect(at[i]).toBe(was.at[i]);
        });
        // The piece in hand not finished, unless every one is, and its next stitch the one after progress.
        const finished = segments.every((segment, i) => at[i] === segment.last);
        if (!finished) expect(at[hand]).toBeLessThan(segments[hand].last);
        const saved = savedOf(knitting, places);
        if (!finished) expect(segmentOf[saved.progress + 1]).toBe(hand);
        // Kept as progress alone exactly when in the pattern's order, and read back as it was.
        expect(saved.pieces === undefined).toBe(inOrder(knitting, places));
        expect(placesOf(knitting, saved)).toEqual(places);
        expect(sameSaved(saved, savedOf(knitting, placesOf(knitting, saved)))).toBe(true);
        // Carried to the same knitting, every piece where it is.
        expect(carriedTo(knitting, knitting, places)).toEqual(places);
        // What is shown worked is what is, and what changed is what a move changed.
        const [before, after] = [soFarOf(knitting, was), soFarOf(knitting, places)];
        expect(after.progress).toBe(saved.progress);
        if (turn % 10 === 0) {
          const [wasWorked, worked] = [workedBy(knitting, was), workedBy(knitting, places)];
          const changed = new Set(changedBetween(before, after).flatMap(([first, end]) => Array.from({ length: end - first + 1 }, (_, k) => first + k)));
          for (let id = -1; id <= knitting.stitches.length; id++) {
            if (isWorked(after, id) !== worked(id)) throw new Error(`stitch ${id} shown wrong at turn ${turn}`);
            if (changed.has(id) !== (wasWorked(id) !== worked(id))) throw new Error(`stitch ${id} changed wrong at turn ${turn}`);
          }
        }
        // The changes of progress go from one place to the other, a piece at a time, and knit what the places moved by.
        const changes = changesBetween(knitting, was, places);
        let from = was.at[was.hand];
        for (const change of changes) {
          expect(change.from).toBe(from);
          expect(change.to).not.toBe(change.from);
          // Out of the pattern's order, what is knitted or undone is in one piece.
          if (!change.between && !(inOrder(knitting, was) && inOrder(knitting, places))) expect(segmentOf[Math.min(change.from, change.to) + 1]).toBe(segmentOf[Math.max(change.from, change.to)]);
          from = change.to;
        }
        expect(from).toBe(places.at[places.hand]);
        const knitted = changes.reduce((sum, change) => sum + (change.between ? 0 : change.to - change.from), 0);
        expect(knitted).toBe(places.at.reduce((sum, place, i) => sum + place - was.at[i], 0));
      }
      // Much of it out of the pattern's order, and undone, a piece at a time too.
      expect(outOfOrder).toBeGreaterThan(600);
      expect(undos).toBeGreaterThan(50);
      expect(ofTheirOwn).toBeGreaterThan(5);
    });
  }
});
