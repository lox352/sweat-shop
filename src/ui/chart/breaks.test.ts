import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { breaksIn, tear, tearsIn } from "./breaks";
import { indexRows, type ColumnMap } from "./column-window";
import type { ChartLayout } from "../../reading/layout";
import { neighboursOf } from "../../reading/neighbours";
import { sceneOf } from "./chart-scene";
import { type Ctx2D, defaultColours, laidOutPlaces, laidOutRows, paintRegion } from "./chart-painter";
import { columnPlaces } from "./tile-view";
import { testSweater, testSweaterChanged, testSweaterWithShortRows } from "../../compiler/engine/test-sweater";
import type { SweaterStitches } from "../../pattern/knitted";
import { seamLayout, viewChart } from "../../reading/counted";
import { viewFor } from "../../reading/view";
import { chartViews } from "../../reading/views";
import type { Palette } from "../../reading/palette";
import { upTo } from "../../reading/places";

const built = buildSweater(testSweater, "one");
const counted = viewFor(built, () => seamLayout(built), undefined);
const views = chartViews(built, testSweater.pieces);
// The finished pattern's view of that name, not a stage on the way to it.
const chartIn = (sweater: SweaterStitches, label: string) => {
  const all = sweater === built ? views : chartViews(sweater, testSweater.pieces);
  const view = all.find((one) => one.label === label && !one.stageOf)!;
  return viewChart(sweater, sweater === built ? counted : viewFor(sweater, () => seamLayout(sweater), undefined), view).layout;
};
const chartOf = (label: string) => chartIn(built, label);
// Ten rounds under the arm to the yoke's six: a body longer than a sleeve's chart is deep, below its underarm.
const long = buildSweater(testSweaterChanged(["body"], { count: 10 }), "one");
// As long, with short rows across the back of the neck: rows of the yoke with nothing of a sleeve's in them, its chart's rows there the body's alone.
const shortRowed = (() => {
  const pattern = testSweaterWithShortRows();
  for (const section of pattern.sizes[0].sections) {
    if (section.piece === "body") section.rounds = section.rounds.map((spec) => (spec.type === "rounds" ? { ...spec, count: 10 } : spec));
  }
  return buildSweater(pattern, "one");
})();

/** A chart's torn edges and its breaks, with each stitch's place on it. */
const tornOn = (layout: ChartLayout, sweater: SweaterStitches = built) => {
  const index = indexRows(layout);
  const rowOf = new Int32Array(sweater.stitches.length);
  const columnOf = new Int32Array(sweater.stitches.length);
  layout.cells.forEach((at, id) => {
    rowOf[id] = at.row;
    columnOf[id] = Math.round(at.column);
  });
  const torn = tearsIn(index, sweater.stitches, rowOf, columnOf, false, layout.turned);
  const of = new Map<number, number>();
  index.id.forEach((id, k) => of.set(id, torn.edges[k]));
  return { index, tears: torn.edges, of, rowOf, columnOf, breaks: breaksIn(index, torn, sweater.stitches, rowOf, layout.turned) };
};
const near = neighboursOf(built.stitches);
const underarms = built.stitches.filter((stitch) => near.picked.has(stitch.id)).map((stitch) => stitch.id);

