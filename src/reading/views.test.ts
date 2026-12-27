import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { bottomUp } from "../compiler/engine/bottom-up";
import { type SweaterStitches } from "../pattern/knitted";
import { testSweater, testSweaterChanged, testSweaterDivided } from "../compiler/engine/test-sweater";
import { seamLayout } from "./counted";
import { beginningAt, viewFor } from "./view";
import { type ChartView, chartViews, layOutView, markersInView, firstUnworkedIn, viewFollowedAt, viewsFollowed } from "./views";
import { isFabric, worksInto } from "../pattern/Stitch";
import { sweaters } from "../compiler/designs";
import { placesOf, soFarOf, switchedTo, movedTo, upTo } from "./places";
import { segmentsOf } from "./segments";

const built = buildSweater(testSweater, "one");
const views = chartViews(built, testSweater.pieces);
const byId = (id: string) => views.find((view) => view.id === id)!;
const [right, left] = built.holds;
const ofPiece = (piece: string) => built.stitches.filter((stitch) => isFabric(stitch) && stitch.piece === piece).map((stitch) => stitch.id);
const edges = new Set(built.holds.flatMap((held) => held.edge ?? []));
const body = ofPiece("body").filter((id) => !edges.has(id));
const sleeve = (piece: string) => ofPiece(piece);
const every = (ids: number[], view: ChartView) => ids.every((id) => view.members.has(id));
const none = (ids: number[], view: ChartView) => ids.every((id) => !view.members.has(id));

