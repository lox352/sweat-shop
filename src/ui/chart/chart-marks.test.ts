import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { bottomUp } from "../../compiler/engine/bottom-up";
import { testBandedSweater, testSweater, testSweaterWithShortRows } from "../../compiler/engine/test-sweater";
import { type Face, faceAfter, holdsIn, markAt, needleChangesIn, needleOn, otherFaceRows, turnsIn } from "./chart-marks";
import { upTo } from "../../reading/places";
import hamefarin from "../../compiler/designs/hamefarin";
import { layOut, layOutSweater, mirrorLayout } from "../../reading/layout";
import { castOnPartWayMark, forkMark, markFor } from "../../reading/stitch-marks";
import { seamLayout, viewChart } from "../../reading/counted";
import { viewFor } from "../../reading/view";
import { type ChartView, chartViews, viewFollowedAt } from "../../reading/views";
import { isStep } from "../../pattern/Stitch";
import { loopsOnNeedles } from "../../reading/segments";

const { stitches, rounds, roundPieces } = buildSweater(testSweater, "one");
const piece = (id: string) => rounds.filter((_, index) => roundPieces[index] === id);

describe("where the sleeves go on hold", () => {
  it("stands each hold between the stitch before it and the underarm cast on after it", () => {
    const divide = rounds[6];
    expect(holdsIn(stitches, piece("body"), testSweater.pieces)).toEqual([
      { before: divide[7], after: divide[8], holder: "sleeve-right", count: 8, label: "Right sleeve" },
      { before: divide[27], after: divide[28], holder: "sleeve-left", count: 8, label: "Left sleeve" },
    ]);
    expect(stitches[divide[8]].type).toBe("castOn");
  });

  it("is no part of a chart without the dividing round", () => {
    expect(holdsIn(stitches, piece("yoke"))).toEqual([]);
    expect(holdsIn(stitches, piece("sleeve-left"))).toEqual([]);
  });
});

describe("where the needle is on the chart", () => {
  const built = buildSweater(testSweater, "one");
  const counted = viewFor(built, () => seamLayout(built), undefined);
  const views = chartViews(built, testSweater.pieces);
  const [left, right] = ["sleeve-left", "sleeve-right"].map((holder) => built.holds.find((held) => held.holder === holder)!);
  const onChart = (view: ChartView) => {
    const { layout } = viewChart(built, counted, view);
    return (id: number) => layout.cells.has(id);
  };
  // The chart the knitting is in, once `progress` stitches are worked.
  const followed = (progress: number) => views[viewFollowedAt(views, built, progress)];
  const needleAt = (progress: number) => needleOn(built.stitches, progress, onChart(followed(progress)));
  // The first stitch worked after any steps.
  const nextAfter = (progress: number) => {
    let id = progress + 1;
    while (isStep(built.stitches[id])) id++;
    return built.stitches[id];
  };

  it("is the stitch to be worked next, where that is on the chart", () => {
    const progress = left.heldAt + 40;
    expect(onChart(followed(progress))(progress + 1)).toBe(true);
    expect(needleAt(progress)).toBe(progress + 1);
  });

  it("is at the underarm, taking a sleeve up from the body's chart, where its round begins: not where the body ends", () => {
    // The body finished, in the pattern's order: next, the left sleeve's stitches back on the needles.
    const progress = left.resumedAt! - 1;
    expect(followed(progress).id).toBe("remaining-" + left.heldAt);
    const first = nextAfter(progress);
    expect(first.type).toBe("pickUp");
    expect(needleAt(progress)).toBe(first.from);
    expect(left.edge).toContain(first.from);
    // Out of the pattern's order the body may not be finished, but the sleeve is begun from the same place.
    expect(needleAt(progress)).not.toBe(progress);
  });

  it("is at the underarm too for the second sleeve, the last stitch worked another sleeve's, or not worked yet", () => {
    const progress = right.resumedAt! - 1;
    expect(followed(progress).id).toBe("remaining-" + left.heldAt);
    expect(onChart(followed(progress))(progress)).toBe(false);
    const first = nextAfter(progress);
    expect(needleAt(progress)).toBe(first.from);
    expect(right.edge).toContain(first.from);
  });

  it("is at the last stitch worked, a sleeve going on hold, the underarm cast on in its place on the chart to come", () => {
    const progress = right.heldAt - 1;
    const view = followed(progress);
    const cast = nextAfter(progress);
    expect(cast.type).toBe("castOn");
    expect(onChart(view)(cast.id)).toBe(false);
    let last = progress;
    while (isStep(built.stitches[last])) last--;
    expect(needleAt(progress)).toBe(last);
    expect(onChart(view)(last)).toBe(true);
  });
});

