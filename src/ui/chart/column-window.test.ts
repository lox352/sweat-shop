import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { layOutSweater } from "../../reading/layout";
import { LiveColumns, LiveRows, type RowIndex, columnAt, everyColumn, everyRow, indexColumns, indexRows, joinsOf, mapOf, placeFrom, rowMapOf, rowsWithin } from "./column-window";
import { testSweater } from "../../compiler/engine/test-sweater";
import { sweaters } from "../../compiler/designs";
import hamefarin from "../../compiler/designs/hamefarin";
import { seamLayout, viewChart } from "../../reading/counted";
import { joinedBy } from "../../reading/neighbours";
import { viewFor } from "../../reading/view";
import { chartViews } from "../../reading/views";

const laidOut = (design: Parameters<typeof buildSweater>[0], size: string) => {
  const built = buildSweater(design, size);
  return { built, layout: layOutSweater(built.stitches, built.rounds, built.roundKinds, built.roundPieces) };
};

/** The columns with a stitch in any of these rows, counted the slow way. */
const occupied = (index: ReturnType<typeof indexRows>, first: number, last: number) => {
  const out = new Set<number>();
  for (let row = first; row <= last; row++) {
    for (let k = index.start[row]; k < index.start[row + 1]; k++) out.add(index.column[k]);
  }
  return out;
};

/** Each row's top edge and height, ten pixels a row, the rows in `closed` taking none. */
const rowPlaces = (rows: number, closed: number[] = []) => {
  const top = new Float64Array(rows + 2);
  const height = new Float64Array(rows + 2);
  let y = 0;
  for (let row = rows + 1; row >= 0; row--) {
    top[row] = y;
    height[row] = row >= 1 && row <= rows && !closed.includes(row) ? 10 : 0;
    y += height[row];
  }
  return { top, height };
};

/** The rows with a stitch in any of these columns, counted the slow way. */
const crossed = (index: ReturnType<typeof indexRows>, columns: Iterable<number>) => {
  const wanted = new Set(columns);
  const out = new Set<number>();
  for (let k = 0; k < index.column.length; k++) {
    if (!wanted.has(index.column[k])) continue;
    let row = 1;
    while (index.start[row + 1] <= k) row++;
    out.add(row);
  }
  return out;
};

describe("the rows on screen", () => {
  it("are every row any part of which shows, counted from the bottom", () => {
    // Ten rows of ten pixels: the top row is 0-10 down the chart, the bottom 90-100.
    const { top, height } = rowPlaces(10);
    expect(rowsWithin(top, height, 10, 0, 100)).toEqual([1, 10]);
    expect(rowsWithin(top, height, 10, 0, 10)).toEqual([10, 10]);
    expect(rowsWithin(top, height, 10, 5, 15)).toEqual([9, 10]);
    expect(rowsWithin(top, height, 10, 90, 120)).toEqual([1, 1]);
    // A box that only touches a row's edge does not show it.
    expect(rowsWithin(top, height, 10, 10, 20)).toEqual([9, 9]);
  });

  it("go by where the rows are drawn, a row closed up taking none of the box", () => {
    // Rows 4 to 6 closed: row 7 stands on row 3, 30 to 40 and 40 to 50 down the chart.
    const { top, height } = rowPlaces(10, [4, 5, 6]);
    expect(rowsWithin(top, height, 10, 35, 45)).toEqual([3, 7]);
    expect(rowsWithin(top, height, 10, 30, 40)).toEqual([7, 7]);
    expect(rowsWithin(top, height, 10, 40, 50)).toEqual([3, 3]);
  });
});

describe("a chart's rows in column order", () => {
  const { layout } = laidOut(testSweater, "one");
  const index = indexRows(layout);

  it("holds every stitch once, in its row, left to right by column", () => {
    expect(index.id.length).toBe(layout.cells.size);
    expect(new Set(index.id).size).toBe(layout.cells.size);
    for (let row = 1; row <= index.rows; row++) {
      for (let k = index.start[row]; k < index.start[row + 1]; k++) {
        const at = layout.cells.get(index.id[k])!;
        expect(at.row).toBe(row);
        expect(index.column[k]).toBe(at.column);
        if (k > index.start[row]) expect(index.column[k]).toBeGreaterThan(index.column[k - 1]);
      }
    }
  });
});