describe("the chart's views", () => {
  it("are four for a sweater with two sleeves held: the neck's, the body's and one a sleeve, and a stage on the way to the body's between the two holds", () => {
    expect(views.map((view) => [view.kind, view.label, view.stageOf])).toEqual([
      ["neck", "From the neck", undefined],
      ["remaining", "Body", "remaining-" + left.heldAt],
      ["remaining", "Body", undefined],
      ["held", "Right sleeve", undefined],
      ["held", "Left sleeve", undefined],
    ]);
  });

  it("from the neck: the yoke, and the body and sleeves above it but for the underarms", () => {
    const neck = byId("neck");
    expect(every(ofPiece("yoke"), neck)).toBe(true);
    expect(none([...edges], neck)).toBe(true);
    // Nothing picked up out of an underarm, nor knitted on from one.
    for (const id of neck.members) {
      const stitch = built.stitches[id];
      expect(stitch.type).not.toBe("pickUp");
      if (stitch.type !== "castOn") expect(worksInto(stitch).some((below) => edges.has(below))).toBe(false);
    }
    expect(body.some((id) => neck.members.has(id))).toBe(true);
    expect(sleeve("sleeve-left").some((id) => neck.members.has(id))).toBe(true);
  });

  it("between the two holds: what is left on the needles - the body, its first underarm and the second sleeve - over the yoke but for the first sleeve", () => {
    const view = byId("remaining-" + right.heldAt);
    // The first sleeve's held stitches and all that is knitted from them are gone from it.
    expect(none([...right.stitches, ...sleeve("sleeve-right")], view)).toBe(true);
    // And the yoke's stitches below them that nothing else was worked out of: the stitches each is knitted into, as far down as they are its alone.
    const neck = byId("neck");
    const below = (id: number) => worksInto(built.stitches[id]);
    const theirs = right.stitches.flatMap(below).filter((id) => !view.members.has(id));
    expect(theirs.length).toBeGreaterThan(0);
    for (const id of theirs) expect(neck.members.has(id)).toBe(true);
    // The second sleeve's stitches are still on the needles, so they stay, and the sleeve knitted from them.
    expect(every(left.stitches, view)).toBe(true);
    expect(sleeve("sleeve-left").some((id) => view.members.has(id))).toBe(true);
    // The first underarm is cast on, and the body knitted from it; the second is not yet.
    expect(every(right.edge!, view)).toBe(true);
    expect(none(left.edge!, view)).toBe(true);
    // Nothing picked up out of an underarm.
    for (const id of view.members) expect(built.stitches[id].type).not.toBe("pickUp");
  });

  it("the body's, once the last sleeve is held: both underarms and the whole body, over the yoke but for the sleeves' stitches", () => {
    const view = byId("remaining-" + left.heldAt);
    expect(every([...edges], view)).toBe(true);
    expect(every(body, view)).toBe(true);
    expect(none([...right.stitches, ...left.stitches], view)).toBe(true);
    expect(none([...sleeve("sleeve-left"), ...sleeve("sleeve-right")], view)).toBe(true);
    // The dividing round, but for the held stitches, generates it.
    expect(view.generator).toContain(right.edge![0]);
  });

  it("a sleeve's: its held stitches, its underarm reversed after them, the whole sleeve, and beyond the underarm the body knitted on from it - none of the rest", () => {
    for (const held of built.holds) {
      const view = byId("held-" + held.holder);
      expect(view.generator).toEqual([...held.stitches, ...[...held.edge!].reverse()]);
      expect(every(sleeve(held.holder), view)).toBe(true);
      // Beyond the underarm, what the body knitted into its cast-on, and all knitted on from that, to the hem: what the sleeve's stitches picked up out of it stand on.
      const from = new Set(held.edge);
      const knittedOn = new Set<number>();
      for (const id of body) if (worksInto(built.stitches[id]).some((below) => from.has(below) || knittedOn.has(below))) knittedOn.add(id);
      expect(knittedOn.size).toBeGreaterThan(held.edge!.length);
      expect(sameAs(view.beyond!, knittedOn)).toBe(true);
      // Of the body, only that.
      for (const id of body) expect(view.members.has(id), `stitch ${id}`).toBe(knittedOn.has(id));
      const other = built.holds.find((one) => one !== held)!;
      expect(none([...other.stitches, ...other.edge!, ...sleeve(other.holder)], view)).toBe(true);
    }
  });

  it("are gone on with from the first of their stitches not worked: a sleeve's from where it was put away or will begin, never from the body beyond its underarm", () => {
    const after = (progress: number) => soFarOf(built, placesOf(built, { progress }));
    const sleeveViews = [byId("held-" + right.holder), byId("held-" + left.holder)];
    const firstOf = (view: ChartView) => built.stitches.find((stitch) => stitch.type === "pickUp" && view.members.has(stitch.id) && !view.beyond?.has(stitch.id))!.id;
    // Part way through the yoke, the next stitch of it that is under each: the yoke's own, for the neck's.
    const early = 100;
    expect(firstUnworkedIn(byId("neck"), after(early))).toBe(early + 1);
    for (const view of sleeveViews) {
      const first = firstUnworkedIn(view, after(early))!;
      expect(built.stitches[first].piece).toBe("yoke");
      expect(first).toBeGreaterThan(early);
      expect([...view.members].filter((id) => id > early && id < first)).toEqual([]);
    }
    // Part way down the body, each sleeve's first stitch, though the body under its edge is not all worked.
    const middle = body[Math.floor(body.length / 2)];
    for (const view of sleeveViews) {
      expect([...view.beyond!].some((id) => id > middle)).toBe(true);
      expect(firstUnworkedIn(view, after(middle))).toBe(firstOf(view));
    }
    // A sleeve begun and put away, where it was left; the other, where it will begin; and the body, where that was left.
    const places = placesOf(built, { progress: middle });
    const index = segmentsOf(built).segmentOf[firstOf(sleeveViews[1])];
    const begun = movedTo(built, switchedTo(built, places, index), firstOf(sleeveViews[1]) + 5);
    const back = soFarOf(built, switchedTo(built, begun, places.hand));
    expect(firstUnworkedIn(sleeveViews[1], back)).toBe(firstOf(sleeveViews[1]) + 6);
    expect(firstUnworkedIn(sleeveViews[0], back)).toBe(firstOf(sleeveViews[0]));
    expect(firstUnworkedIn(byId("remaining-" + left.heldAt), back)).toBe(middle + 1);
    // And nowhere, once all of it is worked.
    for (const view of views) expect(firstUnworkedIn(view, after(built.stitches.length - 1))).toBeUndefined();
  });

  it("are followed as the needles change: to what is left on them as each sleeve goes on hold, to a sleeve as it is taken up again", () => {
    const at = viewsFollowed(views, built);
    const name = (id: number) => views[at[id]].label;
    const which = (id: number) => views[at[id]].id;
    expect(name(right.stitches[0])).toBe("From the neck");
    // The hold itself is in the view before it: until it is done, the stitches are still on the needles.
    expect(which(right.heldAt)).toBe("neck");
    expect(which(right.heldAt + 1)).toBe("remaining-" + right.heldAt);
    expect(which(right.edge![0])).toBe("remaining-" + right.heldAt);
    expect(which(left.heldAt)).toBe("remaining-" + right.heldAt);
    expect(which(left.edge![0])).toBe("remaining-" + left.heldAt);
    expect(name(body[body.length - 1])).toBe("Body");
    const firstPickUp = (holder: string) => built.stitches.find((stitch) => stitch.type === "pickUp" && stitch.piece === holder)!.id;
    expect(name(firstPickUp("sleeve-left"))).toBe("Left sleeve");
    expect(name(firstPickUp("sleeve-left") - 1)).toBe("Body");
    expect(name(firstPickUp("sleeve-right"))).toBe("Right sleeve");
    // Each is taken up from the body's chart, the knitting its stitches were held from: the second as the first, not from the sleeve knitted before it.
    expect(which(left.resumedAt!)).toBe("remaining-" + left.heldAt);
    expect(which(right.resumedAt!)).toBe("remaining-" + left.heldAt);
    expect(views[viewFollowedAt(views, built, right.resumedAt! - 1)].id).toBe("remaining-" + left.heldAt);
    const last = sleeve("sleeve-right").at(-1)!;
    expect(name(last)).toBe("Right sleeve");
    // The knitting is in the view of the stitch it is about to work.
    expect(views[viewFollowedAt(views, built, right.edge![0] - 1)].id).toBe("remaining-" + right.heldAt);
  });

  it("never wait on what comes after: worked out from the stitches so far, each view's stitches as made so far are the same", () => {
    const at = viewsFollowed(views, built);
    const cuts = [right.heldAt, right.edge![1], left.heldAt + 3, left.resumedAt! + 2, right.resumedAt! + 5, built.stitches.length - 1];
    for (const cut of cuts) {
      const stitches = built.stitches.slice(0, cut + 1);
      const sofar = {
        stitches,
        holds: built.holds
          .filter((held) => held.heldAt <= cut)
          .map((held) => ({ ...held, edge: held.edge?.filter((id) => id <= cut), resumedAt: undefined })),
        knitting: {
          rounds: built.knitting.rounds.map((round) => round.filter((id) => id <= cut)).filter((round) => round.length > 0),
          roundPieces: built.knitting.roundPieces,
        },
      };
      const partial = chartViews(sofar, testSweater.pieces);
      expect(partial.map((view) => view.id)).toEqual(views.filter((view) => view.createdAt <= cut).map((view) => view.id));
      partial.forEach((view) => {
        const whole = byId(view.id);
        for (const id of view.members) expect(whole.members.has(id)).toBe(true);
      });
      const followed = viewsFollowed(partial, sofar);
      for (let id = 0; id <= cut; id++) expect(partial[followed[id]].id).toBe(views[at[id]].id);
    }
  });
});