describe("where the needles change", () => {
  it("is ruled between rounds, and noted where held stitches are taken up onto other needles", () => {
    const knitting = buildSweater(hamefarin, "m");
    expect(needleChangesIn(knitting.stitches, knitting.rounds).map((change) => [change.to, change.takeUp ?? false])).toEqual([
      [3.25, false], // after the neck rib
      [2.75, false], // for the body's hem
      [3.25, true], // the left sleeve, taken up
      [2.75, false], // for its cuff
      [3.25, true], // the right sleeve
      [2.75, false], // for its cuff
    ]);
  });

  it("is not ruled where a piece cast on from nothing is begun, the needles empty: nothing of it is knitted yet, and the round before is another piece's", () => {
    const knitting = bottomUp(buildSweater(hamefarin, "m"));
    expect(needleChangesIn(knitting.stitches, knitting.rounds).map((change) => [change.to, knitting.roundPieces[change.after - 1]])).toEqual([
      [3.25, "sleeve-left"], // after its cuff
      [3.25, "sleeve-right"], // after its cuff
      [3.25, "body"], // after its hem
      [2.75, "yoke"], // for the neck's rib
    ]);
    // The right sleeve and the body each begin with a change to their rib's needles, with nothing on them: not drawn at the top of the piece before.
    const loops = loopsOnNeedles(knitting.stitches);
    const empty = knitting.stitches.filter((stitch) => stitch.type === "needles" && loops[stitch.id] === 0);
    expect(empty.map((stitch) => [stitch.needles, stitch.piece])).toEqual([[2.75, "sleeve-right"], [2.75, "body"]]);
  });
});

describe("where the short rows turn", () => {
  const built = buildSweater(testSweaterWithShortRows(), "one");
  const yoke = built.rounds.filter((_, index) => built.roundPieces[index] === "yoke");

  it("marks the end of every row but the last, which goes on into the round", () => {
    const turns = turnsIn(built.stitches, yoke);
    expect(turns).toHaveLength(4);
    turns.forEach((turn, index) => {
      const row = yoke[3 + index];
      expect(turn.last).toBe(row[row.length - 1]);
      expect(turn.before).toBe(row[row.length - 2]);
    });
  });
});

describe("which side of the sweater is towards you", () => {
  const built = buildSweater(testSweaterWithShortRows(), "one");
  const turnIds = built.stitches.filter((stitch) => stitch.type === "turn").map((stitch) => stitch.id);
  const indices = built.rounds.map((_, index) => index).filter((index) => built.roundPieces[index] === "yoke");
  const kinds = indices.map((index) => built.roundKinds[index]);

  it("is the wrong side from each turn to a short row worked back until the next turn", () => {
    expect(turnIds).toHaveLength(4);
    expect(faceAfter(turnIds, upTo(0))).toBe("right");
    expect(faceAfter(turnIds, upTo(turnIds[0] - 1))).toBe("right");
    expect(faceAfter(turnIds, upTo(turnIds[0]))).toBe("wrong");
    expect(faceAfter(turnIds, upTo(turnIds[1] - 1))).toBe("wrong");
    expect(faceAfter(turnIds, upTo(turnIds[1]))).toBe("right");
    expect(faceAfter(turnIds, upTo(turnIds[3]))).toBe("right");
    expect(faceAfter(turnIds, upTo(built.stitches.length))).toBe("right");
    // In the piece in hand alone: begun on needles that hold nothing else, right side out, whatever another piece is part way through.
    const inHand = (from: number, progress: number) => faceAfter(turnIds, { progress, from, to: Infinity, runs: [[0, turnIds[0]], [from, progress]], key: "" });
    expect(inHand(turnIds[3] + 1, turnIds[3] + 5)).toBe("right");
    expect(inHand(turnIds[0] + 1, turnIds[1])).toBe("wrong");
  });

  it("hatches the rows purled back from the right side, and everything else from the wrong", () => {
    expect(kinds.slice(3, 8)).toEqual(["right", "wrong", "right", "wrong", "right"]);
    const rows = kinds.map((_, index) => index + 1);
    expect(otherFaceRows(rows, kinds, "right")).toEqual([[5, 5], [7, 7]]);
    expect(otherFaceRows(rows, kinds, "wrong")).toEqual([[1, 4], [6, 6], [8, kinds.length]]);
  });

  it("hatches nothing from the right side of a piece without short rows", () => {
    expect(otherFaceRows([1, 2, 3, 4, 5], [], "right")).toEqual([]);
    expect(otherFaceRows([1, 2, 3, 4, 5], [], "wrong")).toEqual([[1, 5]]);
  });
});

describe("a short row on the chart, from either side", () => {
  const built = buildSweater(testSweaterWithShortRows(), "one");
  const indices = built.rounds.map((_, index) => index).filter((index) => built.roundPieces[index] === "yoke");
  const yoke = indices.map((index) => built.rounds[index]);
  const layout = layOut(built.stitches, yoke, indices.map((index) => built.roundKinds[index]));
  const byId = new Map(built.stitches.map((stitch) => [stitch.id, stitch]));
  const markOf = (id: number, face: Face) => markAt(built.stitches[id], byId, layout, undefined, face);

  it("is knits from the right side, as the fabric round it is, though the rows back are purled", () => {
    const back = yoke[4];
    expect(back.every((id) => built.stitches[id].wrongSide && built.stitches[id].type === "p1")).toBe(true);
    [...yoke[3], ...back].forEach((id) => expect(markOf(id, "right")).toBeUndefined());
  });

  it("is purls from the wrong side, and every other stitch its pair from behind", () => {
    [...yoke[3], ...yoke[4]].forEach((id) => expect(markOf(id, "wrong")).toEqual(markFor("p1")));
    // The rib's purls are knits from behind, and its knits purls.
    yoke[1].forEach((id) =>
      expect(markOf(id, "wrong")).toEqual(built.stitches[id].type === "p1" ? undefined : markFor("p1")),
    );
    // A make-one is a make-one purlwise: its strokes, and a purl's dot.
    const increase = yoke.flat().find((id) => built.stitches[id].type === "m1")!;
    expect(markOf(increase, "wrong")?.strokes).toEqual(markOf(increase, "right")?.strokes);
    expect(markOf(increase, "wrong")?.dot).toBeDefined();
  });
});

