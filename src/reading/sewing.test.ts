import { expect, it } from "vitest";
import type { ChartLayout } from "./layout";
import { threadOn } from "./sewing";

/** A chart five stitches wide and five rows up, numbered from the bottom right as they are knitted; and one more piece, columns away. */
const layout = {
  rows: 5,
  columns: 40,
  cells: new Map([
    ...Array.from({ length: 25 }, (_, i) => [i + 1, { row: Math.floor(i / 5) + 1, column: (i % 5) + 1 }] as const),
    ...[1, 2, 3].map((k) => [100 + k, { row: k, column: 30 + k }] as const),
  ]),
} as unknown as ChartLayout;

it("is sewn a cell at a time, straight from one end of a line to the other", () => {
  // Along a row, right to left as it is knitted, from the middle of its first cell to the middle of its last.
  expect([...threadOn([[1, 2, 3]], layout)]).toEqual([
    [1, [0.5, 0.5, 0, 0.5]],
    [2, [1, 0.5, 0, 0.5]],
    [3, [1, 0.5, 0.5, 0.5]],
  ]);
  // Up a column, which is down each cell's own places.
  expect(threadOn([[1, 6]], layout).get(1)).toEqual([0.5, 0.5, 0.5, 0]);
  expect(threadOn([[1, 6]], layout).get(6)).toEqual([0.5, 1, 0.5, 0.5]);
  // Two along for one up: half of the way through the cell between them.
  const slanted = threadOn([[1, 2, 8]], layout);
  expect(slanted.get(2)).toEqual([1, 0.25, 0.5, 0]);
  expect(slanted.get(7)).toEqual([0.5, 1, 0, 0.75]);
});

it("is broken where a line goes to another piece's columns, or leaves the view", () => {
  expect([...threadOn([[1, 2, 101, 102]], layout).keys()]).toEqual([1, 2, 101, 102]);
  expect([...threadOn([[1, 2, 999, 4, 5]], layout).keys()]).toEqual([1, 2, 4, 5]);
  // Nor is one stitch of it by itself anything to sew.
  expect(threadOn([[1, 101]], layout).size).toBe(0);
});