describe("a sleeve held a part at a time", () => {
  // The right sleeve's eight held four and four, half its underarm cast on after each.
  const one = buildSweater(
    testSweaterDivided([
      { work: 8 },
      { hold: "sleeve-right", count: 4, castOn: 2 },
      { hold: "sleeve-right", count: 4, castOn: 2 },
      { work: 16 },
      { hold: "sleeve-left", count: 8, castOn: 4 },
      { work: 8 },
    ]),
    "one",
  );
  const all = chartViews(one, testSweater.pieces);
  const [right, left] = one.holds;
  const [first, second] = right.parts;

  it("has a stage after each part, the last of them the body's", () => {
    expect(all.map((view) => [view.id, view.stageOf])).toEqual([
      ["neck", undefined],
      ["remaining-" + first.at, "remaining-" + left.heldAt],
      ["remaining-" + second.at, "remaining-" + left.heldAt],
      ["remaining-" + left.heldAt, undefined],
      ["held-sleeve-right", undefined],
      ["held-sleeve-left", undefined],
    ]);
  });

  it("with some of the sleeve on hold, the rest of it is still on the chart, and its half of the underarm", () => {
    const stage = all.find((view) => view.id === "remaining-" + first.at)!;
    expect(first.stitches.some((id) => stage.members.has(id))).toBe(false);
    expect(second.stitches.every((id) => stage.members.has(id))).toBe(true);
    expect(right.edge!.slice(0, 2).every((id) => stage.members.has(id))).toBe(true);
    expect(right.edge!.slice(2).some((id) => stage.members.has(id))).toBe(false);
    // The next part's stage has the whole sleeve gone, and the whole underarm.
    const next = all.find((view) => view.id === "remaining-" + second.at)!;
    expect(right.stitches.some((id) => next.members.has(id))).toBe(false);
    expect(right.edge!.every((id) => next.members.has(id))).toBe(true);
  });

  it("is followed part by part, and the sleeve's view is its whole block", () => {
    const at = viewsFollowed(all, one);
    expect(all[at[first.at + 1]].id).toBe("remaining-" + first.at);
    expect(all[at[second.at + 1]].id).toBe("remaining-" + second.at);
    expect(all[at[left.heldAt + 1]].id).toBe("remaining-" + left.heldAt);
    // Taken up from the body's chart, as the stages lead to it, either way the sleeve was held.
    for (const held of one.holds) expect(all[at[held.resumedAt!]].id).toBe("remaining-" + left.heldAt);
    const sleeve = all.find((view) => view.id === "held-sleeve-right")!;
    expect(sleeve.generator.slice(0, 8)).toEqual(right.stitches);
    checkLayouts(one, all);
  });
});