describe("casting on, on the chart", () => {
  const byId = new Map(stitches.map((stitch) => [stitch.id, stitch]));
  const body = piece("body");
  const layout = layOut(stitches, body);

  it("marks an underarm cast on part way round apart from the neck's", () => {
    const underarm = body[0].filter((id) => stitches[id].type === "castOn");
    expect(underarm).toHaveLength(8);
    underarm.forEach((id) => expect(markAt(stitches[id], byId, layout)).toEqual(castOnPartWayMark));
    const neck = layOut(stitches, piece("yoke"));
    expect(markAt(stitches[1], byId, neck)).toEqual(markFor("castOn"));
  });
});

describe("an increase on the chart, from either side", () => {
  const built = buildSweater(testBandedSweater, "one");
  const layout = layOutSweater(built.stitches, built.rounds, built.roundKinds, built.roundPieces);
  const over = mirrorLayout(layout);
  const byId = new Map(built.stitches.map((stitch) => [stitch.id, stitch]));
  const first = (label: string, type: string) =>
    built.rounds[built.roundLabels.indexOf(label)].find((id) => built.stitches[id].type === type)!;
  /** What a fork says: which way its new stitch is, whether it is purled, and whether an arm stands straight up. */
  const forkOf = (id: number, face: Face) => {
    const mark = markAt(built.stitches[id], byId, face === "right" ? layout : over, undefined, face)!;
    const strokes = mark.strokes ?? [];
    const from = strokes[0][0][0];
    // The arms rise from the stitch below; the one that does not stand straight up goes to the stitch made.
    const made = strokes.filter(([a, b]) => a[1] !== b[1]).map(([, b]) => b[0]).find((x) => x !== from)!;
    const opens = made > from ? "right" : "left";
    // A purl's dot beside the arm that stands up, away from the stitch made.
    if (mark.dot) expect(Math.sign(mark.dot.x - from)).toBe(opens === "right" ? -1 : 1);
    // Nothing drawn across its foot: a KBF is a KFB the other way round, no more.
    expect(strokes.every(([a, b]) => a[1] !== b[1])).toBe(true);
    return { opens, purled: mark.dot !== undefined, upright: strokes.some(([a, b]) => a[0] === b[0]), arms: strokes.length };
  };
  const kfb = { opens: "left", purled: false, upright: true, arms: 2 };
  const kbf = { opens: "right", purled: false, upright: true, arms: 2 };
  const pfb = { opens: "left", purled: true, upright: true, arms: 2 };
  const pbf = { opens: "right", purled: true, upright: true, arms: 2 };

  it("draws a PFB purled back as a KBF from the right side, and as a PFB, its new stitch on its left, from the wrong", () => {
    const purled = first("Yoke · short row 4, wrong side", "pfb");
    expect(forkOf(purled, "right")).toEqual(kbf);
    expect(forkOf(purled, "wrong")).toEqual(pfb);
  });

  it("draws a KFB from the wrong side as a PBF, and a KBF as a PFB, a fork opening right the mirror image of one opening left", () => {
    const knitted = first("Yoke · short rows, to the end of the round", "kfb");
    expect(forkOf(knitted, "right")).toEqual(kfb);
    expect(forkOf(knitted, "wrong")).toEqual(pbf);
    const raglan = built.rounds[built.roundLabels.lastIndexOf("Yoke · shaping round")];
    const lifted = raglan.find((id) => built.stitches[id].type === "kbf")!;
    expect(forkOf(lifted, "right")).toEqual(kbf);
    expect(forkOf(lifted, "wrong")).toEqual(pfb);
  });

  it("draws a KBF as a KFB turned round, as the key shows them: each over the loop that keeps the column, across two cells", () => {
    // The key's two cells, 0 to 2 across: a KFB's stem over its own stitch on the right, a KBF's over its new one on the left.
    const kfbMark = forkMark(1.5, [1.5, 0.5]);
    const kbfMark = forkMark(0.5, [1.5, 0.5]);
    const flipped = (mark: typeof kfbMark) => mark.strokes!.map((stroke) => stroke.map(([x, y]) => [2 - x, y]));
    expect(kbfMark.strokes!.map((stroke) => stroke.map(([x, y]) => [x, y])).sort()).toEqual(flipped(kfbMark).sort());
  });
});
