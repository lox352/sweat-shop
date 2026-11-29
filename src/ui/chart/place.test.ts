import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { testSweater } from "../../compiler/engine/test-sweater";
import type { Stitch } from "../../pattern/Stitch";
import { seamLayout, viewChart } from "../../reading/counted";
import type { Cell, ChartLayout } from "../../reading/layout";
import { viewFor } from "../../reading/view";
import { chartViews } from "../../reading/views";
import { sceneOf } from "./chart-scene";
import { indexRows } from "./column-window";
import { type Along, type Box, type Place, PlaceChart, alongAt, boxFor, coordOf, dragged, placeFor, placeUnder } from "./place";

/**
 * A chart made by hand: each row's columns in the order they are worked, row 1
 * first. A stitch is worked into the one below it in its column, however far
 * below, and one with nothing below is cast on.
 */
const chartOf = (rows: number[][]) => {
  const stitches = [{ id: 0, links: [], type: "castOn", slot: "A", piece: "piece" }] as unknown as Stitch[];
  const cells = new Map<number, Cell>();
  const top = new Map<number, number>();
  let id = 0;
  let columns = 0;
  rows.forEach((worked, r) =>
    worked.forEach((column, k) => {
      id++;
      const below = top.get(column);
      stitches.push({ id, links: below === undefined ? [id - 1] : [below, id - 1], type: below === undefined ? "castOn" : "k1", slot: "A", piece: "piece" } as unknown as Stitch);
      cells.set(id, { row: r + 1, round: r + 1, column, index: k + 1, piece: "piece" });
      top.set(column, id);
      columns = Math.max(columns, column);
    }),
  );
  const layout: ChartLayout = { cells, rows: rows.length, columns, roundRows: rows.map((_, r) => r + 1) };
  return new PlaceChart({ layout, index: indexRows(layout), stitches, breaks: [] });
};

const through = (from: number, to: number) => Array.from({ length: Math.abs(to - from) + 1 }, (_, k) => from + Math.sign(to - from || 1) * k);
const showing = (shows: Uint8Array) => Array.from(shows).flatMap((on, line) => (on ? [line] : []));

/** A box so many stitches across and down, sixteen pixels a stitch, with a little room past the chart each way. */
const boxOf = (across: number, down: number, home = 1): Box => ({
  cell: 16,
  across: { size: across * 16, near: 8, far: 24, home },
  down: { size: down * 16, near: 4, far: 4, home: 0 },
});

const at = (column: number, row: number, part = 0.5): Place => ({ column: { line: column, part }, row: { line: row, part } });