describe("a piece cast on from nothing", () => {
  // Hamefarin from the bottom up: its right sleeve and its body each begun with a change of needles, the needles empty, before the cast-on.
  const up = bottomUp(buildSweater(sweaters.find((sweater) => sweater.id === "hamefarin")!, "xs"));
  const all = chartViews(up, []);
  const { segments, segmentOf } = segmentsOf(up);

  it("is on its own chart from its first step: the change of needles goes with the cast-on it is for, not the piece put away", () => {
    const at = viewsFollowed(all, up);
    expect(segments.filter((segment) => up.stitches[segment.first].type === "needles")).toHaveLength(2);
    segments.forEach((segment, index) => {
      const next = all[viewFollowedAt(all, up, segment.first - 1)];
      expect(segmentOf[next.begins], `piece ${index}`).toBe(index);
      if (up.stitches[segment.first].type !== "needles") return;
      // In the order worked the step is still in the view before it, the last piece's: only the knitting about to begin the piece looks on to the cast-on.
      expect(segmentOf[all[at[segment.first]].begins]).toBe(index - 1);
      expect(next.id).toBe(all[at[segment.first + 1]].id);
    });
  });
});

/** The whole dividing round, everything it was worked out of and everything worked out of it, but nothing picked up. */
const roundFamily = ({ stitches, holds, knitting }: SweaterStitches): Set<number> => {
  const roundOf = new Map<number, number>();
  knitting.rounds.forEach((round, index) => round.forEach((id) => roundOf.set(id, index)));
  let after = holds[0].heldAt + 1;
  while (!isFabric(stitches[after])) after++;
  const row = knitting.rounds[roundOf.get(after)!].filter((id) => isFabric(stitches[id]));
  const into = (id: number) => worksInto(stitches[id]);
  const out = new Set(row);
  for (let id = row[0]; id < stitches.length; id++) {
    const stitch = stitches[id];
    if (out.has(id) || !isFabric(stitch) || stitch.type === "pickUp") continue;
    const beside = stitch.type === "m1" ? stitch.links[stitch.links.length - 1] : undefined;
    if ((beside !== undefined && out.has(beside)) || into(id).some((below) => out.has(below))) out.add(id);
  }
  const waiting = [...row];
  while (waiting.length > 0) {
    for (const below of into(waiting.pop()!)) {
      if (out.has(below) || !isFabric(stitches[below])) continue;
      out.add(below);
      waiting.push(below);
    }
  }
  return out;
};
const sameAs = (a: Set<number>, b: Set<number>) => a.size === b.size && [...a].every((id) => b.has(id));

