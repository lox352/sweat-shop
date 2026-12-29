import type { SweaterStitches } from "../pattern/knitted";
import { type Stitch, isFabric } from "../pattern/Stitch";
import type { ChartLayout } from "./layout";

/**
 * What is sewn on a jumper once it is knitted: straight lines over the
 * knitting, each the stitches it passes over from one end to the other. By
 * their places among the stitches drawn in three dimensions, which is the
 * jumper from the neck down, whichever way up it is knitted.
 */
export type Sewing = number[][];

/** The same lines on a knitting's own stitches, by id: its own, or from the bottom up their twins (see pattern/knitted's Twins). */
export const onKnitting = (sewing: Sewing, { stitches, twins }: { stitches: Stitch[]; twins?: SweaterStitches["twins"] }): number[][] => {
  const ids = stitches.filter(isFabric).map((stitch) => stitch.id);
  if (!twins) return sewing.map((line) => line.map((i) => ids[i]));
  const own = new Map<number, number>();
  twins.fabric.forEach((theirs, mine) => own.set(theirs, ids[mine]));
  return sewing.map((line) => line.flatMap((i) => own.get(i) ?? []));
};

/** How far apart two stitches next to each other along a line can be on a chart, in cells, and the line go on between them: further, and one is another piece's. */
const APART = 6;

/**
 * Lines of stitches as they lie on a chart, by the cells they cross: for each
 * such stitch, the bits of thread over it, each from one place in its cell to
 * another, as parts of the cell across and down. Kept a cell at a time as
 * everything else on a chart is, so that rows and columns can close up under
 * them. A line is straight on the chart from one end to the other, but broken
 * where it leaves the view, or goes from one piece's columns to another's.
 */
export const threadOn = (lines: number[][], layout: ChartLayout): Map<number, number[]> => {
  const at = new Map<number, number>();
  const key = (row: number, column: number) => row * (layout.columns + 2) + column;
  layout.cells.forEach(({ row, column }, id) => at.set(key(row, column), id));
  const thread = new Map<number, number[]>();
  /** One straight run, from the middle of a cell to the middle of another: cut where it crosses from cell to cell. */
  const sew = (from: number, to: number) => {
    const [a, b] = [layout.cells.get(from)!, layout.cells.get(to)!];
    const [across, up] = [b.column - a.column, b.row - a.row];
    const cuts = [0, 1];
    for (let k = 0.5; k < Math.abs(across); k++) cuts.push(k / Math.abs(across));
    for (let k = 0.5; k < Math.abs(up); k++) cuts.push(k / Math.abs(up));
    cuts.sort((p, q) => p - q);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [p, q] = [cuts[k], cuts[k + 1]];
      if (q - p < 1e-9) continue;
      const column = Math.round(a.column + (across * (p + q)) / 2);
      const row = Math.round(a.row + (up * (p + q)) / 2);
      const id = at.get(key(row, column));
      if (id === undefined) continue;
      const bits = thread.get(id) ?? [];
      // Columns count from the right and rows up the chart, and a cell's own places from its left and down it.
      for (const t of [p, q]) bits.push(column - (a.column + across * t) + 0.5, row - (a.row + up * t) + 0.5);
      thread.set(id, bits);
    }
  };
  for (const line of lines) {
    let from: number | undefined;
    let last: number | undefined;
    for (const id of line) {
      const cell = layout.cells.get(id);
      const before = last === undefined ? undefined : layout.cells.get(last);
      const goesOn = cell && before && Math.abs(cell.row - before.row) <= APART && Math.abs(cell.column - before.column) <= APART;
      if (!goesOn) {
        if (from !== undefined && last !== undefined && last !== from) sew(from, last);
        from = cell ? id : undefined;
      }
      last = cell ? id : undefined;
    }
    if (from !== undefined && last !== undefined && last !== from) sew(from, last);
  }
  return thread;
};
