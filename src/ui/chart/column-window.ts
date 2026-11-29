import type { ChartLayout } from "../../reading/layout";

/**
 * The chart's rows and columns as a view needs them: each row's stitches in
 * column order, the rows any part of which is in a stretch of the chart, and
 * where each line goes when those that do not show are closed up.
 *
 * A chart laid out stitch over stitch has empty columns wherever a stitch is
 * yet to be made or has been taken in: under every make-one, all the way down
 * the yoke, and over every decrease, all the way up a sleeve. They are true to
 * the knitting, but only where the rows that make them are in view. Scrolled
 * to the neck, the rib is a few dozen stitches spread across the width of the
 * yoke, and what a knitter wants to see is those stitches side by side, as
 * they are on the needles. So a line takes room only while the box has need
 * of it where it is: which lines those are is worked out in place, and laid
 * out by line-places.
 *
 * Nothing here touches the page.
 */

/**
 * Each row's stitches in column order, as one array for the whole chart: row
 * r's are from start[r] to start[r + 1], rows counted from 1 at the bottom.
 */
export interface RowIndex {
  rows: number;
  columns: number;
  start: Int32Array;
  column: Int32Array;
  id: Int32Array;
}

/**
 * The chart's stitches, row by row in column order.
 *
 * Every column a layout gives is a whole number - a stitch stands over the
 * stitch below it, or a column of its own - so a column is an index here.
 */
export const indexRows = (layout: ChartLayout): RowIndex => {
  const { rows, columns } = layout;
  const start = new Int32Array(rows + 2);
  layout.cells.forEach((at) => start[at.row + 1]++);
  for (let row = 1; row <= rows + 1; row++) start[row] += start[row - 1];
  const fill = start.slice();
  const column = new Int32Array(layout.cells.size);
  const id = new Int32Array(layout.cells.size);
  layout.cells.forEach((at, stitch) => {
    const k = fill[at.row]++;
    column[k] = Math.round(at.column);
    id[k] = stitch;
  });
  // Each row into column order: a few hundred stitches a row, sorted once per layout.
  for (let row = 1; row <= rows; row++) {
    const from = start[row];
    const to = start[row + 1];
    const order = Array.from({ length: to - from }, (_, k) => from + k).sort((a, b) => column[a] - column[b]);
    const columns = order.map((k) => column[k]);
    const ids = order.map((k) => id[k]);
    column.set(columns, from);
    id.set(ids, from);
  }
  return { rows, columns, start, column, id };
};

/**
 * The rows any part of which is drawn between `y0` and `y1` down the chart,
 * each row `top[row]` down and `height[row]` tall: the first and last,
 * counted from 1 at the bottom. Empty, last before first, when no row is
 * there.
 */
export const rowsWithin = (
  top: ArrayLike<number>,
  height: ArrayLike<number>,
  rows: number,
  y0: number,
  y1: number,
): [number, number] => {
  // Rows rise as their number does, so both their top edges and their bottom edges fall.
  const firstWhere = (test: (row: number) => boolean) => {
    let low = 1;
    let high = rows + 1;
    while (low < high) {
      const row = (low + high) >> 1;
      if (test(row)) high = row;
      else low = row + 1;
    }
    return low;
  };
  const first = firstWhere((row) => top[row] < y1);
  const last = firstWhere((row) => top[row] + height[row] <= y0) - 1;
  return [first, last];
};

/**
 * Where each column goes with the empty ones closed up.
 *
 * Measured from the chart's left edge, which is its highest column, in cells:
 * a column stands as many cells in as there are columns showing to its left.
 * Column 0 and the one past the last stand for the chart's right and left
 * edges, and never show.
 */
export interface ColumnMap {
  /** 1 where a column shows. */
  shows: Uint8Array;
  /** How many columns show. */
  count: number;
  /** For each column, how many columns showing are to its left: those with a higher number. */
  leftOf: Int32Array;
  /** The columns showing, left to right. */
  order: Int32Array;
}

/** The chart with only the columns that `shows` says show. */
export const columnsWhere = (columns: number, shows: (column: number) => boolean): ColumnMap => {
  const flags = new Uint8Array(columns + 2);
  const leftOf = new Int32Array(columns + 2);
  let count = 0;
  for (let column = columns + 1; column >= 0; column--) {
    leftOf[column] = count;
    if (column >= 1 && column <= columns && shows(column)) {
      flags[column] = 1;
      count++;
    }
  }
  const order = new Int32Array(count);
  let k = 0;
  for (let column = columns; column >= 1; column--) if (flags[column]) order[k++] = column;
  return { shows: flags, count, leftOf, order };
};

/**
 * Where each row goes, as a column map: a row standing as many cells down as
 * there are rows above it. Row 0 and the one past the last stand for the
 * chart's bottom and top edges.
 */
export interface RowMap {
  shows: Uint8Array;
  count: number;
  /** For each row, how many rows showing are above it: those with a higher number. */
  above: Int32Array;
  /** The rows showing, top to bottom. */
  order: Int32Array;
}

/** The chart with only the rows that `shows` says show. */
export const rowsWhere = (rows: number, shows: (row: number) => boolean): RowMap => {
  const map = columnsWhere(rows, shows);
  return { shows: map.shows, count: map.count, above: map.leftOf, order: map.order };
};

/** The chart with every row. */
export const everyRow = (rows: number): RowMap => rowsWhere(rows, () => true);

/** The chart with every column, as it is laid out. */
export const everyColumn = (columns: number): ColumnMap => columnsWhere(columns, () => true);