/** Every view's chart for a sweater, and the checks every one of them must pass. */
const checkLayouts = (sweater: SweaterStitches, all: ChartView[], beginning?: number) => {
  const layout = viewFor(sweater, () => seamLayout(sweater), beginning).layout;
  for (const view of all) {
    const held = sweater.holds.find((one) => view.kind === "held" && one.holder === view.holder);
    const { layout: laid } = layOutView(view, layout, sweater, held?.edge);
    const taken = new Map<string, number>();
    for (const [id, cell] of laid.cells) {
      if (!view.members.has(id)) throw new Error(`${view.id}: stitch ${id} is not in the view`);
      if (cell.column < 1 || cell.column >= laid.columns + 1) throw new Error(`${view.id}: stitch ${id} in column ${cell.column}`);
      const key = `${cell.row}:${cell.column}`;
      if (taken.has(key)) throw new Error(`${view.id}: stitches ${taken.get(key)} and ${id} share ${key}`);
      taken.set(key, id);
    }
    // Every column has a stitch in it.
    const used = new Set([...laid.cells.values()].map((cell) => Math.floor(cell.column)));
    expect(used.size).toBe(laid.columns);
    if (held) {
      // Each stitch picked up out of the underarm stands over a stitch of it, in the row above.
      const edge = new Set(held.edge);
      for (const id of view.members) {
        const stitch = sweater.stitches[id];
        if (stitch.type !== "pickUp" || stitch.from === undefined) continue;
        const under = laid.cells.get(stitch.from)!;
        const cell = laid.cells.get(id)!;
        if (!edge.has(stitch.from) || cell.row !== under.row + 1) throw new Error(`${view.id}: ${id} is not picked up from the row below`);
      }
      const over = new Map<number, number[]>();
      for (const id of view.members) {
        const from = sweater.stitches[id].from;
        if (from !== undefined) over.set(from, [...(over.get(from) ?? []), laid.cells.get(id)!.column]);
      }
      for (const id of held.edge ?? []) expect(over.get(id)).toContain(laid.cells.get(id)!.column);
      // The piece's round begins at the right-hand edge.
      const first = [...view.members].sort((a, b) => a - b).find((id) => sweater.stitches[id].type === "pickUp");
      if (first !== undefined) expect(laid.cells.get(first)!.column).toBe(1);
    }
  }
};

