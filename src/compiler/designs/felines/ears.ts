import model from "./model.json";
import { CREAM, type Cell, type FelineId, type Gauge, GROUND, type Point, RED, copy, mean, odd, put, round, stitcher } from "./geometry";

/**
 * The whites of a feline's ears drawn again as pixel art: two triangles
 * alike, each the same either side of its own middle, from a point of one
 * stitch down to a level base, its sides stepping out as evenly as whole
 * stitches let them. As wide and as tall as the model's are at the gauge.
 */

/** A triangle's rows, from its point down: how many stitches each is either side of its middle. */
export const triangle = (wide: number, tall: number): number[] =>
  Array.from({ length: tall }, (_, r) => (tall === 1 ? (wide - 1) / 2 : Math.round((r * (wide - 1)) / 2 / (tall - 1))));

/** How far from where it was an ear's white may be put, to keep red all round it: stitches either way, and rows. */
const reach = { across: 2, down: 1 };

/** The white an ear has in a grid: the cream touching the model's place for it, wherever the tidying of the head has moved it to. */
const whiteOf = (grid: number[][], ear: Point[]): Cell[] => {
  const [xs, ys] = [ear.map((p) => p[0]), ear.map((p) => p[1])];
  const out: Cell[] = [];
  const seen = new Set<string>();
  const from: Cell[] = [];
  for (let r = Math.max(0, Math.floor(Math.min(...ys))); r <= Math.ceil(Math.max(...ys)); r++) for (let c = Math.floor(Math.min(...xs)); c <= Math.ceil(Math.max(...xs)); c++) from.push([c, r]);
  while (from.length) {
    const [c, r] = from.pop()!;
    if (grid[r]?.[c] !== CREAM || seen.has(`${c},${r}`)) continue;
    seen.add(`${c},${r}`);
    out.push([c, r]);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) from.push([c + dc, r + dr]);
  }
  return out;
};

/**
 * The ears' whites drawn again in `grid`, on the red they are in. Both are
 * the same triangle on the same row: the model's size, or, where that would
 * not have red all round it in both ears, the nearest less that does. Left as
 * they are where the ears are too small for any.
 */
export const drawEars = (id: FelineId, width: number, gauge: Gauge, grid: number[][]): number[][] => {
  const ears = model[id].ears.map((ear) => ear.map(stitcher(id, width, gauge)));
  const whites = ears.map((ear) => whiteOf(grid, ear));
  if (whites.some((white) => !white.length)) return grid;
  const g = copy(grid);
  for (const [c, r] of whites.flat()) put(g, c, r, RED);

  // As the model's: from the middle of its blunt tip to the middle of its base, and as wide as that is.
  const levels = ears.map((ear) => ear.map((p) => p[1]).sort((a, b) => a - b));
  const [tip, base] = [mean(levels.flatMap((ys) => ys.slice(0, 2))), mean(levels.flatMap((ys) => ys.slice(-2)))];
  const W = odd(mean(ears.map((ear) => Math.max(...ear.map((p) => p[0])) - Math.min(...ear.map((p) => p[0])))));
  const H = Math.max(2, round(base - tip));
  const foot = round(base) - 1;
  const middles = whites.map((white) => mean(white.map(([c]) => c)));

  const cellsOf = (rows: number[], c: number, r: number): Cell[] => rows.flatMap((k, i) => Array.from({ length: 2 * k + 1 }, (_, j): Cell => [c - k + j, r - rows.length + 1 + i]));
  /** Whether there is red all round them: at their corners too, or in an ear of four or five stitches, only beside them. */
  const onRed = (cells: Cell[], corners: boolean) =>
    cells.every(([c, r]) => [-1, 0, 1].every((dr) => [-1, 0, 1].every((dc) => (!corners && dr !== 0 && dc !== 0) || (g[r + dr]?.[c + dc] ?? GROUND) === RED)));
  for (const corners of [true, false])
    for (const [wide, tall] of [[W, H], [W, H - 1], [W - 2, H], [W - 2, H - 1], [W - 2, H - 2], [W - 4, H - 2]]) {
      if (wide < 3 || tall < 2) continue;
      const rows = triangle(wide, tall);
      for (const down of [0, reach.down, -reach.down]) {
        const placed = middles.map((middle) =>
          Array.from({ length: 2 * reach.across + 1 }, (_, i) => Math.round(middle) + i - reach.across)
            .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))
            .map((c) => cellsOf(rows, c, foot + down))
            .find((cells) => onRed(cells, corners)),
        );
        if (!placed.every((cells) => cells)) continue;
        for (const [c, r] of placed.flatMap((cells) => cells!)) put(g, c, r, CREAM);
        return g;
      }
    }
  return grid;
};
