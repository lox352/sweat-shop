import type { Break } from "./breaks";
import type { ColumnMap, RowMap } from "./column-window";
import { torn } from "./zoom";

/**
 * Where each line of the chart goes, laid out with the lines that show: the
 * columns side by side, kept a little apart where the chart is torn, and the
 * rows one under another. What the tiles are painted by (see tile-view), and
 * what a place on the chart is measured along (see place).
 */

/**
 * Each line's leading edge from the chart's own top left corner - a
 * column's left, a row's top - and its size: a cell, or none closed up.
 */
export interface Places {
  start: Float64Array;
  size: Float64Array;
}

/** Lines laid out side by side, each as many cells in as there are lines showing before it. */
const placesFrom = (before: Int32Array, shows: Uint8Array, cell: number): Places => {
  const start = new Float64Array(before.length);
  const size = new Float64Array(before.length);
  for (let line = 0; line < start.length; line++) {
    start[line] = before[line] * cell;
    size[line] = shows[line] ? cell : 0;
  }
  return { start, size };
};

/**
 * The columns laid out side by side, and kept a little apart where the chart
 * is torn (see breaks): two stitches either side of a break, the columns
 * between them closed up, would otherwise stand together as if worked one
 * after the other. The room goes in at the left-hand edge of the stitch on
 * the right, and only as much of it as the columns showing between the two
 * leave wanting - none with the underarm's open between them.
 */
export const columnPlaces = (map: ColumnMap, cell: number, breaks: Break[] = []): Places => {
  const places = placesFrom(map.leftOf, map.shows, cell);
  if (breaks.length === 0) return places;
  const room = Math.round(cell * torn);
  const pairs = new Map<string, Break>();
  for (const one of breaks) pairs.set(`${one.right}:${one.left}`, one);
  // The narrowest first, so that one inside another counts as room the wider already has.
  const kept = new Map<number, number>();
  for (const { right, left } of [...pairs.values()].sort((a, b) => a.left - a.right - (b.left - b.right))) {
    let open = (map.leftOf[right] - map.leftOf[left] - map.shows[left]) * cell;
    for (const [at, gap] of kept) if (at >= right && at < left) open += gap;
    if (open < room) kept.set(right, Math.max(kept.get(right) ?? 0, room - open));
  }
  if (kept.size === 0) return places;
  // Every column at or to the right of the room kept moves right by it.
  let extra = 0;
  for (let column = places.start.length - 1; column >= 0; column--) {
    extra += kept.get(column) ?? 0;
    places.start[column] += extra;
  }
  return places;
};

/** The rows one under another. */
export const rowPlaces = (map: RowMap, cell: number): Places => placesFrom(map.above, map.shows, cell);