describe("which lines show from a place", () => {
  // A yoke's first rounds: every other column not made until the fifth.
  const sparse = [1, 3, 5, 7, 9, 11, 13];
  const rounds = [sparse, sparse, sparse, sparse, through(1, 13), through(1, 13), through(1, 13), through(1, 13)];
  const yoke = chartOf(rounds);

  it("closes a column while it stands between two stitches worked one after the other, and has none on screen", () => {
    // Two rows of the box: with the place in row 1, only the first rounds are on screen, wherever in the row it is.
    const low = yoke.screen(7, 1, boxOf(4, 2));
    expect(showing(low.columns.shows)).toEqual(sparse);
    expect(showing(low.rows.shows)).toEqual(through(1, 8));
    // Higher up, the round that makes them is on screen, and they all show.
    expect(showing(yoke.screen(7, 5, boxOf(4, 2)).columns.shows)).toEqual(through(1, 13));
  });

  it("is the same wherever in a cell the place is, and worked out from the place alone", () => {
    const box = boxOf(4, 2);
    expect(yoke.screen(6, 1, box)).toBe(yoke.screen(6, 1, box));
    const again = chartOf(rounds);
    for (const [column, row] of [[6, 1], [3, 2], [11, 5], [0, 0], [14, 9]]) {
      // Asked of in another order, of a chart made again: nothing of where it had been before.
      expect(showing(again.screen(column, row, box).columns.shows)).toEqual(showing(yoke.screen(column, row, box).columns.shows));
    }
  });

  // A short row, the third, worked at both ends and not across the middle; the round after it worked straight across.
  const shortRounds = [through(1, 12), through(1, 12), [1, 2, 3, 12, 11, 10], through(1, 12), through(1, 12), through(1, 12)];
  const short = chartOf(shortRounds);

  it("closes a row a column of stitches passes straight through, while it has no stitch on screen", () => {
    // Four stitches across, in the middle: neither end of the short row is on screen.
    const middle = short.screen(7, 2, boxOf(4, 3));
    expect(showing(middle.rows.shows)).toEqual([1, 2, 4, 5, 6]);
    expect(showing(middle.columns.shows)).toEqual(through(1, 12));
    // Along at its end, it has stitches on screen, and shows.
    expect(showing(short.screen(3, 2, boxOf(4, 3)).rows.shows)).toEqual(through(1, 6));
  });

  it("leaves the stretch a short row is not worked over as it is: nothing there to bring together", () => {
    // The columns it skips have stitches in every other row, so they show; and no column closes for the gap between its two ends.
    const whole = short.screen(7, 3, boxOf(12, 6));
    expect(showing(whole.columns.shows)).toEqual(through(1, 12));
    expect(showing(whole.rows.shows)).toEqual(through(1, 6));
  });

  it("leaves paper past the end of a row, where closing it would bring nothing together", () => {
    // The third row stops half way and nothing is worked above where it stops.
    const ended = chartOf([through(1, 12), through(1, 12), through(1, 6)]);
    const over = ended.screen(10, 3, boxOf(3, 1));
    expect(showing(over.rows.shows)).toEqual([1, 2, 3]);
    expect(showing(over.columns.shows)).toEqual(through(1, 12));
  });

  it("never closes a line that has a stitch on screen, and closes none for nothing", () => {
    const box = boxOf(5, 3);
    for (const chart of [yoke, short]) {
      for (let row = 0; row <= chart.rows + 1; row++) {
        for (let column = 0; column <= chart.columns + 1; column++) {
          const screen = chart.screen(column, row, box);
          // The box, with the place in the middle of its cell.
          const x = boxFor(coordOf(screen.across, { line: column, part: 0.5 }, box.across), screen.across.start[0], box.across);
          const y = boxFor(coordOf(screen.down, { line: row, part: 0.5 }, box.down), screen.down.start[0], box.down);
          const inBox = (places: typeof screen.across, line: number, from: number, size: number) => places.size[line] > 0 && places.start[line] < from + size && places.start[line] + places.size[line] > from;
          const columnsOn = through(1, chart.columns).filter((k) => inBox(screen.across, k, x, box.across.size));
          const rowsOn = through(1, chart.rows).filter((k) => inBox(screen.down, k, y, box.down.size));
          // Every column between the first and last on screen either shows or has no stitch in a row on screen.
          const picture = chart === yoke ? rounds : shortRounds;
          for (let k = Math.min(...columnsOn); k <= Math.max(...columnsOn); k++) {
            if (screen.columns.shows[k]) continue;
            for (const r of rowsOn) expect(picture[r - 1].includes(k), `column ${k} hidden with a stitch in row ${r}, from ${column},${row}`).toBe(false);
          }
          for (let k = Math.min(...rowsOn); k <= Math.max(...rowsOn); k++) {
            if (screen.rows.shows[k]) continue;
            for (const c of columnsOn) expect(picture[k - 1].includes(c), `row ${k} hidden with a stitch in column ${c}, from ${column},${row}`).toBe(false);
          }
        }
      }
    }
  });
});

describe("where the box is, for a place", () => {
  const places = { start: Float64Array.from([160, 144, 128, 112, 96, 80, 64, 48, 32, 16, 0, 0]), size: Float64Array.from([0, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 0]) };
  const span = { size: 64, near: 8, far: 24, home: 1 };

  it("has the place under its middle, away from the chart's ends", () => {
    expect(boxFor(80, 160, span)).toBe(80 - 32);
  });

  it("shows the chart's edge at either end, and never past it, the place at the box's own edge there", () => {
    expect(boxFor(-8, 160, span)).toBe(-8);
    expect(boxFor(184, 160, span)).toBe(184 - 64);
    for (let point = -8; point <= 184; point += 0.5) {
      const from = boxFor(point, 160, span);
      expect(from).toBeGreaterThanOrEqual(-8);
      expect(from + 64).toBeLessThanOrEqual(184);
    }
  });

  it("goes on evenly as the place does, twice as far as the box over the last half a box", () => {
    let last = boxFor(-8, 160, span);
    for (let point = -7.5; point <= 184; point += 0.5) {
      const from = boxFor(point, 160, span);
      const by = from - last;
      expect(by === 0.25 || Math.abs(by - 0.5) < 1e-9 || Math.abs(by - 0.25) < 1e-9).toBe(true);
      last = from;
    }
  });

  it("keeps the edge it is scrolled from on a chart too short to scroll", () => {
    expect(boxFor(40, 20, { size: 64, near: 8, far: 24, home: 1 })).toBe(20 + 24 - 64);
    expect(boxFor(40, 20, { size: 64, near: 8, far: 24, home: 0 })).toBe(-8);
  });

  it("finds the place under a box again, and a point's line", () => {
    for (let point = -8; point <= 184; point += 1.5) {
      const here = alongAt(places, point, span);
      expect(coordOf(places, here, span)).toBeCloseTo(point, 9);
      expect(coordOf(places, placeUnder(places, boxFor(point, 160, span), span), span)).toBeCloseTo(point, 9);
    }
  });

  it("puts a place in a line closed up somewhere across the room its run stands in, and at a point where there is none", () => {
    // Lines 4 to 6 closed up, seven pixels of room kept where they were.
    const torn = { start: Float64Array.from([119, 103, 87, 71, 64, 64, 64, 48, 32, 16, 0, 0]), size: Float64Array.from([0, 16, 16, 16, 0, 0, 0, 16, 16, 16, 16, 0]) };
    expect(coordOf(torn, { line: 6, part: 0 }, span)).toBe(64);
    expect(coordOf(torn, { line: 5, part: 0.5 }, span)).toBeCloseTo(64 + 3.5, 9);
    expect(coordOf(torn, { line: 4, part: 1 }, span)).toBeCloseTo(71, 9);
    expect(alongAt(torn, 64 + 3.5, span)).toEqual({ line: 5, part: 0.5 });
    const shut = { start: Float64Array.from([112, 96, 80, 64, 64, 64, 64, 48, 32, 16, 0, 0]), size: torn.size };
    for (const part of [0, 0.3, 1]) expect(coordOf(shut, { line: 5, part }, span)).toBe(64);
    // Which of them a point there is in cannot be told: the line showing after them.
    expect(alongAt(shut, 64, span)).toEqual({ line: 3, part: 0 });
  });
});