describe("a stitch's torn edges", () => {
  it("are none on a chart with every stitch its neighbours on it", () => {
    // The sweater's whole chart but for what is picked up out of the underarms: every stitch a neighbour of none left out, but the underarms themselves.
    const { of } = tornOn(seamLayout(built));
    for (const [id, edges] of of) if (!underarms.includes(id)) expect(edges, `stitch ${id}`).toBe(0);
  });

  it("are a side where the stitch worked before it or after it is left out: either side of a sleeve's part of the yoke, in the Body view", () => {
    const layout = chartOf("Body");
    const { of, rowOf, columnOf } = tornOn(layout);
    let sides = 0;
    for (const [id, edges] of of) {
      const [before, after] = [near.before[id], near.after[id]];
      const unseen = [before, after].filter((one) => one >= 0 && !layout.cells.has(one));
      expect(!!(edges & (tear.left | tear.right)), `stitch ${id}`).toBe(unseen.length > 0);
      if (unseen.length === 0) continue;
      sides++;
      // The side away from the neighbour that is on the chart: a higher column is further left.
      const seen = [before, after].find((one) => one >= 0 && layout.cells.has(one) && rowOf[one] === rowOf[id]);
      if (seen !== undefined && unseen.length === 1) expect(edges & (tear.left | tear.right)).toBe(columnOf[seen] > columnOf[id] ? tear.right : tear.left);
      expect(layout.cells.get(id)!.piece).toBe("yoke");
    }
    expect(sides).toBeGreaterThan(0);
  });

  it("are the bottom of an underarm's cast-on in the Body view, the sleeves picked up out of them left out: the body stands over it", () => {
    const layout = chartOf("Body");
    const { of } = tornOn(layout);
    const here = underarms.filter((id) => layout.cells.has(id));
    expect(here).toEqual(underarms);
    for (const id of here) expect(of.get(id)! & (tear.top | tear.bottom), `stitch ${id}`).toBe(tear.bottom);
    // And nowhere else is a top or a bottom torn: every other stitch on it has what it is knitted into, and what is knitted into it.
    for (const [id, edges] of of) if (!here.includes(id)) expect(edges & (tear.top | tear.bottom), `stitch ${id}`).toBe(0);
  });

  it("are no top or bottom in a sleeve's view, where the body knitted on from its underarm is under it, turned over, to the hem", () => {
    for (const label of ["Right sleeve", "Left sleeve"]) {
      const layout = chartOf(label);
      const { of } = tornOn(layout);
      expect(underarms.filter((id) => layout.cells.has(id)).length, label).toBeGreaterThan(0);
      expect(layout.turned?.size, label).toBeGreaterThan(0);
      for (const [id, edges] of of) expect(edges & (tear.top | tear.bottom), `${label}, stitch ${id}`).toBe(0);
    }
  });

  it("are the foot of that body where the chart ends before its hem, at the neck's row: the bottom of each cell, the rest of the body beyond it", () => {
    for (const label of ["Right sleeve", "Left sleeve"]) {
      const layout = chartIn(long, label);
      const { of } = tornOn(layout, long);
      const foot = [...layout.turned!].filter((id) => layout.cells.get(id)!.row === 1);
      expect(foot.length, label).toBeGreaterThan(0);
      for (const [id, edges] of of) expect(edges & (tear.top | tear.bottom), `${label}, stitch ${id}`).toBe(foot.includes(id) ? tear.bottom : 0);
    }
  });

  it("are the sides of that body that face the rest of it, left out, either side of the underarm, the other way about as it is turned over", () => {
    for (const label of ["Right sleeve", "Left sleeve"]) {
      const layout = chartIn(long, label);
      const { of, rowOf, columnOf } = tornOn(layout, long);
      const along = neighboursOf(long.stitches);
      for (const id of layout.turned!) {
        const edges = of.get(id)! & (tear.left | tear.right);
        const [before, after] = [along.before[id], along.after[id]].map((one) => (one >= 0 && rowOf[one] > 0 ? one : -1));
        // Torn only where the stitch beside it in its round is left out: on the side away from the one that is not, in its row.
        if (before >= 0 && after >= 0) expect(edges, `stitch ${id}`).toBe(0);
        else {
          const seen = before >= 0 ? before : after;
          expect(edges, `stitch ${id}`).toBe(columnOf[seen] > columnOf[id] ? tear.right : tear.left);
        }
      }
    }
  });

  it("are both outer sides of the yoke, in a sleeve's view, with the body beyond them", () => {
    const layout = chartOf("Right sleeve");
    const { index, tears } = tornOn(layout);
    const yokeRows = [...new Set([...layout.cells.values()].filter((cell) => cell.piece === "yoke").map((cell) => cell.row))];
    expect(yokeRows.length).toBeGreaterThan(0);
    for (const row of yokeRows) {
      // The yoke's own stitches in the row - the underarm's cast-on goes down beside the last of them - in column order, the first the furthest right.
      const yoke: number[] = [];
      for (let k = index.start[row]; k < index.start[row + 1]; k++) if (layout.cells.get(index.id[k])!.piece === "yoke") yoke.push(k);
      const [first, last] = [yoke[0], yoke[yoke.length - 1]];
      expect(tears[first] & tear.right, `row ${row}`).toBe(tear.right);
      expect(tears[last] & tear.left, `row ${row}`).toBe(tear.left);
      for (const k of yoke.slice(1, -1)) expect(tears[k] & (tear.left | tear.right), `row ${row}`).toBe(0);
    }
  });

  it("are the sides of the body and the sleeves that face an underarm, in the view from the neck", () => {
    const layout = chartOf("From the neck");
    const { of } = tornOn(layout);
    const torn = [...of].filter(([, edges]) => edges & (tear.left | tear.right)).map(([id]) => id);
    expect(torn.length).toBeGreaterThan(0);
    // Each is beside a stitch of an underarm, or of what is knitted on from one: nothing of the yoke, which this chart has whole.
    for (const id of torn) expect(layout.cells.get(id)!.piece).not.toBe("yoke");
    const pieces = new Set(torn.map((id) => layout.cells.get(id)!.piece));
    expect(pieces).toEqual(new Set(["body", "sleeve-left", "sleeve-right"]));
  });

  it("turn about with the chart, seen from the wrong side", () => {
    const layout = chartOf("Body");
    const index = indexRows(layout);
    const rowOf = new Int32Array(built.stitches.length);
    const columnOf = new Int32Array(built.stitches.length);
    layout.cells.forEach((at, id) => {
      rowOf[id] = at.row;
      // Mirrored: every column the other way about.
      columnOf[id] = layout.columns + 1 - Math.round(at.column);
    });
    const { of } = tornOn(layout);
    // The mirrored chart's index is in its own column order: by id, then.
    const mirrored = tearsIn(index, built.stitches, rowOf, columnOf, true).edges;
    index.id.forEach((id, k) => {
      const edges = of.get(id)!;
      const swapped = (edges & ~(tear.left | tear.right)) | (edges & tear.left ? tear.right : 0) | (edges & tear.right ? tear.left : 0);
      expect(mirrored[k], `stitch ${id}`).toBe(swapped);
    });
  });
});