describe("a chart's columns in row order", () => {
  const { layout } = laidOut(testSweater, "one");
  const index = indexRows(layout);
  const columns = indexColumns(index);

  it("holds every stitch's row once, in its column, from the bottom up", () => {
    expect(columns.row.length).toBe(layout.cells.size);
    const seen = new Set<string>();
    layout.cells.forEach((at) => seen.add(`${at.column}|${at.row}`));
    for (let c = 1; c <= columns.columns; c++) {
      for (let k = columns.start[c]; k < columns.start[c + 1]; k++) {
        expect(seen.has(`${c}|${columns.row[k]}`)).toBe(true);
        if (k > columns.start[c]) expect(columns.row[k]).toBeGreaterThan(columns.row[k - 1]);
      }
    }
  });
});

describe("the rows showing, as the view moves sideways", () => {
  const { built, layout } = laidOut(hamefarin, "m");
  const index = indexRows(layout);
  const columns = indexColumns(index);
  const joins = joinsOf(index, columns, joinedBy(built.stitches, (id) => layout.cells.has(id)));

  it("are those with a stitch in a column on screen, however the view got there", () => {
    const live = new LiveRows(columns);
    const spans: [number, number][] = [];
    for (let from = 1; from + 20 <= index.columns; from += 7) spans.push([from, from + 20]);
    spans.push([1, index.columns], [300, 310], [5, 6], [100, 99]);
    for (const [from, to] of spans) {
      const on = Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
      const before = Array.from(live.shows);
      const changed = live.moveTo(on);
      const want = crossed(index, on);
      const now = new Set(Array.from({ length: index.rows }, (_, i) => i + 1).filter((row) => live.count[row] > 0));
      expect(now, `${from}-${to}`).toEqual(want);
      // And it says whether the rows that show are others now: every one with a stitch on screen among them.
      expect(changed, `${from}-${to}`).toBe(before.some((was, row) => was !== live.shows[row]));
      for (const row of want) expect(live.shows[row]).toBe(1);
    }
  });

  it("close up a short row's band wherever its stitches are off screen, and keep every round's", () => {
    // The back of the neck's short rows, worked to and fro.
    const short = [...new Set(layout.roundRows.filter((_, round) => built.roundKinds[round] !== "round"))];
    expect(short.length).toBeGreaterThan(0);
    // Somewhere across the chart, a stretch of columns no short row has a stitch in: the rows there show, the short rows do not.
    const shortColumns = crossed(index, []);
    for (const row of short) for (let k = index.start[row]; k < index.start[row + 1]; k++) shortColumns.add(index.column[k]);
    const clear = Array.from({ length: index.columns }, (_, i) => i + 1).find(
      (c) => !shortColumns.has(c) && occupied(index, 1, 1).has(c),
    )!;
    // The round above them is knitted into the round below, there: the two touch, and the band between them closes.
    const live = new LiveRows(columns, joins.up);
    live.moveTo([clear]);
    const map = rowMapOf(live);
    for (const row of short) expect(map.shows[row], `row ${row}`).toBe(0);
    expect(map.shows[1]).toBe(1);
    expect(map.order[map.order.length - 1]).toBe(1);
    expect(everyRow(index.rows).count).toBe(index.rows);
  });

  it("leave as paper the rows past every row with a stitch on screen: a sleeve's rounds over the body, above its hem", () => {
    // The body's hem: the highest row a column ends at short of the chart's top, where only the sleeves go on.
    const highestIn = (c: number) => (columns.start[c + 1] > columns.start[c] ? columns.row[columns.start[c + 1] - 1] : 0);
    const body = Array.from({ length: index.columns }, (_, i) => i + 1)
      .filter((c) => highestIn(c) < index.rows)
      .sort((a, b) => highestIn(b) - highestIn(a))[0];
    const hem = highestIn(body);
    expect(index.rows - hem).toBeGreaterThan(3);
    const live = new LiveRows(columns, joins.up);
    live.moveTo([body]);
    for (let row = hem + 1; row <= index.rows; row++) expect(live.count[row], `row ${row}`).toBe(0);
    // Nothing above them to bring down to the hem: they show, every one.
    const map = rowMapOf(live);
    for (let row = hem; row <= index.rows; row++) expect(map.shows[row], `row ${row}`).toBe(1);
    expect(map.order[0]).toBe(index.rows);
  });
});

