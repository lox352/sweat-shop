import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { type Places, inOrder, knittableTo, movedTo, placesOf, savedOf, switchedTo, undoableTo, workedBy } from "./places";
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

describe("knitting in any order, however it goes", () => {
  // A knitter tapping, finishing runs, unpicking and changing pieces at random: the same every run.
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
      let outOfOrder = 0;
      for (let turn = 0; turn < 3000; turn++) {
        const was = places;
        const roll = next();
        if (roll < 0.15) places = switchedTo(knitting, places, Math.floor(next() * segments.length));
        else {
          const progress = places.at[places.hand];
          const by = roll < 0.6 ? 1 + Math.floor(next() * 12) : roll < 0.95 ? -1 - Math.floor(next() * 12) : Math.floor((next() - 0.5) * 200);
          places = movedTo(knitting, places, progress + by);
        }
        if (!inOrder(knitting, places)) outOfOrder++;
        const { at, hand } = places;
        // Each piece within itself, every wait met, and only the piece in hand moved, or put down.
        segments.forEach((segment, i) => {
          expect(at[i]).toBeGreaterThanOrEqual(Math.max(segment.first - 1, 0));
          expect(at[i]).toBeLessThanOrEqual(segment.last);
          for (const wait of segment.waits) if (wait.at <= at[i]) expect(at[wait.on]).toBeGreaterThanOrEqual(wait.through);
          if (i !== was.hand && !inOrder(knitting, was)) expect(at[i]).toBe(was.at[i]);
        });
        // The piece in hand not finished, unless every one is, and its next stitch the one after progress.
        const finished = segments.every((segment, i) => at[i] === segment.last);
        if (!finished) expect(at[hand]).toBeLessThan(segments[hand].last);
        const saved = savedOf(knitting, places);
        if (!finished) expect(segmentOf[saved.progress + 1]).toBe(hand);
        // Kept as progress alone exactly when in the pattern's order, and read back as it was.
        expect(saved.pieces === undefined).toBe(inOrder(knitting, places));
        expect(placesOf(knitting, saved)).toEqual(places);
      }
      // Much of it out of the pattern's order.
      expect(outOfOrder).toBeGreaterThan(600);
    });
  }
});