const built = buildSweater(testSweater, "one");
const counted = viewFor(built, () => seamLayout(built), undefined);
const views = chartViews(built, testSweater.pieces);
const sceneFor = (label: string) => sceneOf(viewChart(built, counted, views.find((view) => view.label === label && !view.stageOf)!).layout, built.stitches, built.rounds);

/** Numbers that come round the same every run: a drag's worth each. */
const dice = (seed: number) => () => {
  seed = (Math.imul(seed, 1103515245) + 12345) | 0;
  return ((seed >>> 8) & 0xffff) / 0x10000;
};

const near = (a: Along, b: Along) => {
  expect(a.line).toBe(b.line);
  expect(a.part).toBeCloseTo(b.part, 6);
};

describe("a drag", () => {
  const scene = sceneFor("From the neck");
  const chart = new PlaceChart(scene);
  const box = boxOf(8, 4);

  it("is undone by the same drag back, wherever it went and whatever opened and closed on the way", () => {
    const next = dice(7);
    for (let trip = 0; trip < 40; trip++) {
      const start = at(1 + Math.floor(next() * scene.layout.columns), 1 + Math.floor(next() * scene.layout.rows), next());
      const legs = Array.from({ length: 1 + Math.floor(next() * 6) }, () => [Math.round((next() - 0.5) * 400), Math.round((next() - 0.5) * 160)]);
      // There, each leg only as far as the chart goes; and back the same way.
      const stops = [start];
      for (const [dx, dy] of legs) stops.push(dragged(chart, box, stops[stops.length - 1], dx, dy));
      let back = stops[stops.length - 1];
      for (let k = legs.length - 1; k >= 0; k--) {
        back = dragged(chart, box, back, -legs[k][0], -legs[k][1]);
        // Only where the chart's end did not stop the leg short is there a way back to where it began.
        const ended = dragged(chart, box, stops[k], legs[k][0], legs[k][1]);
        const further = dragged(chart, box, ended, Math.sign(legs[k][0]) * 4, Math.sign(legs[k][1]) * 4);
        const stopped = (further.column.line === ended.column.line && Math.abs(further.column.part - ended.column.part) < 1e-9 && legs[k][0] !== 0) || (further.row.line === ended.row.line && Math.abs(further.row.part - ended.row.part) < 1e-9 && legs[k][1] !== 0);
        if (stopped) {
          back = stops[k];
          continue;
        }
        near(back.column, stops[k].column);
        near(back.row, stops[k].row);
      }
    }
  });

  it("ends in the same place however it is cut up into frames", () => {
    const next = dice(11);
    for (let trip = 0; trip < 40; trip++) {
      const start = at(1 + Math.floor(next() * scene.layout.columns), 1 + Math.floor(next() * scene.layout.rows), next());
      const [dx, dy] = [Math.round((next() - 0.5) * 300), Math.round((next() - 0.5) * 120)];
      const whole = dragged(chart, box, start, dx, dy);
      let cut = start;
      const frames = 2 + Math.floor(next() * 9);
      for (let k = 0; k < frames; k++) cut = dragged(chart, box, cut, dx / frames, dy / frames);
      near(cut.column, whole.column);
      near(cut.row, whole.row);
    }
  });

  it("moves the chart a pixel for a pixel while the lines stay as they are, and the place not at all the other way", () => {
    const start = at(30, 6);
    const screen = chart.screen(30, 6, box);
    const from = boxFor(coordOf(screen.across, start.column, box.across), screen.across.start[0], box.across);
    const moved = dragged(chart, box, start, 5, 0);
    expect(moved.column.line).toBe(30);
    expect(boxFor(coordOf(screen.across, moved.column, box.across), screen.across.start[0], box.across) - from).toBeCloseTo(5, 9);
    expect(moved.row).toEqual(start.row);
    const down = dragged(chart, box, start, 0, 37);
    expect(down.column).toEqual(start.column);
  });

  it("stops at the chart's edges, and comes back from them at once", () => {
    const corner = dragged(chart, box, at(20, 5), 1e5, -1e5);
    expect(corner.column).toEqual({ line: 0, part: 1 });
    expect(corner.row).toEqual({ line: scene.layout.rows + 1, part: 0 });
    const back = dragged(chart, box, corner, -3, 3);
    expect(back.column.part).toBeLessThan(1);
    expect(back.row.part).toBeGreaterThan(0);
  });
});