describe("a row with no stitch on screen", () => {
  /** A chart of six rows and three columns, each column's rows given. */
  const chart = (...columns: number[][]): RowIndex => {
    const rows = 6;
    const start = new Int32Array(rows + 2);
    const column: number[] = [];
    for (let row = 1; row <= rows; row++) {
      start[row] = column.length;
      columns.forEach((its, k) => its.includes(row) && column.push(k + 1));
    }
    start[rows + 1] = column.length;
    return { rows, columns: columns.length, start, column: Int32Array.from(column), id: Int32Array.from(column.keys()) };
  };
  const index = chart([1, 2, 5, 6], [1, 2, 3, 4], [3]);
  const showing = (...on: number[]) => {
    const live = new LiveRows(indexColumns(index));
    live.moveTo(on);
    return Array.from(rowMapOf(live).order).reverse();
  };

  it("closes up between two rows that have one, which it brings together", () => {
    expect(showing(1)).toEqual([1, 2, 5, 6]);
  });

  it("stays as paper past the last row that has one, above or below", () => {
    expect(showing(2)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(showing(3)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("closes up between the rows any column on screen has a stitch in, whichever", () => {
    // Rows 3 and 4 are the second column's, and with it on screen nothing is between two rows showing.
    expect(showing(1, 2)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(showing(1, 3)).toEqual([1, 2, 3, 5, 6]);
  });

  it("shows with every other, where no column on screen has a stitch at all", () => {
    expect(showing()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("stays between two stitches that do not touch in the knitting, which closing it would bring together for nothing", () => {
    const columns = indexColumns(index);
    // The first column's stitches in rows 2 and 5, one over the other on paper alone.
    const up = new Uint8Array(columns.id.length).fill(1);
    up[columns.start[1] + 1] = 0;
    const live = new LiveRows(columns, up);
    live.moveTo([1]);
    expect(Array.from(rowMapOf(live).order).reverse()).toEqual([1, 2, 3, 4, 5, 6]);
    // And closes with any column on screen that has two either side of it that do touch.
    const other = indexColumns(chart([1, 2, 5, 6], [1, 6]));
    const apart = new Uint8Array(other.id.length).fill(1);
    apart[other.start[1] + 1] = 0;
    const both = new LiveRows(other, apart);
    both.moveTo([1, 2]);
    expect(Array.from(rowMapOf(both).order).reverse()).toEqual([1, 2, 5, 6]);
    both.moveTo([1]);
    expect(Array.from(rowMapOf(both).order).reverse()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("a column with no stitch in view", () => {
  /** A chart of six columns, each row's columns given from the bottom row up. */
  const chart = (...rows: number[][]): RowIndex => {
    const start = new Int32Array(rows.length + 2);
    const column: number[] = [];
    rows.forEach((its, k) => {
      start[k + 1] = column.length;
      column.push(...its);
    });
    start[rows.length + 1] = column.length;
    return { rows: rows.length, columns: 6, start, column: Int32Array.from(column), id: Int32Array.from(column.keys()) };
  };
  const index = chart([1, 2, 5, 6], [1, 2, 3, 4, 5, 6], [3, 4]);
  const showing = (first: number, last: number, joins?: Uint8Array) => {
    const live = new LiveColumns(index, joins);
    live.moveTo(first, last);
    return Array.from(mapOf(live).order).reverse();
  };

  it("closes up between two stitches of a row in view, which it brings together", () => {
    expect(showing(1, 1)).toEqual([1, 2, 5, 6]);
    expect(showing(1, 2)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("stays as paper past a row's last stitch, either side: at the chart's edge nothing is beyond it to bring up", () => {
    expect(showing(3, 3)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("stays between two stitches that do not touch in the knitting", () => {
    // The bottom row's stitches in columns 2 and 5: no neighbours, whatever the paper has them.
    const across = new Uint8Array(index.id.length).fill(1);
    across[index.start[1] + 1] = 0;
    expect(showing(1, 1, across)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("a chart's gaps that may close", () => {
  const built = buildSweater(testSweater, "one");
  const counted = viewFor(built, () => seamLayout(built), undefined);
  const views = chartViews(built, testSweater.pieces);
  const gapsOf = (label: string) => {
    const layout = viewChart(built, counted, views.find((view) => view.label === label && !view.stageOf)!).layout;
    const index = indexRows(layout);
    const columns = indexColumns(index);
    return { layout, index, columns, joins: joinsOf(index, columns, joinedBy(built.stitches, (id) => layout.cells.has(id))) };
  };

  it("are those between two stitches that touch: a yoke's, either side of the columns its increases are yet to fill", () => {
    const { index, joins } = gapsOf("From the neck");
    let gaps = 0;
    for (let row = 1; row <= index.rows; row++) {
      for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) {
        const between = index.column[k + 1] - index.column[k] - 1;
        // Nothing to close between two side by side on paper.
        if (between === 0) expect(joins.across[k]).toBe(0);
        else if (built.stitches[index.id[k]].piece === "yoke" && built.stitches[index.id[k + 1]].piece === "yoke") {
          expect(joins.across[k], `row ${row}, column ${index.column[k]}`).toBe(1);
          gaps++;
        }
      }
    }
    expect(gaps).toBeGreaterThan(20);
  });

  it("are those a view leaves the knitting between out of: from the neck, a body's stitch and a sleeve's, with the underarm between them", () => {
    const { index, joins } = gapsOf("From the neck");
    const sides: string[] = [];
    for (let row = 1; row <= index.rows; row++) {
      for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) {
        const [a, b] = [built.stitches[index.id[k]], built.stitches[index.id[k + 1]]];
        if (a.piece === b.piece || index.column[k + 1] === index.column[k] + 1) continue;
        // Neither is worked next to the other, and what is between them is all left out.
        expect(joinedBy(built.stitches, () => true)(a.id, b.id)).toBe(false);
        expect(joins.across[k], `row ${row}, column ${index.column[k]}`).toBe(1);
        sides.push(`${a.piece}|${b.piece}`);
      }
    }
    expect(new Set(sides)).toEqual(new Set(["body|sleeve-left", "sleeve-left|body", "body|sleeve-right", "sleeve-right|body"]));
  });
});

describe("Hamefarin's gaps that may close", () => {
  const built = buildSweater(hamefarin, "m");
  const counted = viewFor(built, () => seamLayout(built), undefined);
  const views = chartViews(built, hamefarin.pieces);
  const layout = viewChart(built, counted, views.find((view) => view.label === "From the neck" && !view.stageOf)!).layout;
  const index = indexRows(layout);
  const columns = indexColumns(index);
  const joins = joinsOf(index, columns, joinedBy(built.stitches, (id) => layout.cells.has(id)));
  const pieceAt = (k: number) => built.stitches[index.id[k]].piece;

  it("are not the body's columns between two sleeves' last rounds: what is between the sleeves is the body, and the chart shows it", () => {
    let rows = 0;
    for (let row = 1; row <= index.rows; row++) {
      for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) {
        if (pieceAt(k) === "body" || pieceAt(k + 1) === "body" || pieceAt(k) === pieceAt(k + 1)) continue;
        if (!pieceAt(k).startsWith("sleeve") || !pieceAt(k + 1).startsWith("sleeve")) continue;
        expect(index.column[k + 1] - index.column[k]).toBeGreaterThan(50);
        expect(joins.across[k], `row ${row}`).toBe(0);
        rows++;
      }
    }
    expect(rows).toBeGreaterThan(10);
    // So above the body's hem its columns stay, white between the sleeves and either side of them; a sleeve's own, over its decreases, close.
    const live = new LiveColumns(index, joins.across);
    live.moveTo(index.rows - 5, index.rows);
    const map = mapOf(live);
    const top = Array.from(index.column.subarray(index.start[index.rows], index.start[index.rows + 1]));
    const between = top.findIndex((column, k) => k > 0 && column - top[k - 1] > 50);
    const sleeves = [
      [top[0], top[between - 1]],
      [top[between], top[top.length - 1]],
    ];
    let paper = 0;
    for (let column = 1; column <= index.columns; column++) {
      if (sleeves.some(([from, to]) => column >= from && column <= to)) continue;
      expect(map.shows[column], `column ${column}`).toBe(1);
      expect(live.count[column]).toBe(0);
      paper++;
    }
    expect(paper).toBeGreaterThan(index.columns / 2);
    expect(map.count).toBeLessThan(index.columns);
  });

  it("are not the front of the neck's columns between a short row's two ends, and are its rows there: the round above is knitted into the round below", () => {
    const short = [...new Set(layout.roundRows.filter((_, round) => built.roundKinds[round] !== "round"))].sort((a, b) => a - b);
    // A short row over the back of the neck, the chart's two edges: its stitches either side of the front are its two ends.
    const wide = short.filter((row) => {
      for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) if (index.column[k + 1] - index.column[k] > index.columns / 2) return true;
      return false;
    });
    expect(wide.length).toBeGreaterThan(0);
    for (const row of wide) {
      for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) {
        if (index.column[k + 1] - index.column[k] > index.columns / 2) expect(joins.across[k], `row ${row}`).toBe(0);
      }
    }
    // Up a column of the front, from the last round before them to the first after.
    const front = Math.round(index.columns / 2);
    const [below, above] = [short[0] - 1, short[short.length - 1] + 1];
    let found = false;
    for (let k = columns.start[front]; k < columns.start[front + 1] - 1; k++) {
      if (columns.row[k] !== below) continue;
      expect(columns.row[k + 1]).toBe(above);
      expect(joins.up[k]).toBe(1);
      found = true;
    }
    expect(found).toBe(true);
  });
});

describe.each(sweaters.map((sweater) => [sweater.name, sweater] as const))("%s's columns, closed up", (_, design) => {
  it("are whole numbers in every size, one stitch to a column in a row, each with a stitch somewhere", () => {
    for (const size of design.sizes) {
      const { layout } = laidOut(design, size.id);
      const index = indexRows(layout);
      layout.cells.forEach((at) => expect(Number.isInteger(at.column), `${size.id}: ${at.column}`).toBe(true));
      expect(occupied(index, 1, index.rows).size, size.id).toBe(layout.columns);
    }
  }, 180_000);
});

describe("the columns showing, as the view moves", () => {
  const { layout } = laidOut(hamefarin, "m");
  const index = indexRows(layout);

  it("are those with a stitch in a row in view, however the view got there", () => {
    const live = new LiveColumns(index);
    // A walk up the chart a row at a time, then jumps about it.
    const windows: [number, number][] = [];
    for (let first = 1; first + 35 <= index.rows; first++) windows.push([first, first + 35]);
    windows.push([200, 219], [1, 10], [50, 60], [55, 120], [1, 219], [219, 219], [100, 99]);
    for (const [first, last] of windows) {
      const before = Array.from(live.shows);
      const changed = live.moveTo(first, last);
      const want = occupied(index, Math.max(1, first), Math.min(index.rows, last));
      const now = new Set(Array.from({ length: index.columns }, (_, i) => i + 1).filter((column) => live.count[column] > 0));
      expect(now, `${first}-${last}`).toEqual(want);
      // And it says whether the columns that show are others now: every one with a stitch in view among them.
      expect(changed, `${first}-${last}`).toBe(before.some((was, column) => was !== live.shows[column]));
      for (const column of want) expect(live.shows[column]).toBe(1);
    }
  });

  it("close up at the neck: the rib's stitches side by side, until the first increase round comes into view", () => {
    const widthOf = (row: number) => index.start[row + 1] - index.start[row];
    const increase = Array.from({ length: index.rows }, (_, i) => i + 1).find((row) => widthOf(row) > widthOf(1))!;
    const live = new LiveColumns(index);
    // Up to the round before it, every column showing is a neck stitch's, side by side.
    live.moveTo(1, increase - 1);
    expect(mapOf(live).count).toBe(widthOf(1));
    // And with it in view, its new stitches part the columns either side of them.
    live.moveTo(1, increase);
    expect(mapOf(live).count).toBe(widthOf(increase));
  });
});

describe("where the columns go", () => {
  it("is where the layout puts them when every column shows", () => {
    const map = everyColumn(5);
    expect(Array.from(map.leftOf)).toEqual([5, 4, 3, 2, 1, 0, 0]);
    expect(Array.from(map.order)).toEqual([5, 4, 3, 2, 1]);
    expect(columnAt(map, 0, 10)).toBe(5);
    expect(columnAt(map, 49, 10)).toBe(1);
    expect(columnAt(map, 50, 10)).toBeUndefined();
  });

  it("holds the anchor still and lays the rest out from it, a closed column at the edge it would open from", () => {
    const live = new LiveColumns(indexRows(laidOut(testSweater, "one").layout));
    live.moveTo(1, 2);
    const map = mapOf(live);
    const left = placeFrom(map, map.order[3], 100, 8);
    expect(left[map.order[3]]).toBe(100);
    expect(left[map.order[4]]).toBe(108);
    expect(left[map.order[2]]).toBe(92);
    // A column with no stitch in view stands at the left edge of the next showing column to its right.
    const closed = Array.from({ length: map.shows.length - 2 }, (_, i) => i + 1).find((column) => !map.shows[column])!;
    let right = closed - 1;
    while (right > 0 && !map.shows[right]) right--;
    expect(left[closed]).toBe(left[right]);
  });
});
