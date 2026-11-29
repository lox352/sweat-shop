import { type Stitch, isFabric } from "../../pattern/Stitch";
import type { RowIndex } from "./column-window";
import type { ChartLayout } from "../../reading/layout";

/**
 * Where a chart puts two stitches of one round side by side that are not
 * worked one after the other.
 *
 * A view leaves stitches out: the Body view the sleeves' part of the yoke,
 * the view from the neck the underarms' cast-on. Below the underarm the
 * back's last stitch and the front's first then stand next to each other on
 * the chart, with a sleeve's worth of stitches between them on the needles,
 * and the colourwork looks as if it runs straight across. The chart tears
 * the two apart there: see chart-painter, and the room tile-view keeps.
 */
export interface Break {
  /** The columns of the stitches either side: the one on the right, worked first, and the one on its left. */
  right: number;
  left: number;
  /** The rows it runs through, from the lowest. */
  from: number;
  to: number;
  /** How many stitches are worked between the two, in its lowest row: the stitches the chart leaves out. */
  between: number;
}

/** Whether `a` and `b` are worked one straight after the other, either way round, past any steps between. */
const neighbours = (stitches: Stitch[], a: number, b: number): boolean => {
  const [first, second] = a < b ? [a, b] : [b, a];
  let at = second - 1;
  while (at > first && !isFabric(stitches[at])) at--;
  return at === first;
};

/**
 * What two stitches side by side in a row of a chart are to each other:
 * "neighbours", worked one straight after the other; "pieces", of different
 * pieces or rounds, which the chart only lays side by side; "apart", of one
 * round with every stitch worked between them left out of the chart, however
 * many `between`; or "ends", a round's own two ends with the rest of it
 * drawn elsewhere between them, as a short row's are, its turn between.
 */
export const sideBySide = (
  stitches: Stitch[],
  layout: ChartLayout,
  a: number,
  b: number,
): { are: "neighbours" | "pieces" | "apart" | "ends"; between: number } => {
  const [one, other] = [layout.cells.get(a), layout.cells.get(b)];
  if (!one || !other || one.round !== other.round || one.piece !== other.piece) return { are: "pieces", between: 0 };
  if (neighbours(stitches, a, b)) return { are: "neighbours", between: 0 };
  let between = 0;
  let drawn = false;
  for (let id = Math.min(a, b) + 1; id < Math.max(a, b) && !drawn; id++) {
    if (!isFabric(stitches[id])) continue;
    between++;
    drawn = layout.cells.has(id);
  }
  if (drawn) return { are: "ends", between };
  return between === 0 ? { are: "neighbours", between } : { are: "apart", between };
};

export const breaksIn = (index: RowIndex, layout: ChartLayout, stitches: Stitch[]): Break[] => {
  const found: Break[] = [];
  const open = new Map<string, Break>();
  for (let row = 1; row <= index.rows; row++) {
    for (let k = index.start[row]; k < index.start[row + 1] - 1; k++) {
      // Only where every stitch between them is left out of this chart: a short row's two ends, its turn between, are not torn apart.
      const { are, between } = sideBySide(stitches, layout, index.id[k], index.id[k + 1]);
      if (are !== "apart") continue;
      const [right, left] = [index.column[k], index.column[k + 1]];
      const key = `${right}:${left}`;
      const known = open.get(key);
      if (known && known.to === row - 1) {
        known.to = row;
        continue;
      }
      const fresh = { right, left, from: row, to: row, between };
      open.set(key, fresh);
      found.push(fresh);
    }
  }
  return found;
};