describe("where the chart is torn apart", () => {
  it("is in the Body view, either side of each underarm, through the yoke: back and front with a sleeve's stitches between them", () => {
    const layout = chartOf("Body");
    const { breaks } = tornOn(layout);
    const yokeRows = new Set([...layout.cells.values()].filter((cell) => cell.piece === "yoke").map((cell) => cell.row));
    // Two in every row of the yoke, one each side, and in no other row.
    for (const row of yokeRows) expect(breaks.filter((one) => one.from <= row && row <= one.to)).toHaveLength(2);
    for (const one of breaks) {
      for (let row = one.from; row <= one.to; row++) expect(yokeRows.has(row)).toBe(true);
      expect(one.between).toBeGreaterThan(0);
      // Kept apart: nowhere on this chart are the two sides' columns worked straight across.
      expect(one.apart).toBe(true);
    }
    // In the yoke's last round, the stitches left out between are a sleeve's eight, which go on hold.
    const last = Math.max(...yokeRows);
    for (const one of breaks.filter((b) => b.to === last)) expect(one.between).toBe(8);
  });

  it("is in the view from the neck wherever the body meets a sleeve with an underarm left out, and the body's back its front", () => {
    const layout = chartOf("From the neck");
    const { breaks } = tornOn(layout);
    const top = breaks.filter((one) => one.from === layout.rows);
    // The body's last round, the bind-off, where no sleeve's round stands between the two: an underarm's four left out each side, and the two kept apart.
    expect(top.map(({ from, to, between, apart }) => ({ from, to, between, apart }))).toEqual(Array(2).fill({ from: layout.rows, to: layout.rows, between: 4, apart: true }));
    // Below it, a sleeve beside the body from the divide up, each with its own underarm's stitches left out: four of the body's and four of the sleeve's.
    const beside = breaks.filter((one) => one.from < layout.rows);
    expect(beside.length).toBeGreaterThanOrEqual(4);
    for (const one of beside) {
      // Up to four of each, fewer where a sleeve has decreased into its underarm.
      expect(one.between).toBeGreaterThan(4);
      expect(one.between).toBeLessThanOrEqual(8);
      // Nothing of the yoke below them is torn.
      const yoke = [...layout.cells.values()].filter((cell) => cell.piece === "yoke").map((cell) => cell.row);
      expect(one.from).toBeGreaterThan(Math.max(...yoke));
    }
    // And where the two columns are worked straight across lower down, through the yoke, no room is kept between them: it would be a gap down the yoke.
    expect(beside.some((one) => !one.apart)).toBe(true);
  });

  it("is in a sleeve's view only where its underarm goes down beside the stitches taken up, and the two are not kept apart: not beside the body under it, which is drawn there and not knitted there", () => {
    let alone = 0;
    for (const sweater of [built, long, shortRowed]) {
      for (const label of ["Right sleeve", "Left sleeve"]) {
        const layout = chartIn(sweater, label);
        const { breaks, index } = tornOn(layout, sweater);
        const held = Math.max(...[...layout.cells.values()].filter((cell) => cell.piece === "yoke").map((cell) => cell.row));
        // Either end of the underarm, in the yoke's last row: the sleeve is knitted straight across the two above it.
        expect(breaks.map(({ from, to, apart }) => ({ from, to, apart })), label).toEqual(Array(2).fill({ from: held, to: held, apart: false }));
        // Under it the body and the yoke are each torn, side by side all the way down: see "a stitch's torn edges".
        const foot = Math.min(...[...layout.turned!].map((id) => layout.cells.get(id)!.row));
        expect(foot, label).toBeLessThan(held);
        // Rows with the body's two halves alone in them, torn towards each other across the chart.
        for (let row = foot; row < held; row++) {
          const ids = Array.from(index.id.subarray(index.start[row], index.start[row + 1]));
          if (ids.length > 0 && ids.every((id) => layout.turned!.has(id))) alone++;
        }
      }
    }
    expect(alone).toBeGreaterThan(0);
  });

  it("keeps the two sides a little apart once the columns between them close up, and not while they show", () => {
    // Six columns, the chart's edges 0 and 7 aside: a break between 2 and 5, with 3 and 4 between.
    const mapWith = (shown: number[]): ColumnMap => {
      const shows = new Uint8Array(8);
      for (const column of shown) shows[column] = 1;
      const leftOf = new Int32Array(8);
      let count = 0;
      for (let column = 7; column >= 0; column--) {
        leftOf[column] = count;
        count += shows[column];
      }
      return { shows, count, leftOf, order: Int32Array.from(shown.sort((a, b) => b - a)) };
    };
    const breaks = [{ right: 2, left: 5, from: 1, to: 3, between: 8, apart: true }];
    const closed = mapWith([1, 2, 5, 6]);
    const plain = columnPlaces(closed, 20);
    const torn = columnPlaces(closed, 20, breaks);
    // Nine pixels, 0.45 of a cell, at the left of column 2: it and everything right of it move along.
    for (const column of [0, 1, 2]) expect(torn.start[column] - plain.start[column]).toBe(9);
    for (const column of [3, 4, 5, 6]) expect(torn.start[column]).toBe(plain.start[column]);
    // With a column between them showing, there is room already.
    const open = mapWith([1, 2, 3, 5, 6]);
    expect(columnPlaces(open, 20, breaks).start).toEqual(columnPlaces(open, 20).start);
    // Nor where the two are worked straight across in other rows: the torn edges meet.
    expect(columnPlaces(closed, 20, [{ ...breaks[0], apart: false }]).start).toEqual(plain.start);
  });

  it("pinks every torn edge, two teeth to a side", () => {
    const layout = chartOf("Body");
    const scene = sceneOf(layout, built.stitches, counted.rounds);
    expect(scene.breaks.length).toBeGreaterThan(0);
    const cell = 10;
    const state = {
      cell,
      ...laidOutPlaces(layout.columns, cell),
      ...laidOutRows(layout.rows, cell),
      palette: { A: { name: "A", hex: "#333333" }, B: { name: "B", hex: "#cccccc" } } as unknown as Palette,
      soFar: upTo(0),
      hatch: [],
      onHold: [],
      colours: defaultColours,
      ratio: 1,
    };
    const strokes: { points: number[][]; colour: string }[] = [];
    let points: number[][] = [];
    const ctx = new Proxy(
      {},
      {
        get: (target: Record<string, unknown>, key: string) => {
          if (key === "beginPath") return () => (points = []);
          if (key === "moveTo") return (x: number, y: number) => points.push([x, y]);
          if (key === "lineTo") return (x: number, y: number) => points[points.length - 1].push(x, y);
          if (key === "stroke") return () => strokes.push({ points: points.map((one) => [...one]), colour: String(target.strokeStyle) });
          return key in target ? target[key] : () => {};
        },
        set: (target: Record<string, unknown>, key: string, value: unknown) => {
          target[key] = value;
          return true;
        },
      },
    ) as unknown as Ctx2D;
    paintRegion(ctx, { x: 0, y: 0, width: layout.columns * cell + 40, height: layout.rows * cell }, scene, state);
    const one = scene.breaks[0];
    const x = state.left[one.right];
    const y = state.top[one.from];
    const depth = Math.max(2, cell * 0.18);
    const teeth = strokes.filter((stroke) => stroke.colour === defaultColours.faint).flatMap((stroke) => stroke.points);
    expect(teeth).toContainEqual([x, y, x + depth, y + cell / 4, x, y + cell / 2]);
    expect(teeth).toContainEqual([x, y + cell / 2, x + depth, y + (3 * cell) / 4, x, y + cell]);
    const facing = state.left[one.left] + state.width[one.left];
    expect(teeth).toContainEqual([facing, y, facing - depth, y + cell / 4, facing, y + cell / 2]);
    // And along the bottom of an underarm's cast-on, which a sleeve is picked up out of.
    const under = underarms.find((id) => layout.cells.has(id))!;
    const [ux, uy] = [state.left[scene.columnOf[under]], state.top[scene.rowOf[under]] + cell];
    expect(teeth).toContainEqual([ux, uy, ux + cell / 4, uy - depth, ux + cell / 2, uy]);
    expect(teeth).toContainEqual([ux + cell / 2, uy, ux + (3 * cell) / 4, uy - depth, ux + cell, uy]);
  });
});