describe("each view's chart", () => {
  it("has each of its stitches in a cell of its own, in columns renumbered from the right, a sleeve's picked-up stitches over its underarm", () => {
    checkLayouts(built, views);
  });

  describe("a sleeve's, with the body knitted on from its underarm under it", () => {
    /** A sleeve's chart, and the same view's without the body beyond its underarm: as it was before that was in it. */
    const charts = (sweater: SweaterStitches) => {
      const all = chartViews(sweater, testSweater.pieces);
      const layout = viewFor(sweater, () => seamLayout(sweater), undefined).layout;
      return sweater.holds.map((held) => {
        const view = all.find((one) => one.id === "held-" + held.holder)!;
        const beyond = view.beyond!;
        const without = { ...view, members: new Set([...view.members].filter((id) => !beyond.has(id))), beyond: undefined };
        return { view, beyond, laid: layOutView(view, layout, sweater, held.edge).layout, was: layOutView(without, layout, sweater, held.edge).layout };
      });
    };
    // Ten rounds under the arm to the yoke's six: longer than the chart is deep.
    const long = buildSweater(testSweaterChanged(["body"], { count: 10 }), "one");

    it("turns it over: each stitch under every one it is knitted into, in its column, the first round under the cast-on", () => {
      for (const sweater of [built, long]) {
        for (const { view, laid } of charts(sweater)) {
          const turned = laid.turned!;
          expect(turned.size, view.id).toBeGreaterThan(0);
          for (const id of turned) {
            const cell = laid.cells.get(id)!;
            expect(sweater.stitches[id].piece).toBe("body");
            for (const below of worksInto(sweater.stitches[id])) {
              const over = laid.cells.get(below)!;
              expect(over.row, `stitch ${id}`).toBe(cell.row + 1);
              expect(Math.round(over.column), `stitch ${id}`).toBe(Math.round(cell.column));
            }
          }
          // And nothing else is turned over.
          expect([...laid.cells.keys()].filter((id) => sweater.stitches[id].piece === "body" && !turned.has(id)).every((id) => sweater.stitches[id].type === "castOn")).toBe(true);
        }
      }
    });

    it("to its hem, where the body is no longer than the chart is deep", () => {
      for (const { beyond, laid } of charts(built)) {
        for (const id of beyond) expect(laid.turned!.has(id), `stitch ${id}`).toBe(true);
        expect(Math.min(...[...beyond].map((id) => laid.cells.get(id)!.row))).toBeGreaterThan(1);
      }
    });

    it("and no further down than the chart's foot, the neck's row, where it is longer: the rest is left out", () => {
      for (const { beyond, laid } of charts(long)) {
        const rows = [...laid.turned!].map((id) => laid.cells.get(id)!.row);
        expect(Math.min(...rows)).toBe(1);
        const left = [...beyond].filter((id) => !laid.cells.has(id));
        expect(left.length).toBeGreaterThan(0);
        // What is left out is all knitted after what is in.
        expect(Math.min(...left)).toBeGreaterThan(Math.max(...laid.turned!));
      }
    });

    it("on a chart no bigger for it, every other stitch where it was, its rows numbered as they were", () => {
      for (const sweater of [built, long]) {
        for (const { laid, was } of charts(sweater)) {
          expect([laid.rows, laid.columns]).toEqual([was.rows, was.columns]);
          for (const [id, cell] of was.cells) expect(laid.cells.get(id)).toEqual(cell);
          expect(laid.names).toEqual(was.names);
        }
      }
    });

    it("its rows named by the yoke's rounds where a chart names them by what they are numbered, not the body's under the edge", () => {
      const counted = viewFor(long, () => seamLayout(long), undefined).layout;
      // Every round numbered from a thousand, so a body round's number is not a row's.
      const numbered = { ...counted, numbers: counted.roundRows.map((_, k) => 1000 + k) };
      for (const held of long.holds) {
        const view = chartViews(long, testSweater.pieces).find((one) => one.id === "held-" + held.holder)!;
        const without = { ...view, members: new Set([...view.members].filter((id) => !view.beyond!.has(id))), beyond: undefined };
        const laid = layOutView(view, numbered, long, held.edge).layout;
        expect(laid.turned!.size).toBeGreaterThan(0);
        expect(laid.names).toEqual(layOutView(without, numbered, long, held.edge).layout.names);
      }
    });

    it("of the body alone: nothing of another piece knitted on from it", () => {
      // The body's bind-off taken for a piece of its own, a hem knitted on from the body.
      const hemmed = { ...built, stitches: built.stitches.map((stitch) => (stitch.piece === "body" && stitch.type === "bindOff" ? { ...stitch, piece: "hem" } : stitch)) };
      for (const view of chartViews(hemmed, testSweater.pieces).filter((one) => one.beyond)) {
        const pieces = new Set([...view.beyond!].map((id) => hemmed.stitches[id].piece));
        expect(pieces, view.id).toEqual(new Set(["body"]));
      }
      const before = chartViews(built, testSweater.pieces).find((one) => one.beyond)!;
      expect([...before.beyond!].some((id) => built.stitches[id].type === "bindOff")).toBe(true);
    });

    it("left off the chart with no edge to put it under, and where the sleeve goes round the edge the way it was cast on", () => {
      const counted = viewFor(built, () => seamLayout(built), undefined).layout;
      for (const held of built.holds) {
        const view = chartViews(built, testSweater.pieces).find((one) => one.id === "held-" + held.holder)!;
        const none = layOutView(view, counted, built, []).layout;
        expect(none.turned).toBeUndefined();
        for (const id of view.beyond!) expect(none.cells.has(id), `stitch ${id}`).toBe(false);
        // The cast-on's columns turned about among themselves, so the stitches picked up go round them as they were cast on.
        const edge = held.edge!;
        const columns = edge.map((id) => counted.cells.get(id)!.column);
        const cells = new Map(counted.cells);
        edge.forEach((id, k) => cells.set(id, { ...counted.cells.get(id)!, column: columns[columns.length - 1 - k] }));
        const same = layOutView(view, { ...counted, cells }, built, held.edge).layout;
        expect(same.turned).toBeUndefined();
        for (const id of view.beyond!) expect(same.cells.has(id), `stitch ${id}`).toBe(false);
      }
    });
  });

  it("from the neck, before the divide, is the whole chart as it was", () => {
    const layout = seamLayout(built);
    const { layout: laid } = layOutView(byId("neck"), layout, built);
    for (const id of built.stitches.map((stitch) => stitch.id).filter((id) => id < right.heldAt && layout.cells.has(id))) {
      expect(laid.cells.get(id)!.row).toBe(layout.cells.get(id)!.row);
    }
  });

  for (const sweater of sweaters) {
    it(`are sound in every size of ${sweater.name}: four views and a stage between the holds, every stitch in one`, () => {
      for (const size of sweater.sizes) {
        const one = buildSweater(sweater, size.id);
        const all = chartViews(one, sweater.pieces);
        expect(all.map((view) => view.kind)).toEqual(["neck", "remaining", "remaining", "held", "held"]);
        // Once the last sleeve is held, the body's view is the dividing round's: that row, all it was worked out of, and all worked out of it.
        expect(sameAs(all[2].members, roundFamily(one))).toBe(true);
        const seen = new Set(all.flatMap((view) => [...view.members]));
        expect(one.stitches.filter((stitch) => isFabric(stitch) && !seen.has(stitch.id))).toEqual([]);
        checkLayouts(one, all);
        // And turned to a beginning of the round the pattern moves, where it does.
        const moved = beginningAt(one, upTo(one.stitches.length - 1));
        if (moved !== undefined) checkLayouts(one, all, moved);
      }
    }, 120_000);
  }
});

describe("a view's markers", () => {
  it("are every marker on the chart from the neck, each between the same stitches as on the sweater's chart", () => {
    const klee = sweaters.find((one) => one.id === "paul-klee")!;
    const one = buildSweater(klee, "m1");
    const counted = viewFor(one, () => seamLayout(one), undefined);
    const neck = chartViews(one, klee.pieces)[0];
    const { layout, boundary } = layOutView(neck, counted.layout, one);
    const lines = markersInView(counted.markers, boundary);
    expect(lines).toHaveLength(counted.markers.length);
    // The stitch to the right of each line on the sweater's chart is to its right on the view's.
    for (const [k, line] of counted.markers.entries()) {
      const right = [...counted.layout.cells].find(([id, cell]) => neck.members.has(id) && cell.row === line.from && Math.round(cell.column) === line.after);
      if (right) expect(Math.round(layout.cells.get(right[0])!.column)).toBe(lines[k].after);
    }
  });
});
