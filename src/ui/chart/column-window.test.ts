import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { layOutSweater } from "../../reading/layout";
import { columnsWhere, everyColumn, indexRows, rowsWithin } from "./column-window";
import { testSweater } from "../../compiler/engine/test-sweater";
import { sweaters } from "../../compiler/designs";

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

/** Each row's top edge and height, ten pixels a row. */
const rowPlaces = (rows: number) => {
  const top = new Float64Array(rows + 2);
  const height = new Float64Array(rows + 2);
  let y = 0;
  for (let row = rows + 1; row >= 0; row--) {
    top[row] = y;
    height[row] = row >= 1 && row <= rows ? 10 : 0;
    y += height[row];
  }
  return { top, height };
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

describe("where the columns go", () => {
  it("is where the layout puts them when every column shows", () => {
    const map = everyColumn(5);
    expect(Array.from(map.leftOf)).toEqual([5, 4, 3, 2, 1, 0, 0]);
    expect(Array.from(map.order)).toEqual([5, 4, 3, 2, 1]);
  });

  it("is as many cells in as there are columns showing to the left, a closed column where it would open from", () => {
    const map = columnsWhere(6, (column) => column !== 3 && column !== 4);
    expect(map.count).toBe(4);
    expect(Array.from(map.order)).toEqual([6, 5, 2, 1]);
    // Columns 4 and 3, closed, stand where column 2 does: at the left-hand edge of the next column showing to their right.
    expect(Array.from(map.leftOf)).toEqual([4, 3, 2, 2, 2, 1, 0, 0]);
  });
});