describe("the place for a point of the chart to stand somewhere in the box", () => {
  const scene = sceneFor("From the neck");
  const chart = new PlaceChart(scene);
  const box = boxOf(8, 4);

  it("puts it there, with the lines that then show", () => {
    for (const [column, row] of [[26, 6], [10, 3], [40, 8], [30, 2]]) {
      const point = at(column, row, 0);
      const inBox = { x: 56, y: 40 };
      const place = placeFor(chart, box, point, inBox);
      const screen = chart.screen(place.column.line, place.row.line, box);
      const x = boxFor(coordOf(screen.across, place.column, box.across), screen.across.start[0], box.across);
      const y = boxFor(coordOf(screen.down, place.row, box.down), screen.down.start[0], box.down);
      expect(coordOf(screen.across, point.column, box.across) - x).toBeCloseTo(inBox.x, 6);
      expect(coordOf(screen.down, point.row, box.down) - y).toBeCloseTo(inBox.y, 6);
    }
  });

  it("or as near there as the box can be put, by the chart's edge", () => {
    const point = at(1, scene.layout.rows, 0);
    const place = placeFor(chart, box, point, { x: 8, y: 60 });
    const screen = chart.screen(place.column.line, place.row.line, box);
    const x = boxFor(coordOf(screen.across, place.column, box.across), screen.across.start[0], box.across);
    expect(x + box.across.size).toBeLessThanOrEqual(screen.across.start[0] + box.across.far + 1e-9);
    const y = boxFor(coordOf(screen.down, place.row, box.down), screen.down.start[0], box.down);
    expect(y).toBeGreaterThanOrEqual(-box.down.near - 1e-9);
  });
});

describe("where the chart is torn", () => {
  const scene = sceneFor("Body");
  const chart = new PlaceChart(scene);

  it("closes the columns between the back and the front while only the yoke is on screen, and keeps the room of a tear there", () => {
    const box = boxOf(6, 2);
    const one = scene.breaks[0];
    const screen = chart.screen(one.right, 1, box);
    for (let column = one.right + 1; column < one.left; column++) expect(screen.columns.shows[column]).toBe(0);
    expect(screen.columns.shows[one.right]).toBe(1);
    expect(screen.columns.shows[one.left]).toBe(1);
    // The room: from the left-hand stitch's right edge to the right-hand stitch's left.
    const gap = screen.across.start[one.right] - (screen.across.start[one.left] + screen.across.size[one.left]);
    expect(gap).toBe(Math.round(16 * 0.45));
    // And a place in the middle of what is closed up is in the middle of that room.
    const middle = (one.right + one.left) / 2;
    const here = coordOf(screen.across, { line: Math.floor(middle), part: middle % 1 === 0 ? 0 : 0.5 }, box.across);
    expect(here).toBeGreaterThan(screen.across.start[one.left] + screen.across.size[one.left]);
    expect(here).toBeLessThan(screen.across.start[one.right]);
  });

  it("closes onto a place between the two as the body leaves the screen, and opens about it again: there and back, to the same place", () => {
    const box = boxOf(6, 2);
    // The break through the yoke's last rounds, and a round of the body four above the one the trip ends in.
    const one = scene.breaks.find((b) => b.from <= 5 && 5 <= b.to)!;
    const start: Place = { column: { line: one.right + 1, part: 0.25 }, row: { line: 9, part: 0.5 } };
    expect(chart.screen(start.column.line, start.row.line, box).columns.shows[one.right + 1]).toBe(1);
    // Down the chart into the yoke, the underarm's columns closing on the way.
    const trip = 16 * 4;
    const down = dragged(chart, box, start, 0, trip);
    expect(down.column).toEqual(start.column);
    expect(down.row.line).toBe(5);
    expect(chart.screen(down.column.line, down.row.line, box).columns.shows[one.right + 1]).toBe(0);
    const back = dragged(chart, box, down, 0, -trip);
    near(back.column, start.column);
    near(back.row, start.row);
  });
});
